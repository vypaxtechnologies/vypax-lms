const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const dataDir=path.resolve(process.env.VYPAX_DATA_DIR||path.join(__dirname,'data'));
const file=path.join(dataDir,'enquiries.json');
function read(){
  try{
    const records=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!Array.isArray(records))throw new Error('Invalid enquiry storage.');
    return records;
  }catch(error){if(error.code==='ENOENT')return [];throw error;}
}
function write(records){
  fs.mkdirSync(dataDir,{recursive:true,mode:0o700});
  const temp=file+'.'+randomUUID()+'.tmp';
  try{fs.writeFileSync(temp,JSON.stringify(records),{mode:0o600});fs.renameSync(temp,file);}
  finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}
}
function saveEnquiry({type='general',title,subject,replyTo,fields,attachments=[]}){
  const enquiry={id:randomUUID(),type,title:String(title),subject:String(subject),replyTo:String(replyTo),createdAt:new Date().toISOString(),emailStatus:'pending',
    fields:fields.map(([label,value])=>[String(label).slice(0,150),String(value??'').slice(0,10000)]),
    attachmentNames:attachments.map(item=>String(item.filename).slice(0,255))};
  const records=read();records.push(enquiry);write(records);return enquiry;
}
function setEmailStatus(id,status){
  const records=read(),enquiry=records.find(item=>item.id===id);
  if(!enquiry)throw new Error('Enquiry was not found.');
  enquiry.emailStatus=status;write(records);
}
function listEnquiries({page=1,limit=25,q='',type=''}={}){
  const search=String(q).trim().toLowerCase().slice(0,100);
  const records=read().filter(item=>(!type||item.type===type)&&(!search||[item.title,item.replyTo,...item.fields.flat()].join(' ').toLowerCase().includes(search)))
    .sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.id.localeCompare(a.id));
  const total=records.length,totalPages=Math.max(1,Math.ceil(total/limit));
  page=Math.min(page,totalPages);
  return {enquiries:records.slice((page-1)*limit,page*limit),total,page,totalPages};
}
module.exports={saveEnquiry,setEmailStatus,listEnquiries};
