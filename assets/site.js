(function(){
"use strict";
const S=window.SITE, root=document.documentElement, $=s=>document.querySelector(s);
const DOTS=["#d73027","#f46d43","#fdae61","#e8c93a","#a6d96a","#4fb35f","#1a8f50"];
const nameOf=t=>"ROOTS: "+t.title, K=window.TRACK;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const toolUrl=(t,v)=>"tool.html?t="+t.id+(v?"&view="+v.id:"");

/* theme */
const paint=()=>{const b=$("#theme");if(b)b.setAttribute("aria-label",root.dataset.theme==="dark"?"Use light colours":"Use dark colours")};
if($("#theme")){paint();$("#theme").onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("roots-site-theme",root.dataset.theme)}catch(e){}K.add("theme_changed");paint()}}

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
  ta.oninput=()=>{err.hidden=true;K.set("comment_started",1)};
  f.onsubmit=e=>{e.preventDefault();const text=ta.value.trim();
    if(!text){err.textContent="Write a comment first.";err.hidden=false;ta.focus();return}
    const t=only||S.tools.find(x=>x.id===sel.value),first=text.split("\n")[0].slice(0,70);
    const q=new URLSearchParams({title:"["+nameOf(t)+"] "+first,body:text});
    K.add("comment_sent_to_github");window.open("https://github.com/"+S.repo+"/issues/new?"+q,"_blank","noopener");cache=null};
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

