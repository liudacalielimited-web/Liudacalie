// 3D product studio. Reads the design from LC.state and redraws when LC calls Studio.update().
{
const T=window.THREE, host=document.getElementById('stage3d');
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const can=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// The brand name or logo as a picture, plain or stitched
function art(w,h,s,ink){
  const c=can(w,h),x=c.getContext('2d');
  if(LC.logo){const i=LC.logo,z=Math.min(w/i.width,h/i.height);x.drawImage(i,(w-i.width*z)/2,(h-i.height*z)/2,i.width*z,i.height*z)}
  else LC.text(x,s.brand,s.font,ink,w/2,h/2,w*.96,h*.94);
  if(s.fin=='emb')LC.stitch(x,w,h,Math.max(3,w/130));
  return c;
}
if(!T||!host)LC.noGL(); else try{
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding; const touch=matchMedia('(pointer:coarse)').matches;R.setPixelRatio(Math.min(devicePixelRatio,touch?1.5:1.75)); host.prepend(R.domElement);
const cam=new T.PerspectiveCamera(27,1,.1,60), S=new T.Scene();
// Soft studio light
{const e=new T.Scene(),box=(c,x,y,z,a,b,d)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshBasicMaterial({color:new T.Color(c,c,c),side:T.DoubleSide}));m.position.set(x,y,z);e.add(m)};
 box(.42,0,0,0,20,20,20);box(5,-7,5,3,.2,7,5);box(3,8,3,1,.2,8,3);box(4,0,9,1,9,.2,6);box(1.6,1,2,9,6,4,.2);
 const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.03).texture}
const key=new T.DirectionalLight(0xffffff,.6);key.position.set(-4,5,6);S.add(key);
const rim=new T.DirectionalLight(0xff7cc4,.5);rim.position.set(6,2,-4);S.add(rim);
const turn=new T.Group();S.add(turn);
{const c=can(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.5,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 var shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;S.add(shadow)}

const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const mat=(o={})=>new T.MeshStandardMaterial({roughness:.5,envMapIntensity:.8,...o});
const mesh=(g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);return a};
const lathe=(pts,m)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),96,Math.PI,TAU),m);
const tube=(pts,r,m,flat)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),70,r,14);if(flat)g.scale(...flat);return new T.Mesh(g,m)};

