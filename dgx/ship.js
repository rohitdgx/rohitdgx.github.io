import * as T from 'three';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- materials ---------- */
const std=(c,r=.45,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const paint=(c,r=.3)=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:0,clearcoat:1,clearcoatRoughness:.12});
const mats={dark:paint('#17181d',.35),ember:paint('#ff5a1c',.32),steel:std('#c9ccd4',.24,1),gun:std('#3a3d46',.35,.9),gold:std('#e0a04a',.26,1),tub:std('#0d0e12',.8),suit:std('#eceaf0',.72),suitD:std('#2a2d36',.7),black:std('#121216',.5)};
const add=(p,g,m,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const ball=(p,m,r,x,y,z,sx=1,sy=1,sz=1,q=18)=>{const o=add(p,new T.SphereGeometry(r,q,q*.7|0),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const limb=(p,m,r,a,b)=>{const d=b.clone().sub(a),o=add(p,new T.CapsuleGeometry(r,d.length(),r>.05?5:2,r>.05?14:7),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};

/* ---------- hull ---------- */
const prof=[[-2.55,.60],[-2.3,.76],[-1.9,.92],[-1.4,1.04],[-.8,1.11],[-.1,1.14],[.6,1.11],[1.2,1.01],[1.8,.83],[2.3,.60],[2.75,.33],[3.02,.12],[3.12,.001]];
const curve=new T.CatmullRomCurve3(prof.map(p=>V(p[0],p[1],0)),false,'centripetal'),pts=curve.getPoints(240);
const rad=x=>{for(let i=1;i<pts.length;i++)if(pts[i].x>=x){const a=pts[i-1],b=pts[i];return mix(a.y,b.y,(x-a.x)/(b.x-a.x))}return 0};
function shell(x0,x1,m,lift=0){const n=Math.max(4,Math.ceil((x1-x0)*26)),L=[];for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n);L.push(new T.Vector2(Math.max(.0005,rad(x)+lift),x))}const g=new T.LatheGeometry(L,112),o=new T.Mesh(g,m);o.rotation.z=-PI/2;o.castShadow=o.receiveShadow=true;return o}
function skin(logo){ // livery drawn at 4096px so it stays sharp
 const W=4096,H=1536,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');const X=x=>(x+2.55)/(1.86+2.55)*W;
 k.fillStyle='#f3efe9';k.fillRect(0,0,W,H);
 k.fillStyle='#ff5a1c';k.beginPath();k.moveTo(0,H*.60);k.bezierCurveTo(W*.35,H*.60,W*.6,H*.66,W,H*.50);k.lineTo(W,H*.575);k.bezierCurveTo(W*.62,H*.735,W*.35,H*.68,0,H*.68);k.fill();
 k.fillStyle='#17181d';k.beginPath();k.moveTo(0,H*.70);k.bezierCurveTo(W*.35,H*.70,W*.62,H*.755,W,H*.595);k.lineTo(W,H);k.lineTo(0,H);k.fill();
 k.strokeStyle='rgba(30,26,30,.28)';k.lineWidth=4;for(const x of [-1.72,-.5,.72,1.5]){k.beginPath();k.moveTo(X(x),0);k.lineTo(X(x),H);k.stroke()}
 k.fillStyle='rgba(30,26,30,.4)';for(const x of [-1.72,-.5,.72,1.5])for(let y=30;y<H;y+=64){k.beginPath();k.arc(X(x)-16,y,5,0,7);k.fill()}
 k.font='800 170px Archivo,Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillStyle='#17181d';k.letterSpacing='6px';
 k.fillText('ROHIT',X(.93),H*.455);k.fillText('JASHAN',X(-.27),H*.505);
 if(logo){const t=document.createElement('canvas');t.width=logo.width;t.height=logo.height;const q=t.getContext('2d');q.drawImage(logo,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#17181d';q.fillRect(0,0,t.width,t.height);const w=560;k.drawImage(t,X(-1.42)-w/2+20,H*.50-w*logo.height/logo.width/2,w,w*logo.height/logo.width)}
 const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;x.generateMipmaps=true;return x}
function body(tex){const x0=-2.55,x1=1.86,nx=110,nt=112,P=[],U=[],I=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=nt;j++){const x=mix(x0,x1,i/nx),r=rad(x),t=j/nt*PI*2;// v runs from top (0) over the camera side to the bottom (1), mirrored behind
  P.push(x,Math.cos(t)*r,Math.sin(t)*r);const v=t<=PI?t/PI:2-t/PI;U.push(i/nx,1-v)}
 for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,b=a+nt+1;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const m=paint('#ffffff',.3);m.map=tex;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}

/* ---------- solar wing ---------- */
function solarTex(){const c=document.createElement('canvas');c.width=1024;c.height=768;const k=c.getContext('2d'),g=k.createLinearGradient(0,0,1024,768);g.addColorStop(0,'#173a8c');g.addColorStop(.5,'#0c1d52');g.addColorStop(1,'#1c4aa8');k.fillStyle=g;k.fillRect(0,0,1024,768);
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){k.fillStyle=`rgba(${90+((i*7+j*3)%5)*12},150,255,${.05+((i*5+j*11)%7)*.022})`;k.fillRect(i*128+4,j*128+4,120,120);k.strokeStyle='rgba(190,215,255,.35)';k.lineWidth=1.5;for(let q=1;q<4;q++){k.beginPath();k.moveTo(i*128+4,j*128+q*32);k.lineTo(i*128+124,j*128+q*32);k.stroke()}}
 k.strokeStyle='#d9b27a';k.lineWidth=6;for(let i=0;i<=8;i++){k.beginPath();k.moveTo(i*128,0);k.lineTo(i*128,768);k.stroke()}for(let j=0;j<=6;j++){k.beginPath();k.moveTo(0,j*128);k.lineTo(1024,j*128);k.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function wing(s,tx){const g=new T.Group(),pm=new T.MeshPhysicalMaterial({map:tx,roughness:.18,metalness:.55,clearcoat:1,clearcoatRoughness:.05});
 const a=add(g,new T.CylinderGeometry(.065,.09,.9,20),mats.steel,0,0,s*.35);a.rotation.x=PI/2;ball(g,mats.gold,.15,0,0,s*.8);
 for(let i=0;i<2;i++){const z=s*(1.28+i*.98);add(g,new T.BoxGeometry(1.42,.05,.94),mats.gold,0,0,z);add(g,new T.BoxGeometry(1.34,.064,.86),pm,0,0,z);const h=add(g,new T.CylinderGeometry(.035,.035,1.3,12),mats.steel,0,0,z-s*.49);h.rotation.z=PI/2}
 return g}

/* ---------- pilots: original cartoon characters ---------- */
function pilot(o){const g=new T.Group(),sk=new T.MeshPhysicalMaterial({color:o.skin,roughness:.52,sheen:.6,sheenColor:new T.Color('#ff9a70'),sheenRoughness:.5}),hm=std(o.hair,.42),sm=o.dark?mats.suitD:mats.suit,ac=o.dark?mats.gold:mats.ember;
 const t=add(g,new T.CapsuleGeometry(.29,.34,12,32),sm,0,.12,0);t.scale.set(1.12,1,.86);
 add(g,new T.TorusGeometry(.2,.062,16,44),mats.steel,0,.47,0).rotation.x=PI/2;add(g,new T.TorusGeometry(.215,.03,12,44),ac,0,.41,0).rotation.x=PI/2;
 const bd=add(g,new T.BoxGeometry(.24,.15,.06),mats.gun,0,.14,.25);bd.rotation.x=-.08;ball(g,new T.MeshStandardMaterial({color:'#ffb060',emissive:'#ff6a1c',emissiveIntensity:2}),.028,-.06,.15,.285);ball(g,std('#9fd0ff',.2,0,{emissive:'#3a8cff',emissiveIntensity:1.4}),.028,.03,.15,.285);
 for(const s of[-1,1]){const st=limb(g,ac,.028,V(s*.17,.36,.2),V(s*.15,-.16,.27));st.castShadow=false}
 for(const s of[-1,1]){limb(g,sm,.12,V(s*.15,-.22,0),V(s*.17,-.62,.05));limb(g,o.dark?mats.gold:mats.gun,.115,V(s*.17,-.76,.05),V(s*.18,-.8,.15))}
 // head
 const h=new T.Group();h.position.set(0,.52,0);g.add(h);limb(h,sk,.115,V(0,-.06,0),V(0,.1,0));
 const k=new T.Group();k.position.y=.42;h.add(k);
 ball(k,sk,.36,0,.02,0,.98,1.0,.94,48);ball(k,sk,.27,0,-.15,.045,1.0,.86,.98,40);
 for(const s of[-1,1]){ball(k,sk,.085,s*.35,-.03,-.01,.55,1.05,.85);ball(k,std('#f08a6a',.8,0,{transparent:true,opacity:.22}),.085,s*.215,-.115,.262,1,.62,.3).castShadow=false}
 const eyes=[];for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.138,.03,.318);e.rotation.y=s*.3;e.scale.setScalar(1.2);k.add(e);ball(e,std('#ffffff',.18),.085,0,0,0,.88,1.08,.55);ball(e,std(o.eye,.15),.055,-s*.008,0,.026,.94,1.08,.5);ball(e,std('#0b0708',.08),.034,-s*.008,0,.042,.95,1.05,.5);ball(e,new T.MeshBasicMaterial({color:'#fff'}),.013,.012,.025,.061);
  const lid=ball(e,sk,.09,0,.012,.0,.94,1.08,.58);lid.scale.y=.01;lid.visible=false;eyes.push({e,lid});
  const br=limb(k,hm,.021,V(s*.075,.186+o.brow,.352),V(s*.215,.166,.292));br.castShadow=false}
 ball(k,sk,.05,0,-.05,.372,.95,.82,.9);
 // open smile
 const sh=new T.Shape();sh.moveTo(-.115,0);sh.quadraticCurveTo(0,-.035,.115,0);sh.quadraticCurveTo(.085,-.115,0,-.12);sh.quadraticCurveTo(-.085,-.115,-.115,0);
 const curveOn=(shape,m,z)=>{const g0=new T.ShapeGeometry(shape,20),p=g0.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-(p.getX(i)**2)*1.5+p.getY(i)*.28);g0.computeVertexNormals();const q=new T.Mesh(g0,m);q.position.set(0,-.142,z+.042);k.add(q);return q};
 curveOn(sh,std('#5a1418',.5,0,{side:2}),.313);const te=new T.Shape();te.moveTo(-.098,-.007);te.quadraticCurveTo(0,-.036,.098,-.007);te.quadraticCurveTo(.08,-.045,0,-.062);te.quadraticCurveTo(-.08,-.045,-.098,-.007);curveOn(te,std('#fff',.25,0,{side:2}),.318);
 // hair: overlapping locks on the scalp
 const N=o.locks,geo=new T.SphereGeometry(1,10,7),im=new T.InstancedMesh(geo,hm,N),M=new T.Matrix4,Q=new T.Quaternion;let n=0;
 for(let i=0;i<N*3&&n<N;i++){const y=1-(i+.5)/(N*3)*1.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996,x=Math.cos(a)*r,z=Math.sin(a)*r,front=z>.0?.50+z*.18:(z>-.35?.12:-.42);if(y<front)continue;
  const d=V(x,y,z).normalize(),j=Math.sin(i*12.9898)*43758.5453,f=j-Math.floor(j);const p=d.clone().multiplyScalar(.365+o.vol*(.5+.5*f)*(y*.6+.4));p.y+=.02;p.z*=.95;
  const w=o.style==='curly'?V(Math.sin(i*2.1),.2,Math.cos(i*1.7)):V(.75,.42-z*.2,-.55+z*.25);w.addScaledVector(d,-w.dot(d)*(o.style==='curly'?.4:.72)).normalize();Q.setFromUnitVectors(V(0,1,0),w);
  M.compose(p,Q,o.style==='curly'?V(.078,.092,.078).multiplyScalar(.85+f*.4):V(.052,.155,.06).multiplyScalar(.85+f*.35));im.setMatrixAt(n++,M)}
 im.count=n;im.castShadow=true;k.add(im);ball(k,hm,.367,0,.05,-.028,1,1,.96,40).scale.set(1.0,.985,.93);
 // face mask in front of the hair cap keeps the forehead clean
 ball(k,sk,.352,0,-.012,.035,.985,.93,.955,44);
 // arms
 const arm=(s)=>{const S=new T.Group();S.position.set(s*.315,.3,.02);g.add(S);ball(S,sm,.13,0,0,0);limb(S,sm,.098,V(0,0,0),V(0,-.3,0));const E=new T.Group();E.position.y=-.31;S.add(E);ball(E,sm,.1,0,0,0);limb(E,sm,.088,V(0,0,0),V(0,-.22,0));add(E,new T.TorusGeometry(.088,.028,12,28),ac,0,-.27,0).rotation.x=PI/2;
  const Hn=new T.Group();Hn.position.y=-.31;E.add(Hn);const gl=o.dark?mats.ember:mats.gun;ball(Hn,gl,.1,0,-.05,0,1,1.05,.55);for(let i=0;i<4;i++){const a=(i-1.5)*.21;limb(Hn,gl,.027,V(Math.sin(a)*.09,-.1,0),V(Math.sin(a)*.215,-.1-Math.cos(a)*.125,0))}limb(Hn,gl,.03,V(-s*.07,-.03,0),V(-s*.165,-.085,.0));return{S,E,Hn}};
 const L=arm(-1),R=arm(1);return{g,h,k,eyes,L,R}}

/* ---------- build ---------- */
export function build(renderer,logo){
 const sc=new T.Scene(),pm=new T.PMREMGenerator(renderer);sc.environment=pm.fromScene(new RoomEnvironment(),.03).texture;sc.environmentIntensity=.42;
 const cam=new T.PerspectiveCamera(24,1.45,1,60);cam.position.set(0,1.7,17.2);cam.lookAt(-.25,.42,0);
 const key=new T.DirectionalLight('#fff0e0',3.1);key.position.set(5,8,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:2,far:22});key.shadow.bias=-.0006;key.shadow.normalBias=.025;key.shadow.radius=4;sc.add(key);
 const rim=new T.DirectionalLight('#ff7a35',3.4);rim.position.set(-7,2,-6);sc.add(rim);const cool=new T.DirectionalLight('#7fa8ff',1.1);cool.position.set(6,-3,-5);sc.add(cool);
 const ship=new T.Group();sc.add(ship);
 ship.add(body(skin(logo)),shell(1.86,2.06,mats.ember,.006),shell(2.06,3.119,mats.dark,.004));
 const ring=(x,r,t,m)=>{const o=add(ship,new T.TorusGeometry(r,t,18,96),m,x);o.rotation.y=PI/2;return o};ring(1.86,rad(1.86)+.004,.022,mats.steel);ring(2.06,rad(2.06)+.004,.018,mats.steel);ring(-2.5,.64,.05,mats.steel);
 const pit=add(ship,new T.CylinderGeometry(.012,.028,.55,14),mats.gold,3.36);pit.rotation.z=-PI/2;
 // engine
 const bell=new T.Mesh(new T.LatheGeometry([[.42,0],[.40,.1],[.46,.28],[.60,.52],[.63,.56],[.60,.55],[.42,.28],[.30,.08]].map(p=>new T.Vector2(p[0],p[1])),72),std('#8d7a72',.28,1,{side:2}));bell.rotation.z=PI/2;bell.position.x=-2.52;ship.add(bell);for(let i=0;i<3;i++)ring(-2.62-i*.13,.43+i*.045,.017,mats.gold);
 const glow=new T.Mesh(new T.CircleGeometry(.44,40),new T.MeshBasicMaterial({color:new T.Color(6,2.6,.8)}));glow.rotation.y=-PI/2;glow.position.x=-2.8;ship.add(glow);
 // tail fins
 const fs=new T.Shape();fs.moveTo(0,0);fs.bezierCurveTo(-.35,.35,-.62,.75,-1.12,1.02);fs.bezierCurveTo(-1.28,1.08,-1.36,.95,-1.3,.8);fs.bezierCurveTo(-1.2,.45,-1.1,.22,-1.12,0);fs.lineTo(0,0);
 const fg=new T.ExtrudeGeometry(fs,{depth:.07,bevelEnabled:true,bevelSize:.045,bevelThickness:.04,bevelSegments:5,curveSegments:24});fg.translate(0,0,-.035);
 for(const a of[0,PI]){const p=new T.Group();p.rotation.x=a;const f=add(p,fg,mats.ember,-1.35,.88,0);ship.add(p)}
 // satellite wings and dish
 const tx=solarTex(),w1=wing(1,tx),w2=wing(-1,tx);w1.position.set(-1.12,-.3,.86);w1.rotation.x=.36;w2.position.set(-1.12,.3,-.86);w2.rotation.x=.42;ship.add(w1,w2);
 const dish=new T.Group();dish.position.set(-1.72,.92,0);ship.add(dish);limb(dish,mats.steel,.035,V(0,0,0),V(-.02,.42,0));const dh=new T.Group();dh.position.set(-.02,.5,0);dh.rotation.set(.9,0,.55);dish.add(dh);const dl=[];for(let i=0;i<=16;i++)dl.push(new T.Vector2(i/16*.36,(i/16)**2*.15));add(dh,new T.LatheGeometry(dl,48),std('#f3efe9',.35,.1,{side:2}));limb(dh,mats.steel,.012,V(0,0,0),V(0,.27,0));ball(dh,mats.ember,.038,0,.28,0);
 // cockpit
 const cx=.33,tub=add(ship,new T.CylinderGeometry(1,1,.42,96),mats.dark,cx,.86,0);tub.scale.set(1.63,1,.88);const inn=add(ship,new T.CylinderGeometry(.96,.96,.16,80),mats.tub,cx,1.075,0,false);inn.scale.set(1.63,1,.88);const lip=add(ship,new T.TorusGeometry(1,.045,18,140),mats.steel,cx,1.07,0);lip.rotation.x=PI/2;lip.scale.set(1.63,.88,1);
 const dash=add(ship,new T.SphereGeometry(.3,32,20),mats.gun,cx+1.2,1.06,.05);dash.scale.set(.62,.62,1.5);
 const P=[pilot({skin:'#b9764c',hair:'#17100d',eye:'#4a2a18',style:'curly',locks:150,vol:.075,brow:.014}),pilot({skin:'#c98a5e',hair:'#1c1512',eye:'#3b2416',style:'swept',locks:150,vol:.05,brow:.008,dark:true})];
 P[0].g.position.set(cx+.52,1.16,.06);P[0].g.scale.setScalar(.92);P[0].g.rotation.y=.14;P[1].g.position.set(cx-.54,1.17,.02);P[1].g.rotation.y=-.02;P[1].g.scale.setScalar(.95);
 for(const p of P){const seat=add(ship,new T.CapsuleGeometry(.3,.34,10,28),mats.ember,p.g.position.x,1.32,p.g.position.z-.3);seat.scale.set(1.15,1,.45);ship.add(p.g)}
 // canopy glass
 const glass=(side,k)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side,uniforms:{k:{value:k}},vertexShader:'varying vec3 n,v,l;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);l=position;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n,v,l;uniform float k;void main(){vec3 N=normalize(n);float d=abs(dot(N,normalize(v)));float f=pow(1.-d,2.6);vec3 h=normalize(normalize(vec3(-.75,1.05,.35))+normalize(v));float s=pow(max(dot(N,h),0.),420.)*1.1;vec3 r=reflect(-normalize(v),N);float w=smoothstep(.06,.0,abs(r.x*.8+r.y*.6-.80))*smoothstep(-.1,.7,r.y)*.20+smoothstep(.02,.0,abs(r.x*.8+r.y*.6-.66))*smoothstep(-.1,.7,r.y)*.14;vec3 c=mix(vec3(.55,.75,1.),vec3(1.,.72,.5),smoothstep(-.2,.9,-N.x));float a=(f*.75+.035)*k+(w+s)*step(.5,k);gl_FragColor=vec4(c*(f*.9+.05)*k+vec3(w+s)*step(.5,k),clamp(a,0.,1.));}',premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 const dome=[],dg=new T.SphereGeometry(1,96,48,0,PI*2,0,PI/2);for(const[s,k,o]of[[T.BackSide,.45,1],[T.FrontSide,1,5]]){const d=new T.Mesh(dg,glass(s,k));d.position.set(cx,1.07,0);d.scale.set(1.62,1.66,.95);d.renderOrder=o;ship.add(d);dome.push(d)}
 // flame
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:0},p:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform float t,p;float h(vec2 a){return fract(sin(dot(a,vec2(12.98,78.2)))*43758.5);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float x=1.-u.x,y=(u.y-.5)*2.;float w=n(vec2(x*5.-t*9.,y*2.5))*.6+n(vec2(x*12.-t*17.,y*6.))*.4;float L=.42+.5*p;float q=x/L;float wd=mix(.34,.05,clamp(q,0.,1.))*(1.+(w-.5)*.7*q);float b=smoothstep(wd,wd*.15,abs(y));b*=smoothstep(1.,.25,q+(w-.5)*.45);float core=smoothstep(wd*.5,0.,abs(y))*smoothstep(.62,.0,q);
  float dia=.75+.25*cos(q*26.);vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.52,.12),b)*b*1.25+vec3(1.,.93,.75)*core*1.3*dia;float g=exp(-abs(y)*4.2)*exp(-q*2.6)*.34;c+=vec3(1.,.32,.08)*g;c*=smoothstep(1.,.75,x)*smoothstep(1.,.7,abs(y));gl_FragColor=vec4(c,clamp(core*.9+b*.25,0.,1.));}`});
 const fl=new T.Mesh(new T.PlaneGeometry(4.6,2.6),fm);fl.position.set(-2.92-2.3,0,0);fl.renderOrder=3;ship.add(fl);
 return{sc,cam,ship,P,dome,fl,fm,wings:[w1,w2],dish:dh,glow}}
export {T,V,cl,mix,shell,rad,wing,solarTex,mats,add,limb,paint};
// Join every part that never moves on its own into one mesh per material: far fewer draw calls.
function bake(root,keep=[]){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),B=new Map(),gone=[];
 (function walk(o){for(const c of o.children){if(keep.includes(c))continue;if(c.isMesh&&!c.isInstancedMesh&&!c.material.isShaderMaterial&&!c.material.map&&!c.material.transparent){const k=c.material.uuid+(c.castShadow?1:0);if(!B.has(k))B.set(k,{m:c.material,s:c.castShadow,l:[]});let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();g.applyMatrix4(inv.clone().multiply(c.matrixWorld));if(inv.clone().multiply(c.matrixWorld).determinant()<0)console.warn('flipped');B.get(k).l.push(g);gone.push(c)}walk(c)}})(root);
 for(const c of gone)if(!c.children.length)c.removeFromParent();else c.geometry=new T.BufferGeometry();
 for(const{m,s,l}of B.values()){const n=l.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of l){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));const q=new T.Mesh(g,m);q.castShadow=s;q.receiveShadow=true;root.add(q)}}
export function optimise(S){for(const p of S.P){for(const e of p.eyes){bake(e.e,[e.lid])}for(const a of[p.L,p.R]){bake(a.Hn);bake(a.E,[a.Hn]);bake(a.S,[a.E])}bake(p.h,p.eyes.map(e=>e.e));bake(p.g,[p.h,p.L.S,p.R.S])}
 bake(S.dish);S.wings.forEach(w=>bake(w));bake(S.ship,[...S.P.map(p=>p.g),...S.wings,S.dish,S.fl,S.glow,...S.dome]);return S}

/* ---------- pose ---------- */
export function pose(S,t,o){ // o: yaw,pitch,roll,power
 const{ship,P}=S;ship.rotation.set(o.roll+Math.sin(t*.9)*.02,o.yaw,o.pitch+Math.sin(t*1.15)*.018,'YXZ');
 S.fm.uniforms.t.value=t;S.fm.uniforms.p.value=o.power;S.glow.material.color.setRGB(5+o.power*3,2.2+o.power*1.4,.7);
 S.wings[0].rotation.x=.36+Math.sin(t*.7)*.03;S.wings[1].rotation.x=.42+Math.sin(t*.7+1)*.03;S.dish.rotation.z=.55+Math.sin(t*.5)*.3;
 P.forEach((p,i)=>{const w=t*(i?6.6:7.4)+i*1.7,hello=.5+.5*Math.sin(t*.55+i*2.2),W=.55+.45*cl(hello*1.6),out=i?p.L:p.R,inn=i?p.R:p.L,s=i?-1:1;
  out.S.rotation.set(-.55,0,s*(1.25+Math.sin(w*.5)*.05));out.E.rotation.set(0,0,s*(1.62+Math.sin(w)*.42*W));out.Hn.rotation.set(0,s*.1,s*(.1+Math.sin(w-.9)*.3*W));
  inn.S.rotation.set(-.55,0,-s*.12);inn.E.rotation.set(-1.0,0,s*.35);
  p.h.rotation.set(.02+Math.sin(t*1.4+i)*.035-o.pitch*.3,-o.yaw*.55+Math.sin(t*.6+i*2)*.13,Math.sin(t*1.9+i*1.3)*.055-Math.sin(o.roll)*.3);p.g.position.y=(i?1.17:1.15)+Math.sin(t*2.3+i*1.1)*.012;
  const b=(t*.37+i*.43)%1,c=b<.035;p.eyes.forEach(e=>{e.lid.visible=c;e.lid.scale.y=c?1.1:.01})})}
