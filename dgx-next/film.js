// The spaceship story: Blender renders played as hardware-decoded video, driven by the scroll.
(()=>{
 const $=s=>document.querySelector(s);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){for(const s of['#crash','#dock'])if($(s))$(s).style.display='none';return}
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10)},BASE=document.currentScript.src.replace(/film\.js.*/,'')+'film/';
 const layer=document.createElement('div');layer.id='film';layer.setAttribute('aria-hidden','true');document.body.append(layer);
 // files are fetched whole, one after another, so playback never waits for the network
 const Q=[];let run=0;const pump=()=>{while(run<2&&Q.length){const j=Q.shift();run++;fetch(BASE+j.k+'.mp4?v=1').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{j.v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));j.v.load();j.v.addEventListener('loadeddata',()=>{const p=j.v.play();p&&p.then(()=>{if(!j.on&&!j.loop){j.v.pause();j.v.currentTime=0}j.warm&&j.warm(0)}).catch(()=>{})},{once:true})}).catch(()=>{}).finally(()=>{run--;pump()})}};
 const vid=loop=>{const v=document.createElement('video');v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute('playsinline','');v.loop=loop;v.preload='auto';v.disablePictureInPicture=true;return v};
 // follow a target time: play forward at whatever speed closes the gap, seek only to go back
 function chase(v,T){if(v.readyState<2)return;T=cl(T,0,v.duration-.03);const e=T-v.currentTime;if(e>.014){if(e>1.6){if(!v.seeking)v.currentTime=T;return}const r=cl(e*7.5,.12,4);if(Math.abs(r-v.playbackRate)>v.playbackRate*.1)v.playbackRate=r;if(v.paused)v.play().catch(()=>{if(!v.seeking)v.currentTime=T})}else{if(!v.paused)v.pause();if(e<-.03&&!v.seeking)v.currentTime=T}}
 // see-through video: colour on top, transparency below, joined on the graphics chip
 class Actor{
  constructor(k,w,h,cx,cy,span,loop){Object.assign(this,{k,w,h,cx,cy,span,loop});this.v=vid(loop);this.on=false;this.t=-1;this.op=-1;const c=this.c=document.createElement('canvas');c.width=w;c.height=h;c.style.transformOrigin='0 0';c.style.visibility='hidden';layer.append(c);
   const g=this.g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!g)return;const s=(t,q)=>{const o=g.createShader(t);g.shaderSource(o,q);g.compileShader(o);g.attachShader(p,o)},p=g.createProgram();
   s(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}');s(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(u.x,.5+u.y*.498)).rgb;float a=texture2D(t,vec2(u.x,u.y*.498)).r;a=clamp((a-.012)*1.03,0.,1.);gl_FragColor=vec4(min(c,vec3(max(a,.0)))*step(.004,a),a);}');
   g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
   if('requestVideoFrameCallback'in HTMLVideoElement.prototype){this.rv=true;const f=()=>{this.fresh=true;this.v.requestVideoFrameCallback(f)};this.v.requestVideoFrameCallback(f)}}
  load(){if(this.q)return;this.q=true;Q.push(this);pump()}
  show(x,y,w,op=1,T=null,rot=0){const v=this.v,g=this.g;if(!g)return;if(this.loop){if(v.paused&&v.readyState>1)v.play().catch(()=>{})}else chase(v,T);
   if(v.readyState>1&&(this.rv?this.fresh:v.currentTime!==this.t)){this.t=v.currentTime;this.fresh=false;g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLES,0,3);this.ready=true}
   if(!this.ready)return;const k=w*this.span/this.w,X=x-this.w*this.cx*k,Y=y-this.h*this.cy*k;this.c.style.transform=`translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${k.toFixed(5)})`+(rot?` rotate(${rot.toFixed(4)}rad)`:'');if(Math.abs(op-this.op)>.004){this.op=op;this.c.style.opacity=op}if(!this.on){this.on=true;this.c.style.visibility='visible'}}
  warm(T=0){const v=this.v;if(this.loop||v.readyState<2)return;chase(v,T);if(this.fresh||(!this.ready&&!this.rv)){this.fresh=false;this.g.texImage2D(this.g.TEXTURE_2D,0,this.g.RGBA,this.g.RGBA,this.g.UNSIGNED_BYTE,v);this.g.drawArrays(this.g.TRIANGLES,0,3);this.ready=true}}
  hide(keep){if(this.on){this.on=false;this.c.style.visibility='hidden'}if(!keep&&!this.v.paused&&this.ready)this.v.pause()}
 }
 const A=new Actor('a',1350,684,.6,.5,1.5,true),B=new Actor('b',1290,790,.6,.5,1.5,false),D=new Actor('d',800,480,.5,.5,1,true),E=new Actor('e',1020,896,.6,.70,1.5,false);
 const C={k:'c',v:vid(false)};C.v.className='crash';layer.prepend(C.v);
 const orb=document.createElement('i'),tail=document.createElement('i');orb.className='orb';tail.className='orb t';layer.append(tail,orb);
 A.load();
 let W,H,K={},ys=scrollY,last=0,cOn=false,oOn=false;const top=s=>$(s).getBoundingClientRect().top+scrollY;
 function measure(){W=innerWidth;H=lh;const v=$('#voyage').offsetHeight-H,cr=top('#crash'),ch=$('#crash').offsetHeight,st=top('#dock'),en=document.documentElement.scrollHeight-H,sb=$('#steps').getBoundingClientRect();K={v:p=>v*p/3.3,cs:cr-H*.42,ce:cr+ch-H*.42,b0:st-H*.58,b1:st+H*.38,out:st+H*.62,en,e0:top('#contact')-H*.55,m:W<=760||(W<=1200&&W/H<=1.65),gx:sb.left+(sb.width<460?20:43),gy:sb.top+scrollY};
  const asp=1280/720,h=Math.max(H,W/asp),w=h*asp;C.w=w;C.v.style.width=w+'px';C.v.style.height=h+'px';C.x=(W-w)/2;C.y=(H-h)/2;paths()}
 let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>120){lw=innerWidth;lh=innerHeight;measure()}});
 let P={};function paths(){const k=K,m=k.m,S=W<=760?1:m?.78:1;P={
   a:m?[[-1,.56,.60,.86*S],[k.v(.12),.57,.595,.88*S],[k.v(.55),.40,.70,.78*S],[k.v(.94),.30,.885,.60*S],[k.v(1.14),.34,.885,.60*S],[k.v(1.52),.50,.54,1.45*S],[k.v(2.02),1.9,.22,1.5*S]]:[[-1,.688,.285,.55],[k.v(.12),.692,.285,.56],[k.v(.52),.46,.50,.50],[k.v(.94),.185,.862,.345],[k.v(1.12),.215,.862,.345],[k.v(1.5),.50,.50,1.0],[k.v(2.02),1.62,.12,1.06]],
   d:m?[[k.ce-H*.12,1.3,.50,.62],[k.ce+H*.42,.80,.86,.46],[k.b0-H*.35,.82,.87,.46],[k.b0+H*.35,.80,1.4,.46]]:[[k.ce-H*.12,-.2,.42,.34],[k.ce+H*.45,.262,.862,.235],[k.b0-H*.30,.285,.868,.235],[k.b0+H*.35,.30,1.45,.26]],
   e:m?[[k.b0-H*.1,1.8,.60,.95],[k.b0+H*.36,.53,.66,.96],[k.b1,.51,.64,.96],[k.b1+H*.14,.52,.61,.96],[k.out+H*.4,2.,-.02,1.3]]:[[k.b0-H*.1,1.5,.62,.60],[k.b0+H*.36,.53,.735,.47],[k.b1,.51,.72,.47],[k.b1+H*.14,.52,.69,.48],[k.out+H*.45,1.7,-.02,.95]],
   z:m?[[k.e0,-.7,.45,.8],[k.en,.52,.66,1.02],[k.en+9,.52,.66,1.02]]:[[k.e0,-.5,.40,.62],[k.en,.505,.80,.52],[k.en+9,.505,.80,.52]]}}
 function path(P,y){let i=0;while(i<P.length-2&&P[i+1][0]<=y)i++;const a=P[i],b=P[i+1],t=cl((y-a[0])/(b[0]-a[0])),pa=P[i-1]||a,pb=P[i+2]||b,o=[];for(let j=1;j<4;j++){const d=b[0]-a[0],m0=i?(b[j]-pa[j])/(b[0]-pa[0])*d:0,m1=P[i+2]?(pb[j]-a[j])/(pb[0]-a[0])*d:0,t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1)}return o}
 measure();let mt=0;new ResizeObserver(()=>{clearTimeout(mt);mt=setTimeout(measure,60)}).observe(document.body);
 let T0=0,intro=0;
 function frame(now){requestAnimationFrame(frame);const raw=now-last,dt=Math.min(50,raw||16);last=now;const sc=scrollY;ys=Math.abs(sc-ys)>H*4?sc:ys+(sc-ys)*(1-Math.exp(-dt/90));if(Math.abs(sc-ys)<.05)ys=sc;const y=ys,k=K,m=k.m,ph=W<=760,t=now/1000;
  if(A.v.readyState>1&&!T0)T0=now;if(T0){B.load();if(now-T0>1500||y>50){if(!C.q){C.q=true;Q.push(C)}D.load();E.load();pump()}}
  let a=false,b=false,d=false,e=false,o=false;
  if(y<k.v(2.02)){let[x,yy,w]=path(P.a,y);intro=T0?ss(0,1,(now-T0)/2000):0;x=mix(-.4,x,intro);yy=mix(yy+.12,yy,intro);const X=x*W,Y=yy*H+Math.sin(t*1.15)*Math.min(9,w*W*.011),u=cl((y-k.v(1.12))/(k.v(1.98)-k.v(1.12))),bm=B.ready?ss(0,.05,u):0;if(bm<1){a=true;A.show(X,Y,w*W,1)}if(bm>0){b=true;B.show(X,Y,w*W,bm,u*2.65)}else if(y>k.v(.5))B.warm(0)}
  const tau=cl((y-k.cs)/(k.ce-k.cs)),Tc=tau<.36?tau/.36*1.:1.+3.1*Math.pow((tau-.36)/.64,.95),near=y>k.cs-H*1.5&&y<k.ce+H*.3;
  if(near)chase(C.v,Tc);else if(!C.v.paused)C.v.pause();
  const op=y>k.cs&&y<k.ce?ss(0,.05,tau)*(1-ss(.86,1,tau)):0;if(op>0&&C.v.readyState>1){const x=C.x+(W/H<.8?C.w*.17*(1-ss(.14,.35,tau)):0);C.v.style.transform=`translate3d(${x.toFixed(1)}px,${C.y.toFixed(1)}px,0)`;C.v.style.opacity=op;if(!cOn){cOn=true;C.v.style.visibility='visible'}}else if(cOn){cOn=false;C.v.style.visibility='hidden'}
  window.dgxCover=op>.98;
  const q=ss(.62,.985,tau);if(q>0&&y<k.ce){o=true;const gy=k.gy-y,f=q=>[mix(W*.52,k.gx,q)+Math.sin(q*Math.PI)*W*.09,mix(H*.48,gy,q)-Math.sin(q*Math.PI)*H*.13],p=f(q),p2=f(Math.max(0,q-.1)),r=mix(150,74,q)*(ph?.62:1)*ss(.60,.72,tau)*(1+Math.sin(t*17)*.05)/128,L=Math.hypot(p[0]-p2[0],p[1]-p2[1]),an=Math.atan2(p[1]-p2[1],p[0]-p2[0]);orb.style.transform=`translate3d(${p[0]-128}px,${p[1]-128}px,0) scale(${r})`;tail.style.transform=`translate3d(${(p[0]+p2[0])/2-128}px,${(p[1]+p2[1])/2-128}px,0) rotate(${an}rad) scale(${r*.8+L/210},${r*.55})`}
  if(o!==oOn){oOn=o;orb.style.visibility=tail.style.visibility=o?'visible':'hidden'}
  if(y>k.ce-H*.12&&y<k.b0+H*.35){d=true;const[x,yy,w]=path(P.d,y);D.show(x*W+Math.sin(t*.6)*W*.006,yy*H+Math.sin(t*.9)*5,Math.max(w*W,ph?170:220),1)}
  if(y>k.b0-H*.9&&y<k.b0-H*.1)E.warm(0);
  if(y>k.b0-H*.1&&y<k.out+H*.7){const[x,yy,w]=path(P.e,y),u=cl((y-k.b0-H*.26)/(k.b1-k.b0-H*.26)),X=x*W,Y=yy*H+Math.sin(t*1.15)*5,s=A.ready&&E.v.currentTime>2.55?ss(.96,1,u):0;if(s<1){e=true;E.show(X,Y,w*W,1,u*2.65)}if(s>0){a=true;A.show(X,Y,w*W,s)}}
  if(y>k.e0){const[x,yy,w]=path(P.z,y);a=true;A.show(x*W,yy*H+Math.sin(t*1.15)*7,w*W,1)}
  const ka=y<k.v(2.2)||(y>k.b0-H*1.2&&y<k.out+H)||y>k.e0-H;if(ka&&A.v.paused&&A.v.readyState>1)A.v.play().catch(()=>{});a||A.hide(ka);b||B.hide(y<k.v(2.02));d||D.hide();e||E.hide(y>k.b0-H&&y<k.out+H)}
 requestAnimationFrame(frame);window.dgxFilm={A,B,C,D,E,K:()=>K,y:()=>ys,q:()=>1};
})();
