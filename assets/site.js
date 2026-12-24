(function(){
"use strict";
const S=window.SITE, root=document.documentElement, $=s=>document.querySelector(s);
const RED="#d93a12",GOLD="#f8bc14",GREEN="#3fb56b",BLUE="#3d2f9c",TREES="assets/trees.json?d=4";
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
const KINDS=[["Idea",GREEN,"What should we add or change?"],["Problem",RED,"What went wrong, and where in the tool?"],["Question",BLUE,"What would you like to know?"],["Praise",GOLD,"What did you like?"]];
function comments(box,only){
  const talk=el("div","talk"+(only?" slim":"")),f=el("form","write"),list=el("div","list");let kind=KINDS[0],tool=only||S.tools[0];
  /* a row of choices, works with keyboard and screen readers like any radio group */
  const choose=(title,name,items,cls,pick)=>{const s=el("fieldset",cls);s.append(el("legend",null,title));const r=el("div","chips");items.forEach(([label,value,color],i)=>{const l=el("label"),n=el("input");n.type="radio";n.name=name;n.checked=!i;n.onchange=()=>pick(value);if(color)l.style.setProperty("--c",color);l.append(n,el("span",null,label));r.append(l)});s.append(r);return s};
  const ta=el("textarea"),lab=el("label","words"),count=el("span","count","0 / 1500"),err=el("p","err"),b=el("button","btn go","Post on GitHub"),foot=el("div","end");
  ta.maxLength=1500;ta.required=true;ta.placeholder=kind[2];lab.append(el("span",null,"Your comment"),ta);err.hidden=true;err.setAttribute("role","alert");b.type="submit";f.noValidate=true;
  f.append(choose("What is it about?","kind"+(only?"-side":""),KINDS.map(k=>[k[0],k,k[1]]),"kinds",k=>{kind=k;ta.placeholder=k[2]}));
  if(!only)f.append(choose("Which tool?","tool",S.tools.map(t=>[t.venue,t]),"which",t=>{tool=t}));
  foot.append(el("p","note","GitHub opens with your comment ready. Press Create there. It is public, under your GitHub name."),b);f.append(lab,count,err,foot);
  ta.oninput=()=>{err.hidden=true;ta.removeAttribute("aria-invalid");count.textContent=ta.value.length+" / 1500";K.set("comment_started",1)};
  f.onsubmit=e=>{e.preventDefault();const text=ta.value.trim();
    if(!text){err.textContent="Write a comment first.";err.hidden=false;ta.setAttribute("aria-invalid","true");ta.focus();return}
    const q=new URLSearchParams({title:"["+nameOf(tool)+"] "+kind[0]+": "+text.split("\n")[0].slice(0,70),body:text});
    K.add("comment_sent_to_github");window.open("https://github.com/"+S.repo+"/issues/new?"+q,"_blank","noopener");cache=null};
  talk.append(f,list);box.replaceChildren(talk);
  const say=(t,x)=>{const d=el("div","empty"),i=el("div","sprout");i.setAttribute("aria-hidden","true");i.innerHTML='<svg viewBox="0 0 120 96"><ellipse cx="60" cy="90" rx="56" ry="6" fill="var(--ground)"/><path d="M58 90C58 66 57 58 60 40C62 58 62 66 62 90Z" fill="var(--branch)"/><path d="M60 58C40 60 26 48 22 28C44 28 58 38 60 58Z" fill="#3fb56b"/><path d="M60 50C62 28 76 14 98 10C100 34 86 50 60 50Z" fill="#f8bc14"/><path d="M60 42C50 32 48 18 56 4C68 14 70 30 60 42Z" fill="#d93a12"/></svg>';d.append(i,el("b",null,t));if(x)d.append(x);list.replaceChildren(d)};
  const show=()=>{list.replaceChildren(el("p","note","Loading comments..."));load().then(all=>{
      const a=only?all.filter(x=>x.title.startsWith("["+nameOf(only)+"]")):all;
      if(!a.length)return say("No comments yet",el("p",null,"Yours can be the first leaf."));
      list.replaceChildren(...a.map(x=>{
        const c=el("article","cm"),w=el("div","who"),n=el("div"),im=el("img"),k=KINDS.find(k=>x.title.includes("] "+k[0]+":")),on=(x.title.match(/^\[([^\]]+)\]/)||[])[1]||"";
        im.src=x.user.avatar_url;im.alt="";im.loading="lazy";im.width=im.height=40;c.style.setProperty("--c",k?k[1]:BLUE);
        n.append(el("b",null,x.user.login),el("span",null,new Date(x.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})));w.append(im,n);if(k)w.append(el("span","tag",k[0]));
        const g=el("a","link",x.comments?"Read "+x.comments+(x.comments===1?" reply":" replies"):"Reply");g.href=x.html_url;g.target="_blank";g.rel="noopener";
        const z=el("div","under");if(!only)z.append(el("span",null,on));z.append(g);
        c.append(w,el("p",null,x.body||x.title.replace(/^\[[^\]]+\]\s*/,"")),z);return c}))
    }).catch(()=>{const a=el("a","link","Read them on GitHub");a.href="https://github.com/"+S.repo+"/issues";a.target="_blank";a.rel="noopener";say("Comments could not be loaded",a)})};
  show();
  window.addEventListener("focus",()=>{if(box.isConnected&&!cache)show()});
}

