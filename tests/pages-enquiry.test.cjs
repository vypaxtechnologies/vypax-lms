const {test}=require('node:test');
const assert=require('node:assert/strict');
const makeRequest=data=>new Request('https://vypax.pages.dev/api/enquiries',{method:'POST',body:JSON.stringify(data)});
const env={RESEND_API_KEY:'mock-key',EMAIL_FROM:'Vypax <sender@example.com>'};
const form={Contact_Person:'Test Person',Email:'person@example.com',Privacy_Consent:'on',Enquiry_Category:'partnership',Reference_ID:'VPX-TEST',Message:'Test enquiry'};
test('enquiry sends to the configured Vypax destination and preserves reply address',async()=>{
  const {handleEnquiry}=await import('../frontend/functions/api/enquiries.js');
  let sent;
  const res=await handleEnquiry(makeRequest(form),env,async(url,options)=>{
    sent={url,body:JSON.parse(options.body)};
    return Response.json({id:'mock-id'});
  });
  assert.equal(res.status,200);
  assert.equal((await res.json()).ok,true);
  assert.equal(sent.url,'https://api.resend.com/emails');
  assert.deepEqual(sent.body.to,['vishnuchauhann911@gmail.com']);
  assert.equal(sent.body.reply_to,'person@example.com');
  assert.match(sent.body.text,/Test enquiry/);
});
test('invalid submissions and unavailable delivery are not reported as sent',async()=>{
  const {handleEnquiry}=await import('../frontend/functions/api/enquiries.js');
  const noSend=()=>{throw Error('Unexpected send')};
  assert.equal((await handleEnquiry(makeRequest({...form,Privacy_Consent:''}),env,noSend)).status,400);
  assert.equal((await handleEnquiry(makeRequest(form),{},noSend)).status,503);
  assert.equal((await handleEnquiry(makeRequest(form),env,async()=>new Response('',{status:403}))).status,502);
  assert.equal((await handleEnquiry(makeRequest(form),env,async()=>{throw Error('offline')})).status,502);
});
