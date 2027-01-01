// Lens effects are behind captions. Never apply a grade to the character art.
const LENS=(()=>{
 let cache=new WeakMap(),scratch,actorCanvas;
 const bin=(w,h)=>{const b=document.createElement('canvas');b.width=w;b.height=h;return b};
 function soft(img,r,q,live=false){
  const amount=r.camera==='rack_focus'?2.4: Math.max(0,Math.min(3.2,(q.zoom-1.58)*1.58));
  if(amount<.36||['phone_screen','object','feet'].includes(r.camera))return img;
  const key=Math.round(amount*3);
  if(!live&&cache.get(img)?.key===key)return cache.get(img).canvas;
  const w=Math.round(img.width*.48),h=Math.round(img.height*.48);
  if(live&&scratch?.width!==w)scratch=bin(w,h);
  const b=live?scratch:bin(w,h),ctx=b.getContext('2d');
  ctx.clearRect(0,0,w,h);
  ctx.filter='blur('+Math.max(.45,key/3*renderScale*.96)+'px)';
  ctx.drawImage(img,0,0,w,h);ctx.filter='none';
  if(!live)cache.set(img,{key,canvas:b});
  return b
 }
 function focus(r,q,a,draw){
  if(r.actorLens||(r.camera!=='rack_focus'&&r.camera!=='over_shoulder')||r.layout.length<2||!c.getTransform)return draw();
  const first=CINEMA.target(r,r.layout).name;
  const k=r.camera==='over_shoulder'?(a.name===first?0:.53):a.name===first?q.focus:1-q.focus;
  if(k<.06)return draw();
  const orig=c;
  if(!actorCanvas||actorCanvas.width!==canvas.width||actorCanvas.height!==canvas.height)actorCanvas=bin(canvas.width,canvas.height);
  try{
   c=actorCanvas.getContext('2d');c.resetTransform();c.clearRect(0,0,actorCanvas.width,actorCanvas.height);
   const m=orig.getTransform();c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);draw()
  }finally{c=orig}
  c.save();c.resetTransform();c.filter='blur('+(5*k*renderScale)+'px)';c.drawImage(actorCanvas,0,0);c.restore()
 }
 function grade(l,indoor){
  c.save();
  const g=c.createLinearGradient(0,0,0,960);
  g.addColorStop(0,l.sun+(indoor?'08':'03'));g.addColorStop(.56,l.horizon+'00');
  g.addColorStop(1,l.night?'#15214242':l.elev<.5?'#58304a22':'#19395610');
  c.fillStyle=g;c.fillRect(0,0,540,960);c.restore()
 }
 return {soft,focus,grade,clear(){cache=new WeakMap();actorCanvas=scratch=null}}
})();
