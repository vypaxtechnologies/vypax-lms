const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const site=path.join(root,'frontend/public/site');
const business=['index.html','services.html','about.html','contact.html','careers.html','career-application.html'];
const load=file=>fs.readFileSync(path.join(site,file),'utf8');
function visibleText(html){
  const stack=[];let text='';
  for(const token of html.match(/<!--[\s\S]*?-->|<[^>]*>|[^<]+/g)||[]){
    if(token.startsWith('<!--'))continue;
    if(token.startsWith('</')){const name=token.match(/^<\/([\w-]+)/)?.[1];let i=stack.map(x=>x.name).lastIndexOf(name);if(i>=0)stack.length=i;continue;}
    if(token.startsWith('<')){const name=token.match(/^<([\w-]+)/)?.[1];if(!name)continue;const off=/\s(?:hidden|inert|disabled)(?:\s|=|>)/.test(token)||['script','style','head'].includes(name);if(!['input','img','br','meta','link','source','hr'].includes(name))stack.push({name,off});continue;}
    if(!stack.some(x=>x.off))text+=' '+token;
  }
  return text.replace(/\s+/g,' ');
}
test('six public business pages hide learning before JavaScript and keep company careers',()=>{
  for(const file of business){const html=load(file);const nav=html.match(/<nav\b[\s\S]*?<\/nav>/)[0];const visible=visibleText(nav);
    for(const label of ['Home','IT Services','About','Careers','Contact'])assert.ok(visible.includes(label),file+' '+label);
    assert.doesNotMatch(visible,/Learning|Sign in|Hackathon|Learner|Training/iu,file);
    assert.doesNotMatch(visibleText(html),/EdTech|Vypax Learn|Practical learning|career training|technology quizzes|A new skill/iu,file);
    for(const marker of html.matchAll(/<[^>]*data-learning-feature[^>]*>/g)){assert.match(marker[0],/\shidden(?:\s|>)/,file);if(marker[0].startsWith('<option'))assert.match(marker[0],/\sdisabled(?:\s|>)/,file);else assert.match(marker[0],/\sinert(?:\s|>)/,file);}
    assert.match(html,/src="site-features\.js"/);
    assert.match(html,/<form id="enquiry-form" action="\/api\/enquiries" method="POST">/);
  }
});
test('feature classification covers iframe and extensionless business URLs',()=>{
  const source=load('site-features.js');
  for(const pathname of ['/','/site/','/site','/index','/index.html','/contact','/site/contact.html']){const context={document:{documentElement:{dataset:{}}},location:{pathname}};vm.runInNewContext(source,context);assert.equal(context.document.documentElement.dataset.learningVisible,'false',pathname);}
  for(const pathname of ['/skills','/site/lesson.html','/account']){const context={document:{documentElement:{dataset:{}}},location:{pathname}};vm.runInNewContext(source,context);assert.equal(context.document.documentElement.dataset.learningVisible,'true',pathname);}
});
test('visibility can be restored without deleting learning markup or routes',async()=>{
  const {applyLearningVisibility}=await import(pathToFileURL(path.join(root,'frontend/scripts/site-visibility.js')));
  const restored=applyLearningVisibility(load('index.html'),{visible:true});
  assert.match(restored,/<details class="nav-dropdown" data-learning-feature>/);
  assert.match(restored,/href="skills.html"/);assert.match(restored,/href="hackathons.html"/);
  assert.doesNotMatch(restored,/<[^>]+data-learning-feature[^>]*\sinert/);
  assert.equal(fs.readdirSync(site).filter(f=>f.endsWith('.html')).length,43);
  for(const file of ['skills.html','lesson.html','account.html','portal.html','programs.html','hackathons.html']){assert.ok(fs.existsSync(path.join(root,'frontend/dist',file)),file);assert.match(fs.readFileSync(path.join(root,'frontend/dist/site',file),'utf8'),/name="robots" content="noindex,follow"/);}
});
test('business sitemap excludes learning but full route manifest is preserved',async()=>{
  const manifest=await import(pathToFileURL(path.join(root,'frontend/src/seo-pages.js')));
  assert.equal(manifest.ALL_SITE_PAGES.length,43);assert.deepEqual(manifest.SEO_PAGES.map(p=>p.file).sort(),[...business].sort());
  const sitemap=fs.readFileSync(path.join(root,'frontend/dist/sitemap.xml'),'utf8');
  assert.equal((sitemap.match(/<loc>/g)||[]).length,6);assert.doesNotMatch(sitemap,/skills|training|internship|hackathon|career-path|partner|program-/);
});
