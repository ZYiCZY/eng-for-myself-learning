// The English side of the island: three levels of talk, words worth keeping, and a reader for what you type yourself.
// Nothing here is a machine that understands everything. Typed answers are compared with the written ones, and a short list of common slips is checked.
import {REPLIES,TELL} from './replies.js';
import {MORE} from './replies-more.js';
import {REACT,FOLLOW} from './replies-reactions.js';
import {TEXTS} from './life.js?v=20261226-town31';
export const LEVELS={easy:['Easy','簡單','短句子，常用的字'],normal:['Natural','自然','朋友平常說話的樣子'],stretch:['Challenge','挑戰','更道地的說法，先自己打字，中文先藏起來']};
export const levelOf=S=>LEVELS[S.level]?S.level:'normal';
/* ---- the same conversations, shorter or richer. Lined up with VOICE[n].talks followed by TALKS for that friend. e: line, then each choice with its reply. h: the richer line ---- */
export const TALK_LEVELS={
Draco:[
 {e:['You left your gloves at my house again. Now I have three pairs.',['Please give them back.','I can. But then you won’t visit me.'],['Do you count them?','Yes. Somebody has to.'],['You can keep them.','My drawer is almost full.']],h:'You’ve left your gloves at mine yet again. At this rate I shall have to open a shop.'},
 {e:['Do you want coffee? Or are you busy?',['Is this a date, Malfoy?','Don’t be so dramatic.'],['Come and get me in ten minutes.','Nine minutes. Be ready.'],['I want a quiet morning.','Of course. Enjoy it.']],h:'Coffee? Unless, of course, you’re snowed under with something frightfully important.'},
 {e:['I booked a table for two. It’s a thank-you for being my friend.',['That’s very kind.','I know. Stay calm.'],['I’d love to. What time?','Seven. We can see a film after dinner.'],['Can we go another day?','Of course. Just tell me when.']],h:'I’ve taken the liberty of booking a table for two. Call it compensation for putting up with me.'}],
Percy:[
 {e:['I made blue scones for our British friends.',['How were they, Percy?','Annabeth said they looked like a strange building.'],['Can I try one?','Really? You’re very brave!'],['Jam first or cream first?','Wait. Is there a rule?']],h:'So I went out on a limb and baked blue scones to win over the British half of the island.'},
 {e:['Do you want to go to the beach? Annabeth says I can’t go alone. That’s not fair!',['What snacks do you have?','Blue cookies, of course.'],['Is Annabeth coming?','Yes. She keeps us safe.'],['Maybe another day.','Sure! Text me when you’re free.']],h:'Wanna hit the beach? Annabeth reckons I can’t be trusted on my own, which is way out of line.'},
 {e:['There’s a festival by the sea tonight. Do you want to come?',['Yes, if we get ice cream.','Deal! You can have some of my fries.'],['Let’s ask everyone.','Great. It’ll be fun.'],['I want to rest tonight.','That’s fine. See you later.']],h:'Okay, so the boardwalk’s going all out for this festival tonight. Tell me you’re not gonna bail.'}],
Luke:[
 {e:['I found an old postcard in my jacket. I never sent it.',['Who was it for?','Someone who worried about me. I should call them.'],['Send it now.','It’s six years late. But okay.'],['What does it say?','“Wish you were here.” Everybody writes that.']],h:'Came across an old postcard in the lining of my jacket. Never did get around to mailing it.'},
 {e:['You look tired, champ. Did you sleep?',['I’m fine. Really.','I’ll walk home with you anyway.'],['I had an exam today.','It’s finished now. You can rest.'],['You sound like a dad.','That’s okay. Now eat something.']],h:'You’ve got that look, champ. Burning the candle at both ends again, huh?'},
 {e:['Hey, sweetheart. I’m free for an hour. Do you want to walk?',['Yes, and tell me your news.','Deal. I have some stories for you.'],['Let’s get some fresh air.','I was thinking the same thing.'],['Not today, but thanks.','Any time. See you later.']],h:'Hey, sweetheart. I’ve got an hour to kill. Feel like stretching your legs?'}],
Harry:[
 {e:['Do you want to fly later? It isn’t windy now, and I found your old ball.',['Let’s race to the lighthouse.','You always start early. Three, two…'],['I want to throw with my left hand.','You always do. Nobody can stop you.'],['Not today. My arms hurt.','That’s all right. Let’s have biscuits.']],h:'Fancy a fly later? The wind’s died down at last, and guess what turned up at the back of my cupboard.'},
 {e:['Can I ask you something? You always know when people are sad.',['Is it about you?','Maybe a little. Thanks for asking.'],['Yes, ask me.','Ron is very quiet today. Can you help me cheer him up?'],['Can we get tea first?','See? You always know what to do.']],h:'Can I run something past you? You’ve got a knack for telling when people are putting on a brave face.'},
 {e:['There’s a film late tonight. Do you want to go with me?',['Sounds good. Keep a seat for me.','Done. I’ll bring popcorn.'],['What film is it?','Something not too dangerous, I hope.'],['Maybe another night.','No problem. Tell me when you’re free.']],h:'There’s a late screening on. I thought we might go, unless you’re completely shattered.'}],
Ron:[
 {e:['My chess piece didn’t want to move. It said my plan was bad.',['I think it’s right.','Not you too! I wanted help!'],['Give that piece away.','Wow. I never want to play against you.'],['What did you say?','I said, “You’re made of wood.” Then I lost.']],h:'My knight flat out refused to budge. Reckoned my strategy was “lacking vision”, the cheek of it.'},
 {e:['Someone bought twelve jars of jam by mistake. Can they take them back to the shop?',['Is that someone you?','How did you know that?'],['Do you have the receipt?','Finally! A useful question!'],['Start a jam shop.','Brilliant. You can work with me.']],h:'Hypothetically speaking, if someone got a bit carried away and bought twelve jars of jam, would they be stuck with them?'}],
Hermione:[
 {e:['A quick question. “I could care less.” What is wrong with this sentence?',['It means you still care.','Thank you! We say “couldn’t”.'],['Americans say it like that.','Some people do. I try not to mind.'],['I couldn’t care less.','Ha! Perfect. Not polite, but perfect.']],h:'Quick question, and do humour me. “I could care less.” Where does the logic fall apart?'},
 {e:['These two articles say different things. Can you help me find out why?',['Let’s look at the facts first.','Yes. We mustn’t decide too fast.'],['Only if we have coffee.','All right. Just this time.'],['Can we do it tomorrow?','Of course. I’ll keep my notes.']],h:'Something doesn’t add up between these two articles. Fancy getting to the bottom of it with me?'},
 {e:['I made a list of things to read. Do you want to talk about it over tea?',['Let’s start with the most difficult one.','Great. I’ve already written notes on it.'],['Can we read one at a time?','Yes. Slow and good is best.'],['I’ll look at it later.','No problem. I’ll keep it for you.']],h:'I’ve drawn up a reading list. We could thrash out the implications over tea, should you feel so inclined.'}],
Annabeth:[
 {e:['You can change one building here. Which one do you choose?',['The airport. It’s too dark.','Windows in the roof! Are you an architect?'],['None. I like them all.','That’s a good answer too.'],['Why does it need to change?','Now that is a good question.']],h:'Say you had free rein to redesign one building here. Which one would you tackle first?'},
 {e:['This map is wrong. We should plan our way before we go.',['Let’s look for places we know.','Good idea. Check first, then go.'],['Percy knows a short way.','That’s why we need a plan.'],['I’ll follow you.','All right. Stay near me.']],h:'This map’s all over the place. Let’s pin down a route before we set off, so we don’t end up going in circles.'}],
Eddie:[
 {e:['My brother may ask you for something. Please say no. He’s hiding something today.',['Too late. What happened?','Oh no. Meet me at the café.'],['You can talk to him.','Good idea. Thank you.'],['He looked fine to me.','That is why I’m worried.']],h:'Whatever my brother tells you, take it with a pinch of salt. He’s been dodging my questions all morning.'},
 {e:['This headline isn’t quite true. We need facts, not guesses.',['I’ll change the words.','Good. True is better than exciting.'],['Let’s ask the editor.','Yes. That’s the safe thing to do.'],['The editor can decide.','All right. But don’t print it yet.']],h:'That headline’s sailing rather close to the wind. We ought to separate what we know from what we’re merely guessing.'},
 {e:['Thank you for keeping my secret. Do you want to have lunch? We won’t talk about work.',['No work? Do you promise?','I’ll try very hard.'],['That sounds lovely.','Great. I’ll book a table.'],['Maybe another time.','Of course. That’s fine.']],h:'I’m much obliged to you for keeping that under your hat. Might I tempt you to lunch? Strictly no shop talk.'}],
Freddy:[
 {e:['Please listen before you say no. There’s a small problem with the money.',['How small is “small”?','Do you like very big numbers?'],['Does Eddie know?','I hoped you could tell him.'],['I don’t want to be part of this.','That’s fair. It makes me sad, but it’s fair.']],h:'Before you bite my head off, hear me out. The books don’t quite balance, give or take a zero.'},
 {e:['I have a plan to fix our problem. It’s legal, I promise. What do you think?',['Why did you say “I promise”?','It’s nice that you trust me so much.'],['Show me the numbers first.','Right. That’s a good idea.'],['Ask Susie first.','She’s very good at saying no.']],h:'I’ve come up with a perfectly above-board way out of this pickle. All I need is for someone to talk me out of it.'}],
Susie:[
 {e:['Someone gives you a very good price, but you must sign today. What do you say?',['Then it isn’t a good price.','Right. You’d be a scary lawyer.'],['Can I read it at home?','Good. If they say no, don’t sign.'],['Is it Freddy?','I can’t say yes. I can’t say no.']],h:'Someone dangles a cracking deal in front of you, but only if you sign on the dotted line today. What’s your move?'},
 {e:['I have a secret paper. Please don’t tell anyone.',['All right. What do you need?','Please read it and check it for me.'],['Does Eddie know?','I’ll tell him when I’m sure.'],['I don’t want to know about it.','That’s fine. I understand.']],h:'I’ve got something rather hush-hush here. I’d be grateful if it didn’t go any further than the two of us.'}]};
