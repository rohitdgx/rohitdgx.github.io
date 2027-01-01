(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],M='media/';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(calm)document.documentElement.classList.add('calm');
$$('[data-wa]').forEach(a=>{a.href='https://wa.me/919762743910?text='+encodeURIComponent("Hi DGX Studio, I'd like a test edit");a.target='_blank';a.rel='noopener'});
const LITE=(()=>{try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return /Intel|UHD|Iris|Mali|Adreno|PowerVR|Vega|Radeon\(TM\) Graphics|SwiftShader/i.test(n)}catch(e){return true}})();let Q=1,cap=2;const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
// keyframes: k(p,[[t,v],...]) with eased segments
const k=(p,f)=>{if(p<=f[0][0])return f[0][1];for(let i=1;i<f.length;i++)if(p<=f[i][0]){let t=(p-f[i-1][0])/(f[i][0]-f[i-1][0]);t=t*t*(3-2*t);return mix(f[i-1][1],f[i][1],t)}return f[f.length-1][1]};

/* ---------- smooth scroll ---------- */
gsap.registerPlugin(ScrollTrigger);
let lenis=null;
if(!calm&&window.Lenis){lenis=new Lenis({lerp:.09});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const goTo=h=>{const e=$(h);if(!e)return;lenis?lenis.scrollTo(e,{offset:h==='#top'?0:-20,duration:1.6}):e.scrollIntoView()};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(a.dataset.wa!==undefined)return;e.preventDefault();if(a.dataset.go)pick(a.dataset.go);goTo(a.getAttribute('href'))}));
addEventListener('scroll',()=>$('header').classList.toggle('solid',scrollY>40),{passive:true});

