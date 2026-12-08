/* Dedicated Vypax handlers preserve each form's fields and validation. */
(() => {
  const routes=[['#communication-registration-form','communication-registrations'],['form[data-enquiry-category="Hackathon"]','hackathon-enquiries']];
  for(const [selector,endpoint] of routes){
    const form=document.querySelector(selector);
    if(!form)continue;
    form.action='/api/'+endpoint;
    let status=form.querySelector('[role="status"]');
    if(!status){status=document.createElement('p');status.setAttribute('role','status');form.append(status);}
    let pending=false;
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(pending||!form.reportValidity())return;
      const button=form.querySelector('[type="submit"]');
      pending=true;if(button)button.disabled=true;
      status.textContent='Sending to Vypax…';
      try{
        const {apiRequest}=await import('./api-client.js');
        const result=await apiRequest(endpoint,{method:'POST',body:new FormData(form)});
        if(!result.ok)throw new Error(result.error||'Unable to send your form.');
        status.textContent=result.message;form.reset();
      }catch(error){status.textContent=error.message||'Unable to send. Please try again.';}
      finally{pending=false;if(button)button.disabled=false;}
    });
  }
})();
