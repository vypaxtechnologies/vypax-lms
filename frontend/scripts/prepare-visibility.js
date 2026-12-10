import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_FEATURES, isBusinessPage, applyLearningVisibility } from './site-visibility.js';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/site');
for (const file of (await readdir(dir)).filter(file => file.endsWith('.html'))) {
  const target = path.join(dir, file);
  const source = await readFile(target, 'utf8');
  let result = applyLearningVisibility(source, { visible: SITE_FEATURES.learning || !isBusinessPage(file) });
  if (!SITE_FEATURES.learning && !isBusinessPage(file)) {
    const meta = '<meta name="robots" content="noindex,follow">';
    result = /<meta\b[^>]*name="robots"[^>]*>/i.test(result) ? result.replace(/<meta\b[^>]*name="robots"[^>]*>/i, meta) : result.replace('</head>', meta + '</head>');
  } else {
    result = result.replace(/<meta\b[^>]*name="robots"[^>]*>/i, '');
  }
  if (result !== source) await writeFile(target, result);
}
console.log(`Learning promotion ${SITE_FEATURES.learning ? 'enabled' : 'hidden'}; direct learning files preserved.`);
