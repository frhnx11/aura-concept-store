// Step 2 of media sourcing: download the curated Pexels picks (scripts/media-selection.json)
// into public/media, transcode videos to light silent loops with posters (needs ffmpeg),
// and write src/data/media.json (paths + photographer credits). Idempotent.
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const sel = JSON.parse(await fs.readFile(path.join(root, 'scripts', 'media-selection.json'), 'utf8'));
const imgDir = path.join(root, 'public', 'media', 'img');
const vidDir = path.join(root, 'public', 'media', 'video');
const tmpDir = path.join(root, 'brand-source', 'video-raw');
for (const d of [imgDir, vidDir, tmpDir]) await fs.mkdir(d, { recursive: true });

const exists = async (f) => fs.access(f).then(() => true, () => false);
const download = async (url, file) => {
  if (await exists(file)) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await fs.writeFile(file, Buffer.from(await r.arrayBuffer()));
};
const pool = async (items, n, fn) => {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
};

const manifest = { images: {}, videos: {} };

await pool(Object.entries(sel.images), 6, async ([key, im]) => {
  const portrait = im.h > im.w;
  const width = key.startsWith('land-') || key.startsWith('forest-') || key.startsWith('peak-') ? 2200 : portrait ? 1300 : 1800;
  const file = path.join(imgDir, `${key}.jpg`);
  await download(`${im.original}?auto=compress&cs=tinysrgb&fit=max&w=${width}`, file);
  manifest.images[key] = { src: `/media/img/${key}.jpg`, w: im.w, h: im.h, alt: im.alt, by: im.by, url: im.url };
});
console.log('images done', Object.keys(manifest.images).length);

for (const [key, v] of Object.entries(sel.videos)) {
  const portrait = v.h > v.w;
  const target = portrait ? 720 : 1280; // shorter side
  const files = v.files.filter((f) => f.type === 'video/mp4' && f.w && f.h);
  files.sort((a, b) => Math.abs(Math.min(a.w, a.h) - target) - Math.abs(Math.min(b.w, b.h) - target));
  const raw = path.join(tmpDir, `${key}.mp4`);
  await download(files[0].link, raw);
  const out = path.join(vidDir, `${key}.mp4`);
  const poster = path.join(vidDir, `${key}.jpg`);
  const scale = portrait ? 'scale=720:-2' : 'scale=1280:-2';
  if (!(await exists(out)))
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-t', '12', '-an', '-vf', `${scale},fps=25`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  if (!(await exists(poster)))
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0.5', '-i', out, '-frames:v', '1', '-q:v', '4', poster]);
  manifest.videos[key] = { src: `/media/video/${key}.mp4`, poster: `/media/video/${key}.jpg`, portrait, by: v.by, url: v.url };
  console.log('video', key, ((await fs.stat(out)).size / 1e6).toFixed(1) + 'MB');
}

await fs.mkdir(path.join(root, 'src', 'data'), { recursive: true });
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
await fs.writeFile(path.join(root, 'src', 'data', 'media.json'),
  JSON.stringify({ images: sorted(manifest.images), videos: sorted(manifest.videos) }, null, 1));
console.log('manifest written');
