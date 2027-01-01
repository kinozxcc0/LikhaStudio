// V3: baked environments remain available in parallel with the adaptive Three.js stage.
// Only the current and next environment are fetched; the source meshes remain available for offline baking.
const LIVE_GPU_ENABLED=false;
const STABLE_PLATES=(()=>{
 const images=new Map();
 const bound=6, base='./assets/environments/baked/';
 function invalidate(place){
  for(const key of cache.keys()){
   try{if(JSON.parse(key)[0]===place)cache.delete(key)}catch{}
  }
 }
 function load(map,key,url,onReady){
  if(map.has(key)){const e=map.get(key);map.delete(key);map.set(key,e);return e}
  if(typeof Image!=='function')return null;
  const img=new Image(),e={img,ready:false,failed:false,promise:null};
  img.decoding='async';
  e.promise=new Promise(resolve=>{
   const done=ok=>{
    if(e.ready||e.failed)return;
    e.ready=ok;e.failed=!ok;
    if(ok)onReady?.();resolve(ok);
   };
   img.onerror=()=>done(false);
   img.onload=()=>{if(img.decode)img.decode().then(()=>done(true),()=>done(true));else done(true)};
   img.src=url;
  });
  map.set(key,e);
  while(map.size>bound){let victim=[...map].find(([k,v])=>k!==key&&(v.ready||v.failed));if(!victim)break;map.delete(victim[0])}
  return e
 }
 function eligible(r){return !!r&&ALL_PLACES.includes(r.place)&&!r.signboard}
 function request(r){
  if(!eligible(r))return null;
  const clouded=['storm','rain','fog','snow'].includes(r.weather);
  const variant=r.place==='park'?(r.light==='night'?'night':clouded?'cloudy':r.light||'day'):'day';
  const file=variant==='day'?r.place:r.place+'-'+variant;
  const key=file+':'+(exportQuality?'full':'preview');
  return load(images,key,base+file+(exportQuality?'.webp':'-preview.webp'),()=>invalidate(r.place));
 }
 function paint(r,look){
  const e=request(r);if(!e?.ready)return false;
  c.save();c.drawImage(e.img,-165,0,870,960);
  // Shade only the opaque set, never the sky or actors. Cached per shot key.
  const inside=NATURE_WORLD.has(r.place)?NATURE_WORLD.interiors.has(r.place):SKY_INDOOR.has(r.place);
  c.globalCompositeOperation='source-atop';
  const side=look.side<0?0:540;
  const light=c.createLinearGradient(side,120,540-side,815);
  if(look.night){
   light.addColorStop(0,inside?'#ffcc8c17':'#435a9826');
   light.addColorStop(.65,inside?'#24234e51':'#10245283');
   light.addColorStop(1,inside?'#211c4174':'#121e45b5');
  }else{
   light.addColorStop(0,look.sun+(look.elev<.5?'38':'16'));
   light.addColorStop(.52,look.sun+'00');
   light.addColorStop(1,look.elev<.5?'#45274431':'#2036501b');
  }
  if(r.place!=='park'){
   if(look.night){c.globalAlpha=inside?.17:.39;rect(-165,0,870,960,'#1b2a58')}
   else if(r.light&&r.light!=='day'){c.globalAlpha=look.opacity;rect(-165,0,870,960,look.tint)}
  }
  c.globalAlpha=1-look.blend*.7;rect(-165,0,870,960,light);
  if(look.blend>.15){
   c.globalAlpha=look.blend*(inside?.1:.33);
   rect(-165,0,870,960,look.weather==='storm'?'#293654':look.horizon)
  }
  c.restore();return true
 }
 // Screen-space projection for the editor's pan/zoom camera. No sky bitmaps.
 // The light stays at infinity. Only the cloud banks drift with scene time.
 const cloudShapes=[
  'M-80 4 C-81 -6 -70 -12 -58 -10 C-52 -28 -36 -33 -24 -27 C-15 -60 29 -58 36 -25 C54 -30 64 -14 62 -9 C83 -11 90 6 72 10 Q45 15 14 13 Q-16 20 -39 12 C-55 15 -79 14 -80 4Z',
  'M-86 6 C-85 -3 -75 -9 -61 -7 C-62 -24 -44 -31 -31 -22 C-24 -33 -9 -33 1 -26 C13 -52 48 -48 50 -17 C58 -19 66 -15 68 -7 C88 -5 91 9 75 11 Q39 15 19 11 Q-8 16 -28 11 C-47 13 -87 16 -86 6Z',
  'M-88 4 Q-84 -6 -63 -5 C-58 -20 -44 -22 -35 -16 C-30 -39 1 -43 10 -21 C25 -30 39 -20 41 -9 Q52 -15 59 -5 C78 -6 85 4 75 7 Q23 12 -24 9 Q-98 12 -88 4Z'
 ];
 let paths;
 // Periodic placement keeps the complete silhouette beyond both screen edges.
 const banks=[
  [[-42,149,.58,2],[130,138,.59,1],[309,156,.55,0],[495,130,.65,2],[665,151,.64,1]],
  [[-15,100,.89,0],[238,111,.78,2],[520,95,.94,1],[790,93,.95,0]],
  [[-56,53,1.03,1],[309,57,.87,0],[623,47,1.25,2]]
 ];
 function sky(l,t,cam){
  paths??=cloudShapes.map(str=>new Path2D(str));
  const g=c.createLinearGradient(0,0,0,303);
  g.addColorStop(0,l.top);g.addColorStop(.54,l.mid);g.addColorStop(1,l.horizon);
  c.save();rect(0,0,540,960,g);
  if(l.night){
   for(let i=0;i<112;i++){
    const x=(i*257.4+30*Math.sin(i*13)+640)%540,y=(i*73.4+15*Math.cos(i*9)+220)%218;
    const r=i%9?.64:1.42;c.globalAlpha=(1-l.blend)*(.7+.21*Math.sin(t*.85+i*5));
    oval(x,y,r,r,'#fffde4');
    if(!(i%9)){oval(x,y,.39,3.4,'#ffffea');oval(x,y,2.9,.38,'#ffffea')}
   }
  }
  const {x,y}=skyLightPosition(l),radius=l.night?17:21;
  c.globalAlpha=Math.max(0,1-l.blend*1.4);
  const halo=c.createRadialGradient(x,y,0,x,y,radius*4.7);
  for(const [n,a] of [[0,'ff'],[.16,'ff'],[.196,'f6'],[.215,'de'],[.235,'83'],[.33,'4f'],[.68,'16'],[1,'00']])halo.addColorStop(n,l.sun+a);
  rect(0,0,540,360,halo);
  if(l.night){
   oval(x-6,y+5,3.4,3.4,'#c0cce9aa');oval(x+7,y-4,2.5,2.5,'#bccce7aa');oval(x+2,y+8,1.7,1.7,'#b6c3e477');
  }
  for(let i=0;i<3;i++){
   const width=[845,1075,1030][i],speed=[.85,1.64,2.52][i];
   const drift=t*speed*l.speed+(cam?.pos||0)*(.012+i*.014);
   const tint=l.night?'#8198c8':skyMix('#ffffff',l.sun,.28);
   const fill=c.createLinearGradient(0,-46,0,17);
   fill.addColorStop(0,skyMix(tint,l.color,l.blend*.84));
   fill.addColorStop(.67,skyMix(tint,l.horizon,.15+l.blend*.65));
   fill.addColorStop(1,skyMix(l.mid,l.horizon,.46));
   for(const [u,v,s,j] of banks[i]){
    const xx=((u+drift+144)%width+width)%width-144;
    if(xx<-125||xx>665)continue;
    // Keep the disc readable when a bank moves across it.
    const distance=Math.hypot((xx-x)*.42,v-15*s-y);
    const veil=.29+.71*Math.min(1,distance/58);
    c.save();c.translate(xx,v);c.scale(s,s);
    c.globalAlpha=(l.night?.34:.89)*(.68+i*.16)*veil;
    c.fillStyle=fill;c.fill(paths[j]);c.restore();
   }
  }
  c.restore();return true;
 }
 function prefetch(r,next){
  const entry=request(r);if(next)request(next);
  if(entry&&!entry.ready&&!entry.failed)entry.promise.then(ok=>{
   if(!playing&&!recording&&!exportQuality&&shots[idx]===r)paintFrame(t)
  });
  LIVE_STAGE.prefetch(r,next);SKY_V3.warm?.(r)
 }
 async function prepare(r,next){
  const e=request(r);if(next)request(next);await Promise.all([LIVE_STAGE.prepare(r),SKY_V3.warm?.(r)]);
  if(!e||e.ready||e.failed)return;
  // A slow full image must not switch the set between frames zero and one.
  let timer;
  try{
   await Promise.race([e.promise,new Promise(resolve=>timer=setTimeout(resolve,exportQuality?15000:2200))]);
   if(exportQuality&&!e.ready&&!e.failed)throw Error('The background is still loading. Please retry after it loads.');
  }finally{clearTimeout(timer)}
 }
 return {paint,sky,prefetch,prepare,request,eligible};
})();
