// Step 1 of media sourcing: search Pexels for every slot and save candidates for curation.
// Usage: node --env-file=.env scripts/pexels-search.mjs <outDir>
import fs from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.PEXELS_API_KEY;
if (!KEY) throw new Error('PEXELS_API_KEY missing (.env)');
const out = process.argv[2];
await fs.mkdir(path.join(out, 'thumbs'), { recursive: true });

const PHOTO = {
  hero_land: ['misty mountain ridge', 'landscape'],
  fog_forest: ['foggy pine forest', 'landscape'],
  snow_peak: ['snowy mountain peak dramatic', 'landscape'],
  hiker_rain: ['hiker rain jacket', 'portrait'],
  editorial_puffer: ['puffer jacket fashion model', 'portrait'],
  editorial_outdoor_men: ['man outdoor jacket mountain', 'portrait'],
  editorial_outdoor_women: ['woman hiking jacket mountain', 'portrait'],
  texture: ['nylon fabric texture', 'landscape'],
  water_drops: ['water droplets fabric', 'landscape'],
  shell_jacket: ['rain jacket', 'portrait'],
  puffer: ['puffer jacket', 'portrait'],
  parka: ['parka winter coat', 'portrait'],
  vest: ['puffer vest', 'portrait'],
  fleece: ['fleece jacket', 'portrait'],
  halfzip: ['quarter zip pullover', 'portrait'],
  baselayer: ['thermal long sleeve shirt', 'portrait'],
  tights: ['running tights outdoor', 'portrait'],
  trousers: ['hiking pants', 'portrait'],
  cargo: ['cargo pants streetwear', 'portrait'],
  beanie: ['beanie hat', 'portrait'],
  backpack: ['hiking backpack', 'portrait'],
  gloves: ['winter gloves', 'portrait'],
};
const VIDEO = {
  v_hero: ['mountain fog aerial', 'landscape'],
  v_hike: ['hiking mountain ridge', 'landscape'],
  v_snow: ['snow mountain walking', 'landscape'],
  v_vert_jacket: ['jacket fashion', 'portrait'],
  v_vert_outdoor: ['hiker walking', 'portrait'],
  v_vert_rain: ['rain jacket', 'portrait'],
  v_fabric: ['fabric close up', 'portrait'],
};

const get = async (url) => {
  const r = await fetch(url, { headers: { Authorization: KEY } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const dl = async (url, file) => {
  try { await fs.access(file); return; } catch {}
  const r = await fetch(url); await fs.writeFile(file, Buffer.from(await r.arrayBuffer()));
};

const result = {};
for (const [slot, [q, orientation]] of Object.entries(PHOTO)) {
  const j = await get(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=${orientation}&per_page=20`);
  result[slot] = j.photos.map((p) => ({ id: p.id, w: p.width, h: p.height, by: p.photographer, alt: p.alt, original: p.src.original, url: p.url }));
  await Promise.all(j.photos.map((p) => dl(p.src.medium, path.join(out, 'thumbs', `${p.id}.jpg`))));
  console.log(slot, j.photos.length);
}
for (const [slot, [q, orientation]] of Object.entries(VIDEO)) {
  const j = await get(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=${orientation}&per_page=15&size=medium`);
  result[slot] = j.videos.map((v) => ({ id: v.id, w: v.width, h: v.height, dur: v.duration, by: v.user.name, url: v.url, image: v.image,
    files: v.video_files.map((f) => ({ q: f.quality, w: f.width, h: f.height, link: f.link, type: f.file_type })) }));
  await Promise.all(j.videos.map((v) => dl(v.image, path.join(out, 'thumbs', `v${v.id}.jpg`))));
  console.log(slot, j.videos.length);
}
await fs.writeFile(path.join(out, 'candidates.json'), JSON.stringify(result, null, 1));
