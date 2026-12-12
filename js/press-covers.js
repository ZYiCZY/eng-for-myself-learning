// Illustrated painterly editorial covers (640x380 WebP) for Press & Editorial Lab.
const covers = {
  'PRESS-001': ['AI × EDUCATION', 'AI 能幫學生快速答對問題，但這就等於真正學會了嗎？', './assets/covers/press-001.webp'],
  'PRESS-002': ['AI × ENERGY', 'AI 背後需要多少電力？資料中心正在改變能源規劃。', './assets/covers/press-002.webp'],
  'PRESS-003': ['CYBERSECURITY', '一場校園資安演練，揭露技術之外的管理漏洞。', './assets/covers/press-003.webp'],
  'PRESS-004': ['CIRCULAR ECONOMY', '垃圾不是只能丟掉，它也可能成為新的經濟資源。', './assets/covers/press-004.webp'],
  'PRESS-005': ['FINTECH × TRUST', '當貨幣變成數位代幣，支付效率與信任該如何兼顧？', './assets/covers/press-005.webp'],
  'LAB-001': ['ECONOMICS × COMEDY', '只有四名公民的王國，竟然也能發生財政危機。', './assets/covers/lab-001.webp'],
  'LAB-002': ['SUPPLY CHAIN', '一個比咖啡還便宜的零件，竟然讓整條產線停擺。', './assets/covers/lab-002.webp'],
  'LAB-003': ['SMART MANUFACTURING', '當數位分身要求停掉一台正常機器，究竟誰才是對的？', './assets/covers/lab-003.webp'],
  'LAB-004': ['COGNITION × AI', '遊戲分數進步了，真的代表認知能力也變好了嗎？', './assets/covers/lab-004.webp'],
  'LAB-006': ['STREAMING × RECOMMENDATIONS', '更多點擊是否真的代表更滿意？', './assets/covers/lab-006.webp?v=20261212-sims1'],
  'LAB-005': ['AI AGENTS × WORK', '三個同名的 Alex，一個擅自決定的 AI，事情開始失控。', './assets/covers/lab-005.webp'],
  'TOEFL-001': ['TOEFL × URBAN ECOLOGY', '為什麼城市裡的鳥清晨唱歌音調變高了？標準美式托福學術精讀。', './assets/posters/editorial-lab.webp']
};

export function getPressCover(episode) {
  const item = covers[episode];
  if (!item) return null;
  const [label, teaser, src] = item;
  return { label, teaser, src };
}
