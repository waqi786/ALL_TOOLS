(function(){
"use strict";
const S=window.SITE, root=document.documentElement, $=s=>document.querySelector(s);
const DOTS=["#d73027","#f46d43","#fdae61","#e8c93a","#a6d96a","#4fb35f","#1a8f50"];
const nameOf=t=>"ROOTS · "+t.venue;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const toolUrl=(t,v)=>"tool.html?t="+t.id+(v?"&view="+v.id:"");

/* theme */
const paint=()=>{const b=$("#theme");if(b)b.setAttribute("aria-label",root.dataset.theme==="dark"?"Use light colours":"Use dark colours")};
if($("#theme")){paint();$("#theme").onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("roots-site-theme",root.dataset.theme)}catch(e){}paint()}}

/* comments: every comment is an issue in the site's GitHub repository */
let cache=null;
function load(){
  return cache||(cache=fetch("https://api.github.com/repos/"+S.repo+"/issues?state=open&per_page=100",{headers:{Accept:"application/vnd.github+json"}})
    .then(r=>{if(!r.ok)throw r.status;return r.json()})
    .then(a=>a.filter(x=>!x.pull_request&&/^\[ROOTS/.test(x.title)))
    .catch(e=>{cache=null;throw e}));
}
function comments(box,only){
  const talk=el("div","talk"),f=el("form","write"),list=el("div","list");
  let sel=null;
  if(!only){const l=el("label",null,"Tool");sel=el("select");S.tools.forEach(t=>{const o=el("option",null,nameOf(t));o.value=t.id;sel.append(o)});l.append(sel);f.append(l)}
  const l2=el("label",null,"Your comment"),ta=el("textarea");ta.maxLength=1500;ta.required=true;ta.placeholder="What worked, what was confusing, what is missing?";l2.append(ta);
  const err=el("p","err");err.hidden=true;err.setAttribute("role","alert");
  const b=el("button","btn go","Continue on GitHub");b.type="submit";
  f.noValidate=true;
  f.append(l2,err,b,el("p","note","GitHub opens with your comment filled in. Press Create there to publish it under your GitHub name. Everyone can read it."));
  ta.oninput=()=>{err.hidden=true};
  f.onsubmit=e=>{e.preventDefault();const text=ta.value.trim();
    if(!text){err.textContent="Write a comment first.";err.hidden=false;ta.focus();return}
    const t=only||S.tools.find(x=>x.id===sel.value),first=text.split("\n")[0].slice(0,70);
    const q=new URLSearchParams({title:"["+nameOf(t)+"] "+first,body:text});
    window.open("https://github.com/"+S.repo+"/issues/new?"+q,"_blank","noopener");cache=null};
  talk.append(f,list);box.replaceChildren(talk);
  const say=t=>list.replaceChildren(el("p","empty",t));
  const show=()=>{say("Loading comments...");load().then(all=>{
      const a=only?all.filter(x=>x.title.startsWith("["+nameOf(only)+"]")):all;
      if(!a.length)return say("No comments yet. Yours can be the first.");
      list.replaceChildren(...a.map(x=>{
        const c=el("article","cm"),w=el("div","who"),im=el("img");im.src=x.user.avatar_url;im.alt="";im.loading="lazy";
        w.append(im,el("b",null,x.user.login),el("span",null,(x.title.match(/^\[([^\]]+)\]/)||[])[1]||""),
          el("span",null,new Date(x.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})));
        const g=el("a",null,x.comments?"Read "+x.comments+(x.comments===1?" reply":" replies"):"Reply on GitHub");g.href=x.html_url;g.target="_blank";g.rel="noopener";
        c.append(w,el("p",null,x.body||x.title.replace(/^\[[^\]]+\]\s*/,"")),g);return c}))
    }).catch(()=>{say("Comments could not be loaded right now. ");const a=el("a",null,"Read them on GitHub");a.href="https://github.com/"+S.repo+"/issues";a.target="_blank";a.rel="noopener";list.firstChild.append(a)})};
  show();
  window.addEventListener("focus",()=>{if(box.isConnected&&!cache)show()});
}

