import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ALL_SITE_PAGES} from '../src/seo-pages.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const routes=new Map(ALL_SITE_PAGES.map(page=>[page.file,page.path]));
let html=fs.readFileSync(path.join(root,'public/site/index.html'),'utf8');
// Retain the application shell for the other routes.
fs.copyFileSync(path.join(root,'dist/index.html'),path.join(root,'dist/shell.html'));

// Serve the homepage directly so its content is available before JavaScript loads.
// Other pages keep their existing public routes and the retained site application.
html=html.replace(/\b(href|src)="([^"]+)"/g,(match,attribute,value)=>{
  if(/^(?:[a-z]+:|\/|#|\/\/)/i.test(value))return match;
  const parts=value.match(/^([^?#]+)(.*)$/);
  if(!parts)return match;
  const [,file,suffix]=parts;
  const target=attribute==='href'&&routes.has(file)?routes.get(file):'/site/'+file;
  return attribute+'="'+target+suffix+'"';
});
fs.writeFileSync(path.join(root,'dist/index.html'),html);
