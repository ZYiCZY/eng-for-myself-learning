// Saying things aloud: repeat a friend's line, or answer a question for up to a minute.
// Recordings stay in this page's memory and are gone when the sheet closes. Turning speech into words is the browser's own service, asked for separately.
import {VOICES,LINES} from './lines.js';
import {practice} from './voice.js';
export {LINES};
const STEP={easy:'e',normal:'n',stretch:'h'};
export const QUESTIONS={
easy:[
 ['What do you usually have for breakfast?','妳早餐通常吃什麼？',30,'I usually have toast and a cup of tea. On Sundays I make eggs, because I have more time.','我通常吃吐司配一杯茶。星期天會煮蛋，因為比較有時間。',['I usually…','On Sundays…','because…']],
 ['Tell me about your best friend.','聊聊妳最好的朋友。',30,'My best friend is Mia. We met at school. She is funny, and she always listens to me.','我最好的朋友是 Mia，我們在學校認識。她很好笑，也總是聽我說話。',['We met…','She is…','She always…']],
 ['What is the weather like today?','今天天氣怎麼樣？',30,'It is cloudy and a little cold. I think it will rain later, so I have my umbrella.','今天多雲，有點冷。我想晚一點會下雨，所以帶了傘。',['It is…','I think it will…','so…']],
 ['What did you do last weekend?','妳上週末做了什麼？',30,'I went to the market with my sister. We bought fruit. Then we watched a film at home.','我和妹妹去市場買水果，然後在家看電影。',['I went…','We bought…','Then we…']]],
normal:[
 ['Do you prefer reading paper books or reading on a screen?','妳喜歡看紙本書還是看螢幕？',45,'I’d say paper, mainly because my eyes get tired. That said, I read on my phone when I’m on the train, since a book is heavy to carry.','我會說紙本，主要是眼睛容易累。不過搭車時我會用手機看，因為書很重。',['I’d say…','mainly because…','That said,…']],
 ['Describe a place where you feel calm.','描述一個讓妳平靜的地方。',45,'There’s a small café near my school. It’s never busy in the morning, and it smells of fresh bread. I go there whenever I need to think.','學校附近有間小咖啡廳，早上都不擠，有剛出爐麵包的味道。需要想事情時我就會去。',['There’s a…','It smells of…','whenever I…']],
 ['Tell me about a time you changed your mind.','說說妳改變心意的一次經驗。',45,'I used to think mystery novels were all the same. Then a friend lent me one, and I couldn’t put it down. Now I read two a month.','我以前覺得推理小說都一樣，後來朋友借我一本，我一看就停不下來。現在一個月看兩本。',['I used to think…','Then…','Now I…']],
 ['What would you do with a free afternoon?','如果有一個下午的空閒，妳會做什麼？',45,'I’d probably go for a walk by the sea and take some photos. If it rained, I’d stay in and bake something instead.','我大概會去海邊散步拍照。如果下雨，就改成在家烤點東西。',['I’d probably…','If it rained,…','instead']]],
stretch:[
 ['Some people say cities make us lonelier. How far do you agree?','有人說城市讓人更孤單，妳多同意？',60,'To some extent, yes. You can be surrounded by people and still know nobody. On the other hand, cities make it far easier to find others who share your interests, so I’d argue it depends on what you do with them.','某種程度上同意。身邊都是人，卻一個也不認識。但城市也更容易找到興趣相同的人，所以我認為要看妳怎麼利用。',['To some extent,…','On the other hand,…','I’d argue…']],
 ['Is it ever right to break a promise?','有沒有哪種情況，違背承諾是對的？',60,'In principle, no, since trust is hard to win back. But if keeping a promise would put someone in danger, I think breaking it, and being honest about why, is the kinder choice.','原則上不對，因為信任很難贏回來。但如果守承諾會讓人有危險，我認為打破它並誠實說明，才是比較善良的選擇。',['In principle,…','But if…','the kinder choice']],
 ['Should schools stop giving homework?','學校該不該取消作業？',60,'I wouldn’t scrap it altogether. A little practice does help things sink in. What I’d question is the amount, because students who sleep badly learn badly, however hard they work.','我不會完全取消，適量練習確實有助吸收。我質疑的是份量，因為睡不好就學不好，再用功也一樣。',['I wouldn’t… altogether','What I’d question is…','however hard…']],
 ['Describe a piece of good news that turned out badly.','說一個後來變糟的好消息。',60,'My cousin won a boat in a competition, which sounded wonderful until he found out what it cost to keep. Within a year he’d sold it, and he still says it was the most expensive prize he ever won.','我表哥比賽贏了一艘船，聽起來很棒，直到他知道養船要多少錢。不到一年就賣掉了，他到現在還說那是他贏過最貴的獎。',['which sounded wonderful until…','Within a year…','he still says…']]]
};
const plain=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\bgonna\b/g,'going to').replace(/\bwanna\b/g,'want to').split(/\s+/).filter(Boolean);
// Lines the two up word by word, in order, so one missed word does not spoil the rest.
export function heardWords(line,said){const a=plain(line),b=plain(said),t=a.map(()=>Array(b.length+1).fill(0));t.push(Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
 const out=[];let j=0;for(let i=0;i<a.length;i++){const hit=()=>j<b.length&&a[i]===b[j]&&t[i][j]===t[i+1][j+1]+1;while(j<b.length&&!hit()&&t[i][j+1]===t[i][j])j++;if(hit()){out.push([a[i],true]);j++;}else out.push([a[i],false]);}return out;}
export const Listener=()=>window.SpeechRecognition||window.webkitSpeechRecognition||null;
const WHY={'not-allowed':'沒有麥克風權限。請到瀏覽器設定允許麥克風。','service-not-allowed':'這台裝置沒有開啟聽寫。iPhone 和 iPad 可在「設定 → 一般 → 鍵盤」打開聽寫。','no-speech':'沒有聽到聲音，再試一次。','audio-capture':'找不到麥克風。',network:'語音服務連不上，等一下再試。'};
let ear=null;
export function hush(){try{ear?.abort();}catch{/* already quiet */}ear=null;}
// Listens once. Resolves with the words, or a reason to show.
export function listen(lang='en-GB'){return new Promise(done=>{hush();const L=Listener();if(!L)return done({why:'這個瀏覽器不能把說的話轉成文字，可以改用鍵盤上的麥克風聽寫。'});let text='',why='';const r=ear=new L();r.lang=lang;r.interimResults=false;r.maxAlternatives=1;
  r.onresult=e=>{text=[...e.results].map(x=>x[0].transcript).join(' ').trim();};r.onerror=e=>{why=WHY[e.error]||(e.error==='aborted'?'':'這次沒有聽清楚，再試一次。');};const late=setTimeout(()=>{why='等了一會兒沒有回應，再試一次。';try{r.abort();}catch{/* already gone */}done({why});if(ear===r)ear=null;},20000); // some browsers never answer
  r.onend=()=>{clearTimeout(late);if(ear===r)ear=null;done(text?{text}:{why:why||'沒有聽到聲音，再試一次。'});};
  try{r.start();}catch{clearTimeout(late);ear=null;done({why:'麥克風正在忙，等一下再試。'});}});}
export const ASK_MIC='說的話會送到瀏覽器的語音服務（Apple、Google 等）轉成文字，小島不會留存。再按一次就開始。';

export function makeSpeaking({el,button,sheet,level,levelRow,portrait,S,save,claim,quiet,cheer}){
 let who='Harry',nth=0;
 const player=new Audio();player.preload='none';
 function build(again){sheet('Say it aloud','跟著朋友說一句，或回答一個問題',b=>{b.classList.add('menu','say2');
  const tabs=el('div','tabs'),page=el('div','page');let tab=again||'line',rec=null,stream=null,mine='',timer=0,alive=true;
  const drop=()=>{if(mine)URL.revokeObjectURL(mine);mine='';};
  const release=()=>{clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;};
  const end=()=>{hush();player.pause();if(rec?.state==='recording')rec.stop();release();};
  b.finish=()=>{alive=false;end();drop();player.removeAttribute('src');};
  const play=(url,rate=1,spare='')=>{quiet();claim('voice');player.src=url;player.playbackRate=rate;return player.play().catch(e=>{if(spare&&spare!==url&&e?.name==='NotSupportedError')return play(spare,rate);throw e;});};
  // One recorder, used by both pages.
  function recorder(limit,onready){const box=el('div','rec'),state=el('p','zhalways'),row=el('div','three'),back=button('Hear mine','聽我的',()=>play(mine).catch(()=>{state.textContent='播不出來，再錄一次。';}));state.setAttribute('role','status');back.disabled=true;
   const go=button('Record','錄音',async()=>{if(rec?.state==='recording'){rec.stop();return;}hush();player.pause();
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){state.textContent='這個瀏覽器不能錄音。照樣可以跟著唸，或用裝置的錄音 App。';return;}
    go.disabled=true;state.textContent='等待麥克風允許……';
    try{const got=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive||!box.isConnected){got.getTracks().forEach(t=>t.stop());return;}stream=got;quiet();claim('voice');const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t)),bits=[],from=Date.now();
     const r=rec=type?new MediaRecorder(got,{mimeType:type}):new MediaRecorder(got);r.ondataavailable=e=>{if(e.data?.size)bits.push(e.data);};
     r.onstop=()=>{release();label(false);if(!alive)return;const blob=new Blob(bits,{type:r.mimeType||'audio/mp4'});if(!blob.size){state.textContent='沒有錄到聲音，再試一次。';return;}drop();mine=URL.createObjectURL(blob);back.disabled=false;state.textContent=`錄好了，${Math.max(1,Math.round((Date.now()-from)/1000))} 秒。只留在這個視窗，關掉就不見。`;onready?.();};
     r.start();label(true);const show=()=>{const s=Math.floor((Date.now()-from)/1000);state.textContent=`錄音中　${s} / ${limit} 秒`;if(s>=limit&&r.state==='recording')r.stop();};show();timer=setInterval(show,250);
    }catch(e){release();state.textContent=e?.name==='NotAllowedError'?'沒有麥克風權限。請到瀏覽器設定允許麥克風。':e?.name==='NotFoundError'?'找不到麥克風。':'麥克風打不開，再試一次。';}finally{go.disabled=false;}},'main');
   const label=on=>{go.firstChild.textContent=on?'Stop':'Record';go.lastChild.textContent=on?'停止':'錄音';go.classList.toggle('live',on);};
   row.append(go,back);box.append(row,state);return {box,row,state};}
  function lines(){drop();end();page.textContent='';const all=LINES[who].filter(l=>l[0]===STEP[level()]),l=all[nth%all.length],[,en,zh,tip,file]=l,url=practice(VOICES,file),plain=VOICES+file;
   const pick=el('div','faces');for(const n of Object.keys(LINES)){const f=el('button');f.type='button';f.setAttribute('aria-label',n);f.setAttribute('aria-pressed',n===who);f.append(portrait(n,52),el('span','',n));f.onclick=()=>{who=n;nth=0;lines();};pick.append(f);}
   const p=el('p','en big',en),z=el('p','zh',zh),note=el('p','zhalways tip','小提醒：'+tip),bad=()=>{r.state.textContent='示範音載入失敗，檢查網路後再按一次。';};
   const r=recorder(30,()=>{both.disabled=false;S().said[who]=(S().said[who]||0)+1;save();cheer(who);}),hear=el('div','three'),both=button('One after the other','示範接我的',()=>{const own=mine;play(url,1,plain).then(()=>{player.onended=()=>{player.onended=null;if(mine===own)play(own).catch(()=>{});};}).catch(bad);});both.disabled=true;
   hear.append(button('Listen','聽示範',()=>{player.onended=null;play(url,1,plain).catch(bad);},'main'),button('Slowly','慢一點',()=>{player.onended=null;play(url,.75,plain).catch(bad);}),both);
   page.append(pick,p,z,note,hear,r.box);
   if(Listener()&&!S().life){const said=el('p','words2'),k=button('Check my words','看看聽得出哪些字',async()=>{if(!S().mic){S().mic=true;save();r.state.textContent=ASK_MIC;return;}player.pause();if(rec?.state==='recording')rec.stop();quiet();claim('voice');k.disabled=true;r.state.textContent='請說這一句……';const x=await listen(['Luke','Percy','Annabeth'].includes(who)?'en-US':'en-GB');k.disabled=false;if(!alive||!page.contains(k))return;if(x.why){r.state.textContent=x.why;return;}
     const w=heardWords(en,x.text),n=w.filter(y=>y[1]).length;said.textContent='';for(const [t,ok] of w)said.append(el('span',ok?'ok':'miss',t),' ');r.state.textContent=`瀏覽器聽出 ${n} / ${w.length} 個字，聽到的是：「${x.text}」。這是聽寫，不是發音評分，口音和環境都會影響。`;});page.append(k,said);}
   page.append(button('Another line','換一句',()=>{nth++;lines();}),el('p','zhalways',url===plain?'示範是網站原本的角色聲線（AI 語音，不是真人）。':'示範是 Gemini AI 生成的語音，不是真人。'));}
  function talk(){drop();end();page.textContent='';const all=QUESTIONS[level()],[q,qz,sec,a,az,use]=all[nth%all.length];const r=recorder(sec,()=>{S().said.ask=(S().said.ask||0)+1;save();cheer();model.hidden=false;}),model=el('details');model.hidden=true;model.append(el('summary','','One way to say it 參考說法'),el('p','en',a),el('p','zh',az),el('p','zhalways','聽聽自己的錄音：有直接回答嗎？有理由嗎？有一個小例子嗎？'));
   page.append(el('p','en big',q),el('p','zh',qz),el('p','zhalways','可以用上：'+use.join('　')),r.box,model,button('Another question','換一題',()=>{nth++;talk();}),el('p','zhalways','這裡不打分數。參考說法是寫好的例子，不是唯一答案。'));}
  const show=k=>{tab=k;nth=0;tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k));k==='line'?lines():talk();};
  for(const [k,en,zh] of [['line','Repeat a line','跟讀'],['ask','Answer a question','口說練習']]){const e=button(en,zh,()=>show(k));e.dataset.k=k;tabs.append(e);}
  b.append(levelRow(()=>open(tab)),tabs,page);show(tab);},()=>stopAll());}
 // Whatever was recording or playing stops when the sheet closes or is opened again.
 let stopAll=()=>{};
 function open(tab){stopAll();build(tab);const b=document.querySelector('#sheet .body');stopAll=()=>{const f=b.finish;b.finish=null;stopAll=()=>{};f?.();};}
 return {open,stop:()=>stopAll()};
}