/* home. Every tree is drawn once from the tools' own topic trees, nothing runs while the page is idle. */
let trees=null;const forest=()=>trees||(trees=fetch(TREES).then(r=>r.json()).catch(()=>({})));
const svg=(tag,at)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const k in at)e.setAttribute(k,at[k]);return e};
const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
function random(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
/* a young tree for a tool that has no data in trees.json yet */
function sapling(){const p=[-1],n=[1],v=[0],t=[""];for(let i=0;p.length<63;i++)for(let j=0;j<2;j++){p.push(i);n.push(1);v.push((p.length*7)%10);t.push("")}return{p,n,v,t}}

/* Turns a topic tree into a branching tree: one branch per topic, leaves where the smallest topics are. */
function plant(D,o){
  const N=D.p.length,r=random(o.seed*7919+17),kids=Array.from({length:N},()=>[]),lv=[0],tips=new Array(N).fill(0);
  for(let i=1;i<N;i++){kids[D.p[i]].push(i);lv[i]=lv[D.p[i]]+1}
  const alive=i=>lv[i]<=o.depth;for(let i=N-1;i>=0;i--){if(!alive(i))continue;if(!kids[i].some(alive))tips[i]=1;if(i)tips[D.p[i]]+=tips[i]}
  const X=[0],Y=[0],A=[o.tilt||0],open=[0,.62,.8,.74,.66,.62,.6,.62,.6],long=[0,1.15,1,.84,.68,.55,.43,.34,.3];
  for(let i=0;i<N;i++){if(!alive(i)||lv[i]>=o.depth)continue;const k=kids[i],l=lv[i]+1;k.forEach((c,j)=>{
    const side=k.length<2?(r()-.5)*.5:(j-(k.length-1)/2)*2/(k.length-1);let a=A[i]+side*open[l]*(.72+r()*.5)+(r()-.5)*.16;a*=.965;a=Math.max(-2.05,Math.min(2.05,a));
    const q=long[l]*(.78+r()*.44);A[c]=a;X[c]=X[i]+Math.sin(a)*q;Y[c]=Y[i]-Math.cos(a)*q})}
  let l=0,h=0;for(let i=1;i<N;i++)if(alive(i)){l=Math.max(l,Math.abs(X[i]-(o.drift||0)));h=Math.max(h,-Y[i])}
  const z=Math.min(o.w/2/l,o.h/h),sorted=D.v.slice().sort((x,y)=>x-y),lo=sorted[Math.floor(N/3)],hi=sorted[Math.floor(N*2/3)];
  const T={N,D,lv,alive,kids,tips,x:X.map(x=>o.x+x*z),y:Y.map(y=>o.y+y*z*(o.h/h>z*1.02?Math.min(1.22,o.h/h/z):1)),a:A,z,color:i=>D.v[i]<lo?RED:D.v[i]<hi?GOLD:GREEN,base:o.base,tool:o.tool};
  T.width=i=>Math.max(o.thin||.8,o.base*Math.pow(tips[i]/tips[0],.56));return T}
/* a branch is a curved shape that gets thinner */
function limb(c,x0,y0,x1,y1,x2,y2,w0,w1){
  const L=[],R=[],n=9;for(let k=0;k<=n;k++){const t=k/n,u=1-t,x=u*u*x0+2*u*t*x1+t*t*x2,y=u*u*y0+2*u*t*y1+t*t*y2;let dx=2*u*(x1-x0)+2*t*(x2-x1),dy=2*u*(y1-y0)+2*t*(y2-y1);const m=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*t)/2;dx/=m;dy/=m;L.push([x-dy*w,y+dx*w]);R.unshift([x+dy*w,y-dx*w])}
  c.moveTo(...L[0]);L.concat(R).forEach(p=>c.lineTo(...p));c.closePath()}
