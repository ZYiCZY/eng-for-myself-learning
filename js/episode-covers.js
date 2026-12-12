// Illustrated painterly episode covers (640x380 WebP) and spoiler-free hooks.
const data = {
  'AST-EP00': ['THE FIRST LETTER', '魔法學院迎新，一張不完整的神祕紙條。', './assets/posters/grammar-lab.webp'],
  'TG-EP01': ['THE CONTRACT', 'Freddy 簽了一份奇怪的合約，Eddie 發現他可能把自己賣了。', './assets/covers/tg-ep01.webp'],
  'TG-EP02': ['THE TAX BILL', '四人王國的納稅問題，正式進入荒謬的財政階段。', './assets/covers/tg-ep02.webp'],
  'TG-EP03': ['THE EMBASSY', '花園工具間成了外交使館，一份協議卻可能改變莊園的命運。', './assets/covers/tg-ep03.webp'],
  'TG-EP04': ['THE LEGAL FILE', '王國還沒獲得承認，合作公司已陷入法律與財務危機。', './assets/covers/tg-ep04.webp'],
  'TG-EP05': ['THE PUBLIC OFFERING', 'Freddy 打算把王國上市。Eddie 必須面對投資人的新條件。', './assets/covers/tg-ep05.webp'],
  'EXP-EP01': ['THE THIRTEENTH', '十二位受試者，卻記得同一位不在名單上的人。', './assets/covers/exp-ep01.webp'],
  'EXP-EP02': ['TOMORROW', '一份尚未發生的訪談紀錄，出現在實驗室的系統裡。', './assets/covers/exp-ep02.webp'],
  'EXP-EP03': ['THE PHOTOGRAPH', '一張合照帶來更多問題，研究團隊開始調查它的來源。', './assets/covers/exp-ep03.webp'],
  'EXP-EP04': ['THE PERSONNEL FILE', 'Daniel 開始懷疑自己進入實驗室之前的記憶。', './assets/covers/exp-ep04.webp'],
  'STORY-001': ['THE PECULIAR FLAT', '留學租屋、奇怪的櫥櫃，還有一位異常淡定的室友。', './assets/covers/story-001.webp'],
  'TG-EP06': ['THE AUDIT', 'Freddy 的帳本終於遇上獨立稽核。', './assets/posters/royal-delusion.webp'],
  'TG-EP07': ['THE UNINVITED AUDITOR', 'Freddy 剛請來假稅務天才，英國稅務局的真審計員就敲門了。', './assets/covers/tg-ep02.webp'],
  'EXP-EP05': ['THE INTERVIEW', '神祕影片背後的聲音需要重新驗證。', './assets/posters/the-experiment.webp'],
  'STORY-003': ['THE JOB INTERVIEW', '雨天面試，一把不合作的雨傘。', './assets/posters/everyday-stories.webp'],
  'BRIT-001': ['A CUPPA', '壞掉的熱水壺、四十條茶巾與英式幽默。', './assets/covers/story-001.webp'],
  'STORY-002': ['THE MISSED TRAIN', '一次週末旅行變成一連串需要英文求助的意外。', './assets/covers/story-002.webp'],
  'FILM-01': ['FEATURE FILM · COMPLETE', '維多利亞車站雨夜拿錯的一把英式長傘，竟藏著一封改變人生的回信（單部完結）。', './assets/covers/story-002.webp'],
  'FILM-02': ['FEATURE FILM · COMPLETE', '布萊頓海邊碼頭末班車前兩小時，久別重逢的兩人重新解開十年前的誤會（單部完結）。', './assets/rooms/friends/percy-terrace.webp'],
  'CROWN-EP01': ['BAKER STREET & BEYOND · S1E01', '倫敦古書店拍賣會驚現偽造首版初印本，偵探系英式新劇正式開播！', './assets/rooms/friends/hermione-study.webp'],
  'HARBOUR-EP01': ['PACIFIC DAYLIGHT · S1E01', '美國西岸小鎮深夜廣播突然播放三十年未解密碼，美式懸疑新劇第一集！', './assets/rooms/friends/riven-living.webp']
};

export function getEpisodeCover(episode) {
  const d = data[episode];
  if (!d) return null;
  const [label, teaser, src] = d;
  return { label, teaser, src };
}
