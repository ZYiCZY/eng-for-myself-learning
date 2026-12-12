import {allAudio} from './human-audio.js?v=20261212-v71';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scenes=[
{id:'beloved',title:'My Beloved',mood:'悲傷 · 久別重逢',level:'B2',setup:'失蹤九天的人終於回來。你曾經以為再也見不到他。',lines:[
['Cleo','克制怒意','You can’t treat me like that.','你不能這樣對我。'],
['Luke','自責','I thought I was keeping you safe.','我以為我是在保護你。'],
['Cleo','害怕漸露','Safe? Do you have any idea what those nine days were like?','安全？你知道那九天我怎麼過的嗎？'],
['Luke','低聲','I’m sorry. I didn’t know how to come back.','對不起。我不知道怎麼回來。'],
['Cleo','放下防備','You’re my beloved… and I can’t bear to be without you.','你是我深愛的人，而我無法忍受沒有你。'],
['Cleo','溫柔堅定','Next time, let me stand beside you. Please.','下一次，讓我站在你身邊。拜託。']]},
{id:'devotion',title:'My Devotion to You',mood:'悲傷 · 爭執',level:'B2–C1',setup:'他認為離開你才是最好的選擇，你捧著他的臉。',lines:[
['Draco','逃避','You’d be better off without me.','沒有我，你會過得更好。'],
['Cleo','難以置信','Look at me. No, darling. Look at me.','看著我。不，親愛的，看著我。'],
['Cleo','堅定','Do you honestly think my devotion to you is so fragile?','你真的認為我對你的愛如此脆弱嗎？'],
['Draco','猶豫','I don’t want you to get hurt because of me.','我不想你因為我而受傷。'],
['Cleo','哽咽','You’re part of my life, Drae. I don’t know what I’d do without you.','你是我生命的一部分。我不知道沒有你該怎麼辦。'],
['Cleo','決心','Don’t you dare decide that I’m better off without you.','不准你擅自認定沒有你我會更好。']]},
{id:'stay',title:'Just Stay',mood:'悲傷 · 憤怒轉哀求',level:'B1–B2',setup:'對方又一次打算獨自承擔危險。',lines:[
['A','憤怒','You can’t keep deciding what’s best for me without asking what I want.','你不能總替我決定什麼最好，卻不問我想要什麼。'],
['B','防衛','I was trying to protect you.','我只是想保護你。'],
['A','受傷','Did it ever occur to you that losing you might hurt me more than anything else?','你有沒有想過，失去你可能比任何事更令我痛苦？'],
['A','放慢','I don’t need you to save me. I need you to stay.','我不需要你拯救我。我需要你留下。'],
['A','輕聲','Please… just stay.','拜託……留下來。']]},
{id:'last',title:'The Last Time',mood:'悲傷 · 遺憾',level:'B2',setup:'獨白：你回想最後一次見到一位重要的人。',lines:[
['Narrator','平靜','Had I known it was the last time, I would have stayed a little longer.','早知道那是最後一次，我就會多留一會兒。'],
['Narrator','懷念','I would have listened more carefully. I would have memorised the sound of your laughter.','我會更認真聽，記住你的笑聲。'],
['Narrator','苦笑','God, I used to complain about how much you talked.','天啊，我以前總抱怨你話太多。'],
['Narrator','停頓','And now… I’d give anything to hear your voice again.','而現在……只要再聽見你的聲音，我願付出任何代價。'],
['Narrator','輕聲','Even if it was just to hear you say my name.','哪怕只是聽見你叫我的名字。']]},
{id:'ordinary',title:'The Ordinary Moments',mood:'悲傷 · 懷念',level:'B1–B2',setup:'獨白：平凡的生活突然讓你想起離開的人。',lines:[
['Narrator','若無其事','I’m fine most of the time, you know. I get up. I go to work. I laugh at stupid jokes.','大部分時候我都很好。我起床、上班、因爛笑話而笑。'],
['Narrator','苦笑','Sometimes, I even forget to be sad.','有時候我甚至忘了難過。'],
['Narrator','轉折','But then something ridiculous happens, something I know you’d find funny.','但偶爾發生一些荒謬到你一定覺得好笑的事。'],
['Narrator','停頓','And for a moment, I reach for my phone. And then I remember.','有一瞬間我伸手拿手機，然後才想起來。'],
['Narrator','坦白','God… I miss you. I miss you in the most ordinary moments.','天啊，我好想你。在最平凡的時刻想你。']]},
{id:'station',title:'Platform Seven',mood:'悲傷 · 告別',level:'B1–B2',setup:'火車即將出發，你們不知道何時能再見。',lines:[
['A','故作輕鬆','You’re going to miss your train.','你要錯過火車了。'],
['B','猶豫','I know. I just can’t seem to make myself leave.','我知道。我就是沒辦法讓自己離開。'],
['A','忍著眼淚','Then don’t say goodbye. Say you’ll see me soon.','那就不要說再見。說你很快會見到我。'],
['B','溫柔','I’ll see you soon.','很快就會見面。'],
['A','低聲','You’d better.','最好是這樣。']]},
{id:'letter',title:'The Unsent Letter',mood:'悲傷 · 克制',level:'B2',setup:'你發現一封對方沒有寄出的信。',lines:[
['A','不敢置信','You wrote all this and never sent it?','你寫了這麼多卻沒寄出？'],
['B','不安','I couldn’t bring myself to send it.','我實在沒辦法寄出。'],
['A','受傷','I spent months thinking I meant nothing to you.','我花了幾個月以為自己對你毫無意義。'],
['B','急切','Nothing? You were the only thing that made sense.','毫無意義？你是唯一讓一切有意義的人。'],
['A','輕聲','Then why didn’t you tell me?','那你為什麼不告訴我？']]},
{id:'truth',title:'The Truth at Midnight',mood:'懸疑 · 質問',level:'B2',setup:'一場深夜對質，你發現朋友隱瞞了一項重要線索。',lines:[
['A','冷靜','I know you were there. What I don’t know is why you lied.','我知道你在場。不知道的是你為何說謊。'],
['B','慌張','It’s not what you think.','不是你想的那樣。'],
['A','逼問','Then enlighten me. I’m all ears.','那就告訴我。我洗耳恭聽。'],
['B','低聲','I was afraid you’d never forgive me.','我怕你永遠不原諒我。'],
['A','失望','You could have trusted me. That was all I ever wanted.','你本來可以相信我。我一直只希望這樣。']]},
{id:'tea',title:'A Minor Catastrophe',mood:'英式幽默 · 反諷',level:'B1–B2',setup:'朋友把廚房弄得一團糟，卻堅持沒問題。',lines:[
['A','平靜','What on earth happened in here?','這裡到底發生什麼事？'],
['B','若無其事','A minor incident involving a kettle.','一件與水壺有關的小意外。'],
['A','反諷','A minor incident? There’s tea on the ceiling.','小意外？天花板上有茶。'],
['B','認真','In my defence, I was trying to be helpful.','容我辯解，我是在幫忙。'],
['A','乾式幽默','How very reassuring. I’ll put that on the insurance form.','真讓人安心。我會寫在保險表上。']]},
{id:'almost',title:'Almost Said It',mood:'曖昧 · 心動',level:'B1–B2',setup:'兩人都想告白，卻不敢把話說完。',lines:[
['A','試探','Do you ever wonder what would happen if we stopped pretending?','你有沒有想過，如果我們不再假裝，會發生什麼？'],
['B','裝傻','Pretending what, exactly?','具體來說，假裝什麼？'],
['A','輕笑','That this is just friendship.','假裝這只是友情。'],
['B','停頓','I was beginning to think you’d never ask.','我還以為你永遠不會問。'],
['A','驚訝','Wait… really?','等等……真的？']]}
];
const plain=s=>s.lines.map(l=>l[2]).join('\n');
export const stageText=(id,index)=>{const s=scenes.find(x=>x.id===id);return s?(index==null?plain(s):s.lines[Number(index)]?.[2]||''):''};
const key='ecu_acting_v1';
function read(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
export function stageDone(id){if(!scenes.some(s=>s.id===id))return false;try{const log=read();log[id]=(Number(log[id])||0)+1;localStorage.setItem(key,JSON.stringify(log));return true}catch{return false}}
const classics=[
['The Last Leaf','美式英語 · VOA American Stories · Barbara Klein · 14:22','https://voa-audio.voanews.eu/vle/2015/12/31/c20f8ff6-922f-42b9-8faf-45faa95933d8_hq.mp3?download=1','https://learningenglish.voanews.com/a/the-last-leaf-o-henry/3918207.html','生命、友情與犧牲；開啟來源看完整美式改寫逐字稿。'],
['The Gift of the Magi','LibriVox · Betsie Bush · 13:22 · 口音未核實','https://www.gutenberg.org/files/22440/mp3/22440-01.mp3','https://www.gutenberg.org/files/22440/22440-index.html','聖誕節的愛與犧牲。'],
['The Nightingale and the Rose','LibriVox · Joy Chan · 14:21 · 口音未核實','https://www.gutenberg.org/files/23937/mp3/23937-02.mp3','https://www.gutenberg.org/files/23937/23937-index.html','愛與失望；王爾德的故事。']
];
export function renderActing(ui){
 const s=scenes.find(x=>x.id===ui.stageId),log=read(),audios=allAudio();
 const top='<section class="card hub-heading"><div class="eyebrow">THE ACTING LAB · STORY & VOICE</div><h1>短篇劇場 · 情緒口說</h1><p>用角色對話練語調、節奏和自然表達。自編稿與真人原聲分開，不以合成音冒充真人。</p><div class="row"><button class="btn" data-stage-home>劇本書架</button><button class="btn" data-stage-library>真人原聲故事</button></div></section>';
 if(ui.stageLibrary)return top+'<section class="card"><h2>真人故事原聲</h2><p>英式與美式來源分別標示；不是每一篇都有同文雙口音。長篇錄音可自行拖動播放進度，全文請開啟原始來源。</p><article><h3>The North Wind and the Sun</h3><p>英式 RP · 36 秒 · P. Roach / IPA · CC BY-SA 3.0</p><button class="btn primary" data-human-id="northwind-gb">播放真人英式朗讀</button> <a href="https://commons.wikimedia.org/wiki/TimedText:Recording_of_speaker_of_British_English_(Received_Pronunciation).ogg.en-gb.srt" target="_blank" rel="noopener">完整逐字稿</a></article>'+classics.map(([t,m,u,source,desc],i)=>'<article class="card" style="margin-top:12px"><h3>'+esc(t)+'</h3><p class="small muted">'+esc(m)+'</p><p>'+esc(desc)+'</p><audio controls preload="none" style="width:100%" src="'+esc(u)+'"></audio><p><a href="'+esc(source)+'" target="_blank" rel="noopener">錄音來源與原文／播放備用</a> '+(i===1?'<a href="https://www.gutenberg.org/ebooks/7256" target="_blank" rel="noopener">完整原文</a>':i===2?'<a href="https://www.gutenberg.org/ebooks/902" target="_blank" rel="noopener">完整原文</a>':'')+'</p></article>').join('')+'<p class="small muted">VOA Learning English 自製內容、LibriVox 美國公共領域錄音。外部音訊可能因來源服務或網路而無法播放；可開啟來源。<a href="https://learningenglish.voanews.com/p/6861.html" target="_blank" rel="noopener">VOA 使用說明</a></p></section>';
 if(!s)return top+'<section class="card"><h2>選擇一幕</h2><p>每幕約 30–90 秒，先理解故事再演。英文原稿預設完整顯示；中文及情緒提示可收合。</p><div class="hub-grid">'+scenes.map(x=>'<button class="hub-tile" data-stage-open="'+x.id+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.mood+' · '+x.level+(log[x.id]?' · 練習 '+log[x.id]+' 次':''))+'</small><small>'+esc(x.setup)+'</small></span><span class="hub-chevron">›</span></button>').join('')+'</div></section>';
 const audioButtons=t=>{const matches=audios.filter(a=>a.human===true&&a.kind!=='personal'&&String(a.text).trim()===t.trim());return matches.map(a=>'<button class="btn sm" data-human-id="'+esc(a.id)+'">真人 '+esc(a.accent==='en-GB'?'英式':a.accent==='en-US'?'美式':'口音未標示')+'</button>').join('')};
 return top+'<section class="card"><div class="eyebrow">'+esc(s.mood+' · '+s.level)+'</div><h2>'+esc(s.title)+'</h2><p>'+esc(s.setup)+'</p><div class="row"><button class="btn" data-stage-cues>切換情緒提示</button><button class="btn" data-stage-zh>切換中文</button><button class="btn" data-stage-role>切換練習角色</button></div><p class="small muted">角色：'+esc(ui.stageRole||'全部')+'；選角後隱藏自己的台詞，方便脫稿。自編劇本尚無公開真人錄音；可匯入經授權、完全相符的真人音檔。</p>'+audioButtons(plain(s))+'<div class="row"><button class="btn" data-human-import>匯入真人音檔</button><button class="btn primary" data-act="openPronunciation" data-stage-record="'+s.id+'">錄製整幕</button></div>'+s.lines.map((l,i)=>'<article style="padding:16px 0;border-bottom:1px solid var(--line,#aaa5)"><strong>'+esc(l[0])+'</strong>'+(ui.stageCues!==false?' <span class="small muted"> · '+esc(l[1])+'</span>':'')+'<p lang="en" style="font-family:Georgia,serif;font-size:1.25rem;line-height:1.65;overflow-wrap:anywhere">'+esc(ui.stageRole===l[0]?'（輪到你了，試著脫稿）':l[2])+'</p>'+(ui.stageZh?'<p class="muted">'+esc(l[3])+'</p>':'')+'<div class="row">'+audioButtons(l[2])+'<button class="btn sm" data-act="openPronunciation" data-stage-record="'+s.id+'" data-stage-line="'+i+'">錄這句</button></div></article>').join('')+'<div class="row" style="margin-top:16px"><button class="btn primary" data-stage-done="'+s.id+'">完成一輪朗讀</button><button class="btn" data-stage-home>選下一幕</button></div><p class="small muted">完成次數只記錄練習，不當作發音評分。原有錄音室的合成示範仍另有用途，不代表真人。</p></section>';
}
export function stageAction(d,ui){
 if(d.stageOpen){ui.stageId=d.stageOpen;ui.stageLibrary=false;ui.stageRole='';return true}
 if(d.stageHome!==undefined){ui.stageId=null;ui.stageLibrary=false;return true}
 if(d.stageLibrary!==undefined){ui.stageLibrary=true;return true}
 if(d.stageCues!==undefined){ui.stageCues=ui.stageCues===false;return true}
 if(d.stageZh!==undefined){ui.stageZh=!ui.stageZh;return true}
 if(d.stageRole!==undefined){const s=scenes.find(x=>x.id===ui.stageId);const roles=['',...new Set(s?.lines.map(l=>l[0])||[])];ui.stageRole=roles[(roles.indexOf(ui.stageRole||'')+1)%roles.length];return true}
 return false
}