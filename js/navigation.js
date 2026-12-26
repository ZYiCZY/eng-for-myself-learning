// V6.2 information architecture: existing page IDs stay valid; only entry hierarchy changes.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {ereaderDoor} from './ereader.js?v=20261225-shelf1';
export const GROUPS=[
{id:'home',label:'英語島',icon:'⌂',items:[['home','英語島 · 日常生活'],['review','記憶寶庫 · 複習與錯題'],['analytics','學習分析'],['overview','完整教材總覽']]},
{id:'learn',label:'學院',icon:'✦',items:[['learn','今日任務 · 專注學習'],['slang','英美口語與聊天實戰'],['vocab','詞彙探索'],['grammar','文法學院'],['recall','拼字與搭配'],['listening','語音中心 · 真人原聲與角色配音'],['acting','短篇劇場 · 情緒口說'],['british','英式英文']]},
{id:'reading',label:'圖書館',icon:'▤',items:[['reading','星際圖書館'],['ereader','電子閱讀器'],['universe','知識宇宙與學習回顧'],['cinema','劇集故事'],['press','外刊研究室'],['university','ECU 自編教材'],['novels','小說書架'],['studio','閱讀工作室'],['threads','Threads Library'],['research','Research Lab 論文研究'],['unknown','The Unknown 每日挑戰']]},
{id:'exams',label:'考試',icon:'▣',items:[['exams','考試中心'],['toeic','TOEIC 多益'],['ielts','IELTS 雅思'],['toefl','TOEFL 托福'],['exam','教材綜合題庫']]},
{id:'game',label:'冒險',icon:'⚔',items:[['game','冒險者公會'],['mystery','偵探事務所'],['missions','情境任務']]},
{id:'settings',label:'管理',icon:'⚙',items:[['data','教材匯入、設定與備份']]}
];
export const groupOfView=view=>GROUPS.find(g=>g.items.some(([id])=>id===view));
export const viewLabel=view=>groupOfView(view)?.items.find(([id])=>id===view)?.[1]||'今日學習';
const button=(attrs,title,cls='')=>'<button type="button" class="btn '+cls+'" '+attrs+'>'+e(title)+'</button>';
const tile=(attrs,t,desc,icon)=>'<button type="button" class="hub-tile" '+attrs+'><span class="hub-icon" aria-hidden="true">'+e(icon)+'</span><span><strong>'+e(t)+'</strong><small>'+e(desc)+'</small></span><span aria-hidden="true" class="hub-chevron">›</span></button>';
export function featureSearch(){
 return '<div class="feature-search"><input type="search" aria-label="搜尋全站功能" placeholder="搜尋功能，例如「推理」或「口語」" autocomplete="off"><div class="feature-matches" hidden></div></div>';
}

