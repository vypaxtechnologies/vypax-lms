const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {randomBytes}=require('node:crypto');
test('admin inbox protects, persists and filters submissions even without mail delivery',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vypax-inbox-test-'));
  const origin='http://127.0.0.1:5102';
  const password=randomBytes(24).toString('hex');
  let server;
  async function start(configured=true){
    server=spawn(process.execPath,['backend/server.js'],{env:{...process.env,PORT:'5102',VYPAX_DATA_DIR:dir,ADMIN_EMAIL:configured?'admin-test@example.com':'',ADMIN_PASSWORD:configured?password:'',RESEND_API_KEY:'',EMAIL_FROM:'',EMAIL_TO:'',MONGODB_URI:''},stdio:'ignore'});
    for(let i=0;i<200;i++){try{if((await fetch(origin+'/api/health')).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}
    throw new Error('Inbox test server did not start');
  }
  async function stop(){if(server&&!server.exitCode){const closed=once(server,'exit');server.kill();await closed;}}
  const post=(endpoint,body,cookie)=>fetch(origin+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(body)});
  try{
    await start();
    const unauth=await fetch(origin+'/api/admin/enquiries');assert.equal(unauth.status,401);assert.match(unauth.headers.get('cache-control'),/no-store/);
    const regular=await post('auth/register',{name:'Inbox Test',email:'user-test@example.com',phone:'+919000000000',password,consent:'Agreed',role:'ADMIN'});
    assert.equal(regular.status,201);const userCookie=regular.headers.get('set-cookie').split(';')[0];
    const denied=await fetch(origin+'/api/admin/enquiries',{headers:{cookie:userCookie}});assert.equal(denied.status,403);
    const basic={name:'Query Test',email:'query-test@example.com',phone:'+919000000000',enquiry_type:'IT Services',interest:'Website Development',background:'Business Owner',message:'Private inbox <script>test</script>',consent:'Agreed'};
    const invalid=await post('enquiries',{...basic,consent:''});assert.equal(invalid.status,400);
    for(let i=0;i<3;i++){
      const saved=await post('enquiries',{...basic,name:'Query Test '+i});
      assert.equal(saved.status,503);assert.ok((await saved.json()).enquiryId);
    }
    const date=new Date(Date.now()+2*86400000);while([0,6].includes(date.getUTCDay()))date.setUTCDate(date.getUTCDate()+1);
    const booking={name:'Consultation Test',email:'meeting-test@example.com',phone:basic.phone,meeting_type:'discovery',date:date.toISOString().slice(0,10),time:'11:00',message:'Review our website',consent:'Agreed'};
    const request=await post('consultation-requests',booking);assert.equal(request.status,503);assert.ok((await request.json()).enquiryId);
    const past=await post('consultation-requests',{...booking,date:'2020-01-01'});assert.equal(past.status,400);
    const login=await post('auth/login',{email:'admin-test@example.com',password});assert.equal(login.status,200);
    let adminCookie=login.headers.get('set-cookie').split(';')[0];
    const inbox=await fetch(origin+'/api/admin/enquiries?limit=2',{headers:{cookie:adminCookie}});
    assert.equal(inbox.status,200);assert.match(inbox.headers.get('cache-control'),/no-store/);
    const listing=await inbox.json();assert.equal(listing.total,4);assert.equal(listing.enquiries.length,2);assert.equal(listing.totalPages,2);
    const filtered=await fetch(origin+'/api/admin/enquiries?type=consultation&q=meeting-test',{headers:{cookie:adminCookie}}).then(r=>r.json());
    assert.equal(filtered.total,1);assert.equal(filtered.enquiries[0].emailStatus,'not-configured');
    assert.ok(filtered.enquiries[0].fields.some(([label,value])=>label==='Request status'&&value.includes('must confirm')));
    const page2=await fetch(origin+'/api/admin/enquiries?limit=2&page=2',{headers:{cookie:adminCookie}}).then(r=>r.json());assert.equal(page2.enquiries.length,2);
    assert.ok(page2.enquiries.some(item=>item.fields.some(([,value])=>value.includes('<script>'))),'stored content is preserved for safe text rendering');
    assert.equal((await fetch(origin+'/api/admin/enquiries?limit=1000',{headers:{cookie:adminCookie}})).status,400);
    assert.equal((await fetch(origin+'/site/../backend/data/enquiries.json')).headers.get('content-type')?.includes('application/json'),false,'private storage is not statically exposed');
    await stop();await start();
    const persisted=await fetch(origin+'/api/admin/enquiries',{headers:{cookie:adminCookie}}).then(r=>r.json());assert.equal(persisted.total,4);
    await stop();await start(false);
    assert.equal((await fetch(origin+'/api/admin/enquiries',{headers:{cookie:adminCookie}})).status,503,'stored admin sessions cannot bypass missing explicit administrator configuration');
    await stop();await start();
    await post('auth/logout',{},adminCookie);
    assert.equal((await fetch(origin+'/api/admin/enquiries',{headers:{cookie:adminCookie}})).status,401);
  }finally{await stop();fs.rmSync(dir,{recursive:true,force:true});}
});
