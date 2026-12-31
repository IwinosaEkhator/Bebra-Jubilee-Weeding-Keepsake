const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const source = process.argv[2];
const output = path.join(__dirname, 'sheets');
fs.mkdirSync(output, { recursive: true });
const files = fs.readdirSync(source).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort();
const width = 180, imageHeight = 150, labelHeight = 26, columns = 8, rows = 8;

async function main() {
  for (let start = 0; start < files.length; start += columns * rows) {
    const group = files.slice(start, start + columns * rows);
    const composites = [];
    for (let i = 0; i < group.length; i++) {
      const x = (i % columns) * width;
      const y = Math.floor(i / columns) * (imageHeight + labelHeight);
      const thumb = await sharp(path.join(source, group[i])).rotate().resize(width - 6, imageHeight - 6, { fit: 'contain', background: '#eee9e3' }).png().toBuffer();
      composites.push({ input: thumb, left: x + 3, top: y + 3 });
      const label = Buffer.from(`<svg width="${width}" height="${labelHeight}"><rect width="100%" height="100%" fill="#f4f0e7"/><text x="5" y="18" font-size="15" fill="#252320" font-family="Arial">${group[i]}</text></svg>`);
      composites.push({ input: label, left: x, top: y + imageHeight });
    }
    const sheet = path.join(output, `sheet-${String(Math.floor(start / (columns * rows)) + 1).padStart(2, '0')}.jpg`);
    await sharp({ create: { width: columns * width, height: rows * (imageHeight + labelHeight), channels: 3, background: '#ddd6cc' } }).composite(composites).jpeg({ quality: 84 }).toFile(sheet);
    process.stdout.write(`${sheet}\n`);
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
