// Traces the cleaned logo masks (brand-source/masks) into SVG files in src/assets/brand.
import potrace from 'potrace';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const masks = path.join(root, 'brand-source', 'masks');
const out = path.join(root, 'src', 'assets', 'brand');
await fs.mkdir(out, { recursive: true });

const opts = { threshold: 128, turdSize: 8, optCurve: true, optTolerance: 0.8, alphaMax: 1.1 };
const trace = (file) => new Promise((res, rej) => {
  const t = new potrace.Potrace(opts);
  t.loadImage(path.join(masks, file), (err) => {
    if (err) return rej(err);
    // Whole units are plenty at this scale (canvas is ~2–5k units wide) and cut the path data roughly in half.
    const compact = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n))).replace(/, /g, ' ').replace(/ ?([MCLZ]) ?/g, '$1');
    res({ d: compact(t.getPathTag().match(/ d="([^"]+)"/)[1]), w: t._luminanceData.width, h: t._luminanceData.height });
  });
});

const svg = (w, h, body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>\n`;

const word = await trace('wordmark.png');
const green = await trace('wordmark-green.png');
// mono wordmark: uses currentColor so it can be recoloured (white on dark, ink on light)
await fs.writeFile(path.join(out, 'wordmark.svg'),
  svg(word.w, word.h, `<path fill="currentColor" fill-rule="evenodd" d="${word.d}"/>`, 'AURA'));
// two-tone primary wordmark
await fs.writeFile(path.join(out, 'wordmark-duo.svg'),
  svg(word.w, word.h, `<path fill="#000" fill-rule="evenodd" d="${word.d}"/><path fill="#007755" fill-rule="evenodd" d="${green.d}"/>`, 'AURA'));
// paths as JSON for inline React component
const a = await trace('monogram-a.png');
const four = await trace('mark-4.png');
await fs.writeFile(path.join(out, 'paths.json'), JSON.stringify({
  wordmark: { w: word.w, h: word.h, d: word.d, green: green.d },
  monogram: { w: a.w, h: a.h, d: a.d },
  mark4: { w: four.w, h: four.h, d: four.d },
}));
for (const [n, p] of Object.entries({ 'monogram-a': a, 'mark-4': four }))
  await fs.writeFile(path.join(out, `${n}.svg`), svg(p.w, p.h, `<path fill="currentColor" fill-rule="evenodd" d="${p.d}"/>`, 'AURA'));
console.log('traced', { word: word.d.length, green: green.d.length, a: a.d.length, four: four.d.length });
