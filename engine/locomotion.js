// Phase 10: deterministic logical-space movement, no live physics or per-frame pathfinding.
const FACING_ANGLES={front:0,front_right:45,right:90,back_right:135,back:180,back_left:-135,left:-90,front_left:-45};
const MOVE_ACTIONS=new Set(['walk','run','walk_talk']);
function normFacing(v){if(v==null)return undefined;const n=String(v).replace(/-/g,'_');if(!(n in FACING_ANGLES)&&n!=='auto')throw Error('Unknown facing: '+v);return n}
function movementFields(v,seconds){
 const o={};const point=(p,key)=>{if(!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n))||p[0]<-350||p[0]>890||p[1]<420||p[1]>860)throw Error(key+' must be [x,y] within the scene movement bounds.');return p.slice()};
 if(v.facing!=null)o.facing=normFacing(v.facing);
 if(v.turnTo!=null){o.turnTo=normFacing(v.turnTo);if(o.turnTo==='auto')throw Error('turnTo requires a named direction.')}
 if(v.position!=null)o.position=point(v.position,'position');
 if(v.movement!=null){const m=v.movement;if(typeof m!=='object'||Array.isArray(m))throw Error('movement must be an object.');
 const delay=m.delay??0,duration=m.duration??seconds-delay;
 if(!Number.isFinite(delay)||!Number.isFinite(duration)||delay<0||duration<=0||delay+duration>seconds+.001)throw Error('movement delay + duration must fit the scene.');
 if(m.avoidObstacles!=null&&typeof m.avoidObstacles!=='boolean')throw Error('avoidObstacles must be true or false.');
 if(m.via!=null&&(!Array.isArray(m.via)||m.via.length>16))throw Error('movement.via must be an array of up to 16 intermediate [x,y] points.');
 o.movement={to:point(m.to,'movement.to'),from:m.from==null?undefined:point(m.from,'movement.from'),via:m.via?.map((v,i)=>point(v,'movement.via['+i+']')),delay,duration,avoidObstacles:m.avoidObstacles!==false};
 }
 return o
}
function facingAngle(dx,dy){return Math.atan2(dx,dy)*180/Math.PI}
function blendAngle(a,b,p){return a+((b-a+540)%360-180)*p}
function smooth10(p){p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)}
function reach10(p){ // short acceleration/deceleration ramps, constant middle speed
 p=Math.max(0,Math.min(1,p));const a=.13;if(p<a)return p*p/(2*a*(1-a));if(p>1-a)return 1-(1-p)**2/(2*a*(1-a));return (p-a/2)/(1-a)
}
function makeMotionPath(from,to,obstacles,avoid){
 let pts=[from,to];
 if(avoid){for(const o of obstacles){if(pts.length>7)break;
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d2=dx*dx+dy*dy;if(d2<1)continue;
   const u=((o.x-a[0])*dx+(o.y-a[1])*dy)/d2;if(u<.08||u>.92)continue;
   const q=[a[0]+u*dx,a[1]+u*dy],dist=Math.hypot(q[0]-o.x,q[1]-o.y);
   if(dist>=o.radius||Math.hypot(a[0]-o.x,a[1]-o.y)<o.radius||Math.hypot(b[0]-o.x,b[1]-o.y)<o.radius)continue;
   const d=Math.sqrt(d2),nx=-dy/d,ny=dx/d,offset=o.radius+20;
   const opts=[1,-1].map(s=>[o.x+s*nx*offset,o.y+s*ny*offset]).filter(p=>p[0]>=-350&&p[0]<=890&&p[1]>=420&&p[1]<=860);
   if(opts.length){pts.splice(i+1,0,opts.sort((l,r)=>Math.abs(l[1]-q[1])-Math.abs(r[1]-q[1]))[0]);i++}
  }
 }}
 const lengths=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
 return {pts,lengths,length:lengths.reduce((a,b)=>a+b,0)}
}
function routePoint(path,d){let i=0;while(i<path.lengths.length-1&&d>path.lengths[i]){d-=path.lengths[i];i++}const a=path.pts[i],b=path.pts[i+1],f=path.lengths[i]?Math.max(0,Math.min(1,d/path.lengths[i])):1;return {x:mix(a[0],b[0],f),y:mix(a[1],b[1],f),angle:facingAngle(b[0]-a[0],b[1]-a[1]),segment:i,f}}
function assignMotion(r,base,history,seconds){
 const focus=!cameras.includes(r.camera);
 const all=base.map(a=>{const prev=history.get(a.name);const remembered=prev?.place===r.place?prev:null;
  const pos=a.movement?.from||a.position||(remembered?.tracked?remembered.pos:null)||[a.x,a.y];
  const tracked=!!(a.position||a.movement||remembered?.tracked);
  return {...a,x:pos[0],y:pos[1],baseK:a.k,tracked,priorFacing:remembered?.angle,explicitMotion:!!a.movement};
 });
 const fixed=r.props?.filter(o=>o&&typeof o==='object'&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&['table','chair','bench','sofa','bed','hospital_bed','potted_plant','wheelchair'].includes(o.type)).map(o=>({x:o.x,y:o.y,radius:35*(o.scale||1)+16}))||[];
 for(const a of all){
  let m=a.movement;
  if(!m&&MOVE_ACTIONS.has(a.action)&&a.tracked){let dir=a.facing&&a.facing!=='auto'?FACING_ANGLES[a.facing]:(a.priorFacing??(a.left?-90:90));let rad=dir*Math.PI/180,dist=a.action==='run'?165:115;m={to:[Math.max(-100,Math.min(640,a.x+Math.sin(rad)*dist)),Math.max(440,Math.min(800,a.y+Math.cos(rad)*dist))],delay:0,duration:r.seconds,avoidObstacles:true}}
  if(m){const obstacles=[...fixed,...all.filter(b=>b!==a&&!b.movement&&!MOVE_ACTIONS.has(b.action)).map(b=>({x:b.x,y:b.y,radius:36}))];
   const waypoints=[[a.x,a.y],...(m.via||[]),m.to],pts=[waypoints[0]];
   for(let i=1;i<waypoints.length;i++){const segment=makeMotionPath(waypoints[i-1],waypoints[i],obstacles,m.avoidObstacles);for(const q of segment.pts.slice(1)){const last=pts.at(-1);if(Math.hypot(q[0]-last[0],q[1]-last[1])>.001)pts.push(q);}}
   if(pts.length===1)pts.push(pts[0]);
   const lengths=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));a.route={pts,lengths,length:lengths.reduce((a,b)=>a+b,0)};
   a.moveDelay=m.delay/r.seconds*seconds;a.moveDuration=m.duration/r.seconds*seconds;
   a.tracked=true;
  }
  const end=a.route?routePoint(a.route,a.route.length):null;
  const angle=a.turnTo!=null?FACING_ANGLES[a.turnTo]:a.facing&&a.facing!=='auto'?FACING_ANGLES[a.facing]:end?.angle??a.priorFacing;
  history.set(a.name,{place:r.place,pos:end?[end.x,end.y]:[a.x,a.y],angle,tracked:a.tracked});
 }
 // A named camera frames the selected actor without deleting the other cast members.
 // Their positions remain identical to wide shots; the camera handles framing.

 return all
}
function motionPose(a,r,t,p){
 const local=Math.max(0,t-r.start),f=a.route?Math.max(0,Math.min(1,(local-a.moveDelay)/a.moveDuration)):0;
 let x=a.x,y=a.y,k=a.k,angle,walking=false,distance=0,routeProgress=0,movementGain=0;
 if(a.route){
  routeProgress=reach10(f);distance=a.route.length*routeProgress;
  const q=routePoint(a.route,distance);x=q.x;y=q.y;
  const turnRadius=a.movement?.via?.length?22:9,qa=routePoint(a.route,Math.max(0,distance-turnRadius)),qb=routePoint(a.route,Math.min(a.route.length,distance+turnRadius));
  angle=Math.hypot(qb.x-qa.x,qb.y-qa.y)>.001?facingAngle(qb.x-qa.x,qb.y-qa.y):q.angle;
  walking=a.route.length>.001&&local>=a.moveDelay&&local<a.moveDelay+a.moveDuration;movementGain=smooth10((local-a.moveDelay)/.15)*smooth10((a.moveDelay+a.moveDuration-local)/.19);
 }else if(MOVE_ACTIONS.has(a.action)){
  const end=a.x,dist=actorDistance(r,a),dir=a.facing&&a.facing!=='auto'?FACING_ANGLES[a.facing]:(a.left?-90:90),rad=dir*Math.PI/180;
  distance=dist*reach10(local/r.seconds);x=end-Math.sin(rad)*(dist-distance);y=a.y-Math.cos(rad)*(dist-distance);angle=dir;walking=local<r.seconds;movementGain=smooth10(local/.15)*smooth10((r.seconds-local)/.19);
 }
 if(a.facing&&a.facing!=='auto')angle=FACING_ANGLES[a.facing];else if(angle==null&&a.priorFacing!=null&&a.tracked)angle=a.priorFacing;
 if(a.turnTo!=null){const start=angle??a.priorFacing??0;angle=blendAngle(start,FACING_ANGLES[a.turnTo],smooth10(local/Math.min(.55,r.seconds)))}
 if(angle!=null&&a.priorFacing!=null&&!a.turnTo&&local<.23)angle=blendAngle(a.priorFacing,angle,smooth10(local/.23));
 if(a.tracked||a.route||MOVE_ACTIONS.has(a.action))k=(a.baseK||a.k)*Math.max(.56,Math.min(1.30,1+(y-716)*.00155));
 return {...a,x,y,k,angle,walking,distance,routeProgress,movementGain,motionActive:!!a.route||MOVE_ACTIONS.has(a.action)}
}
