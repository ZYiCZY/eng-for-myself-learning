// Exports shelf books as EPUB and as a printed copy: cover, pictures, figures and every word must be inside.
// Usage: serve the repository on :8765, then `node scripts/book-export-smoke.mjs` (optional: ECU_ENGINE=webkit).
// JSZIP_FILE=<path to jszip's module build> lets it run without the CDN that the EPUB import uses.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {zip,unzip} from '../town/js/photos.js';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',root=new URL('../',import.meta.url);
const engine=target==='webkit'?webkit:chromium,{defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const dir='ecu-integration-diagnostics';await mkdir(dir,{recursive:true});
const D=new TextDecoder(),bytes=async blob=>new Uint8Array(await blob.arrayBuffer()),squash=v=>v.replace(/\s+/g,'');
// A small EPUB with a cover, a picture between two paragraphs and a page that holds only a picture.
const picture=async name=>new Uint8Array(await readFile(new URL(name,root)));
const html=body=>'<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body>'+body+'</body></html>';
const first='The lighthouse keeper counted the boats twice before he closed the ledger.',second='By morning one of them was missing, and nobody on the quay would say which.',third='The harbour master listened, nodded & wrote <nothing> down at all that day.';
const E=new TextEncoder(),fixture=await bytes(zip([['mimetype','application/epub+zip'],['META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container" version="1.0"><rootfiles><rootfile full-path="OPS/a.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
 ['OPS/a.opf','<package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>The Harbour Ledger</dc:title><dc:creator>Test Writer</dc:creator></metadata><manifest><item id="cv" href="img/cover.webp" media-type="image/webp" properties="cover-image"/><item id="p1" href="img/one.webp" media-type="image/webp"/><item id="p2" href="img/two.webp" media-type="image/webp"/><item id="c1" href="t/1.xhtml" media-type="application/xhtml+xml"/><item id="pl" href="t/plate.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="t/2.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/><itemref idref="pl"/><itemref idref="c2"/></spine></package>'],
 ['OPS/t/1.xhtml',html('<h1>Chapter 1</h1><p>'+first+'</p><p><img src="../img/one.webp" alt="A boat"/></p><p>'+second+'</p>')],['OPS/t/plate.xhtml',html('<img src="../img/two.webp" alt="A plate"/>')],['OPS/t/2.xhtml',html('<h1>Chapter 2</h1><p>'+third.replace('&','&amp;').replace('<','&lt;')+'</p>')]
].map(([n,t])=>[n,E.encode(t)]).concat([['OPS/img/cover.webp',await picture('books/novels/the-seventh-cup.webp')],['OPS/img/one.webp',await picture('assets/engravings/world.webp')],['OPS/img/two.webp',await picture('assets/engravings/space.webp')]])));
// Shop files put self-closing tags in every page (<script src="…"/>, page-break spans). Broken ones must say what is wrong.
const shopHead='<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title/><meta charset="utf-8"/><script type="text/javascript" src="../../js/reader.js"/><style type="text/css">.s { color: inherit; }</style></head><body>';
const shopBook=async(name,pages,{lock='',skip=false}={})=>({name,mimeType:'application/epub+zip',buffer:Buffer.from(await bytes(zip([['mimetype','application/epub+zip'],['META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container" version="1.0"><rootfiles><rootfile full-path="OEBPS/b.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
 ['OEBPS/b.opf','<package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+name.replace('.epub','')+'</dc:title></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'+pages.map((_,i)=>'<item id="c'+i+'" href="xhtml/'+i+'.xhtml" media-type="application/xhtml+xml"/>').join('')+'</manifest><spine>'+pages.map((_,i)=>'<itemref idref="c'+i+'"/>').join('')+'</spine></package>'],
 ['OEBPS/nav.xhtml',shopHead+'<nav epub:type="toc"><ol>'+pages.map((_,i)=>'<li><a href="xhtml/'+i+'.xhtml">Tide '+(i+1)+'</a></li>').join('')+'</ol></nav></body></html>'],
 ...(lock?[['META-INF/encryption.xml','<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:enc="http://www.w3.org/2001/04/xmlenc#"><enc:EncryptedData><enc:CipherData><enc:CipherReference URI="'+lock+'"/></enc:CipherData></enc:EncryptedData></encryption>']]:[]),
 ...(skip?[]:pages.map((body,i)=>['OEBPS/xhtml/'+i+'.xhtml',shopHead+body+'</body></html>']))].map(([n,t])=>[n,E.encode(t)]))))});
const shopPages=['<div><h1><span id="p1" epub:type="pagebreak" title="1"/><span class="s">Chapter 1</span></h1><p><a id="n1"/>'+first+'</p><p/><p>'+second+'</p></div>','<div><h1>Chapter 2</h1><p>'+second+'</p></div>'];
const browser=await engine.launch({headless:true}),context=await browser.newContext({...phone,acceptDownloads:true}),page=await context.newPage(),errors=[];
page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
if(process.env.JSZIP_FILE)await page.route('**/npm/jszip@*/**',async r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:'const module={exports:{}},exports=module.exports;'+await readFile(process.env.JSZIP_FILE,'utf8')+';export default module.exports;'}));
const shelf=async()=>{await page.evaluate(()=>{location.hash='#/home';});await page.evaluate(()=>{location.hash='#/novels';});const back=page.locator('[data-act="closeBook"]').first();await page.locator('.book-shelf-card,[data-act="closeBook"]').first().waitFor();if(await back.isVisible())await back.click();await page.locator('.book-shelf-card').first().waitFor();};
const epub=async title=>{
 const card=page.locator('.book-shelf-card').filter({has:page.locator('h3',{hasText:title})});
 await card.locator('.shelf-export summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Export menu fits');
 const [file]=await Promise.all([page.waitForEvent('download'),card.locator('[data-book-export="epub"]').click()]);assert.match(file.suggestedFilename(),/\.epub$/);
 await file.saveAs(dir+'/'+title.toLowerCase().replaceAll(' ','-')+'.epub');
 const raw=new Uint8Array(await readFile(await file.path()));assert.equal(D.decode(raw.subarray(30,58)),'mimetypeapplication/epub+zip');
 const files=await unzip(raw),text=n=>D.decode(files.get(n)),pages=[...files.keys()].filter(n=>/\.(xhtml|opf|xml)$/.test(n)).map(text);
 assert.deepEqual(await page.evaluate(list=>list.filter(t=>new DOMParser().parseFromString(t,'application/xml').querySelector('parsererror')).length,pages),0,'Every page is valid XML');
 assert(files.get('cover.jpg')?.length>4000,'Cover is inside');
 const plain=await page.evaluate(list=>list.map(t=>new DOMParser().parseFromString(t,'application/xml').querySelector('body').textContent),[...files.keys()].filter(n=>/^chapter-/.test(n)).map(text));
 // The printed copy holds the same pictures and words.
 await page.evaluate(()=>{window.print=()=>{const b=document.querySelector('#paperPrint .bx');window.printed={pictures:[...b.querySelectorAll('img')].filter(i=>i.naturalWidth).length,figures:b.querySelectorAll('svg').length,text:b.textContent};};window.printed=null;});
 await card.locator('[data-book-export="pdf"]').click();await page.waitForFunction(()=>window.printed);const printed=await page.evaluate(()=>window.printed);
 for(const t of plain)assert(squash(printed.text).includes(squash(t)),'Printed copy keeps the chapter');
 return {files,text,plain,printed};
};
try{
 // A tap that comes before a slow device has read its shelf still opens the book.
 const slow=await browser.newContext(phone),early=await slow.newPage();
 await early.addInitScript(()=>{const own=Object.getOwnPropertyDescriptor(IDBRequest.prototype,'onsuccess');Object.defineProperty(IDBRequest.prototype,'onsuccess',{configurable:true,get(){return own.get.call(this);},set(v){const r=this;own.set.call(r,v&&r instanceof IDBOpenDBRequest&&performance.now()<2500?e=>setTimeout(()=>v.call(r,e),2500):v);}});});
 await early.goto(base+'#/reading');const tap=early.locator('[data-open-novel="the-seventh-cup"]').first();await tap.waitFor({state:'attached'});await tap.evaluate(b=>b.click());
 await early.locator('#novelReaderText').waitFor({timeout:30000});await slow.close();
 await page.goto(base+'#/reading');await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('[data-open-novel="the-seventh-cup"]').first().waitFor({state:'attached'});await page.locator('[data-open-novel="the-seventh-cup"]').first().evaluate(b=>b.click());
 await page.locator('#novelReaderText').waitFor();await shelf();
 const story=JSON.parse(await readFile(new URL('books/novels/the-seventh-cup.json',root),'utf8')).books[0],novel=await epub('The Seventh Cup');
 story.chapters.forEach((c,i)=>assert(squash(novel.plain[i]).endsWith(squash(c.text))||squash(novel.plain[i])===squash(c.text),'Chapter '+(i+1)+' keeps every word'));
 assert.equal(novel.printed.pictures,1);
 // A textbook brings its figures and tables.
 await page.goto(base+'#/university/how-memory-works');await page.locator('[data-open-press]').click();await page.locator('[data-press-onshelf] [data-open-book]').click();await page.locator('#novelReaderText').waitFor();await shelf();
 const source=await readFile(new URL('books/press/how-memory-works.txt',root),'utf8'),drawn=source.match(/^@fig /gm).length,volume=await epub('How Memory Works');
 const all=[...volume.files.keys()].filter(n=>/^chapter-/.test(n)).map(volume.text).join('');
 assert.equal(all.split('<svg ').length-1,drawn);assert.equal(volume.printed.figures,drawn);assert.equal(all.split('<table>').length-1,source.match(/^@table /gm).length);
 // An imported EPUB keeps its own cover and pictures, in their places.
 await page.locator('#novelFileInput').setInputFiles({name:'ledger.epub',mimeType:'application/epub+zip',buffer:Buffer.from(fixture)});
 await page.locator('#novelReaderText').waitFor();await shelf();
 const own=await epub('The Harbour Ledger'),one=own.text('chapter-1.xhtml'),two=own.text('chapter-2.xhtml');
 assert(one.indexOf(first)<one.indexOf('picture-1.webp')&&one.indexOf('picture-1.webp')<one.indexOf(second),'Picture stays between its paragraphs');
 assert(two.indexOf('picture-2.webp')>0&&two.indexOf('picture-2.webp')<two.indexOf('The harbour master'),'Picture page goes in front of the next chapter');
 assert(own.plain[1].includes(third));assert.equal(own.printed.pictures,3);
 // Pictures survive a reload.
 await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);await shelf();assert.equal((await epub('The Harbour Ledger')).printed.pictures,3);
 // Self-closing tags do not swallow a page, also when the file lists an encrypted font.
 const read=await page.evaluate(async files=>{const {parseNovelFile}=await import('./js/novels.js?v=20261223-book1');const out={};for(const [name,data] of files){try{const b=await parseNovelFile(new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],name));out[name]=b.chapters.map(c=>[c.title,c.text]);}catch(e){out[name]=e.message;}}return out;},
  (await Promise.all([shopBook('Tides.epub',shopPages,{lock:'OEBPS/fonts/a.otf'}),shopBook('Locked.epub',shopPages,{lock:'OEBPS/xhtml/1.xhtml'}),shopBook('Partial.epub',shopPages,{skip:true}),shopBook('Comic.epub',['<img src="1.jpg" alt=""/>']),shopBook('Blank.epub',['<p/>']),shopBook('Empty.epub',[])])).map(f=>[f.name,f.buffer.toString('base64')]));
 assert.deepEqual(read['Tides.epub'],[['Tide 1',['Chapter 1',first,second].join('\n\n')],['Tide 2',['Chapter 2',second].join('\n\n')]]);
 for(const [name,why] of [['Locked',/DRM/],['Partial',/找不到/],['Comic',/圖片/],['Blank',/沒有加密/],['Empty',/沒有列出/]])assert.match(String(read[name+'.epub']),why,name+' says what is wrong');
 // Removing the book removes its pictures.
 page.once('dialog',d=>d.accept());const card=page.locator('.book-shelf-card').filter({has:page.locator('h3',{hasText:'The Harbour Ledger'})}),id=await card.locator('[data-delete-book]').getAttribute('data-delete-book');
 await card.locator('[data-delete-book]').click();await card.waitFor({state:'detached'});
 assert.equal(await page.evaluate(async id=>{const {loadPictures}=await import('./js/book-pictures.js?v=20261223-book1');return (await loadPictures(id)).size;},id),0);
 await page.screenshot({path:dir+'/book-export-'+target+'.png'});assert.deepEqual(errors,[]);
 console.log('Book export on '+target+': novel, textbook with '+drawn+' figures, imported EPUB with pictures, print copy and reload: PASS');
}catch(err){await page.screenshot({path:dir+'/book-export-failure-'+target+'.png',fullPage:true}).catch(()=>{});console.error(errors);throw err;}
finally{await browser.close();}