// Cloth: a flat pattern shape blown up into front and back panels
const TEE=n=>`M70 20C58 25 44 30 34 38C22 48 14 66 8 84Q22 95 40 99L50 82C52 112 51 150 49 184Q100 190 151 184C149 150 148 112 150 82L160 99Q178 95 192 84C186 66 178 48 166 38C156 30 142 25 130 20Q100 ${n} 70 20Z`;
const TOTE='M38 58Q100 62 162 58Q166 120 168 186Q168 192 162 192Q100 195 38 192Q32 192 32 186Q34 120 38 58Z';
function field(d,D){
  const c=can(200,200),x=c.getContext('2d');x.fill(new Path2D(d));const a=x.getImageData(0,0,200,200).data;let f=new Float32Array(40000);
  for(let i=0;i<40000;i++)f[i]=a[i*4+3]>127?99:0;
  const at=(X,Y)=>X<0||Y<0||X>199||Y>199?0:f[Y*200+X];
  for(let y=0;y<200;y++)for(let X=0;X<200;X++){const i=y*200+X;f[i]=Math.min(f[i],at(X-1,y)+1,at(X,y-1)+1,at(X-1,y-1)+1.41,at(X+1,y-1)+1.41)}
  for(let y=199;y>=0;y--)for(let X=199;X>=0;X--){const i=y*200+X;f[i]=Math.min(f[i],at(X+1,y)+1,at(X,y+1)+1,at(X+1,y+1)+1.41,at(X-1,y+1)+1.41)}
  f=f.map(v=>Math.sin(Math.min(1,v/D)*Math.PI/2));
  for(let k=0;k<5;k++){const n=new Float32Array(40000);for(let y=0;y<200;y++)for(let X=0;X<200;X++)n[y*200+X]=(at(X,y)*2+at(X-1,y)+at(X+1,y)+at(X,y-1)+at(X,y+1))/6;f=n}
  return (X,Y)=>{X=clamp(X,0,198.9);Y=clamp(Y,0,198.9);const i=X|0,j=Y|0,u=X-i,v=Y-j;return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v};
}
function panel(d,side,depth,D,fold,bend){
  const f=field(d,D),n=touch?84:110,g=new T.PlaneGeometry(4,4,n,n),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){const X=(p.getX(i)+2)*50,Y=(2-p.getY(i))*50,h=f(X,Y);
    p.setZ(i,side*(h*depth+h*fold(side*X+(side<0?200:0),Y)*.013)-bend*((X-100)/100)**2);if(side<0)uv.setX(i,1-uv.getX(i))}
  g.computeVertexNormals();
  if(side<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}
  const a=can(1024,1024),x=a.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle='#fff';if(side<0){x.translate(1024,0);x.scale(-1,1)}x.scale(5.12,5.12);x.fill(new Path2D(d));
  return new T.Mesh(g,mat({roughness:.88,envMapIntensity:.75,side:T.DoubleSide,alphaMap:tex(a,false),alphaTest:.5,alphaToCoverage:false}));
}
const drape=(X,Y)=>{const e=Math.exp(-(((X-54)**2+(Y-92)**2)/900)),k=Math.exp(-(((X-146)**2+(Y-92)**2)/900));
  return Math.sin(X*.19+Math.sin(Y*.035)*1.6)*clamp((Y-95)/90,0,1)*3.2+Math.sin((X-Y)*.33)*e*2.6+Math.sin((X+Y)*.33)*k*2.6+Math.sin(X*.07+Y*.05)*1.3};

// Paint helpers: a colour map and a matching relief map
function skin(m,w,h,weave){m.userData={c:can(w,h),b:can(w,h),weave};m.map=tex(m.userData.c);m.bumpMap=tex(m.userData.b,false);m.bumpScale=.012;
  const w0=can(w,h),x=w0.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,w,h);
  if(weave){const d=x.getImageData(0,0,w,h),a=d.data;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const v=128+((X+(y>>1))%4<2?weave:-weave)+(Math.random()-.5)*weave*1.4,i=(y*w+X)*4;a[i]=a[i+1]=a[i+2]=v}x.putImageData(d,0,0)}
  m.userData.w0=w0;return m}
function paint(m,colour,s,marks,extra){
  const {c,b,w0}=m.userData,x=c.getContext('2d'),y=b.getContext('2d'),w=c.width,h=c.height;
  x.fillStyle=colour;x.fillRect(0,0,w,h);y.drawImage(w0,0,0);
  extra?.(x,y,w,h);
  for(const [cx,cy,aw,ah,rot=0] of marks){const z=s.size/100,W=Math.round(aw*w*z),H=Math.round(ah*w*z),a=art(W,H,s,LC.ink(colour));
    for(const k of[x,y]){k.save();k.translate(cx*w,cy*h);k.rotate(rot)}
    if(s.fin=='emb'){x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=w/170;x.shadowOffsetY=w/400}
    x.drawImage(a,-W/2,-H/2);
    if(s.fin=='emb'){const r=can(W,H),q=r.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,W,H);LC.stitch(q,W,H,Math.max(3,W/130));y.drawImage(r,-W/2,-H/2)}
    x.restore();y.restore()}
  m.map.needsUpdate=m.bumpMap.needsUpdate=true;
}
const set=(m,c)=>m.color.set(c).convertSRGBToLinear(), dark=mat({color:0x140a1c,roughness:.4}), steel=mat({color:0xcfcad6,metalness:1,roughness:.24,envMapIntensity:1.1}), white=mat({color:0xf4f1f6,roughness:.22});
const line=(x,y,w,d,lw=1.1)=>{for(const [k,c] of[[x,'rgba(0,0,0,.26)'],[y,'#4a4a4a']]){k.save();k.scale(w/200,w/200);k.strokeStyle=c;k.lineWidth=lw;k.stroke(new Path2D(d));k.restore()}};

