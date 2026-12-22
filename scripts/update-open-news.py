"""Daily reading material for ECU.

data/open-news.json      headlines + links only, grouped by topic (all rights stay with each publisher)
data/open-articles.json  full text, only from publishers whose licence allows automated reuse
A failed source keeps its previous items and is marked error=true. Nothing is invented.
"""
import html, json, pathlib, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urlsplit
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
FULL={  # name: (topic, feed, licence label, licence link)
 "Global Voices":("世界各地・人權與文化","https://globalvoices.org/feed/","CC BY 3.0",CCBY3),
 "360info":("社會・環境・健康","https://360info.org/feed/","CC BY 4.0",CCBY4),
 "NASA":("太空・地球科學","https://www.nasa.gov/feed/","NASA · public domain text","https://www.nasa.gov/nasa-brand-center/images-and-media/"),
 "NASA Earth Observatory":("太空・地球科學","https://earthobservatory.nasa.gov/feeds/earth-observatory.rss","NASA · public domain text","https://www.nasa.gov/nasa-brand-center/images-and-media/"),
 "NIH News in Health":("健康・心理","https://newsinhealth.nih.gov/rss.xml","NIH · public domain text","https://newsinhealth.nih.gov/about-us"),
}
# Partner or agency pieces carry someone else's rights, so they are not copied.
THIRD_PARTY=re.compile(r"partnership agreement|content[- ]sharing|republished|originally (?:published|appeared)|is reproduced|Associated Press|Reuters contributed|©|all rights reserved",re.I)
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
 for name,(topic,url,licence,licence_url) in FULL.items():
  meta={"topic":topic,"licence":licence,"licenceUrl":licence_url}; kept=old.get(name,{}).get("items",[])
  try:
   items=[]
   for e in map(clean,entries(fetch(url))):
    if not e: continue
    paras=plain(e["body"]); words=len(" ".join(paras).split())
    if words<200 or words>4000 or THIRD_PARTY.search(" ".join(paras)): continue
    items.append({"title":e["title"],"url":e["url"],"date":e["date"],"author":e["author"].strip(),"words":words,"text":"\n\n".join(paras)})
   if not items: raise ValueError("no reusable full text in feed")
   seen={i["url"] for i in items}; items=(items+[i for i in kept if i["url"] not in seen])[:12]
   out[name]={**meta,"items":items,"updated":now,"error":False}
  except Exception as err:
   print("FULL TEXT FAILED",name,err); out[name]={**meta,"items":kept,"updated":old.get(name,{}).get("updated"),"error":True}
  print(name,[(i["words"],i["title"][:50]) for i in out[name]["items"]])
 save(path,out)
if __name__=="__main__": main()