/* ---------- planets (WebGL spheres) ---------- */
function Planets(cv,srcs){
 const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;uniform vec4 b;varying vec2 v;void main(){v=a*1.35;gl_Position=vec4(b.xy+a*1.35*b.zw,0.,1.);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D t;uniform float rot,tilt,px,hot,al;uniform vec3 L,rim;
 vec2 uvOf(vec3 n){return vec2(atan(n.x,n.z)/6.2831853+rot,.5-asin(clamp(n.y,-1.,1.))/3.1415927);}
 void main(){float r=length(v);float inside=1.-smoothstep(1.-px*1.8,1.-px*.2,r);vec3 l=normalize(L);
 vec3 c=vec3(0.);
 {vec3 n=vec3(v/max(r,1.),sqrt(max(0.,1.-r*r)));float s=sin(tilt),o=cos(tilt);vec3 q=vec3(o*n.x+s*n.y,-s*n.x+o*n.y,n.z);
  vec2 u=uvOf(q);vec3 k=texture2D(t,u,-.6).rgb;float e=.0016;float h=dot(k,vec3(.33));
  float hx=dot(texture2D(t,u+vec2(e,0.)).rgb,vec3(.33))-h,hy=dot(texture2D(t,u+vec2(0.,e)).rgb,vec3(.33))-h;
  vec3 b=normalize(n+vec3(hx,hy,0.)*1.1);float d=dot(b,l),g0=dot(n,l);
  float lit=smoothstep(-.12,.95,d)*1.28*smoothstep(-.22,.12,g0);
  c=k*k*lit*1.25+k*lit*.25+k*.012;
  c+=hot*max(k-vec3(.30,.16,.16),0.)*vec3(1.5,1.1,.9);
  float f=pow(1.-n.z,3.);c+=rim*f*smoothstep(-.35,.7,g0)*1.1;}
 float g1=dot(normalize(vec3(v,.25)),l);float halo=exp(-max(r-1.,0.)*13.)*(1.-smoothstep(1.2,1.35,r))*smoothstep(-.5,.9,g1)*.55;
 vec3 outc=mix(rim*halo,c,inside);float a=mix(halo*max(rim.r,max(rim.g,rim.b)),1.,inside);gl_FragColor=vec4(outc*al,a*al);}`));
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.error(g.getShaderInfoLog(g.getAttachedShaders(P)[1]));return null}
 g.useProgram(P);const B=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,B);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
 g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 const U={};['b','rot','tilt','px','hot','al','L','rim'].forEach(n=>U[n]=g.getUniformLocation(P,n));
 const T=srcs.map(s=>{const o={ok:0,x:g.createTexture()};const i=new Image;i.onload=()=>{g.bindTexture(g.TEXTURE_2D,o.x);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,2);o.ok=1};i.src=s;return o});
 let W,H,part=1;
 return{size(f){if(f)part=f;W=cv.clientWidth;H=cv.clientHeight;const d=Math.min(Math.min(devicePixelRatio||1,1.6)*Q,Math.sqrt((LITE?9e5:2.4e6)/(W*H||1)))*part;cv.width=W*d;cv.height=H*d;g.viewport(0,0,cv.width,cv.height)},
 clear(){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)},
 draw(i,x,y,r,o){if(!T[i].ok||r<1||o.al<=.01||x+r*1.35<0||x-r*1.35>W||y-r*1.35>H||y+r*1.35<0)return;g.bindTexture(g.TEXTURE_2D,T[i].x);
  g.uniform4f(U.b,x/W*2-1,1-y/H*2,r/W*2,r/H*2);g.uniform1f(U.rot,o.rot%1);g.uniform1f(U.tilt,o.tilt||0);g.uniform1f(U.px,1/r);g.uniform1f(U.hot,o.hot||0);g.uniform1f(U.al,o.al);g.uniform3fv(U.L,o.L);g.uniform3fv(U.rim,o.rim);g.drawArrays(g.TRIANGLE_STRIP,0,4)}}}

/* ---------- sound: one edit is audible at a time ---------- */
const ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="on" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/></svg>';
let loud=null;
const hush=v=>{if(!v)return;v.muted=true;if(loud===v)loud=null;v.onhush&&v.onhush()};
const shout=v=>{if(loud&&loud!==v)hush(loud);loud=v;v.muted=false;v.volume=1};
function sndBtn(name,get){const b=document.createElement('button');b.type='button';b.className='snd';b.innerHTML=ICON+'<em></em>';
 b.paint=()=>{const v=get(),on=!!v&&!v.muted;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label','Sound for '+name);$('em',b).textContent=on?'Sound on':'Sound off'};return b}

/* ---------- star field ---------- */
const sc=$('#stars'),s2=sc.getContext('2d');let SW,SH,stars=[];
function starSize(){const d=Math.min(devicePixelRatio||1,LITE?1:1.5)*Math.max(Q,.75);SW=innerWidth;SH=innerHeight;sc.width=SW*d;sc.height=SH*d;s2.setTransform(d,0,0,d,0,0);if(!stars.length)for(let i=0;i<(SW<760?130:LITE?190:280);i++)stars.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random(),w:Math.random()<.16?1:0})}
let warp=0,drift=0;
function drawStars(dt){s2.clearRect(0,0,SW,SH);const v=.00001*dt+warp*dt*.000016,cx=SW/2,cy=SH/2,f=Math.max(SW,SH)*.5;
 s2.lineCap='round';for(const s of stars){const z0=s.z;s.z-=v*(.4+.6);if(s.z<=.04){s.z+=.96;s.x=Math.random()*2-1;s.y=Math.random()*2-1;continue}if(s.z>1){s.z-=.95;continue}
 const x=cx+s.x*f/s.z*.55,y=cy+s.y*f/s.z*.55-drift*(1-s.z)*30;if(x<0||x>SW||y<-40||y>SH+40)continue;const a=cl((1-s.z)*1.25+.12,0,.95),w=cl(1.7*(1-s.z)+.45,.5,2);
 s2.strokeStyle=s.w?`rgba(255,178,122,${a})`:`rgba(255,244,235,${a})`;s2.lineWidth=w;const zb=cl(z0+warp*dt*.00016,.04,1.2),x2=cx+s.x*f/zb*.55,y2=cy+s.y*f/zb*.55-drift*(1-s.z)*30;s2.beginPath();s2.moveTo(x,y);s2.lineTo(x2+.01,y2);s2.stroke()}}

/* ---------- voyage ---------- */
const stage=$('#stage'),PL=Planets($('#gl'),[0,1,2].map(i=>`assets/planet-${i}.jpg`)),P2=Planets($('#gl2'),['assets/planet-0.jpg']);
const sats=['real-estate','creator-hook-reel','apple-ui-finance','creator-yt-intro','brand-ad','realestate-talk','split-screen-mg','agency-results-reel','creator-tips','stoic-talking-head','local-business-ui'].map((n,i,a)=>{const e=document.createElement('div');e.className='sat';e.innerHTML=`<img src="assets/l-${n}.jpg" alt=""><video muted loop playsinline preload="none" poster="assets/l-${n}.jpg"></video><i></i><q>${ICON}</q>`;e.onclick=()=>openLB(n);$('#orbit').append(e);return{e,v:$('video',e),d:$('i',e),n,a:-.85-i/a.length*Math.PI*2,on:null}});
const c0=$('#c0'),stops=$$('.stop'),devs=$$('.dev');devs.forEach(d=>d.style.visibility='visible');
devs.forEach(d=>{const v=$('video',d),b=sndBtn(d.dataset.n,()=>v);v.addEventListener('volumechange',b.paint);b.onclick=()=>{if(v.muted){if(!v.src)v.src=v.dataset.src;shout(v);v.currentTime=0;v.play().catch(()=>hush(v))}else hush(v)};b.paint();d.append(b)});let W,H,mob,cw,ch;
const play=(v,on)=>{if(on&&v.paused){if(!v.src)v.src=v.dataset.src;const p=v.play();p&&p.catch(()=>{})}else if(!on&&!v.paused){v.pause();if(loud===v)hush(v)}};
sats.forEach(s=>s.v.dataset.src=`assets/l-${s.n}.mp4`);
function size(){starSize();W=stage.clientWidth;H=stage.clientHeight;mob=W<=760||(W<=1200&&W/H<=1.65);PL&&PL.size();P2&&P2.size();
 ch=mob?Math.min(W*.42,H*.2):Math.min(H*.32,W*.21);cw=ch*9/16;sats.forEach(s=>{s.e.style.width=cw+'px';s.e.style.height=ch+'px';s.e.style.borderRadius=cw*.11+'px'});
 devs.forEach((d,i)=>{let w,h;if(!d.classList.contains('wide')){h=mob?H*.52:Math.min(H*.74,W*.5);w=h*9/16}else{w=mob?Math.min(W*.88,H*.85):Math.min(W*.47,H*.98);h=w*9/16}d.w=w;d.h=h;d.style.width=w+'px';d.style.height=h+'px'});path()}
let mx=0,my=0,tx=0,ty=0;if(fine)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
const st={p:0},END=3.3;let live=true;
if(!calm)gsap.to(st,{p:END,ease:'none',scrollTrigger:{trigger:'#voyage',start:'top top',end:'bottom bottom',scrub:.5}});
const LA=[-.62,.5,.6],EM=[1,.5,.22];
let fast=false,orbOn=true;
function voyage(t){
 const p=st.p;mx+=(tx-mx)*.05;my+=(ty-my)*.05;const u=Math.min(H,W*.72);
 // planet one, with the reels in orbit
 const ax=W*k(p,mob?[[0,.5],[.95,.5]]:[[0,.70],[.95,.42]])-mx*14,ay=H*k(p,mob?[[0,.735],[.95,.5]]:[[0,.52],[.95,.5]])-my*10,cam=k(p,[[0,1],[.45,1.5],[.95,6]]),r=(mob?Math.min(W*.27,H*.19):u*.285)*cam,al=k(p,[[.55,1],[.92,0]]);
 if(PL){const big=(r>u*.52&&al>.03)||(p>1.12&&p<1.8)||(p>2.12&&p<2.85);if(big!==fast){fast=big;PL.size(big?.5:1)}PL.clear();
  const bx=W*k(p,[[.55,mob?.5:.56],[1,mob?.86:.93],[1.35,1.02],[1.75,1.9]]),br=u*k(p,[[.5,.004],[1,mob?.34:.42],[1.35,.6],[1.75,1.5]]);
  PL.draw(1,bx-mx*10,H*k(p,[[.55,.44],[1,.80],[1.75,1.15]]),br,{rot:t*.004,tilt:.3,L:[-.75,.45,.45],rim:[.55,.5,.5],al:k(p,[[.5,0],[.62,1]])});
  const cx=W*k(p,[[1.5,.47],[2,mob?.12:.1],[2.35,.02],[2.8,-.9]]),cr=u*k(p,[[1.45,.004],[2,.44],[2.35,.62],[2.8,1.5]]);
  PL.draw(2,cx-mx*10,H*k(p,[[1.5,.46],[2,.84],[2.8,1.1]]),cr,{rot:t*.005+.1,tilt:-.25,hot:1,L:[.7,.5,.5],rim:[1,.36,.12],al:k(p,[[1.45,0],[1.6,1]])});
  PL.draw(0,W*k(p,[[2.5,.54],[3,mob?.85:.9],[3.3,.94]])-mx*10,H*k(p,mob?[[2.5,.5],[3,.86],[3.3,.84]]:[[2.5,.45],[3,.2],[3.3,.16]]),u*k(p,[[2.45,.004],[3,.3],[3.3,.36]]),{rot:t*.006+.45,tilt:.4,L:[-.8,-.1,.5],rim:EM,al:k(p,[[2.45,0],[2.6,1]])});
  PL.draw(0,ax,ay,r,{rot:t*.0075,tilt:.24,L:LA,rim:EM,al});
 }
 const show=al>.01;if(show!==orbOn){orbOn=show;$('#orbit').style.transform=show?'none':'translate3d(-300vw,0,0)'}
 if(show){const R=(mob?Math.min(W*.44,H*.5):u*.52)*cam,F=H*1.9*Math.max(1,cam*.55),til=k(p,[[0,.30],[.9,.05]])+my*.05,rol=-.20+mx*.03,ct=Math.cos(til),stl=Math.sin(til),cr=Math.cos(rol),sr=Math.sin(rol);
  for(const s of sats){const a=s.a+t*.11+p*1.1,x=Math.cos(a)*R,z=Math.sin(a)*R,y2=z*stl,z2=z*ct,x3=x*cr-y2*sr,y3=x*sr+y2*cr,q=F/(F-z2);
   if(q<=0||q>3.9){s.e.style.transform='translate3d(-300vw,0,0)';s.f=-1;continue}const f=z2/R,vis=al*cl((3.9-q)/1.3);
   s.e.style.opacity=vis;s.e.style.zIndex=z2>0?30+Math.round(f*9):1+Math.round((f+1)*9);
   s.e.style.transform=`translate3d(${ax+x3*q-cw/2}px,${ay+y3*q-ch/2}px,0) perspective(900px) scale(${q*Math.pow(cam,.6)}) rotateY(${x/R*42}deg) rotateZ(${rol*22}deg)`;
   s.e.style.pointerEvents=f>0&&vis>.5?'auto':'none';s.d.style.opacity=cl(-f*.62+.12,0,.72);s.f=live&&vis>.3&&f>(s.on?.22:.62)?f+(s.on?1:0):-1}
  const top=sats.filter(s=>s.f>0).sort((a,b)=>b.f-a.f).slice(0,Math.min(1,cap));sats.forEach(s=>{const on=top.includes(s);if(on!==s.on){s.on=on;s.v.style.opacity=on?1:0}play(s.v,on)})}
 else sats.forEach(s=>play(s.v,0));
 // copy
 const h=k(p,[[.08,0],[.5,1]]);c0.style.opacity=1-h;c0.style.visibility=h>=1?'hidden':'visible';c0.style.transform=mob?`translateY(${-h*60}px)`:`translateY(calc(-50% - ${h*110}px))`;
 stops.forEach((s,i)=>{const q=p-(i+1),a=k(q,[[i?-.42:-.24,0],[i?-.14:-.02,1],[.2,1],[.42,i===2?1:0]]),y=k(q,[[-.36,90],[-.08,0],[.2,0],[.45,i===2?0:-90]]);s.style.visibility=a>.01?'visible':'hidden';s.style.opacity=a;s.style.transform=mob?`translateY(${y*.6}px)`:`translateY(calc(-50% + ${y}px))`;
  const d=devs[i],z=k(q,[[-.8,.05],[-.06,1],[.22,1.06],[.62,i===2?1.06:4.2]]),o=k(q,[[-.8,0],[-.62,1],[.36,1],[.56,i===2?1:0]]),side=i===1?-1:1;if(d.off!==(o<=.01)){d.off=o<=.01;d.inert=d.off;if(d.off){d.style.transform='translate3d(-300vw,0,0)';d.style.opacity=0}}
  if(o>.01){const x0=mob?W/2:W*(i===1?.285:.715),y0=mob?H*(i===2?.70:.64):H*.51,dx=mix(W*.5,x0,cl(z)),dy=mix(H*.45,y0,cl(z)),far=cl(z-1.06,0,4);
   d.style.opacity=o;d.style.transform=`translate3d(${dx-d.w/2+side*far*W*.22-mx*18}px,${dy-d.h/2+Math.sin(t*.8+i)*7-my*14}px,0) perspective(1400px) scale(${z}) rotateY(${-side*(mob?9:17)+mx*7+(1-cl(z))*side*50}deg) rotateX(${4-my*6}deg) rotateZ(${side*2.5}deg)`}
  play($('video',d),live&&o>.3)});
 warp=mix(warp,Math.abs(vel)*.9,.12)}
// wake the big videos up while nothing moves, so they start without a pause later
if(!calm)addEventListener('load',()=>devs.forEach((d,i)=>setTimeout(()=>{const v=$('video',d);if(!v.src){v.src=v.dataset.src;v.preload='auto'}if(v.paused){const q=v.play();q&&q.then(()=>{if(d.off&&loud!==v)v.pause()}).catch(()=>{})}},2600+i*700)));
let vel=0,lastY=scrollY,last=0,live2=false,slow=16,seen=0;
new IntersectionObserver(e=>{live=e[0].isIntersecting;if(!live){sats.forEach(s=>play(s.v,0));devs.forEach(d=>play($('video',d),0))}}).observe(stage);
new IntersectionObserver(e=>live2=e[0].isIntersecting).observe($('#contact'));
function frame(now){const dt=Math.min(50,now-last||16);last=now;slow=mix(slow,dt,.04);if(++seen>110&&(slow>21&&Q>.5||slow>30&&cap)){if(Q>.5)Q-=.25;cap=slow>30&&Q<=.5?0:1;seen=0;starSize();PL&&PL.size();P2&&P2.size();P3&&P3.size()}const y=scrollY;vel=mix(vel,(y-lastY)/dt*4,.2);lastY=y;drift=0;const t=now/1000+20;
 if(!live)warp=mix(warp,Math.abs(vel)*.35,.1);window.dgxCover||drawStars(dt);if(live)voyage(t);
 if(liveS||calm)system(t,dt);
 if(live2&&P2){const w=$('#gl2').clientWidth,h=$('#gl2').clientHeight,b=$('#contact').getBoundingClientRect(),q=cl(1-b.top/innerHeight,0,1.2),r=Math.max(w*.62,h*.55);P2.clear();P2.draw(0,w/2,h*.70+r+(1-Math.min(1,q))*160,r,{rot:t*.004+.2,tilt:.12,L:[0,.95,.42],rim:EM,al:1})}
 if(!calm)requestAnimationFrame(frame)}

/* ---------- work ---------- */
const works=`real-estate|Luxury real estate tour|Speed ramps, sound design|h|ads
game-founder-reel|Game founder reel|Talking head, motion graphics|v|talk
stoic-talking-head|Talking head reel|Kinetic captions|v|talk
startup-founders|Startup founders story|Cinematic grade, bold titles|s|talk
ford-dealer-reel|Car dealership reel|On location, captions|v|talk
apple-ui-finance|Fintech UI reel|Apple-style UI motion|v|saas
agency-results-reel|Agency results reel|Motion graphics, stats|v|ads
saas-launch|SaaS product launch|Launch film|h|saas
creator-hook-reel|Creator hook reel|Talking head, motion|v|talk
flight-app-promo|Flight app promo|App launch|h|saas
split-screen-mg|Split-screen reel|Motion graphics|v|talk
founder-talk|Founder story|Talking head, captions|h|talk
creator-yt-intro|YouTube creator intro|Talking head, graphics|v|talk
local-business-ui|Local business explainer|UI motion|v|saas
payments-launch|Payments product film|Fintech motion|h|saas
creator-explainer|Creator explainer|Talking head, graphics|v|talk
app-promo|App promo|UI animation|v|saas
ai-tools|AI tools explainer|Motion graphics|h|saas
brand-ad|Brand ad|Ecom product|v|ads
creator-tips|Creator tips reel|3D motion|v|talk
realestate-talk|Real estate, Dubai|Agent content|v|talk
ui-motion|UI motion promo|SaaS motion|h|saas
app-promo-2|App launch|Vertical UI motion|v|saas
ai-launch|AI brand launch|Brand motion|h|saas
ui-pinterest|App UI walkthrough|UI animation|h|saas`.split('\n').map(l=>l.split('|'));
const cats=[['all','All'],['talk','Talking head'],['saas','SaaS and UI'],['ads','Ads and promo']];let cat='all',all=false;const lb=$('#lb'),lv=$('#lb video');
cats.forEach(([id,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.c=id;b.onclick=()=>pick(id);$('#chips').append(b)});
const mute=['ai-launch','ui-pinterest'],lbs=sndBtn('this edit',()=>lv);$('#lbx').before(lbs);lbs.onclick=()=>{lv.muted=!lv.muted;if(!lv.muted)lv.volume=1};lv.addEventListener('volumechange',lbs.paint);
function openLB(id){const w=works.find(w=>w[0]===id);if(!w)return;hush(loud);lv.src=M+id+'.mp4';$('#lbt').textContent=w[1];lbs.hidden=mute.includes(id);lb.showModal();lenis&&lenis.stop();lv.muted=false;lv.volume=1;lbs.paint();lv.play().catch(()=>{})}
function pick(c){cat=c;all=false;draw()}
function draw(){$$('#chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));const L=works.filter(w=>cat==='all'||w[4]===cat),S=all?L:L.slice(0,12);hush(loud);$('#grid').replaceChildren(...S.map(w=>{const c=document.createElement('div');c.className='w';c.style.setProperty('--ar',w[3]==='v'?.62:w[3]==='s'?1.3:1.7);c.innerHTML=`<button type="button" class="open" aria-label="Watch ${w[1]}"><img src="${M+w[0]}.jpg" alt="" loading="lazy"><span>${w[1]}<small>${w[2]}</small></span></button>`;let v,over=false;
 const mk=()=>{if(v)return;v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=M+w[0]+'.mp4';v.style.opacity=0;v.onplaying=()=>{v.style.opacity=1;c.classList.remove('wait')};v.onhush=()=>{c.classList.remove('wait');if(!over)v.pause()};$('img',c).after(v);if(b)v.addEventListener('volumechange',b.paint)};
 const b=mute.includes(w[0])?null:sndBtn(w[1],()=>v);
 if(b){b.onclick=()=>{mk();if(v.muted){c.classList.add('wait');shout(v);v.currentTime=0;v.play().catch(()=>hush(v))}else hush(v)};b.paint();c.append(b)}
 if(fine&&!calm){c.onpointerenter=()=>{over=true;mk();play(v,1)};c.onpointerleave=()=>{over=false;if(v&&loud!==v)v.pause()}}
 new IntersectionObserver(e=>{if(!e[0].isIntersecting&&v&&loud===v){over=false;hush(v)}}).observe(c);
 $('.open',c).onclick=()=>openLB(w[0]);return c}));
 const m=$('#more');m.hidden=L.length<=S.length;m.style.display=m.hidden?'none':'';m.textContent=`Show all ${L.length}`;ScrollTrigger.refresh()}
$('#more').onclick=()=>{all=true;draw()};$('#lbx').onclick=()=>lb.close();lb.onclick=e=>{if(e.target===lb)lb.close()};lb.onclose=()=>{lv.pause();lv.removeAttribute('src');lv.load();lenis&&lenis.start()};

/* ---------- clients ---------- */
$('#cl').innerHTML=`daviefogarty|Davie Fogarty|515K followers|Shark Tank Australia judge and founder of The Oodie.|client-davie.jpg
manavpod|Manav Golecha|204K followers|Host of The Manav Podcast on AI, tech and funding.|client-manav.jpg
drmayankofficial|Dr Mayank Singh|161K followers|Hair transplant surgeon, founder of Crown Hair Transplantation.|client-mayank.jpg
moksh.vasant|Moksh Vasant|138K followers|Founder and CEO of Meteoric Boost.|client-moksh.jpg
jasonfladlien|Jason Fladlien|136K followers|Entrepreneur behind $1B+ in sales, author of One To Many.|client-jason.jpg
x:AnthonyEclipse|Eclipse|69.4K on X|Ex-firefighter who built an 8-figure ecom business.|client-eclipse.jpg
imzispoms|Zispoms|200K+ across socials|New York football creator.|client-zispoms.jpg
shauryakajaria|Shaurya Kajaria|400M+ game downloads|Scaling Funcell Games, the studio behind Pawn to Don.|client-shaurya.jpg
theempirelabs|Empire Lab|25K followers|Video content agency across the UAE and North America.|client-empirelabs.jpg
vaidant.jain|Vaidant Jain|24.9K followers|Entrepreneur and founder of Fries Media.|client-vaidant.jpg
meteoric.boost|Meteoric Boost|Agency partner|Personal branding studio for the top 0.1% of founders.|client-meteoric.jpg
mohddish_m|Mohddish|Creative director|Creative direction and films at Meteoric Boost.|client-mohddish.jpg`.split('\n').map(l=>{const[h,n,f,d,a]=l.split('|'),x=h.startsWith('x:');return`<a href="https://${x?'x.com/'+h.slice(2):'www.instagram.com/'+h+'/'}" target="_blank" rel="noopener"><div class="av">${a.includes('.')?`<img src="${M+a}" alt="" loading="lazy">`:a}</div><h3>${n}</h3><b>${f}</b><p>${d}</p></a>`}).join('');

/* ---------- client system: discs orbiting a planet in 3D, drag to spin ---------- */
const sys=$('#sys'),P3=Planets($('#gl3'),['assets/planet-2.jpg']),who=$('#who');let sW,sH,yaw=0.94,pit=-.22,vy=0,liveS=false,drag=null,hov=null,front=null;
const discs=$$('#cl a').map((a,i,L)=>{const e=document.createElement('a');e.className='disc';e.href=a.href;e.target='_blank';e.rel='noopener';e.tabIndex=-1;e.draggable=false;const f=$('.av',a).innerHTML.replace('loading="lazy"','draggable="false"');e.innerHTML=`<s></s><s></s><s></s><s></s><u>${f}</u>`;
 /* Moksh takes the front spot */i=i===3?9:i===9?3:i;const y=1-(i+.5)/L.length*2,rr=Math.sqrt(1-y*y),t=i*2.39996;sys.append(e);e.onpointerenter=()=>{if(fine)hov=e};e.onpointerleave=()=>{hov=null};e.onclick=v=>{if(drag&&drag.m>6||moved)v.preventDefault()};
 return{e,n:$('h3',a).textContent,f:$('b',a).textContent,x:Math.cos(t)*rr,y:y*.8,z:Math.sin(t)*rr}});
let moved=false;
sys.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};moved=false});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>6)moved=true;vy=dx*.006;yaw+=vy;if(e.pointerType==='mouse')pit=cl(pit+dy*.003,-.7,.5);drag.x=e.clientX;drag.y=e.clientY});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>drag=null));
new IntersectionObserver(e=>liveS=e[0].isIntersecting).observe(sys);
function sysSize(){sW=sys.clientWidth;sH=sys.clientHeight;P3&&P3.size()}
function system(t,dt){if(!drag){vy*=.95;yaw+=vy+(hov?0:.00022*dt)}
 const R=Math.min(sW*.40,sH*.41),D=R*.42,F=R*4,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);let best=null,bz=-9;
 if(P3){P3.clear();P3.draw(0,sW/2,sH/2,R*.52,{rot:t*.012-yaw/6.2832,tilt:.2,hot:1,L:[-.6,.55,.55],rim:[1,.4,.14],al:1})}
 for(const d of discs){const x=d.x*cy+d.z*sy,z0=-d.x*sy+d.z*cy,y=d.y*cp-z0*sp,z=d.y*sp+z0*cp,q=F/(F-z*R),on=hov===d.e;if(on&&(z<.05||drag||Math.abs(vy)>.004))hov=null;if(z>bz){bz=z;best=d}
  d.e.style.width=d.e.style.height=D+'px';d.e.style.zIndex=z>0?20+Math.round(z*9):1+Math.round((z+1)*8);d.e.style.filter=z<.1?`brightness(${cl(.62+z*.4,.25,1)})`:'';
  d.e.style.transform=`translate3d(${sW/2+x*R*q-D/2}px,${sH/2-y*R*q-D/2+Math.sin(t*.9+d.x*9)*4}px,0) perspective(600px) scale(${q*(on?1.18:1)}) rotateY(${on?0:x*52}deg) rotateX(${on?0:y*30}deg)`}
 const w=discs.find(d=>d.e===hov)||best;if(w!==front){front=w;who.innerHTML=`<b>${w.n}</b><span>${w.f}</span>`}}

/* ---------- route ---------- */
const steps=$('#steps'),ps=$$('#steps path'),lis=$$('#steps li'),probe=$('.probe');let PLn=0;
function path(){const h=steps.offsetHeight,w=mob?40:86,n=lis.length,s=h/n;let d=`M${w/2},0`;for(let i=0;i<n;i++){const x=i%2?6:w-6,y=s*(i+.5),y0=i?s*i:0;d+=i?` S${x},${y-s*.32} ${x},${y}`:` C${w/2},${s*.2} ${x},${s*.2} ${x},${y}`}d+=` S${w/2},${h-s*.15} ${w/2},${h}`;ps.forEach(p=>p.setAttribute('d',d));PLn=ps[1].getTotalLength();ps[1].style.strokeDasharray=PLn;route(rp)}
let rp=calm?1:0;function route(v){rp=v;const q=ps[1].getPointAtLength(PLn*v);ps[1].style.strokeDashoffset=PLn*(1-v);probe.style.transform=`translate(${q.x}px,${q.y}px)`;lis.forEach((l,i)=>l.classList.toggle('on',calm||v>(i+.22)/lis.length))}

if(!fine)$('#work .sub').textContent='Tap any edit to watch it with sound.';size();sysSize();draw();ScrollTrigger.create({trigger:steps,start:'top 62%',end:'bottom 58%',scrub:true,onUpdate:s=>route(s.progress)});
if(!calm)$$('#work .head,#clients .head,#studio .big,#faq h2').forEach(e=>gsap.from(e,{y:70,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 88%'}}));
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(innerWidth!==SW||Math.abs(innerHeight-SH)>120){size();sysSize();ScrollTrigger.refresh()}},150)});
document.fonts&&document.fonts.ready.then(()=>{path();ScrollTrigger.refresh()});
window.__v=p=>{st.p=p};
if(calm)setTimeout(()=>frame(performance.now()),900);else requestAnimationFrame(frame);
})();
