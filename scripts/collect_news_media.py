#!/usr/bin/env python3
"""Collect reusable Wikimedia Commons images and curated YouTube channel uploads."""
from __future__ import annotations
import html, json, re, sys, time
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
NEWS = ROOT / "data/news.json"
IMAGES = ROOT / "data/news-media.json"
VIDEO_SOURCES = ROOT / "data/video-sources.json"
VIDEOS = ROOT / "data/news-videos.json"
USER_AGENT = "ChemIsFree-MediaCollector/1.0 (https://github.com/ChemIsFree/website)"
TIMEOUT = 25
IMAGE_LIMIT_PER_RUN = 18
IMAGE_SEARCH_VERSION = 3
SYNONYMS = {"catalyzed":"catalyst","catalytic":"catalyst","polymers":"polymer","molecules":"molecule","proteins":"protein","crystals":"crystal","batteries":"battery","nanomaterials":"nanomaterial","synthesized":"synthesis"}
VIDEO_RETENTION_DAYS = 180
STOP = {"the","and","for","are","was","has","had","not","can","its","about","after","against","among","around","behind","being","could","from","have","into","more","new","over","research","study","that","their","there","these","this","through","using","what","when","with","would","your","chemistry","chemical","revealing","hidden","electronic","redistribution","behind","waste","could","give","traditional","water","resistant","makeover","why","smell","like","christmas","means","from","into","based","using","newly"}

class TextOnly(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts=[]
    def handle_data(self,data):
        if data.strip(): self.parts.append(data.strip())

def plain(value):
    parser=TextOnly()
    try:
        parser.feed(str(value or ""))
        return re.sub(r"\s+"," "," ".join(parser.parts)).strip()
    except Exception:
        return re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]*>"," ",str(value or "")))).strip()

def request_json(url):
    req=Request(url,headers={"User-Agent":USER_AGENT,"Accept":"application/json"})
    with urlopen(req,timeout=TIMEOUT) as response:
        return json.loads(response.read().decode("utf-8"))

def request_xml(url):
    req=Request(url,headers={"User-Agent":USER_AGENT,"Accept":"application/atom+xml, application/xml;q=0.9"})
    with urlopen(req,timeout=TIMEOUT) as response:
        return ET.fromstring(response.read())

def tokens(value):
    return {x for x in re.findall(r"[a-z0-9]{3,}",str(value or "").lower()) if x not in STOP and not x.isdigit()}

def allowed_license(short_name):
    value=plain(short_name).lower()
    return value.startswith("cc by ") or value.startswith("cc by-sa ") or value.startswith("cc0") or "public domain" in value

def choose_commons_image(story, payload):
    query_tokens=tokens(story.get("title",""))
    query_tokens |= {SYNONYMS.get(term,term) for term in query_tokens}
    pages=payload.get("query",{}).get("pages",{})
    candidates=[]
    for page in pages.values():
        info=(page.get("imageinfo") or [{}])[0]
        meta=info.get("extmetadata",{})
        license_name=plain(meta.get("LicenseShortName",{}).get("value",""))
        if not allowed_license(license_name): continue
        mime=info.get("mime","")
        if mime not in {"image/jpeg","image/png","image/webp"}: continue
        if int(info.get("width",0))<420 or int(info.get("height",0))<280: continue
        description=plain(meta.get("ImageDescription",{}).get("value",""))
        artist=plain(meta.get("Artist",{}).get("value",""))
        if license_name.lower().startswith("cc by") and not artist: continue
        artist=artist or "Creator not credited"
        title=plain(page.get("title",""))
        combined=tokens(title+" "+description)
        overlap=query_tokens & combined
        score=len(overlap)/max(1,min(len(query_tokens),8))
        if len(overlap)<2 or score<0.20: continue
        thumb=info.get("thumburl") or info.get("url","")
        page_url=info.get("descriptionurl","")
        license_url=meta.get("LicenseUrl",{}).get("value","")
        if not (thumb.startswith("https://") and page_url.startswith("https://") and license_url.startswith("https://")): continue
        candidates.append((score,{
            "url":thumb,"source_page_url":page_url,"creator":artist[:240],
            "license":license_name[:80],"license_url":license_url,
            "alt":(description or title)[:400],"source":"Wikimedia Commons"
        }))
    candidates.sort(key=lambda x:x[0],reverse=True)
    return candidates[0][1] if candidates else None

def search_terms(title):
    words=[w.lower() for w in re.findall(r"[a-zA-Z0-9]+",str(title or "")) if len(w)>2 and w.lower() not in STOP]
    return words[:6]

