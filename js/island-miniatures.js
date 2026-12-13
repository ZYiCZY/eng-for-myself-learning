// Coordinated 16-bit cozy pixel art sprites for all 24 English Island residents.
const SPRITE_VER = '20261213-pixel1';
const cast = {
  Chloe: { scale: 0.90, role: '主角 · 溫莎小屋' },
  Draco: { scale: 1.03, role: '魔法世界 · 銀色莊園' },
  Harry: { scale: 0.99, role: '魔法世界 · 壁爐小屋' },
  Ron: { scale: 1.05, role: '魔法世界 · 紅銅小屋' },
  Hermione: { scale: 0.94, role: '魔法世界 · 象牙書房' },
  Theodore: { scale: 1.02, role: '魔法世界 · 靜謐檔案室' },
  Cassian: { scale: 1.02, role: '魔法世界 · 金色檔案室' },
  Adrian: { scale: 1.00, role: '魔法世界 · 琥珀寓所' },
  Fred: { scale: 1.06, role: '魔法世界 · 惡作劇工坊' },
  George: { scale: 1.06, role: '魔法世界 · 惡作劇工坊' },
  Pansy: { scale: 0.95, role: '魔法世界 · 絲絨寓所' },
  Percy: { scale: 1.02, role: '半神世界 · 潮汐海屋' },
  Annabeth: { scale: 0.96, role: '半神世界 · 建築師閣樓' },
  Luke: { scale: 1.06, role: '半神世界 · 旅人歇腳處' },
  Lucian: { scale: 1.03, role: '半神世界 · 午夜寓所' },
  Clarisse: { scale: 1.00, role: '半神世界 · 戰士木屋' },
  Jason: { scale: 1.03, role: '半神世界 · 天空亭' },
  Eddie: { scale: 1.03, role: 'The Gentlemen · 莊園' },
  Freddy: { scale: 1.01, role: 'The Gentlemen · 豪宅' },
  Susie: { scale: 0.96, role: 'The Gentlemen · 格拉斯寓所' },
  Riven: { scale: 1.01, role: '英語島 · 港灣寓所' },
  Rowan: { scale: 1.02, role: '文法學院 · 時態教授' },
  Vale: { scale: 1.01, role: '文法學院 · 邏輯教授' },
  Moss: { scale: 0.97, role: '文法學院 · 假設語氣教授' }
};

export const miniatureNames = Object.keys(cast);

export function miniature(name, outfit = 'casual') {
  const data = cast[name];
  if (!data) return '';
  const src = `./assets/sprites/${name.toLowerCase()}.webp?v=${SPRITE_VER}`;
  const outfitClass = name === 'Chloe' && outfit ? ` em-outfit-${outfit}` : '';
  return `<span class="em-mini-art em-pixel-wrap${outfitClass}" style="--mini-scale:${data.scale}" aria-hidden="true"><img class="em-pixel-sprite" src="${src}" alt="" width="160" height="220" loading="lazy" decoding="async" draggable="false"></span>`;
}
