// Coordinated storybook miniatures, editable vector prototypes, not the portrait artwork.
const cast={
 Chloe:['#dbc791','#a5a078','#f2dec7','#526b60','#d6b27e',.84,'long','bow'],
 Draco:['#d9c999','#a8aca0','#f0dfcd','#52675b','#c3ae83',1.02,'side',''],
 Harry:['#413c38','#66806c','#e4c6aa','#667369','#a47d56',.98,'messy','glasses'],
 Ron:['#b97143','#7f8e91','#f2d8bd','#a8805e','#63796b',1.07,'messy',''],
 Hermione:['#8a6546','#9a714c','#e6c4a4','#987a62','#e0c39b',.92,'curl',''],
 Theodore:['#574538','#776b61','#d9b99c','#485f59','#b0a588',1.04,'side',''],
 Cassian:['#574538','#776b61','#d9b99c','#485f59','#9b7666',1.04,'side',''],
 Adrian:['#614e45','#85796a','#e3c9b3','#716475','#b7ad92',1.00,'side',''],
 Fred:['#aa603d','#879695','#efd0b2','#ad7757','#778573',1.09,'messy',''],
 George:['#aa603d','#879695','#efd0b2','#ad7757','#647d81',1.09,'messy',''],
 Pansy:['#493c3b','#6b705f','#e6cfb8','#826c78','#beaa89',.95,'bob',''],
 Percy:['#413e38','#668a77','#e3c3a5','#65818a','#ddbd88',1.02,'messy',''],
 Annabeth:['#c7aa6f','#8e9690','#e7cbb0','#b29369','#668079',.96,'long',''],
 Luke:['#b69b6e','#7b8d93','#e4c3a7','#8e8065','#dbbe91',1.08,'side','scar'],
 Lucian:['#443e3f','#66626d','#e2c5ad','#615a75','#b29d80',1.03,'side',''],
 Clarisse:['#78503d','#79654f','#dab59a','#a06451','#a0a38a',1.00,'pony',''],
 Jason:['#c7b17e','#81949c','#e8cab0','#697c91','#cfb583',1.02,'side','glasses'],
 Eddie:['#4d423a','#776a5f','#e5c9ad','#526459','#b6a37e',1.01,'side',''],
 Freddy:['#80684e','#798b82','#e9ccb4','#a38b66','#92745c',1.00,'side',''],
 Susie:['#745344','#7d6e5e','#e6c5ad','#806f77','#c4af85',.95,'long',''],
 Riven:['#524d48','#738784','#dfc4ab','#647a77','#b0a48a',1.01,'side',''],
 Rowan:['#8c8170','#7a8b80','#dfc5a9','#657566','#bfa97f',1.02,'side','glasses'],
 Vale:['#656574','#7f8196','#dfc7b4','#636b83','#b6a184',1.01,'bob',''],
 Moss:['#8d755b','#7d806b','#ddc0a0','#857957','#bdab7e',1.00,'side','glasses']
};
export const miniatureNames=Object.keys(cast);
export function miniature(name,outfit='casual'){
 const data=cast[name];if(!data)return '';
 let [hair,eye,skin,coat,accent,scale,style,detail]=data;
 if(name==='Chloe'&&outfit==='school'){coat='#414b48';accent='#d2ad59';}
 if(name==='Chloe'&&outfit==='camp'){coat='#bd8450';accent='#e1bc87';}
 if(name==='Chloe'&&outfit==='evening'){coat='#c6b68f';accent='#ede0bf';}
 if(name==='Chloe'&&outfit==='coat'){coat='#aa9476';accent='#eee0c1';}
 const long=['long','curl','pony','bob'].includes(style);
 const back=long?'<path d="M13 28Q7 45 13 64L26 57 39 64Q46 42 38 28Z" fill="'+hair+'" stroke="#62594e" stroke-width=".8"/>':'';
 const front=style==='messy'?'<path d="M13 30Q7 19 15 12L17 7 24 10 30 5 34 10 42 9 41 17Q47 24 37 32L34 20 28 25 24 18 19 25 16 21Z"':style==='side'?'<path d="M13 30Q8 13 22 10Q40 5 42 22L38 31 35 20Q26 22 20 17L16 30Z"':'<path d="M13 32Q5 16 20 9Q37 5 42 19L39 34 35 18Q25 24 18 20L16 33Z"';
 const extra=detail==='bow'?'<path d="M34 18l9-5v12l-9-4-8 6v-12Z" fill="#4e4b44" stroke="#393e37" stroke-width=".8"/><circle cx="34" cy="20" r="2" fill="#8d806a"/>':detail==='glasses'?'<g fill="none" stroke="#655d52" stroke-width="1.3"><rect x="17" y="29" width="9" height="7" rx="3"/><rect x="28" y="29" width="9" height="7" rx="3"/><path d="M26 32h2"/></g>':detail==='scar'?'<path d="M21 25l2 5-2 3" stroke="#b58e75" stroke-width=".9" fill="none"/>':'';
 const skirt=['Chloe','Hermione','Pansy','Annabeth','Susie','Vale'].includes(name);
 return '<svg class="em-mini-art" viewBox="0 0 54 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="--mini-scale:'+scale+'"><ellipse cx="28" cy="106" rx="19" ry="4" fill="#344e3e" opacity=".22"/><g class="em-mini-body" transform="translate(27 105) scale('+scale+') translate(-27 -105)">'+back+'<g stroke="#5f5b4d" stroke-width=".9" stroke-linejoin="round"><path d="M20 75L19 98 15 101Q13 105 23 105L27 81 32 101 39 105Q44 105 40 100L36 75Z" fill="#6c7164"/><path d="M19 45Q12 47 10 59L9 73Q10 78 14 75L18 60 20 72 34 72 36 60 40 75Q44 78 45 73L43 58Q40 47 34 45Z" fill="'+coat+'"/><path d="M20 44L27 52 34 44 31 60H24Z" fill="#e6d8bc"/><path d="M27 52L25 63 29 66 31 63 29 52Z" fill="'+accent+'"/><path d="M19 68H35L'+(skirt?'39 83H15':'37 80H17')+'Z" fill="'+coat+'"/><path d="M19 69H35" stroke="'+accent+'" stroke-width="1.6"/><path d="M13 73q-5-2-5 2q2 5 6 1m27-3q5-2 5 2q-2 5-6 1" fill="'+skin+'"/></g><path d="M23 40v6h8v-6" fill="'+skin+'" stroke="#826f5f" stroke-width=".8"/><ellipse cx="27" cy="29" rx="13" ry="16" fill="'+skin+'" stroke="#796658" stroke-width=".85"/>'+front+' fill="'+hair+'" stroke="#695b4c" stroke-width=".9"/><path d="M17 18Q24 10 33 13" stroke="#f3ddad" opacity=".45" stroke-width="1.7" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="32" rx="1.7" ry="2.1" fill="'+eye+'"/><ellipse cx="32" cy="32" rx="1.7" ry="2.1" fill="'+eye+'"/><path d="M25 39q2 1.7 4 0" fill="none" stroke="#9c7764" stroke-width=".8" stroke-linecap="round"/>'+extra+'</g></svg>';
}
