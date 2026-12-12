const tidy=v=>String(v??'').replace(/\s+/g,' ').trim();
const norm=v=>tidy(v).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
const known=[
["The Lightning Thief","Rick Riordan"],["The Sea of Monsters","Rick Riordan"],["The Titan's Curse","Rick Riordan"],["The Battle of the Labyrinth","Rick Riordan"],["The Last Olympian","Rick Riordan"],
["Harry Potter and the Philosopher's Stone","J. K. Rowling"],["Harry Potter and the Sorcerer's Stone","J. K. Rowling"],["Harry Potter and the Chamber of Secrets","J. K. Rowling"],["Harry Potter and the Prisoner of Azkaban","J. K. Rowling"],["Harry Potter and the Goblet of Fire","J. K. Rowling"],["Harry Potter and the Order of the Phoenix","J. K. Rowling"],["Harry Potter and the Half-Blood Prince","J. K. Rowling"],["Harry Potter and the Deathly Hallows","J. K. Rowling"],
["One of Us Is Lying","Karen M. McManus"],["One of Us Is Next","Karen M. McManus"],["One of Us Is Back","Karen M. McManus"],["The Inheritance Games","Jennifer Lynn Barnes"],["The Hawthorne Legacy","Jennifer Lynn Barnes"],["The Final Gambit","Jennifer Lynn Barnes"],["The Brothers Hawthorne","Jennifer Lynn Barnes"],["The Giver","Lois Lowry"],["The Hunger Games","Suzanne Collins"],["Catching Fire","Suzanne Collins"],["Mockingjay","Suzanne Collins"],["Better Than the Movies","Lynn Painter"],["Nothing Like the Movies","Lynn Painter"]];
const authors=[...new Set(known.map(x=>x[1]))];
function authorMatch(a,b){return norm(a).replace(/ /g,'')===norm(b).replace(/ /g,'');}
function stripAuthor(title,author){
 if(!author||!/^[a-z .'-]+$/i.test(author))return title;
 const a=author.replace(/\./g,'').split(/\s+/).filter(Boolean).map(s=>s+'\\.?').join('[\\s._-]*');const sep='[\\s_.,:;|/()\\[\\]–—-]';
 return tidy(title.replace(new RegExp('^'+a+sep+'+','i'),'').replace(new RegExp(sep+'+(?:by\\s+)?'+a+'\\s*$','i'),''));
}
function detectKnown(title,author){
 const n=norm(title),hits=known.filter(([t,a])=>(' '+n+' ').includes(' '+norm(t)+' ')&&(!author||authorMatch(author,a)));
 if(hits.length!==1||/\b(collection|box set|complete series|omnibus|books [0-9]+)\b/i.test(title))return null;
 const [t,a]=hits[0],extra=norm(stripAuthor(title,a)).replace(norm(t),'').trim();
 if(extra&&!/^(?:(?:percy jackson(?: and the olympians)?|harry potter|book|volume|vol|epub|pdf|txt|z library|zlibrary|oceanofpdf|www|com|\d+)\s*)+$/i.test(extra))return null;
 return {title:t,author:a};
}
export function bookIdentity(b={}){
 const original=tidy(b.sourceTitle||b.title||b.sourceFileName||'').replace(/\.(epub|pdf|txt)$/i,'');
 let author=tidy(b.sourceAuthor||b.author);
 if(/^(未知作者|TXT 匯入|unknown(?: author)?|PDF(?:\s*·.*)?)$/i.test(author))author='';
 if(!author){const matched=authors.find(a=>stripAuthor(original,a)!==original);if(matched)author=matched;}
 let title=stripAuthor(original,author);
 const canonical=detectKnown(title,author);
 if(canonical){title=canonical.title;author=canonical.author;}
 const userTitle=tidy(b.displayTitle),userAuthor=tidy(b.displayAuthor);
 if(userTitle&&userTitle!==original)title=stripAuthor(userTitle,userAuthor||author);
 if(userAuthor&&!/^(未知作者|unknown)$/i.test(userAuthor))author=userAuthor;
 return {title:title||original||'未命名書籍',author:author||'作者未提供',originalTitle:original,originalAuthor:tidy(b.sourceAuthor||b.author)};
}
