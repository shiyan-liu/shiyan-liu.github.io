import { build } from 'esbuild';
import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, '../zz/gift');
await rm(output, { recursive: true, force: true });
await mkdir(resolve(output, 'assets'), { recursive: true });
await build({
  entryPoints: [resolve(root, 'src/space-hold.tsx')],
  outdir: resolve(output, 'assets'),
  entryNames: 'app',
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  external: ['/zz/anniversary/*'],
  loader: { '.css': 'css', '.svg': 'dataurl' },
});
const template = await readFile(resolve(root, 'index.html'), 'utf8');
const version = async name => createHash('sha256').update(await readFile(resolve(output, 'assets', name))).digest('hex').slice(0, 12);
const cssVersion = await version('app.css');
const jsVersion = await version('app.js');
const html = template.replace('<script type="module" src="/src/space-hold.tsx"></script>', `<link rel="stylesheet" href="/zz/gift/assets/app.css?v=${cssVersion}"><script type="module" src="/zz/gift/assets/app.js?v=${jsVersion}"></script>`);
if (html === template) throw new Error('Space HTML entry point not found');
for (const path of ['../zz', '../zz/gift', '../zz/words', '../zz/mood', '../zz/snacks', '../zz/letter', '../zz/promise', '../zz/kitchen', '../zz/anniversary', '../gift']) {
  const pageOutput = resolve(root, path);
  await mkdir(pageOutput, {recursive: true});
  await writeFile(resolve(pageOutput, 'index.html'), html);
}
await copyFile(resolve(root, 'public/config.js'), resolve(output, 'config.js'));
await cp(resolve(root,'public/audio'),resolve(root,'../zz/audio'),{recursive:true});
await copyFile(resolve(root, 'public/mood-hearts.png'), resolve(output, 'assets/mood-hearts.png'));
await cp(resolve(root, 'public/snacks'), resolve(root, '../zz/snacks/assets'), { recursive: true });

await cp(resolve(root, 'public/menu'), resolve(root, '../zz/kitchen/images'), { recursive: true });

// Public game has its own bundle: no private-space UI or identity/session code.
const publicOutput=resolve(root,'../w');
await mkdir(resolve(publicOutput,'assets'),{recursive:true});
await build({entryPoints:[resolve(root,'src/public-words-entry.tsx')],outdir:resolve(publicOutput,'assets'),entryNames:'app',bundle:true,minify:true,format:'esm',platform:'browser',target:'es2020',loader:{'.css':'css','.svg':'dataurl'}});
const publicVersion=async name=>createHash('sha256').update(await readFile(resolve(publicOutput,'assets',name))).digest('hex').slice(0,12);
await copyFile(resolve(root,'public/config.js'),resolve(publicOutput,'config.js'));
await writeFile(resolve(publicOutput,'index.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="description" content="免登录，分享链接，和朋友玩一局双人默契猜词。"><title>默契猜词 · 和朋友想到一起</title><script src="/w/config.js"></script><link rel="stylesheet" href="/w/assets/app.css?v=${await publicVersion('app.css')}"></head><body><div id="root"></div><script type="module" src="/w/assets/app.js?v=${await publicVersion('app.js')}"></script></body></html>`);