const MAKE={
tee(){const g=new T.Group(),F=panel(TEE(54),1,.52,40,drape,.42),B=panel(TEE(29),-1,.5,40,drape,.42);skin(F.material,1024,1024,11);skin(B.material,1024,1024,11);g.add(F,B);
  const seams=n=>(x,y,w)=>{line(x,y,w,`M66 24Q100 ${n+9} 134 24`,.9);line(x,y,w,'M50 82Q49 58 57 34M150 82Q151 58 143 34');line(x,y,w,'M10 79Q24 90 42 94M190 79Q176 90 158 94M49 178Q100 184 151 178',.8);x.save();x.scale(w/200,w/200);x.strokeStyle='rgba(0,0,0,.1)';x.lineWidth=9;x.stroke(new Path2D(`M70 20Q100 ${n} 130 20`));x.restore()};
  return {g,low:-1.95,wide:3.6,paint(s){const p={centre:[.5,.45,.36,.24],chest:[.625,.36,.13,.1],back:[.5,.4,.38,.26]}[s.place];paint(F.material,s.col,s,s.place=='back'?[]:[p],seams(54));paint(B.material,s.col,s,s.place=='back'?[p]:[],seams(29))}}},
tote(){const g=new T.Group(),f=(X,Y)=>Math.sin(X*.09+Y*.02)*1.6*clamp((Y-50)/140,.2,1)+Math.sin((X+Y)*.12)*.7,F=panel(TOTE,1,.42,48,f,.12),B=panel(TOTE,-1,.42,48,f,.12);skin(F.material,1024,1024,16);skin(B.material,1024,1024,16);
  const h=mat({roughness:.9,envMapIntensity:.55});g.add(F,B);
  for(const z of[.16,-.16]){const t=tube([[-.52,.5,z*1.4],[-.52,1,z],[-.45,1.6,z*.9],[0,1.98,z*.8],[.45,1.6,z*.9],[.52,1,z],[.52,.5,z*1.4]],.085,h,[1,1,1]);t.scale.z=.6;t.position.z=z*.7;g.add(t)}
  const seams=(x,y,w)=>line(x,y,w,'M37 70Q100 74 163 70',.8);
  return {g,low:-1.95,wide:3,paint(s){set(h,s.col);paint(F.material,s.col,s,s.place=='back'?[]:[s.place=='corner'?[.66,.82,.19,.1]:[.5,.645,.5,.36]],seams);paint(B.material,s.col,s,s.place=='back'?[[.5,.645,.5,.36]]:[],seams)}}},
cap(){const g=new T.Group(),pts=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI/2;pts.push([1.36*Math.pow(Math.cos(a),.72)+.0001,1.42*Math.pow(Math.sin(a),.94)])}
  const C=skin(mat({roughness:.85,envMapIntensity:.6,side:T.DoubleSide}),2048,640,14),V=mat({roughness:.85,envMapIntensity:.6,side:T.DoubleSide}),crown=lathe(pts,C);crown.scale.z=1.14;g.add(crown);
  const vm=can(512,256),vx=vm.getContext('2d');vx.fillStyle='#fff';vx.fillRect(0,0,512,256);vx.strokeStyle='rgba(0,0,0,.28)';vx.lineWidth=2;for(let i=1;i<7;i++){vx.beginPath();vx.moveTo(0,i*36);vx.lineTo(512,i*36);vx.stroke()}V.map=tex(vm);
  for(const o of[0,-.05]){const v=new T.PlaneGeometry(1,1,60,14),p=v.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,k=p.getY(i)+.5,q=u*1.2,e=Math.pow(Math.max(0,Math.cos(u*Math.PI/2)),.55),X=1.34*Math.sin(q)*(1+.05*k*e),Z=1.34*1.14*Math.cos(q)+k*e*1.22;p.setXYZ(i,X,o+.02-k*e*(.1+.34*X*X)-(k*.06),Z)}v.computeVertexNormals();g.add(new T.Mesh(v,V))}
  const but=mesh(new T.SphereGeometry(.1,20,12),V,0,1.42,0);but.scale.y=.5;g.add(but);g.position.y=0;
  return {g,low:-.62,wide:3.3,lift:-.35,paint(s){set(V,s.col);paint(C,s.col,s,[s.place=='side'?[.75,.72,.12,.07]:[.5,.66,.2,.12]],(x,y,w,h)=>{for(let i=0;i<6;i++){const X=(i+.5)/6*w;for(const [k,c] of[[x,'rgba(0,0,0,.25)'],[y,'#444']]){k.fillStyle=c;k.fillRect(X-1.5,0,3,h)}x.fillStyle='rgba(0,0,0,.1)';x.fillRect(X-9,0,1.5,h);x.fillRect(X+8,0,1.5,h);x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(i/6*w,h*.28,7,0,TAU);x.fill()}x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,h-26,w,3)})}}},