const bend=(T,i)=>{const p=T.D.p[i],q=Math.hypot(T.x[i]-T.x[p],T.y[i]-T.y[p])*.5;return[T.x[p]+Math.sin(T.a[p])*q,T.y[p]-Math.cos(T.a[p])*q]};
function leaf(c,x,y,a,s){const dx=Math.sin(a),dy=-Math.cos(a),px=-dy*s*.42,py=dx*s*.42,mx=x+dx*s*.45,my=y+dy*s*.45;c.moveTo(x,y);c.quadraticCurveTo(mx+px,my+py,x+dx*s,y+dy*s);c.quadraticCurveTo(mx-px,my-py,x,y)}
function paint3(c,T,size,o){
  const r=random(99),wood=css("--branch");c.fillStyle=wood;c.beginPath();
  for(let i=1;i<T.N;i++)if(T.alive(i)){const p=T.D.p[i];limb(c,T.x[p],T.y[p],...bend(T,i),T.x[i],T.y[i],p?T.width(p)*.82:T.width(p),T.width(i)*.82)}
  c.fill();
  for(let i=0;i<T.N;i++)if(T.alive(i)&&T.lv[i]<6){c.beginPath();c.arc(T.x[i],T.y[i],T.width(i)*(i?.42:.5),0,7);c.fill()}
  const bins={[RED]:[],[GOLD]:[],[GREEN]:[]};
  for(let i=1;i<T.N;i++){if(!T.alive(i)||T.lv[i]<o.from)continue;const tip=T.tips[i]===1&&!T.kids[i].some(T.alive),n=tip?3:2;
    for(let k=0;k<n;k++){const a=T.a[i]+(tip?(k-1)*.95:(k?-1:1)*1.1)+(r()-.5)*.5;bins[T.color(i)].push([T.x[i],T.y[i],a,size*(.8+r()*.45)])}}
  for(const k in bins){c.fillStyle=k;c.beginPath();bins[k].forEach(q=>leaf(c,...q));c.fill()}}
function canvas(cv,W,H){const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);return c}

