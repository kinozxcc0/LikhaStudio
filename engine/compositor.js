function footsteps(p){
 rect(0,0,540,960,grad(0,0,0,960,'#894c38','#ce8445','#f9c37a'));
 for(let j=0;j<13;j++)line(0,5*j*j,540,5*j*j,'#88483470',4);
 for(let x=-4;x<=4;x++)line(270+x*60,0,270+x*370,960,'#92513970',3);
 for(let j=0;j<70;j++)oval(23+(91*j)%501,10+(67*j)%935,5,2,'#7e3d2440');
 let progress=s(p*1.4),z=1.04+.26*progress;
 at(265,350+245*progress,()=>{
 for(const d of [-1,1]){
 let cycle=progress*PI*3,dy=d*sin(cycle)*64,dx=d*76+sin(cycle*2)*8;
 oval(dx,dy+31,61,13,'#44203850');
 let lift=max(0,d*cos(cycle))*42*(1-progress**5);
 line(dx-d*20,-699,dx,dy-lift,'#000',25);
 oval(dx+d*10,dy-lift,53,24,'#000')
 }
 },0,z)
 }
 
let lastPrefetchedShot=-1,lastPrefetchedQuality=false;
function shotIndexAt(sec){let lo=0,hi=shots.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(shots[mid].end>sec)hi=mid;else lo=mid+1}return lo}
function prepareScenePlate(r){const look=getSkyLook(r.light,r.weather),world=STREET_WORLD.has(r.place)?STREET_WORLD:ROOM_WORLD.has(r.place)?ROOM_WORLD:NATURE_WORLD.has(r.place)?NATURE_WORLD:null;return plate(r.bgKey,()=>{skyBakeLook=look;if(STABLE_PLATES.paint(r,look))return;if(world)world.paint(r,look);else stall(r.place,r.signboard,r.light);sceneFinish(r.place)})}
let warmToken=0;
function schedulePlateWarm(i){
 const token=++warmToken,quality=exportQuality,activeShots=shots,cur=shots[i];let next=null;
 for(let j=i+1;j<Math.min(shots.length,i+5);j++){if(shots[j].bgKey!==cur.bgKey){next=shots[j];break}}
 if(!next||cache.has(next.bgKey))return;
 STABLE_PLATES.request(next);
 const warm=()=>{if(token!==warmToken||activeShots!==shots||quality!==exportQuality||cache.has(next.bgKey))return;const e=STABLE_PLATES.request(next);if(e&&!e.ready&&!e.failed)return;prepareScenePlate(next)};
 // Never dispatch a heavy synchronous custom-sign bake from the animation frame itself.
 if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:900});
}
// Account for time spent by the browser compositing a frame after Canvas
// commands have returned. Media time and export resolution stay independent.
let previewBudget=1;
const PREVIEW_CADENCE=(()=>{
 let previous=0,revision=-1,gaps=[];
 return function(){
  if(exportQuality||!playing||recording||typeof location==='undefined'){
   previous=0;gaps.length=0;previewBudget=1;
   return
  }
  const now=performance.now();
  if(revision!==startRevision){previous=0;revision=startRevision;gaps.length=0}
  if(previous&&now-previous<550)gaps.push(now-previous);
  previous=now;
  if(gaps.length<18)return;
  gaps.sort((a,b)=>a-b);
  const median=gaps[9],tail=gaps[15];gaps.length=0;
  if(median>31||tail>48){
   const scale=Math.min(renderScale,previewBudget);
   previewBudget=Math.min(previewBudget,scale>.5?.5:scale>.375?.375:1/3);
  }
 }
})();
function paintFrame(sec,forced){
 PREVIEW_CADENCE();
 syncRenderScale();
 const fw=Math.round(1080*renderScale),fh=Math.round(1920*renderScale);if(canvas.width!==fw||canvas.height!==fh){canvas.width=fw;canvas.height=fh}
 t=min(total,max(0,sec));tl.seek(t,false);let i=shotIndexAt(t);
 idx=i;
 const r=shots[i],p=s((t-r.start)/r.seconds);
 let poses=r.layout.map(a=>motionPose(a,r,t,p));
 const shotCam=smoothShotCamera(r,t,cam,poses);
 const z=shotCam.zoom;
 const skyLook=getSkyLook(r.light,r.weather),indoor=NATURE_WORLD.has(r.place)?NATURE_WORLD.interiors.has(r.place):SKY_INDOOR.has(r.place);
 const room=ROOM_WORLD.has(r.place),street=STREET_WORLD.has(r.place), world=street?STREET_WORLD:room?ROOM_WORLD:NATURE_WORLD.has(r.place)?NATURE_WORLD:null;
 if(i!==lastPrefetchedShot||exportQuality!==lastPrefetchedQuality){lastPrefetchedShot=i;lastPrefetchedQuality=exportQuality;STABLE_PLATES.prefetch(r,shots[i+1]);schedulePlateWarm(i)}
 const live=LIVE_STAGE.frame(r,shotCam,t,poses,skyLook,indoor);
 if(live)poses=live.projected;else {
  // While scrubbing, let the decoder finish instead of constructing thousands
  // of polygons for a throwaway frame. prefetch repaints the current shot.
  if(typeof location!=='undefined'&&!playing&&!exportQuality&&!cache.has(r.bgKey)){
   const pendingPlate=STABLE_PLATES.request(r);
   if(pendingPlate&&!pendingPlate.ready&&!pendingPlate.failed){
    $('scrub').value=t;$('clock').textContent=fmt(t)+' / '+fmt(total);
    return
   }
  }
  poses=LIVE_STAGE.fallback(r,shotCam,poses);prepareScenePlate(r)
 }
 if(!world&&!indoor)plate('sky',sky); // R4 worlds have no compulsory foreground geometry.
 c.setTransform(canvas.width/540,0,0,canvas.height/960,0,0);c.lineJoin=c.lineCap='round';
 c.save();
 if(shotCam.roll){c.translate(270,480);c.rotate(shotCam.roll);const pad=1+Math.abs(shotCam.roll)*1.8;c.scale(pad,pad);c.translate(-270,-480)}
 function layer(key,depth){
 const k=1+(z-1)*depth;
 // Low-power projection. Sweep distant scenery at a different rate from the stage.
 if(depth===1&&(shotCam.orbit||shotCam.travel||shotCam.lift)){
  const img=cache.get(key),a=shotCam.orbit||0,l=shotCam.lift||0,h=shotCam.travel||0;
  const sx=Math.max(1,1+.035*h+.042*Math.abs(a)),sy=Math.max(1,1+.06*Math.abs(l));
  const margin=Math.max(0,435-270/k-Math.abs(shotCam.pos)),dx=Math.max(-margin,Math.min(margin,200*a));
  const dy=Math.max(-472*(k-1)-shotCam.dip,Math.min(488*(k-1)-shotCam.dip,l*83));
  at(270+(shotCam.pos+dx)*k,472+shotCam.dip+dy,()=>c.drawImage(img,-435,-472,870,960),0,k*sx,k*sy);return
 }
 at(270+shotCam.pos*k*depth,472+shotCam.dip*depth,()=>c.drawImage(LENS.soft(cache.get(key),r,shotCam),-435,-472,870,960),0,k)
 }
 if((indoor||room)&&!(room&&ROOM_WORLD.facades.has(r.place)))rect(0,0,540,960,skyLook.horizon);else{SKY_DOME.paint(skyLook,t,live?.sky||shotCam);if(!world)layer('sky',.36);
 if(r.weather==='fog'||r.weather==='rain'||r.weather==='storm'){c.save();c.globalAlpha=skyLook.blend*.29;rect(0,318,540,300,grad(0,318,0,618,skyLook.horizon+'00',skyLook.horizon,skyLook.horizon+'00'));c.restore();}}
 if(live){c.drawImage(LENS.soft(live.image,r,shotCam,true),0,0,540,960);LIVE_STAGE.sample(live)}else if(world){layer(r.bgKey,1);at(270+shotCam.pos*z,472+shotCam.dip,()=>{c.translate(-270,-472);world.motion(r,t,skyLook)},0,z)}else if(['object','phone_screen'].includes(r.camera)){layer(r.bgKey,.87);}else if(r.layout.length>3){
 const edge=r.layout[0].y-35, key=cache.get(r.bgKey);
 at(270+shotCam.pos*z*.7,472,()=>{
 c.drawImage(key,0,0,key.width,key.height*(1332/1920),-435,-472,870,edge);
 c.drawImage(key,0,key.height*(1332/1920),key.width,key.height*(588/1920),-435,edge-473,870,962-edge);
 },0,1+(z-1)*.87)
 }else layer(r.bgKey,.87);
 if(!world&&!indoor){let k=1+(z-1)*.87;at(270+shotCam.pos*k*.87,472+shotCam.dip*.87,()=>{c.translate(-270,-472);WATER_SURFACE.paint(r,skyLook,t)},0,k)}
 if(!world||REAL_WORLD.mode()!=='webgl')skySceneLight(skyLook,indoor||room);
 if(world)WORLD_ATMOSPHERE.grade(skyLook,!indoor||room&&ROOM_WORLD.facades.has(r.place));
 LENS.grade(skyLook,indoor);
 if(!['phone_screen','feet','object'].includes(r.camera))at(270+shotCam.pos*z,472+shotCam.dip,()=>{c.translate(-270,-472);drawWorldObjects(r,t)},0,z);
 let a=forced;
 if(a==null&&voiceOn&&analyser&&playing){
 analyser.getByteTimeDomainData(bins);let sum=0;for(const n of bins)sum+=(n-128)**2;
 a=s(Math.sqrt(sum/bins.length)/14)
 }
 if(a==null&&voiceOn)a=voiceEnvelopeAt(t);
 if(a==null)a=.22+.78*abs(sin(14*t)*cos(4*t));
 if(voiceOn&&t>=audio.duration)a=0;
 if(r.speaker==='Narrator')a=0;
 if(r.camera==='feet')footsteps(p);
 else if(!['object','phone_screen'].includes(r.camera))at(270+shotCam.pos*z,472+shotCam.dip,()=>{
 if(r.props?.length)furniture(r.props,r,t,p,false,false,'ground');
 if(r.props?.some(o=>(o.type||o)==='chair')&&!r.layout.some(a=>['sit','eat','sit_laugh'].includes(a.action))){sceneChair(r.layout.some(a=>a.x>325)?-169:169)}
 for(const pose of poses.slice().sort((a,b)=>a.y-b.y)){
 const {name,x,y,k,left,action}=pose;
 if(['sit','eat','sit_laugh'].includes(action))sceneChair(x-270,y-472,k*1.45);
 if(!indoor&&r.place!=='underwater'&&pose.approvedDesign)directionalGroundShadow(pose,skyLook);
 LENS.focus(r,shotCam,pose,()=>drawActor(name,x-270,y-472,k,r,t,p,a,pose))
 }
 },0,z);
 if(!['feet','phone_screen'].includes(r.camera)&&r.props?.length){
 if(r.camera==='object'){rect(0,0,540,960,'#221d2a66');at(270,492,()=>{c.translate(0,-127);furniture(r.props.map(v=>typeof v==='object'?{type:v.type,label:v.label}:v),r,t,p,true)},0,min(3.7,4.4/r.props.length)+.12*p, min(3.7,4.4/r.props.length)+.12*p)}
 else at(270+shotCam.pos*z,472+shotCam.dip,()=>{let table3=false;if(room){c.save();c.translate(-270,-472);table3=ROOM_WORLD.storyTable(r);c.restore()}furniture(r.props,r,t,p,false,table3,'table')},0,z)
 }

 c.restore();
 drawEffects((indoor||room)&&!(room&&ROOM_WORLD.facades.has(r.place))?{...r,weather:'clear'}:r,t);
 if(indoor){const shade=c.createRadialGradient(267,430,255,270,465,579);shade.addColorStop(0,'#2a193100');shade.addColorStop(1,'#2a122c26');rect(0,0,540,960,shade)}
 if(r.camera==='phone_screen')drawPhoneScreen(r);
 let j=r.breaks.findIndex(end=>end>p);if(j<0)j=r.chunks.length-1;
 const cue=r.cues?.find(q=>t-r.start>=q.start&&t-r.start<q.end);
 const txt=r.cues?(cue?.text||''):(r.chunks[j]||'');
 if(r.subtitleMode==='bubble'&&r.text)drawSpeechBubble(r);
 if(txt&&r.subtitleMode==='chunk')at(270,778,()=>{
 c.font='900 35px Arial';
 c.textAlign='center';c.lineJoin=c.lineCap='round';c.lineWidth=9;
 c.strokeStyle='#140f17';c.shadowColor='#26192399';c.shadowBlur=6;c.shadowOffsetY=5;
 const tw=c.measureText(txt).width;if(tw>460)c.scale(460/tw,1);c.strokeText(txt,0,0);c.shadowColor='transparent';c.fillStyle='#fff';c.fillText(txt,0,0)
 },0,1);
 $('scrub').value=t;$('clock').textContent=fmt(t)+' / '+fmt(total);$('startupPoster').hidden=true
}

