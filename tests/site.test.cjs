const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { readFileSync, readdirSync, mkdtempSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const origin = 'http://127.0.0.1:5099';
let server;
const testData=mkdtempSync(path.join(os.tmpdir(),'vypax-site-test-'));
before(async () => {
  server = spawn(process.execPath, ['backend/server.js'], {env:{...process.env,PORT:'5099',RESEND_API_KEY:'',EMAIL_FROM:'',EMAIL_TO:'',ADMIN_EMAIL:'',ADMIN_PASSWORD:'',VYPAX_DATA_DIR:testData,MONGODB_URI:''},stdio:'ignore'});
  for(let i=0;i<200;i++) {try {if((await fetch(origin+'/api/health')).ok)return;}catch{} await new Promise(resolve=>setTimeout(resolve,100));}
  throw new Error('Test server did not start');
});
after(()=>{server?.kill();rmSync(testData,{recursive:true,force:true});});
test('built public routes and assets are served', async()=>{
  for(const route of ['/', '/contact', '/programs', '/skills', '/lesson?skill=html&lesson=1', '/account', '/portal', '/internship-application', '/partner', '/career-application', '/site/water-glass.css', '/site/water-glass.js', '/sitemap.xml', '/robots.txt']){
    const response=await fetch(origin+route);assert.equal(response.status,200,route);
    const text=await response.text();assert.ok(text.length>50,route);
    if(route==='/'){
      assert.match(text,/id="portfolio-hero-image"/);
      assert.match(text,/src="\/site\/homepage-nexa\.bundle\.js/);
      assert.match(text,/href="\/site\/homepage-portfolio\.css/);
    }
    if(route==='/contact')assert.match(text,/Contact Vypax/);
  }
});
test('enquiries reject missing fields, invalid email, missing consent and bots',async()=>{
  const valid={name:'Preview Test',email:'preview@example.com',phone:'+919000000000',enquiry_type:'IT Services',interest:'Website Development',background:'Other',message:'Local validation check',consent:'Agreed'};
  for(const body of [{},{...valid,email:'bad'},{...valid,consent:''},{...valid,_honey:'bot'},{...valid,message:'x'.repeat(3001)}]){
    const response=await fetch(origin+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    assert.equal(response.status,400);assert.ok((await response.json()).error);
  }
  const response=await fetch(origin+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(valid)});
  assert.equal(response.status,503);assert.match((await response.json()).error,/not configured/);
});
test('hero media is available with the correct browser content types',async()=>{
  for(const [asset,type] of [['vypax-technology-hero.mp4','video/mp4'],['vypax-technology-hero-poster.jpg','image/jpeg']]){
    const response=await fetch(origin+'/site/assets/'+asset,{method:'HEAD'});
    assert.equal(response.status,200,asset);
    assert.match(response.headers.get('content-type')||'',new RegExp(type));
    assert.ok(Number(response.headers.get('content-length'))>0,asset);
  }
});
test('separate application endpoints reject incomplete requests and unknown APIs return JSON',async()=>{
  for(const route of ['hackathon-partners','paid-internship-applications']){
    const response=await fetch(origin+'/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(response.status,400);
  }
  const response=await fetch(origin+'/api/not-a-route');assert.equal(response.status,404);assert.ok((await response.json()).error);
});
test('all public pages load the final shared theme; forms never target Qelviora',()=>{
  const dir=path.join(__dirname,'../frontend/public/site');
  const pages=readdirSync(dir).filter(file=>file.endsWith('.html'));
  assert.equal(pages.length,43);
  for(const file of pages){
    const html=readFileSync(path.join(dir,file),'utf8');assert.match(html,/water-glass\.css/,file);assert.match(html,/water-glass\.js/,file);
    for(const form of html.matchAll(/<form\b[^>]*>/gi))assert.doesNotMatch(form[0],/qelviora/i,file);
  }
});
