// Loaded only by the test child process; never used by the application server.
const Module=require('node:module');
const fs=require('node:fs');
const load=Module._load;
Module._load=function(name,...args){
  if(name==='resend')return {Resend:class{emails={send:async mail=>{
    if(process.env.MAIL_CAPTURE_FAIL==='1')return {error:{message:'Synthetic provider failure'}};
    fs.appendFileSync(process.env.MAIL_CAPTURE_FILE,JSON.stringify(mail)+'\n');
    return {data:{id:'local-test'},error:null};
  }}}};
  return load.call(this,name,...args);
};