/* One conversation at the level she picked. */
export function levelled(n,i,talk,level){
 const v=TALK_LEVELS[n]?.[i];if(!v||level==='normal')return talk;
 if(level==='stretch')return {...talk,t:v.h};
 const [t,...c]=v.e;return {...talk,t,choices:talk.choices.map((x,k)=>({...x,t:c[k][0],r:c[k][1]}))};
}
/* ---- words worth keeping: what is in the text, [part of speech, meaning, 中文, dictionary form if different] ---- */
export const GLOSS={
alarming:['adj.','worrying or surprising','令人不安的'],dignified:['adj.','calm and serious, so that people respect you','有尊嚴的；體面的'],tolerable:['adj.','just good enough to accept','還可以接受的'],considerably:['adv.','much; a lot','相當；大幅地'],tolerating:['v.','accepting something you do not enjoy','忍受','tolerate'],
generous:['adj.','happy to give or share','慷慨的'],ambitious:['adj.','trying to do something big or difficult','有野心的；有抱負的'],structurally:['adv.','in the way something is built','結構上'],supervision:['n.','watching someone to keep them safe or on task','監督'],unfair:['adj.','not treating people equally','不公平的'],
apparently:['adv.','it seems; so people say','看來；聽說'],obviously:['adv.','in a way that is easy to see','顯然'],original:['adj.','new and not copied','有原創性的'],hypothetically:['adv.','imagining that something is true','假設地說'],astonishingly:['adv.','in a very surprising way','驚人地'],assumption:['n.','something you believe without proof','假設'],
assumptions:['n.','things you believe without proof','假設','assumption'],receipt:['n.','the paper that shows you paid','收據'],ruthless:['adj.','not caring if you hurt others','無情的'],sacrifice:['v.','give up something to get something better','犧牲'],strategy:['n.','a plan for reaching a goal','策略'],vision:['n.','a clear idea of the future','遠見'],
intriguing:['adj.','strange and very interesting','耐人尋味的'],discrepancy:['n.','a difference between things that should match','出入；不一致'],investigate:['v.','try to find out the facts','調查'],evidence:['n.','facts that show something is true','證據'],exception:['n.','something that does not follow the rule','例外'],
implications:['n.','possible results that are not said directly','影響；含意','implication'],controversial:['adj.','making people disagree strongly','有爭議的'],annotated:['v.','added notes to a text','加上註解','annotate'],quantity:['n.','how much there is of something','數量'],redesign:['v.','plan again in a new way','重新設計'],architect:['n.','a person who designs buildings','建築師'],
misleading:['adj.','making you believe something wrong','誤導的'],establish:['v.','decide or show something for certain','確立'],landmarks:['n.','buildings or places that are easy to recognise','地標','landmark'],shortcut:['n.','a quicker way','捷徑'],evasive:['adj.','avoiding a clear answer','閃爍其詞的'],sensible:['adj.','practical and showing good judgement','明智的'],
innocent:['adj.','not guilty of anything','無辜的'],precisely:['adv.','exactly','正是；精確地'],concerns:['v.','worries','使擔心','concern'],distinguish:['v.','see the difference between things','區分'],speculation:['n.','guessing without knowing the facts','猜測'],qualify:['v.','make a statement less strong or less general','限定（說法）；使不那麼絕對'],
accuracy:['n.','being correct','準確性'],clarification:['n.','an explanation that makes something clearer','釐清；說明'],prudent:['adj.','careful and wise','謹慎的'],appreciate:['v.','be thankful for','感激'],discretion:['n.','being careful about what you say','謹慎；守口如瓶'],utmost:['n.','the most you can do','最大努力'],
minor:['adj.','small and not serious','輕微的'],devastating:['adj.','causing great shock or sadness','毀滅性的；令人心碎的'],reasonable:['adj.','fair and sensible','合理的'],devised:['v.','thought of a new plan','想出；設計出','devise'],entirely:['adv.','completely','完全地'],legitimate:['adj.','allowed by law; acceptable','合法的；正當的'],
predicament:['n.','a difficult situation','困境'],inspiring:['adj.','giving you hope or new ideas','鼓舞人心的'],figures:['n.','numbers, often about money','數字','figure'],talent:['n.','a natural skill','天分'],brilliant:['adj.','very good or very clever','極好的；聰明的'],terrifying:['adj.','very frightening','嚇人的'],
confirm:['v.','say that something is true','證實'],deny:['v.','say that something is not true','否認'],confidential:['adj.','secret; only for certain people','機密的'],verified:['v.','checked that something is true','核實','verify'],involved:['adj.','taking part in something','牽涉其中的'],festival:['n.','a day or time of public celebration','節慶'],
boardwalk:['n.','a wooden path by the sea (mainly American)','海濱木棧道'],lighthouse:['n.','a tower with a light that guides ships','燈塔'],screening:['n.','a showing of a film','放映場次'],puddles:['n.','small pools of rain on the ground','水坑','puddle'],exhausted:['adj.','very tired','精疲力盡的'],
thoughtful:['adj.','thinking about what others need','體貼的'],outrageous:['adj.','shocking and not acceptable','離譜的'],remarkably:['adv.','surprisingly; unusually','非常；引人注目地'],starving:['adj.','very hungry','餓壞的'],pavement:['n.','the path beside a road (British)','人行道（英式）'],
sidewalk:['n.','the path beside a road (American)','人行道（美式）'],delightful:['adj.','very pleasant','令人愉快的'],suspicious:['adj.','feeling that something is wrong','可疑的；起疑的'],witness:['n.','a person who saw what happened','目擊者'],suspects:['n.','people who may have done a crime','嫌疑人','suspect'],
shattered:['adj.','extremely tired (British, informal)','累癱了（英式口語）'],inclined:['adj.','wanting to do something','有意願的'],compensation:['n.','something given to make up for a loss','補償'],cheek:['n.','rude behaviour without respect (British)','厚臉皮；放肆（英式）'],reckoned:['v.','thought; had an opinion (informal)','認為','reckon'],budge:['v.','move a little','移動一點點'],
obliged:['adj.','grateful (formal)','感激的（正式）'],tackle:['v.','begin to deal with something difficult','著手處理'],knack:['n.','a special skill for doing something','訣竅；本事'],bail:['v.','leave or cancel a plan (American, informal)','臨陣脫逃（美式口語）'],lining:['n.','the cloth on the inside of clothes','內襯'],
};
export const PHRASES={
'hear me out':['phrase','listen to all I have to say','聽我把話說完'],'rain check':['phrase','let’s do it another time (American)','改天吧（美式）'],'up for it':['phrase','willing to do it','有興趣參加'],'keep an eye on':['phrase','watch carefully','留意；看著'],'set off':['phr. v.','start a journey','出發'],'jump to conclusions':['phrase','decide before you know the facts','太快下結論'],'follow your lead':['phrase','do what you do','跟著你做'],
'taking it easy':['phrase','relaxing','放輕鬆','take it easy'],'putting up with':['phr. v.','accepting something annoying','忍受','put up with'],'went out on a limb':['phrase','did something risky','冒險一試','go out on a limb'],'out of line':['phrase','not acceptable','太過分'],'going all out':['phrase','using all their energy or money','全力以赴','go all out'],'get around to':['phr. v.','finally do something','終於去做'],
'burning the candle at both ends':['idiom','working too hard and sleeping too little','蠟燭兩頭燒','burn the candle at both ends'],'an hour to kill':['phrase','an hour with nothing to do','有一小時要打發','time to kill'],'stretching your legs':['phrase','going for a walk after sitting','起來走走','stretch your legs'],'turned up':['phr. v.','was found; appeared','出現；被找到','turn up'],'died down':['phr. v.','became less strong','平息；減弱','die down'],
'run something past you':['phrase','tell you an idea to hear your opinion','說給你聽聽看意見','run something past someone'],'putting on a brave face':['phrase','hiding that you are sad','強顏歡笑','put on a brave face'],'carried away':['phrase','too excited to be sensible','一時沖昏頭'],'fall apart':['phr. v.','break or stop working','瓦解'],'add up':['phr. v.','make sense','合理；說得通'],'getting to the bottom of':['phrase','finding the real reason','查個水落石出','get to the bottom of'],
'drawn up':['phr. v.','prepared and written','擬好','draw up'],'thrash out':['phr. v.','discuss until you agree','徹底討論'],'free rein':['phrase','complete freedom to decide','完全的自由'],'all over the place':['phrase','untidy; not organised','亂七八糟'],'pin down':['phr. v.','decide exactly','確定下來'],'going in circles':['phrase','doing the same thing with no result','原地打轉','go in circles'],'a pinch of salt':['idiom','do not believe it completely','半信半疑','take it with a pinch of salt'],
'sailing rather close to the wind':['idiom','almost breaking a rule','遊走在邊緣','sail close to the wind'],'under your hat':['idiom','as a secret','保密','keep it under your hat'],'shop talk':['phrase','talk about work','談公事'],'bite my head off':['idiom','answer me angrily','對我發火','bite someone’s head off'],'give or take':['phrase','more or less','差不多；相差'],'above-board':['adj.','honest and legal','光明正大的'],'talk me out of it':['phrase','persuade me not to do it','勸我不要做','talk someone out of something'],
'on the dotted line':['phrase','at the place for your name','在簽名處','sign on the dotted line'],'hush-hush':['adj.','secret (informal)','機密的（口語）'],'made my peace with':['phrase','accepted something I did not like','釋懷了','make your peace with']};
const ALL=Object.entries({...PHRASES,...GLOSS}).sort((a,b)=>b[0].length-a[0].length),FIND=new RegExp('(?<![\\w’-])('+ALL.map(([k])=>k.replace(/[-]/g,'\\-')).join('|')+')(?![\\w’-])','gi');
/* Cuts a line into plain text and words that can be tapped. */
export function pieces(text){const out=[];let at=0;for(const m of text.matchAll(FIND)){if(m.index>at)out.push([text.slice(at,m.index)]);out.push([m[0],entry(m[0])]);at=m.index+m[0].length;}if(at<text.length)out.push([text.slice(at)]);return out;}
export function entry(w){const k=w.toLowerCase(),v=PHRASES[k]||GLOSS[k];return v?{w:v[3]||k,pos:v[0],en:v[1],zh:v[2]}:null;}
/* ---- common slips in typed English: [what to look for, what to write, why, 中文] ---- */
const SLIPS=[
[/(^|[\s"“(])i(?=$|[\s,.!?’'])/g,'$1I','“I” is always a capital letter.','I 永遠要大寫。'],
[/\b(do|does|did|is|are|was|were|has|have|had|could|would|should|ca|wo)nt\b/gi,'$1n’t','A short form needs an apostrophe: don’t, can’t.','縮寫要有撇號，例如 don’t、can’t。'],
[/\bI ?m (?=[a-z])/g,'I’m ','“I am” becomes “I’m”.','I am 的縮寫是 I’m。'],
[/\bI am (dis)?agree\b/gi,'I $1agree','“Agree” is a verb, so it needs no “am”.','agree 是動詞，前面不用 am。'],
[/(?<=^|[.!?,;] |\b(?:and|but|because|so|if|when|think) )(he|she|it) (have|do|go|want|like|need)\b/gi,(m,a,b)=>a+' '+({have:'has',do:'does',go:'goes'}[b.toLowerCase()]||b.toLowerCase()+'s'),'After he, she or it, the verb takes an “s”.','主詞是 he、she、it，動詞要加 s。'],
[/\b(he|she|it) don[’']?t\b/gi,'$1 doesn’t','After he, she or it, use “doesn’t”.','主詞是 he、she、it 要用 doesn’t。'],
[/\b(you|we|they) (was)\b/gi,'$1 were','Use “were” with you, we and they.','you、we、they 要用 were。'],
[/\b(want|need|like|love|hope) (go|see|eat|have|play|buy|know|try|come|drink|read|watch)\b/gi,'$1 to $2','Two verbs together often need “to”: want to go.','兩個動詞之間要加 to，例如 want to go。'],
[/\b(can|will|must|should|could|would) to (?=[a-z])/gi,'$1 ','No “to” after can, will, must or should.','can、will、should 後面不加 to。'],
[/\blook forward to (see|meet|hear)\b/gi,(m,v)=>'look forward to '+v+'ing','After “look forward to”, use the -ing form.','look forward to 後面接 -ing。'],
[/\bdiscuss about\b/gi,'discuss','“Discuss” needs no “about”.','discuss 後面不加 about。'],
[/\b(more) (better|worse|bigger|smaller|easier|cheaper|faster|nicer)\b/gi,'$2','“Better” already means “more good”, so leave out “more”.','better 已經是比較級，不用再加 more。'],
[/\b(a) (hour|umbrella|apple|egg|idea|exam|ice cream|orange|onion)\b/gi,'an $2','Use “an” before a vowel sound.','母音開頭的字前面用 an。'],
[/\b(two|three|four|five|many|some(?! (?:cake|day)\b)) (book|friend|cat|dog|ticket|scone|cake|question|day|minute)\b/gi,'$1 $2s','More than one needs an “s”.','兩個以上要加 s。'],
[/\b(informations|advices|homeworks|furnitures)\b/gi,m=>m.slice(0,-1),'This word has no plural form.','這個字不可數，不加 s。'],
[/\bI very (like|love|want)\b/gi,'I really $1','“Very” cannot go before a verb. Use “really”.','very 不能放在動詞前，用 really。'],
[/\bhow to say\b/gi,'how do you say','A question needs “do you”: how do you say…?','問句要說 how do you say…?'],
[/\b(yesterday|last night|last week) I (go|eat|see|buy|have|come)\b/gi,(m,a,v)=>a+' I '+{go:'went',eat:'ate',see:'saw',buy:'bought',have:'had',come:'came'}[v.toLowerCase()],'Finished time needs the past form.','說過去的事要用過去式。'],
[/\bmarried with\b/gi,'married to','We say “married to” someone.','結婚的對象用 married to。'],
[/\b(alot)\b/gi,'a lot','“A lot” is two words.','a lot 要分開寫。']];
/* Returns the text with its slips mended, and why. An empty list means the short list found nothing, not that it is perfect. */
export function check(text){let fix=text.trim();const why=[];for(const [re,to,en,zh] of SLIPS){const next=fix.replace(re,to);if(next!==fix){fix=next;why.push([en,zh]);}}return {fix,why};}
/* ---- which written answer is closest to what she typed ---- */
const STOP=new Set('a an the to of and or is are am be it its i you me my your we us do does did that this in on at for with so just really very please can could would will shall'.split(' '));
const SAME=[['yes','yeah','yep','sure','ok','okay','deal','course','absolutely','love','sounds','good','great'],['no','not','nope','never','cannot','sorry'],['later','tomorrow','another','sometime'],['movie','film','screening'],['cookies','biscuits','biscuit','cookie','snacks'],['see','look','check'],['maybe','perhaps'],['give','return'],['ask','tell','told'],['everyone','everybody','friends'],['tea','coffee'],['evidence','facts','proof'],['receipt','bill'],['quiet','rest','tired'],['airport','station'],['bright','light','dark']];
const root=w=>{const g=SAME.findIndex(l=>l.includes(w));return g>=0?'#'+g:w.replace(/(ing|ed|es|s)$/,'');};
export const words=t=>[...new Set(t.toLowerCase().replace(/[’‘]/g,"'").replace(/\bcan't\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/'(s|m|re|ll|ve|d)\b/g,' ').split(/[^a-z]+/).filter(w=>w&&!STOP.has(w)).map(root))];
const NO='#1',YES='#0',asks=t=>/\?\s*$|^\s*(what|why|how|when|where|who|which)\b/i.test(t);
/* The buttons on the phone that people word in many ways. */
const WAYS=[[/^where are you\b/i,/\bwhere (are|r) (you|u)( now| right now| at)?[ ?!.]*$|\bwhere (you|u) at\b/],[/^can you come and find me\b/i,/\b(come|meet)( and| to| over and)? (find|get|see|meet|pick up|join) me\b|\b(can|could|will) (you|u) (come over|come here|meet me)\b|^ (please )?come (over|here)\b/]];
const YES_START=/^ *(oh|ok|okay|well)?[ ,]*(yes|yeah|yep|yup|sure|ok|okay|of course|deal|absolutely|sounds (good|great|fun|lovely)|i'd love|great|good idea)\b/,NO_START=/^ *(oh|well|um)?[ ,]*(no|nope|not|never|sorry|i can't|can't)\b/;
/* Words too common to show what a line is about, and kinds so clear that only the very words on a button come before them. */
const COMMON=new Set([YES,NO,...'want like go get have has know think need one thing some any how what who why when where which'.split(' ')]),CLEAR=new Set('crisis rude askme nothing low how doing bye love praise hi sorry who really joke help'.split(' '));
const plain=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/ +/g,' ').trim();
export function closest(text,options){ // options: for each answer, every wording of it. Sharing a word is not enough: the line has to mean the same, and a yes never finds a no.
 const said=plain(text),same=options.findIndex(l=>l.some(o=>plain(o)===said));if(same>=0)return same;
 const way=WAYS.find(([,re])=>re.test(' '+said));if(way){const i=options.findIndex(l=>l.some(o=>way[0].test(o)));if(i>=0)return i;}
 const mine=words(text);if(!mine.length||CLEAR.has(KIND(text)))return -1;
 const start=YES_START.test(said)?YES_START:NO_START.test(said)?NO_START:null,bare=mine.every(w=>w===YES||w===NO),no=mine.includes(NO),question=asks(text);let best=-1,score=0,tie=false;
 const fit=o=>{const w=words(o),hits=mine.filter(x=>w.includes(x)),s=w.length?hits.length/Math.sqrt(w.length*mine.length):0;
  if(bare)return !asks(o)&&start&&start.test(plain(o))&&hits.length?s+.35:0;
  if(question!==asks(o)||start&&(start===YES_START?NO_START:YES_START).test(plain(o))||no&&!w.includes(NO))return 0;
  if(mine.length===1)return w.length<3&&hits.length?s:0;
  return hits.length>1&&hits.some(x=>!COMMON.has(x))||s>=.8?s:0;};
 options.forEach((list,i)=>{const top=Math.max(...list.map(fit));if(top>score+1e-9){score=top;best=i;tie=false;}else if(top&&Math.abs(top-score)<1e-9)tie=true;});
 return score>=.34&&!tie?best:-1;
}
/* ---- when nothing written fits, the friend still answers what kind of thing it was ---- */
const KINDS=[ // the first that fits, so the clearest come first
 ['crisis',/\b(want to die|wanna die|wish i (was|were) dead|kill(ing)? myself(?! laughing)|end my life|end it all|suicid(e|al)|(hurt|hurting|harm|harming|cut|cutting) myself( on purpose)?|self[- ]harm|(don't|do not) want to (live|be alive|be here any ?more|exist))\b/],
 ['rude',/\b(hate you|stupid|shut up|idiot|ugly)\b/],
 ['askme',/\b(want|wanted|like|need) to ask\b[^?]*$|\b(have|got) (a|one|another|some) (quick |little |small )?questions?\b|\b(can|could|may) i ask (you )?(something|a question|one thing)\b|^ just asking\b/],
 ['help',/\bhelp me\b|\b(need|want) (some |your |a little )?help\b|\bcan (you|u) help\b/],
 ['bored',/\bbored\b|\bnothing to do\b/],
 ['nothing',/^ (oh,? |um,? |er,? |no,? |it's )?(nothing( much| really)?|never ?mind|nvm|forget it|no reason|just (checking|wondering|curious|saying))\b/],
 ['low',/\b(sad|tired|worried|upset|lonely|stressed|sick|hurt|cry|crying|scared|afraid|awful|terrible|miserable|depressed|headache|exhausted|failed|bad day|have a cold|got a cold|a fever)\b|\b(not|n't) (feel(ing)? )?(very |so |really )?(ok|okay|fine|well|happy|good)\b/],
 ['no',/^ (oh,? |um,? )?no[ ,]+(thanks|thank you)\b/],
 ['thanks',/\b(thank|thanks|cheers)\b/],
 ['how',/\bhow (are|r) (you|u)\b|\bhow's (it going|life|everything|your day)\b|\bhow (is|was) your (day|weekend|week|morning|evening)\b|^ (are )?you (ok|okay|all right|alright)\b|\bwhat's up\b/],
 ['doing',/\bwhat (are|r) (you|u) (doing|up to)\b|^ (what )?(you|u) doing\b|\bare you busy\b/],
 ['bye',/\b(bye|goodbye|good ?night|see (you|ya)( (later|soon|tomorrow|then))?|talk (to you )?later|gotta go|(have|need) to go( now)?)[ !.]*$/],
 ['no',/\bsorry\b.*\b(can't|cannot|busy|won't)\b/],['sorry',/\b(sorry|apologi[sz]e|my fault)\b/],
 ['love',/\b(miss|love) (you|u)\b/],['good',/\b(passed|i won|good news|got the job|happy|excited|i did it|full marks)\b(?! (birthday|new year|christmas|holidays|halloween|easter|valentine))[^?]*$/],
 ['oops',/^ (oh,? )?(oops(ie|y)?|o+ps|whoops|my bad|uh[- ]?oh|yikes)\b/],
 ['ohno',/^ (oh,? )?(no{2,}|oh no+|omg|oh my( god| gosh| goodness)?|a+w+|poor (you|him|her|thing|\w+)|(that|this|it) (sucks|stinks)|what a (shame|pity)|too bad)\b/],
 ['laugh',/😂|🤣|😆|😄|哈哈|\b(ha(ha)+h?|(ha){2,}|lmfao|rofl|lol|lmao|hehe|that's (so )?funny|hilarious)\b|^ (so|how|very) funny\b/],['unsure',/\b(don't know|not sure|no idea|dunno)\b|^ (maybe|perhaps)\b/],
 // What it is about, once it is clear that nothing above fits. These replies suit a question as well as a remark.
 ['festive',/\b(merry christmas|christmas|xmas|new year('s)?|birthday|halloween|easter|happy holidays|valentine('s)?|anniversary)\b/],
 ['joke',/\bjokes?\b|\bmake me laugh\b|\bsomething funny\b/],
 ['really',/^ (oh )?(really|seriously|for real|are you (sure|serious|kidding)|you sure|no way)\b[^?]{0,8}[ ?!.]*$|\bwhat do you mean\b|\bdo you mean (it|that)\b/],
 ['who',/^ (so )?who are you\b|\byour (full |real )?name\b|\bhow old are you\b|\bwhere (are you|do you come) from\b|\b(tell me )?about yourself\b/],
 ['praise',/\byou(('re| are) (so |very |really |such |just |quite |pretty )*(a )?(nice|kind|funny|cute|handsome|pretty|smart|clever|amazing|sweet|cool|great|good|awesome|brave|lovely|beautiful|wonderful|brilliant|adorable|the best|my favou?rite|my best)| look (so |very |really )*(good|great|nice|cute|lovely|handsome|pretty|beautiful|amazing))\b|\bi (really )?like (you|u)[ !.]*$|\bi like your\b/],
 ['cross',/\b(angry|furious|annoyed|annoying|mad at|so mad|pissed|frustrated)\b/],
 ['yes',/^ (oh |ok |okay )?(yes|yeah|yep|sure|ok|okay)\b[ ,.!]+(let's|sounds|i'd|i would|please|of course)\b/],
 ['invite',/\b(do (you|u)|(you|u)|would you( like)?|d'you) (want to|wanna|like to|fancy|feel like)\b|\b(shall|can|could|should) we\b|^ (hey[ ,]+|so[ ,]+)?(let's|wanna|want to|fancy)\b|\bare (you|u) free\b|\bjoin me\b|\bhang out\b|\b(come|go) with me\b/],
 ['study',/\b(exams?|tests?|homework|study|studying|studied|revis(e|ing|ion)|school|class|classes|essays?|teachers?|university|college|grades?|quiz|quizzes|professors?|vocabulary|toeic|toefl|ielts|english)\b/],
 ['sleep',/\b(sleep|sleeping|slept|sleepy|asleep|naps?|insomnia|dreams?|dreamt|dreamed|nightmares?|wake up|woke up|woken|stay(ed|ing)? up|(go|going|went|in|to) (to )?bed)\b/],
 ['music',/\b(music|songs?|sing|singing|sang|singer|concerts?|bands?|albums?|guitar|piano|violin|playlists?|jazz|k-?pop|vinyl)\b/],
 ['film',/\b(movies?|films?|cinema|netflix|tv|dramas?|anime|cartoons?|documentar(y|ies))\b/],
 ['book',/\b(books?(?! (a|an|the|my|us|tickets?|flights?)\b)|novels?|reading|chapters?|authors?|poems?|poetry|sherlock|library)\b/],
 ['trip',/\b(travel|travell?ing|trips?|vacation|holidays?|airport|(by|on a|the) plane|flights?|abroad|passport|suitcase|japan|tokyo|kyoto|paris|france|london|new york|korea|seoul|italy|beach)\b/],
 ['food',/\b(eat|eats|eating|ate|eaten|hungry|starving|food|foods|lunch|dinner|breakfast|brunch|supper|snacks?|pizza|noodles?|ramen|rice|sushi|bread|cakes?|coffee|tea|milk|juice|cook|cooks|cooked|cooking|baked?|baking|restaurants?|cafe|chocolate|cookies?|biscuits?|ice cream|burgers?|chips|fries|dumplings?|hot ?pot|soup|sandwich(es)?|delicious|yummy|thirsty|steak|chicken|fruit|apples?|dessert|pudding)\b/],
 ['animal',/\b(cats?|dogs?|pupp(y|ies)|kittens?|kitty|pets?|rabbits?|hamsters?|birds?|animals?|owls?|horses?)\b/],
 ['weather',/\b(weather|rain|rains|rained|raining|rainy|sunny|snow|snowed|snowing|cloudy|windy|storms?|typhoon|umbrella|humid|degrees|freezing|(it's|it is|so|too|very|really) (cold|hot|warm)( (today|outside|here|now))?[ ?!.]*$|(cold|hot|warm) (today|outside|day|weather))\b/],
 ['work',/\b(my (new )?(job|boss)|at work|after work|(go|going|went) to work|off work|work(ed|ing)? (late|today|tomorrow|all day)|overtime|colleagues?|coworkers?|part-?time|my shift|job interview|the office|internship|salary)\b/],
 ['taste',/\b(what|which|who)('s| is| are) your favou?rite\b|\b(do|did|don't) (you|u) (really )?(like|love|hate|prefer|enjoy)\b|\bwhat (do|kind of|sort of) [^?]*(you|u) (like|love|enjoy)\b|\byour (hobby|hobbies)\b/],
 ['how',/^ (and |what about |how about )(you|u|yourself)[ ?!.]*$/],['really',/^ (what|huh|eh|pardon)[ ?!.]*$/],
 ['fine',/^ (oh |yes,? |yeah,? )?(i'm |im |i am |i feel |feeling )(very |pretty |so |really |quite |just |doing )*(good|fine|great|not bad|not too bad|all right|alright|ok|okay|well)( thanks| too| today)?[ !.,]*$|^ not (too )?bad[ !.,]*$/],
 ['wow',/^ (oh |so |that's |that is |how |very )*(wow+|woah|whoa|cool|nice|great|good|amazing|awesome|lovely|perfect|wonderful|fantastic|brilliant|impressive|interesting|cute|well done|good job|good for you)( one| job)?[ !.,]*$|^ (👏|😍|🤩|🎉)/],
 ['love',/^ (❤|💕|🥰|😘)/],['ok',/^ 👍/],['ohno',/^ (😢|😭|😱|🥺)/],
 ['hm',/^ (h+m+|m+h+m*|u+m+|u+h+|e+r+m*|oh|ah+|well|so)[ .…,!]*$|^[^a-z0-9㐀-鿿]*$/],
 ['ask',/\?\s*$|^ *(what|why|how|when|where|who|do|does|did|are|is|can|could|would|will|have)\b/],
 ['hi',/^ (hi|hello|hey|hiya|yo|good (morning|afternoon|evening))\b[^?]{0,16}$/],
 ['ok',/^ (oh )?(ok|okay|yes|yeah|yep|yup|sure|alright|all right|fine|i see|got it|right|cool)( then| thanks)?[ !.,]*$/],
 ['yes',/^ (oh |ok |okay )?(yes|yeah|yep|sure|ok|okay|deal|of course|sounds (good|great|fun))\b|\b(i'd love to|love to|good idea|let's)\b/],
 ['no',/^ (no|nope|not)\b|\b(can't|cannot|won't|another time|not today|later)\b/]];
export const KIND=t=>{const q=' '+t.trim().toLowerCase().replace(/[’‘]/g,"'")+' ';return KINDS.find(([,re])=>re.test(q))?.[0]||'tell';};
/* “Good” on its own answers “How are you?” if that was asked, and otherwise admires something. */
const ASKED=/\b(how (are|do) you|how about you|and you|what about you|you\?|how are you holding up)\b[^?]*\?\s*$|\b(you|yourself)\?\s*$/i;
export const kindAfter=(text,last='')=>{const k=KIND(text);return ASKED.test(last)&&(k==='wow'||k==='ok'||k==='thanks')&&/^\s*(oh |i'm |i’m )?(very |pretty |so )*(good|fine|great|ok|okay|alright|all right|perfect|wonderful|lovely)\b/i.test(text)?'fine':k;};
const r=(low,thanks,ask,yes,no,tell,rude)=>({low,thanks,ask,yes,no,tell,rude});
export const ANSWER={
Draco:r(['Come here, Lottie. Sit down and tell me properly.','過來，Lottie。坐下，好好告訴我。'],['Don’t mention it. Really. People might hear.','別提了。真的，會被別人聽到。'],['An excellent question. I shall pretend I know.','問得好。我會假裝我知道。'],['Good. I’d already assumed as much.','很好，我早就料到了。'],['As you wish, Windsor. The offer stands.','隨妳，溫莎。隨時有效。'],['Is that so? Go on, I’m listening.','是嗎？繼續說，我在聽。'],['Charming. Try again when you’ve had tea.','真有魅力。喝過茶再說一次吧。']),
Percy:r(['Hey. You okay? I’ve got cookies and really good ears.','嘿，妳還好嗎？我有餅乾，耳朵也很好。'],['Anytime! That’s what friends are for.','隨時！朋友就是這樣啊。'],['Uh… I’m gonna ask Annabeth and get back to you.','呃……我去問 Annabeth 再回妳。'],['Awesome. I knew you’d be in.','太棒了，我就知道妳會答應。'],['No worries. The ocean’s not going anywhere.','沒關係，大海又不會跑掉。'],['Wait, seriously? Tell me more.','等等，真的假的？多說一點。'],['Whoa. Somebody needs a snack.','哇，有人該吃點東西了。']),
Luke:r(['Come on, let’s sit. You don’t have to fix it today.','來，我們坐一下。今天不用全部解決。'],['Always, champ.','永遠都可以，小傢伙。'],['Good question. What do you think?','好問題。妳覺得呢？'],['That’s the spirit.','就是這樣。'],['That’s okay. You get to say no.','沒關係，妳可以說不。'],['I’m listening. Take your time.','我在聽，慢慢說。'],['Ouch. I’ll give you a minute.','好痛。我給妳一點時間。']),
Harry:r(['Want some company? We don’t have to talk.','要人陪嗎？不說話也可以。'],['Course. You’d do the same for me.','當然，妳也會這樣對我。'],['Honestly? I’ve no idea. Shall we find out?','老實說？我不知道。要去查查看嗎？'],['Brilliant. Let’s go, then.','太好了，那走吧。'],['Fair enough. Another time.','好吧，下次。'],['Really? How did that happen?','真的嗎？怎麼會這樣？'],['Bit harsh. You all right?','有點兇喔。妳還好嗎？']),
Ron:r(['That’s rubbish, that is. Want half my sandwich?','也太慘了。要分妳半個三明治嗎？'],['No problem! …What did I do?','不客氣！……我做了什麼？'],['You’re asking me? Blimey. Ask Hermione.','妳問我？天啊。去問 Hermione。'],['Wicked. Is there food?','太讚了。有吃的嗎？'],['Oh. Right. More for me, then.','喔，好吧，那我就多吃一點。'],['Blimey. Then what?','天啊，然後呢？'],['Oi! What did I do?','喂！我做了什麼？']),
Hermione:r(['Oh, Chloe. Tea first, and then we’ll make a list.','噢，克洛伊。先喝茶，然後我們列個清單。'],['You’re very welcome. It was nothing, really.','不客氣，真的沒什麼。'],['Interesting! I know exactly which shelf that’s on.','有意思！我知道答案在哪一個書架上。'],['Wonderful. I’ll bring my notes.','太好了，我帶筆記去。'],['That’s quite all right. Rest matters too.','沒關係，休息也很重要。'],['How interesting. What makes you say that?','真有意思。為什麼這麼說？'],['There’s no need for that. Let’s start again.','沒必要這樣。我們重來一次。']),
Annabeth:r(['Okay. One step at a time. What’s the first part?','好，一步一步來。第一步是什麼？'],['Glad it helped.','有幫上忙就好。'],['Good question. Let’s work it out.','好問題，我們來推敲看看。'],['Great. I’ll make a plan.','很好，我來擬計畫。'],['That’s fine. Plans can change.','沒關係，計畫可以改。'],['Hm. That changes things. Go on.','嗯，這就不一樣了。繼續。'],['I’m going to let that one go. Once.','這次我就算了，只有一次。']),
Eddie:r(['I’m sorry to hear that. Is there anything I can do?','聽到這個我很遺憾。我能幫什麼忙嗎？'],['Not at all. It’s my pleasure.','別客氣，是我的榮幸。'],['Let me check before I answer. I dislike guessing.','我查過再回答，我不喜歡用猜的。'],['Excellent. I’ll put it in the diary.','太好了，我記到行事曆裡。'],['Understood. No pressure at all.','了解，完全沒有壓力。'],['I see. Please, go on.','我明白了，請繼續。'],['I’ll assume it’s been a long day.','我就當妳今天很累了。']),
Freddy:r(['Oh dear. Shall I do something silly? I’m good at that.','噢天啊。要我做點蠢事嗎？我很擅長。'],['Would you mind saying that again in front of Eddie?','妳可以在 Eddie 面前再說一次嗎？'],['I have an answer. It may even be the right one.','我有答案，說不定還是對的。'],['Marvellous! What could possibly go wrong?','太妙了！能出什麼錯呢？'],['A blow. But I shall recover by teatime.','真是打擊。不過下午茶前我就會好。'],['Good heavens. And then?','我的天，然後呢？'],['I’ve had worse from my own brother.','我親弟弟對我說過更難聽的。']),
Susie:r(['Right. Phone off, kettle on. Tell me.','好。手機關掉，水燒上。跟我說。'],['You’re welcome. No invoice this time.','不客氣，這次不收費。'],['It depends. It always depends.','看情況。永遠都要看情況。'],['Good. I’ll hold you to that.','很好，我會記得妳答應過。'],['A clear no. I respect that.','拒絕得很清楚，我欣賞。'],['Noted. Go on.','記下了，繼續。'],['Careful. I write everything down.','小心，我什麼都會記下來。'])};
/* Every kind has a list. The first lines are the oldest ones, and MORE follows them. */
for(const n in ANSWER){const a=ANSWER[n];Object.assign(a,REPLIES[n]);if(TELL[n])a.tell=TELL[n];for(const k in a)a[k]=[a[k]];for(const k in MORE[n])a[k]=[...(a[k]||[]),...MORE[n][k]];Object.assign(a,REACT[n]);}
/* Real help, for a line that sounds as if she is in danger. 1925 is Taiwan’s free helpline, open all day. */
const HELPLINE='（小島的朋友是寫好的角色，幫不上真的忙。如果妳真的很難受，現在就可以打 1925 安心專線，免費，24 小時都有人接；有立即危險請打 119 或 110。）';
/* What this friend says now to that kind of line. They take turns, so nothing comes back until the rest have been heard; said remembers whose turn it is. */
export function answer(n,kind,said,random=Math.random){const list=ANSWER[n][kind],key=n+':'+kind,i=Number.isInteger(said[key])?(said[key]+1)%list.length:Math.floor(random()*list.length);said[key]=i;return kind==='crisis'?[list[i][0],list[i][1]+HELPLINE]:list[i];}

/* ---- the last thing said ---- */
const GROUP={oops:'oops',sorry:'oops',laugh:'fun',wow:'fun',good:'fun',ohno:'aww',really:'ask',hm:'more'},enders=(n,c)=>[TEXTS[n].chat[c][0],...TEXTS[n].chat[c].slice(1).map(x=>x[1]),...Object.values(FOLLOW[n][c])].map(l=>l[0]);
/* If the friend was in the middle of one of their small conversations and what she typed is a reaction to it, the answer stays on that subject. Each of these is said once in a conversation; after that, and for anything that starts another subject, it returns null. */
export function follow(n,text,box){const theirs=box.filter(m=>!m.me),last=theirs.at(-1)?.en,c=TEXTS[n]?.chat.findIndex((_,i)=>enders(n,i).includes(last))??-1;if(c<0)return null;
 const kind=kindAfter(text,last),q=plain(text),mine=words(text),about=new Set(words(TEXTS[n].chat[c].flat(2).filter(t=>/[a-z]/i.test(t)).join(' ')).filter(w=>!COMMON.has(w)));
 let g=GROUP[kind];
 if(kind==='ask'&&(/^(why|how|what|when|where|who)( (so|come|not|now|then|happened|else|is that|was that|did you|did it|did (he|she|they)|do you mean))*$/.test(q)||/^(why|how) (did|does|do|is|was|would) (it|she|he|they|that|this|you)\b/.test(q)))g='ask';
 if(!g&&!CLEAR.has(kind)&&!asks(text)&&mine.some(w=>about.has(w)))g='more';
 if(!g)return null;
 const start=box.findLastIndex(m=>!m.me&&m.en===TEXTS[n].chat[c][0][0]),said=new Set(box.slice(Math.max(0,start)).map(m=>m.en)),line=FOLLOW[n][c][g];return said.has(line[0])?null:line;}
