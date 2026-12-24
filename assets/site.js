(function(){
"use strict";
const S=window.SITE, root=document.documentElement, $=s=>document.querySelector(s);
const RED="#d93a12",GOLD="#f8bc14",GREEN="#3fb56b",BLUE="#3d2f9c",TREE="assets/tree.json?d=2",DATA="assets/art.json?d=2";
const nameOf=t=>"ROOTS: "+t.title, K=window.TRACK;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const toolUrl=(t,v)=>"tool.html?t="+t.id+(v?"&view="+v.id:"");

/* theme */
const paint=()=>{const b=$("#theme");if(b)b.setAttribute("aria-label",root.dataset.theme==="dark"?"Use light colours":"Use dark colours")};
if($("#theme")){paint();$("#theme").onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("roots-site-theme",root.dataset.theme)}catch(e){}K.add("theme_changed");paint();dispatchEvent(new Event("themechange"))}}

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

/* home. Everything is drawn once from the tools' own data, nothing runs while the page is idle. */
const data={},json=u=>data[u]||(data[u]=fetch(u).then(r=>r.json()));
const svg=(tag,at,text)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const k in at)e.setAttribute(k,at[k]);if(text!=null)e.textContent=text;return e};
const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
const thirds=a=>{const b=a.slice().sort((x,y)=>x-y),p=b[Math.floor(b.length/3)],q=b[Math.floor(b.length*2/3)];return v=>v<p?RED:v<q?GOLD:GREEN};
function crown(){
  const box=$("#crown"),cv=$("#tree"),tip=$("#tip"),g=cv.getContext("2d");
  json(TREE).then(D=>{
    const N=D.p.length,lv=[],col=thirds(D.r),xy=[];let k=0;D.lv.forEach((n,i)=>{for(let j=0;j<n;j++)lv[k++]=i});
    const deep=D.lv.length-1;let W,H,rx,ry,cy,top,d,base,hot=-1;
    const at=(a,l)=>{const t=Math.PI*(1+a),q=.05+.87*Math.pow(l/(top+.4),.86);return l?[W/2+Math.cos(t)*rx*q,cy+Math.sin(t)*ry*q]:[W/2,cy]};
    const curve=(c,i)=>{const p=D.p[i],l=lv[i],a=at(D.a[p],l-.45),b=at(D.a[i],l-.55);c.moveTo(...xy[p]);c.bezierCurveTo(...(l>1?a:[W/2,cy-ry*.07]),...b,...xy[i])};
    function draw(){
      W=cv.clientWidth;rx=W/2-2;ry=W<620?rx*1.12:Math.min(rx*.86,Math.max(400,innerHeight*.66));H=Math.round(ry+10);cy=H-9;cv.style.height=H+"px";d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;
      top=W<620?7:W<1000?8:deep;const u=Math.min(1.25,Math.max(.62,W/1240));
      for(let i=0;i<N;i++)xy[i]=at(D.a[i],Math.min(lv[i],top));
      const b=document.createElement("canvas");b.width=cv.width;b.height=cv.height;const c=b.getContext("2d");c.scale(d,d);c.strokeStyle=css("--branch");c.lineCap="round";
      for(let l=1;l<=top;l++){c.globalAlpha=l<4?1:l<6?.6:l<8?.34:.2;c.lineWidth=[0,5,4,3,2.2,1.6,1.2,.9,.7,.6][l]*u;c.beginPath();for(let i=0;i<N;i++)if(lv[i]===l)curve(c,i);c.stroke()}
      c.globalAlpha=1;for(let i=N-1;i>=0;i--)if(lv[i]<=top){c.fillStyle=col(D.r[i]);c.beginPath();c.arc(xy[i][0],xy[i][1],Math.max(1.1,[9,8,7,6.2,5.4,4.6,3.7,2.9,2.1,1.5][lv[i]]*u),0,7);c.fill()}
      /* outer ring: the 660 smallest topics drawn here, about 8 papers each */
      const ring=[];for(let i=0;i<N;i++)if(lv[i]===deep)ring.push(i);ring.sort((p,q)=>D.a[p]-D.a[q]);const n=ring.length;
      ring.forEach((q,i)=>{const e=(t,r)=>[W/2+Math.cos(t)*rx*r,cy+Math.sin(t)*ry*r],a=Math.PI*(1+i/n),z=Math.PI*(1+(i+.82)/n);c.fillStyle=col(D.r[q]);c.beginPath();c.moveTo(...e(a,.95));c.lineTo(...e(a,1));c.lineTo(...e(z,1));c.lineTo(...e(z,.95));c.fill()});
      base=b;show()}
    function show(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.globalAlpha=hot<0?1:.35;g.drawImage(base,0,0);g.globalAlpha=1;if(hot<0)return;
      g.scale(d,d);g.strokeStyle=css("--ink");g.lineWidth=3;g.lineCap="round";const path=[];for(let i=hot;i>=0;i=D.p[i])path.push(i);
      g.beginPath();path.forEach(i=>{if(i)curve(g,i)});g.stroke();path.forEach((i,j)=>{g.fillStyle=col(D.r[i]);g.beginPath();g.arc(xy[i][0],xy[i][1],j?6:9,0,7);g.fill();g.stroke()})}
    const off=()=>{if(hot<0)return;hot=-1;tip.hidden=true;show()};
    const point=e=>{const r=cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;let best=-1,bd=e.pointerType==="touch"?900:380;
      for(let i=0;i<N&&lv[i]<7;i++){const q=(xy[i][0]-X)**2+(xy[i][1]-Y)**2;if(q<bd){bd=q;best=i}}
      if(best<0)return off();if(best===hot)return;hot=best;K.add("hero_topics_viewed");
      tip.replaceChildren(el("b",null,D.t[best]),el("span",null,D.n[best].toLocaleString("en-US")+" papers, average rating "+D.r[best].toFixed(2)));tip.hidden=false;
      const w=tip.offsetWidth,h=tip.offsetHeight,x=xy[best][0],y=xy[best][1];tip.style.left=Math.max(0,Math.min(W-w,x-w/2))+"px";const o=cv.offsetTop;tip.style.top=o+(y-h-18<-60?y+20:y-h-18)+"px";show()};
    cv.addEventListener("pointermove",point);cv.addEventListener("pointerdown",point);cv.addEventListener("pointerleave",off);
    draw();requestAnimationFrame(()=>box.classList.add("up"));
    let w=innerWidth,tm;addEventListener("resize",()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(tm);tm=setTimeout(()=>{hot=-1;tip.hidden=true;draw();roots()},80)});
    addEventListener("themechange",draw);
  }).catch(()=>box.classList.add("up"));
}
function roots(){
  const s=$("#roots"),b=s.getBoundingClientRect(),h=b.height,x=b.width/2;s.replaceChildren();
  const cards=[...document.querySelectorAll(".card")],row=cards.length>1&&Math.abs(cards[0].offsetTop-cards[1].offsetTop)<4;
  const add=(D,w)=>s.append(svg("path",{d:D,pathLength:1,"stroke-width":w}));
  if(!row)return add(`M${x} -8V${h}`,5);
  cards.forEach(c=>{const q=c.getBoundingClientRect(),X=q.left-b.left+q.width/2;add(Math.abs(X-x)<3?`M${x} -8V${h}`:`M${x} -8C${x} ${h*.62} ${X} ${h*.3} ${X} ${h}`,5)});
}
const ART={
  "neurips-2025":async g=>{const D=await json(TREE),lv=[],col=thirds(D.r);D.lv.forEach((c,i)=>{for(let j=0;j<c;j++)lv.push(i)});
    const n=D.lv.slice(0,8).reduce((a,b)=>a+b),R=l=>l*17.4,P=(i,r)=>{const a=D.a[i]*Math.PI*2;return(200+Math.cos(a)*r).toFixed(1)+" "+(137+Math.sin(a)*r).toFixed(1)};
    for(let l=1;l<8;l++){let d="";for(let i=0;i<n;i++)if(lv[i]===l){const p=D.p[i],m=R(l-.5);d+=`M${P(p,R(l-1))}C${P(p,m)} ${P(i,m)} ${P(i,R(l))}`}g.append(svg("path",{d,fill:"none",stroke:"var(--branch)","stroke-width":[0,2.6,2.2,1.8,1.4,1.1,.9,.7][l],opacity:l<5?1:.55}))}
    for(let i=n-1;i>=0;i--){const[x,y]=P(i,R(lv[i])).split(" ");g.append(svg("circle",{cx:x,cy:y,r:[6,5.4,4.8,4.3,3.7,3,2.3,1.7][lv[i]],fill:col(D.r[i])}))}},
  "neurips-2021-2025":async g=>{const F=(await json(DATA)).flow,x=k=>36+k*82,Y=v=>222-v*184,tot=[0,1,2,3,4].map(k=>F.reduce((a,f)=>a+f[k],0)),c=[BLUE,"#8f83d9",GREEN,GOLD,RED];let base=[0,0,0,0,0];
    const edge=(a,rev)=>{const q=rev?[4,3,2,1,0]:[0,1,2,3,4];return q.map((k,i)=>{if(!i)return(rev?"L":"M")+x(k)+" "+Y(a[k]);const o=q[i-1],m=(x(k)+x(o))/2;return`C${m} ${Y(a[o])} ${m} ${Y(a[k])} ${x(k)} ${Y(a[k])}`}).join("")};
    F.forEach((f,i)=>{const t=base.map((b,k)=>b+f[k]/tot[k]);g.append(svg("path",{d:edge(t)+edge(base,1)+"Z",fill:c[i],stroke:"var(--soft)","stroke-width":2}));base=t});
    [0,1,2,3,4].forEach(k=>g.append(svg("text",{x:x(k),y:246,"text-anchor":"middle"},2021+k)));g.append(svg("text",{x:356,y:61,"text-anchor":"end",style:"fill:#fff;font-weight:600"},"LLMs"))},
  /* share of the 126,315 reviews with each criticism, from the tool's Conference insights */
  "iclr-2027":async g=>{[["Novelty",44],["Baselines",41.7],["Generalization",36.7],["Ablation",32.2],["Significance",29.6],["Theory",22.6]].forEach(([n,v],i)=>{const y=34+i*36;
    g.append(svg("text",{x:128,y:y+14.5,"text-anchor":"end"},n),svg("rect",{x:138,y,width:v*4.5,height:21,rx:3,fill:i?BLUE:RED}),svg("text",{x:138+v*4.5+8,y:y+14.5,style:"fill:var(--ink);font-weight:600"},Math.round(v)+"%"))})}
};
function home(){
  root.classList.add("js");
  const cards=$("#cards"),look=$("#look"),views=t=>t.views||[null];
  const link=(t,cls,text,v,open)=>{const a=el("a",cls,text);a.href=toolUrl(t,v)+(open?"&open="+open:"");if(!open){a.dataset.tool=t.id;if(v)a.dataset.view=v.id}return a};
  S.tools.forEach((t,n)=>{
    const c=el("article","card"),th=link(t,"thumb",null,t.views&&t.views[1]),g=svg("svg",{viewBox:"0 0 400 275"}),h=el("h3");c.id=t.id;
    th.tabIndex=-1;th.setAttribute("aria-hidden","true");th.append(g);if(ART[t.id])ART[t.id](g).catch(()=>{});
    h.append(el("em",null,"ROOTS: "),t.title.replace(/(NeurIPS|ICLR) (\d)/,"$1\u00a0$2"));
    const acts=el("div","acts"),also=el("div","also"),go=link(t,"btn go","Open the tool",t.views&&t.views[0]);go.setAttribute("aria-label","Open "+nameOf(t));
    if(t.questionnaire)also.append(link(t,"link","Questionnaire",null,"questionnaire"));
    if(t.views)also.append(link(t,"link",t.views[1].label,t.views[1]));
    also.append(link(t,"link","Comment",null,"comments"));
    if(t.paper){const a=el("a","link","Paper draft");a.href=t.paper;a.target="_blank";a.rel="noopener";also.append(a)}
    acts.append(go,also);c.append(th,el("p","venue",t.venue+", "+t.papers.toLocaleString("en-US")+" papers"),h,el("p","about",t.about),acts);cards.append(c);

    const q=el("div","q"+(n?"":" on")),b=el("button",null,t.question),fold=el("div","fold"),inn=el("div"),ul=el("ul"),p=el("p"),fig=el("figure"),im=el("img");
    b.type="button";b.setAttribute("aria-expanded",!n);t.points.forEach(x=>ul.append(el("li",null,x)));p.append(link(t,"link","Open "+nameOf(t),t.views&&t.views[1]));inn.append(ul,p);fold.append(inn);
    im.src=t.preview;im.alt=t.previewAlt;im.width=1600;im.height=1000;im.loading="lazy";im.decoding="async";fig.append(im);q.append(b,fold,fig);look.append(q);
    b.onclick=()=>{const was=q.classList.contains("on");if(was)return;look.querySelectorAll(".q").forEach(x=>{const y=x===q;x.classList.toggle("on",y);x.firstChild.setAttribute("aria-expanded",y)})};
  });
  roots();crown();
  const bar=$(".top"),line=()=>bar.classList.toggle("on",scrollY>8);line();addEventListener("scroll",line,{passive:true});
  const later=new IntersectionObserver(e=>{if(e[0].isIntersecting){later.disconnect();comments($("#comments"),null)}},{rootMargin:"600px"});later.observe($("#talk"));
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
