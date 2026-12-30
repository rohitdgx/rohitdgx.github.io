// The ship follows the page: positions are keyed to scroll, then smoothed so it always glides.
import {T,build,pose,optimise,cl,mix} from './ship.js?v=4';
import {makeCrash,addChutes,story} from './story.js?v=4';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=s=>document.querySelector(s);
if(!calm)(async()=>{
 await Promise.all([document.fonts.load('800 100px Archivo'),new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}))]);
 const logo=new Image;logo.src='media/dgx-logo.png';await logo.decode().catch(()=>{});
 const cv=document.createElement('canvas');cv.id='ship';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 let r;try{r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){cv.remove();return}
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const S=optimise(build(r,logo.naturalWidth?logo:null)),X=makeCrash(r,S);addChutes(S);let full=false,tau=0;const A=1.45;let W,H,cw,ch,keys=[],q=1;
 const top=s=>{const e=$(s);return e?e.getBoundingClientRect().top+scrollY:0};
 // k: [scroll, x, y, width, yaw, jump]   x/y are the ship's centre in screen fractions, width is a fraction of the screen
 function path(){const L=$('#voyage').offsetHeight-H,v=p=>L*p/3.3,mob=W<=760||(W<=1200&&W/H<=1.65),K=[];const add=(y,x,yy,s,w=-.35,j=0)=>K.push([y,x,yy,s,w,j]);
  if(mob){const s=W<=760?1:.72;add(v(0),.56,.595,.70*s,-.3);add(v(.1),.6,.59,.72*s,-.35);add(v(.5),1.7,.3,1.15*s,-.7);add(v(.5),-.7,.9,.7*s,-.2,1);add(v(.92),.30,.88,.54*s,-.35);add(v(1.14),.36,.88,.54*s,-.3);add(v(1.55),.5,.55,1.35*s,-1.02);add(v(1.93),.68,.88,.54*s,-.4);add(v(2.14),.72,.88,.54*s,-.35);add(v(2.52),1.7,.5,.9*s,-.6);add(v(2.52),-.7,.5,.6*s,-.2,1);add(v(2.93),.74,.40,.42*s,-.35);add(v(3.3),.78,.39,.42*s,-.3)}
  else{add(v(0),.685,.30,.47,-.32);add(v(.08),.70,.30,.48,-.36);add(v(.5),1.55,.02,.95,-.75);add(v(.5),-.45,.62,.6,-.15,1);add(v(.9),.19,.87,.29,-.38);add(v(1.14),.23,.87,.29,-.30);add(v(1.55),.50,.52,1.02,-1.05);add(v(1.92),.79,.86,.31,-.45);add(v(2.14),.82,.86,.31,-.35);add(v(2.52),1.5,.30,.62,-.7);add(v(2.52),-.45,.95,.6,-.15,1);add(v(2.92),.17,.905,.26,-.38);add(v(3.3),.22,.905,.26,-.3)}
  const cr=top('#crash'),crH=$('#crash').offsetHeight,stt=top('#studio');cs=cr-H*.45;ce=cr+crH-H*.5;f0=ce;b0=stt-H*.62;b1=stt-H*.12;const wk=top('#work'),c=top('#clients'),pr=top('#process'),fq=top('#faq'),en=top('#contact'),mx=document.documentElement.scrollHeight-H;
  add(wk-H*.35,1.5,.35,.5,-.6);add(c-H*.55,1.5,.35,.5,-.3);add(c-H*.55,-.45,.7,.5,-.2,1);
  if(mob){add(c+H*.05,.28,.91,.42,-.35);add(c+H*.2,.34,.91,.42,-.3);add(c+H*.75,1.6,.2,.5,-.5);add(ce-H*.1,1.6,.2,.5);add(ce-H*.1,-.6,.5,.6,-.1,1);add(ce+H*.35,.80,.90,.46,-.1);add(b0-H*.3,.80,.90,.46,-.1);add(b0+H*.06,.60,.34,.66,-.3);add(b1,.60,.155,.60,-.34);add(stt+H*.22,1.6,.5,1,-.6);add(stt+H*.24,1.6,.5,1);add(en-H*.9,1.6,.6,.6);add(en-H*.9,-.7,.5,.8,-.2,1);add(mx,.5,.66,.86,-.35)}
  else{add(c+H*.02,.20,.88,.27,-.38);add(c+H*.12,.22,.88,.27,-.34);add(c+H*.75,1.45,.5,.45,-.6);add(ce-H*.1,1.45,.2,.45);add(ce-H*.1,-.35,.5,.42,-.1,1);add(ce+H*.4,.262,.845,.29,-.1);add(b0-H*.25,.275,.845,.29,-.1);add(b0+H*.12,.80,.40,.44,-.3);add(b1,.81,.30,.44,-.34);add(b1+H*.10,.81,.27,.44,-.36);add(b1+H*.55,1.6,.2,.9,-.7);add(fq-H*.55,1.6,.3,.5);add(fq-H*.55,-.4,.4,.4,-.2,1);add(fq+H*.02,.19,.62,.33,-.38);add(fq+H*.15,.21,.60,.33,-.34);add(en-H*.45,1.5,.2,.6,-.6);add(en-H*.45,-.45,.3,.7,-.2,1);add(mx,.5,.815,.43,-.34)}
  K.sort((a,b)=>a[0]-b[0]||a[5]-b[5]);keys=K}
 let hi=false,sf=0,cs=0,ce=1,f0=0,b0=1,b1=2;function size(){W=innerWidth;H=innerHeight;raster();path()}
 function raster(){const mobile=W<=760;cw=Math.round(Math.min(W*(mobile?(hi?1.35:.8):(hi?1.02:.5)),2600));ch=Math.round(cw/A);cv.style.width=cw+'px';cv.style.height=ch+'px';
  const d=Math.min(devicePixelRatio||1,2)*q,px=cw*d,maxPx=hi?2400:1800;r.setPixelRatio(d*Math.min(1,maxPx/px));r.setSize(cw,ch,false)}
 let lw=0,lh=0;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>120){lw=innerWidth;lh=innerHeight;size()}});lw=innerWidth;lh=innerHeight;size();new ResizeObserver(()=>path()).observe(document.body);
 const spin=y=>{const L=($('#voyage').offsetHeight-H)/3.3,f=(a,b)=>{const t=cl((y/L-a)/(b-a));return t*t*(3-2*t)};return 6.28318*(f(1.18,1.52)+f(2.18,2.5))};let roll=0;
 function at(y){let i=0,j=0;while(i<keys.length-1&&keys[i+1][0]<=y){i++;if(keys[i][5])j++}const a=keys[i],b=keys[i+1];if(!b||b[5])return{x:a[1],y:a[2],s:a[3],w:a[4],j};let t=cl((y-a[0])/(b[0]-a[0]||1));t=t*t*(3-2*t);return{x:mix(a[1],b[1],t),y:mix(a[2],b[2],t),s:mix(a[3],b[3],t),w:mix(a[4],b[4],t),j}}
 await (r.compileAsync?r.compileAsync(S.sc,S.cam):0);
 const g0=at(scrollY),c={x:-.5,y:.62,s:.5,w:-.2,j:g0.j,vx:0,vy:0};let last=performance.now(),ls=scrollY,pw=.8,slow=16,n=0,vis=true,T0=last;
 function frame(now){const raw=now-last,dt=Math.min(50,raw||16);last=now;const sc=scrollY,sv=Math.abs(sc-ls)/dt;ls=sc;const g=at(sc),off=.5+c.s*.5;
  let tx=g.x,ty=g.y,ts=g.s,tw=g.w,k=1-Math.exp(-dt/150);
  if(g.j!==c.j){const right=g.j>c.j;tx=right?1.75:-.75;ty=c.y;ts=c.s;tw=c.w;k=1-Math.exp(-dt/210);if(right?c.x>1+c.s*.45:c.x<-c.s*.45){c.j=g.j;c.x=right?-.42:1.42;c.y=ty=g.y;c.s=g.s;c.w=g.w}}
  const px=c.x,py=c.y;c.x=mix(c.x,tx,k);c.y=mix(c.y,ty,k);c.s=mix(c.s,ts,k);c.w=mix(c.w,tw,k*.8);
  const vx=(c.x-px)/dt*16,vy=(c.y-py)/dt*16;c.vx=mix(c.vx,vx,.12);c.vy=mix(c.vy,vy,.12);pw=mix(pw,cl(.38+Math.abs(c.vx)*42+sv*.12,.3,1.15),.08);
  roll=mix(roll,spin(sc),1-Math.exp(-dt/140));if(sc>cs&&sc<ce){tau=mix(tau,(sc-cs)/(ce-cs),1-Math.exp(-dt/120));if(!full){full=true;tau=(sc-cs)/(ce-cs)>.5?1:0;cv.style.transform='none';cv.style.width=W+'px';cv.style.height=H+'px';r.setPixelRatio(Math.min(devicePixelRatio||1,1.5)*q*Math.min(1,1500/W));r.setSize(W,H,false);cv.style.visibility='visible'}
   X.render(tau,now/1000,W,H,document.querySelector('#steps').getBoundingClientRect(),q);slow=mix(slow,dt,.05);if(++n>50&&slow>24&&q>.5){q-=.2;n=0;full=false}requestAnimationFrame(frame);return}
  if(full){full=false;X.release();raster();vis=false}
  const t=now/1000,sW=c.s*W,on=c.x*W+sW*.6>0&&c.x*W-sW*.6<W;
  const want=hi?c.s>(W<=760?.82:.52):c.s>(W<=760?.9:.58);if(want!==hi){hi=want;raster()}
  if(on){if(!vis){vis=true;cv.style.visibility='visible'}const z=sW/cw,bob=Math.sin(t*1.3)*Math.min(9,sW*.012);cv.style.transform=`translate3d(${c.x*W-cw/2}px,${c.y*H-ch/2+bob}px,0) scale(${z})`;
   pose(S,t,{yaw:c.w+cl(c.vx*6,-.25,.35),pitch:cl(-c.vy*13*(H/W),-.38,.38)+.045,roll:cl(c.vx*9,-.32,.32)+.07+roll,power:pw});story(S,t,{fall:sc>=f0&&sc<b0+1?1:sc<f0?0:1-cl((sc-b0)/(b1-b0)),on:sc>=f0&&sc<b1+2,ship:sc<f0||sc>=b0-H*.35});if(q>.6&&++sf%4===0)r.shadowMap.needsUpdate=true;r.render(S.sc,S.cam);
   if(now-T0>2500){slow=mix(slow,dt,.05);if(++n>80&&slow>21&&q>.5){q-=.17;n=0;size()}}}
  else if(vis){vis=false;cv.style.visibility='hidden'}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);window.dgxShip={info:r.info,c,q:()=>q,at}
})();