def commons_lookup(story):
    words=search_terms(story.get("title",""))
    expanded=[SYNONYMS.get(word,word) for word in words]
    queries=[" ".join(words[:6])," ".join(expanded[:4])," ".join(expanded[:2])]
    seen=set()
    for query in queries:
        if len(query)<5 or query in seen: continue
        seen.add(query)
        params={"action":"query","format":"json","generator":"search","gsrsearch":query,"gsrnamespace":6,"gsrlimit":8,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":900}
        url="https://commons.wikimedia.org/w/api.php?"+urlencode(params)
        payload=request_json(url)
        count=len(payload.get("query",{}).get("pages",{}))
        print("Commons search returned "+str(count)+" file pages for "+query)
        image=choose_commons_image(story,payload)
        if image: return image
    return None

def collect_images():
    news=json.loads(NEWS.read_text(encoding="utf-8"))
    previous=json.loads(IMAGES.read_text(encoding="utf-8")) if IMAGES.exists() else {"images":{}}
    images=dict(previous.get("images",{}))
    attempted=set(previous.get("attempted",[])) if previous.get("search_version")==IMAGE_SEARCH_VERSION else set()
    missing=[x for x in news.get("items",[]) if x.get("id") not in images and x.get("id") not in attempted]
    for story in missing[:IMAGE_LIMIT_PER_RUN]:
        try:
            image=commons_lookup(story)
            attempted.add(story["id"])
            if image: images[story["id"]]=image
        except Exception as exc:
            print("Commons lookup skipped for "+story.get("id","unknown")+": "+str(exc)[:180],file=sys.stderr)
        time.sleep(0.35)
    active={x.get("id") for x in news.get("items",[])}
    images={k:v for k,v in images.items() if k in active}
    attempted={k for k in attempted if k in active}
    result={"schema_version":1,"generated_at":datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00","Z"),"images":images,"attempted":sorted(attempted),"search_version":IMAGE_SEARCH_VERSION,"notice":"Images are selected from Wikimedia Commons only when a compatible licence and attribution metadata are available. Each image links to its file page."}
    IMAGES.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Stored "+str(len(images))+" licensed Commons images for "+str(len(news.get("items",[])))+" stories.")
    return result

def local_name(tag):
    return tag.rsplit("}",1)[-1].lower()

def child(node,name):
    for item in node.iter():
        if local_name(item.tag)==name.lower(): return (item.text or "").strip()
    return ""

def parse_youtube_feed(payload, source):
    root=ET.fromstring(payload)
    items=[]
    for entry in root.iter():
        if local_name(entry.tag)!="entry": continue
        title=child(entry,"title")
        video_id=child(entry,"videoId")
        published=child(entry,"published")
        author=child(entry,"name") or source["name"]
        link=""
        thumbnail=""
        for item in entry.iter():
            lname=local_name(item.tag)
            if lname=="link" and item.attrib.get("rel") in {"alternate",None}:
                candidate=item.attrib.get("href","")
                if candidate.startswith("https://www.youtube.com/watch"): link=candidate
            if lname=="thumbnail":
                candidate=item.attrib.get("url","")
                if candidate.startswith("https://i.ytimg.com/"): thumbnail=candidate
        if not video_id and link:
            match=re.search(r"[?&]v=([A-Za-z0-9_-]{6,})",link)
            video_id=match.group(1) if match else ""
        if not link and video_id: link="https://www.youtube.com/watch?v="+video_id
        if not thumbnail and video_id: thumbnail="https://i.ytimg.com/vi/"+video_id+"/hqdefault.jpg"
        if title and video_id and link and thumbnail and published:
            items.append({"id":video_id,"source_id":source["id"],"title":plain(title),"url":link,"thumbnail":thumbnail,"channel_name":source["name"],"channel_url":source["channel_url"],"published_at":published,"category":source["category"],"category_label":source["category_label"]})
    return items

def collect_videos():
    config=json.loads(VIDEO_SOURCES.read_text(encoding="utf-8"))
    previous=json.loads(VIDEOS.read_text(encoding="utf-8")) if VIDEOS.exists() else {"items":[]}
    old_items=previous.get("items",[])
    now=datetime.now(timezone.utc)
    cutoff=now-timedelta(days=VIDEO_RETENTION_DAYS)
    collected={}
    statuses=[]
    for source in config.get("sources",[]):
        if not source.get("enabled"): continue
        try:
            payload=ET.tostring(request_xml(source["feed_url"]),encoding="utf-8")
            entries=parse_youtube_feed(payload,source)
            accepted=0
            for item in entries:
                try: published=datetime.fromisoformat(item["published_at"].replace("Z","+00:00"))
                except ValueError: continue
                if published.tzinfo is None: published=published.replace(tzinfo=timezone.utc)
                if published<cutoff or published>now+timedelta(days=1): continue
                collected[item["id"]]=item
                accepted+=1
            statuses.append({"id":source["id"],"name":source["name"],"status":"success","accepted_count":accepted})
        except Exception as exc:
            statuses.append({"id":source["id"],"name":source["name"],"status":"error","error":str(exc)[:300]})
    if not any(x["status"]=="success" for x in statuses):
        raise RuntimeError("No configured YouTube channel feed could be retrieved; existing video data was left unchanged.")
    failed_ids={x["id"] for x in statuses if x["status"]=="error"}
    for old in old_items:
        if old.get("channel_id") in failed_ids or old.get("source_id") in failed_ids:
            try: published=datetime.fromisoformat(old.get("published_at","").replace("Z","+00:00"))
            except ValueError: continue
            if published.tzinfo is None: published=published.replace(tzinfo=timezone.utc)
            if cutoff<=published<=now+timedelta(days=1): collected[old["id"]]=old
    items=sorted(collected.values(),key=lambda x:x.get("published_at",""),reverse=True)[:36]
    result={"schema_version":1,"generated_at":now.replace(microsecond=0).isoformat().replace("+00:00","Z"),"items":items,"sources_checked":statuses,"notice":"Videos are linked to their original YouTube uploads. Thumbnails are served by YouTube; ChemIsFree does not download or rehost video content."}
    VIDEOS.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Collected "+str(len(items))+" recent videos from "+str(sum(x["status"]=="success" for x in statuses))+" YouTube channel feeds.")
    return result

if __name__=="__main__":
    try:
        collect_images()
    except Exception as exc:
        print("Commons image collection warning: "+str(exc),file=sys.stderr)
    try:
        collect_videos()
    except Exception as exc:
        print("YouTube collection warning; existing video edition retained: "+str(exc),file=sys.stderr)