mug(){const g=new T.Group(),W=skin(mat({roughness:.14,envMapIntensity:1}),2048,700,0),I=mat({roughness:.16});
  g.add(lathe([[1.06,-1.08],[1.06,1.1]],W),lathe([[1.06,1.1],[1.05,1.14],[1.01,1.15],[.97,1.13]],white),lathe([[.97,1.13],[.96,0],[.94,-.95],[.0001,-1]],I),lathe([[.0001,-1.18],[.9,-1.18],[1.02,-1.15],[1.06,-1.08]],white));I.side=T.DoubleSide;
  g.add(tube([[1.02,.68,0],[1.32,.76,0],[1.68,.56,0],[1.76,.05,0],[1.6,-.45,0],[1.3,-.72,0],[1.02,-.72,0]],.135,I));
  return {g,low:-1.2,wide:2.8,cyl:1,paint(s){set(I,s.col);const a={front:[[.5,.5,.27,.23]],both:[[.36,.5,.2,.2],[.64,.5,.2,.2]]}[s.place]||[[.5,.5,.27,.23]];const k=s.col;paint(W,'#f7f4f9',{...s},a)}}},
tumbler(){const g=new T.Group(),W=skin(mat({roughness:.42,envMapIntensity:.9}),2048,1210,5);
  g.add(lathe([[.66,-1.5],[.9,1.35]],W),lathe([[.0001,-1.72],[.58,-1.72],[.63,-1.68],[.655,-1.5]],steel),lathe([[.9,1.35],[.915,1.38],[.915,1.5],[.9,1.52]],steel),lathe([[.9,1.52],[.96,1.54],[.96,1.7],[.92,1.74],[.8,1.74],[.77,1.66],[.0001,1.66]],dark));dark.side=T.DoubleSide;
  g.add(mesh(new T.BoxGeometry(.34,.1,.5),dark,0,1.7,.38));
  return {g,low:-1.74,wide:2.1,paint(s){paint(W,s.col,s,[s.place=='upright'?[.5,.5,.44,.13,-Math.PI/2]:[.5,.42,.23,.17]])}}},
