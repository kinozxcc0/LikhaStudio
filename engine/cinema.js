// Shot timing uses the smootherstep glide described in Mr omi's story.ts (MIT).
// All parameters here are seconds or logical 540x960 pixels, never device frames.
const CINEMA=(()=>{
 const moves='cinematic_push cinematic_pull glide_left glide_right tracking side_tracking front_tracking rear_tracking orbit_left orbit_right crane_up crane_down dolly_zoom reveal reaction rack_focus'.split(' ');
 const views='extreme_wide full_body medium medium_close close_up extreme_close over_shoulder low_angle high_angle overhead bird_eye three_quarter side_profile pov dutch'.split(' ');
 const ids=[...moves,...views],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function glide(u){u=s(u);return u*u*u*(10+u*(-15+6*u))}
 function target(r,poses){
  return poses.find(a=>a.name===r.camera)||poses.find(a=>a.name===r.focusName)||poses.find(a=>a.name===r.speaker)||poses.find(a=>a.motionActive)||poses[0]
 }
 function aim(r,a,time){
  if(!a.route)return a;
  const sample=delta=>routePoint(a.route,a.route.length*reach10((time+delta-r.start-a.moveDelay)/a.moveDuration));
  const b=sample(-.35),d=sample(.35),ahead=sample(.55);
  return {x:(b.x+2*a.x+d.x)/4+.18*(ahead.x-b.x),y:(b.y+2*a.y+d.y)/4}
 }
 function compose(q,r,time,poses){
  const id=r.camera,u=glide((time-r.start)/r.seconds),a=target(r,poses),sweep=u*2-1;
  // The baked tracking camera pans by shifting the stage in logical pixels.
  // Keep this separate from physical travel and the live stage's own view.
  q.skyFollow=+(!!r.cameraFollow||id==='tracking'||id.endsWith('_tracking'));
  const key=!r.actorLens&&ids.includes(id);
  if(!key){
   if(a&&id===a.name){const pt=aim(r,a,time);q.pos=270-pt.x;q.dip=356-472-(pt.y-247*a.k-472)*q.zoom}
   return q
  }
  const sign=id.endsWith('left')||id==='crane_down'?-1:1;
  const reaction=glide((time-r.start)/Math.min(.52,r.seconds*.55));
  const zoom={cinematic_push:1.05+.72*u,cinematic_pull:1.77-.72*u,glide_left:1.26,glide_right:1.26,
   tracking:1.28+.13*u,side_tracking:1.37,front_tracking:1.46,rear_tracking:1.42,orbit_left:1.44,orbit_right:1.44,
   crane_up:1.32,crane_down:1.32,dolly_zoom:1.6,reveal:1.95-.95*u,reaction:1.55+.94*reaction,rack_focus:1.39,
   extreme_wide:1,full_body:1.18,medium:1.9,medium_close:2.45,close_up:3.06,extreme_close:3.75,over_shoulder:1.65,
   low_angle:1.37,high_angle:1.34,overhead:1.28,bird_eye:1.12,three_quarter:1.56,side_profile:1.52,pov:1.88,dutch:1.44};
  q.zoom=zoom[id];q.dip=q.pos=0;
  let travel=0;
  if(a){
   let pt=aim(r,a,time),ty=pt.y,tx=pt.x,k=a.k;
   if(id==='rack_focus'&&poses.length>1){
    const other=poses.find(v=>v.name!==a.name),v=glide((u-.22)/.56);
    tx=mix((a.x+other.x)*.5,mix(a.x,other.x,v),.12);ty=mix(a.y,other.y,v);k=mix(a.k,other.k,v);
    q.focus=v
   }
   if(id==='over_shoulder'&&poses.length>1)tx=mix(tx,poses.find(v=>v.name!==a.name).x,.36);
   const group=poses.length>1&&['extreme_wide','glide_left','glide_right','reveal','full_body'].includes(id);
   const center=group?270:tx;
   q.pos=270-center;
   const frameY=mix(r.subtitleMode==='none'?820:714,350,s((q.zoom-1.36)/.62));
   const pivot=ty-248*k*s((q.zoom-1.36)/.62);
   q.dip=frameY-472-(pivot-472)*q.zoom;
   if(!group)q.dip=Math.max(q.dip,48-472-(ty-326*k-472)*q.zoom);
  }
  if(id.startsWith('glide_'))q.pos-=sign*58*sweep;
  if(id.startsWith('crane_'))q.dip+=sign*55*sweep;
  if(id.startsWith('orbit_'))q.pos+=sign*38*sweep;
  if(id==='side_tracking'||id==='side_profile')q.pos+=a?.left?-25:25;
  if(id==='dolly_zoom')travel=1.45*sweep;
  q.orbit=({orbit_left:-.282*sweep,orbit_right:.282*sweep,three_quarter:.34,side_profile:-.23,over_shoulder:-.23,side_tracking:.15,front_tracking:-.07,rear_tracking:.08,pov:.09})[id]||0;
  q.lift=({low_angle:-.26,high_angle:.34,overhead:.83,bird_eye:1.04,crane_up:.24*sweep,crane_down:-.24*sweep})[id]||0;
  q.travel=travel;q.roll=id==='dutch'?.055*sweep:0;
  return q
 }
 function finish(q,r,t){
  const old=r.cameraBridge;
  if(old){
   const dist=Math.hypot(old.pos-q.pos,(old.dip-q.dip)*.44,(old.zoom-q.zoom)*124);
   const dur=Math.min(r.seconds*.63,r.camera==='reaction'?.42:clamp(.58+.002*dist,.62,1.25));
   const f=glide((t-r.start)/dur);
   for(const key of ['zoom','pos','dip','travel','roll','orbit','lift','skyFollow'])q[key]=mix(old[key]||0,q[key]||0,f);
  }
  const limit=Math.max(0,435-270/q.zoom);
  q.pos=clamp(q.pos,-limit,limit);q.dip=clamp(q.dip,-488*(q.zoom-1),472*(q.zoom-1));
  // Distinguish a physical truck from a pan or tilt. Translation alone never scrolls the sky.
  q.yaw=r.camera.startsWith('pan')?-q.pos/640:-(q.orbit||0)*.51;
  // Convert the pan to a view angle, leaving the dome and cloud rings world-aligned.
  if(q.skyFollow&&!r.camera.startsWith('pan'))q.yaw-=q.skyFollow*Math.atan(q.pos/640);
  q.pitch=r.camera.startsWith('tilt')?q.dip/640:-(q.lift||0)*.21;
  q.focal=640*q.zoom*(1-(q.travel||0)/6);
  q.cy=472+(335-472)*q.zoom+(q.pitch?0:q.dip);
  return q
 }
 return {ids,glide,compose,finish,target}
})();
