// The rooms and screens of Harbour Bank. The sums are in bank.js.
import * as B from './bank.js?v=20261228-town32';
const {RULES,FIRMS,NEWS,TERMS,SAY,pounds}=B;
export const HOUSE='遊戲裡的假銀行：公司、股價和利率都是編的，不是投資建議。';
/* Two questions before the card is hers: how it works, asked the way a bank would. */
const CHECK=[
 ['Say you spend £40 and pay it all back by the due date. How much interest do you pay?','假設妳刷了 £40，期限前全部繳清，要付多少利息？',[['None.','不用付。',1],['£3.','3 英鎊。'],['£40.','40 英鎊。']],'Exactly. Pay in full and it costs nothing.','沒錯，全額繳清就不用利息。','Not quite. If you pay in full and on time, there’s no interest.','不太對。準時全額繳清就沒有利息。'],
 ['And if you miss the minimum payment?','那如果連最低應繳都沒繳呢？',[['There’s a late fee, and the card stops working.','會有滯納金，卡片也會停用。',1],['Nothing happens.','不會怎樣。'],['The bank pays it for me.','銀行會幫我付。']],'Right. So set up a Direct Debit if you’re forgetful.','對。容易忘記的話，就設自動扣款。','I’m afraid not. You’d pay a late fee, and the card would be put on hold.','恐怕不是。會收滯納金，卡片也會暫停。']];
/* American colours: green is up, red is down. The arrow and the word say it too. */
export const trend=v=>Math.abs(v)<.05?'flat':v>0?'up':'down';
const LINE={up:'#1f7a45',down:'#b3372b',flat:'#6b5a4b'};
export const change=(b,k)=>{const l=b.px[k],a=l.at(-2)||l.at(-1);return (l.at(-1)-a)/a*100;};
const pc=v=>Math.abs(v)<.05?'no change':`${v>0?'up':'down'} ${Math.abs(v).toFixed(1)}%`,pcz=v=>Math.abs(v)<.05?'持平':`${v>0?'漲':'跌'} ${Math.abs(v).toFixed(1)}%`,mark=v=>Math.abs(v)<.05?'–':v>0?'▲':'▼';

