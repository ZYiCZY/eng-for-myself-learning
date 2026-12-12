export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function getPosterForSeries(series = '', isPress = false) {
  const s = String(series || '').toUpperCase();
  if (s.includes('ROYAL DELUSION') || s.includes('GENTLEMEN')) return './assets/posters/royal-delusion.webp';
  if (s.includes('EXPERIMENT')) return './assets/posters/the-experiment.webp';
  if (s.includes('ASTERWICK')) return './assets/posters/grammar-lab.webp';
  if (s.includes('BRITISH')) return './assets/posters/everyday-stories.webp';
  if (s.includes('EVERYDAY') || s.includes('獨立短篇')) return './assets/posters/everyday-stories.webp';
  if (s.includes('LAB')) return './assets/posters/editorial-lab.webp';
  if (isPress || /PRESS|OECD|IEA|NIST|UNEP|BIS/.test(s)) return './assets/posters/press-editorial.webp';
  return './assets/posters/royal-delusion.webp';
}