/* the big tree: one crown for each tool in tools.js, and a young branch for the next conference */
function hero(F){
  const box=$("#crown"),cv=$("#tree"),tip=$("#tip"),signs=$("#signs");let W,H,crowns=[],base,hot=null;
  const tags=S.tools.map(t=>{const a=el("a","sign",t.venue);a.href=toolUrl(t,t.views&&t.views[0]);a.dataset.tool=t.id;if(t.views)a.dataset.view=t.views[0].id;a.setAttribute("aria-label","Open "+nameOf(t));signs.append(a);return a});
  const next=el("span","sign soon","More conferences coming");signs.append(next);
  function draw(){
    W=box.clientWidth;const small=W<620,mid=W<1000,n=S.tools.length;const many=small&&n>3,rows=Math.ceil(n/2);H=Math.round(many?W*(.55+.42*rows):small?W*1.12:mid?W*.72:Math.min(W*.53,Math.max(470,innerHeight*.72)));box.style.height=H+"px";
    base=document.createElement("canvas");const c=canvas(base,W,H),cx=W/2,u=small?.55:mid?.8:Math.min(1.25,W/1240),foot=30*u,fork=H*.8;crowns=[];
    const wood=css("--branch");
    S.tools.forEach((t,i)=>{let f=n<2?0:i/(n-1)*2-1,x=cx+f*W*(small?.31:.325),y=H*(small?(Math.abs(f)<.2?.42:.66):.5+.12*Math.abs(f)),w=small?W*(Math.abs(f)<.2?.6:.42):W*(.98/Math.max(2.6,n)),h=(small?(Math.abs(f)<.2?.4:.36):.46-.02*Math.abs(f))*H;
      if(many){const row=Math.floor(i/2);f=i%2?1:-1;x=cx+f*W*.265;y=H*.8-(rows-1-row+.62)*W*.42+W*.06;w=W*.45;h=W*.33}
      const T=plant(F[t.id]||sapling(),{seed:i+3,depth:small?5:7,x,y,w,h,tilt:f*.34,base:foot*.5,thin:small?.6:.8,tool:t});crowns.push(T);
      c.fillStyle=wood;c.beginPath();limb(c,cx+f*foot*.28,fork+foot*2.2,cx+f*(foot*.9+W*.03),y+(fork-y)*.16,x,y+1,foot*(f?.62:.9),foot*.5);c.fill()});
    const bx=cx+W*(small?.2:.13),by=H*(small?.8:.77);c.fillStyle=wood;c.beginPath();limb(c,cx,H+2,cx,H*.93,cx,fork+foot*.6,foot*1.25,foot*1.02);c.fill();c.beginPath();limb(c,cx+foot*.2,H*.9,cx+W*.04,H*.86,bx,by,foot*.4,foot*.13);c.fill();
    const s=(small?13:19)*u*1.2;c.strokeStyle=wood;c.lineWidth=1.6;c.fillStyle=css("--bg");[-.75,.1,.95].forEach(a=>{c.beginPath();leaf(c,bx,by,a,s*1.35);c.fill();c.stroke()});
    crowns.forEach(T=>paint3(c,T,(small?8.5:mid?11:13.5)*(small?1:Math.max(.85,u)),{from:small?3:4}));
    crowns.forEach((T,i)=>{tags[i].style.left=T.x[0]+"px";tags[i].style.top=T.y[0]+(small?14:20)+"px"});
    next.style.left=(small?cx+foot*.9:bx+26)+"px";next.style.top=(small?by+11:by)+"px";next.classList.toggle("low",small);
    canvas(cv,W,H);show()}
  function show(){const d=cv.width/W,g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.globalAlpha=hot?.3:1;g.drawImage(base,0,0);g.globalAlpha=1;if(!hot)return;
    g.setTransform(d,0,0,d,0,0);const T=hot.T,k=[];for(let i=hot.i;i>=0;i=T.D.p[i])k.push(i);const sub=new Set([hot.i]);for(let i=hot.i+1;i<T.N;i++)if(T.alive(i)&&sub.has(T.D.p[i]))sub.add(i);
    g.fillStyle=css("--ink");g.beginPath();k.forEach(i=>{if(i)limb(g,T.x[T.D.p[i]],T.y[T.D.p[i]],...bend(T,i),T.x[i],T.y[i],Math.max(3,T.width(T.D.p[i])*.8),Math.max(2.4,T.width(i)*.8))});
    sub.forEach(i=>{if(i!==hot.i)limb(g,T.x[T.D.p[i]],T.y[T.D.p[i]],...bend(T,i),T.x[i],T.y[i],Math.max(1.4,T.width(i)),Math.max(1,T.width(i)*.7))});g.fill();
    const s=W<620?9:14;sub.forEach(i=>{if(T.lv[i]<(W<620?4:5))return;g.fillStyle=T.color(i);g.beginPath();[-.9,0,.9].forEach(a=>leaf(g,T.x[i],T.y[i],T.a[i]+a,s));g.fill()});
    g.fillStyle=T.color(hot.i);g.strokeStyle=css("--ink");g.lineWidth=3;g.beginPath();g.arc(T.x[hot.i],T.y[hot.i],7,0,7);g.fill();g.stroke()}
  const off=()=>{if(!hot)return;hot=null;tip.hidden=true;show()};
  const point=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=e.pointerType==="touch"?900:420;
    crowns.forEach(T=>{for(let i=1;i<T.N;i++)if(T.alive(i)&&T.D.t[i]){const q=(T.x[i]-x)**2+(T.y[i]-y)**2;if(q<bd){bd=q;best={T,i}}}});
    if(!best)return off();if(hot&&hot.T===best.T&&hot.i===best.i)return;hot=best;K.add("hero_topics_viewed");const{T,i}=best,l=T.tool.leaves,m=l?l[[RED,GOLD,GREEN].indexOf(T.color(i))]:"";
    tip.replaceChildren(el("b",null,T.D.t[i]),el("span",null,T.tool.venue+", "+T.D.n[i].toLocaleString("en-US")+" papers"+(m?". "+(m==="Middle"?"Middle of the range":m):"")));tip.hidden=false;
    const w=tip.offsetWidth,h=tip.offsetHeight,X=T.x[i],Y=T.y[i];tip.style.left=Math.max(0,Math.min(W-w,X-w/2))+"px";tip.style.top=(Y-h-20<-90?Y+22:Y-h-20)+"px";show()};
  cv.addEventListener("pointermove",point);cv.addEventListener("pointerdown",point);cv.addEventListener("pointerleave",off);
  draw();requestAnimationFrame(()=>box.classList.add("up"));return()=>{hot=null;tip.hidden=true;draw()}}

