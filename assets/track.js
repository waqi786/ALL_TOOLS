/* Anonymous visit counting. Loaded on every page, does nothing until SITE.analytics is set.
   No names, no IP addresses, no advertising IDs. Without "Allow", nothing is stored in the browser.
   One row per page view, sent again with final numbers when the visitor leaves. */
(function(){
"use strict";
const S=window.SITE,T=window.TRACK={on:false,add(){},set(){},list(){},watch(){},stop(){}};
if(!S.analytics)return;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const q=new URLSearchParams(location.search),onTool=/tool\.html$/.test(location.pathname);
const tool=onTool?S.tools.find(t=>t.id===q.get("t")):null;
if(tool&&tool.study)return;                         /* promised in the study's consent form */
if(navigator.globalPrivacyControl||navigator.doNotTrack==="1"||get("roots-count")==="no")return;
const id=()=>"v"+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const now=new Date(),two=n=>String(n).padStart(2,"0"),ua=navigator.userAgent,start=performance.now();
const pick=(rules,none)=>{for(const[r,n]of rules)if(r.test(ua))return n;return none};
const tz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){return""}})();
const host=u=>{try{return new URL(u).hostname}catch(e){return""}};
const outside=document.referrer&&host(document.referrer)!==location.hostname;
const touch=navigator.maxTouchPoints>0,w=screen.width;
const ver=(ua.match(/(?:Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome|Version)\/(\d+)/)||[])[1]||"";
const row={
  view_id:id(),session_id:"",seq:0,
  date:now.getFullYear()+"-"+two(now.getMonth()+1)+"-"+two(now.getDate()),local_time:two(now.getHours())+":"+two(now.getMinutes()),
  utc_time:now.toISOString(),weekday:now.toLocaleDateString("en-GB",{weekday:"long"}),hour:now.getHours(),
  month:now.toLocaleDateString("en-GB",{month:"long"}),year:now.getFullYear(),
  page:onTool?"tool":/privacy/.test(location.pathname)?"privacy":"home",tool:tool?tool.id:"",tool_view:q.get("view")||"",
  came_from:outside?host(document.referrer):"direct",campaign_source:q.get("utm_source")||"",campaign_medium:q.get("utm_medium")||"",campaign_name:q.get("utm_campaign")||"",
  visitor_type:"not known",visit_number:"",pages_this_visit:"",first_page:"",
  country:"",timezone:tz,language:navigator.language||"",
  device:/iPad|Tablet/.test(ua)||(/Macintosh/.test(ua)&&touch)||(/Android/.test(ua)&&!/Mobile/.test(ua))?"tablet":/Mobi|iPhone|Android/.test(ua)?"mobile":"computer",
  system:pick([[/iPhone|iPad/,"iOS"],[/Android/,"Android"],[/Windows/,"Windows"],[/CrOS/,"ChromeOS"],[/Mac/,"macOS"],[/Linux/,"Linux"]],"other"),
  browser:pick([[/Edg/,"Edge"],[/OPR/,"Opera"],[/SamsungBrowser/,"Samsung Internet"],[/Firefox|FxiOS/,"Firefox"],[/CriOS|Chrome/,"Chrome"],[/Safari/,"Safari"]],"other"),
  browser_version:ver,screen_size:w<600?"small, under 600 px":w<1200?"medium, 600-1199 px":w<1800?"large, 1200-1799 px":"very large, 1800 px or more",
  window_width:innerWidth,orientation:innerWidth>innerHeight?"landscape":"portrait",touch_screen:touch?"yes":"no",
  theme:document.documentElement.dataset.theme,connection:(navigator.connection&&navigator.connection.effectiveType)||"",
  page_load_ms:"",tool_load_ms:"",seconds_on_page:0,active_seconds:0,scroll_percent:0,clicks:0,
  tool_opened:"",opened_tree:0,opened_flow:0,questionnaire_opened:0,questionnaire_seconds:0,questionnaire_sent:"",
  comments_opened:0,comment_started:0,comment_sent_to_github:0,draft_opened:0,links_out:0,last_link_out:"",copy_link:0,full_page_opened:0,
  hero_topics_viewed:0,theme_changed:0,clicks_in_tool:0,searches_in_tool:0,search_words:"",buttons_in_tool:"",papers_opened:0,zooms_in_tool:0,keys_in_tool:0,
  errors:0,left_after:""
};
row.session_id=row.view_id;
T.on=true;T.row=row;
T.add=(k,n)=>{if(T.on)row[k]=(+row[k]||0)+(n||1)};
T.set=(k,v)=>{if(T.on)row[k]=v};
T.list=(k,v)=>{v=String(v).replace(/\s+/g," ").trim().slice(0,40);const a=row[k]?row[k].split(" | "):[];if(T.on&&v&&!a.includes(v)&&a.length<15){a.push(v);row[k]=a.join(" | ")}};