notebook(){const g=new T.Group(),rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const L=mat({roughness:.62}),ex=(w,h,r,d,m,z)=>mesh(new T.ExtrudeGeometry(rr(w,h,r),{depth:d,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:3,curveSegments:14}),m,0,0,z);
  const page=mat({color:0xf3ecdd,roughness:.9}),el=mat({color:0x140a1c,roughness:.7});
  g.add(ex(2.6,3.6,.14,.03,L,.2),ex(2.6,3.6,.14,.03,L,-.23));const pg=ex(2.46,3.48,.1,.34,page,-.17);pg.position.x=.03;g.add(pg);g.add(mesh(new T.BoxGeometry(.06,3.56,.42),L,-1.29,0,.0));
  for(const z of[.263,-.262])g.add(mesh(new T.BoxGeometry(.11,3.67,.015),el,.98,0,z));for(const y of[1.83,-1.83])g.add(mesh(new T.BoxGeometry(.11,.015,.53),el,.98,y,0));
  const rb=mat({color:0xf0178a,roughness:.5});g.add(mesh(new T.BoxGeometry(.09,.5,.012),rb,-.5,-1.95,0));
  const C=skin(mat({roughness:.6}),1024,1434,14),pl=mesh(new T.PlaneGeometry(2.28,3.19),C,-.02,0,.2525);C.polygonOffset=true;C.polygonOffsetFactor=-2;g.add(pl);
  return {g,low:-1.95,wide:2.9,yaw:-.45,paint(s){set(L,s.col);paint(C,s.col,s,[s.place=='corner'?[.62,.9,.32,.13]:[.46,.42,.68,.42]])}}},
gift(){const g=new T.Group(),B=mat({roughness:.5}),Rb=mat({roughness:.3,side:T.DoubleSide}),F=skin(mat({roughness:.5}),1024,820,8);
  g.add(mesh(new T.BoxGeometry(2.6,2.08,2.6),B,0,-.5,0),mesh(new T.PlaneGeometry(2.58,2.066),F,0,-.5,1.303),mesh(new T.BoxGeometry(2.76,.52,2.76),B,0,.72,0));
  const X=.78;for(const z of[1.312,-1.312])g.add(mesh(new T.BoxGeometry(.32,2.08,.016),Rb,X,-.5,z));for(const z of[1.39,-1.39])g.add(mesh(new T.BoxGeometry(.32,.53,.016),Rb,X,.72,z));
  g.add(mesh(new T.BoxGeometry(.32,.016,2.79),Rb,X,.99,0),mesh(new T.BoxGeometry(2.79,.016,.32),Rb,0,.988,0));for(const x of[1.39,-1.39])g.add(mesh(new T.BoxGeometry(.016,.53,.32),Rb,x,.72,0));for(const x of[1.309,-1.309])g.add(mesh(new T.BoxGeometry(.016,2.08,.32),Rb,x,-.5,0));
  const band=(sx,rot)=>{const c=new T.CatmullRomCurve3([[0,0],[.35,.42],[.82,.52],[.9,.2],[.5,.03],[0,0]].map(p=>new T.Vector3(p[0]*sx,p[1],0))),n=50,q=new T.PlaneGeometry(1,1,n,4),p=q.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)+.5,v=c.getPoint(t),w=.1+.16*Math.sin(t*Math.PI);p.setXYZ(i,v.x,v.y,p.getY(i)*2*w)}q.computeVertexNormals();const m=mesh(q,Rb,X,1.03,0);m.rotation.y=rot;g.add(m)};
  band(1,.35);band(-1,.35);band(.8,-.75);band(-.8,-.75);const k=mesh(new T.SphereGeometry(.15,20,14),Rb,X,1.08,0);k.scale.y=.75;g.add(k);
  return {g,low:-1.55,wide:3.6,yaw:-.5,tilt:.22,paint(s){set(B,s.col);set(Rb,LC.ribbon(s.col));paint(F,s.col,s,[[.4,.52,.58,.4]])}}}
};

