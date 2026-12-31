(() => {
"use strict";
const $=s=>document.querySelector(s), grid=$("#news-grid");
if(!grid)return;
const state={items:[],images:{},category:"all",query:"",sort:"newest",visible:12},PAGE_SIZE=12;
const labels={research:"Research","drug-discovery":"Drug discovery",materials:"Materials",synthesis:"Synthesis",industry:"Industry",policy:"Policy & society"};
const esc=v=>String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
function safeUrl(v){try{const u=new URL(String(v||""));return ["https:","http:"].includes(u.protocol)?u.href:""}catch(_){return ""}}
function date(v){if(!v)return "Date not supplied";const d=new Date(v);return Number.isNaN(d.getTime())?"Date not supplied":new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(d)}
function cat(item){return (item.categories||[]).find(c=>labels[c])||"research"}
function filtered(){const q=state.query.toLowerCase();return state.items.filter(x=>(state.category==="all"||(x.categories||[]).includes(state.category))&&(!q||[x.title,x.summary,x.source_name,...(x.categories||[])].join(" ").toLowerCase().includes(q))).sort((a,b)=>{const x=Date.parse(a.published_at||a.first_seen_at||"")||0,y=Date.parse(b.published_at||b.first_seen_at||"")||0;return state.sort==="oldest"?x-y:y-x})}
function art(item,lead){
 const c=cat(item),label=labels[c]||"Research",image=state.images[item.id],src=image&&safeUrl(image.url),page=image&&safeUrl(image.source_page_url),license=image&&safeUrl(image.license_url);
 const cls=lead?"news-lead-art":"news-card-art "+esc(c);
 if(src&&page&&license){
  const creator=image.creator||"Creator not credited",licence=image.license||"Open licence";
  return '<div class="'+cls+' news-photo-art"><img src="'+esc(src)+'" alt="'+esc(image.alt||item.title)+'" loading="lazy" referrerpolicy="no-referrer"><div class="news-image-credit"><a href="'+esc(page)+'" target="_blank" rel="noopener noreferrer">'+esc(creator)+' · Commons file ↗</a><a href="'+esc(license)+'" target="_blank" rel="noopener noreferrer">'+esc(licence)+' ↗</a></div></div>';
 }
 return '<div class="'+cls+'" aria-hidden="true">'+(lead?'<span>CHEMISTRY / FEATURED</span><div class="news-art-molecule"><i></i><i></i><i></i><i></i></div>':'<span>'+esc(label.toUpperCase())+' / CHEMISFREE</span>')+'</div>';
}
function meta(item){return '<div class="news-card-meta"><span>'+esc(item.source_name||"Publisher")+'</span><span>·</span><time datetime="'+esc(item.published_at||"")+'">'+esc(date(item.published_at))+'</time></div>'}
function lead(items){const el=$("#news-lead");if(!items.length){el.innerHTML='<div class="news-lead-art"></div><div class="news-lead-copy"><p class="eyebrow">THE LEAD STORY</p><h2>No stories found</h2><p>Try another search or category.</p></div>';return}const x=items[0],url=safeUrl(x.url);el.innerHTML=art(x,true)+'<div class="news-lead-copy"><p class="eyebrow">THE LEAD STORY / '+esc(labels[cat(x)]||"Research")+'</p><h2>'+esc(x.title)+'</h2><p>'+esc(x.summary||"")+'</p><div class="news-lead-meta"><span>'+esc(x.source_name||"Publisher")+'</span><span>·</span><time datetime="'+esc(x.published_at||"")+'">'+esc(date(x.published_at))+'</time></div>'+(url?'<a class="news-lead-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Read the original story ↗</a>':"")+'</div>'}
function card(x){const url=safeUrl(x.url);return '<article class="news-card">'+art(x,false)+'<div class="news-card-body">'+meta(x)+'<h3>'+esc(x.title)+'</h3>'+(x.summary?'<p class="news-card-summary">'+esc(x.summary)+'</p>':"")+'<div class="news-card-source"><strong>'+esc(x.source_name||"Publisher")+'</strong>'+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Original story ↗</a>':"")+'</div></div></article>'}
function renderVideos(items){
 const root=$("#news-videos");if(!root)return;
 const valid=(items||[]).filter(x=>safeUrl(x.url)&&safeUrl(x.thumbnail));
 if(!valid.length){root.innerHTML='<p class="news-video-empty">No recent videos are available right now. Check back after the next channel update.</p>';$("#news-video-count").textContent="No recent uploads";return}
 root.innerHTML=valid.slice(0,12).map(x=>'<article class="news-video-card"><a class="news-video-thumb" href="'+esc(safeUrl(x.url))+'" target="_blank" rel="noopener noreferrer" aria-label="Watch '+esc(x.title)+' on YouTube"><img src="'+esc(safeUrl(x.thumbnail))+'" alt="" loading="lazy"><span>WATCH ON YOUTUBE ↗</span></a><div class="news-video-copy"><p class="eyebrow">'+esc(x.category_label||"Science video")+'</p><h3><a href="'+esc(safeUrl(x.url))+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a></h3><div class="news-video-meta"><span>'+esc(x.channel_name||"YouTube channel")+'</span><span>·</span><time>'+esc(date(x.published_at))+'</time></div></div></article>').join("");
 $("#news-video-count").textContent=valid.length+" recent videos";
}
function render(){const items=filtered(),remaining=items.slice(1),shown=remaining.slice(0,state.visible);lead(items);grid.innerHTML=shown.map(card).join("");$("#news-empty").hidden=items.length>0;$("#news-result-count").textContent=items.length+(items.length===1?" story":" stories");$("#news-load-more").hidden=shown.length>=remaining.length}
$("#news-category-filters").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;state.category=b.dataset.category;state.visible=PAGE_SIZE;document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("is-active",x===b));render()});
$("#news-search-input").addEventListener("input",e=>{state.query=e.target.value.trim();state.visible=PAGE_SIZE;render()});
$("#news-sort").addEventListener("change",e=>{state.sort=e.target.value;render()});
$("#news-load-more").addEventListener("click",()=>{state.visible+=PAGE_SIZE;render()});
async function optionalJson(path){try{const r=await fetch(path,{cache:"no-store"});return r.ok?await r.json():{}}catch(_){return {}}}
async function load(){try{
 const [r,media,videos]=await Promise.all([fetch("data/news.json",{cache:"no-store"}),optionalJson("data/news-media.json"),optionalJson("data/news-videos.json")]);
 if(!r.ok)throw Error("Unavailable");
 const data=await r.json();state.items=Array.isArray(data.items)?data.items:[];state.images=media.images||{};
 const updated=data.generated_at?date(data.generated_at):"Awaiting first collection";
 $("#news-update-status").textContent=state.items.length?"Updated "+updated+" · "+(data.sources_checked||[]).filter(s=>s.status==="success").length+" feeds checked":"The first daily collection has not published stories yet.";
 $("#news-edition-date").textContent="EDITION / "+updated.toUpperCase();render();renderVideos(videos.items||[]);
 }catch(_){$("#news-update-status").textContent="News collection temporarily unavailable.";$("#news-grid").innerHTML='<div class="news-empty"><h3>The latest edition could not be loaded.</h3><p>Please try again later.</p></div>';$("#news-result-count").textContent="Edition unavailable";renderVideos([])}}
load();
})();