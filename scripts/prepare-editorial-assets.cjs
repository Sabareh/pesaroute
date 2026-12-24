const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const sharp = require('../apps/web/node_modules/sharp');
sharp.cache(false);
const manifest = require('../docs/editorial-photography-2026-09-06.json');

async function main() {
  const root = path.resolve(__dirname, '..');
  const web = path.join(root, 'apps/web/public/editorial/photos');
  const mobile = path.join(root, 'apps/mobile/assets/editorial/photos');
  fs.mkdirSync(web, { recursive: true });
  fs.mkdirSync(mobile, { recursive: true });
  for (const asset of manifest.assets) {
    const source = path.join(root, asset.file);
    const provenance = `Photograph by ${asset.creator}. Source: ${asset.source}. License: ${asset.license}. Retrieved/verified ${manifest.date}. Local resized crop; no AI generation. Stock models are not PesaRoute customers.`;
    const input = () => asset.crop ? sharp(source).extract(asset.crop) : sharp(source);
    await input().resize({ width: asset.hero ? 1600 : 1200, height: asset.hero ? 1064 : 900, fit: 'cover', position: asset.position }).webp({ quality: 82 }).toFile(path.join(web, `${asset.key}-photo.webp`));
    await input().resize({ width: 720, height: 540, fit: 'cover', position: asset.position }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(mobile, `${asset.key}.jpg`));
    for (const file of [source, path.join(web, `${asset.key}-photo.webp`), path.join(mobile, `${asset.key}.jpg`)]) {
      execFileSync(process.execPath, [path.join(root, '.agents/skills/impeccable/scripts/embed-prompt.mjs'), file, '--prompt', provenance]);
    }
    console.log(`${asset.key}: web + bundled mobile asset ready`);
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