/* home */
const NS="http://www.w3.org/2000/svg";
const svg=(tag,at)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);return e};
const curve=(a,b,c,d)=>`M${a} ${b}C${a} ${(b+d)/2} ${c} ${(b+d)/2} ${c} ${d}`;
function rng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
let grown=false;
function twigs(box,seed){
  const w=box.clientWidth,h=box.clientHeight,depth=5,r=rng(seed*7919+11),anim=!grown;box.replaceChildren();
  box.classList.toggle("grow",anim);const P=svg("g",{}),C=svg("g",{});
  const line=(d,t)=>{const p=svg("path",{d,pathLength:1});p.style.setProperty("--d",t+"s");P.append(p)};
  const dot=(x,y,q,s,t)=>{const c=svg("circle",{cx:x,cy:y,r:q,fill:DOTS[Math.max(0,Math.min(6,Math.round(s)))]});c.style.setProperty("--d",t+"s");C.append(c)};
  (function go(k,i,s){const n=2**k,x=(i+.5)*w/n,y=9+(h-15)*k/depth,t=.45+k*.17;dot(x,y,k?[0,5.5,5,4.4,3.8,3.2][k]:8,s,t);
    if(k<depth)for(let j=0;j<2;j++){const X=(2*i+j+.5)*w/(2*n);line(curve(x,y,X,y+(h-15)/depth),t+.05);go(k+1,2*i+j,s+(r()-.5)*3.1)}})(0,0,3+((seed*2)%3)-.6);
  box.append(P,C)}
function trunk(){
  const box=$("#trunk"),h=box.clientHeight;if(!h)return;const o=box.getBoundingClientRect();
  box.replaceChildren();box.classList.toggle("grow",!grown);const x=o.width/2;
  document.querySelectorAll(".twigs").forEach(t=>{const q=t.getBoundingClientRect();if(Math.abs(q.top-o.bottom)>30)return;
    const p=svg("path",{d:curve(x,12,q.left-o.left+q.width/2,h+9),pathLength:1});p.style.setProperty("--d","0s");box.append(p)});
  const c=svg("circle",{cx:x,cy:12,r:11,fill:DOTS[5]});c.style.setProperty("--d","0s");box.append(c)}
function home(){
  const grid=$("#cards");
  S.tools.forEach((t,i)=>{
    const c=el("article","card");c.style.setProperty("--dot",DOTS[[5,1,3][i%3]]);
    const tw=svg("svg",{class:"twigs","aria-hidden":"true"}),body=el("div","body");
    const shot=el("a","shot");shot.href=toolUrl(t,t.views&&t.views.find(v=>v.id==="flow"));shot.tabIndex=-1;shot.setAttribute("aria-hidden","true");
    const im=el("img");im.src=t.preview;im.alt=t.previewAlt;im.width=960;im.height=640;shot.append(im);
    const n=el("div","in"),ul=el("ul");t.points.forEach(p=>ul.append(el("li",null,p)));
    const acts=el("div","acts"+(t.views?" two":""));
    (t.views||[null]).forEach(v=>{const a=el("a","btn go",v?v.label:"Open tool");a.href=toolUrl(t,v);if(!v)a.setAttribute("aria-label","Open "+nameOf(t));acts.append(a)});
    if(t.questionnaire){const a=el("a","btn","Fill questionnaire");a.href=toolUrl(t)+"&open=questionnaire";acts.append(a)}
    const m=el("a","btn","Comment");m.href=toolUrl(t)+"&open=comments";m.setAttribute("aria-label","Comment on "+nameOf(t));acts.append(m);
    n.append(el("div","name",nameOf(t)),el("h2",null,t.title),el("p",null,t.about),ul,acts,el("div","size",t.papers.toLocaleString("en-US")+" papers. Loads "+t.size+", best on a laptop."));
    body.append(shot,n);c.append(tw,body);grid.append(c)});
  const draw=()=>{document.querySelectorAll(".twigs").forEach((b,i)=>twigs(b,i+3));trunk();grown=true;setTimeout(()=>document.querySelectorAll(".grow").forEach(e=>e.classList.remove("grow")),2400)};
  draw();let w=innerWidth,tm;addEventListener("resize",()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(tm);tm=setTimeout(draw,120)});
  comments($("#comments"),null);
}

