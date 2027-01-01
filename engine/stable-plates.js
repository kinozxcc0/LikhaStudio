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
  const clouded=['storm','rain','fog','snow'].includes(r.weather);
  const variant=r.place==='park'?(r.light==='night'?'night':clouded?'cloudy':r.light||'day'):'day';
  const file=variant==='day'?r.place:r.place+'-'+variant;
  const key=file+':'+(exportQuality?'full':'preview');
  return load(images,key,base+file+(exportQuality?'.webp':'-preview.webp'),()=>invalidate(r.place));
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
 // The dome is projected into two periodic density maps. Only the x
 // offsets evolve; absolute shot time keeps seeks and exports repeatable.
 const banks=()=>[0,1].map(i=>load(skyImages,i,base+'cloud-bank-'+i+'.webp'));
 function sky(l,t,cam){
  const layers=banks(),pan=(cam?.pos||0),pitch=(cam?.dip||0);
  const horizon=Math.max(270,Math.min(470,335+(cam?.zoom-1||0)*-137+pitch));
  const g=c.createLinearGradient(0,0,0,horizon+30);
  g.addColorStop(0,l.top);g.addColorStop(.55,l.mid);g.addColorStop(1,l.horizon);
  c.save();rect(0,0,540,960,g);
  if(l.night){
   c.save();c.globalAlpha=1-l.blend;
   for(let i=0;i<126;i++){
    const xx=((i*179.41+Math.sin(i*131)*107+pan*.047)%601+601)%601-30;
    const yy=(i*53.6+47*Math.sin(i*1.2))%(horizon*.83);
    oval(xx,yy,.38+(i%5)*.13,.38+(i%5)*.13,i%4?'#fcf5d9aa':'#e1eeff')}
   c.restore();
  }
  const x=270+l.side*147+pan*.08,y=Math.max(43,horizon*(1-l.elev*.95)-19);
  if(l.blend<.6){
   c.save();c.globalAlpha=1-l.blend*1.5;
   const halo=c.createRadialGradient(x,y,5,x,y,l.night?74:155);
   for(const [stop,alpha] of [[0,'cd'],[.16,'63'],[.5,'1d'],[1,'00']])halo.addColorStop(stop,l.sun+alpha);
   rect(0,0,540,horizon+130,halo);
   const radius=l.night?15:17;oval(x,y,radius,radius,l.sun);
   if(l.night){oval(x+4,y-5,3.3,3.4,'#c6cabe95');oval(x-7,y+3,2.7,2.7,'#b3b7b983')}
   c.restore()
  }
  for(let i=0;i<2;i++){
   if(!layers[i]?.ready)continue;
   const w=i?900:755,h=w*704/1792;
   const drift=(t*(i?1.95:.73)*l.speed+pan*(i?.092:.045)+(i?116:354))%w;
   const start=(drift+w)%w-w,top=i?horizon-h-14:horizon-h*.89;
   c.globalAlpha=(l.night?.14:l.weather==='storm'?.26:.79)*(i?.94:.75);
   for(let dx=start;dx<540;dx+=w)c.drawImage(layers[i].img,dx,top,w+.4,h);
  }
  c.globalAlpha=1;
  if(l.blend>.12){c.globalAlpha=l.blend*.55;rect(0,0,540,960,l.color)}
  c.restore();return true;
 }
 function needsSky(r){return r&&(NATURE_WORLD.has(r.place)?!NATURE_WORLD.interiors.has(r.place):!SKY_INDOOR.has(r.place)||ROOM_WORLD.facades.has(r.place))}
 function prefetch(r,next){request(r);if(next)request(next);if(needsSky(r)||needsSky(next))banks()}
 async function prepare(r,next){prefetch(r,next);const e=request(r),s=needsSky(r)?banks():[];const pending=[e,...s].filter(x=>x&&!x.ready&&!x.failed);if(pending.length){let timer;await Promise.race([Promise.all(pending.map(x=>x.promise)),new Promise(resolve=>timer=setTimeout(resolve,1800))]);clearTimeout(timer)}}
 return {paint,sky,prefetch,prepare,request,eligible};
})();
