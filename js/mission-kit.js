// The building blocks a Story Quest is written with. A mission is a list of beats, played from top to bottom;
// `when` skips a beat, `fx` changes the meters, `set` raises a flag the ending looks at.
export const S=(who,en,zh,when)=>({who,en,zh,when});
export const N=(en,zh,when)=>({note:true,en,zh,when});
// What to say next. o(line, 2 good / 1 passable / 0 trouble, [who answers, en, zh], why, {fx, set})
export const say=(ask,options,when)=>({kind:'say',ask,options,when});
export const o=(en,good,re,why,more={})=>({en,good,re,why,...more});
// Heard, never shown until answered.
export const hear=(who,text,ask,options,answer,why,when)=>({kind:'hear',who,text,ask,options,answer,why,when});
// Tap the line that matters. docs: [[title, [lines]]], answer: [doc, line]
export const read=(ask,docs,answer,why,more={})=>({kind:'read',ask,docs,answer,why,...more});
// Several small decisions that only make sense together. rows: [label, options, answer]
export const plan=(ask,rows,why,more={})=>({kind:'plan',ask,rows,why,...more});
// What happened first? Written in the right order, shown shuffled.
export const line=(ask,events,why,when)=>({kind:'line',ask,events,why,when});
// Look around the picture. spots: [x, y, label, [who, en, zh], clue id]
export const look=(ask,spots,when)=>({kind:'look',ask,spots,when});
// Only some of the questions fit. list: [question, [who, en, zh], clue id]
export const ask=(who,ask,limit,list,when)=>({kind:'ask',who,ask,limit,list,when});
// Someone says a thing the notebook can disprove. clues: ids that do it.
export const press=(who,en,zh,clues,re,why,more={})=>({kind:'press',who,en,zh,clues,re,why,...more});
// The site's own small questions.
export const order=(skill,parts,mix,zh,why,when)=>({kind:'q',when,q:{kind:'order',skill,parts:parts.split('|'),mix,zh,why}});
export const wrong=(skill,parts,answer,fix,why,when)=>({kind:'q',when,q:{kind:'error',skill,parts:parts.split('|'),answer,fix,why}});
export const spell=(word,zh,en,example,when)=>({kind:'q',when,q:{kind:'type',skill:'vocab',word,zh,en,example,why:word+'：'+zh}});
export const fill=(skill,stem,options,answer,why,when)=>({kind:'q',when,q:{kind:'fill',skill,stem,options,answer,why}});
