'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- Menu ---------- */
{
  const b=$('#menu'), n=$('#nav');
  const set=o=>{n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.textContent=o?'Close':'Menu'};
  b.onclick=()=>set(!n.classList.contains('open'));
  n.onclick=()=>set(false);
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  const links=$$('a',n);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>
    a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-30% 0px -65% 0px'});
  $$('section[id],footer[id]').forEach(s=>io.observe(s));
}

/* ---------- Publication search ---------- */
{
  const q=$('#q'), btns=$$('.years button'), years=$$('.year'), items=$$('.year li');
  let y='';
  const run=()=>{
    const words=q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n=0;
    years.forEach(s=>{
      let k=0;
      $$('li',s).forEach(li=>{
        const t=li.textContent.toLowerCase(), ok=(!y||s.dataset.y===y)&&words.every(w=>t.includes(w));
        li.hidden=!ok; k+=ok;
      });
      s.hidden=!k; n+=k;
    });
    $('#count').textContent=n===items.length?'':n?`${n} of ${items.length} papers`:'No papers match. Try another word or year.';
  };
  q.oninput=run;
  btns.forEach(b=>b.onclick=()=>{y=b.dataset.y;btns.forEach(x=>x.setAttribute('aria-pressed',x===b));run()});
}

/* ---------- Small drawing: 2D layer on nanowires ---------- */
{
  let w='',s='';
  const X=[60,153,246,339];
  X.forEach(x=>w+=`<circle cx="${x}" cy="160" r="26" fill="#c99a2e"/><path d="M${x-26} 160a26 26 0 0 1 40-22 34 34 0 0 0-26 44 26 26 0 0 1-14-22z" fill="#f2d98a"/>`);
  const h=x=>118-0+34*(1-Math.max(...X.map(c=>Math.exp(-(((x-c)/34)**2)))));
  for(let i=0,x=6;x<398;x+=13,i++){const y=h(x);
    s+=`<path d="M${x} ${y-9}L${x+6.5} ${h(x+6.5)}L${x} ${y+9}" stroke="#d9e2dd" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y-9}" r="4" fill="#f4e9a0"/><circle cx="${x}" cy="${y+9}" r="4" fill="#f4e9a0"/><circle cx="${x+6.5}" cy="${h(x+6.5)}" r="5" fill="#8fd0c4"/>`}
  $('#wires').innerHTML=w; $('#sheet').innerHTML=s;
}

