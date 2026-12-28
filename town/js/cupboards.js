// What is behind the doors at home: the fridge, the kitchen cupboards and the bookcase.
// Food that has been bought is counted; `free` food is always there.
export const FRIDGE=[['Milk, eggs and cheese','乳製品和蛋',['milk','eggs','butter','cheese'],[]],['Something sweet','甜點和水果',['apples','tomatoes'],['strawberries','cake']],['Vegetables','蔬菜',['carrots','leeks'],[]]];
export const PANTRY=[['Bread and baking','麵包和烘焙',['bread','flour','sugar','pasta'],[]],['Fruit and roots','水果和根莖',['bananas','potatoes','onions','garlic'],[]]];
export const TREATS=[['The biscuit tin','餅乾罐',['croissant','scone','muffin'],['cookies','toffees']],['Tea things','泡茶的東西',[],['tea','cocoa']]];
const NAMES={strawberries:['Strawberries','草莓'],cake:['A slice of cake','一塊蛋糕'],cookies:['Blue cookies','藍色餅乾'],toffees:['A bag of toffees','一袋太妃糖'],tea:['A cup of Earl Grey','一杯伯爵茶'],cocoa:['Hot chocolate','熱可可']};

/* Shelves with whatever is really there. `ready(k)`: can be eaten as it is. */
export function fillShelves(b,{el,snap,goods,larder,rows,take,cls}){
 b.classList.add('cabinet',cls);
 for(const [en,zh,bought,free] of rows){
  const h=el('h3','',en),shelf=el('div','shelf');h.append(el('span','zh',zh));
  for(const k of [...free,...bought]){
   const own=!free.includes(k),n=larder[k]||0;if(own&&!n)continue;
   const raw=own&&!goods[k][5],name=own?[goods[k][0][0].toUpperCase()+goods[k][0].slice(1),goods[k][1]]:NAMES[k],e=el('button');
   e.type='button';e.dataset.k=k;e.append(snap(k),el('b','',name[0]),el('span','zh',name[1]+(own?`　×${n}`:'')));
   if(raw){e.disabled=true;e.append(el('span','zh','做菜用'));}else e.onclick=()=>take(k,own);
   shelf.append(e);
  }
  if(!shelf.children.length)shelf.append(el('p','zhalways','這一層空了，到 Appleby’s 雜貨店補貨吧。'));
  b.append(h,shelf);
 }
}
/* The bookcase: every spine opens something real. rows: [English, 中文, [[title, 中文, open]]] */
export function fillBooks(b,{el,rows}){
 b.classList.add('cabinet','books');let n=0;
 for(const [en,zh,list] of rows){
  const h=el('h3','',en),shelf=el('div','shelf');h.append(el('span','zh',zh));
  for(const [title,sub,open] of list){const e=el('button');e.type='button';e.dataset.c=n++%6;e.append(el('b','',title),el('span','zh',sub));e.onclick=open;shelf.append(e);}
  b.append(h,shelf);
 }
}