/* roots carry on from the trunk to every card */
function roots(){
  const s=$("#roots"),b=s.getBoundingClientRect(),h=b.height,x=b.width/2,W=$("#crown").clientWidth,foot=37*(W<620?.55:W<1000?.8:Math.min(1.25,W/1240));s.replaceChildren();
  const cards=[...document.querySelectorAll(".card")],row=cards.length>1&&Math.abs(cards[0].offsetTop-cards[1].offsetTop)<4;
  const root1=(X,w0,w1)=>{const L=[],R=[];for(let k=0;k<=24;k++){const t=k/24,u=1-t,P=[[x,-2],[x,h*.72],[X,h*.2],[X,h+1]],f=j=>u*u*u*P[0][j]+3*u*u*t*P[1][j]+3*u*t*t*P[2][j]+t*t*t*P[3][j],g=j=>3*u*u*(P[1][j]-P[0][j])+6*u*t*(P[2][j]-P[1][j])+3*t*t*(P[3][j]-P[2][j]);const m=Math.hypot(g(0),g(1))||1,w=(w0*Math.pow(u,1.6)+w1*(1-Math.pow(u,1.6)))/2;L.push((f(0)-g(1)/m*w).toFixed(1)+" "+(f(1)+g(0)/m*w).toFixed(1));R.unshift((f(0)+g(1)/m*w).toFixed(1)+" "+(f(1)-g(0)/m*w).toFixed(1))}s.append(svg("path",{d:"M"+L.concat(R).join("L")+"Z"}))};
  if(!row)return root1(x,foot,foot*.3);
  cards.forEach(c=>{const q=c.getBoundingClientRect();root1(q.left-b.left+q.width/2,foot,6)})}

/* card pictures: the same kind of tree every time, grown from that tool's own topics */
function thumb(cv,D,i){const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const c=canvas(cv,W,H),u=W/400,gy=H-20*u;
  c.fillStyle=css("--ground");c.beginPath();c.ellipse(W/2,gy+34*u,W*.62,46*u,0,0,7);c.fill();
  const T=plant(D,{seed:i*5+11,depth:7,x:W/2,y:gy-44*u,w:W*.9,h:H*.72,base:15*u,thin:.7*u});
  c.fillStyle=css("--branch");c.beginPath();limb(c,W/2,gy+4*u,W/2,gy-20*u,W/2,gy-48*u,23*u,13*u);c.fill();paint3(c,T,11*u,{from:4});
  const r=random(i*31+5);[RED,GOLD,GREEN].forEach(k=>{c.fillStyle=k;c.beginPath();for(let j=0;j<3;j++)leaf(c,W*(.2+r()*.6),gy+(2+r()*9)*u,1.3+(r()-.5)*.9,10*u);c.fill()})}

const tidy=x=>x.replace(/([A-Za-z]+) (20\d\d)/,"$1\u00a0$2");
function survey(){
  const list=S.tools.filter(t=>t.questionnaire),box=$("#survey");if(!list.length){$("#answer").remove();return}
  let now=list[0];const pick=el("div","seg"),panel=el("div","sheet"),out=el("a","link","Open in a new tab");pick.setAttribute("role","group");pick.setAttribute("aria-label","Which tool did you try?");out.target="_blank";out.rel="noopener";
  const start=()=>{const f=el("iframe");let n=0;f.title="Questionnaire for "+nameOf(now);f.onload=()=>{if(++n>1)K.set("questionnaire_sent","probably")};f.src=now.questionnaire+"?embedded=true";panel.replaceChildren(f);panel.classList.add("open");K.add("questionnaire_opened");if(K.form)K.form(true)};
  const cover=()=>{panel.classList.remove("open");if(K.form)K.form(false);const b=el("button","btn go big","Start the questionnaire");b.type="button";b.onclick=start;const a=el("a","link","Open the tool first");a.href=toolUrl(now);a.dataset.tool=now.id;panel.replaceChildren(el("p","venue","Questionnaire for"),el("h3",null,tidy(nameOf(now))),b,a)};
  const choose=t=>{now=t;out.href=t.questionnaire;[...pick.children].forEach((b,i)=>b.setAttribute("aria-pressed",list[i]===t));cover()};
  list.forEach(t=>{const b=el("button",null,t.venue);b.type="button";b.onclick=()=>choose(t);pick.append(b)});box.append(pick,panel,out);choose(now);
  window.SURVEY=id=>{const t=list.find(x=>x.id===id);if(!t)return;choose(t);start()}}

