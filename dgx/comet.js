// Process section: a comet flies down the line, bursts at each step, and the step's title forms from the sparks.
(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const steps=document.querySelector('#steps'),ps=steps.querySelectorAll('path'),lis=[...steps.querySelectorAll('li')],cv=document.createElement('canvas'),c=cv.getContext('2d');
 steps.classList.add('comet');cv.id='comet';cv.setAttribute('aria-hidden','true');steps.append(cv);
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),R=(a=1,b=0)=>b+Math.random()*(a-b);
 let W,H,D,PAD=innerWidth<760?20:210,live=false,v=0,dir=1,spd=0,last=0,sparks=[],rings=[],flash=0;
 const st=lis.map(()=>({on:false,t:0,p:null}));
 // soft glow stamps, drawn once
 const stamp=(s,f)=>{const k=document.createElement('canvas');k.width=k.height=s;const x=k.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);f.forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,s,s);return k};
 const HOT=stamp(256,[[0,'rgba(255,255,255,1)'],[.10,'rgba(255,248,225,1)'],[.2,'rgba(255,196,110,.85)'],[.42,'rgba(255,106,43,.32)'],[1,'rgba(255,70,10,0)']]),EMB=stamp(128,[[0,'rgba(255,190,110,.9)'],[.3,'rgba(255,110,40,.42)'],[1,'rgba(200,40,0,0)']]);
 function size(){const r=steps.getBoundingClientRect();W=r.width+PAD*2;H=innerHeight+120;D=1;if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){cv.width=Math.round(W*D);cv.height=Math.round(H*D)}cv.style.width=W+'px';cv.style.height=H+'px';st.forEach(s=>s.p=null)}
 // turn the real heading into points, word by word, so wrapping always matches
 function points(i){const h=lis[i].querySelector('h3'),b=steps.getBoundingClientRect(),hb=h.getBoundingClientRect(),cs=getComputedStyle(h),k=document.createElement('canvas'),q=2;k.width=Math.ceil(hb.width*q);k.height=Math.ceil(hb.height*q)+20;const x=k.getContext('2d',{willReadFrequently:true});x.font=`${cs.fontWeight} ${parseFloat(cs.fontSize)*q}px Archivo,sans-serif`;x.textBaseline='alphabetic';x.fillStyle='#fff';
  const n=h.firstChild,re=/\S+/g;let m;while(m=re.exec(n.data)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const e=g.getBoundingClientRect(),w=x.measureText(m[0]).width;x.save();x.translate((e.left-hb.left)*q,(e.top-hb.top+e.height*.785)*q);x.scale(e.width*q/w,1);x.fillText(m[0],0,0);x.restore()}
  const d=x.getImageData(0,0,k.width,k.height).data,A=[];for(let y=0;y<k.height;y+=4)for(let z=0;z<k.width;z+=4)if(d[(y*k.width+z)*4+3]>120)A.push([z/q+hb.left-b.left,y/q+hb.top-b.top,z/k.width]);
  const max=innerWidth<760?520:760;while(A.length>max)A.splice(Math.random()*A.length|0,1);return A}
 function hit(i,q){const s=st[i];s.on=true;s.t=0;let A;try{A=points(i)}catch(e){A=[]}
  s.p=A.map(a=>{const an=R(6.283),f=R(1,.15);return{x:q.x,y:q.y,ex:q.x+Math.cos(an)*f*170+40,ey:q.y+Math.sin(an)*f*130,tx:a[0],ty:a[1],d:a[2]*.42+R(.12),z:R(1.9,1.1),c:R()}});s.out=false;
  for(let j=0;j<90;j++){const a=R(6.283),f=R(9,1.5);sparks.push({x:q.x,y:q.y,vx:Math.cos(a)*f,vy:Math.sin(a)*f,l:1,k:R(.030,.012),z:R(2.6,.8)})}
  rings.push({x:q.x,y:q.y,t:0},{x:q.x,y:q.y,t:-.12});flash=1;lis[i].classList.add('hit')}
 function undo(i){const s=st[i];s.on=false;lis[i].classList.remove('hit','formed');try{s.p=points(i).map(a=>({x:a[0],y:a[1],vx:R(1.4,-2.6),vy:R(1.6,-1.6),c:R(),z:R(1.8,1)}))}catch(e){s.p=null}s.out=true;s.t=0}
 const ease=t=>1-Math.pow(1-t,3),io=t=>t*t*(3-2*t);
 function draw(now){requestAnimationFrame(draw);if(!live){last=now;return}const dt=Math.min(.05,(now-last)/1000||.016),f=dt*60;last=now;const len=parseFloat(ps[1].style.strokeDasharray)||1,goal=cl(1-(parseFloat(ps[1].style.strokeDashoffset)||0)/len),o=v;
  v+=(goal-v)*(1-Math.exp(-dt*9));const dv=(v-o)/dt;spd+=(Math.abs(dv)-spd)*.12;if(Math.abs(dv)>.004)dir=Math.sign(dv);
  const b=steps.getBoundingClientRect(),oy=-b.top-60;cv.style.transform=`translate(${-PAD}px,${oy}px)`;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.translate(PAD,-oy);
  const L=v*len,at=l=>ps[1].getPointAtLength(cl(l,0,len)),q=at(L),n=lis.length;
  lis.forEach((_,i)=>{const h=(i+.5)/n-.004;if(!st[i].on&&v>=h)hit(i,at(((i+.5)/n)*len));else if(st[i].on&&v<h-.025)undo(i)});
  c.globalCompositeOperation='lighter';
  // tail follows the curve behind the comet
  const T=cl(150+spd*900,150,Math.min(460,H*.5)),N=34,sm=innerWidth<760?.62:1;
  for(let j=N;j>=1;j--){const t=j/N,l=L-dir*T*t;if(l<0||l>len)continue;const p=at(l),w=(1-t)*(1-t)*46*sm+5,fl=Math.sin(now*.013+j*1.7)*(2+t*7)*sm;c.globalAlpha=(1-t)*.62;c.drawImage(EMB,p.x+fl-w,p.y-w,w*2,w*2)}
  c.lineCap='round';for(let j=0;j<12;j++){const t0=j/12,l0=L-dir*T*.8*t0,l1=L-dir*T*.8*(t0+1/12);if(l1<0||l1>len)break;const a=at(l0),e=at(l1);c.globalAlpha=(1-t0)*.95;c.strokeStyle=t0<.3?'#fff3d8':t0<.6?'#ffb060':'#ff6a2b';c.lineWidth=(1-t0)*7*sm+.6;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.stroke()}
  // shed sparks
  for(let j=0;j<1+spd*16&&sparks.length<420;j++){const p=at(L-dir*R(26));sparks.push({x:p.x+R(6,-6)*sm,y:p.y+R(6,-6)*sm,vx:R(1.1,-1.1),vy:-dir*R(2.6,.5),l:1,k:R(.035,.014),z:R(2,.6)})}
  // head
  const pu=1+Math.sin(now*.017)*.06+flash*.9,hr=74*sm*pu;c.globalAlpha=1;c.drawImage(HOT,q.x-hr,q.y-hr,hr*2,hr*2);flash*=Math.pow(.88,f);
  // shock rings
  rings=rings.filter(r=>{r.t+=dt*1.25;if(r.t<0)return true;if(r.t>1)return false;const e=ease(r.t);c.globalAlpha=(1-r.t)*(1-r.t)*.8;c.strokeStyle='#ffb27a';c.lineWidth=(1-r.t)*5+.4;c.beginPath();c.ellipse(r.x,r.y,e*190*sm,e*150*sm,0,0,7);c.stroke();return true});
  sparks=sparks.filter(p=>{p.x+=p.vx*f;p.y+=p.vy*f;const k=Math.pow(.955,f);p.vx*=k;p.vy*=k;p.l-=p.k*f;if(p.l<=0)return false;c.globalAlpha=p.l;c.strokeStyle=p.l>.65?'#fff0d2':p.l>.35?'#ffa04a':'#ff5a1c';c.lineWidth=p.z;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*2.4,p.y-p.vy*2.4);c.stroke();return true});
  // titles, drawn in a few batches instead of one call per spark
  const ink=(col,al,L)=>{if(!L.length||al<=0)return;c.fillStyle=col;c.globalAlpha=al;c.beginPath();for(let i=0;i<L.length;i+=3)c.rect(L[i],L[i+1],L[i+2],L[i+2]);c.fill()};
  st.forEach((s,i)=>{if(!s.p||!s.p.length)return;s.t+=dt;
   if(s.out){const a=1-s.t/.7;if(a<=0){s.p=null;return}const g=[[],[]];for(const p of s.p){p.x+=p.vx*f;p.y+=p.vy*f;g[p.c>.5?0:1].push(p.x,p.y,p.z)}ink('#ffb27a',a,g[0]);ink('#ff6a2b',a,g[1]);return}
   const fade=1-cl((s.t-1.3)/.45);if(s.t>1.22)lis[i].classList.add('formed');if(fade<=0){s.p=null;return}const G=[[],[],[],[]],a=ease(cl(s.t/.42));
   for(const p of s.p){const g=io(cl((s.t-.26-p.d)/.62)),x=p.x+(p.ex-p.x)*a,y=p.y+(p.ey-p.y)*a+Math.sin(g*3.14)*-26,z=p.z*(g>.96?1:1.25);G[g>.96?0:g>.5?1:p.c>.6?2:3].push(x+(p.tx-x)*g-z/2,y+(p.ty-y)*g-z/2,z)}
   ink('#fff1e4',fade,G[0]);ink('#ffc58e',fade*.85,G[1]);ink('#ffc070',fade*.65,G[2]);ink('#ff6a2b',fade*.65,G[3])});
  c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 new IntersectionObserver(e=>{live=e[0].isIntersecting;cv.style.visibility=live?'visible':'hidden'},{rootMargin:'100px'}).observe(steps);
 new ResizeObserver(size).observe(steps);addEventListener('resize',size);document.fonts.ready.then(()=>{size();requestAnimationFrame(draw)});window.dgxComet={st,v:()=>v};
})();
