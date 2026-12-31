#!/usr/bin/env python3
"""Collect permitted publisher RSS headlines and summaries for ChemIsFree.

No article-page crawling, publisher-image downloading, or full-text republication.
"""
from __future__ import annotations
import hashlib, html, json, re, sys, time
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
REGISTRY, OUTPUT = ROOT / "data/news-sources.json", ROOT / "data/news.json"
USER_AGENT, TIMEOUT, MAX_FEED_ITEMS, RETENTION_DAYS = "ChemIsFree-NewsCollector/1.0 (+https://github.com/ChemIsFree/website)", 35, 250, 35
CATEGORY_TERMS = {
 "drug-discovery": ("drug discovery","medicinal chemistry","pharmaceutical","therapeutic","drug candidate","clinical trial","biotech","antibiotic","enzyme inhibitor","protein target","molecular"),
 "materials": ("materials science","material chemistry","polymer","nanomaterial","battery","catalyst","catalysis","semiconductor","crystal","surface chemistry","metal-organic","framework material"),
 "synthesis": ("synthesis","synthetic chemistry","organic chemistry","chemical reaction","reaction mechanism","catalysis","chemical bond","molecule","molecular structure"),
 "industry": ("chemical industry","chemical company","pharmaceutical industry","manufacturing","chemical production","process chemistry","regulatory approval","chemical plant"),
 "policy": ("chemical safety","chemical regulation","environmental chemistry","pollution","forever chemicals","pfas","chemical policy","sustainability","toxic chemical"),
 "research": ("chemistry","chemical","chemist","molecule","molecular","biochemistry","analytical chemistry","physical chemistry","organic chemistry","inorganic chemistry","computational chemistry","spectroscopy","nmr","mass spectrometry","protein structure","chemical biology")
}
class VisibleText(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=True); self.parts=[]
 def handle_data(self,data):
  if data.strip(): self.parts.append(data.strip())
def visible_text(value):
 parser=VisibleText()
 try: parser.feed(value); return re.sub(r"\s+"," "," ".join(parser.parts)).strip()
 except Exception: return re.sub(r"\s+"," ",re.sub(r"<[^>]*>"," ",html.unescape(value))).strip()
def utc_now(): return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00","Z")
def local_name(tag): return tag.rsplit("}",1)[-1].lower()
def child_text(node,*names):
 wanted={n.lower() for n in names}
 for child in list(node):
  if local_name(child.tag) in wanted: return "".join(child.itertext()).strip()
 return ""
def parse_date(value):
 if not value:return None
 try: dt=datetime.fromisoformat(value.replace("Z","+00:00"))
 except ValueError:
  try: dt=parsedate_to_datetime(value)
  except (TypeError,ValueError,OverflowError): return None
 if dt.tzinfo is None:dt=dt.replace(tzinfo=timezone.utc)
 return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00","Z")
def parse_feed(payload):
 root=ET.fromstring(payload); entries=[n for n in root.iter() if local_name(n.tag) in {"item","entry"}]; out=[]
 for entry in entries[:MAX_FEED_ITEMS]:
  title=visible_text(child_text(entry,"title")); summary=visible_text(child_text(entry,"description","summary","encoded")); url=""
  for child in list(entry):
   name=local_name(child.tag)
   if name=="link":
    href=child.attrib.get("href","").strip(); rel=child.attrib.get("rel","alternate"); candidate=href or (child.text or "").strip()
    if candidate and rel in {"alternate",""}:url=candidate;break
   if name=="guid" and not url:
    candidate=(child.text or "").strip()
    if candidate.startswith(("http://","https://")):url=candidate
  published=child_text(entry,"pubDate","published","updated","date")
  if title and url.startswith(("https://","http://")):out.append({"title":title,"summary":summary,"url":url,"published_at":parse_date(published)})
 return out
def fetch_feed(url):
 req=Request(url,headers={"User-Agent":USER_AGENT,"Accept":"application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8"})
 error=None
 for attempt in range(3):
  try:
   with urlopen(req,timeout=TIMEOUT) as response:return parse_feed(response.read())
  except Exception as exc:
   error=exc
   if attempt<2:time.sleep(2**attempt)
 raise RuntimeError(f"Unable to retrieve RSS feed: {error}")
