require('dotenv').config({path:require('path').resolve(__dirname,'../.env'),quiet:true});
const express=require('express');
const cors=require('cors');
const path=require('path');
const fs=require('fs');
const multer=require('multer');
const {Resend}=require('resend');
const {saveEnquiry,setEmailStatus}=require('./enquiries');
const {authRouter,connectDatabase,getDatabase,portalRouter,paymentRouter,adminRouter}=require('./auth');

const app=express();
const PORT=Number(process.env.PORT||5000);
const resend=process.env.RESEND_API_KEY?new Resend(process.env.RESEND_API_KEY):null;
const upload=multer();
const publicFormUpload=multer({limits:{fields:8,fieldSize:10000}}).none();
const careerUpload=multer({limits:{fileSize:5*1024*1024,fieldSize:10000}});
app.set('trust proxy',1);
const allowedOrigins=new Set([
  process.env.CLIENT_URL,
  process.env.VITE_SITE_URL,
  process.env.VITE_API_URL ? new URL(process.env.VITE_API_URL).origin : null,
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'https://vypax.pages.dev'
].filter(Boolean));

app.use(cors({
  origin(origin, callback){
    if(!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(express.json({limit:'2mb'}));
app.use(express.urlencoded({extended:true,limit:'2mb'}));

app.use('/api/auth',authRouter());
app.use('/api/portal',portalRouter());
app.use('/api/payments',paymentRouter());
app.use('/api/admin',adminRouter());

const careerRoles=new Set(['Business Development Executive','Sales Executive','Lead Generation Executive','HR Intern']);
const careerApplicationFields=[
  ['position','Position Applied For'],
  ['name','Name'],
  ['email','Email'],
  ['phone','Phone'],
  ['city','City'],
  ['state','State / Region'],
  ['country','Country'],
  ['qualification','Highest Qualification'],
  ['specialisation','Specialisation'],
  ['institution','College / Institution'],
  ['graduation_year','Graduation Year'],
  ['experience_level','Experience Level'],
  ['experience_years','Total Experience (Years)'],
  ['company','Current / Most Recent Company'],
  ['job_title','Current / Most Recent Job Title'],
  ['current_ctc','Current Annual CTC'],
  ['skills','Key Skills'],
  ['achievements','Projects / Achievements'],
  ['availability','Joining Availability'],
  ['expected_ctc','Expected Annual CTC'],
  ['linkedin','LinkedIn Profile'],
  ['portfolio','Portfolio / Work Samples'],
  ['motivation','Motivation']
];
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,character=>({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
})[character]);
const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPhone=value=>/^[+0-9 ()-]{7,20}$/.test(value);
const partnerInterests=new Set([
  'College / university partnership',
  'Mentoring / judging',
  'Hackathon sponsorship',
  'Hiring / talent partnership',
  'Venue / community partnership'
]);
const paidInternshipDomains=new Set([
  'internship-data-analytics',
  'internship-ai-ml',
  'internship-web-development',
  'internship-business-analytics',
  'internship-digital-marketing',
  'internship-ui-ux',
  'internship-cybersecurity',
  'internship-frontend-development',
  'internship-backend-development',
  'internship-full-stack-development',
  'internship-python-development',
  'internship-java-development',
  'internship-mobile-app-development',
  'internship-cloud-devops',
  'internship-database-engineering',
  'internship-software-testing',
  'internship-generative-ai',
  'internship-ai-agents',
  'internship-data-engineering',
  'internship-blockchain-development',
  'internship-human-resource-management',
  'internship-talent-acquisition',
  'internship-business-development',
  'internship-sales-management',
  'internship-marketing-management',
  'internship-operations-management',
  'internship-project-management',
  'internship-product-management',
  'internship-finance-accounting',
  'internship-supply-chain-management',
  'internship-customer-success',
  'internship-business-strategy',
  'internship-entrepreneurship'
]);

async function sendPublicFormEmail(res,{type='general',title,subject,replyTo,fields,message,attachments}){
  let enquiry;
  try{enquiry=saveEnquiry({type,title,subject,replyTo,fields,attachments});}
  catch(error){console.error('Unable to save enquiry:',error.message);return res.status(503).json({error:'Unable to save your enquiry. Please try again later.',code:'STORAGE_UNAVAILABLE',saved:false});}
  const mark=status=>{try{setEmailStatus(enquiry.id,status);}catch(error){console.error('Unable to update enquiry email status:',error.message);}};
  if(!resend||!process.env.EMAIL_FROM||!process.env.EMAIL_TO){
    mark('not-configured');
    return res.status(503).json({error:'Your enquiry was saved for admin review, but the email service is not configured.',code:'EMAIL_NOT_CONFIGURED',saved:true,enquiryId:enquiry.id});
  }
  const rows=fields.map(([label,value])=>`<tr><th align="left">${escapeHtml(label)}</th><td>${escapeHtml(value).replace(/\r?\n/g,'<br>')}</td></tr>`).join('');
  try{
    const {error}=await resend.emails.send({
      from:process.env.EMAIL_FROM,
      to:process.env.EMAIL_TO,
      replyTo,
      ...(attachments ? {attachments} : {}),
      subject,
      html:`<h2>${escapeHtml(title)}</h2><table cellpadding="6" cellspacing="0" border="1">${rows}</table>`,
      text:`${title}\n\n${fields.map(([label,value])=>`${label}: ${value}`).join('\n')}`
    });
    if(error)throw error;
    mark('sent');
    return res.status(201).json({ok:true,message,enquiryId:enquiry.id});
  }catch(emailErr){
    mark('failed');
    console.error(`Failed to send ${title.toLowerCase()} email:`,emailErr.message);
    return res.status(502).json({error:'Your enquiry was saved for admin review, but its email notification could not be sent.',code:'EMAIL_FAILED',saved:true,enquiryId:enquiry.id});
  }
}

app.post('/api/hackathon-partners',publicFormUpload,async(req,res)=>{
  const body=req.body||{};
  const fields={
    name:String(body.name||'').trim(),
    organisation:String(body.organisation||'').trim(),
    email:String(body.email||'').trim(),
    phone:String(body.phone||'').trim(),
    interest:String(body.interest||'').trim(),
    message:String(body.message||'').trim()
  };
  if(fields.name.length<2||fields.name.length>100)return res.status(400).json({error:'Please provide your name (2–100 characters).'});
  if(!fields.organisation||fields.organisation.length>150)return res.status(400).json({error:'Please provide your organisation (up to 150 characters).'});
  if(fields.email.length>254||!validEmail(fields.email))return res.status(400).json({error:'Please provide a valid email address.'});
  if(!validPhone(fields.phone))return res.status(400).json({error:'Please provide a valid mobile number.'});
  if(!partnerInterests.has(fields.interest))return res.status(400).json({error:'Please choose a valid partnership interest.'});
  if(fields.message.length<10||fields.message.length>2000)return res.status(400).json({error:'Please provide a message (10–2,000 characters).'});
  if(body.consent!=='Agreed')return res.status(400).json({error:'Please confirm the consent statement.'});

  return sendPublicFormEmail(res,{
    type:'partnership',
    title:'New Hackathon Partnership Enquiry',
    subject:`Hackathon Partnership Enquiry: ${fields.interest}`,
    replyTo:fields.email,
    fields:[
      ['Name',fields.name],
      ['Organisation',fields.organisation],
      ['Email',fields.email],
      ['Mobile number',fields.phone],
      ['Partnership interest',fields.interest],
      ['Message',fields.message],
      ['Consent','Agreed']
    ],
    message:'Your partnership enquiry was sent successfully. The Vypax team will be in touch.'
  });
});

app.post('/api/paid-internship-applications',publicFormUpload,async(req,res)=>{
  const body=req.body||{};
  const fields={
    name:String(body.name||'').trim(),
    email:String(body.email||'').trim(),
    phone:String(body.phone||'').trim(),
    domain:String(body.domain||'').trim(),
    months:String(body.months||'').trim()
  };
  if(fields.name.length<2||fields.name.length>100)return res.status(400).json({error:'Please provide your name (2–100 characters).'});
  if(fields.email.length>254||!validEmail(fields.email))return res.status(400).json({error:'Please provide a valid email address.'});
  if(!validPhone(fields.phone))return res.status(400).json({error:'Please provide a valid mobile number.'});
  if(!paidInternshipDomains.has(fields.domain))return res.status(400).json({error:'Please choose a valid internship domain.'});
  if(!['1','2','3','6'].includes(fields.months))return res.status(400).json({error:'Please choose a valid internship duration.'});
  if(body.consent!=='Agreed')return res.status(400).json({error:'Please confirm the consent statement.'});

  const domainName=fields.domain.replace(/^internship-/,'').split('-').map(word=>word==='ai'?'AI':word.charAt(0).toUpperCase()+word.slice(1)).join(' ');
  return sendPublicFormEmail(res,{
    type:'internship',
    title:'New Paid Internship Application',
    subject:`Paid Internship Application: ${domainName}`,
    replyTo:fields.email,
    fields:[
      ['Name',fields.name],
      ['Email',fields.email],
      ['Mobile number',fields.phone],
      ['Internship domain',domainName],
      ['Duration / fee',`${fields.months} month${fields.months==='1'?'':'s'} — ₹${({'1':'499','2':'999','3':'1,299','6':'1,999'})[fields.months]}`],
      ['Consent','Agreed']
    ],
    message:'Your internship application was sent successfully. The Vypax team will be in touch.'
  });
});

app.post('/api/career-applications',careerUpload.single('attachment'),async(req,res)=>{
  const body=req.body||{};
  const requiredFields=['position','name','email','phone','city','state','country','qualification','specialisation','institution','graduation_year','experience_level','skills','availability'];
  const missing=requiredFields.filter(field=>!String(body[field]||'').trim());
  if(missing.length)return res.status(400).json({error:`Please complete all required fields: ${missing.join(', ')}.`});
  if(!careerRoles.has(String(body.position).trim()))return res.status(400).json({error:'Please choose a valid open position.'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email).trim()))return res.status(400).json({error:'Please provide a valid email address.'});
  if(!validPhone(String(body.phone).trim()))return res.status(400).json({error:'Please provide a valid phone number.'});
  if(!/^\d{4}$/.test(String(body.graduation_year).trim()))return res.status(400).json({error:'Graduation year must contain four digits.'});
  if(!['Fresher','Experienced'].includes(body.experience_level))return res.status(400).json({error:'Please choose a valid experience level.'});
  if(body.experience_level==='Experienced'&&(!String(body.experience_years||'').trim()||!String(body.company||'').trim()||!String(body.job_title||'').trim())){
    return res.status(400).json({error:'Experienced applicants must provide years of experience, company and job title.'});
  }
  if(body.candidate_consent!=='Agreed')return res.status(400).json({error:'Please confirm the recruitment consent statement.'});
  if(String(body._honey||'').trim())return res.status(400).json({error:'Career application could not be accepted.'});
  if(!req.file)return res.status(400).json({error:'Please attach your résumé.'});

  const filename=path.basename(req.file.originalname).replace(/[^\w.-]/g,'_');
  if(!/\.(pdf|doc|docx)$/i.test(filename))return res.status(400).json({error:'Résumé must be a PDF, DOC or DOCX file.'});

  return sendPublicFormEmail(res,{type:'career',title:'New Career Application',replyTo:String(body.email).trim(),
    subject:`Career Application: ${String(body.position).trim()} — ${String(body.name).trim()}`,
    fields:careerApplicationFields.map(([key,label])=>[label,String(body[key]||'')]),
    attachments:[{filename,content:req.file.buffer.toString('base64')}],
    message:'Career application sent successfully. The Vypax team will review your application.'});
});

app.post('/api/enquiries',multer({limits:{fields:16,fieldSize:10000}}).none(),async(req,res)=>{
  const body=req.body||{};
  if(body._honey)return res.status(400).json({error:'Unable to accept this enquiry.'});
  const fields=['name','email','phone','enquiry_type','interest','background','message','consent'];
  for(const field of fields){
    if(typeof body[field]!=='string'||!body[field].trim())return res.status(400).json({error:'Please complete all required enquiry fields and agree to be contacted.'});
    body[field]=body[field].trim();
  }
  if(body.name.length>120||!validEmail(body.email)||body.email.length>254||!validPhone(body.phone)||body.message.length>3000||body.interest.length>200||body.enquiry_type.length>80||body.background.length>80||body.consent!=='Agreed'){
    return res.status(400).json({error:'Please check your name, email, phone, message and consent.'});
  }
  return sendPublicFormEmail(res,{type:'general',title:'New Vypax Enquiry',replyTo:body.email,
    subject:`New Vypax Enquiry: ${body.enquiry_type.replace(/[\r\n]/g,' ')} - ${body.interest.replace(/[\r\n]/g,' ')}`,
    fields:fields.map(field=>[field.replaceAll('_',' '),body[field]]),message:'Enquiry email sent.'});
});

app.post('/api/hackathon-enquiries',publicFormUpload,async(req,res)=>{
  const body=req.body||{};
  const name=String(body.name||'').trim(),email=String(body.email||'').trim();
  const event=String(body.event||'').trim(),message=String(body.message||'').trim();
  if(body._honey||name.length<2||name.length>120||email.length>254||!validEmail(email)||event.length>150||!message||message.length>3000||body.consent!=='Agreed'){
    return res.status(400).json({error:'Please check your name, email, message and consent.'});
  }
  return sendPublicFormEmail(res,{type:'hackathon',title:'New Vypax Hackathon Enquiry',subject:'Vypax Hackathon Enquiry',replyTo:email,
    fields:[['Name',name],['Email',email],['Event',event||'Not selected'],['Message',message],['Consent','Agreed']],
    message:'Your hackathon enquiry was sent to Vypax.'});
});

app.post('/api/communication-registrations',careerUpload.single('attachment'),async(req,res)=>{
  const body=req.body||{};
  const keys=['name','email','phone','city','background','qualification','learning_goals','payer_name','payment_date','transaction_reference'];
  if(body._honey||keys.some(key=>typeof body[key]!=='string'||!body[key].trim())||body.consent!=='Agreed'){
    return res.status(400).json({error:'Please complete the registration fields and consent.'});
  }
  if(!validEmail(body.email.trim())||body.email.length>254||!validPhone(body.phone.trim())||keys.some(key=>body[key].length>(key==='learning_goals'?2000:254))||String(body.preferred_timing||'').length>150||!/^\d{4}-\d{2}-\d{2}$/.test(body.payment_date)){
    return res.status(400).json({error:'Please check your registration details.'});
  }
  if(!req.file)return res.status(400).json({error:'Please attach your payment proof (PNG, JPG or PDF, up to 5 MB).'});
  const filename=path.basename(req.file.originalname).replace(/[^\w.-]/g,'_');
  if(!/\.(png|jpe?g|pdf)$/i.test(filename))return res.status(400).json({error:'Payment proof must be a PNG, JPG or PDF file.'});
  return sendPublicFormEmail(res,{type:'communication',title:'Communication Skills Registration — Awaiting Verification',subject:'Vypax Communication Skills Registration — Manual Verification',replyTo:body.email.trim(),
    fields:[['Program','Communication Skills — 3 months'],['Fee','INR 7999: Training INR 7000 + Registration INR 999'],['Payment status','Submitted for manual verification — not confirmed'],...keys.map(key=>[key.replaceAll('_',' '),body[key].trim()]),['Preferred timing',body.preferred_timing||'Not specified'],['Consent','Agreed']],
    attachments:[{filename,content:req.file.buffer.toString('base64')}],
    message:'Registration sent to Vypax for manual payment verification. Payment and enrolment are not yet confirmed.'});
});

app.post('/api/consultation-requests',multer({limits:{fields:12,fieldSize:10000}}).none(),async(req,res)=>{
  const body=req.body||{};
  const name=String(body.name||'').trim(),email=String(body.email||'').trim(),phone=String(body.phone||'').trim();
  const company=String(body.company||'').trim(),meeting=String(body.meeting_type||''),date=String(body.date||''),time=String(body.time||'');
  const message=String(body.message||'').trim();
  const meetings={discovery:'Discovery conversation — 15 minutes',scoping:'Project scoping — 30 minutes',audit:'Technology review — 45 minutes'};
  if(body._honey||name.length<2||name.length>120||email.length>254||!validEmail(email)||!validPhone(phone)||company.length>150||message.length>3000||!Object.hasOwn(meetings,meeting)||body.consent!=='Agreed'){
    return res.status(400).json({error:'Please check your contact details, meeting type and consent.'});
  }
  const requested=Date.parse(`${date}T${time}:00+05:30`);
  const dateOnly=Date.parse(date+'T00:00:00Z');
  const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(dateOnly)&&new Date(dateOnly).toISOString().slice(0,10)===date;
  const weekday=validDate?new Date(dateOnly).getUTCDay():0;
  if(!validDate||![1,2,3,4,5].includes(weekday)||!['09:30','11:00','13:30','15:00','16:30'].includes(time)||!Number.isFinite(requested)||requested<=Date.now()||requested>Date.now()+60*86400000){
    return res.status(400).json({error:'Please choose a future weekday and a listed time within the next 60 days (India Standard Time).'});
  }
  return sendPublicFormEmail(res,{type:'consultation',title:'New Vypax Consultation Request',subject:'Vypax Consultation Request — Availability To Be Confirmed',replyTo:email,
    fields:[['Name',name],['Email',email],['Phone',phone],['Company / project',company],['Meeting type',meetings[meeting]],['Preferred date',date],['Preferred time',time+' India Standard Time (UTC+05:30)'],['Request status','Preferred time only; Vypax must confirm availability.'],['Message',message],['Consent','Agreed']],
    message:'Your consultation request was sent to Vypax. The team will confirm availability; this is not a confirmed appointment.'});
});

app.get('/api/health',(req,res)=>res.json({ok:true,emailConfigured:Boolean(resend&&process.env.EMAIL_FROM&&process.env.EMAIL_TO)}));

app.use('/api',(req,res)=>res.status(404).json({error:`API route not found: ${req.method} ${req.path}`}));
app.use('/api',(error,req,res,next)=>{
  if(res.headersSent)return next(error);
  const status=error.code==='LIMIT_FILE_SIZE'?413:Number.isInteger(error.status)?error.status:500;
  const message=error.code==='LIMIT_FILE_SIZE'?'Uploaded file exceeds the 5 MB size limit.':status<500?error.message:'API request failed.';
  return res.status(status).json({error:message});
});

const site=path.join(__dirname,'..','frontend','dist');
const publicSite=path.join(__dirname,'..','frontend','public','site');
app.use('/site',express.static(publicSite));
if(fs.existsSync(site)) app.use(express.static(site));

app.get(/^(?!\/api\/)(?!\/site\/).*$/, (req,res)=>{
  const route=/^\/([a-z0-9-]+)\/?$/i.exec(req.path);
  const alias=route&&path.join(site,route[1]+'.html');
  if(alias&&fs.existsSync(alias))return res.sendFile(alias);
  const shell=path.join(site,'shell.html');
  const indexFile=fs.existsSync(shell)?shell:fs.existsSync(path.join(site,'index.html'))?path.join(site,'index.html'):path.join(__dirname,'..','frontend','index.html');
  if(fs.existsSync(indexFile)) return res.sendFile(indexFile);
  return res.status(404).send('Not found');
});

async function start(){
  const connected=await connectDatabase();
  if(!connected)console.warn('Using file-backed account storage without MongoDB.');
  app.listen(PORT,process.env.VYPAX_HOST||'0.0.0.0',()=>console.log(`Vypax website server running on http://localhost:${PORT}${getDatabase()?' (database enabled)':' (file-backed auth)'}`));
}
start().catch(error=>{
  console.error('Failed to start server:',error.message);
  process.exitCode=1;
});
