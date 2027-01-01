// Likha Studio. Elevation palette and layered cloud painting inspired by
// claude-animated-shorts (Mr omi, MIT, see licenses/claude-animated-shorts-MIT.txt).
// The same analytical projection of the inside of the sphere serves both renderers.
// No GPU readback or extra WebGL context for the sky.
const SKY_V3=(()=>{
 const T=window.THREE;
 if(!T)return {paint:()=>false};
 const root=new T.Group(),camera=new T.PerspectiveCamera(74,9/16,.1,1400);
 const dome=new T.Mesh(new T.SphereGeometry(1100,48,24),new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,fog:false}));
 root.add(dome);dome.frustumCulled=false;
 let centre=270;const banks=[],point=new T.Vector3(),textures=new Map();
 function generator(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 const rand=generator(9223);
 // Ring positions are in world directions. Wind is sampled from story time.
 for(let i=0;i<3;i++){
  const ring=new T.Group();root.add(ring);
  const n=[26,22,18][i];
  for(let k=0;k<n;k++){
   const o=new T.Object3D();ring.add(o);
   banks.push({o,i,k,a:(k+.12+.52*rand()+.29*i)*TAU/n,e:[.373,.239,.104][i]+(rand()-.5)*.116,
    width:(.145+rand()*.327)*(1+i*.15),h:.14+rand()*.43,opacity:.66+.32*rand(),shape:(k*5+i*7)%13});
  }
 }
 const stars=Array.from({length:1120},()=>[rand()*TAU,rand()*1.34,.45+rand()*.82]);
 function cloud(l,j){
  const key=[l.mid,l.sun,l.blend,j].join(':');
  if(textures.has(key))return textures.get(key);
  const tile=document.createElement('canvas');tile.width=448;tile.height=216;
  const g=tile.getContext('2d'),rng=generator(93091+j*167),parts=[];
  const white=skyMix(l.night?'#879bcb':'#ffffff',l.sun,l.night?.05:.30);
  const top=skyMix(white,l.color,l.blend*.97),low=skyMix(skyMix(l.mid,'#565c8a',.27),l.horizon,l.night?.14:.41);
  const dark=skyMix(low,'#263753',l.night?.68:l.blend*.71);
  const crest=.18+.64*rng(),height=32+64*rng();
  for(let i=0;i<32;i++){
   const u=i/31,x=48+u*350,k=Math.sin(u*PI)**.57;
   const r=11+k*(13+25*rng()),y=150-r*.57-rng()*16+7*sin(13*u+j);
   parts.push([x,y,r]);if(k>.3)parts.push([x,y-height*k*Math.exp(-19*(u-crest)**2)*(.62+.36*rng()),r*(.69+.47*rng())]);
  }
  for(const [dy,scale,col] of [[0,1,dark],[-.12,.96,skyMix(dark,top,.49)],[-.32,.79,skyMix(dark,top,.77)],[-.49,.62,top]]){
   g.fillStyle=col;g.beginPath();
   for(const [x,y,r] of parts){const cx=x+dy*r*.32;g.moveTo(cx+r*scale,y+dy*r);g.ellipse(cx,y+dy*r,r*scale,r*.87*scale,0,0,TAU)}g.fill()
  }
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(0,125,0,183);fade.addColorStop(0,'white');fade.addColorStop(1,'#ffffff00');
  g.fillStyle=fade;g.fillRect(0,0,448,216);
  // Blur only on atlas creation. A fixed seed keeps seeks reproducible.
  const result=document.createElement('canvas');result.width=448;result.height=216;
  const dst=result.getContext('2d');dst.filter='blur(2.25px)';dst.drawImage(tile,0,0);
  if(textures.size>=32)textures.delete(textures.keys().next().value);textures.set(key,result);return result
 }
 function pose(t,q={}){
  const eye=q.eye||[-(q.pos||0)/105,3.6,(q.travel||0)];
  camera.position.fromArray(eye);camera.rotation.set(q.pitch||0,-(q.yaw||0),0,'YXZ');
  root.position.copy(camera.position); // never inherit rotation
  const f=q.focal||640,cy=q.cy??335;centre=q.cx??270;
  camera.fov=2*Math.atan(480/f)*180/PI;camera.setViewOffset(540,960,270-centre,480-cy,540,960);
  camera.updateMatrixWorld();
  for(const b of banks){
   const a=b.a+t*[.0013,.00255,.00415][b.i]*(q.wind??1),z=960-b.i*130;
   b.o.position.set(z*sin(a),z*Math.tan(b.e),-z*cos(a));
  }
  root.updateMatrixWorld(true);
  return {f,cy}
 }
 function project(x,y,z,f,cy){
  point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
  const d=-point.z;if(d<=.01)return null;
  return {x:centre+point.x*f/d,y:cy-point.y*f/d,s:f/d}
 }
 function direction(a,e,f,cy){
  const p=root.position;return project(p.x+sin(a),p.y+Math.tan(e),p.z-cos(a),f,cy)
 }
 function paint(l,t,q={}){
  const {f,cy}=pose(t,{...q,wind:l.speed}),pitch=q.pitch||0;
  const stops=[[-.03,l.horizon],[.045,skyMix(l.horizon,l.mid,.33)],[.178,l.mid],[.373,skyMix(l.mid,l.top,.75)],[.69,l.top]];
  // Elevation from the view ray. Extend above and below the viewport during tilt.
  const grad=c.createLinearGradient(0,-1920,0,2880);
  for(const [e,color] of stops)grad.addColorStop(s((cy-f*Math.tan(e-pitch)+1920)/4800),color);
  c.save();c.fillStyle=grad;c.fillRect(0,0,540,960);
  if(l.night)for(const [a,e,k] of stars){
   const p=direction(a,e,f,cy);if(!p||p.x<0||p.x>540||p.y<0||p.y>960)continue;
   c.globalAlpha=(1-l.blend)*(.73+.23*sin(a*200+t));oval(p.x,p.y,k,k,'#fffee5')
  }
  const p=direction(l.side*.232,.218+.265*l.elev,f,cy);
  if(p&&p.x>-250&&p.x<790&&p.y>-250&&p.y<1210){
   const r=(l.night?.023:.029)*p.s;
   const glow=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r*7);
   for(const [u,alpha] of [[0,'ff'],[.115,'ff'],[.145,'e1'],[.17,'6a'],[.28,'3c'],[.54,'1a'],[1,'00']])glow.addColorStop(u,l.sun+alpha);
   c.globalAlpha=Math.max(0,1-l.blend*1.45);c.fillStyle=glow;c.fillRect(0,0,540,960);
  }
  for(const b of banks){
   if(b.k%4===2&&l.cover<.4)continue;
   const m=b.o.matrixWorld.elements,p=project(m[12],m[13],m[14],f,cy);if(!p)continue;
   const w=(960-b.i*130)*p.s*b.width*(.81+l.cover*.64),h=w*b.h;
   if(p.x+w/2<0||p.x-w/2>540||p.y+h/2<0||p.y-h/2>960)continue;
   c.globalAlpha=Math.min(1,b.opacity*(.65+b.i*.105+l.cover*.25))*(l.night?.61:1);
   c.save();c.translate(p.x,p.y);c.scale(-l.side,1);c.drawImage(cloud(l,b.shape),-w/2,-h/2,w,h);c.restore()
  }
  c.restore();return true
 }
 // Spread texture creation over idle slices before audio starts.
 const warming=new Map();
 function warm(r){
  if(!r||SKY_INDOOR.has(r.place)||r.place==='underwater'||typeof requestIdleCallback==='undefined')return;
  const l=getSkyLook(r.light,r.weather),key=[l.mid,l.sun,l.blend].join(':');
  if(warming.has(key))return warming.get(key);
  const ids=[...new Set(banks.filter(b=>Math.cos(b.a)>.52).map(b=>b.shape))];
  if(ids.every(j=>textures.has(key+':'+j)))return;
  const job=new Promise(done=>{
   function one(){
    if(ids.length)cloud(l,ids.pop());
    if(ids.length)setTimeout(one,1);else {warming.delete(key);done()}
   }
   setTimeout(one,1)
  });
  warming.set(key,job);return job
 }
 return {warm,pose,paint,root,dome,camera,banks,clear:()=>textures.clear(),cacheSize:()=>textures.size}
})();