const made={};let cur=null,id='',rx=.06,ry=-.4,vy=0,tx=null,held=false,lastTouch=0,seen=true,swap=0,pend=null,hop=0;
const fit=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const need=Math.max(4.7,(cur?.wide||3.4)*1.16/cam.aspect);cam.position.set(0,.25,need/2/Math.tan(13.5*Math.PI/180)+1.2);cam.lookAt(0,-.05,0);cam.updateProjectionMatrix();R.render(S,cam)};
function show(n){turn.clear();cur=made[n]||=MAKE[n]();id=n;cur.g.position.y=cur.lift||0;turn.add(cur.g);shadow.position.y=cur.low-.06;shadow.scale.set(cur.wide*1.35,cur.wide*.62,1);fit()}
const home=s=>s.place=='back'?Math.PI-.32:s.place=='side'?-Math.PI/2+.25:(cur.yaw??-.38);
window.Studio={
  update(s,why){wake();const go=()=>{cur.paint(s)};
    if(s.prod!=id){if(!cur||calm){show(s.prod);go();ry=home(s);rx=cur.tilt??.08}else{pend=s;swap=.0001}}
    else{go();if(why&&why!='size'&&!calm)hop=1;if(why=='place')tx=home(s)}},
  shot(){R.render(S,cam);const c=can(160,160),k=R.domElement,m=Math.min(k.width,k.height);c.getContext('2d').drawImage(k,(k.width-m)/2,(k.height-m)/2,m,m,0,0,160,160);return c.toDataURL('image/png')},
  spin(d){wake();tx=(tx??ry)+d}
};
const el=R.domElement;el.style.touchAction='pan-y';let px,py;
el.onpointerdown=e=>{wake();held=true;tx=null;px=e.clientX;py=e.clientY;el.setPointerCapture(e.pointerId);host.classList.add('held')};
el.onpointermove=e=>{if(!held)return;vy=(e.clientX-px)*.009;ry+=vy;if(e.pointerType=='mouse')rx=clamp(rx+(e.clientY-py)*.005,-.35,.7);px=e.clientX;py=e.clientY;lastTouch=performance.now()};
el.onpointerup=el.onpointercancel=()=>{held=false;lastTouch=performance.now();host.classList.remove('held')};
host.onkeydown=e=>{const d={ArrowLeft:-.5,ArrowRight:.5}[e.key];if(d&&e.target==host){e.preventDefault();Studio.spin(d);lastTouch=performance.now()}};
new ResizeObserver(fit).observe(host);
new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was)wake()}).observe(host);
let t0=0,woke=performance.now(),run=false;
const wake=()=>{woke=performance.now();if(!run&&seen){run=true;requestAnimationFrame(tick)}};
function tick(t){if(!seen){run=false;return}if(touch&&!held&&!swap&&hop<.02&&t-t0<30)return requestAnimationFrame(tick);const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;
  if(!held){if(tx!=null){const d=tx-ry;ry+=d*Math.min(1,dt*6);if(Math.abs(d)<.004)tx=null}else{ry+=vy;vy*=Math.pow(.02,dt)}}
  const idle=!calm&&!held&&t-lastTouch>2500&&t-woke<14000?Math.sin(t/1700)*.16:0; turn.userData.i=(turn.userData.i||0)+(idle-(turn.userData.i||0))*Math.min(1,dt*2);
  let k=1,sp=0;if(swap){swap+=dt/.75;if(swap>=.5&&pend){const s=pend;pend=null;show(s.prod);cur.paint(s);ry=home(s);rx=cur.tilt??.08;vy=0;tx=null}if(swap>=1)swap=0;else{const q=swap<.5?swap*2:2-swap*2;k=1-.45*q*q;sp=(swap<.5?q*q:-q*q)*2.6}}
  turn.rotation.set(rx,ry+turn.userData.i+sp,0);hop*=Math.pow(.012,dt);const j=Math.sin((1-hop)*13)*hop*.055;turn.scale.set(k*(1+j),k*(1-j),k*(1+j));R.render(S,cam);if(!held&&!swap&&tx==null&&t-woke>15500&&Math.abs(vy)<.0005&&Math.abs(turn.userData.i)<.002&&hop<.01){run=false;return}requestAnimationFrame(tick)}
show(LC.state.prod);cur.paint(LC.state);ry=home(LC.state);rx=cur.tilt??.08;wake();
host.classList.add('on');
}catch(e){console.warn(e);LC.noGL()}
}
