const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const source = process.argv[2];
const destination = path.resolve(__dirname, '../public/photos');
const selections = JSON.parse(fs.readFileSync(path.join(__dirname, 'selection.json'), 'utf8'));
fs.mkdirSync(destination, { recursive: true });

async function main() {
  const report = [];
  for (const item of selections) {
    const input = path.join(source, item.name);
    if (!fs.existsSync(input)) throw new Error(`Missing original: ${item.name}`);
    const output = path.join(destination, item.name.replace(/\.jpe?g$/i, '.webp'));
    const image = sharp(input, { failOn: 'error' }).rotate();
    const original = await image.metadata();
    const result = await image.resize({ width: item.section === 'Opening' || item.section === 'Closing' ? 2400 : 2000, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(output);
    report.push({ name: item.name, originalWidth: original.width, originalHeight: original.height, width: result.width, height: result.height, bytes: result.size });
  }
  fs.writeFileSync(path.join(__dirname, 'image-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${report.length} photos prepared; ${(report.reduce((sum, item) => sum + item.bytes, 0) / 1048576).toFixed(1)} MiB total`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
