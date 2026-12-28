// Harbour Bank: savings, a credit card and a made-up share market. Game money only; every company, price and rate here is invented.
// Savings and shares are kept in pence. The purse and the card are whole pounds, like the rest of the island.
// The bank counts its own days, so changing the calendar neither earns nor costs anything.
export const RULES={week:7,rate:.01,cycle:14,grace:7,min:.1,floor:5,interest:.03,late:3,limit:100,raise:200,good:3};
/* id: name, Chinese, what it does, first price in pence, how much it moves in a day */
export const FIRMS={
 kettle:['Copper Kettle Coffee','銅壺咖啡','Cafés and coffee beans','咖啡廳和咖啡豆',840,.018],
 ferry:['Gull Bay Ferries','海鷗灣渡輪','Boats between the islands','來往各島的船',460,.026],
 light:['Lighthouse Energy','燈塔電力','Wind and tide power','風力和潮汐發電',1250,.014],
 thread:['Willow Textiles','柳樹織品','Clothes and fabric','衣服和布料',620,.024],
 page:['Turnpage Books','翻頁書業','Books and magazines','書和雜誌',310,.03],
 index:['Island Index Fund','小島指數基金','A little of all five','上面五家各買一點',1000,0]};
const ONE=Object.keys(FIRMS).filter(k=>k!=='index');
/* company, how far the price moves, headline, Chinese, a phrase to learn */
export const NEWS=[
 ['kettle',.06,'Copper Kettle sales soar after cold weather','天氣變冷，銅壺咖啡銷量大增','soar','大幅上升'],
 ['kettle',-.05,'Coffee bean prices squeeze Copper Kettle’s profits','咖啡豆漲價，壓縮銅壺咖啡的利潤','squeeze profits','壓縮利潤'],
 ['kettle',.03,'Copper Kettle to open two new cafés','銅壺咖啡要開兩間新店','expand','擴張'],
 ['ferry',-.07,'Storms force Gull Bay Ferries to cancel sailings','暴風雨讓海鷗灣渡輪取消航班','cancel','取消'],
 ['ferry',.06,'Gull Bay Ferries reports record summer bookings','海鷗灣渡輪夏季訂票創新高','record','創紀錄的'],
 ['ferry',-.03,'Fuel costs weigh on Gull Bay Ferries','燃料成本拖累海鷗灣渡輪','weigh on','拖累'],
 ['light',.04,'Lighthouse Energy wins contract for new wind farm','燈塔電力拿到新風場的合約','win a contract','拿到合約'],
 ['light',-.04,'Repairs keep Lighthouse Energy’s turbines idle','維修讓燈塔電力的風機停擺','idle','閒置的'],
 ['light',.02,'Lighthouse Energy raises its forecast slightly','燈塔電力小幅調高預測','forecast','預測'],
 ['thread',.05,'Demand for wool coats lifts Willow Textiles','羊毛大衣熱賣，帶動柳樹織品','demand','需求'],
 ['thread',-.06,'Willow Textiles issues a profit warning','柳樹織品發出獲利警訊','profit warning','獲利警訊'],
 ['thread',-.03,'Late deliveries disappoint Willow Textiles’ customers','送貨延誤，柳樹織品的客人失望','disappoint','令人失望'],
 ['page',.08,'Mystery novel becomes a surprise hit for Turnpage','推理小說意外大賣，翻頁書業受惠','a surprise hit','意外大賣'],
 ['page',-.06,'Turnpage Books closes its oldest printing works','翻頁書業關掉最老的印刷廠','close down','關閉'],
 ['page',.03,'Turnpage strikes a deal with school libraries','翻頁書業和學校圖書館談成合作','strike a deal','談成協議'],
 [null,.02,'Island economy grows faster than expected','小島經濟成長比預期快','than expected','比預期'],
 [null,-.025,'Shares fall as investors turn cautious','投資人轉趨謹慎，股價下跌','cautious','謹慎的'],
 [null,0,'Markets steady ahead of the holidays','假期前股市持平','steady','平穩的']];
export const TERMS=[
 ['savings account','儲蓄帳戶','money you keep in the bank for later'],['interest','利息','what the bank pays you on savings, or charges you on a debt'],['balance','餘額','how much is in the account, or how much you owe'],
 ['withdraw','提款','to take money out'],['credit limit','信用額度','the most you may owe on the card'],['statement','帳單','a list of what you spent and what you owe'],
 ['minimum payment','最低應繳','the least you must pay by the due date'],['late fee','滯納金','an extra charge for paying after the due date'],['Direct Debit','自動扣款','a payment the bank takes for you on the day'],
 ['share','股票、股份','a small part of a company that you can own'],['at a loss','賠錢','for less than you paid'],['diversify','分散投資','to spread your money over different things']];
