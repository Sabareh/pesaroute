/* Original code-modelled editorial art. No generated photography or copied brand assets. */
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '..');
const local = createRequire(path.join(root, 'apps/web/package.json'));
const ts = local('typescript');
const sharp = local('sharp');
const { chromium } = require('playwright');
const scenePath = path.join(root, 'apps/web/app/components/LearningVisualScene.ts');
const modelPath = path.join(root, 'apps/web/app/lib/learningVisuals.ts');
const output = path.join(root, 'apps/web/public/editorial/sculptures');
const source = ts.transpileModule(fs.readFileSync(scenePath, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const stories = ts.transpileModule(fs.readFileSync(modelPath, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const html = `<!doctype html><style>body{margin:0}#scene{width:960px;height:720px}</style><div id="scene"></div><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">import {createLearningRenderer} from '/scene.js';import {visualStories} from '/stories.js';window.captureKind=kind=>{window.current?.dispose();window.current=createLearningRenderer(document.querySelector('#scene'),kind,visualStories[kind].background);window.current.render(kind==='access'?2:1);};window.ready=true;</script>`;
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') return res.end(html);
  res.setHeader('Content-Type', 'text/javascript');
  if (url.pathname === '/scene.js') return res.end(source);
  if (url.pathname === '/stories.js') return res.end(stories);
  const base = path.join(root, 'apps/web/node_modules/three');
  const target = path.resolve(base, '.' + url.pathname.replace(/^\/three/, ''));
  if (target.startsWith(base + path.sep) && fs.existsSync(target) && fs.statSync(target).isFile()) return res.end(fs.readFileSync(target));
  res.writeHead(404); res.end();
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    fs.mkdirSync(output, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.waitForFunction(() => window.ready);
    for (const kind of ['pool', 'access', 'costs', 'buffer', 'evidence', 'credit', 'allocation', 'agreement']) {
      await page.evaluate(kind => window.captureKind(kind), kind);
      const png = await page.locator('canvas').screenshot();
      const origin = `Original PesaRoute Three.js model, rendered with scripts/render-learning-art.cjs from apps/web/app/components/LearningVisualScene.ts. Subject: ${kind}. No external asset or generative model.`;
      await sharp(png).webp({ quality: 87 }).withMetadata({ exif: { IFD0: { ImageDescription: origin, Artist: 'PesaRoute' } } }).toFile(path.join(output, `${kind}.webp`));
      fs.writeFileSync(path.join(output, `${kind}.webp.prompt.txt`), origin + '\n');
      fs.writeFileSync(path.join(output, `${kind}.webp.json`), JSON.stringify({ prompt: origin }, null, 2) + '\n');
      console.log(kind);
    }
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
