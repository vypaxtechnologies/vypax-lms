/* Enquiry data is loaded only from the server-authorized administrator API. */
(() => {
  const welcome=document.querySelector('#admin-welcome');
  const status=document.querySelector('#admin-status');
  const content=document.querySelector('#admin-content');
  const logout=document.querySelector('#admin-logout');
  const inbox=document.querySelector('.admin-inbox');
  const list=document.querySelector('#enquiry-list');
  const inboxStatus=document.querySelector('#enquiry-status');
  const count=document.querySelector('#enquiry-count');
  const pageLabel=document.querySelector('#enquiry-page');
  const previous=document.querySelector('#enquiry-prev');
  const next=document.querySelector('#enquiry-next');
  const filters=document.querySelector('#enquiry-filters');
  const refresh=document.querySelector('#enquiry-refresh');
  const search=document.querySelector('#enquiry-search');
  const type=document.querySelector('#enquiry-type-filter');
  const names={general:'General enquiry',consultation:'Consultation request',hackathon:'Hackathon enquiry',partnership:'Partnership',internship:'Internship application',career:'Career application',communication:'Communication registration'};
  const emailStates={sent:'Email accepted by provider',pending:'Email pending',failed:'Email failed','not-configured':'Email service not configured'};
  let page=1,totalPages=1,requestNumber=0,busy=false;
  const element=(tag,text,className)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text??'');if(className)node.className=className;return node;};
  const date=value=>{const parsed=new Date(value);return value&&!Number.isNaN(parsed.getTime())?parsed.toLocaleString():'Date unavailable';};
  function setBusy(value){
    busy=value;inbox.setAttribute('aria-busy',String(value));
    for(const control of [...filters.elements,refresh])control.disabled=value;
    previous.disabled=value||page<=1;next.disabled=value||page>=totalPages;
  }
  function deny(error){
    if(error.status!==401&&error.status!==403)return false;
    list.replaceChildren();document.querySelector('#learner-list').replaceChildren();content.hidden=true;
    if(error.status===401){location.replace('account.html?next=admin.html');return true;}
    welcome.textContent='Administrator access required.';
    status.textContent='Access denied. Your account does not have permission to view enquiries. Sign out to use an administrator account.';
    logout.hidden=false;return true;
  }
  function render(enquiry){
    const card=element('article',undefined,'admin-enquiry-card');
    const heading=element('div',undefined,'admin-enquiry-heading');
    const title=element('h3',enquiry.title||names[enquiry.type]||'Website enquiry');
    heading.append(title,element('span',emailStates[enquiry.emailStatus]||'Email status unavailable','admin-email-status'));
    card.append(heading);
    const meta=element('p',(names[enquiry.type]||'Website enquiry')+' · '+date(enquiry.createdAt),'admin-enquiry-meta');
    card.append(meta);
    if(enquiry.subject)card.append(element('p',enquiry.subject,'admin-enquiry-subject'));
    if(enquiry.replyTo){const reply=element('a',enquiry.replyTo,'admin-enquiry-reply');reply.href='mailto:'+encodeURIComponent(enquiry.replyTo);card.append(reply);}
    const details=element('details');details.append(element('summary','View submitted details'));
    const fields=element('dl',undefined,'admin-enquiry-fields');
    for(const field of Array.isArray(enquiry.fields)?enquiry.fields:[]){
      if(!Array.isArray(field)||field.length<2)continue;
      const row=element('div');row.append(element('dt',field[0]),element('dd',field[1]));fields.append(row);
    }
    details.append(fields);
    if(Array.isArray(enquiry.attachmentNames)&&enquiry.attachmentNames.length){
      details.append(element('p','Submitted attachments: '+enquiry.attachmentNames.map(String).join(', '),'admin-enquiry-attachments'));
    }
    details.append(element('p','Reference: '+String(enquiry.id||'—'),'fine'));card.append(details);return card;
  }
  async function start(){
    const {apiRequest}=await import('./api-client.js');
    async function loadEnquiries(requestedPage=1){
      const sequence=++requestNumber;
      setBusy(true);list.replaceChildren();inboxStatus.textContent='Loading enquiries…';
      try{
        const query=new URLSearchParams({page:String(requestedPage),limit:'25',q:search.value.trim(),type:type.value});
        const result=await apiRequest('admin/enquiries?'+query.toString());
        if(sequence!==requestNumber)return false;
        if(!Array.isArray(result.enquiries))throw new Error('The inbox response could not be read. Please refresh.');
        page=Number(result.page)||requestedPage;totalPages=Math.max(1,Number(result.totalPages)||1);
        const total=Math.max(0,Number(result.total)||0);
        count.textContent=total+' '+(total===1?'enquiry':'enquiries')+(search.value.trim()||type.value?' matching your filters':' in total');
        pageLabel.textContent='Page '+page+' of '+totalPages;
        for(const enquiry of result.enquiries)list.append(render(enquiry));
        inboxStatus.textContent=result.enquiries.length?'Showing '+result.enquiries.length+' '+(result.enquiries.length===1?'enquiry.':'enquiries.'):(search.value.trim()||type.value?'No enquiries match these filters. Change the search or form type.':'No enquiries have been received yet.');
        welcome.textContent='Review enquiries and applications submitted through the Vypax website.';
        status.textContent='';content.hidden=false;logout.hidden=false;return true;
      }catch(error){
        if(sequence!==requestNumber)return false;
        if(deny(error))return false;
        content.hidden=false;welcome.textContent='The enquiry inbox is temporarily unavailable.';
        inboxStatus.textContent=error.message||'Unable to load enquiries. Please refresh to try again.';
        count.textContent='Enquiry count unavailable';return false;
      }finally{if(sequence===requestNumber)setBusy(false);}
    }
    filters.addEventListener('submit',event=>{event.preventDefault();if(!busy)loadEnquiries(1);});
    refresh.addEventListener('click',()=>{if(!busy)loadEnquiries(page);});
    previous.addEventListener('click',()=>{if(!busy&&page>1)loadEnquiries(page-1);});
    next.addEventListener('click',()=>{if(!busy&&page<totalPages)loadEnquiries(page+1);});
    logout.addEventListener('click',async()=>{
      logout.disabled=true;status.textContent='Signing out…';
      try{await apiRequest('auth/logout',{method:'POST',json:{}});list.replaceChildren();location.replace('account.html?next=admin.html');}
      catch(error){status.textContent=error.message||'Unable to sign out. Please try again.';logout.disabled=false;}
    });
    if(await loadEnquiries(1)){
      // Retain the existing learner overview without delaying or blocking the inbox.
      try{
        const overview=await apiRequest('admin/overview');
        if(overview.admin?.name)welcome.textContent='Welcome, '+overview.admin.name+'. Review website enquiries below.';
        document.querySelector('#learner-count').textContent=overview.totalLearners||0;
        document.querySelector('#position-count').textContent=overview.openPositions||0;
        const body=document.querySelector('#learner-list');body.replaceChildren();
        for(const learner of overview.learners||[]){const row=element('tr');for(const value of [learner.name||'—',learner.email,date(learner.createdAt)])row.append(element('td',value));body.append(row);}
        document.querySelector('#empty-learners').hidden=Boolean(overview.learners?.length);
      }catch(error){if(!deny(error))document.querySelector('#empty-learners').textContent='Learner overview could not be loaded.';}
    }
  }
  start().catch(error=>{welcome.textContent='The admin dashboard could not be loaded.';status.textContent=error.message||'Please reload to try again.';});
})();
