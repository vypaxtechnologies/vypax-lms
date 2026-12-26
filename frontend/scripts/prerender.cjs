const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');
let html=fs.readFileSync(path.join(out,'index.html'),'utf8');
const images=new Map();
const names=['favicon.png','vypax-logo-transparent.png','vypax-logo-dark.png','og-vypax.jpg','staffing.jpg','it.jpg'];
html=html.replace(/data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)/g,(uri,type,data)=>{
  if(!images.has(uri)){
    const name=names[images.size];
    if(!name)throw Error('Unexpected embedded image');
    const dir=path.join(out,'assets');
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,name),Buffer.from(data,'base64'));
    images.set(uri,'/assets/'+name);
  }
  return images.get(uri);
});
const mainScript=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(m=>m[1]).find(s=>s.includes('function renderApp()'));
if(!mainScript)throw Error('Site renderer not found');
const marker='    const mobileBtn = document.getElementById(';
const code=mainScript.replace(marker,`
    window.__renderSite = function(route) {
      const params = new URLSearchParams();
      let content;
      if (route === 'home') content = renderHomePage(params);
      else if (SERVICE_PAGES[route]) content = renderServicePage(route);
      else if (route === 'portfolio-workforce' || route === 'portfolio-staffing') content = renderPortfolioWorkforce();
      else if (route === 'portfolio-it') content = renderPortfolioIT();
      else if (route === 'about') content = renderAboutPage();
      else if (route === 'careers') content = renderCareersPage();
      else if (route === 'contact') content = renderContactPage(params);
      else content = renderLegalPage(route);
      return {content, meta: ROUTE_META[route], service: SERVICE_PAGES[route]};
    };
    window.__routes = Object.keys(ROUTE_META);
`+marker);
if(code===mainScript)throw Error('Site export marker not found');
const noop=()=>{};
const document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],
  addEventListener:noop,documentElement:{classList:{contains:()=>true,toggle:noop}}};
const window={addEventListener:noop,location:{hash:'',pathname:'/',search:''},
  matchMedia:()=>({matches:false})};
vm.runInNewContext(code,{window,document,URLSearchParams,localStorage:{getItem:()=>null,setItem:noop}});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes=Array.from(window.__routes).filter(r=>r!=='portfolio-staffing');
const origin='https://vypax.pages.dev';
for(const route of routes){
  const {content,meta,service}=window.__renderSite(route);
  const url=origin+(route==='home'?'/':'/'+route);
  let page=html.replace(/<main id="app-root"[^>]*>[\s\S]*?<\/main>/,
    '<main id="app-root" tabindex="-1" class="min-h-[65vh]">'+content+'</main>');
  page=page.replace(/<title>[\s\S]*?<\/title>/,'<title>'+escape(meta.title)+'</title>');
  for(const [selector,value] of [
    ['name="description"',meta.desc],['property="og:title"',meta.title],
    ['property="og:description"',meta.desc],['property="og:url"',url],
    ['name="twitter:title"',meta.title],['name="twitter:description"',meta.desc]
  ]){
    const re=new RegExp('(<meta '+selector+' content=")[^"]*("\\s*\\/?>)');
    page=page.replace(re,(_,a,b)=>a+escape(value)+b);
  }
  page=page.replace(/(<link rel="canonical" href=")[^"]*(")/,(_,a,b)=>a+url+b);
  const graph=[{'@type':'WebPage','@id':url+'#webpage',url,name:meta.title,description:meta.desc}];
  if(service)graph.push({'@type':'Service',name:service.title,description:meta.desc,url,
    provider:{'@id':origin+'/#organization'}});
  if(service?.faqs)graph.push({'@type':'FAQPage',mainEntity:service.faqs.map(f=>({
    '@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}
  }))});
  page=page.replace(/(<script id="dynamic-route-ld" type="application\/ld\+json">)[\s\S]*?(<\/script>)/,
    (_,a,b)=>a+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+b);
  // Keep the client scripts intact while making links crawlable in the HTML.
  const scripts=[];
  page=page.replace(/<script\b[\s\S]*?<\/script>/gi,s=>'@@SCRIPT'+(scripts.push(s)-1)+'@@');
  page=page.replace(/href="#\/([^"]*)"/g,(_,target)=>{
    const [name,query]=target.split('?');
    return 'href="'+(name==='home'?'/':'/'+name)+(query?'?'+query:'')+'"';
  });
  page=page.replace(/@@SCRIPT(\d+)@@/g,(_,i)=>scripts[Number(i)]);
  fs.writeFileSync(path.join(out,route==='home'?'index.html':route+'.html'),page);
}
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n'+
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
  routes.filter(r=>!['privacy','terms'].includes(r)).map(r=>'<url><loc>'+origin+(r==='home'?'/':'/'+r)+'</loc></url>').join('')+'</urlset>\n');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
console.log('Pre-rendered '+routes.length+' pages and sitemap.');


fs.writeFileSync(path.join(out,'_routes.json'),JSON.stringify({version:1,include:['/api/enquiries'],exclude:[]}));
