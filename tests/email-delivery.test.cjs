const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
test('public email handlers preserve form data and attachments for the Vypax recipient',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vypax-mail-'));
  const capture=path.join(dir,'mail.jsonl');
  const server=spawn(process.execPath,['--require','./tests/mail-capture.cjs','backend/server.js'],{env:{...process.env,PORT:'5101',RESEND_API_KEY:'local-mock-only',EMAIL_FROM:'Vypax Test <test@example.com>',EMAIL_TO:'vypaxtechnologies@gmail.com',ADMIN_EMAIL:'',ADMIN_PASSWORD:'',VYPAX_DATA_DIR:dir,MAIL_CAPTURE_FILE:capture,MONGODB_URI:''},stdio:'ignore'});
  const origin='http://127.0.0.1:5101';
  try{
    let ready=false;
    for(let i=0;i<200;i++){try{if((await fetch(origin+'/api/health')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
    assert.ok(ready,'test server started');
    const basic={name:'Local Test',email:'person@example.com',phone:'+919000000000',consent:'Agreed'};
    const cases=[
      ['enquiries',{...basic,enquiry_type:'IT Services',interest:'Website',background:'Business Owner',message:'A <website> enquiry'}],
      ['hackathon-enquiries',{...basic,event:'Prahar',message:'A hackathon enquiry'}],
      ['hackathon-partners',{...basic,organisation:'Local Test',interest:'Mentoring / judging',message:'Local partnership enquiry'}],
      ['paid-internship-applications',{...basic,domain:'internship-web-development',months:'1'}],
      ['communication-registrations',{...basic,city:'Test City',background:'Student',qualification:'Graduate',learning_goals:'Improve communication',payer_name:'Local Test',payment_date:'2026-12-08',transaction_reference:'TEST-ONLY'}],
      ['career-applications',{...basic,position:'HR Intern',city:'Test City',state:'Test',country:'India',qualification:'Graduate',specialisation:'HR',institution:'Test College',graduation_year:'2026',experience_level:'Fresher',skills:'Communication',availability:'Immediate',candidate_consent:'Agreed'}]
    ];
    for(const [endpoint,fields] of cases){
      const form=new FormData();for(const [key,value] of Object.entries(fields))form.set(key,value);
      if(['communication-registrations','career-applications'].includes(endpoint))form.set('attachment',new Blob(['%PDF-1.4 local test'],{type:'application/pdf'}),'test.pdf');
      const response=await fetch(origin+'/api/'+endpoint,{method:'POST',body:form});
      assert.equal(response.status,201,endpoint+': '+await response.text());
    }
    const mails=fs.readFileSync(capture,'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(mails.length,6);
    for(const mail of mails){assert.equal(mail.to,'vypaxtechnologies@gmail.com');assert.equal(mail.replyTo,'person@example.com');}
    assert.match(mails[0].html,/&lt;website&gt;/);
    assert.match(mails[4].text,/not confirmed/);
    assert.equal(mails[4].attachments[0].filename,'test.pdf');
    assert.equal(mails[5].attachments[0].filename,'test.pdf');
    const saved=JSON.parse(fs.readFileSync(path.join(dir,'enquiries.json'),'utf8'));
    assert.equal(saved.length,6);
    assert.deepEqual(saved.map(item=>item.type),['general','hackathon','partnership','internship','communication','career']);
    assert.ok(saved.every(item=>item.emailStatus==='sent'));
    assert.equal(saved[4].attachmentNames[0],'test.pdf');
    assert.ok(saved.every(item=>!Object.hasOwn(item,'attachments')),'attachment bytes are not stored in the inbox');
    const invalid=await fetch(origin+'/api/communication-registrations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cases[4][1],consent:''})});
    assert.equal(invalid.status,400);assert.equal(fs.readFileSync(capture,'utf8').trim().split('\n').length,6);
  }finally{server.kill();fs.rmSync(dir,{recursive:true,force:true});}
});
