const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../frontend');
const source=fs.readFileSync(path.join(root,'index.html'),'utf8');
const built=file=>fs.readFileSync(path.join(root,'dist',file),'utf8');

test('dark is the initial theme and explicit light preference is respected',()=>{
  const script=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(m=>m[1]).find(s=>s.includes('vypax_theme_v2')&&s.includes('classList.toggle'));
  assert.ok(script);
  for(const [saved,expected] of [[null,true],['dark',true],['light',false]]){
    let dark;
    vm.runInNewContext(script,{document:{documentElement:{classList:{toggle:(_,value)=>{dark=value;}}}},
      localStorage:{getItem:()=>saved}});
    assert.equal(dark,expected);
  }
});

test('partnership is the default enquiry and can be overridden by a direct link',()=>{
  assert.ok(source.includes("params.get('tab') || 'partnership'"));
  const contact=built('contact.html');
  assert.match(contact,/aria-selected="true" data-hub-tab="partnership"/);
  assert.ok(source.includes("params.get('tab') || 'partnership'"));
});

test('SEO and Google Business Profile pages have crawlable metadata and sitemap entries',()=>{
  const sitemap=built('sitemap.xml');
  for(const [route,title] of [['seo','SEO Services'],['google-business-profile','Google Business Profile Optimization']]){
    const html=built(route+'.html');
    assert.ok(html.includes('<h1')&&html.includes(title),route);
    assert.ok(html.includes('href="https://vypax.pages.dev/'+route+'"'),route);
    assert.ok(sitemap.includes('https://vypax.pages.dev/'+route),route);
    assert.ok(html.includes('"@type":"Service"'),route);
  }
  assert.ok(!built('index.html').includes('cdn.tailwindcss.com'));
});
