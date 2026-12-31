// Hearts in the private forum. Two kinds that are never mixed on the page: the ones this device's own identities gave, and a simulated total an outside AI wrote for a post.
export const spotKey=x=>JSON.stringify([x.packId,x.threadId,x.commentId||null]);
export const likeId=(profileId,x)=>JSON.stringify([profileId,x.packId,x.threadId,x.commentId||null]);
// What is known about every place at once; a place nobody touched has none.
export function tally(likes=[],simulated=[]){
 const by=new Map(),at=x=>{const k=spotKey(x);if(!by.has(k))by.set(k,{own:new Set(),simulated:0});return by.get(k);};
 for(const l of likes)at(l).own.add(l.profileId);for(const s of simulated)at(s).simulated=s.likeCount;
 return x=>by.get(spotKey(x))||{own:new Set(),simulated:0};
}
export const total=h=>h.own.size+h.simulated;
export const short=n=>n<1000?String(n):n<1e6?Math.floor(n/(n<1e5?100:1000))/(n<1e5?10:1)+'k':Math.floor(n/1e5)/10+'M';
// Answers that are really there, all levels down. A deleted one keeps its place but is not counted.
export function counter(list){
 const kids=new Map();for(const c of list){if(!kids.has(c.parentId))kids.set(c.parentId,[]);kids.get(c.parentId).push(c);}
 return id=>{let n=0;const stack=[...(kids.get(id)||[])];while(stack.length){const c=stack.pop();if(!c.deleted)n++;stack.push(...(kids.get(c.id)||[]));}return n;};
}
