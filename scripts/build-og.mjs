// Generates one Open Graph image (1200×630) per language from the hero artwork.
// Usage: npm run og [path-to-artwork]
// Re-run after replacing the artwork (see README). Images are committed in public/og/.
// The Arabic image needs an Arabic system font (e.g. Noto Naskh Arabic) for shaping.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const artPath = process.argv[2] ?? 'src/assets/pegasus-placeholder.svg';

const EDITIONS = {
  en: { lines: ['We stand up', 'for justice.'], sub: 'Memory, land and justice · from Oujda', rtl: false },
  fr: { lines: ['Nous nous levons', 'pour la justice.'], sub: 'Mémoire, terre et justice · depuis Oujda', rtl: false },
  es: { lines: ['La justicia se', 'defiende de pie.'], sub: 'Memoria, tierra y justicia · desde Oujda', rtl: false },
  ar: { lines: ['نقف دفاعًا', 'عن العدالة.'], sub: 'الذاكرة والأرض والعدالة · من وجدة', rtl: true },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const art = await sharp(await readFile(artPath), { density: 144 })
  .resize(630, 630, { fit: 'contain', background: { r: 11, g: 11, b: 13, alpha: 1 } })
  .png()
  .toBuffer();
const artRtl = await sharp(art).flop().toBuffer();

for (const [lang, e] of Object.entries(EDITIONS)) {
  // LTR: text on the left, horse on the right. RTL: mirrored.
  const x = e.rtl ? 1128 : 72;
  // For RTL text, "start" is the right edge; LTR labels (brand, domain) use "end" there.
  const anchor = 'start';
  const ltrAnchor = e.rtl ? 'end' : 'start';
  const serif = e.rtl ? "'Noto Naskh Arabic', 'Noto Sans Arabic', serif" : "Georgia, 'DejaVu Serif', serif";
  const sans = e.rtl ? "'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" : "'DejaVu Sans', Arial, sans-serif";
  const size = e.rtl ? 66 : 58;
  const svg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0B0B0D"/>
  <rect x="${e.rtl ? 1072 : 72}" y="150" width="56" height="4" fill="#C43B32"/>
  <text x="${x}" y="210" text-anchor="${ltrAnchor}" fill="#F3EFE8" font-family="Georgia, 'DejaVu Serif', serif" font-size="34" letter-spacing="4" direction="ltr">PEGASUS JUSTICE</text>
  <text x="${x}" y="300" text-anchor="${anchor}" direction="${e.rtl ? 'rtl' : 'ltr'}" fill="#F3EFE8" font-family="${serif}" font-weight="700" font-size="${size}">${esc(e.lines[0])}</text>
  <text x="${x}" y="${e.rtl ? 385 : 370}" text-anchor="${anchor}" direction="${e.rtl ? 'rtl' : 'ltr'}" fill="#F3EFE8" font-family="${serif}" font-weight="700" font-size="${size}">${esc(e.lines[1])}</text>
  <text x="${x}" y="455" text-anchor="${anchor}" direction="${e.rtl ? 'rtl' : 'ltr'}" fill="#F3EFE8" fill-opacity=".75" font-family="${sans}" font-size="${e.rtl ? 28 : 24}">${esc(e.sub)}</text>
  <text x="${x}" y="560" text-anchor="${ltrAnchor}" direction="ltr" fill="#C43B32" font-family="'DejaVu Sans', Arial, sans-serif" font-size="22">pegasuslex.eu</text>
</svg>`);
  const out = `public/og/pegasus-justice-og-${lang}.png`;
  await sharp(svg)
    .composite([{ input: e.rtl ? artRtl : art, left: e.rtl ? 10 : 560, top: 0 }])
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(out);
  console.log(`OG image written to ${out}`);
}