/* tool page */
function stage(){
  const q=new URLSearchParams(location.search),t=S.tools.find(x=>x.id===q.get("t"));
  if(!t){location.replace("index.html");return}
  const v=t.views&&(t.views.find(x=>x.id===q.get("view"))||t.views[0]);
  document.title=nameOf(t);
  const pick=$("#pick");S.tools.forEach(x=>{const o=el("option",null,x.venue);o.value=x.id;o.selected=x===t;pick.append(o)});
  pick.onchange=()=>{location.href=toolUrl(S.tools.find(x=>x.id===pick.value))};
  /* anything else in the address (?paper=..., #node=...) goes to the tool */
  const rest=new URLSearchParams(q);["t","view","open"].forEach(k=>rest.delete(k));
  const src=t.path+(v?v.file:"index.html")+(rest.toString()?"?"+rest:"")+location.hash;
  const fr=$("#tool"),wait=$("#wait");$("#waitname").textContent=nameOf(t);$("#waitsize").textContent="Loading "+t.size+". The first visit can take a little while.";
  fr.title=nameOf(t);fr.onload=()=>{wait.hidden=true;if($("#side").hidden)fr.focus()};fr.src=src;
  const now=()=>{try{const l=fr.contentWindow.location;return l.protocol==="about:"?new URL(src,location.href):new URL(l.href)}catch(e){return new URL(src,location.href)}};
  $("#full").onclick=()=>window.open(now().href,"_blank","noopener");
  $("#link").onclick=async e=>{const u=now(),o=new URL("tool.html",location.href),b=e.currentTarget;o.searchParams.set("t",t.id);
    if(t.views){const f=u.pathname.split("/").pop()||"index.html",w=t.views.find(x=>x.file===f);if(w)o.searchParams.set("view",w.id)}
    u.searchParams.forEach((val,k)=>o.searchParams.set(k,val));o.hash=u.hash;
    try{await navigator.clipboard.writeText(o.href);b.textContent="Link copied"}catch(x){prompt("Copy this link",o.href)}
    setTimeout(()=>{b.textContent="Copy link"},1800)};
  const side=$("#side"),host=$("#sidebody"),btn={questionnaire:$("#bq"),comments:$("#bc")};let open="",from=null;
  if(!t.questionnaire)btn.questionnaire.hidden=true;
  const panes={};
  function show(k){
    if(k==="questionnaire"&&!t.questionnaire)k="comments";
    if(open===k)return close();
    open=k;side.hidden=false;$("#sidetitle").textContent=k==="comments"?"Comments":"Questionnaire";
    for(const n in btn)btn[n].setAttribute("aria-expanded",n===k);
    if(!panes[k]){const p=panes[k]=el("div",k==="comments"?"pad":"formbox");host.append(p);
      if(k==="comments")comments(p,t);
      else{const i=el("iframe");i.title="Questionnaire for "+nameOf(t);i.src=t.questionnaire+"?embedded=true";
        const n=el("p","note","Takes 2-3 minutes. You can keep using the tool while you answer. "),a=el("a",null,"Open in a new tab");a.href=t.questionnaire;a.target="_blank";a.rel="noopener";n.append(a);p.append(n,i)}}
    for(const n in panes)panes[n].hidden=n!==k;
    $("#close").focus()}
  function close(){const k=open;open="";side.hidden=true;for(const n in btn)btn[n].setAttribute("aria-expanded","false");if(btn[k])btn[k].focus()}
  for(const n in btn)btn[n].onclick=()=>show(n);$("#close").onclick=close;
  addEventListener("keydown",e=>{if(e.key==="Escape"&&open)close()});
  const o=q.get("open");if(o==="comments"||o==="questionnaire")show(o);
}
$("#cards")?home():stage();
})();