/* One company's last thirty days as candles: the thick part runs from the opening to the closing price, the thin line from the day's low to its high. Touch it to read a day. */
function chart(el,days){const box=el('div','plot'),c=document.createElement('canvas'),read=el('p','zhalways'),n=days.length,lo=Math.min(...days.map(d=>d.l)),hi=Math.max(...days.map(d=>d.h)),gap=Math.max(1,(hi-lo)*.06),bot=lo-gap,top=hi+gap,last=days.at(-1).c;read.setAttribute('role','status');c.setAttribute('role','img');c.setAttribute('aria-label',`最近 ${n} 天的 K 線，最低 ${pounds(lo)}，最高 ${pounds(hi)}，現在 ${pounds(last)}`);
 const ago=i=>i===n-1?'今天':`${n-1-i} 天前`,rise=d=>(d.c-d.o)/d.o*100,way=d=>d.c>d.o?'up':d.c<d.o?'down':'flat',step=[1,2,5,10,20,25,50,100,200,500,1000].find(v=>(top-bot)/v<=5)||2000;let at=-1;
 const paint=()=>{const w=box.clientWidth,h=230,r=Math.min(3,devicePixelRatio||1);if(!w)return;c.width=w*r;c.height=h*r;c.style.height=h+'px';const g=c.getContext('2d');g.scale(r,r);const L=6,R=56,T=10,F=24,slot=(w-L-R)/n,x=i=>L+slot*(i+.5),y=v=>T+(h-T-F)*(1-(v-bot)/(top-bot)),bar=Math.max(3,Math.floor(slot*.66));
  g.font='13px "Alegreya Sans","Noto Sans TC",sans-serif';g.textBaseline='middle';g.textAlign='left';g.lineWidth=1;
  for(let v=Math.ceil(bot/step)*step;v<=top;v+=step){g.strokeStyle='rgba(110,85,60,.16)';g.beginPath();g.moveTo(L,y(v));g.lineTo(w-R,y(v));g.stroke();if(Math.abs(y(v)-y(last))>15){g.fillStyle='#5b4a3c';g.fillText(pounds(v),w-R+6,y(v));}}
  const i=at<0?n-1:at;if(at>=0){g.fillStyle='rgba(110,85,60,.14)';g.fillRect(x(i)-slot/2,T,slot,h-T-F);}
  days.forEach((d,k)=>{g.strokeStyle=g.fillStyle=LINE[way(d)];g.lineWidth=1.5;g.beginPath();g.moveTo(x(k),y(d.h));g.lineTo(x(k),y(d.l));g.stroke();const a=y(Math.max(d.o,d.c)),b=y(Math.min(d.o,d.c));g.fillRect(x(k)-bar/2,b-a<2?(a+b)/2-1:a,bar,Math.max(2,b-a));});
  const ink=LINE[way(days.at(-1))];g.strokeStyle=ink;g.lineWidth=1;g.setLineDash([4,4]);g.beginPath();g.moveTo(L,y(last));g.lineTo(w-R,y(last));g.stroke();g.setLineDash([]);g.fillStyle=ink;g.beginPath();g.roundRect(w-R+2,y(last)-10,R-2,20,5);g.fill();g.fillStyle='#fff';g.fillText(pounds(last),w-R+6,y(last)+.5);
  g.fillStyle='#5b4a3c';g.textBaseline='alphabetic';g.fillText(ago(0),L,h-6);g.textAlign='right';g.fillText('今天',w-R,h-6);
  const d=days[i];read.textContent=`${ago(i)}：開 ${pounds(d.o)}　高 ${pounds(d.h)}　低 ${pounds(d.l)}　收 ${pounds(d.c)}　${mark(rise(d))} ${pcz(rise(d))}`;read.className='zhalways move is-'+trend(rise(d));
  c.onpointermove=c.onpointerdown=e=>{const q=c.getBoundingClientRect(),j=Math.max(0,Math.min(n-1,Math.floor(((e.clientX-q.left)*w/q.width-L)/slot)));if(j!==at){at=j;paint();}};c.onpointerleave=()=>{at=-1;paint();};};
 box.append(c,read,el('p','zhalways key','一根是一天：粗的是開盤到收盤，細線到當天最高和最低。點一根看那天。'));const all=el('details');all.append(el('summary','','Every day 每天的收盤價'));const ol=el('ol');for(let i=n-1;i>=0;i--){const li=el('li');li.append(el('span','',ago(i)),el('b','',pounds(days[i].c)));ol.append(li);}all.append(ol);requestAnimationFrame(paint);return [box,all];}

