// Genera la imagen Open Graph (1200×630) a partir de la ilustración del héroe.
// Uso: node scripts/build-og.mjs [ruta-ilustración]
// Si sustituyes la ilustración (ver README), vuelve a ejecutar este script.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const artPath = process.argv[2] ?? 'src/assets/pegasus-placeholder.svg';
const out = 'public/og/pegasus-justice-og.png';

const art = await sharp(await readFile(artPath), { density: 144 })
  .resize(630, 630, { fit: 'contain', background: { r: 11, g: 11, b: 13, alpha: 1 } })
  .png()
  .toBuffer();

const text = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0B0B0D"/>
  <rect x="72" y="150" width="56" height="4" fill="#C43B32"/>
  <text x="72" y="210" fill="#F3EFE8" font-family="Georgia, 'DejaVu Serif', serif" font-size="34" letter-spacing="4">PEGASUS JUSTICE</text>
  <text x="72" y="300" fill="#F3EFE8" font-family="Georgia, 'DejaVu Serif', serif" font-weight="700" font-size="58">La justicia se</text>
  <text x="72" y="370" fill="#F3EFE8" font-family="Georgia, 'DejaVu Serif', serif" font-weight="700" font-size="58">defiende de pie</text>
  <text x="72" y="450" fill="#F3EFE8" fill-opacity=".75" font-family="'DejaVu Sans', Arial, sans-serif" font-size="24">Memoria, tierra y justicia · desde Oujda</text>
  <text x="72" y="560" fill="#C43B32" font-family="'DejaVu Sans', Arial, sans-serif" font-size="22">pegasuslex.eu</text>
</svg>`);

await sharp(text)
  .composite([{ input: art, left: 560, top: 0 }])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile(out);

console.log(`OG image written to ${out}`);
