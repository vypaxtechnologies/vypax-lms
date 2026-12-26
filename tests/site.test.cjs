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
test('the supplied site is served at home and its page URLs', async()=>{
  for(const route of ['/','/contact','/staffing','/development','/careers','/about']){
    const response=await fetch(origin+route);assert.equal(response.status,200,route);
    const html=await response.text();
    assert.ok(html.includes('People. Technology. Business Growth.'),route);
    assert.ok(html.includes('function renderApp()'),route);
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
test('the published site serves its extracted imagery',async()=>{
  for(const asset of ['og-vypax.jpg','staffing.jpg','it.jpg','vypax-logo-transparent.png']){
    const response=await fetch(origin+'/assets/'+asset,{method:'HEAD'});
    assert.equal(response.status,200,asset);
    assert.match(response.headers.get('content-type')||'',/^image\//,asset);
  }
});
test('separate application endpoints reject incomplete requests and unknown APIs return JSON',async()=>{
  for(const route of ['hackathon-partners','paid-internship-applications']){
    const response=await fetch(origin+'/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(response.status,400);
  }
  const response=await fetch(origin+'/api/not-a-route');assert.equal(response.status,404);assert.ok((await response.json()).error);
});
test('production output contains the supplied frontend without the previous homepage bundle',()=>{
  const dir=path.join(__dirname,'../frontend/dist');
  assert.ok(readdirSync(dir).includes('index.html'));
  const html=readFileSync(path.join(dir,'index.html'),'utf8');
  assert.ok(html.includes('function renderApp()'));
  assert.ok(!html.includes('homepage-nexa.bundle.js'));
  assert.ok(!html.includes('qelviora'));
});