/* home: the real NeurIPS 2025 tree, drawn once and turned slowly */
function tree(){
  const cv=$("#tree"),tip=$("#tip"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  fetch("assets/tree.json",{cache:"no-cache"}).then(r=>r.json()).then(D=>{
    const N=D.p.length,lv=[],kids=[];let k=0;D.lv.forEach((n,i)=>{for(let j=0;j<n;j++)lv[k++]=i});D.p.forEach((p,i)=>{if(p>=0)(kids[p]=kids[p]||[]).push(i)});
    const sorted=D.r.slice().sort((a,b)=>a-b),qs=[.06,.2,.38,.6,.8,.94].map(q=>sorted[Math.floor(q*N)]),col=v=>{let i=0;while(i<6&&v>=qs[i])i++;return DOTS[i]};
    const lcol=v=>DOTS[v<3.5?0:v<3.9?1:v<4.2?2:v<4.4?3:v<4.6?4:v<5?5:6];
    let W,H,R,cx,cy,base,ang=0,hot=-1,t0=performance.now(),seen=true,done=false,xy=[];
    const g=cv.getContext("2d"),max=D.lv.length;
    const rad=l=>R*(.02+.86*Math.pow(l/(max-.2),.93));
    function size(){const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
      const wide=W>900;R=wide?Math.min(W*.32,H*.52):Math.min(W*.62,330);cx=wide?Math.max(W-R*.88,(W-Math.min(1240,W-48))/2+545+R):W/2;cy=wide?92+R:H-R*.62;
      for(let i=0;i<N;i++){const a=D.a[i]*Math.PI*2,q=rad(lv[i]);xy[i]=[Math.cos(a)*q,Math.sin(a)*q,a,q]}
      base=document.createElement("canvas");base.width=base.height=Math.ceil(R*2.1*d);base.d=d;paintBase(1)}
    function paintBase(p){const c=base.getContext("2d"),d=base.d;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,base.width,base.height);c.setTransform(d,0,0,d,R*1.05,R*1.05);
      const upto=p*(max+1);
      for(let i=1;i<N;i++){const f=Math.min(1,upto-lv[i]+1);if(f<=0)break;const a=xy[D.p[i]],b=xy[i],m=(a[3]+b[3])/2;
        c.strokeStyle="rgba(190,214,200,"+(lv[i]<6?.5:.26)*f+")";c.lineWidth=lv[i]<5?1.3:.7;c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(Math.cos(a[2])*m,Math.sin(a[2])*m,Math.cos(b[2])*m,Math.sin(b[2])*m,b[0],b[1]);c.stroke()}
      for(let i=0;i<N;i++){if(lv[i]>upto)break;c.fillStyle=col(D.r[i]);c.beginPath();c.arc(xy[i][0],xy[i][1],Math.max(1.3,[8,6.5,6,5.4,4.8,4.1,3.4,2.7,2.1,1.6][lv[i]]*R/430),0,7);c.fill()}
      if(upto>=max){const n=D.leaf.length;c.lineWidth=Math.max(1,R*2*Math.PI/n*.8);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),y=Math.sin(a);c.strokeStyle=lcol(D.leaf[i]);c.beginPath();c.moveTo(x*R*.93,y*R*.93);c.lineTo(x*R*.99,y*R*.99);c.stroke()}}}
    function frame(t){
      if(!done){const p=still?1:Math.min(1,(t-t0)/1700);paintBase(1-Math.pow(1-p,2));done=p>=1}
      if(!still&&hot<0)ang+=.00045;
      g.clearRect(0,0,W,H);g.save();g.translate(cx,cy);g.rotate(ang);g.drawImage(base,-R*1.05,-R*1.05,R*2.1,R*2.1);
      if(hot>=0){g.lineWidth=2.6;g.strokeStyle="#fff";for(let i=hot;D.p[i]>=0;i=D.p[i]){const a=xy[D.p[i]],b=xy[i],m=(a[3]+b[3])/2;g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(Math.cos(a[2])*m,Math.sin(a[2])*m,Math.cos(b[2])*m,Math.sin(b[2])*m,b[0],b[1]);g.stroke()}
        g.fillStyle=col(D.r[hot]);g.beginPath();g.arc(xy[hot][0],xy[hot][1],9,0,7);g.fill();g.stroke()}
      g.restore();if(seen&&!(still&&done&&hot<0))requestAnimationFrame(frame);else run=false}
    let run=true;const go=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
    size();requestAnimationFrame(frame);
    new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)go()}).observe(cv);
    let ow=innerWidth;addEventListener("resize",()=>{if(innerWidth===ow&&cv.clientHeight===H)return;ow=innerWidth;size();go()});
    const hero=cv.parentElement,off=()=>{hot=-1;tip.hidden=true};
    const point=e=>{const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if(e.target.closest("a,button")){off();return}
      const x=(X-cx)*Math.cos(-ang)-(Y-cy)*Math.sin(-ang),y=(X-cx)*Math.sin(-ang)+(Y-cy)*Math.cos(-ang);let best=-1,bd=400;
      for(let i=0;i<N&&lv[i]<7;i++){const q=(xy[i][0]-x)**2+(xy[i][1]-y)**2;if(q<bd){bd=q;best=i}}
      if(best<0){off();go();return}
      if(best!==hot){hot=best;K.add("hero_topics_viewed");tip.replaceChildren(el("b",null,D.t[best]),el("span",null,D.n[best].toLocaleString("en-US")+" papers, average rating "+D.r[best].toFixed(2)))}
      tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(10,Math.min(W-tw-10,X-tw/2))+"px";tip.style.top=(Y>H*.6?Y-tip.offsetHeight-18:Y+22)+"px";go()};
    hero.addEventListener("pointermove",point);hero.addEventListener("pointerdown",point);
    hero.addEventListener("pointerleave",off);
  }).catch(()=>{});
}
function home(){
  const box=$("#cards");
  S.tools.forEach(t=>{
    const c=el("article","tool");c.style.setProperty("--tint",t.tint);c.id=t.id;
    const link=(cls,text,v,open)=>{const a=el("a",cls,text);a.href=toolUrl(t,v)+(open?"&open="+open:"");if(!open){a.dataset.tool=t.id;if(v)a.dataset.view=v.id}return a};
    const shot=link("shot",null,t.views&&t.views.find(v=>v.id==="flow"));shot.tabIndex=-1;shot.setAttribute("aria-hidden","true");
    const im=el("img");im.src=t.preview;im.alt=t.previewAlt;im.width=1600;im.height=1000;im.loading="lazy";shot.append(im);
    const n=el("div","in"),h=el("h3"),ul=el("ul");h.append(el("em",null,"ROOTS: "),t.title);t.points.forEach(p=>ul.append(el("li",null,p)));
    const acts=el("div","acts");
    (t.views||[null]).forEach((v,i)=>{const a=link("btn go",v?"Open "+v.label.toLowerCase():"Open the tool",v);if(!v)a.setAttribute("aria-label","Open "+nameOf(t));acts.append(a)});
    if(t.questionnaire)acts.append(link("btn","Fill questionnaire",null,"questionnaire"));
    const more=el("p","more");
    if(t.paper){const a=el("a",null,"Read the paper draft");a.href=t.paper;a.target="_blank";a.rel="noopener";more.append(a)}
    more.append(link(null,"Leave a comment",null,"comments"));
    n.append(el("p","venue",t.venue+", "+t.papers.toLocaleString("en-US")+" papers"),h,el("p","ask1",t.question),el("p",null,t.about),ul,acts,more);
    c.append(shot,n);box.append(c)});
  tree();comments($("#comments"),null);
}

