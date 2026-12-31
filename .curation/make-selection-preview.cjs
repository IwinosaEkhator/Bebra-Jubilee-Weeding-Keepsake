const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const source = process.argv[2];
const picks = JSON.parse(fs.readFileSync(path.join(__dirname, 'selection.json'), 'utf8'));
const columns = 5, tileWidth = 220, photoHeight = 170, captionHeight = 39;

async function main() {
  const layers = [];
  for (let i = 0; i < picks.length; i++) {
    const pick = picks[i], left = (i % columns) * tileWidth, top = Math.floor(i / columns) * (photoHeight + captionHeight);
    const photo = await sharp(path.join(source, pick.name)).rotate().resize(tileWidth - 8, photoHeight - 8, { fit: 'cover', position: 'attention' }).png().toBuffer();
    layers.push({ input: photo, left: left + 4, top: top + 4 });
    const caption = Buffer.from(`<svg width="${tileWidth}" height="${captionHeight}"><rect width="100%" height="100%" fill="#f4f0e7"/><text x="5" y="16" font-size="14" font-family="Arial" fill="#252320">${pick.name}</text><text x="5" y="32" font-size="11" font-family="Arial" fill="#612c39">${pick.section.replace(/&/g, '&amp;')}</text></svg>`);
    layers.push({ input: caption, left, top: top + photoHeight });
  }
  const rows = Math.ceil(picks.length / columns);
  const output = path.resolve(__dirname, '../PHOTO_SELECTION_PREVIEW.jpg');
  await sharp({ create: { width: columns * tileWidth, height: rows * (photoHeight + captionHeight), channels: 3, background: '#e9e1d7' } }).composite(layers).jpeg({ quality: 87 }).toFile(output);
  console.log(output);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
