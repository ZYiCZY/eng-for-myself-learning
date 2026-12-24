"""Daily reading material for ECU.

data/open-news.json      headlines + links only, grouped by topic (all rights stay with each publisher)
data/open-articles.json  full text, only from publishers whose licence allows automated reuse
A failed source keeps its previous items and is marked error=true. Nothing is invented.
"""
import html, json, pathlib, re, time, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urlencode, urljoin, urlsplit
BBC="https://feeds.bbci.co.uk/news/"; G="https://www.theguardian.com/"
FEEDS={  # name: (topic, feed)
 "BBC World":("國際時事",BBC+"world/rss.xml"),"The Guardian World":("國際時事",G+"world/rss"),"NPR News":("國際時事","https://feeds.npr.org/1001/rss.xml"),
 "BBC Culture & Arts":("文化藝術",BBC+"entertainment_and_arts/rss.xml"),"The Guardian Culture":("文化藝術",G+"culture/rss"),"The Guardian Books":("文化藝術",G+"books/rss"),"The Guardian Film":("文化藝術",G+"film/rss"),"The Guardian Music":("文化藝術",G+"music/rss"),
 "The Guardian Lifestyle":("生活・美食・旅遊",G+"lifeandstyle/rss"),"The Guardian Food":("生活・美食・旅遊",G+"food/rss"),"The Guardian Travel":("生活・美食・旅遊",G+"travel/rss"),"The Guardian Fashion":("生活・美食・旅遊",G+"fashion/rss"),"Atlas Obscura":("生活・美食・旅遊","https://www.atlasobscura.com/feeds/latest"),
 "BBC Health":("健康・心理",BBC+"health/rss.xml"),"The Guardian Wellness":("健康・心理",G+"lifeandstyle/health-and-wellbeing/rss"),"NPR Health":("健康・心理","https://feeds.npr.org/1128/rss.xml"),
 "Smithsonian Magazine":("歷史・人文","https://www.smithsonianmag.com/rss/latest_articles/"),"Aeon":("歷史・人文","https://aeon.co/feed.rss"),"The Conversation":("歷史・人文","https://theconversation.com/global/articles.atom"),
 "BBC Science":("自然・科學",BBC+"science_and_environment/rss.xml"),"The Guardian Science":("自然・科學",G+"science/rss"),"The Guardian Environment":("自然・科學",G+"environment/rss"),"Quanta Magazine":("自然・科學","https://www.quantamagazine.org/feed/"),"Knowable Magazine":("自然・科學","https://knowablemagazine.org/rss"),
 "The Guardian Education":("教育・社會",G+"education/rss"),"The Guardian Society":("教育・社會",G+"society/rss"),"ProPublica":("教育・社會","https://www.propublica.org/feeds/propublica/main"),
 "BBC Sport":("運動","https://feeds.bbci.co.uk/sport/rss.xml"),"The Guardian Sport":("運動",G+"sport/rss"),
 "BBC Business":("商業・科技",BBC+"business/rss.xml"),"The Guardian Business":("商業・科技",G+"business/rss"),"BBC Technology":("商業・科技",BBC+"technology/rss.xml"),
}
CCBY3="https://creativecommons.org/licenses/by/3.0/"; CCBY4="https://creativecommons.org/licenses/by/4.0/"
PD="Public domain (US government work)"; LOC="https://www.loc.gov/legal/"; WP="/wp-json/wp/v2/posts?per_page=20&_embed=author,wp:term"
BY="https://creativecommons.org/licenses/"
FULL={  # name: (topic, kind, address, licence label, licence link)
 "Global Voices":("世界各地・人權與文化","wp","https://globalvoices.org"+WP,"CC BY 3.0",CCBY3),
 "360info":("社會・環境・健康","wp","https://360info.org"+WP,"CC BY 4.0",CCBY4),
 "Mongabay":("自然・環境","wp","https://news.mongabay.com"+WP,"CC BY-ND 4.0",BY+"by-nd/4.0/"),
 "KFF Health News":("健康・醫療","rss","https://kffhealthnews.org/feed/","CC BY-NC-ND 4.0",BY+"by-nc-nd/4.0/"),
 "The Hechinger Report":("教育","rss","https://hechingerreport.org/feed/","CC BY-NC-ND 4.0",BY+"by-nc-nd/4.0/"),
 "Eurasianet":("中亞・高加索時事","page","https://eurasianet.org/rss","CC BY-ND 4.0",BY+"by-nd/4.0/"),
 "African Arguments":("非洲時事・文化","rss","https://africanarguments.org/feed/","CC BY-NC-SA 4.0",BY+"by-nc-sa/4.0/"),
 "The Public Domain Review":("藝術・文學・文化史","page","https://publicdomainreview.org/rss.xml","CC BY-SA 4.0",BY+"by-sa/4.0/"),
 "EFF":("科技・數位權利","rss","https://www.eff.org/rss/updates.xml","CC BY 4.0",CCBY4),  # https://www.eff.org/copyright
 "Wikipedia featured article":("每日一題・各種主題","wiki","https://en.wikipedia.org","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
 "Library of Congress":("歷史・文化","rss","https://blogs.loc.gov/loc/feed/",PD,LOC),
 "Library of Congress Folklife":("民俗・音樂","rss","https://blogs.loc.gov/folklife/feed/",PD,LOC),
 "Library of Congress Film & Sound":("電影・聲音","rss","https://blogs.loc.gov/now-see-hear/feed/",PD,LOC),
 "Library of Congress Newspapers & Comics":("報紙・漫畫史","rss","https://blogs.loc.gov/headlinesandheroes/feed/",PD,LOC),
 "US National Archives":("歷史・文化","rss","https://prologue.blogs.archives.gov/feed/",PD,"https://www.archives.gov/global-pages/privacy.html"),
 "NASA":("太空・地球科學","rss","https://www.nasa.gov/feed/",PD,"https://www.nasa.gov/nasa-brand-center/images-and-media/"),
}
# Newsrooms whose republishing rules (read 2026-12-22) ask for unedited text, the original links and, for some, a credit line.
#   https://news.mongabay.com/copyright/creative-commons/  https://kffhealthnews.org/syndication/  https://hechingerreport.org/use-our-stories/
#   https://eurasianet.org/about/republishing  https://africanarguments.org/about-african-arguments/  https://publicdomainreview.org/reusing-material
# credit: [text, link] pairs placed above the story; {title} and {url} are filled in.
# page: only a summary is in the feed, so new stories are read from the page: (class of the story, classes to leave out, text that must be on the page)
NEWSROOMS={
 "Mongabay":{"credit":[("This story was originally published by ",None),("Mongabay","{url}"),(".",None)]},
 "KFF Health News":{},
 "The Hechinger Report":{"credit":[("This story","{url}"),(" was produced by ",None),("The Hechinger Report","https://hechingerreport.org/"),(", a nonprofit, nonpartisan news outlet focused on education.",None)]},
 "Eurasianet":{"credit":[("This story was originally published by ",None),("Eurasianet","{url}"),(".",None)],"page":("content-embed","article-image","")},
 "African Arguments":{"credit":[("This article was originally published by ",None),("African Arguments","{url}"),(".",None)]},
 "The Public Domain Review":{"credit":[("{title} was originally published on ",None),("The Public Domain Review","{url}"),(" under a Creative Commons Attribution-ShareAlike 4.0. If you wish to reuse it please see: ",None),("https://publicdomainreview.org/reusing-material/","https://publicdomainreview.org/reusing-material/")],
  "page":("essay-body","essay__image|essay__multi-image|essay__left-bar|essay__right-bar|essay-footer|essay__footer__section|essay-license|essay-contributors|essay-cta|essay-outbound",r"text of this essay is published under a <a[^>]*licenses/by-sa/4\.0"),"only":"/essay/"},
}
NEWS_CAP=8; NEWS_MIN=400; PAGES_PER_RUN=8
NOT_A_STORY=re.compile(r"^(?:listen|watch|exclusive|podcast)\b",re.I)
# Gambling links have been injected into at least one publisher's pages; such links never reach the reader.
SPAM=re.compile(r"casino|kazino|казино|\bbet(?:ting)?\b|baji|pin-?up|poker|slots?\b|париматч|паріматч",re.I)
# Partner or agency pieces carry someone else's rights, so they are not copied.
THIRD_PARTY=re.compile(r"partnership agreement|content[- ]sharing|republished|originally (?:published|appeared)|is reproduced|Associated Press|Reuters contributed|©|all rights reserved|guest (?:post|blog)|(?:used|reprinted) (?:with|by) permission|Copyright \(c\)|partner post",re.I)
DULL=re.compile(r"EFFector|\bAPOD\b|awards? |contract|media (?:advisory|invited)|invites media|coverage",re.I)  # APOD text belongs to its authors
TAIL=re.compile(r"^(?:share|details|related terms|explore more|[–-]+ ?end ?[–-]+|subscribe.*|want to read more.*|keep exploring|discover more topics.*|about the author|like this:?|share this:?)$",re.I)
OWN_NOTICE=re.compile(r"originally published under creative commons by (?:360info|global voices)[^.]*\.?|first appeared on KFF Health News and is republished here under|Image ©",re.I)  # the publisher's own reuse line
APPEARED=re.compile(r"The post .+ appeared first on .+",re.I|re.S)  # added by the feed software, not part of the story
MARK=re.compile("\ue000(\\d+)\ue001")  # end of a link inside a paragraph, pointing into Text.links
A="{http://www.w3.org/2005/Atom}"
class Text(HTMLParser):
 BLOCK={"p","h2","h3","h4","li","blockquote"}; SKIP={"script","style","figure","figcaption","iframe","form","table","aside","button","svg","noscript"}
 def __init__(self,base=""): super().__init__(convert_charrefs=True); self.out=[]; self.cur=None; self.skip=0; self.base=base; self.links=[]; self.a=None
 def end(self):
  if self.cur is not None:
   s=re.sub(r"\s+"," ","".join(self.cur)).strip(); s=re.sub(" (\ue000\\d+\ue001)",r"\1 ",s).strip()
   if s: self.out.append(s)
  self.cur=None
 def handle_starttag(self,tag,attrs):
  if tag in self.SKIP: self.skip+=1
  elif tag in self.BLOCK and not self.skip: self.end(); self.cur=["• "] if tag=="li" else []
  elif tag=="br" and self.cur is not None: self.cur.append(" ")
  elif tag=="a" and self.cur is not None and not self.skip:
   href=(dict(attrs).get("href") or "").strip(); url=urljoin(self.base,href) if href and not href.startswith("#") else ""
   self.a=(url,len(self.cur)) if re.match(r"https?://[^/\s]+",url) and not SPAM.search(url) else None
 def handle_endtag(self,tag):
  if tag=="a" and self.a and self.cur is not None and "".join(self.cur[self.a[1]:]).strip():
   self.cur.append(f"\ue000{len(self.links)}\ue001"); self.links.append(self.a[0])
  if tag=="a": self.a=None
  if tag in self.SKIP: self.skip=max(0,self.skip-1)
  elif tag in self.BLOCK and not self.skip: self.end()
 def handle_data(self,data):
  if not self.skip and self.cur is not None: self.cur.append(data)
class Page(Text):
 """Text inside elements of class `want`, leaving out classes matching `drop`."""
 VOID={"area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"}; SKIP=Text.SKIP|{"sup"}  # footnote numbers
 def __init__(self,base,want,drop): super().__init__(base); self.want=want; self.drop=re.compile(drop); self.stack=[]; self.inside=0; self.name=""
 def handle_starttag(self,tag,attrs):
  if tag in self.VOID: super().handle_starttag(tag,attrs) if self.inside else None; return
  names=(dict(attrs).get("class") or "").split(); kind="in" if self.want in names else "out" if self.inside and any(self.drop.match(n) for n in names) else "name" if "contributor-name" in names else ""
  self.stack.append((tag,kind)); self.inside+=kind=="in"
  if kind=="out": self.end(); self.skip+=1
  if self.inside: super().handle_starttag(tag,attrs)
 def handle_endtag(self,tag):
  if not any(t==tag for t,_ in self.stack): return
  while self.stack:
   t,kind=self.stack.pop()
   if self.inside: super().handle_endtag(t)
   if kind=="out": self.skip=max(0,self.skip-1)
   if kind=="in": self.end(); self.inside-=1
   if t==tag: break
 def handle_data(self,data):
  if any(k=="name" for _,k in self.stack): self.name+=data
  if self.inside: super().handle_data(data)
def parse(p,s): p.feed(s or ""); p.close(); p.end(); return [x for x in p.out if bare(x) not in ("•","")],p.links
def plain(s,base=""): return parse(Text(base),s)
def bare(s): return MARK.sub("",s).strip()
def width(s): return len(s.encode("utf-16-le"))//2  # JavaScript counts UTF-16 units
def finish(paras,links):
 """Plain text plus [paragraph, end offset, address] for every link the story had."""
 text=[]; rows=[]
 for n,x in enumerate(paras):
  out=""; at=0
  for m in MARK.finditer(x): out+=x[at:m.start()]; at=m.end(); rows.append([n,width(out),links[int(m[1])]])
  text.append(out+x[at:])
 return text,rows
def credit(parts,e,links):
 out=""
 for t,u in parts:
  out+=t.replace("{title}",e["title"])
  if u: out+=f"\ue000{len(links)}\ue001"; links.append(u.replace("{url}",e["url"]))
 return out
def trim(paras):
 """Drop the publisher's menus before the story and its link lists after it."""
 while paras and (paras[0].startswith("• ") or re.fullmatch(r"\d+ min read",bare(paras[0]),re.I)): paras=paras[1:]
 for n,x in enumerate(paras):
  if TAIL.match(bare(x)): paras=paras[:n]; break
 return [x for x in paras if not re.search(r"\S+@\S+\.\w+",x) or len(x.split())>40]
def raw(url):
 req=urllib.request.Request(url,headers={"User-Agent":"ECU educational RSS reader/1.0"})
 with urllib.request.urlopen(req,timeout=30) as r: return r.read(12000000)
def wp(url):
 for x in json.loads(raw(url)):
  em=x.get("_embedded",{}); by=[t for g in em.get("wp:term",[]) for t in g if t.get("taxonomy")=="byline"] or em.get("author",[])  # some sites keep the reporter in a byline term
  who=", ".join(html.unescape(a["name"]) for a in by if a.get("name"))
  yield dict(title=x["title"]["rendered"],url=x["link"],date=x["date_gmt"]+"Z",author=who,body=x["content"]["rendered"])
def wiki(base):
 day=datetime.now(timezone.utc); t=json.loads(raw(f"{base}/api/rest_v1/feed/featured/{day:%Y/%m/%d}"))["tfa"]
 title=t["titles"]["normalized"]; q=urlencode(dict(action="query",prop="extracts",explaintext=1,format="json",formatversion=2,titles=title))
 body=json.loads(raw(f"{base}/w/api.php?{q}"))["query"]["pages"][0]["extract"]
 body=re.split(r"\n==+ (?:See also|Notes|References|Footnotes|Citations|Sources|Bibliography|Further reading|External links)[^=]*==+",body)[0]
 body=re.sub(r"\n=+ (.*?) =+\n",r"\n\1\n",body)
 yield dict(title=title,url=t["content_urls"]["desktop"]["page"],date=f"{day:%Y-%m-%d}T00:00:00Z",author="Wikipedia contributors",paras=[x.strip() for x in body.split("\n") if x.strip()])
def fetch(url):
 req=urllib.request.Request(url,headers={"User-Agent":"ECU educational RSS reader/1.0"})
 with urllib.request.urlopen(req,timeout=20) as r: return ET.fromstring(r.read(8000000))
def entries(root):
 for i in root.findall(".//item"):
  yield dict(title=i.findtext("title",""),url=i.findtext("link",""),date=i.findtext("pubDate",""),author=i.findtext("{http://purl.org/dc/elements/1.1/}creator",""),body=i.findtext("{http://purl.org/rss/1.0/modules/content/}encoded","") or i.findtext("description",""))
 for i in root.findall(A+"entry"):
  link=next((l.get("href","") for l in i.findall(A+"link") if l.get("rel","alternate")=="alternate"),"")
  yield dict(title=i.findtext(A+"title",""),url=link,date=i.findtext(A+"published","") or i.findtext(A+"updated",""),author="",body="")
def pages(url,room,known):
 """Stories whose feed holds only a summary. Pages already stored are not read again."""
 want,drop,proof=room["page"]; n=0
 for e in entries(fetch(url)):
  e=clean(e)
  if not e or e["url"] in known or room.get("only","") not in e["url"]: continue
  if n==PAGES_PER_RUN: break
  n+=1; time.sleep(1); body=raw(e["url"]).decode("utf-8","replace")
  if proof and not re.search(proof,body): print("  skip licence not shown",e["url"]); continue
  p=Page(e["url"],want,drop); e["paras"],e["links"]=parse(p,body); e["author"]=e["author"] or re.sub(r"\s+"," ",p.name).strip(); yield e
def clean(e):
 e["title"]=html.unescape(re.sub(r"\s+"," ",e["title"])).strip(); e["url"]=e["url"].strip().replace("http://","https://",1); u=urlsplit(e["url"])
 return e if e["title"] and u.scheme=="https" and u.hostname and not u.username else None
def load(path):
 try: return json.loads(path.read_text(encoding="utf-8")).get("sources",{})
 except (OSError,ValueError): return {}
def save(path,sources):
 path.parent.mkdir(exist_ok=True); path.write_text(json.dumps({"sources":sources},ensure_ascii=False,indent=1)+"\n",encoding="utf-8")
def main():
 now=datetime.now(timezone.utc).isoformat()
 path=pathlib.Path("data/open-news.json"); old=load(path); out={}
 for name,(topic,url) in FEEDS.items():
  try:
   items=[{k:e[k] for k in("title","url","date")} for e in map(clean,entries(fetch(url))) if e][:12]
   if not items: raise ValueError("empty feed")
   out[name]={"topic":topic,"items":items,"updated":now,"error":False}
  except Exception as err:
   print("HEADLINES FAILED",name,err); out[name]={**{"items":[],"updated":None},**old.get(name,{}),"topic":topic,"error":True}
  print(name,len(out[name]["items"]))
 save(path,out)
 path=pathlib.Path("data/open-articles.json"); old=load(path); out={}
 for name,(topic,kind,url,licence,licence_url) in FULL.items():
  room=NEWSROOMS.get(name); cap,least,dull=(NEWS_CAP,NEWS_MIN,NOT_A_STORY) if room is not None else (12,200,DULL)
  meta={"topic":topic,"licence":licence,"licenceUrl":licence_url}; kept=[i for i in old.get(name,{}).get("items",[]) if not dull.search(i["title"]) and not i["text"].startswith("• ")]
  try:
   items=[]; seen={i["url"] for i in kept}
   for e in map(clean,pages(url,room,seen) if kind=="page" else {"wp":wp,"wiki":wiki}.get(kind,lambda u:entries(fetch(u)))(url)):
    if not e or "__trashed" in e["url"] or kind!="wiki" and dull.search(e["title"]): continue
    if "paras" in e: paras,links=e["paras"],e.get("links",[])
    else: paras,links=plain(e["body"],e["url"])
    if room is None and kind!="wiki": paras=trim(paras)
    elif room is not None: paras=[x for x in paras if not APPEARED.fullmatch(bare(x))]  # otherwise word for word
    text="\n".join(map(bare,paras)); words=len(text.split())
    if words<least or words>(12000 if kind=="wiki" else 7000 if room is not None else 5000) or kind!="wiki" and not (room and room.get("page",("",))[-1]) and THIRD_PARTY.search(OWN_NOTICE.sub("",text)): print("  skip",name,words,e["title"][:50]); continue
    if room and room.get("credit"): paras=[credit(room["credit"],e,links)]+paras
    paras,rows=finish(paras,links); item={"title":e["title"],"url":e["url"],"date":e["date"],"author":e["author"].strip(),"words":words,"text":"\n\n".join(paras)}
    if rows: item["links"]=rows
    items.append(item)
   if not items and not (kind=="page" and kept): raise ValueError("no reusable full text in feed")
   seen={i["url"] for i in items}; items=(items+[i for i in kept if i["url"] not in seen])[:cap]
   out[name]={**meta,"items":items,"updated":now,"error":False}
  except Exception as err:
   print("FULL TEXT FAILED",name,err); out[name]={**meta,"items":kept,"updated":old.get(name,{}).get("updated"),"error":True}
  print(name,[(i["words"],i["title"][:50]) for i in out[name]["items"]])
 save(path,out)
if __name__=="__main__": main()
