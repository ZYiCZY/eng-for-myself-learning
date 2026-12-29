// Ordering in shops and the café shift, at the three levels of talk. The natural level uses the lines in data.js.
import {ORDER,ORDERS} from './data.js?v=20261229-town33';
const cap=t=>t[0].toUpperCase()+t.slice(1);
// 1: clear and polite. 0: understood, but blunt. -1: says something else by mistake.
const WAYS={
 easy:[x=>[[`The ${x}, please.`,'……，謝謝。',1],[`I am the ${x}.`,'我是……。',-1],[`${cap(x)}!`,'……！',0]],
  x=>[[`Can I have the ${x}, please?`,'可以給我……嗎？',1],[`You are the ${x}.`,'你是……。',-1],[`${cap(x)}. Quick.`,'……。快點。',0]]],
 stretch:[x=>[[`I was wondering if I could have the ${x}.`,'不知道能不能給我……？',1],[`I was wondering where I am the ${x}.`,'我在想我在哪裡是……。',-1],[`You’ll be giving me the ${x}.`,'你等等要給我……。',0]],
  x=>[[`Might I trouble you for the ${x}?`,'能麻煩你給我……嗎？',1],[`Are you in trouble with the ${x}?`,'你跟……有麻煩嗎？',-1],[`The ${x}, and don’t be long about it.`,'……，別拖太久。',0]],
  x=>[[`I think I’ll go for the ${x}, if that’s all right.`,'我想就選……好了，可以嗎？',1],[`I think I’ll go out with the ${x}.`,'我想跟……約會。',-1],[`I suppose the ${x} will have to do.`,'看來只好將就……了。',0]]]
};
export const waysAt=level=>WAYS[level]||ORDER.map(o=>o.ways);
export const HELLO={easy:['Hello! What would you like?','妳好！想要什麼？']};
// At the challenge level the person behind the counter asks one more thing, as they do in real life.
export const MORE=[
 {q:['Is that to eat in or take away?','要在這裡吃還是外帶？'],a:[['To take away, please.','外帶，謝謝。',1],['I’ll eat you in.','我會把你吃進去。',0],['Yes, it is.','對，它是。',0]],no:['Sorry, which one? In here, or to go?','抱歉，是哪一個？內用還是外帶？']},
 {q:['I’m afraid the card machine’s playing up. Are you all right with cash?','不好意思，刷卡機怪怪的，付現可以嗎？'],a:[['Not a problem. I’ve got some on me.','沒問題，我身上有。',1],['I don’t play up.','我不會怪怪的。',0],['Yes, I’m a cash.','是的，我是現金。',0]],no:['No, I mean the machine isn’t working. Do you have any cash?','我是說機器壞了，妳有現金嗎？']},
 {q:['We’re rather rushed off our feet today. Would you mind waiting five minutes?','今天忙得不可開交，介意等五分鐘嗎？'],a:[['Not at all. Take your time.','一點也不，慢慢來。',1],['Yes, I’d mind. Thank you!','會，我介意。謝謝！',0],['My feet are fine.','我的腳很好。',0]],no:['Oh! So you can’t wait? I’ll be as quick as I can.','喔！妳不能等嗎？我會盡快。']},
 {q:['Can I tempt you with anything else while you’re here?','既然來了，還要不要再來點別的？'],a:[['I’d better not, but thank you.','還是不要好了，謝謝。',1],['No, you’re not tempting.','不，你不吸引人。',0],['I am tempted yesterday.','我昨天被引誘。',0]],no:['Ha! I only meant, would you like something else?','哈！我只是問妳還要不要別的。']},
 {q:['Would you like a receipt, or shall I bin it?','需要收據嗎？還是我丟掉？'],a:[['I’ll take it, please. I’m keeping an eye on my spending.','請給我，我在注意花費。',1],['Please bin me.','請把我丟掉。',0],['A recipe would be lovely.','給我食譜就太好了。',0]],no:['Ah, the little paper that says what you paid. Here you go.','就是那張寫妳付了多少的小紙，給妳。']}
];
const EASY=[
 ['Tea, please.',['tea'],'茶，謝謝。'],['One coffee and one cake, please.',['coffee','cake'],'一杯咖啡和一塊蛋糕，謝謝。'],['Two teas, please.',['tea','tea'],'兩杯茶，謝謝。'],
 ['A sandwich, please. No drink.',['sandwich'],'一個三明治，不要飲料。'],['Can I have a hot chocolate, please?',['cocoa'],'可以給我一杯熱可可嗎？'],['I want a scone and a tea, please.',['scone','tea'],'我要一個司康和一杯茶。'],
 ['A croissant for me, please.',['croissant'],'我要一個可頌，謝謝。'],['A coffee and a muffin, please.',['coffee','muffin'],'一杯咖啡和一個馬芬，謝謝。']
];
const HARD=[
 ['I was going to have the cake, but on second thoughts, make it a scone. And whatever’s cold to drink.',['scone','icedlatte'],'本來想吃蛋糕，想想還是換司康好了。再來一杯冰的。'],
 ['My sister swears by your croissants, so one of those. I’ll pass on the coffee, but a tea wouldn’t go amiss.',['croissant','tea'],'我妹妹大力推薦你們的可頌，來一個。咖啡就不用了，不過來杯茶也不錯。'],
 ['Nothing sweet for me, thanks. Something with bread, and a flat white to wash it down.',['sandwich','coffee'],'我不要甜的。來個有麵包的，再配一杯馥列白。'],
 ['I’m off caffeine, doctor’s orders. What does that leave? A cocoa? Go on, then, and a muffin while I’m at it.',['cocoa','muffin'],'醫生要我戒咖啡因，那還剩什麼？可可？好吧，順便來個馬芬。'],
 ['If the scones are from this morning, I’ll have one. They are? Then make that two, and nothing else.',['scone','scone'],'司康如果是今天早上做的，我要一個。是喔？那就兩個，其他不用。'],
 ['He’ll have the tea, and I’ll have what he’s having, only make mine a coffee.',['tea','coffee'],'他要茶，我跟他一樣，只是我的換成咖啡。'],
 ['I’d normally say cake, but I’ve got a fitting tomorrow. Just an iced latte. Actually, hang the fitting. Cake as well.',['icedlatte','cake'],'平常我會點蛋糕，可是明天要試衣服。一杯冰拿鐵就好。算了，不管試衣服了，蛋糕也來一塊。'],
 ['We’ll share a sandwich between us, and could you do just the one hot chocolate? We’re not that thirsty.',['sandwich','cocoa'],'我們分一個三明治，熱可可一杯就好，沒那麼渴。']
];
export const shiftAt=level=>level==='easy'?EASY:level==='stretch'?HARD:ORDERS;
export const TRAYS=[...new Set([...EASY,...ORDERS,...HARD].flatMap(o=>o[1]))];