export function makeBank({el,button,sheet,ask,toast,S,save,hud,purse,level,keepWord,hasWord,cheer}){
 const b=()=>S().bank;let tab='savings',firm='kettle';
 const poor=()=>toast('There isn’t enough for that.','錢不夠。');
 const done=()=>{save();hud();};
 /* ---- the counter ---- */
 async function teller(){
  if(!b().open){const i=await ask('teller','Good morning, and welcome to Harbour Bank. Would you like to open an account?','早安，歡迎來到海港銀行。要開戶嗎？',[['Yes, I’d like to open a savings account, please.','好，我想開儲蓄帳戶。'],['What does an account do?','帳戶有什麼用？'],['Not today, thank you.','今天先不用，謝謝。']]);
   if(i===2)return;if(i===1)await ask('teller','We keep your money safe and pay you a little interest every week. You can take it out whenever you like.','我們幫妳保管錢，每星期付一點利息，隨時都能領出來。');
   if(i===1&&await ask('teller','Shall I open one for you?','要幫妳開一個嗎？',[['Yes, please.','好，麻煩妳。'],['I’ll think about it.','我再想想。']]))return;
   b().open=true;done();await ask('teller','There we are. Your account is open. Would you like to pay anything in?','好了，帳戶開好了。要存點錢嗎？',undefined,'happy');open('savings');return;}
  const i=await ask('teller','Hello again. What can I do for you today?','又見面了，今天要辦什麼？',[['I want to pay money in.','存錢'],['I want to take money out.','領錢'],['How much interest do I get?','利息怎麼算？'],['Nothing, thanks.','沒事，謝謝。']]);if(i===3)return;
  if(i===2){await ask('teller',`We pay ${RULES.rate*100}% every week. Leave £100 in for a week and you’ll have £101.`,`每星期 ${RULES.rate*100}%。放 £100 一星期，就會有 £101。`);await ask('teller','Real banks are slower, dear. They quote a rate for a whole year.','真的銀行沒這麼快，親愛的。他們講的是一整年的利率。',undefined,'laugh');return;}
  const way=i?'out':'in';if(!S().life){const l=[...SAY[way][level()]].sort(()=>Math.random()-.5),j=await ask('Chloe',i?'How do you ask to take money out?':'How do you ask to pay money in?',i?'怎麼說想領錢？':'怎麼說想存錢？',l),k=l[j][2];
   if(k<0){await ask('teller','Oh! That’s a different form altogether. I think you mean you want to '+(i?'take some money out.':'pay some money in.'),'哦！那是另一張表格了。妳的意思應該是要'+(i?'領錢。':'存錢。'),undefined,'laugh');}else await ask('teller',k?'Of course. How much would you like to '+(i?'withdraw?':'pay in?'):'I see. A “please” never costs anything, dear. How much?',k?'當然，要'+(i?'領':'存')+'多少？':'瞭解。說聲「請」不用錢喔，親愛的。要多少？');}
  open('savings');}
 async function adviser(){
  if(b().card){open('card');return;}
  if(!b().open){await ask('adviser','Do open an account at the counter first. Then we can talk about a card.','請先到櫃台開戶，我們再來談信用卡。');return;}
  if(await ask('adviser',`Mr Adeyemi. How do you do? I can offer you a credit card with a £${RULES.limit} limit.`,`我是 Adeyemi，妳好。我可以幫妳辦一張額度 £${RULES.limit} 的信用卡。`,[['How does it work?','怎麼用？'],['Not for me, thanks.','我不需要，謝謝。']]))return;
  await ask('adviser',`You spend now and pay later. Every ${RULES.cycle} days you get a statement, and you have ${RULES.grace} days to pay it.`,`先花錢、之後再付。每 ${RULES.cycle} 天會有一張帳單，收到後 ${RULES.grace} 天內要繳。`);
  await ask('adviser',`If you don’t pay it all, we charge ${RULES.interest*100}% interest on the rest. It’s still your money you’re spending, just later.`,`沒有全部繳清，剩下的要加 ${RULES.interest*100}% 利息。花的還是妳自己的錢，只是晚一點付。`);
  for(const [q,z,a,yes,yz,no,nz] of CHECK){const l=[...a].sort(()=>Math.random()-.5),j=await ask('adviser',q,z,l);await ask('adviser',l[j][2]?yes:no,l[j][2]?yz:nz,undefined,l[j][2]?'happy':'smile');}
  if(await ask('adviser','So, would you like the card?','那麼，要辦這張卡嗎？',[['Yes, please. I’ll pay it off every time.','好，我每次都會繳清。'],['I’d rather not owe anyone.','我不想欠別人錢。']])){await ask('adviser','Very sensible. The offer stands.','很明智。想辦隨時可以來。');return;}
  B.openCard(b());cheer();done();open('card');}
 /* ---- the screens ---- */
 function open(which){if(!b().open){sheet('Harbour Bank','海港銀行',x=>{x.classList.add('menu');x.append(el('p','zhalways','還沒有帳戶。銀行在火車站和學院中間，到櫃台找 Mrs Pennington 開戶。'),el('p','zhalways',HOUSE));});return;}
  if(which)tab=which;sheet('Harbour Bank','海港銀行',x=>{x.classList.add('menu','bank');const tabs=el('div','tabs'),page=el('div','page');const show=k=>{tab=k;page.textContent='';PAGE[k](page,()=>show(k));tabs.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k===k));};
   for(const [k,en,zh] of [['savings','Savings','存款'],['card','Card','信用卡'],['shares','Shares','股票'],['words','Words','銀行英文']]){const e=button(en,zh,()=>show(k));e.dataset.k=k;tabs.append(e);}x.append(tabs,page,el('p','zhalways',HOUSE));show(tab);});}
 const big=(en,zh,v)=>{const d=el('div');d.append(el('span','',en),el('b','',v),el('span','zhalways',zh));return d;},figures=(...l)=>{const d=el('div','figures');d.append(...l);return d;};
 const amounts=(en,zh,max,fn)=>{const w=el('div','sums');w.append(el('h3','',en),el('span','zhalways',zh));const g=el('div','three four');for(const n of max>=2000?[100,500,2000]:[5,20,50]){const e=button(B.gbp(n),'',()=>fn(n));e.disabled=n>max;g.append(e);}const all=button('All','全部 '+B.gbp(max),()=>fn(max));all.disabled=!max;g.append(all);w.append(g);return w;};
 const lines=l=>{const ol=el('ol','lines');for(const [en,zh,v] of l){const li=el('li'),d=el('div');d.append(el('strong','',en),el('span','zhalways',zh));li.append(d);if(v)li.append(el('b','',v));ol.append(li);}return ol;};
 const moved=(zh,v)=>el('p','zhalways move is-'+trend(v),`${zh} ${mark(v)} ${pcz(v)}`),signed=p=>(p<0?'−':'+')+pounds(Math.abs(p)),when=n=>{const d=b().n-n;return d?`${d} 天前`:'今天';};
 const PAGE={
  savings(p,again){const B1=b(),next=RULES.week-B1.n%RULES.week;p.append(figures(big('In savings','存款',pounds(B1.pot)),big('In your purse','錢包',B.gbp(S().money))),
    amounts('Pay in','從錢包存進來',S().money,n=>{if(B.payIn(b(),n,purse)){done();again();}else poor();}),amounts('Take out','領回錢包，只能領整數英鎊',Math.floor(B1.pot/100),n=>{if(B.takeOut(b(),n,purse)){done();again();}else poor();}),
    el('p','zhalways',`每 7 天付 ${RULES.rate*100}% 利息，下次在 ${next} 天後。遊戲的利率比真的銀行高很多。`));
   if(B1.log.length)p.append(el('h3','','Activity'),lines(B1.log.slice(0,20).map(x=>[x.en,`${when(x.n)}　${x.zh}`,x.p?signed(x.p):''])));},
  card(p,again){const c=b().card;if(!c){p.append(el('p','','No card yet.'),el('p','zhalways','還沒有信用卡。到銀行裡找 Mr Adeyemi 談談，他會先說明怎麼用。'));return;}
   const left=B.billLeft(c);p.append(figures(big('You owe','目前欠款','£'+c.owed),big('Available','還能刷','£'+B.room(c)),big('Limit','額度','£'+c.limit)));
   p.append(el('p',c.stop?'zhalways bad':'zhalways',c.stop?`卡片暫停使用。補繳 £${c.stop} 就能再用。`:left?`帳單還有 £${left} 沒繳，最低應繳 £${Math.max(0,c.min-c.paid)}，${c.due-c.t} 天後到期。`:`沒有待繳的帳單。下一張帳單在 ${c.next-c.t} 天後。`));
   const pays=el('div','three'),pay=(en,zh,n)=>{const e=button(en,zh+' £'+n,()=>{const got=B.repay(b(),n,purse);if(got){B.note(b(),`Card payment £${got}`,`繳信用卡 £${got}`);done();again();}else poor();});e.disabled=!n||n>S().money;pays.append(e);};
   if(left)pay('Pay the bill','繳清帳單',left);if(left&&c.min>c.paid)pay('Pay the minimum','最低應繳',Math.min(left,c.min-c.paid));pay('Pay it all off','還清',c.owed);p.append(pays);
   const sw=(k,en,on,off)=>{const e=button(`${en}: ${c[k]?'on':'off'}`,c[k]?on:off,()=>{c[k]=!c[k];done();again();});e.setAttribute('aria-pressed',c[k]);p.append(e);};
   sw('use','Pay by card','買東西會刷卡，錢包的錢不動。按一下關掉','打開後，買東西改用信用卡付');sw('auto','Direct Debit','到期日會自動從錢包繳清帳單。按一下關掉','打開後，到期日自動從錢包繳清');
   if(c.lines.length)p.append(el('h3','','Since the last statement'),lines([...c.lines].reverse().slice(0,20).map(x=>[x.en,x.zh,'£'+x.n])));
   if(c.last.length)p.append(el('h3','','Last statement'),lines([...c.last].reverse().slice(0,20).map(x=>[x.en,x.zh,'£'+x.n])));},
  shares(p,again){const B1=b(),v=B.worth(B1);p.append(figures(big('Shares','股票現值',pounds(v)),big('Savings to spend','可用的存款',pounds(B1.pot))));
   p.append(el('h3','','In the news'),lines(B1.news.slice(0,3).map(x=>{const n=NEWS[x.i];return [n[2],`${when(x.n)}　${n[3]}　（${n[4]}：${n[5]}）`,''];})));
   const list=el('div','firms');for(const k in FIRMS){const d=change(B1,k),e=el('button');e.type='button';e.setAttribute('aria-pressed',k===firm);const w=el('div'),r=el('div','px');w.append(el('strong','',FIRMS[k][0]),el('span','zhalways',FIRMS[k][1]+(B1.own[k]?`　持有 ${B1.own[k]} 股`:'')));r.append(el('b','',pounds(B.price(B1,k))),el('span','move is-'+trend(d),`${mark(d)} ${pcz(d)}`));r.setAttribute('aria-label',`${pounds(B.price(B1,k))}, ${pc(d)}`);e.append(w,r);e.onclick=()=>{firm=k;again();p.querySelector('.firm').scrollIntoView({block:'nearest'});};list.append(e);}
   const F=FIRMS[firm],px=B.price(B1,firm),has=B1.own[firm]||0,d=change(B1,firm),f=el('section','firm');f.append(el('h3','',F[0]),el('p','',`${F[2]}. ${pounds(px)} a share, ${pc(d)} today.`),el('p','zhalways',`${F[3]}。每股 ${pounds(px)}，今天${pcz(d)}。`),moved('今天',d),...chart(el,B.candles(B1,firm)));{const l=B.candles(B1,firm);f.querySelector('.plot').before(moved(`最近 ${l.length} 天`,(l.at(-1).c-l[0].o)/l[0].o*100));}
   if(has){const g=px*has-B1.cost[firm];f.append(el('p','',`You own ${has}, worth ${pounds(px*has)}. ${g>0?`That’s a gain of ${pounds(g)}.`:g<0?`That’s a loss of ${pounds(-g)}.`:'You’re even so far.'}`),el('p','zhalways',`持有 ${has} 股，現值 ${pounds(px*has)}，成本 ${pounds(B1.cost[firm])}，${g>0?'賺':g<0?'賠':'打平'}${g?pounds(Math.abs(g)):''}。`));f.lastChild.classList.add('move','is-'+trend(g));}
   const row=(en,zh,l,fn)=>{const g=el('div','three');for(const n of l){const e=button(`${en} ${n}`,`${zh} ${pounds(px*n)}`,()=>fn(n));e.disabled=en==='Buy'?px*n>B1.pot:n>has;g.append(e);}f.append(g);};
   row('Buy','買進',px*100<=B1.pot?[1,10,100]:[1,5,10],n=>{if(B.buy(b(),firm,n)){toast(`You bought ${n} share${n>1?'s':''} in ${F[0]}.`,`買進${F[1]} ${n} 股。`);done();again();}else poor();});
   if(has)row('Sell','賣出',[...new Set([1,Math.ceil(has/2),has])],n=>{const r=B.sell(b(),firm,n);if(!r)return poor();toast(...(r.gain>0?[`Sold at a gain of ${pounds(r.gain)}.`,`賣出，賺 ${pounds(r.gain)}。`]:r.gain<0?[`Sold at a loss of ${pounds(-r.gain)}.`,`賣出，賠 ${pounds(-r.gain)}。`]:['Sold for just what you paid.','賣出，不賺不賠。']));done();again();});
   p.append(list,f,el('p','zhalways','用存款買，賣掉的錢也回到存款。股價每過一天變一次，會漲也會跌。綠色是漲、紅色是跌，和美股一樣；公司和股價都是小島編的，不是真的行情。'));},
  words(p,again){const ul=el('ul','kept');for(const [w,zh,en] of TERMS){const li=el('li'),d=el('div'),k=button(hasWord(w)?'Kept':'Keep it',hasWord(w)?'已收下':'收進複習',()=>{keepWord({w,pos:'n./v.',en,zh,ex:'',from:'Harbour Bank'});again();});k.disabled=hasWord(w);d.append(el('strong','',w),el('span','',en),el('span','zhalways',zh));li.append(d,k);ul.append(li);}p.append(ul);}};
 return {open,teller,adviser};
}
/* ---- the room ---- */
export function bankRoom(add,it,G,out,behind,text){const seat=(x,y)=>({x,y}),SERIF='"Alegreya","Noto Serif TC",serif';
 add('bank',{w:1680,lo:552,hi:704,en:'Harbour Bank',zh:'海港銀行',img:'bank',start:[150,620],items:[out(13,65,175,460),
  it('counter',188,130,612,466,'銀行櫃台',{acts:[['Talk to Mrs Pennington','跟櫃員說話',()=>G.teller()]]}),
  it('sofa',618,310,892,460,'沙發',{seats:[seat(706,482),seat(806,482)],acts:[['Sit down','坐下',i=>G.sit(i)]]}),
  it('adviser',930,300,1270,540,'理財專員',{y:548,acts:[['Speak to Mr Adeyemi','跟理財專員談談',()=>G.adviser()],['Look at the share board','看股價',()=>G.bank('shares')]]}),
  it('cash',1300,145,1440,460,'提款機',{acts:[['Use the cash machine','用提款機',()=>G.bank('savings')]]}),
  it('vault',1475,140,1675,500,'金庫',{acts:[['Look at the vault','看看金庫',()=>G.vault()]]})],
  paint(g){const l=G.shareBoard();text(g,'ISLAND SHARES',1068,118,20,'#f2e6c4','center',SERIF,800);l.forEach(([n,p,d,way],i)=>{const y=145+i*23;text(g,n,946,y,16,'#f6f3e4','left',SERIF,500);text(g,p,1130,y,17,'#f6f3e4','right',SERIF,700);text(g,d,1190,y,15,{up:'#7be39b',down:'#ff9a8c',flat:'#e6e0d0'}[way],'right',SERIF,500);});
   behind(g,'teller',475,304,408,.46);behind(g,'adviser',1240,350,444,.5);}});}