/* time: a second counts as active when the page is visible and was used in the last 30 s */
let used=performance.now(),formOpen=false;const act=()=>{used=performance.now()};
T.form=v=>{formOpen=v};
setInterval(()=>{if(document.hidden)return;if(performance.now()-used<30000)T.add("active_seconds");if(formOpen)T.add("questionnaire_seconds")},1000);
["pointermove","keydown","touchstart"].forEach(e=>addEventListener(e,act,{passive:true}));
addEventListener("scroll",()=>{act();const h=document.documentElement.scrollHeight-innerHeight;if(h>0)row.scroll_percent=Math.max(row.scroll_percent,Math.min(100,Math.round(scrollY/h*100)))},{passive:true});
addEventListener("error",()=>T.add("errors"));
addEventListener("click",e=>{T.add("clicks");const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
  if(/\.pdf($|\?)/.test(a.href))T.add("draft_opened");
  else if(host(a.href)!==location.hostname){T.add("links_out");T.set("last_link_out",host(a.href))}
  if(a.dataset.tool){T.list("tool_opened",a.dataset.tool);if(a.dataset.view)T.add("opened_"+a.dataset.view)}},true);
addEventListener("load",()=>setTimeout(()=>{const n=performance.getEntriesByType("navigation")[0];if(n)row.page_load_ms=Math.round(n.loadEventEnd)},0));

/* listens beside a tool that is not part of the study, without changing the tool */
T.watch=win=>{try{const d=win.document;let tm;
  d.addEventListener("click",e=>{act();T.add("clicks_in_tool");const b=e.target.closest&&e.target.closest("button,a,[role=button],.tab");if(!b)return;
    if(b.href&&/openreview\.net/.test(b.href))T.add("papers_opened");else T.list("buttons_in_tool",b.getAttribute("aria-label")||b.title||b.textContent)},true);
  d.addEventListener("input",e=>{const i=e.target;if(!i.matches||!i.matches("input:not([type=range]):not([type=checkbox])"))return;act();clearTimeout(tm);tm=setTimeout(()=>{if(i.value.trim().length>2){T.add("searches_in_tool");T.list("search_words",i.value.toLowerCase())}},1200)},true);
  let z=0;d.addEventListener("wheel",()=>{act();const t=performance.now();if(t-z>800)T.add("zooms_in_tool");z=t},{passive:true,capture:true});
  d.addEventListener("keydown",()=>{act();T.add("keys_in_tool")},true);d.addEventListener("pointermove",act,{passive:true})}catch(e){}};

function send(){if(!T.on)return;row.seq++;row.seconds_on_page=Math.round((performance.now()-start)/1000);row.left_after=new Date().toISOString();
  const b=JSON.stringify(row);if(!navigator.sendBeacon||!navigator.sendBeacon(S.analytics,b))fetch(S.analytics,{method:"POST",mode:"no-cors",keepalive:true,body:b}).catch(()=>{})}
T.send=send;
function visit(){                                   /* only after "Allow" */
  try{let s=JSON.parse(sessionStorage.getItem("roots-visit")||"null");
    if(!s){const n=(+get("roots-visits")||0)+1;put("roots-visits",n);s={id:row.view_id,n,pages:0,first:row.page+(row.tool?":"+row.tool:"")}}
    s.pages++;sessionStorage.setItem("roots-visit",JSON.stringify(s));
    row.session_id=s.id;row.visit_number=s.n;row.visitor_type=s.n>1?"returning":"new";row.pages_this_visit=s.pages;row.first_page=s.first}catch(e){}}
T.stop=()=>{put("roots-count","no");try{localStorage.removeItem("roots-visits");sessionStorage.removeItem("roots-visit")}catch(e){}T.on=false};
if(get("roots-count")==="yes")visit();
else{const n=document.createElement("div");n.className="ask";n.setAttribute("role","region");n.setAttribute("aria-label","Visit counting");
  n.innerHTML='<p>We count visits without names or IP addresses. May we also remember this browser, to see how many people come back? <a href="privacy.html">What we count</a></p><div><button class="btn" type="button">Don\'t count me</button><button class="btn go" type="button">Allow</button></div>';
  const[a,b]=n.querySelectorAll("button");a.onclick=()=>{T.stop();n.remove()};b.onclick=()=>{put("roots-count","yes");visit();n.remove()};document.body.append(n)}
fetch("assets/countries.json").then(r=>r.json()).then(m=>{for(const c in m)if(m[c].includes(tz)){row.country=c;break}}).catch(()=>{});
setTimeout(send,12000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)send()});addEventListener("pagehide",send);
})();
