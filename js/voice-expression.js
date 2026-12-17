// Performance directions, not a claim of model-native emotion control.
export const EXPRESSION_STYLES=Object.freeze({
 casual:{label:'日常聊天',factor:1,pause:170},
 warm:{label:'溫柔安慰',factor:.91,pause:340},
 dry:{label:'英式冷幽默／反諷',factor:.96,pause:290},
 urgent:{label:'急切／堅定',factor:1.09,pause:120},
 hesitant:{label:'猶豫／情緒停頓',factor:.87,pause:480},
 quiet:{label:'輕聲／沉靜',factor:.90,pause:360}
});
export const EXPRESSION_SAMPLE="I know. I thought you might want to talk about it.";
export const EXPRESSION_CAST=['Chloe','Draco','Harry','Hermione','Luke','Percy','Lucian','Freddy','Eddie','Susie'];
export function expressionForCue(cue){
 const s=String(cue||'');
 if(/哽咽|猶豫|停頓|害怕|受傷|不安|懷念|忍著眼淚|悲傷|自責|逃避/.test(s))return 'hesitant';
 if(/反諷|幽默|輕嘲|挑眉|苦笑|忍笑|裝傻|回擊|浮誇/.test(s))return 'dry';
 if(/低聲|輕聲|小聲|沉靜|低沉/.test(s))return 'quiet';
 if(/溫柔|溫暖|安心|認可|放下防備/.test(s))return 'warm';
 if(/怒|急切|堅定|決心|逼問|慌張|直指核心|難以置信|不敢置信|驚訝/.test(s))return 'urgent';
 return 'casual';
}
