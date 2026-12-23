// The piano's notes, and three short tunes played by the browser itself. The tunes are off the shelves since 24 December 2026 (she did not like them); nothing plays them now.
let ac,bus,timer=null,stopAt=null;
const N=n=>440*2**((n-69)/12);
export const RECORDS=[
 {id:'harbour',title:'Harbour at Six',zh:'六點的港口',mood:['slow and dreamy','緩慢、夢幻'],bpm:66,wave:'triangle',chords:[[48,60,64,67,71],[45,60,64,67,69],[41,57,60,64,69],[43,55,59,62,65]],pat:[0,1,2,3,4,3,2,1],lead:[76,0,79,0,74,0,0,72,71,0,72,0,67,0,0,0]},
 {id:'kettle',title:'Copper Kettle Swing',zh:'銅壺搖擺',mood:['upbeat and jazzy','輕快、爵士'],bpm:132,wave:'square',chords:[[36,52,58,62,64],[41,51,57,60,65],[38,53,57,60,65],[43,53,59,62,65]],pat:[0,3,2,0,4,2,0,3],lead:[72,74,75,76,0,79,0,81,79,0,76,0,74,72,0,0]},
 {id:'rain',title:'Library Rain',zh:'圖書館的雨',mood:['calm and a little sad','平靜，帶點憂傷'],bpm:84,wave:'sine',chords:[[45,57,60,64,71],[41,57,60,64,67],[48,55,60,64,67],[40,55,59,64,67]],pat:[0,2,4,2,3,2,4,2],lead:[0,0,76,0,72,0,71,0,0,0,69,0,71,0,72,0]}
];
function ready(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();if(!bus){bus=ac.createGain();bus.gain.value=.5;const d=ac.createDelay();d.delayTime.value=.24;const f=ac.createGain();f.gain.value=.24;bus.connect(ac.destination);bus.connect(d);d.connect(f);f.connect(d);f.connect(ac.destination);}}
function note(n,at,len,v,wave){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=wave==='square'?1500:2600;o.type=wave;o.frequency.value=N(n);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.015);g.gain.exponentialRampToValueAtTime(.0008,at+len);o.connect(l);l.connect(g);g.connect(bus);o.start(at);o.stop(at+len+.05);}
export function stop(){clearInterval(timer);timer=null;stopAt&&stopAt();stopAt=null;if(bus){bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setTargetAtTime(0,ac.currentTime,.08);}}
export function play(id,onend){dispatchEvent(new Event('town:tune'));stop();ready();const r=RECORDS.find(x=>x.id===id),s=60/r.bpm/2;bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setTargetAtTime(.5,ac.currentTime+.15,.02);let i=0,next=ac.currentTime+.25;const total=16*8;stopAt=onend;
 timer=setInterval(()=>{while(next<ac.currentTime+.35&&i<total){const c=r.chords[Math.floor(i/8)%4],k=r.pat[i%8];note(c[k],next,k?s*3:s*6,k?.1:.2,r.wave==='square'?'triangle':r.wave);const l=r.lead[(i+(i>=64?8:0))%16];if(l&&i>=16)note(l,next,s*3.4,r.wave==='square'?.05:.12,r.wave);next+=s;i++;}if(i>=total&&ac.currentTime>next+1)stop();},90);}
export const playing=()=>!!timer;
export function key(n){ready();bus.gain.setTargetAtTime(.5,ac.currentTime,.01);note(n,ac.currentTime+.01,1.4,.24,'triangle');}