/* tool page */
function stage(){
  const q=new URLSearchParams(location.search),t=S.tools.find(x=>x.id===q.get("t"));
  if(!t){location.replace("index.html");return}
  const v=t.views&&(t.views.find(x=>x.id===q.get("view"))||t.views[0]);
  document.title=nameOf(t);
  const pick=$("#pick");S.tools.forEach(x=>{const o=el("option",null,nameOf(x));o.value=x.id;o.selected=x===t;pick.append(o)});
  const bp=$("#bp");if(t.paper)bp.href=t.paper;else bp.hidden=true;
  pick.onchange=()=>{location.href=toolUrl(S.tools.find(x=>x.id===pick.value))};
  /* anything else in the address (?paper=..., #node=...) goes to the tool */
  const rest=new URLSearchParams(q);["t","view","open"].forEach(k=>rest.delete(k));
  const src=t.path+(v?v.file:"index.html")+(rest.toString()?"?"+rest:"")+location.hash;
  const fr=$("#tool"),wait=$("#wait");$("#waitname").textContent=nameOf(t);$("#waitsize").textContent="Loading "+t.size+". The first visit can take a little while.";
  fr.title=nameOf(t);const t1=performance.now();fr.onload=()=>{if(!wait.hidden)K.set("tool_load_ms",Math.round(performance.now()-t1));K.watch(fr.contentWindow);wait.hidden=true;if($("#side").hidden)fr.focus()};fr.src=src;
  const now=()=>{try{const l=fr.contentWindow.location;return l.protocol==="about:"?new URL(src,location.href):new URL(l.href)}catch(e){return new URL(src,location.href)}};
  $("#full").onclick=()=>{K.add("full_page_opened");window.open(now().href,"_blank","noopener")};
  $("#link").onclick=async e=>{K.add("copy_link");const u=now(),o=new URL("tool.html",location.href),b=e.currentTarget;o.searchParams.set("t",t.id);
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
    open=k;side.hidden=false;K.add(k+"_opened");if(K.form)K.form(k==="questionnaire");$("#sidetitle").textContent=k==="comments"?"Comments":"Questionnaire";
    for(const n in btn)btn[n].setAttribute("aria-expanded",n===k);
    if(!panes[k]){const p=panes[k]=el("div",k==="comments"?"pad":"formbox");host.append(p);
      if(k==="comments")comments(p,t);
      else{const i=el("iframe");let n0=0;i.onload=()=>{if(++n0>1)K.set("questionnaire_sent","probably")};i.title="Questionnaire for "+nameOf(t);i.src=t.questionnaire+"?embedded=true";
        const n=el("p","note","Takes 2-3 minutes. You can keep using the tool while you answer. "),a=el("a",null,"Open in a new tab");a.href=t.questionnaire;a.target="_blank";a.rel="noopener";n.append(a);p.append(n,i)}}
    for(const n in panes)panes[n].hidden=n!==k;
    $("#close").focus()}
  function close(){const k=open;open="";side.hidden=true;if(K.form)K.form(false);for(const n in btn)btn[n].setAttribute("aria-expanded","false");if(btn[k])btn[k].focus()}
  for(const n in btn)btn[n].onclick=()=>show(n);$("#close").onclick=close;
  addEventListener("keydown",e=>{if(e.key==="Escape"&&open)close()});
  const o=q.get("open");if(o==="comments"||o==="questionnaire")show(o);
}
$("#cards")?home():$("#tool")&&stage();
})();
