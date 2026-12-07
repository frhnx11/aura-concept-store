import media from '../data/media.json';

export const image = (key) => media.images[key] ?? null;
export const video = (key) => media.videos[key] ?? null;
export const src = (key) => media.images[key]?.src ?? media.videos[key]?.poster ?? '';
export const allCredits = () => [
  ...Object.entries(media.images).map(([k, v]) => ({ key: k, type: 'Photo', by: v.by, url: v.url })),
  ...Object.entries(media.videos).map(([k, v]) => ({ key: k, type: 'Video', by: v.by, url: v.url })),
];