const destinations=[
 ...GROUPS.flatMap(group=>group.items.map(([id,label])=>({id,label,group:group.label}))),
 ...[['map','原本的英語島地圖'],['homes','拜訪朋友家'],['scene','目前地點'],['calendar','行事曆'],['phone','手機訊息'],['diary','日記'],['career','職業與薪資']].map(([id,label])=>({id,label,group:'英語島',mode:true}))
];
const keywords={slang:'口語 縮寫 聊天 網路用語 簡寫 slang ngl tbh fr rn knackered 陷阱卡 鬥嘴 情境演練 回答 英式口語 美式口語 everyday english',game:'打怪 怪物 戰鬥 Boss 裝備 遠征 技能 世界地圖 RPG monster battle',ereader:'電子書 閱讀機 專注閱讀 逐頁 翻頁 kindle ebook reader EPUB PDF TXT 小說',learn:'今天 每日 任務 今日 新詞 複習 雙考 TOEIC IELTS',listening:'聲音 語音 配音 角色 聲線 音檔 收藏 聽力 聽寫 voice audio Kokoro',threads:'脆 社群閱讀 EPUB PDF TXT',research:'paper 論文 學術 文獻',unknown:'演講 即興 臨場反應 抽題 口試',mystery:'推理解謎 互動推理 懸疑 破案 案件 證據牆 detective',homes:'住宅 送禮',data:'存檔 匯出 匯入',review:'單字',university:'資管所 研究所 考試線 考古題 計算機概論 計概 資料庫 統計 MIS database SQL 教科書 教材 商學 會計 舞弊 行銷 行為經濟 accounting marketing textbook university press 心理學 資管 研究方法 鑑識科學 犯罪心理 密碼學 推理 懸疑 forensic cipher detective 計算機科學 網路 作業系統 資料結構 演算法 network operating system data structure B1 B2 C1',acting:'跟讀',career:'打工'};
export function searchFeatures(input){
 const target=input.nextElementSibling;
 const query=input.value.trim().toLowerCase();
 target.hidden=!query;
 const matches=destinations.filter(({id,label,group})=>
  [id,label,group,keywords[id]].join(' ').toLowerCase().includes(query));
 const dict='字典 查字 單字 離線 下載 翻譯 dictionary lexicon offline'.includes(query)?'<button type="button" class="btn sm" data-act="openGlobalDictionary">查字典・下載離線字典</button>':'';
 const away='離線 下載 安裝 主畫面 飛機 沒網路 搬家 app offline install download pwa'.includes(query)?'<button type="button" class="btn sm" data-offline-open>離線下載・安裝 App</button>':'';
 const town='小島 散步 生活 走路 打工 機場 學校 朋友 town island life'.includes(query)?'<a class="btn sm" href="./town/">走進小島 · 散步生活</a>':'';
 target.innerHTML=query?matches.map(({id,label,mode})=>
  button((mode?'data-island-mode':'data-entry')+'="'+id+'"',label,'sm')).join('')+dict+away+town||'<small>找不到相符功能</small>':'';
}
// Five primary entries. Learning pages are reached from the island buildings (café, market, beach…)
// or from the 書庫 / 考試 hubs. Nothing is removed: the folded "所有頁面" list keeps every page one tap away.
export const PRIMARY=[
 ['home','🏝','英語島','每天從島上的建築開始學'],
 ['review','↻','複習','到期單字、錯題與學習分析'],
 ['reading','▤','星際圖書館','小說、外刊、教材與研究'],
 ['exams','▣','考試','TOEIC · IELTS · TOEFL'],
 ['data','⚙','設定','備份、還原與教材匯入']
];
const PRIMARY_OF={analytics:'review',overview:'review',acting:'home',slang:'home'};
export function primaryOf(view){
 if(PRIMARY.some(([id])=>id===view))return view;
 if(PRIMARY_OF[view])return PRIMARY_OF[view];
 const g=groupOfView(view)?.id;return g==='reading'?'reading':g==='exams'?'exams':'home';
}
export function groupedNav(view,due=0){
 const current=primaryOf(view);
 const main=PRIMARY.map(([id,icon,label,desc])=>'<button type="button" class="nav-btn nav-primary '+(id===current?'active':'')+'" data-entry="'+id+'" '+(id===current?'aria-current="page"':'')+'><span class="nav-primary-icon" aria-hidden="true">'+e(icon)+'</span><span class="nav-primary-text"><strong>'+e(label)+'</strong><small>'+e(desc)+'</small></span>'+(id==='review'&&due?'<span class="nav-badge">'+due+'</span>':'')+'</button>').join('');
 const play='<div class="ecu-shortcuts nav-play" role="group" aria-label="推理與打怪">'+[['mystery','🔍','偵探事務所'],['game','⚔','冒險者公會']].map(([id,icon,label])=>'<button class="nav-btn '+(id===view?'active':'')+'" type="button" data-entry="'+id+'" '+(id===view?'aria-current="page"':'')+'><span aria-hidden="true">'+icon+'</span><span>'+label+'</span></button>').join('')+'</div>';
 const quick='<p class="nav-quick-title">常用功能</p><div class="ecu-shortcuts" role="group" aria-label="常用功能">'+
   '<button class="nav-btn '+(view==='slang'?'active':'')+'" type="button" data-entry="slang">💬 口語實戰</button>'+
   '<button class="nav-btn" type="button" data-continue-shelf>繼續讀書</button><button class="nav-btn" type="button" data-entry="data">同步與備份</button>'+
   '<button class="nav-btn" type="button" data-offline-open>離線下載</button>'+
   '<button class="nav-btn" type="button" data-entry="ereader">電子閱讀器</button>'+
   '<a class="nav-btn" href="./open-knowledge.html#daily-news">島嶼日報</a>'+
   '<button class="nav-btn" type="button" data-entry="toeic">TOEIC</button>'+
   '<button class="nav-btn" type="button" data-entry="ielts">IELTS</button></div>';
 return featureSearch()+'<button type="button" class="btn nav-dictionary" data-act="openGlobalDictionary">查字典・下載離線字典</button>'+play+'<div class="nav-primary-list">'+main+'</div>'+quick+'<details class="nav-group nav-all"><summary class="nav-group-label">更多功能</summary>'+allPagesNav(view,due)+'</details>';
}
function allPagesNav(view,due=0){
 return GROUPS.filter(g=>g.items.some(([id])=>!PRIMARY.some(([p])=>p===id))).map(g=>'<details class="nav-group" '+(g.id===groupOfView(view)?.id?'open':'')+'><summary class="nav-group-label">'+e(g.icon+' '+g.label)+'</summary>'+g.items.filter(([id])=>!PRIMARY.some(([p])=>p===id)).map(([id,label])=>'<button type="button" class="nav-btn '+(id===view?'active':'')+'" data-entry="'+id+'" '+(id===view?'aria-current="page"':'')+'><span>'+e(label)+'</span>'+(id==='review'&&due?'<span class="nav-badge">'+due+'</span>':'')+'</button>').join('')+'</details>').join('');
}
export function mobileNav(view){const g=groupOfView(view);return [GROUPS[0],GROUPS[1],GROUPS[2],GROUPS[3],GROUPS[4]].map(x=>'<button type="button" data-entry="'+x.id+'" class="'+(g?.id===x.id?'active':'')+'" '+(g?.id===x.id?'aria-current="page"':'')+'><span class="tab-symbol" aria-hidden="true">'+e(x.icon)+'</span><span>'+e(x.label)+'</span></button>').join('');}
export function hubBar(view){const p=primaryOf(view);if(p===view||view==='data')return '';return '<div class="context-nav">'+button('data-entry="'+p+'"','← 返回'+{home:'英語島',review:'複習',reading:'書庫',exams:'考試'}[p])+'<span>'+e(viewLabel(view))+'</span></div>';}
export function mobileTabs(view){const current=primaryOf(view);return PRIMARY.map(([id,icon,label])=>'<button type="button" data-entry="'+id+'" class="'+(id===current?'active':'')+'" '+(id===current?'aria-current="page"':'')+'><span class="tab-symbol" aria-hidden="true">'+e(icon)+'</span><span>'+e(label)+'</span></button>').join('');}
const heading=(eyebrow,title,desc)=>'<section class="card hub-heading"><div class="eyebrow">'+eyebrow+'</div><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></section>';
export function renderHub(view,store){
 if(view==='reading')return astralLibrary();
 const due=store.getDueWords().length;
 const content={
 learn:['SKILL WORKSHOP','學習中心','先選想練的能力，再進入教材或遊戲。',[
 ['slang','英美口語＆聊天實戰','340 筆縮寫口語＋36 題英語島情境回覆演練','💬'],['vocab','詞彙','新詞與到期詞卡、收藏、故事單字','Aa'],['grammar','文法學院','課程、診斷、推理與句型遊戲','✦'],['recall','詞彙小遊戲','拼字、配對、聽音與搭配','◇'],['listening','聽力與聽寫','盲聽、句子聽寫與真人原聲','♫'],['acting','短篇劇場 · 情緒口說','角色對話、情緒朗讀、真人故事原聲','✦'],['british','英式英文','反諷、幽默、語氣與自然對話','☕']]],

 exams:['EXAM CENTRE','考試中心','多益、雅思、托福分開，不用先找練習工具。',[
 ['toeic','TOEIC 多益','目標 870 · Part 5–7、聽力、限時閱讀','870'],['ielts','IELTS 雅思','目標各科 6.5 · 閱讀、聽力、口說、寫作','6.5'],['toefl','TOEFL 托福','學術閱讀、聽力、口說與寫作','T'],['exam','教材綜合題庫','按教材、題型、考試標籤篩選','▣']]]
 }[view];if(!content)return '';
 return heading(...content.slice(0,3))+'<div class="hub-grid">'+content[3].map(([id,t,d,i])=>tile('data-entry="'+id+'"',t,d,i)).join('')+'</div>'+(view==='learn'?'<section class="card"><h2>記憶寶庫</h2><p>'+due+' 詞已到期。</p>'+button('data-entry="review"','回顧單字與錯題')+'</section>':'');
}
// Secondary shortcuts only: the Journey and Skill Hub own the main learning categories.
export function renderDashboard(store,journey='',resumes=[]){
 const due=store.getDueWords().length,wrong=store.getLatestMistakes().length;
 return '<div class="study-resume-panel"><h3>接續上次</h3>'+
 (resumes.length?'<div class="hub-grid">'+resumes.map(x=>tile(x.attrs,x.title,x.desc,'↗')).join('')+'</div>':'<p class="small muted">目前沒有可接續的學習項目。</p>')+
 journey+'<h3>其他快捷操作</h3><div class="row">'+button('data-daily-deck','開始混合詞卡','primary')+button('data-entry="review"','到期 '+due+' 詞 · 原題錯題 '+wrong)+button('data-memory-map','弱點地圖')+button('data-guild-tab="map"','世界地圖')+button('data-entry="game"','冒險者公會')+button('data-entry="overview"','完整教材總覽')+button('data-entry="data"','資料與備份')+'</div></div>';
}
export function renderAcademyHub(status,log={}){
 const next=status.find(x=>x.available&&!x.done),passed=status.filter(x=>x.done).length;
 return heading('GRAMMAR ACADEMY','文法學院','學習文法有三條路：上課、探索故事、練習技能。')+
 '<section class="card"><h2>正式文法課程</h2><p>已通關 '+passed+'/'+status.length+' 章。</p><div class="row">'+(next?button('data-academy-start="'+next.id+'"','繼續：'+next.zh,'primary'):'')+button('data-academy-mode="courses"','所有課程與自由練習')+button('data-academy-start="diagnostic"','文法診斷')+'</div></section>'+
 '<div class="hub-grid">'+tile('data-guild-tab="map"','世界地圖','霍格沃茲、混血營與未知之境','⌂')+tile('data-academy-mode="vn-hub"','連續劇情','學院第三季 · 分支視覺小說','▸')+tile('data-academy-mode="stories"','夜間調查局','蒐集證據，再提交推論','◇')+tile('data-academy-mode="cast"','角色與隊伍','Chloe 與三位同行夥伴','♟')+'</div><section class="card"><h2>句型訓練</h2><div class="row">'+button('data-learning-game="forge"','句子組裝')+button('data-learning-game="detective"','文法偵探')+button('data-learning-game="evolution"','句型進化')+button('data-academy-mode="library"','文法與片語書庫')+'</div></section><details class="card"><summary>學院檔案與舊校園地圖</summary><div class="row mt-md">'+button('data-academy-mode="map"','學生檔案與宿舍')+button('data-academy-mode="campus"','教授及角色名錄')+button('data-academy-mode="journal"','無劇透案件筆記')+button('data-open-lesson="academy-prologue" data-target-view="cinema"','閱讀序章')+'</div></details>';
}
export function renderGuildHub(profile,raid,raidProfile,hasClassic=false){
 return heading('ADVENTURER’S GUILD','冒險者公會','Chloe 與隊友的冒險。戰鬥、隊伍、裝備各有專屬入口。')+
 '<section class="card"><h2>繼續冒險</h2><div class="row">'+(raid?button('data-expedition-resume',raid.done?'上次遠征結果':'繼續 Boss 遠征','primary'):'')+(hasClassic?button('data-guild-tab="classic"','回到原本的戰鬥','primary'):'')+button('data-party-config','同行隊友')+'</div><p class="small muted">原公會 XP '+(profile.xp||0)+' · 金幣 '+(profile.gold||0)+' · 遠征勝利 '+Object.values(raidProfile.wins||{}).reduce((a,b)=>a+(Number(b)||0),0)+' 次（兩種戰績獨立）。</p></section><div class="hub-grid">'+tile('data-guild-tab="map"','世界地圖','三大區域、九個據點、角色與怪物遭遇','⌂')+tile('data-guild-tab="raid"','Boss 遠征','六種 Boss、技能施法、組隊支援','⚔')+tile('data-guild-tab="classic"','自由打怪與原主線','11 種普通怪物，從詞庫與教材抽題','◆')+tile('data-guild-tab="forge"','裝備與成就','鍛造、戰利品、怪物圖鑑、技能樹','✧')+tile('data-entry="missions"','情境任務','原有故事關卡與英文輸出','▤')+'</div>';
}

