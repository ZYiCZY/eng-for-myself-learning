// The film shelf: every film is whole, credited and dated; every subtitle file reads in order and fits its film; and what she has watched survives two devices.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync,readdirSync} from 'node:fs';
import {FILMS,KINDS,filmSources,filmPage,subtitleUrl,parseCues,cueAt,lineBefore} from '../js/film-library.js';
import {tidyFilms,mergeFilms,markPiece,pieces,share,readFilms,changeFilm} from '../js/film-log.js';
const dir=new URL('../films/subs/',import.meta.url),used=new Set();
assert.equal(new Set(FILMS.map(f=>f.id)).size,FILMS.length);
for(const f of FILMS){assert(/^[a-z0-9-]+$/.test(f.id)&&f.title&&f.zh&&f.by&&f.cast&&f.speech&&KINDS[f.kind]&&f.about.length===2&&f.rights.length===2,f.id);assert(f.seconds>600,f.id+' is a whole film');
 const h=createHash('md5').update(f.file).digest('hex');assert.equal(f.dir,h[0]+'/'+h.slice(0,2),f.id+' is in the right folder');assert(filmSources(f).length>=2&&filmSources(f).every(s=>s.src.startsWith('https://upload.wikimedia.org/')));assert(filmPage(f).startsWith('https://commons.wikimedia.org/wiki/File:'));
 for(const [lang,s] of Object.entries(f.subs)){assert(subtitleUrl(f,lang));if(typeof s!=='string')continue;used.add(s);const l=parseCues(readFileSync(new URL(s,dir),'utf8'));assert(l.length>5,s);assert(l.at(-1).a<f.seconds,s+' ends with the film');assert(l.every((c,i)=>!i||c.a>=l[i-1].a),s);assert(!l.some(c=>/�|Ã|â€/.test(c.text)),s+' is spelled right');assert.equal(cueAt(l,l[3].a+.01)>=3,true);assert(lineBefore(l,l[3].a+.1)>=3);}}
for(const f of readdirSync(dir))assert(used.has(f),f+' belongs to a film');
let s='';for(const i of [0,1,5,130])s=markPiece(s,i);assert.equal(pieces(s),4);assert.equal(pieces(markPiece(s,5)),4);assert(share('ffff',160)===1&&share('',160)===0);
assert.deepEqual(tidyFilms('x').films,{});assert.deepEqual(tidyFilms({films:{'__proto__ ':{at:3}}}).films,{});
const a={films:{sintel:{at:100,seen:'3',stars:0,note:'',d:5}},stubs:[{id:'a',film:'sintel',d:1}]},b={films:{sintel:{at:300,seen:'c',stars:4,note:'good',d:9},charade:{at:7,seen:'1',d:1}},stubs:[{id:'a',film:'sintel',d:1},{id:'b',film:'charade',d:2}]};
const m=mergeFilms(a,b);assert.equal(m.films.sintel.at,300);assert.equal(pieces(m.films.sintel.seen),4);assert.equal(m.films.sintel.stars,4);assert.equal(m.stubs.length,2);assert(m.films.charade);
const box=new Map(),store={getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v)};assert(changeFilm('charade',e=>{e.at=12;},store));assert.equal(readFilms(store).films.charade.at,12);
console.log('films: '+FILMS.length+' whole films, '+used.size+' subtitle files');
