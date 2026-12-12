// Cinematic semi-realistic WebP character portraits for all 22 ECU cast members.
const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const PORTRAIT_VER = '20261212-portraits1';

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
  Moss: 'moss'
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
  return hit ? `./assets/portraits/${hit.slug}.webp?v=${PORTRAIT_VER}` : '';
}

export function portraitArt(name) {
  const hit = resolveCharacter(name);
  if (!hit) return '';
  const src = `./assets/portraits/${hit.slug}.webp?v=${PORTRAIT_VER}`;
  const loading = hit.slug === 'chloe' ? 'eager' : 'lazy';
  return `<img class="cast-portrait portrait-v2 portrait-photo" data-character="${e(hit.canonical)}" src="${src}" alt="${e(hit.canonical)} 角色肖像" width="360" height="480" loading="${loading}" decoding="async">`;
}
