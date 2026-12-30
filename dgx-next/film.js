// The spaceship story, rendered in Blender and played frame by frame with the scroll.
(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){const x=document.querySelector('#crash');if(x)x.style.display='none';return}
 const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};
 const BASE=document.currentScript.src.replace(/film\.js.*/,'')+'seq/',cv=document.createElement('canvas'),c=cv.getContext('2d');cv.id='ship';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 const small=Math.min(screen.width,innerWidth)<760,mem=navigator.deviceMemory||8;
 // network queue: nearest section first, four files at a time
 let run=0;const Q=[];const pump=()=>{while(run<5&&Q.length){Q.sort((a,b)=>a.p()-b.p());const j=Q.shift();run++;j.go().finally(()=>{run--;pump()})}};
 class Seq{
  constructor(k,n,w,h,keep){Object.assign(this,{k,n,w,h,keep,blob:[],img:[],busy:new Set,pri:9,want:0});this.started=false}
  start(){if(this.started)return;this.started=true;const step=this.n>40?4:2,o=[];for(let s=step;s>=1;s/=2)for(let i=0;i<this.n;i+=s)if(!o.includes(i))o.push(i);o.forEach((i,r)=>Q.push({p:()=>this.pri*1000+r,go:()=>fetch(`${BASE}${this.k}/${String(i).padStart(3,'0')}.webp`).then(r=>r.ok?r.blob():null).then(b=>{if(b){this.blob[i]=b;if(this.keep)this.dec(i)}}).catch(()=>{})}));pump()}
  dec(i){if(this.img[i]||this.busy.has(i)||!this.blob[i])return;if(!this.keep&&this.busy.size>3)return;this.busy.add(i);const w=Math.round(Math.min(this.w,this.max||this.w)),opt=w<this.w?{resizeWidth:w,resizeHeight:Math.round(this.h*w/this.w),resizeQuality:'high'}:{};createImageBitmap(this.blob[i],opt).then(b=>{this.busy.delete(i);if(!this.keep&&Math.abs(i-this.want)>this.win+3){b.close();return}this.img[i]=b}).catch(()=>this.busy.delete(i))}
  near(i){for(let d=0;d<this.n;d++){if(this.img[i-d])return i-d;if(this.img[i+d])return i+d}return -1}
  focus(i){this.want=i;if(this.keep)return;const W=this.win=small||mem<6?7:12;for(let d=0;d<=W;d++){this.dec(Math.min(this.n-1,i+d));this.dec(Math.max(0,i-d))}for(const j in this.img)if(Math.abs(j-i)>W+2){this.img[j]&&this.img[j].close();delete this.img[j]}}
  free(){if(this.keep)return;for(const j in this.img)this.img[j]&&this.img[j].close();this.img=[]}
 }
 const A=new Seq('a',48,960,664,true),B=new Seq('b',54,1200,1070,false),C=new Seq('c',92,1280,720,false),D=new Seq('d',60,760,456,true),E=new Seq('e',54,860,1075,false),F=new Seq('f',30,600,200,true);
 A.max=small?460:900;D.max=small?320:560;F.max=small?300:600;let N=null;fetch(BASE+'noz.json').then(r=>r.json()).then(j=>N=j);
 let W,H,dpr,K={},ys=scrollY,last=0,q=1,slow=16,n=0,dirty=null,shown=true;
 const top=s=>{const e=$(s);return e.getBoundingClientRect().top+scrollY};
 function measure(){const v=$('#voyage').offsetHeight-H,cr=top('#crash'),ch=$('#crash').offsetHeight,st=top('#dock'),en=document.documentElement.scrollHeight-H;K={v:p=>v*p/3.3,cs:cr-H*.42,ce:cr+ch-H*.42,cl:top('#clients'),b0:st-H*.58,b1:st+H*.38,out:st+H*.62,en,e0:top('#contact')-H*.55,mob:W<=760||(W<=1200&&W/H<=1.65)}}
 function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6)*q;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';measure()}
 let lw=0,lh=0;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>120){lw=innerWidth;lh=innerHeight;size()}});lw=innerWidth;lh=innerHeight;size();new ResizeObserver(()=>measure()).observe(document.body);
 // draw between two frames so slow scrolling never steps
 function put(s,f,x,y,w,al=1,rot=0,loop=false){const h=w*s.h/s.w,i=Math.floor(f),t0=f-i,t=loop?t0:cl((t0-.34)/.32),g=j=>loop?((j%s.n)+s.n)%s.n:cl(j,0,s.n-1);let a=g(i),b=g(i+1);if(!s.img[a]){a=s.near(a);b=a}if(a<0||al<=.003)return;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha=al;c.drawImage(s.img[a],-w/2,-h/2,w,h);if(t>.04&&b!==a&&s.img[b]){c.globalAlpha=al*t;c.drawImage(s.img[b],-w/2,-h/2,w,h)}c.restore()}
 function fire(z,x,y,w,pow,t,al=1,rot=0){if(!z)return;const h=w*830/1200,ax=(z[0]-.5)*w,ay=(z[1]-.5)*h,dx=(z[2]-z[0])*w,dy=(z[3]-z[1])*h,L=Math.hypot(dx,dy)*pow,an=Math.atan2(dy,dx),f=(t*30)%30;const i=Math.floor(f),im=F.img[i]||F.img[F.near(i)];if(!im)return;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.translate(ax,ay);c.rotate(an);c.globalAlpha=al;c.globalCompositeOperation='lighter';const th=w*.150;c.drawImage(im,-L*.03,-th/2,L,th);c.restore()}
 const lerpN=(k,f,loop)=>{if(!N)return null;const a=N[k],i=Math.floor(f),t=f-i,p=a[loop?i%a.length:cl(i,0,a.length-1)],r=a[loop?(i+1)%a.length:cl(i+1,0,a.length-1)];return p.map((v,j)=>mix(v,r[j],t))};
 // path through [scroll,x,y,width] points, smooth in speed as well as position
 function path(P,y){let i=0;while(i<P.length-2&&P[i+1][0]<=y)i++;const a=P[i],b=P[i+1],t=cl((y-a[0])/(b[0]-a[0])),pa=P[i-1]||a,pb=P[i+2]||b,o=[];for(let j=1;j<4;j++){const d=b[0]-a[0],m0=i?(b[j]-pa[j])/(b[0]-pa[0])*d:0,m1=P[i+2]?(pb[j]-a[j])/(pb[0]-a[0])*d:0,t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1)}return o}
 const glow=(()=>{const g=document.createElement('canvas');g.width=g.height=256;const x=g.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);[[0,'rgba(255,255,255,1)'],[.1,'rgba(255,246,222,1)'],[.22,'rgba(255,190,100,.8)'],[.45,'rgba(255,100,38,.3)'],[1,'rgba(255,70,10,0)']].forEach(a=>r.addColorStop(...a));x.fillStyle=r;x.fillRect(0,0,256,256);return g})();
 const T0=performance.now();let vel=0;
 function frame(now){requestAnimationFrame(frame);const raw=now-last,dt=Math.min(50,raw||16);last=now;const y0=ys,sc=scrollY;ys=Math.abs(sc-ys)>H*4?sc:ys+(sc-ys)*(1-Math.exp(-dt/95));vel+=(Math.abs(ys-y0)/dt-vel)*.1;const t=now/1000,y=ys,k=K,m=k.mob,ph=W<=760;
  // load what comes next
  A.pri=y<k.v(1.6)?0:4;B.pri=1;F.pri=0;C.pri=y>k.v(1.2)?1:2;D.pri=3;E.pri=4;
  const act=[];
  const intro=ss(0,1,(now-T0-500)/2200);
  if(y<k.v(2.02)){const S=ph?1:m?.78:1,P=m?[[-1,.56,.60,.86*S],[k.v(.12),.57,.595,.88*S],[k.v(.55),.40,.70,.78*S],[k.v(.94),.30,.885,.60*S],[k.v(1.14),.34,.885,.60*S],[k.v(1.52),.50,.54,1.45*S],[k.v(2.02),1.9,.22,1.5*S]]:[[-1,.688,.285,.55],[k.v(.12),.692,.285,.56],[k.v(.52),.46,.50,.50],[k.v(.94),.185,.862,.345],[k.v(1.12),.215,.862,.345],[k.v(1.5),.50,.50,1.0],[k.v(2.02),1.62,.12,1.06]];let[x,yy,w]=path(P,y);x=mix(-.4,x,intro);yy=mix(yy+.12,yy,intro);act.push(()=>{const X=x*W,Y=yy*H+Math.sin(t*1.15)*Math.min(9,w*W*.011),w0=w*W,u=cl((y-k.v(1.12))/(k.v(1.98)-k.v(1.12))),bf=u*53,af=(t*24)%48,mixB=ss(0,.035,u);
     if(mixB<1){fire(lerpN('a',af,1),X,Y,w0,.75+vel*.16+Math.sin(t*31)*.025,t,1-mixB);put(A,af,X,Y,w0,1,0,true)}
     if(mixB>0){B.focus(Math.round(bf));fire(lerpN('b',bf),X,Y,w0,1.05+Math.sin(t*31)*.03,t,mixB);put(B,bf,X,Y,w0,mixB)}})}else if(B.img.length)B.free();
  if(y>k.v(.6))B.start();if(y>k.v(.95)&&y<k.v(2.1))B.focus(Math.round(cl((y-k.v(1.12))/(k.v(1.98)-k.v(1.12)))*53));
  if(y>k.v(1.7))C.start();
  const tau=cl((y-k.cs)/(k.ce-k.cs));
  if(y>k.cs-H*1.2&&y<k.ce+H*.6)C.focus(Math.round(ss2(tau)*91));else if(C.img.length)C.free();
  if(y>k.cs&&y<k.ce)act.push(()=>{const f=ss2(tau)*91,al=ss(0,.05,tau)*(1-ss(.86,1,tau)),asp=1280/720,s=Math.max(W/1280,H/720),w=1280*s,h=720*s;c.globalAlpha=al;c.fillStyle='#020203';c.fillRect(0,0,W,H);put(C,f,W/2+(W/H<.8?w*.17*(1-ss(.14,.35,tau)):0),H/2,w,al);
     const e=ss(.62,.985,tau);if(e>0){const b=$('#steps').getBoundingClientRect(),gx=b.left+(b.width<460?20:43),gy=b.top,x=mix(W*.52,gx,e)+Math.sin(e*Math.PI)*W*.09,yy=mix(H*.48,gy,e)-Math.sin(e*Math.PI)*H*.13,r=mix(150,74,e)*(ph?.62:1)*ss(.60,.72,tau)*(1+Math.sin(t*17)*.05);c.globalCompositeOperation='lighter';for(let j=9;j>=0;j--){const q=Math.max(0,e-j*.012),X=mix(W*.52,gx,q)+Math.sin(q*Math.PI)*W*.09,Y=mix(H*.48,gy,q)-Math.sin(q*Math.PI)*H*.13,z=r*(1-j*.085);c.globalAlpha=(j?.22:1);c.drawImage(glow,X-z,Y-z,z*2,z*2)}c.globalCompositeOperation='source-over'}});
  if(y>k.cs-H*2){D.start();E.start()}
  if(y>k.ce-H*.12&&y<k.b0+H*.35){const P=m?[[k.ce-H*.12,1.3,.50,.62],[k.ce+H*.42,.80,.86,.46],[k.b0-H*.35,.82,.87,.46],[k.b0+H*.35,.80,1.4,.46]]:[[k.ce-H*.12,-.2,.42,.34],[k.ce+H*.45,.262,.862,.235],[k.b0-H*.30,.285,.868,.235],[k.b0+H*.35,.30,1.45,.26]];const[x,yy,w]=path(P,y);act.push(()=>put(D,(t*20)%60,x*W+Math.sin(t*.6)*W*.006,yy*H+Math.sin(t*.9)*5,Math.max(w*W,ph?170:220),1,Math.sin(t*.7)*.03,true))}
  if(y>k.b0-H*.1&&y<k.out+H*.7){const P=m?[[k.b0-H*.1,1.8,.60,.95],[k.b0+H*.36,.53,.66,.96],[k.b1,.51,.64,.96],[k.b1+H*.14,.52,.61,.96],[k.out+H*.4,2.,-.02,1.3]]:[[k.b0-H*.1,1.5,.62,.60],[k.b0+H*.36,.53,.735,.47],[k.b1,.51,.72,.47],[k.b1+H*.14,.52,.69,.48],[k.out+H*.45,1.7,-.02,.95]];const[x,yy,w]=path(P,y),u=cl((y-k.b0-H*.26)/(k.b1-k.b0-H*.26)),f=u*53;E.focus(Math.round(f));act.push(()=>{const X=x*W,Y=yy*H+Math.sin(t*1.15)*5,w0=w*W,af=(t*24)%48,s=ss(.94,1,u);fire(lerpN('a',s>.5?af:0,1),X,Y,w0,mix(.22,.85+vel*.2,ss(.9,1,u)),t);if(s<1)put(E,f,X,Y-w0*335/1200,w0,1);if(s>0)put(A,af,X,Y,w0,s,0,true)})}else if(E.img.length)E.free();
  if(y>k.e0){const P=m?[[k.e0,-.7,.45,.8],[k.en,.52,.66,1.02],[k.en+9,.52,.66,1.02]]:[[k.e0,-.5,.40,.62],[k.en,.505,.80,.52],[k.en+9,.505,.80,.52]];const[x,yy,w]=path(P,y);act.push(()=>{const af=(t*24)%48,X=x*W,Y=yy*H+Math.sin(t*1.15)*7;fire(lerpN('a',af,1),X,Y,w*W,.75+vel*.16,t);put(A,af,X,Y,w*W,1,0,true)})}
  if(act.length||shown){c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);act.forEach(f=>f());c.globalAlpha=1;if(!!act.length!==shown){shown=!!act.length;cv.style.visibility=shown?'visible':'hidden'}}
  if(now-T0>5000&&raw<200){slow+=(dt-slow)*.05;if(++n>90&&slow>22&&q>.55){q-=.2;n=0;size()}}}
 // scroll to film time: steady approach, hold the bang, then ease through the slow motion
 function ss2(x){const h=29/91;return x<.36?mix(8/91,h,x/.36):h+(1-h)*Math.pow((x-.36)/.64,.92)}
 F.start();A.start();requestAnimationFrame(frame);window.dgxFilm={A,B,C,D,E,F,K:()=>K,y:()=>ys,q:()=>q,tau:()=>cl((ys-K.cs)/(K.ce-K.cs))};
})();