const floorButton=(f,t,d,i)=>'<button type="button" class="astral-floor-button" data-astral-floor="'+i+'" aria-pressed="false"><span class="astral-floor-thumb"'+' data-astral-floor-art="'+(i===''?'1f':i)+'"'+' aria-hidden="true">'+e(f)+'</span><strong>'+e(f+' · '+t)+'</strong><small>'+e(d)+'</small></button>';
function astralLibrary(){const floors=[['4F','星空觀測室','探索與學習回顧',[['unknown','未知知識挑戰','限時研究與口試'],['universe','知識宇宙','知識卡片、到期複習、年度回顧'],['analytics','學習分析','真實學習紀錄']]],['3F','大學教材與學術典藏區','專業教材、論文與研究',[['university','ECU 自編教材','心理、資管、計算機科學、研究方法、鑑識與密碼學'],['research','Research Lab','論文精讀、引用與研究筆記'],['press','外刊研究室','新聞與專題']]],['2F','文學與私人閱讀長廊','小說、私人藏書與串文',[['ereader','電子閱讀器','像拿著一台真的閱讀器看書'],['threads','Threads Library','私人串文閱讀'],['novels','我的書架','你匯入的書都在這裡讀'],['studio','閱讀工作室','逐句精讀']]],['B1','匯入與備份室','把書放進來、備份與還原',[]],['島上其他場所','探索','其他學習場景',[['cinema','電影院','劇集故事'],['mystery','偵探事務所','懸疑案件'],['acting','演講藝術中心','情緒口說']]]];return '<section class="card astral-hero"><img class="astral-library-art" data-astral-art alt="星際圖書館：環形書架、星空天花板與暖金閱讀燈" hidden><div class="eyebrow" style="color:#e8c88e" data-astral-current>THE ASTRAL LIBRARY · 1F</div><h1 style="color:inherit">星際圖書館</h1><p style="color:inherit">進門就是 1F 報刊閱覽室，往下就能讀；其他樓層用電梯切換。</p></section>'+ereaderDoor()+'<div class="ecu-backup-actions"><button class="btn" type="button" data-entry="novels">私人書架</button><button class="btn" type="button" data-entry="analytics">學習分析</button><button class="btn" type="button" data-entry="studio">閱讀工作室</button><button class="btn" type="button" data-entry="review">複習與錯題</button></div><section class="card astral-floor-directory"><h2>選擇樓層</h2><div class="astral-elevator" id="astralElevator">'+floors.slice(0,3).map(([f,t,d],i)=>floorButton(f,t,d,i)).join('')+floorButton('1F','報刊閱覽室','新聞、文章、書，點開就讀','')+floorButton(...floors[3].slice(0,3),3)+'</div><div class="astral-floor-lobby" id="astralFloorLobby"><h3>1F · 報刊閱覽室</h3><div class="astral-room-links"><a class="btn" href="./open-knowledge.html#daily-news">新聞</a><a class="btn" href="./open-knowledge.html#articles">全部文章</a><a class="btn" href="./open-knowledge.html#books">書</a><a class="btn" href="./open-knowledge.html#saved-news">新聞收藏與筆記</a></div><div id="astralReadingRoom"></div></div>'+floors.slice(0,4).map(([f,t,d,items],i)=>'<section data-astral-floor-panel="'+i+'" hidden><div class="row"><button type="button" class="btn" data-astral-lobby>← 大廳</button><h3>'+e(f+' · '+t)+'</h3></div><div class="astral-floor-scene" data-astral-floor-art="'+i+'" role="img" aria-label="'+e(t)+'場景"></div><div class="hub-grid">'+items.map(([id,t,d])=>tile('data-entry="'+id+'"',t,d,'›')).join('')+'</div>'+(f==='2F'?'<section class="card" id="mysteryNovels2F"><h3>推理懸疑小說</h3></section>':'')+'</section>').join('')+'</section><details class="card astral-seat-fold"><summary>找個座位 · 陪讀與專注計時</summary><div id="astralSeats"></div></details><details class="card"><summary>島上其他場所</summary><div class="hub-grid">'+floors[4][3].map(([id,t,d])=>tile('data-entry="'+id+'"',t,d,'›')).join('')+'</div></details>'}