/* ---------- Opening scene: WS2 monolayer on a silver nanohole array ----------
   After S. Moon et al., J. Alloys Compd. (2024). Laser light launches plasmons on the
   Ag film; light concentrated at the holes strengthens trion emission from the WS2. */
{
  const cv=$('#scene'), g=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion:reduce)');
  const yaw=-.5, pitch=.68, cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
  const P=3.3, R=1.08, T=.95, B=1.5;                       // hole pitch, hole radius, Ag thickness, support thickness
  const X0=-7.4, X1=12, Y0=-6.6, Y1=9.6, F=[0,1.2], Z=.42; // film extents, laser focus (a hole centre), WS2 height
  let W=0,H=0,S=1,ox=0,oy=0,wide=true,vis=true,last=0;
  const proj=(x,y,z)=>{const a=x*cy-y*sy,b=x*sy+y*cy,k=S/(1+b*.028);return[ox+a*k,oy-(b*sp+z*cp)*k,k]};

  const holes=[];
  for(let r=-3;r<=3;r++)for(let c=-4;c<=5;c++){
    const x=F[0]+c*P+(Math.abs(r)%2)*P/2, y=F[1]+r*P*.866;
    if(x-R>X0+.3&&x+R<X1-.3&&y-R>Y0+.3&&y+R<Y1-.3)holes.push([x,y]);
  }

  // WS2 monolayer: each W bonds to three S sites, with one S above and one below at every site
  const a=1.08, dz=.27, parts=[], sites=new Set();
  const edge=x=>-1.7+.6*Math.sin(x*1.1+.6)+.3*Math.sin(x*2.7);
  const depth=(x,y,z)=>x*sy+y*cy-z*.6;
  for(let r=0;r<24;r++)for(let c=-14;c<=14;c++){
    const x=c*a+(r%2)*a/2, y=-3+r*a*.866;
    if(y<edge(x)||y>Y1-.9||x>X1-.6||x<X0+.9)continue;
    const m=[x,y,Z]; parts.push({d:depth(...m)-.4,p:m,k:0});
    for(const [u,v] of [[a/2,a*.289],[-a/2,a*.289],[0,-a*.577]])for(const h of [-dz,dz]){
      const q=[x+u,y+v,Z+h], key=q.map(n=>n.toFixed(2)).join();
      parts.push({d:(depth(...m)+depth(...q))/2,p:m,q});
      if(!sites.has(key)){sites.add(key);parts.push({d:depth(...q)-.4,p:q,k:1})}
    }
  }
  parts.sort((p,q)=>q.d-p.d);

  const ball=(lo,mid,hi)=>{const c=document.createElement('canvas');c.width=c.height=96;const k=c.getContext('2d'),r=k.createRadialGradient(34,30,4,48,48,46);r.addColorStop(0,hi);r.addColorStop(.45,mid);r.addColorStop(1,lo);k.fillStyle=r;k.beginPath();k.arc(48,48,46,0,7);k.fill();return c};
  const tungsten=ball('#123a63','#3f7fb8','#d8efff'), sulfur=ball('#9a7f1c','#f0d45c','#fffbe0');
  const electron=ball('#0b3d8c','#3f86ea','#e4f0ff'), holeQ=ball('#8f1408','#ff5a42','#ffe6e0');

  const film=document.createElement('canvas'), pits=document.createElement('canvas'), layer=document.createElement('canvas');
  const open=(c,d)=>{c.width=W*d;c.height=H*d;const k=c.getContext('2d');k.setTransform(d,0,0,d,0,0);return k};
  const poly=(k,ps,f)=>{k.beginPath();ps.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.closePath();if(f){k.fillStyle=f;k.fill()}};
  const ring=(x,y,z,r,n=48)=>Array.from({length:n},(_,i)=>proj(x+r*Math.cos(i/n*2*Math.PI),y+r*Math.sin(i/n*2*Math.PI),z));
  const slab=()=>[proj(X0,Y0,0),proj(X1,Y0,0),proj(X1,Y1,0),proj(X0,Y1,0)];

  // Everything that stays still is drawn once per resize: silver film, holes, atoms
  function prepare(d){
    let k=open(film,d);
    const side=(x,y,x2,y2,z,z2,f)=>poly(k,[proj(x,y,z),proj(x2,y2,z),proj(x2,y2,z2),proj(x,y,z2)],f);
    side(X0,Y0,X0,Y1,-T,-T-B,'#002a19'); side(X0,Y0,X1,Y0,-T,-T-B,'#00331f');
    side(X0,Y0,X0,Y1,0,-T,'#6f7f7b');    side(X0,Y0,X1,Y0,0,-T,'#99a8a4');
    const l=proj(X0,Y0,0), r=proj(X1,Y1,0), s=k.createLinearGradient(l[0],l[1],r[0],r[1]);
    s.addColorStop(0,'#eef3f1');s.addColorStop(.35,'#c3cecb');s.addColorStop(.6,'#dfe7e4');s.addColorStop(1,'#a5b3af');
    poly(k,slab(),s);
    k=open(pits,d);
    for(const [x,y] of holes){
      const top=ring(x,y,0,R), box=[Math.min(...top.map(p=>p[0])),Math.max(...top.map(p=>p[0]))];
      k.save();poly(k,top);k.clip();
      const w=k.createLinearGradient(box[0],0,box[1],0);w.addColorStop(0,'#45524e');w.addColorStop(.55,'#8d9c97');w.addColorStop(1,'#5b6a66');
      k.fillStyle=w;k.fillRect(box[0],0,box[1]-box[0],H);
      poly(k,ring(x,y,-T,R),'#02281a');
      k.restore();
      poly(k,top);k.lineWidth=S*.05;k.strokeStyle='#f8fbfa';k.stroke();
    }
    k=open(layer,d);k.lineCap='round';
    const line=(p,q,w,c)=>{k.lineWidth=w;k.strokeStyle=c;k.beginPath();k.moveTo(p[0],p[1]);k.lineTo(q[0],q[1]);k.stroke()};
    for(const o of parts){
      const p=proj(...o.p);
      if(o.q){
        const q=proj(...o.q), m=[(p[0]+q[0])/2,(p[1]+q[1])/2], w=S*.11;
        line(p,q,w,'#17303a');line(p,m,w*.66,'#5b9bd0');line(m,q,w*.66,'#efd56a');
      }else{const r=p[2]*(o.k?.155:.2);k.drawImage(o.k?sulfur:tungsten,p[0]-r,p[1]-r,r*2,r*2)}
    }
  }

  // Trion: two electrons and one hole bound together
  function trion(x,y,s){
    const G=g.createRadialGradient(x,y,0,x,y,s*2.5);G.addColorStop(0,'rgba(255,120,90,.75)');G.addColorStop(1,'rgba(255,74,54,0)');
    g.fillStyle=G;g.beginPath();g.arc(x,y,s*2.5,0,7);g.fill();
    for(const [u,v,im,plus] of [[-.82,.42,electron],[.82,.42,electron],[0,-.72,holeQ,1]]){
      const X=x+u*s,Y=y+v*s;g.drawImage(im,X-s*.72,Y-s*.72,s*1.44,s*1.44);
      g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,s*.15);g.beginPath();g.moveTo(X-s*.3,Y);g.lineTo(X+s*.3,Y);
      if(plus){g.moveTo(X,Y-s*.3);g.lineTo(X,Y+s*.3)}g.stroke();
    }
  }
  // Emitted photon: a travelling wave with an arrowhead
  function photon(x,y,ang,len,t){
    const amp=S*.2, wl=S*1.05;
    g.save();g.translate(x,y);g.rotate(ang);g.lineCap='round';g.lineJoin='round';
    g.beginPath();for(let i=0;i<=len;i+=2){const e=Math.min(1,i/(wl*.6),(len-i)/(wl*.4));const v=amp*e*Math.sin(i/wl*2*Math.PI-t*4);i?g.lineTo(i,v):g.moveTo(i,v)}
    g.strokeStyle='#ff5a42';g.lineWidth=S*.12;g.stroke();
    g.fillStyle='#ff5a42';g.beginPath();g.moveTo(len+S*.55,0);g.lineTo(len-S*.05,-S*.27);g.lineTo(len-S*.05,S*.27);g.fill();
    g.restore();
  }

  function draw(t){
    g.clearRect(0,0,W,H); g.drawImage(film,0,0,W,H);
    // Plasmon waves spreading over the silver surface
    g.save();poly(g,slab());g.clip();
    const wl=1.65, ph=(t*.55)%1;
    for(let n=0;n<8;n++){
      const r=(n+ph)*wl; if(r<R)continue;
      const al=Math.exp(-r/5.2); poly(g,ring(F[0],F[1],0,r,72));
      for(const [w,q] of [[.75,.2],[.42,.3],[.16,.5]]){g.lineWidth=S*w;g.strokeStyle=`rgba(0,150,70,${al*q})`;g.stroke()}
    }
    g.restore();
    g.drawImage(pits,0,0,W,H);
    // Light concentrated at the hole rims
    for(const [x,y] of holes){
      const d=Math.hypot(x-F[0],y-F[1]), al=Math.exp(-d/4.2)*(.65+.35*Math.cos((d/wl-t*.55)*2*Math.PI));
      if(al<.04)continue;
      poly(g,ring(x,y,0,R));g.lineWidth=S*.34;g.strokeStyle=`rgba(90,255,120,${al*.4})`;g.stroke();
      g.lineWidth=S*.12;g.strokeStyle=`rgba(190,255,170,${al})`;g.stroke();
    }
    g.drawImage(layer,0,0,W,H);
    // Laser beam and focus
    const f=proj(F[0],F[1],Z), tx=f[0]+H*.3, bw=S*1.05;
    let G=g.createLinearGradient(tx,-20,f[0],f[1]);G.addColorStop(0,'rgba(110,255,110,.22)');G.addColorStop(1,'rgba(120,255,110,.85)');
    g.fillStyle=G;g.beginPath();g.moveTo(tx-bw,-20);g.lineTo(tx+bw,-20);g.lineTo(f[0]+S*.14,f[1]);g.lineTo(f[0]-S*.14,f[1]);g.fill();
    G=g.createRadialGradient(f[0],f[1],0,f[0],f[1],S*1.7);G.addColorStop(0,'rgba(245,255,235,.95)');G.addColorStop(.2,'rgba(140,255,120,.7)');G.addColorStop(1,'rgba(90,255,110,0)');
    g.fillStyle=G;g.beginPath();g.arc(f[0],f[1],S*1.7,0,7);g.fill();
    // Trions and their emission
    const q=proj(F[0]-.95,F[1]+.1,Z+1.15), s=S*.46, len=Math.min(S*4.3,q[1]-S*2);
    photon(q[0]-s*.9,q[1]-s*1.5,-Math.PI/2-.42,len,t);
    photon(q[0]+s*.1,q[1]-s*1.9,-Math.PI/2-.06,len,t+.5);
    trion(q[0],q[1],s);
  }
  function size(){
    const r=cv.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); W=r.width;H=r.height;
    cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
    wide=innerWidth>1000; S=wide?Math.min(W/31,H/15.5):Math.min(W/24.5,H/15.5); ox=wide?W*.72:W*.5; oy=H*(wide?.64:.62);
    prepare(d);draw(1.2);
  }
  const loop=t=>{if(vis&&!still.matches&&t-last>32){last=t;draw(t/1000)}requestAnimationFrame(loop)};
  const ro=new ResizeObserver(size);ro.observe(cv);
  const so=new IntersectionObserver(e=>vis=e[0].isIntersecting);so.observe(cv);
  requestAnimationFrame(loop);
}