def classify(title,summary,default_categories=None):
 text=(title+" "+summary).lower(); scores={k:sum(1 for term in terms if term in text) for k,terms in CATEGORY_TERMS.items()}
 scores={k:v for k,v in scores.items() if v}
 if not scores:
  return list(default_categories or [])[:4]
 ordered=sorted(scores,key=lambda k:(-scores[k],k))
 if "research" not in ordered:ordered.append("research")
 return ordered[:4]
def canonical_url(url):return url.strip().rstrip("/").split("#",1)[0]
def item_id(url):return hashlib.sha256(canonical_url(url).encode()).hexdigest()[:20]
def collect():
 registry=json.loads(REGISTRY.read_text(encoding="utf-8"))
 previous=json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {"items":[],"sources_checked":[]}
 old_items={x.get("id"):x for x in previous.get("items",[]) if x.get("id")}
 old_sources={x.get("id"):x for x in previous.get("sources_checked",[])}
 enabled_ids={s.get("id") for s in registry.get("sources",[]) if s.get("enabled")}
 checked=utc_now(); statuses=[]; current={}; successes=0
 for source in registry.get("sources",[]):
  if not source.get("enabled"):continue
  status={"id":source["id"],"name":source["name"],"source_url":source.get("source_url",""),"checked_at":checked,"status":"error","item_count":0,"error":None,"last_success_at":old_sources.get(source["id"],{}).get("last_success_at")}
  try:
   raw_items=fetch_feed(source["feed_url"]);successes+=1;status["status"]="success";status["item_count"]=len(raw_items);status["last_success_at"]=checked;accepted=0
   for raw in raw_items:
    categories=classify(raw["title"],raw["summary"],source.get("default_categories"))
    if not categories:continue
    identifier=item_id(raw["url"]);old=old_items.get(identifier,{})
    current[identifier]={"id":identifier,"title":raw["title"],"summary":raw["summary"],"url":raw["url"],"source_id":source["id"],"source_name":source["name"],"source_url":source.get("source_url",""),"published_at":raw["published_at"] or old.get("published_at"),"categories":categories,"first_seen_at":old.get("first_seen_at") or checked,"last_seen_at":checked}
    accepted+=1
   status["accepted_count"]=accepted
  except Exception as exc:
   status["error"]=str(exc)[:400]
   for identifier,old in old_items.items():
    if old.get("source_id")==source["id"]:current[identifier]=old
  statuses.append(status)
 if not successes:raise RuntimeError("No enabled RSS source was retrieved successfully; existing news data was left unchanged.")
 cutoff=datetime.now(timezone.utc)-timedelta(days=RETENTION_DAYS)
 for identifier,old in old_items.items():
  if identifier in current:continue
  try:published=datetime.fromisoformat((old.get("published_at") or old.get("first_seen_at")).replace("Z","+00:00"))
  except (AttributeError,ValueError):published=cutoff
  if old.get("source_id") in enabled_ids and published>=cutoff:current[identifier]=old
 # Collapse syndicated copies with identical normalised headlines, retaining the first source's original URL.
 dedup={}
 for item in current.values():
  key=re.sub(r"[^a-z0-9]+"," ",item["title"].lower()).strip()
  if key not in dedup:dedup[key]={**item,"additional_sources":[]}
  else:
   name=item.get("source_name")
   if name and name!=dedup[key]["source_name"] and name not in dedup[key]["additional_sources"]:dedup[key]["additional_sources"].append(name)
 items=list(dedup.values());items.sort(key=lambda x:x.get("published_at") or x.get("first_seen_at") or "",reverse=True)
 result={"schema_version":1,"generated_at":checked,"items":items,"sources_checked":statuses,"notice":"Publisher-provided RSS headlines and summaries. Open the original story for the full article."}
 temporary=OUTPUT.with_suffix(".json.tmp");temporary.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8");temporary.replace(OUTPUT);return result
if __name__=="__main__":
 try:
  result=collect();good=sum(x["status"]=="success" for x in result["sources_checked"])
  print(f"Published {len(result['items'])} chemistry stories; {good} feed(s) succeeded.")
  for source in result["sources_checked"]:print(f"- {source['name']}: {source['status']} ({source.get('accepted_count',0)} relevant stories)")
 except Exception as exc:
  print(f"Chemistry News collection failed: {exc}",file=sys.stderr);raise
