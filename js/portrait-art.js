// Original editorial-style portrait art, not actor photographs. All artwork is self-contained SVG.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// [hair,skin,eyes,jacket,backdrop,hair shape,face width,chin,expression,accessory]
const STYLE={
Chloe:['#d7c3a0','#f3d8c2','#839f88','#263c30','#48584d','ribbon',26,7,'soft','ribbon'],
Draco:['#e0d0ac','#e9cdb7','#87979c','#24443b','#31483e','slick',25,10,'arch',''],
Harry:['#252826','#e2b797','#56816d','#344b3e','#3d5147','messy',27,7,'soft','glasses'],
Ron:['#b85c37','#f1c7a6','#7294a6','#81563c','#695b47','swept',28,9,'smile','freckles'],
Hermione:['#694834','#e7bf9f','#795c3d','#704038','#665749','curl',27,6,'intent',''],
Percy:['#27312f','#d5b096','#4e8b79','#294e61','#3d6266','messy',29,8,'smile',''],
Annabeth:['#bd9a60','#e9c4a4','#818b95','#48596a','#626c66','waves',26,8,'intent',''],
Luke:['#b99962','#dfb799','#7491a8','#766044','#62644e','swept',28,10,'soft','scar'],
Eddie:['#493a31','#d9b59c','#75838a','#263f35','#354a40','sidepart',28,12,'intent','tie'],
Freddy:['#917250','#e6bda2','#80959d','#765c48','#665c4d','waveshort',30,7,'smile','open'],
Susie:['#4b352d','#d9b096','#665c4c','#333c3a','#584a58','bob',25,9,'arch','earrings'],
Lucian:['#242934','#d8b9a4','#7d8a9b','#414355','#4a4b5e','sidepart',26,10,'intent',''],
Cassian:['#362d29','#dfb89b','#87918f','#3d5143','#545e4d','swept',28,12,'arch',''],
Theodore:['#47372d','#e0bda5','#829089','#344e42','#475c50','sidepart',25,9,'intent',''],
Clarisse:['#634330','#c99e80','#805f41','#783d35','#704d3e','waves',29,10,'intent',''],
Adrian:['#514233','#e6c2a6','#7a8f9d','#5b5363','#58596b','slick',27,7,'soft',''],
Jason:['#d2b77e','#e9c3a3','#638caa','#506577','#526b79','swept',28,11,'soft','glasses'],
Fred:['#b7532b','#edbd9b','#9a7956','#864334','#7b5b41','messy',28,8,'smile','freckles'],
George:['#af512e','#eac2a4','#8f7855','#6d5b38','#695b40','sidepart',29,8,'arch','freckles'],
Rowan:['#9c9a8c','#d4b29a','#808f82','#3f554a','#505d51','slick',28,12,'intent','beard'],
Vale:['#53463b','#d9b69c','#857663','#4b4e65','#56576d','sidepart',26,10,'intent','glasses'],
Moss:['#a36542','#d7b097','#719083','#63523d','#67594c','curl',27,7,'soft','earrings']
};
const HAIR={
 slick:'M31 61 Q25 27 48 19 Q78 7 97 28 Q109 40 100 62 L94 44 Q78 40 66 28 Q53 44 36 48Z',
 sidepart:'M30 62 Q22 33 44 22 Q62 9 85 19 Q108 24 104 61 L96 45 Q74 41 62 27 Q48 49 35 48Z',
 messy:'M28 61 Q20 39 34 27 L30 22 L44 24 Q57 10 75 17 L87 13 L83 23 Q106 21 108 49 L99 63 L91 44 L82 51 L75 35 L61 49 L54 33 L43 51 L34 43Z',
 swept:'M30 62 Q23 42 35 27 Q56 8 81 19 Q106 22 104 61 L95 45 Q77 35 66 25 Q54 44 36 49Z',
 waveshort:'M29 61 Q17 42 31 30 Q25 14 49 20 Q64 6 80 19 Q106 12 108 40 L102 63 L92 45 Q81 50 68 34 Q51 48 37 45Z',
 curl:'M28 68 Q15 48 27 32 Q24 16 46 18 Q61 5 79 15 Q101 10 110 30 Q124 49 103 70 L93 48 Q76 51 65 32 Q48 53 35 48Z',
 waves:'M27 67 Q18 40 37 22 Q62 7 84 19 Q109 24 109 63 L99 66 L91 43 Q75 44 63 28 Q50 48 33 50Z',
 ribbon:'M28 67 Q17 40 36 22 Q63 8 86 21 Q110 31 104 68 L96 64 L91 43 Q78 43 65 30 Q51 47 35 49Z',
 bob:'M26 68 Q15 43 34 24 Q57 8 82 18 Q106 23 109 53 L104 93 L94 89 L95 47 Q73 45 60 29 Q51 52 33 53 L32 90 L23 89Z'
};
export function portraitArt(name){
 const c=STYLE[name];if(!c)return '';const [hair,skin,eye,coat,bg,style,w,chin,expr,acc]=c;
 // Unique IDs per SVG keep gradients local even when one character appears multiple times.
 const uid='pa'+name.replace(/[^a-z]/gi,'')+Math.random().toString(36).slice(2,9),g=n=>uid+n;
 const long=['ribbon','waves','curl','bob'].includes(style);
 const brow=expr==='arch'?'M45 63 Q54 56 62 61 M77 61 Q88 56 95 63':expr==='intent'?'M45 62 L62 65 M77 65 L94 62':'M45 64 Q53 59 62 63 M77 63 Q86 59 94 64';
 const mouth=expr==='smile'?'M58 98 Q70 105 82 96':expr==='arch'?'M60 98 Q71 101 82 95':'M59 98 Q69 101 80 98';
 const left=70-w,right=70+w,face='M'+left+' 45 Q'+(left-3)+' 76 '+(left+5)+' 91 Q'+(left+10)+' 108 70 '+(111+chin)+' Q'+(right-10)+' 108 '+(right-5)+' 91 Q'+(right+3)+' 76 '+right+' 45 Q70 27 '+left+' 45Z';
 const hairPath=HAIR[style]||HAIR.swept;
 const curls=style==='curl'?Array.from({length:8},(_,i)=>'<path d="M'+(26+i%2*3)+' '+(42+i*10)+' q-10 8 0 15 q8 7 0 12 M'+(104-i%2*3)+' '+(42+i*10)+' q10 8 0 15 q-8 7 0 12" stroke="'+hair+'" stroke-width="6" fill="none" opacity=".9"/>').join(''):'';
 const strands=Array.from({length:9},(_,i)=>'<path d="M'+(32+i*8)+' '+(40-i%3*5)+' Q'+(39+i*7)+' '+(19+i%4*4)+' '+(49+i*5)+' '+(23+i%3*6)+'" fill="none" stroke="#f6e2bd" stroke-width=".8" opacity=".22"/>').join('');
 const detail=acc==='glasses'?'<g fill="none" stroke="#343c39" stroke-width="2.3"><ellipse cx="54" cy="75" rx="12" ry="10"/><ellipse cx="86" cy="75" rx="12" ry="10"/><path d="M66 74 Q70 70 74 74 M42 73 L36 70 M98 73 L104 70"/></g>':acc==='freckles'?'<g fill="#a46948" opacity=".65">'+Array.from({length:12},(_,i)=>'<circle cx="'+(43+(i%6)*3+(i>=6?33:0))+'" cy="'+(82+i%3*2)+'" r=".8"/>').join('')+'</g>':acc==='scar'?'<path d="M92 57 L86 83" stroke="#ad7765" stroke-width="1.6" fill="none"/>':acc==='earrings'?'<g fill="#d6b87c" stroke="#f4e5bd"><circle cx="39" cy="95" r="2"/><circle cx="101" cy="95" r="2"/><path d="M39 97 l-3 7 3 4 3-4Z M101 97 l-3 7 3 4 3-4Z"/></g>':acc==='beard'?'<path d="M43 91 Q47 113 70 119 Q93 113 97 91 Q84 103 70 103 Q56 103 43 91" fill="'+hair+'" opacity=".8"/>':'';
 return '<svg class="cast-portrait portrait-v2" data-character="'+e(name)+'" viewBox="0 0 140 172" role="img" aria-label="'+e(name)+' 原創插畫立繪"><defs><linearGradient id="'+g('bg')+'" x2="1" y2="1"><stop stop-color="'+bg+'"/><stop offset="1" stop-color="#192d28"/></linearGradient><radialGradient id="'+g('skin')+'" cx=".35" cy=".28" r=".85"><stop stop-color="#f6dfc6"/><stop offset=".55" stop-color="'+skin+'"/><stop offset="1" stop-color="#a6715e"/></radialGradient><linearGradient id="'+g('hair')+'" x2=".8" y2="1"><stop stop-color="'+hair+'"/><stop offset="1" stop-color="#3a302a"/></linearGradient><linearGradient id="'+g('coat')+'" x2="1" y2="1"><stop stop-color="'+coat+'"/><stop offset="1" stop-color="#1d2725"/></linearGradient></defs><rect width="140" height="172" rx="8" fill="url(#'+g('bg')+')"/><circle cx="70" cy="70" r="56" fill="#deca9a" opacity=".11"/><circle cx="70" cy="70" r="53" fill="none" stroke="#d9c28c" opacity=".23"/><path d="M11 172 Q14 136 49 123 L91 123 Q126 136 129 172Z" fill="url(#'+g('coat')+')"/>'+(long?'<path d="M25 57 Q16 24 48 15 Q91 4 110 33 Q118 55 112 96 L119 141 Q104 148 91 130 L48 131 Q31 149 17 136 L26 93Z" fill="url(#'+g('hair')+')"/>':'')+'<path d="M55 103 L54 126 Q70 140 86 126 L85 103" fill="'+skin+'"/><path d="M55 111 Q69 125 85 111 L86 126 Q70 135 54 126Z" fill="#956a55" opacity=".32"/><ellipse cx="'+(left-1)+'" cy="79" rx="5" ry="9" fill="'+skin+'"/><ellipse cx="'+(right+1)+'" cy="79" rx="5" ry="9" fill="'+skin+'"/><path d="'+face+'" fill="url(#'+g('skin')+')" stroke="#815e4d" stroke-width=".55"/><path d="'+hairPath+'" fill="url(#'+g('hair')+')"/>'+strands+curls+'<path d="'+brow+'" stroke="'+hair+'" stroke-width="2.1" stroke-linecap="round" fill="none"/><path d="M45 75 Q54 69 63 75 Q54 80 45 75 M77 75 Q86 69 95 75 Q86 80 77 75" fill="#f5e7d7" stroke="#493d36" stroke-width=".9"/><g fill="'+eye+'"><ellipse cx="54" cy="75" rx="4" ry="4.7"/><ellipse cx="86" cy="75" rx="4" ry="4.7"/></g><g fill="#283b34"><circle cx="54" cy="75" r="2.2"/><circle cx="86" cy="75" r="2.2"/></g><g fill="#fff8e7"><circle cx="53" cy="73" r="1.1"/><circle cx="85" cy="73" r="1.1"/></g><path d="M70 77 Q66 87 67 89 L73 89" fill="none" stroke="#ad7c68" stroke-width="1.2" stroke-linecap="round"/><path d="'+mouth+'" stroke="#98645f" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M65 103 Q70 105 75 103" fill="none" stroke="#e7ba9f" stroke-width=".8"/>'+detail+(name==='Harry'?'<path d="M74 42 l-4 6 5 0 -4 6" fill="none" stroke="#b37e69" stroke-width="1.2"/>':'')+(style==='ribbon'?'<path d="M93 34 L111 22 L111 45 L95 40 L82 45 L82 25Z" fill="#192322" stroke="#6b6557" stroke-width=".8"/>':'')+'<path d="M48 125 L70 142 L92 125 L87 151 L70 145 L53 151Z" fill="'+(acc==='open'?'#d3c3ae':'#eee1c7')+'"/><path d="M48 126 L32 143 L49 164 L58 150 M92 126 L108 143 L91 164 L82 150" stroke="#d9c7a1" stroke-opacity=".42" stroke-width="1.3" fill="none"/>'+(acc==='open'||name==='Percy'||name==='Luke'?'<path d="M57 132 L70 146 L83 132" fill="none" stroke="#a38665"/>':'<path d="M66 144 L74 144 L78 172 L62 172Z" fill="'+(name==='Chloe'?'#b39b57':'#897e63')+'"/>')+'<rect x="3" y="3" width="134" height="166" rx="6" fill="none" stroke="#dbc89d" stroke-opacity=".5"/></svg>';
}
