const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../frontend/index.html'),'utf8');

test('the supplied Vypax site contains its portfolios and page renderer',()=>{
  for(const text of ['People. Technology. Business Growth.','Workforce Solutions','IT Services','renderHomePage','renderServicePage','renderContactPage','renderCareersPage','renderApp'])
    assert.ok(html.includes(text),text);
  assert.ok(html.includes('id="app-root"'));
  assert.ok(html.includes('href="#/staffing"'));
  assert.ok(html.includes('href="#/development"'));
});

test('inline site JavaScript parses and embedded imagery is present',()=>{
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const executable=scripts.filter(([,attrs,body])=>!attrs.includes('src=')&&!attrs.includes('application/ld+json')&&body.trim());
  assert.ok(executable.length>=2);
  for(const [, ,body] of executable)new vm.Script(body);
  assert.ok((html.match(/data:image\//g)||[]).length>=3);
});

test('forms use the confirmed Vypax email destination',()=>{
  assert.ok(html.includes("email: 'vypaxtechnologies@gmail.com'"));
  assert.ok(html.includes("formEmail: 'vishnuchauhann911@gmail.com'"));
  assert.ok(html.includes('Open Email App'));
  assert.ok(html.includes('Your enquiry has not been sent yet.'));
  assert.ok(html.includes("const mailtoUrl = 'mailto:' + CONTACT.formEmail"));
  assert.ok(html.includes('vypax-enquiry-form'));
  assert.ok(html.includes('career-application-form'));
});
