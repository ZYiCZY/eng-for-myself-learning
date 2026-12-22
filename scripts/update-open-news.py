"""Daily reading material for ECU.

data/open-news.json      headlines + links only, grouped by topic (all rights stay with each publisher)
data/open-articles.json  full text, only from publishers whose licence allows automated reuse
A failed source keeps its previous items and is marked error=true. Nothing is invented.
"""
import html, json, pathlib, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urlencode, urlsplit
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
PD="Public domain (US government work)"; LOC="https://www.loc.gov/legal/"; WP="/wp-json/wp/v2/posts?per_page=20&_embed=author"
FULL={  # name: (topic, kind, address, licence label, licence link)
 "Global Voices":("世界各地・人權與文化","wp","https://globalvoices.org"+WP,"CC BY 3.0",CCBY3),
 "360info":("社會・環境・健康","wp","https://360info.org"+WP,"CC BY 4.0",CCBY4),
 "Wikipedia featured article":("每日一題・各種主題","wiki","https://en.wikipedia.org","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
 "Library of Congress":("歷史・文化","rss","https://blogs.loc.gov/loc/feed/",PD,LOC),
 "Library of Congress Folklife":("民俗・音樂","rss","https://blogs.loc.gov/folklife/feed/",PD,LOC),
 "Library of Congress Film & Sound":("電影・聲音","rss","https://blogs.loc.gov/now-see-hear/feed/",PD,LOC),
 "Library of Congress Newspapers & Comics":("報紙・漫畫史","rss","https://blogs.loc.gov/headlinesandheroes/feed/",PD,LOC),
 "US National Archives":("歷史・文化","rss","https://prologue.blogs.archives.gov/feed/",PD,"https://www.archives.gov/global-pages/privacy.html"),
 "NASA":("太空・地球科學","rss","https://www.nasa.gov/feed/",PD,"https://www.nasa.gov/nasa-brand-center/images-and-media/"),
}
# Partner or agency pieces carry someone else's rights, so they are not copied.
THIRD_PARTY=re.compile(r"partnership agreement|content[- ]sharing|republished|originally (?:published|appeared)|is reproduced|Associated Press|Reuters contributed|©|all rights reserved|guest (?:post|blog)|used (?:with|by) permission",re.I)
DULL=re.compile(r"\bAPOD\b|awards? |contract|media (?:advisory|invited)|invites media|coverage",re.I)  # APOD text belongs to its authors
TAIL=re.compile(r"^(?:share|details|related terms|explore more|[–-]+ ?end ?[–-]+|subscribe.*|want to read more.*|keep exploring|discover more topics.*|about the author|like this:?|share this:?)$",re.I)
OWN_NOTICE=re.compile(r"originally published under creative commons by (?:360info|global voices)[^.]*\.?",re.I)  # the publisher's own reuse line
A="{http://www.w3.org/2005/Atom}"
class Text(HTMLParser):
 BLOCK={"p","h2","h3","h4","li","blockquote"}; SKIP={"script","style","figure","figcaption","iframe","form","table","aside","button","svg","noscript"}
 def __init__(self): super().__init__(convert_charrefs=True); self.out=[]; self.cur=None; self.skip=0
 def end(self):
  if self.cur is not None:
   s=re.sub(r"\s+"," ","".join(self.cur)).strip()
   if s: self.out.append(s)
  self.cur=None
 def handle_starttag(self,tag,attrs):
  if tag in self.SKIP: self.skip+=1
  elif tag in self.BLOCK and not self.skip: self.end(); self.cur=["• "] if tag=="li" else []
  elif tag=="br" and self.cur is not None: self.cur.append(" ")
 def handle_endtag(self,tag):
  if tag in self.SKIP: self.skip=max(0,self.skip-1)
  elif tag in self.BLOCK and not self.skip: self.end()
 def handle_data(self,data):
  if not self.skip and self.cur is not None: self.cur.append(data)
def plain(s):
 p=Text(); p.feed(s or ""); p.close(); p.end(); return [x for x in p.out if x!="•"]
def trim(paras):
 """Drop the publisher's menus before the story and its link lists after it."""
 while paras and (paras[0].startswith("• ") or re.fullmatch(r"\d+ min read",paras[0],re.I)): paras=paras[1:]
 for n,x in enumerate(paras):
  if TAIL.match(x): paras=paras[:n]; break
 return [x for x in paras if not re.search(r"\S+@\S+\.\w+",x) or len(x.split())>40]
def raw(url):
 req=urllib.request.Request(url,headers={"User-Agent":"ECU educational RSS reader/1.0"})
 with urllib.request.urlopen(req,timeout=30) as r: return r.read(12000000)
def wp(url):
 for x in json.loads(raw(url)):
  who=", ".join(a.get("name","") for a in x.get("_embedded",{}).get("author",[]) if a.get("name"))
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
  meta={"topic":topic,"licence":licence,"licenceUrl":licence_url}; kept=[i for i in old.get(name,{}).get("items",[]) if not DULL.search(i["title"]) and not i["text"].startswith("• ")]
  try:
   items=[]
   for e in map(clean,{"wp":wp,"wiki":wiki}.get(kind,lambda u:entries(fetch(u)))(url)):
    if not e or kind!="wiki" and DULL.search(e["title"]): continue
    paras=e.get("paras") or trim(plain(e["body"])); words=len(" ".join(paras).split())
    if words<200 or words>(12000 if kind=="wiki" else 5000) or kind!="wiki" and THIRD_PARTY.search(OWN_NOTICE.sub("","\n".join(paras))): print("  skip",name,words,e["title"][:50]); continue
    items.append({"title":e["title"],"url":e["url"],"date":e["date"],"author":e["author"].strip(),"words":words,"text":"\n\n".join(paras)})
   if not items: raise ValueError("no reusable full text in feed")
   seen={i["url"] for i in items}; items=(items+[i for i in kept if i["url"] not in seen])[:12]
   out[name]={**meta,"items":items,"updated":now,"error":False}
  except Exception as err:
   print("FULL TEXT FAILED",name,err); out[name]={**meta,"items":kept,"updated":old.get(name,{}).get("updated"),"error":True}
  print(name,[(i["words"],i["title"][:50]) for i in out[name]["items"]])
 save(path,out)
if __name__=="__main__": main()
