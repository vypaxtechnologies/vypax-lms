const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(__dirname,'../frontend/public/site');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const html=read('index.html');
test('corporate homepage exposes both portfolios and retained business sections',()=>{
 for(const id of ['home','workforce','services','automation','systems','industries','delivery-process','about','faq','consultation','enquiry'])
  assert.match(html,new RegExp('id="'+id+'"'),id);
 for(const asset of ['vypax-heroTeam.jpg','vypax-staffing.jpg','vypax-it.jpg'])
  assert.ok(fs.existsSync(path.join(dir,'assets',asset)),asset);
 for(const link of ['#workforce','#services','account.html?next=admin.html'])
  assert.ok(html.includes('href="'+link+'"'),link);
 for(const match of html.matchAll(/href="#([^"]+)"/g))
  assert.ok(html.includes('id="'+match[1]+'"'),match[1]);
 assert.doesNotMatch(html,/<video\b|Play background video/);
});
test('forms keep Vypax endpoints, required fields and independent consent',()=>{
 assert.match(html,/<form id="enquiry-form" action="\/api\/enquiries" method="POST">/);
 assert.match(html,/<form id="consultation-form" action="\/api\/consultation-requests" method="POST">/);
 for(const name of ['name','email','phone','enquiry_type','interest','background','message','consent'])
  assert.ok(html.includes('name="'+name+'"'),name);
 const script=read('homepage-nexa.js');
 assert.match(script,/apiRequest\(endpoint/);
 assert.match(script,/error\.saved\?'savedError':'failed'/);
 assert.match(script,/Workforce Solutions/);
});
test('homepage supports English and Hinglish, responsive styles and keyboard tabs',async()=>{
 const script=read('homepage-nexa.js');
 const base=JSON.parse(script.slice(script.indexOf('const COPY=')+11,script.indexOf(';\nimport {apiRequest}')));
 const {portfolioCopy}=await import(require('node:url').pathToFileURL(path.join(dir,'portfolio-copy.js')));
 Object.assign(base.en,portfolioCopy.en);Object.assign(base.hi,portfolioCopy.hi);
 for(const match of html.matchAll(/data-i18n="([^"]+)"/g))
  for(const language of ['en','hi'])assert.ok(base[language][match[1]],language+': '+match[1]);
 assert.match(script,/event.key==='ArrowRight'/);
 assert.match(read('homepage-portfolio.css'),/@media\(max-width:760px\)/);
 assert.match(html,/href="homepage-portfolio\.css/);
 assert.match(html,/src="homepage-nexa.bundle.js[^"]*" defer/);
});
