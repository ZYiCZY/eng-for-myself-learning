import json, pathlib, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from urllib.parse import urlsplit
feeds={"BBC World":"https://feeds.bbci.co.uk/news/world/rss.xml","BBC Technology":"https://feeds.bbci.co.uk/news/technology/rss.xml","The Guardian World":"https://www.theguardian.com/world/rss","Quanta Magazine":"https://www.quantamagazine.org/feed/"}
feeds.update({"BBC Business":"https://feeds.bbci.co.uk/news/business/rss.xml","BBC Science":"https://feeds.bbci.co.uk/news/science_and_environment/rss.xml","The Guardian Science":"https://www.theguardian.com/science/rss","The Guardian Business":"https://www.theguardian.com/business/rss"})
p=pathlib.Path("data/open-news.json")
try: old=json.loads(p.read_text())
except (OSError,ValueError): old={}
sources=old.get("sources",{})
for name,url in feeds.items():
 try:
  req=urllib.request.Request(url,headers={"User-Agent":"ECU educational RSS reader/1.0"})
  with urllib.request.urlopen(req,timeout=20) as response: root=ET.fromstring(response.read(2000000))
  items=[]
  for item in root.findall(".//item")[:12]:
   link=item.findtext("link","").strip()
   title=item.findtext("title","").strip()
   if urlsplit(link).scheme=="https" and title: items.append({"title":title,"url":link,"date":item.findtext("pubDate","")})
  if not items: raise ValueError("empty feed")
  sources[name]={"items":items,"updated":datetime.now(timezone.utc).isoformat(),"error":False}
 except Exception as e:
  print(name, str(e))
  sources.setdefault(name,{"items":[],"updated":None})["error"]=True
p.parent.mkdir(exist_ok=True)
p.write_text(json.dumps({"sources":sources},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
