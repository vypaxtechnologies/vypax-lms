const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'frontend/index.html'),'utf8');

test('supplied site includes responsive navigation and portfolio routes',()=>{
  for(const marker of ['mobile-menu-btn','mobile-drawer','parseHash','#/staffing','#/recruitment','#/payroll','#/development','#/digital-growth','#/careers','#/contact'])
    assert.ok(html.includes(marker),marker);
  assert.ok(html.includes('aria-expanded'));
  assert.ok(html.includes('sm:')&&html.includes('lg:'));
});

test('learning source remains in the repository while the supplied site is published',()=>{
  assert.ok(fs.existsSync(path.join(root,'frontend/public/site/skills.html')));
  assert.ok(fs.existsSync(path.join(root,'frontend/public/site/hackathons.html')));
  const config=fs.readFileSync(path.join(root,'frontend/vite.config.js'),'utf8');
  assert.ok(config.includes('publicDir:false'));
});