function home(){
  root.classList.add("js");
  const cards=$("#cards"),look=$("#look"),pics=[];
  const link=(t,cls,text,v,open)=>{const a=el("a",cls,text);a.href=toolUrl(t,v)+(open?"&open="+open:"");if(!open){a.dataset.tool=t.id;if(v)a.dataset.view=v.id}return a};
  S.tools.forEach((t,n)=>{
    const c=el("article","card"),th=link(t,"thumb",null,t.views&&t.views[0]),cv=el("canvas"),h=el("h3");c.id=t.id;
    th.tabIndex=-1;th.setAttribute("aria-hidden","true");th.append(cv);pics.push(cv);
    if(t.leaves){const k=el("span","leaves");t.leaves.forEach((x,i)=>{const e=el("span",null,x);e.style.setProperty("--c",[RED,GOLD,GREEN][i]);k.append(e)});th.append(k)}
    h.append(el("em",null,"ROOTS: "),tidy(t.title));
    const acts=el("div","acts"),also=el("div","also"),go=link(t,"btn go","Open the tool",t.views&&t.views[0]);go.setAttribute("aria-label","Open "+nameOf(t));
    const second=link(t,"btn",t.questionnaire?"Fill the questionnaire":"Leave a comment",null,t.questionnaire?"questionnaire":"comments");
    if(t.questionnaire)also.append(link(t,"link","Leave a comment",null,"comments"));
    if(t.views)also.append(link(t,"link",t.views[1].label,t.views[1]));
    if(t.paper){const a=el("a","link","Paper draft");a.href=t.paper;a.target="_blank";a.rel="noopener";also.append(a)}
    acts.append(go,second,also);c.append(th,el("p","venue",t.venue+", "+t.papers.toLocaleString("en-US")+" papers"),h,el("p","about",t.about),acts);cards.append(c);

    const q=el("div","q"+(n?"":" on")),b=el("button",null,t.question),fold=el("div","fold"),inn=el("div"),ul=el("ul"),p=el("p"),fig=el("figure"),im=el("img");
    b.type="button";b.setAttribute("aria-expanded",!n);t.points.forEach(x=>ul.append(el("li",null,x)));p.append(link(t,"link","Open "+nameOf(t),t.views&&t.views[1]));inn.append(ul,p);fold.append(inn);
    im.src=t.preview;im.alt=t.previewAlt;im.width=1600;im.height=1000;im.loading="lazy";im.decoding="async";fig.append(im);q.append(b,fold,fig);look.append(q);
    b.onclick=()=>{if(q.classList.contains("on"))return;look.querySelectorAll(".q").forEach(x=>{const y=x===q;x.classList.toggle("on",y);x.firstChild.setAttribute("aria-expanded",y)})};
  });
  survey();
  forest().then(F=>{
    const again=hero(F),pictures=()=>pics.forEach((cv,i)=>thumb(cv,F[S.tools[i].id]||sapling(),i));roots();pictures();
    const all=()=>{again();roots();pictures()};let w=innerWidth,tm;
    addEventListener("resize",()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(tm);tm=setTimeout(all,80)});addEventListener("themechange",all)});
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
  /* after a while in the tool, ask once for the questionnaire. Kept in memory only, nothing is sent or stored. */
  if(t.questionnaire){let used=0;const tm=setInterval(()=>{if(document.hidden)return;if(panes.questionnaire){clearInterval(tm);return}if(open||++used<75)return;clearInterval(tm);
    const n=el("div","nudge"),d=el("div"),later=el("button","btn","Later"),go=el("button","btn go","Fill it now");n.setAttribute("role","status");later.type=go.type="button";later.onclick=()=>n.remove();go.onclick=()=>{n.remove();show("questionnaire")};
    d.append(later,go);n.append(el("b",null,"Can you help us improve ROOTS?"),el("p",null,"A short questionnaire, 2-3 minutes. The tool stays open beside it."),d);$(".view").append(n)},1000)}
  const o=q.get("open");if(o==="comments"||o==="questionnaire")show(o);
}
$("#cards")?home():$("#tool")&&stage();
})();
