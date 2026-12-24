(function(){
"use strict";
const S=window.SITE, root=document.documentElement, $=s=>document.querySelector(s);
const RED="#d93a12",GOLD="#f8bc14",GREEN="#3fb56b",BLUE="#3d2f9c",DEEP="#1d1647";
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
  const LOW="#ff6a3d",HIGH="#5fd48a",cv=$("#tree"),tip=$("#tip"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  fetch("assets/tree.json",{cache:"no-cache"}).then(r=>r.json()).then(D=>{
    const N=D.p.length,lv=[],kids=[];let k=0;D.lv.forEach((n,i)=>{for(let j=0;j<n;j++)lv[k++]=i});D.p.forEach((p,i)=>{if(p>=0)(kids[p]=kids[p]||[]).push(i)});
    const sorted=D.r.slice().sort((a,b)=>a-b),qs=[.33,.67].map(q=>sorted[Math.floor(q*N)]),col=v=>v<qs[0]?LOW:v<qs[1]?GOLD:HIGH;
    const lcol=v=>v<4.2?LOW:v<4.5?GOLD:HIGH;
    const leaf=Array.from({length:16},(_,i)=>({x:Math.random(),y:Math.random(),s:.5+Math.random()*.8,a:Math.random()*6,c:[LOW,GOLD,HIGH][i%3]}));
    let walk=null,next=3200;   /* now and then one path lights up from the root to a small topic */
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
        c.strokeStyle="rgba(255,255,255,"+(lv[i]<6?.62:.3)*f+")";c.lineWidth=lv[i]<5?1.3:.7;c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(Math.cos(a[2])*m,Math.sin(a[2])*m,Math.cos(b[2])*m,Math.sin(b[2])*m,b[0],b[1]);c.stroke()}
      for(let i=0;i<N;i++){if(lv[i]>upto)break;c.fillStyle=col(D.r[i]);c.beginPath();c.arc(xy[i][0],xy[i][1],Math.max(1.3,[8,6.5,6,5.4,4.8,4.1,3.4,2.7,2.1,1.6][lv[i]]*R/430),0,7);c.fill()}
      if(upto>=max){const n=D.leaf.length;c.lineWidth=Math.max(1,R*2*Math.PI/n*.8);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),y=Math.sin(a);c.strokeStyle=lcol(D.leaf[i]);c.beginPath();c.moveTo(x*R*.93,y*R*.93);c.lineTo(x*R*.99,y*R*.99);c.stroke()}}}
    function frame(t){
      if(!done){const p=still?1:Math.min(1,(t-t0)/1700);paintBase(1-Math.pow(1-p,2));done=p>=1}
      if(!still&&hot<0)ang+=.00045;
      g.clearRect(0,0,W,H);g.save();g.translate(cx,cy);g.rotate(ang);g.drawImage(base,-R*1.05,-R*1.05,R*2.1,R*2.1);
      if(hot<0&&!still&&done){if(!walk&&t-t0>next){let i=0,k=[0];while(kids[i]&&lv[i]<8){i=kids[i][Math.floor(Math.random()*kids[i].length)];k.push(i)}walk={k,t}}
        if(walk){const e=(t-walk.t)/1000,n=walk.k.length-1,p=Math.min(n,e*3.4),o=e>4.2?Math.max(0,1-(e-4.2)/.6):1;g.globalAlpha=o;g.strokeStyle="#fff";g.lineWidth=3;
          for(let q=1;q<=Math.ceil(p);q++){const a=xy[walk.k[q-1]],b=xy[walk.k[q]],m=(a[3]+b[3])/2,f=Math.min(1,p-q+1);g.setLineDash([f*200,400]);g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(Math.cos(a[2])*m,Math.sin(a[2])*m,Math.cos(b[2])*m,Math.sin(b[2])*m,b[0],b[1]);g.stroke();
            if(f>=1){g.setLineDash([]);g.fillStyle=col(D.r[walk.k[q]]);g.beginPath();g.arc(b[0],b[1],q===n?10:7,0,7);g.fill();g.stroke()}}
          g.setLineDash([]);g.globalAlpha=1;if(o<=0){walk=null;next=t-t0+900}}}
      if(hot>=0){walk=null;g.lineWidth=2.6;g.strokeStyle="#fff";for(let i=hot;D.p[i]>=0;i=D.p[i]){const a=xy[D.p[i]],b=xy[i],m=(a[3]+b[3])/2;g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(Math.cos(a[2])*m,Math.sin(a[2])*m,Math.cos(b[2])*m,Math.sin(b[2])*m,b[0],b[1]);g.stroke()}
        g.fillStyle=col(D.r[hot]);g.beginPath();g.arc(xy[hot][0],xy[hot][1],9,0,7);g.fill();g.stroke()}
      g.restore();
      if(!still)for(const l of leaf){l.y+=.00045*l.s;l.a+=.006*l.s;if(l.y>1.05){l.y=-.05;l.x=Math.random()}const X=W>900?W*(.46+l.x*.54+Math.sin(l.a)*.02):l.x*W,Y=W>900?100+l.y*H:H-R*1.7+l.y*R*1.75,z=11*l.s;
        g.save();g.translate(X,Y);g.rotate(l.a);g.fillStyle=l.c;g.beginPath();g.moveTo(-z,0);g.quadraticCurveTo(0,-z*.9,z,0);g.quadraticCurveTo(0,z*.9,-z,0);g.fill();g.restore()}
      if(seen&&!(still&&done&&hot<0))requestAnimationFrame(frame);else run=false}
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
/* thumbnails: drawn from the tools' own data */
const svg=(tag,at)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const k in at)e.setAttribute(k,at[k]);return e};
const line=(p,d,c,w,l)=>{const e=svg("path",{d,class:"ln",pathLength:1,stroke:c,"stroke-width":w});e.style.setProperty("--l",l);p.append(e)};
const dot=(p,x,y,q,c,l)=>{const e=svg("circle",{cx:x.toFixed(1),cy:y.toFixed(1),r:q,fill:c});e.style.setProperty("--l",l);p.append(e)};
const thirds=a=>{const b=a.slice().sort((x,y)=>x-y);return v=>v<b[Math.floor(b.length/3)]?0:v<b[Math.floor(b.length*2/3)]?1:2};
const ART={
  "neurips-2025":async g=>{const D=await(await fetch("assets/tree.json",{cache:"no-cache"})).json(),max=7,n=D.lv.slice(0,max+1).reduce((a,b)=>a+b),t=thirds(D.r.slice(0,n)),lv=[];D.lv.forEach((c,i)=>{for(let j=0;j<c;j++)lv.push(i)});
    const s=svg("g",{class:"spin"}),L=svg("g",{}),C=svg("g",{}),R=l=>l*29,P=(i,r)=>{const a=D.a[i]*Math.PI*2;return[300+Math.cos(a)*r,220+Math.sin(a)*r]};
    for(let i=0;i<n;i++){const l=lv[i],b=P(i,R(l));if(i){const p=D.p[i],m=(R(l)+R(l-1))/2;line(L,`M${P(p,R(l-1))}C${P(p,m)} ${P(i,m)} ${b}`,DEEP,l<4?2.6:1.5,l)}dot(C,b[0],b[1],[11,9.5,8.5,7.5,6.5,5.4,4.3,3.4][l],[RED,"#fff",BLUE][t(D.r[i])],l)}
    s.append(L,C);g.append(s)},
  "neurips-2021-2025":async g=>{const F=(await(await fetch("assets/art.json",{cache:"no-cache"})).json()).flow,x=k=>40+k*130,label=(x,y,s,c,a)=>{const e=svg("text",{x,y,fill:c,"text-anchor":a,"font-size":19,"font-weight":650});e.textContent=s;return e},tot=[0,1,2,3,4].map(k=>F.reduce((a,f)=>a+f[k],0)),c=[BLUE,GOLD,"#fff",DEEP,RED],w=svg("g",{class:"wipe"});let base=[0,0,0,0,0];
    const Y=v=>385-v*330,curve=(a,rev)=>{const q=rev?[4,3,2,1,0]:[0,1,2,3,4];let d="";q.forEach((k,i)=>{if(!i)d+=(rev?"L":"M")+x(k)+" "+Y(a[k]);else{const o=q[i-1],m=(x(k)+x(o))/2;d+=`C${m} ${Y(a[o])} ${m} ${Y(a[k])} ${x(k)} ${Y(a[k])}`}});return d};
    F.forEach((f,i)=>{const top=base.map((b,k)=>b+f[k]/tot[k]);w.append(svg("path",{d:curve(top)+curve(base,1)+"Z",fill:c[i],stroke:DEEP,"stroke-width":2.5,"stroke-linejoin":"round"}));base=top});
    g.append(w);[0,1,2,3,4].forEach(k=>g.append(label(x(k),428,2021+k,DEEP,"middle")));w.append(label(550,97,"LLMs","#fff","end"));const y=svg("g",{class:"year"});y.append(svg("line",{x1:40,x2:40,y1:40,y2:400,stroke:DEEP,"stroke-width":4}),svg("circle",{cx:40,cy:40,r:9,fill:"#fff",stroke:DEEP,"stroke-width":4}));g.append(y)},
  "iclr-2027":async g=>{const D=(await(await fetch("assets/art.json",{cache:"no-cache"})).json()).iclr,n=D.p.length,t=thirds(D.v),kids={},X=[],L=svg("g",{}),C=svg("g",{});D.p.forEach((p,i)=>{if(p>=0)(kids[p]=kids[p]||[]).push(i)});
    let k=0;const count=D.p.filter((_,i)=>!kids[i]).length;(function go(i){if(!kids[i]){X[i]=34+532*(k++ +.5)/count;return}kids[i].forEach(go);X[i]=kids[i].reduce((a,c)=>a+X[c],0)/kids[i].length})(0);
    const Y=l=>50+l*50;for(let i=0;i<n;i++){const l=D.l[i];if(i){const p=D.p[i],a=Y(D.l[p]),b=Y(l);line(L,`M${X[p]} ${a}C${X[p]} ${(a+b)/2} ${X[i]} ${(a+b)/2} ${X[i]} ${b}`,"#fff",l<5?2.4:1.5,l)}dot(C,X[i],Y(l),[11,10,9.5,9,8,7,5.4,3.2][l]||3,["#ff6a3d",GOLD,"#5fd48a"][t(D.v[i])],l)}
    g.append(L,C)}
};
function flower(c){const f=svg("svg",{class:"flower",viewBox:"-30 -30 60 60"});for(let i=0;i<5;i++)f.append(svg("ellipse",{cx:0,cy:-15,rx:10,ry:14,fill:c,stroke:"var(--bg)","stroke-width":2.5,transform:"rotate("+i*72+")"}));f.append(svg("circle",{r:6.5,fill:c==="#f8bc14"?RED:GOLD}));return f}
function home(){
  const box=$("#cards");
  S.tools.forEach(t=>{
    const c=el("article","tool"),card=el("div","card");c.style.setProperty("--tint",t.tint);c.id=t.id;
    const rail=el("div","rail"),tw=svg("svg",{class:"branch",viewBox:"0 0 80 70",preserveAspectRatio:"none"});rail.setAttribute("aria-hidden","true");tw.append(svg("path",{class:"twig",d:"M3 0C3 40 40 44 78 44",pathLength:1,"vector-effect":"non-scaling-stroke"}));
    rail.append(el("div","stem"),tw,flower(t.tint===BLUE?RED:t.tint));
    const link=(cls,text,v,open)=>{const a=el("a",cls,text);a.href=toolUrl(t,v)+(open?"&open="+open:"");if(!open){a.dataset.tool=t.id;if(v)a.dataset.view=v.id}return a};
    const shot=link("shot",null,t.views&&t.views.find(v=>v.id==="flow"));shot.tabIndex=-1;shot.setAttribute("aria-hidden","true");
    const im=el("img"),win=el("div","win");im.src=t.preview;im.alt="";im.width=1600;im.height=1000;im.loading="lazy";
    if(ART[t.id]){const g=svg("svg",{class:"art",viewBox:"0 0 600 440"});ART[t.id](g).catch(()=>{});shot.append(g)}
    win.append(im);shot.append(win);
    const n=el("div","in"),h=el("h3"),ul=el("ul");h.append(el("em",null,"ROOTS: "),t.title.replace(/(NeurIPS|ICLR) (\d)/,"$1\u00a0$2"));t.points.forEach(p=>ul.append(el("li",null,p)));
    const acts=el("div","acts");
    (t.views||[null]).forEach(v=>{const a=link("btn go",v?"Open "+v.label.toLowerCase():"Open the tool",v);if(!v)a.setAttribute("aria-label","Open "+nameOf(t));acts.append(a)});
    if(t.questionnaire)acts.append(link("btn","Fill questionnaire",null,"questionnaire"));
    const more=el("p","more");
    if(t.paper){const a=el("a",null,"Read the paper draft");a.href=t.paper;a.target="_blank";a.rel="noopener";more.append(a)}
    more.append(link(null,"Leave a comment",null,"comments"));
    n.append(el("p","venue",t.venue+", "+t.papers.toLocaleString("en-US")+" papers"),h,el("p","ask1",t.question),el("p","about",t.about),ul,acts,more);
    card.append(shot,n);c.append(rail,card);box.append(c)});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");io.unobserve(e.target)}}),{rootMargin:"0px 0px -18% 0px"});
  document.querySelectorAll(".tool,.paper").forEach(e=>io.observe(e));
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
  fr.title=nameOf(t);const t1=performance.now();fr.onload=()=>{if(!wait.classList.contains("gone"))K.set("tool_load_ms",Math.round(performance.now()-t1));K.watch(fr.contentWindow);wait.classList.add("gone");if($("#side").hidden)fr.focus()};fr.src=src;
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
