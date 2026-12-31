// R7: pre-rendered 3D environment images. No WebGL contexts are created in the live editor.
// Only the current and next environment are fetched; the source meshes remain available for offline baking.
const LIVE_GPU_ENABLED=false;
const STABLE_PLATES=(()=>{
 const images=new Map(),skyImages=new Map();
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
  const key=r.place+':'+(exportQuality?'full':'preview');
  return load(images,key,base+r.place+(exportQuality?'.webp':'-preview.webp'),()=>invalidate(r.place));
 }
 function paint(r,look){
  const e=request(r);if(!e?.ready)return false;
  c.save();c.drawImage(e.img,-165,0,870,960);
  // Daytime geometry and shadows are real offline renders; local grading supplies the other moods.
  if(look.night){c.globalCompositeOperation='source-atop';rect(-165,0,870,960,'#23345c88')}
  else if(r.light&&r.light!=='day'){c.globalCompositeOperation='source-atop';c.globalAlpha=look.opacity*.9;rect(-165,0,870,960,look.tint)}
  if(look.blend>.15){c.globalCompositeOperation='source-atop';c.globalAlpha=look.blend*.25;rect(-165,0,870,960,look.horizon)}
  c.restore();return true
 }
 function skyKey(l){return l.night?'night':l.blend>.4?'storm':l.elev<.15?'evening':l.elev<.25?'dawn':l.elev<.5?'afternoon':'day'}
 function skyRequest(l){let key=skyKey(l);return load(skyImages,key,base+'sky-'+key+'.webp')}
 function sky(l,t,cam){const e=skyRequest(l);if(!e?.ready)return false;
  // Small animated pan keeps the cloud layer from looking completely static.
  const x=Math.sin(t*.045)*8-(cam?.pos||0)*.12;c.drawImage(e.img,-18+x,-10,576,984);return true
 }
 function needsSky(r){return r&&(NATURE_WORLD.has(r.place)?!NATURE_WORLD.interiors.has(r.place):!SKY_INDOOR.has(r.place)||ROOM_WORLD.facades.has(r.place))}
 function prefetch(r,next){request(r);if(next)request(next);if(needsSky(r))skyRequest(getSkyLook(r.light,r.weather));if(needsSky(next))skyRequest(getSkyLook(next.light,next.weather))}
 async function prepare(r,next){prefetch(r,next);const e=request(r),s=needsSky(r)?skyRequest(getSkyLook(r.light,r.weather)):null;const pending=[e,s].filter(x=>x&&!x.ready&&!x.failed);if(pending.length){let timer;await Promise.race([Promise.all(pending.map(x=>x.promise)),new Promise(resolve=>timer=setTimeout(resolve,1800))]);clearTimeout(timer)}}
 return {paint,sky,prefetch,prepare,request,eligible};
})();
