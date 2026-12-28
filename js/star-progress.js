// Which of the nine stars have been found. A chapter opens once the one before it is finished.
import {studioLog} from './studios.js?v=20261215-audio1';
import {CHAPTERS} from './map-story.js?v=20261228-stars1';
export const chapterKey=id=>'star-map:'+id;
const count=(v,max=Infinity)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
export function chapterState(id,log=studioLog()){
 const v=log[chapterKey(id)]||{},c=CHAPTERS.find(x=>x.id===id);
 return {opened:!!v.opened,done:!!v.done,stars:count(v.stars,3),spots:c.spots.map((x,i)=>{const p=v.spots?.[i]||{};return {at:count(p.at,x.beats.length-1),slips:count(p.slips),done:!!p.done};})};
}
export const chapterOpen=(id,log=studioLog())=>{const n=CHAPTERS.findIndex(c=>c.id===id);return n===0||n>0&&chapterState(CHAPTERS[n-1].id,log).done;};
export const starsFound=(log=studioLog())=>CHAPTERS.filter(c=>chapterState(c.id,log).done).length;
