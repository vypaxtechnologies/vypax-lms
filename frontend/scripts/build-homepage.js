import {build} from 'vite';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
await build({
  configFile:false,
  root,
  publicDir:false,
  logLevel:'warn',
  build:{
    outDir:path.join(root,'public/site'),
    emptyOutDir:false,
    minify:false,
    lib:{
      entry:path.join(root,'public/site/homepage-nexa.js'),
      name:'VypaxHomepage',
      formats:['iife'],
      fileName:()=> 'homepage-nexa.bundle.js'
    }
  }
});