const whole=x=>Number.isInteger(x)&&x>=0,obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
// The same day always gives the same prices, so opening the page again cannot change the market.
const dice=(n,k)=>{let h=(n*374761393+k*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;};
const bell=(n,k)=>(dice(n,k)+dice(n,k+50)+dice(n,k+100)-1.5)/.5; // about −3 to 3, mostly near 0
const indexOf=px=>Math.round(ONE.reduce((a,k)=>a+px[k].at(-1)/FIRMS[k][4],0)/ONE.length*1000);
function market(b){const n=b.n,r=dice(n,7),news=r<.6?NEWS[Math.floor(dice(n,9)*NEWS.length)]:null;
 ONE.forEach((k,i)=>{const [,,,,base,swing]=FIRMS[k],p=b.px[k].at(-1),pull=(base-p)/base*.012,hit=news&&(news[0]===k||!news[0])?news[1]:0;
  b.px[k].push(Math.max(20,Math.round(p*(1+.0006+pull+bell(n,i*7+1)*swing*.6+hit))));});b.px.index.push(indexOf(b.px));
 for(const k in b.px)if(b.px[k].length>60)b.px[k].shift();
 if(news){b.news.unshift({n,i:NEWS.indexOf(news)});b.news.length=Math.min(b.news.length,8);}}
export function fresh(){const b={open:false,n:0,day:null,pot:0,card:null,own:{},cost:{},px:{},news:[],log:[]};for(const k in FIRMS)b.px[k]=[FIRMS[k][4]];for(let i=0;i<30;i++){b.n++;market(b);}return b;}
const newCard=()=>({limit:RULES.limit,owed:0,use:false,auto:false,t:0,next:RULES.cycle,bill:0,min:0,due:0,paid:0,stop:0,good:0,lines:[],last:[]});
export function tidy(x){if(!obj(x)||!whole(x.n)||!whole(x.pot)||!obj(x.px)||Object.keys(FIRMS).some(k=>!Array.isArray(x.px[k])||!x.px[k].length||!x.px[k].every(p=>whole(p)&&p>0)))return fresh();
 const b={...fresh(),...x};b.open=!!x.open;b.news=(Array.isArray(x.news)?x.news:[]).filter(q=>NEWS[q?.i]);b.log=(Array.isArray(x.log)?x.log:[]).filter(obj).slice(0,60);
 b.own={};b.cost={};for(const k in FIRMS)if(whole(x.own?.[k])&&x.own[k]){b.own[k]=x.own[k];b.cost[k]=whole(x.cost?.[k])?x.cost[k]:0;}
 if(obj(x.card)){const c=b.card={...newCard(),...x.card};for(const k of ['limit','owed','t','next','bill','min','due','paid','stop','good'])if(!whole(c[k]))c[k]=newCard()[k];for(const k of ['lines','last'])if(!Array.isArray(c[k]))c[k]=[];}else b.card=null;return b;}
export const pounds=p=>`£${(p/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})}`,gbp=n=>`£${n.toLocaleString('en-GB')}`;
export const note=(b,en,zh,p=0)=>{b.log.unshift({n:b.n,en,zh,p});b.log.length=Math.min(b.log.length,60);};
/* ---- savings: `purse` has take(n) and give(n) for whole pounds, and answers false when there is not enough ---- */
export function payIn(b,n,purse){if(!whole(n)||!n||!purse.take(n))return false;b.pot+=n*100;note(b,'Paid in','存入',n*100);return true;}
export function takeOut(b,n,purse){if(!whole(n)||!n||n*100>b.pot)return false;b.pot-=n*100;note(b,'Taken out','提出',-n*100);purse.give(n);return true;}
/* ---- the card ---- */
export const openCard=b=>{b.card??=newCard();};
export const room=c=>c&&!c.stop?Math.max(0,c.limit-c.owed):0;
export function charge(b,n,en,zh){const c=b.card;if(!c||!whole(n)||!n||n>room(c))return false;c.owed+=n;c.lines.push({n,en,zh});if(c.lines.length>80)c.lines.shift();return true;}
export function repay(b,n,purse){const c=b.card;n=Math.min(n,c?.owed||0);if(!n||!purse.take(n))return 0;c.owed-=n;c.paid+=n;if(c.stop)c.stop=Math.max(0,c.stop-n);return n;}
export const billLeft=c=>c&&c.bill?Math.max(0,Math.min(c.owed,c.bill-c.paid)):0;
function cardDay(b,purse,tell){const c=b.card;c.t++;
 if(c.bill&&c.t>=c.due){if(c.auto&&billLeft(c)){const n=billLeft(c);if(repay(b,n,purse))tell(`Direct Debit paid your £${n} card bill.`,`已自動扣繳信用卡帳單 £${n}。`);}
  const left=billLeft(c);if(!left){c.good++;if(c.good===RULES.good&&c.limit<RULES.raise){c.limit=RULES.raise;tell(`You always pay on time. Your credit limit is now £${RULES.raise}.`,`妳都準時全額繳清，信用額度提高到 £${RULES.raise}。`);}}
  else{c.good=0;const short=Math.max(0,c.min-c.paid),i=Math.max(1,Math.round(left*RULES.interest));c.owed+=i;c.lines.push({n:i,en:'Interest',zh:'利息'});
   if(short){c.owed+=RULES.late;c.lines.push({n:RULES.late,en:'Late fee',zh:'滯納金'});c.stop=short;tell(`Your card payment is late. There’s a £${RULES.late} fee and the card is on hold.`,`信用卡最低應繳沒繳，多了 £${RULES.late} 滯納金，卡片暫停使用。補繳 £${short} 就能再用。`);}
   else tell(`You paid part of your card bill, so £${i} interest was added.`,`信用卡沒有全額繳清，加了 £${i} 利息。`);}
  c.bill=0;}
 if(c.t>=c.next){c.next=c.t+RULES.cycle;c.last=c.lines.slice(-40);c.lines=[];c.paid=0;c.bill=c.owed;c.due=c.t+RULES.grace;c.min=Math.min(c.owed,Math.max(RULES.floor,Math.ceil(c.owed*RULES.min)));if(c.bill)tell(`Your card statement is ready: £${c.bill}, due in ${RULES.grace} days.`,`信用卡帳單來了：£${c.bill}，${RULES.grace} 天內要繳。`);}}
/* A candle for each of the last days: open, high, low, close. A day opens where the last one closed; how far it strayed in between comes from the same dice, so a day always looks the same. */
export function candles(b,k,days=30){const l=b.px[k],at=Object.keys(FIRMS).indexOf(k),reach=(FIRMS[k][5]||.014)*.6,out=[];
 for(let i=Math.max(1,l.length-days);i<l.length;i++){const n=b.n-(l.length-1-i),o=l[i-1],c=l[i];out.push({o,h:Math.round(Math.max(o,c)*(1+reach*dice(n,at*13+301))),l:Math.round(Math.min(o,c)*(1-reach*dice(n,at*13+302))),c});}
 return out;}
/* ---- shares are bought from savings and sold back into savings ---- */
export const price=(b,k)=>b.px[k].at(-1),worth=b=>Object.keys(b.own).reduce((a,k)=>a+b.own[k]*price(b,k),0);
export function buy(b,k,n){const p=FIRMS[k]&&whole(n)&&n?price(b,k)*n:0;if(!p||p>b.pot)return false;b.pot-=p;b.own[k]=(b.own[k]||0)+n;b.cost[k]=(b.cost[k]||0)+p;note(b,`Bought ${n} ${FIRMS[k][0]}`,`買進${FIRMS[k][1]} ${n} 股`,-p);return true;}
export function sell(b,k,n){const has=b.own[k]||0;if(!whole(n)||!n||n>has)return false;const p=price(b,k)*n,c=Math.round(b.cost[k]*n/has);b.pot+=p;b.own[k]-=n;b.cost[k]-=c;if(!b.own[k]){delete b.own[k];delete b.cost[k];}note(b,`Sold ${n} ${FIRMS[k][0]}`,`賣出${FIRMS[k][1]} ${n} 股`,p);return {p,gain:p-c};}
/* ---- a day passes. `away`: she follows real time and may have been gone for a week, so the card waits for her ---- */
export function advance(b,day,purse,tell,away=false){if(!Number.isFinite(b.day)||day<b.day){b.day=day;return 0;}const k=Math.min(day-b.day,31);b.day=day;
 for(let i=0;i<k;i++){b.n++;market(b);if(b.n%RULES.week===0&&b.pot>=100){const p=Math.floor(b.pot*RULES.rate);b.pot+=p;note(b,'Interest','利息',p);}if(b.card&&(!away||i===0))cardDay(b,purse,tell);}return k;}
/* ---- at the counter: what to say. 1 polite and clear, 0 understood, -1 not what she means ---- */
export const SAY={
 in:{easy:[['Can I pay in some money, please?','我可以存錢嗎？',1],['Money. Take.','錢。拿。',0],['Can I borrow some money?','我可以借錢嗎？',-1]],normal:[['I’d like to pay some money in, please.','我想存一點錢，麻煩了。',1],['I want put money.','我要放錢。',0],['I’d like to take some money out.','我想領錢。',-1]],stretch:[['I’d like to make a deposit into my savings account, if I may.','我想存一筆錢到儲蓄帳戶。',1],['Put this in, will you?','把這放進去，行吧？',0],['I’d like to run up an overdraft.','我想透支帳戶。',-1]]},
 out:{easy:[['Can I take out some money, please?','我可以領錢嗎？',1],['Give me money.','給我錢。',0],['Can I open an account?','我可以開戶嗎？',-1]],normal:[['I’d like to withdraw some money, please.','我想領一點錢，麻煩了。',1],['I want my money.','我要我的錢。',0],['I’d like to pay this in, please.','我想把這存進去。',-1]],stretch:[['Could I make a withdrawal from my savings, please?','可以從我的儲蓄帳戶提款嗎？',1],['Hand over my savings.','把我的存款交出來。',0],['I’d like to write off my savings.','我想把存款當作損失。',-1]]}};
