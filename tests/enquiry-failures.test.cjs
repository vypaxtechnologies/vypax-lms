const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
test('email failure retains enquiry and corrupt storage is never overwritten',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vypax-failed-mail-'));
  const server=spawn(process.execPath,['--require','./tests/mail-capture.cjs','backend/server.js'],{env:{...process.env,PORT:'5103',VYPAX_DATA_DIR:dir,ADMIN_EMAIL:'',ADMIN_PASSWORD:'',RESEND_API_KEY:'local-mock-only',EMAIL_FROM:'test@example.com',EMAIL_TO:'test@example.com',MAIL_CAPTURE_FAIL:'1'},stdio:'ignore'});
  const origin='http://127.0.0.1:5103';
  const form={name:'Failure Test',email:'test@example.com',phone:'+919000000000',enquiry_type:'IT Services',interest:'Website Development',background:'Other',message:'Test local failure handling',consent:'Agreed'};
  const submit=()=>fetch(origin+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
  try{
    let ready=false;for(let i=0;i<200;i++){try{if((await fetch(origin+'/api/health')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
    const failure=await submit();assert.equal(failure.status,502);assert.equal((await failure.json()).saved,true);
    const file=path.join(dir,'enquiries.json');const records=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(records.length,1);assert.equal(records[0].emailStatus,'failed');
    fs.writeFileSync(file,'corrupt storage retained');
    const blocked=await submit();assert.equal(blocked.status,503);assert.equal((await blocked.json()).saved,false);
    assert.equal(fs.readFileSync(file,'utf8'),'corrupt storage retained');
  }finally{const exit=once(server,'exit');server.kill();await exit;fs.rmSync(dir,{recursive:true,force:true});}
});
