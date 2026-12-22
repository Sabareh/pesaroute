const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('../apps/web/node_modules/sharp');
const folder = path.resolve('.impeccable/review/visual-system-2026-09-06');
(async () => {
  const files = (await fs.readdir(folder)).filter(name => name.endsWith('.png') && !name.startsWith('sheet-')).sort();
  for (let offset = 0; offset < files.length; offset += 8) {
    const group = files.slice(offset, offset + 8);
    const layers = [];
    for (let i = 0; i < group.length; i++) {
      const label = Buffer.from(`<svg width="720" height="28"><rect width="720" height="28" fill="#122b42"/><text x="12" y="19" fill="white" font-family="Arial" font-size="14">${group[i]}</text></svg>`);
      const img = await sharp(path.join(folder, group[i])).resize({ width: 720, height: 450, fit: 'contain', background: '#e7ebee' }).toBuffer();
      const left = (i % 2) * 720, top = Math.floor(i / 2) * 478;
      layers.push({ input: label, left, top }, { input: img, left, top: top + 28 });
    }
    const name = `sheet-${String(offset / 8 + 1).padStart(2, '0')}.jpg`;
    await sharp({ create: { width: 1440, height: Math.ceil(group.length / 2) * 478, channels: 3, background: '#e7ebee' } }).composite(layers).jpeg({ quality: 85 }).toFile(path.join(folder, name));
    console.log(name, group.join(', '));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
