import {THUMBNAIL_VERSION,THUMBNAIL_NAMES} from './portrait-thumbnail-manifest.js';
// Figma portrait release 1. Prior WebP portraits remain untouched as backup.
const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const PORTRAIT_VER = '20261212-figma1';

export const PORTRAIT_FILES = {
  Chloe: 'chloe',
  Draco: 'draco',
  Harry: 'harry',
  Ron: 'ron',
  Hermione: 'hermione',
  Theodore: 'theodore',
  Cassian: 'cassian',
  Adrian: 'adrian',
  Fred: 'fred',
  George: 'george',
  Percy: 'percy',
  Annabeth: 'annabeth',
  Luke: 'luke',
  Lucian: 'lucian',
  Clarisse: 'clarisse',
  Jason: 'jason',
  Eddie: 'eddie',
  Freddy: 'freddy',
  Susie: 'susie',
  Rowan: 'rowan',
  Vale: 'vale',
  Moss: 'moss',
  Pansy: 'pansy',
  Riven: 'riven'
};

const LOWER_MAP = Object.fromEntries(
  Object.entries(PORTRAIT_FILES).map(([k, slug]) => [k.toLowerCase(), { canonical: k, slug }])
);

function resolveCharacter(name) {
  const raw = String(name ?? '').trim().replace(/^Professor\s+/i, '');
  if (!raw) return null;
  if (PORTRAIT_FILES[raw]) return { canonical: raw, slug: PORTRAIT_FILES[raw] };
  return LOWER_MAP[raw.toLowerCase()] || null;
}

export function portraitUrl(name) {
  const hit = resolveCharacter(name);
  return hit ? `./assets/portraits/figma-v1/${hit.slug}.png?v=${PORTRAIT_VER}` : '';
}

export function portraitThumbnailUrl(name){
  const hit=resolveCharacter(name);
  return hit&&THUMBNAIL_NAMES.has(hit.slug)?'./assets/portraits/thumb-v1/'+hit.slug+'.webp?v='+THUMBNAIL_VERSION:portraitUrl(name);
}
export function portraitArt(name, outfit, small=false) {
  const hit = resolveCharacter(name);
  if (!hit) return '';
  const costume = hit.slug === 'chloe' && ['camp','evening'].includes(outfit);
  const src = costume ? './assets/portraits/chloe-' + (outfit === 'camp' ? '0' : '1') + '.webp?v=camp3' : small ? portraitThumbnailUrl(name) : portraitUrl(name);
  const loading = hit.slug === 'chloe' ? 'eager' : 'lazy';
  const backup=small&&!costume&&src!==portraitUrl(name)?' data-portrait-full="'+e(portraitUrl(name))+'"':'';
  return `<img class="cast-portrait portrait-v2 portrait-photo" data-character="${e(hit.canonical)}"${backup} src="${src}" alt="${e(hit.canonical)} 角色肖像" width="360" height="480" loading="${loading}" decoding="async">`;
}