function drawSpeechBubble(r){
 const text=r.text.trim();if(!text)return;
 let rows=[],lineText='';c.font='bold 22px Arial';
 for(const word of text.split(/\s+/).flatMap(w=>w.match(/.{1,28}/gu)||[])){let candidate=lineText?lineText+' '+word:word;if(c.measureText(candidate).width>418&&lineText){rows.push(lineText);lineText=word}else lineText=candidate}
 if(lineText)rows.push(lineText);const size=rows.length>7?18:22, rowH=size+6, h=rows.length*rowH+28, y=760-h/2;
 c.save();rect(36,y,468,h,'#fffaf0',17,ink,3);if(r.speaker!=='Narrator')poly([250,y,268,y-18,286,y],'#fffaf0',ink,2);
 c.font='bold '+size+'px Arial';c.textAlign='center';c.fillStyle=ink;for(let i=0;i<rows.length;i++)c.fillText(rows[i],270,y+22+i*rowH,430);c.restore();
}

function drawPhoneScreen(r){
 const m=r.phoneMessage;
 c.save();
 rect(0,0,540,960,'#101525ab');
 oval(270,720,151,18,'#0d122a66');
 rect(100,85,340,648,'#21252b',39,'#11141a',4);
 rect(109,94,322,630,'#f4f6f4',31);
 rect(109,94,322,111,'#dfeae8',30);
 rect(109,145,322,60,'#dfeae8');
 rect(226,104,88,14,'#252a31',7);
 c.font='600 15px Arial'; c.fillStyle='#364653';c.textAlign='left';c.fillText('9:41',131,127);
 c.strokeStyle='#526c6e';c.lineWidth=2;c.strokeRect(386,118,20,9);rect(388,120,15,5,'#526c6e',1);
 oval(151,166,20,20,'#638b88');
 c.font='bold 22px Arial';c.textAlign='center';c.fillStyle='#fff';c.fillText(m.sender.charAt(0).toUpperCase(),151,173);
 c.textAlign='left';c.fillStyle='#263942';c.font='bold 23px Arial';c.fillText(m.sender,182,174,216);
 line(120,205,420,205,'#bdcfcb',1.5);
 c.textAlign='center';c.font='15px Arial';c.fillStyle='#687b80';c.fillText('Ngayong gabi',270,239);
 c.font='22px Arial';c.textAlign='left';
 const lines=[];let lineText='';
 for(const word of m.text.split(/\s+/)){let next=lineText?lineText+' '+word:word;if(c.measureText(next).width>244&&lineText){lines.push(lineText);lineText=word}else lineText=next}
 if(lineText)lines.push(lineText);
 let h=30+lines.length*31;
 rect(126,266,273,h,'#dcebe7',15);
 c.fillStyle='#203935';for(let i=0;i<lines.length;i++)c.fillText(lines[i],142,294+i*31,242);
 c.font='14px Arial';c.fillStyle='#748684';c.fillText('Natanggap',131,266+h+24);
 rect(125,647,290,43,'#e4e9e7',21);
 c.font='17px Arial';c.fillStyle='#758381';c.fillText('Mensahe…',145,674);
 rect(224,707,92,5,'#393c40',3);
 c.restore();
}
