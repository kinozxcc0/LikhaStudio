function layout(r,focus){
 const list=focus?r.people.filter(a=>a.name===r.camera):r.people,n=list.length;
 const rows=n<=3?1:n<=8?2:3,cols=Math.ceil(n/rows);
 const giver=n===2&&list.find(a=>a.action==='give'&&a.hold);
 const exchange=giver&&list.some(a=>a.action==='receive'&&(!a.hold||a.hold===giver.hold));
 const k=n<3?1:n===3?.78:n<=4?.72:n<=6?.64:n<=8?.54:.46;
 return list.map((person,i)=>{
 const row=Math.floor(i/cols),count=min(cols,n-row*cols),depth=rows-1-row;
 const x=270+(i%cols-(count-1)/2)*(count===1?0:count===2?(exchange?136:238):count===3?174:129);
 const left=x===270?person.left:x>270;
 return {...person,left,x,y:716-depth*(k*347+4),k:k*(person.girl?.965:1)*(1-depth*.042)}
 })
}
function build(paint=true){
 $('dl').hidden=true;stop();t=0;idx=-1;let t0=0;
 const times=timings(data.scenes),history=new Map();
 if(tl)tl.kill();tl=gsap.timeline({paused:true});cam={zoom:1,pos:0,dip:0};
 shots=data.scenes.map((r,i)=>{
 const seconds=times[i]-t0,focus=!cameras.includes(r.camera),pan=['pan','pan_left','pan_right'].includes(r.camera),group=r.people.length>=3;
 const detail=focus?2.30:group?1.075:r.people.length===2?1.16:1.36;
 let from={zoom:1,pos:0,dip:0},to={zoom:1,pos:0,dip:0};
 if(focus){from={zoom:2.06,pos:0,dip:-12};to={zoom:2.33,pos:0,dip:-18}}
 else if(['push','slow_zoom'].includes(r.camera)){to.zoom=r.camera==='slow_zoom'?(1+detail)/2:detail}
 else if(r.camera==='pull'){from.zoom=detail;to.zoom=1}
 else if(pan){let shift=group?7:26;if(r.camera==='pan_right')shift=-shift;from={zoom:1.13,pos:shift,dip:0};to={zoom:1.13,pos:-shift,dip:0}}
 else if(['tilt_up','tilt_down'].includes(r.camera)){const d=r.camera==='tilt_up'?24:-24;from={zoom:1.12,pos:0,dip:-d};to={zoom:1.12,pos:0,dip:d}}
 tl.set(cam,from,t0);tl.to(cam,{...to,duration:seconds,ease:'sine.inOut'},t0);
 r.layout=assignMotion(r,layout(r,false),history,seconds);
 let shot={...r,seconds,start:t0,end:t0+seconds,chunks:[],cameraEnd:to};
 let words=r.text.replace(/,/g,' ').replace(/["“”„«»]/g,'').trim().split(/\s+/).flatMap(w=>w.match(/.{1,23}/gu)||[]);let line='';
 for(const word of words){if(line&&(line.length+word.length>17||line.split(' ').length===3)){shot.chunks.push(line);line=''}line+=(line?' ':'')+word}
 shot.chunks.push(line);
 if(shot.chunks.length>1&&line.length<=4){
 const before=shot.chunks.at(-2);
 if((before+' '+line).length<=23){shot.chunks.pop();shot.chunks[shot.chunks.length-1]=before+' '+line}
 else if(before.includes(' ')){let a=before.split(' ');shot.chunks[shot.chunks.length-1]=a.pop()+' '+line;shot.chunks[shot.chunks.length-2]=a.join(' ')}
 }
 let weight=0;
 shot.breaks=shot.chunks.map(line=>weight+=wordWeight(line));
 shot.breaks=shot.breaks.map(v=>v/weight);
 // Approximate chunk boundaries in voiced time, not time spent in pauses.
 if(voiceOn&&align?.ranges?.length&&shot.chunks.length>1){
  const spans=align.ranges.filter(([a,b])=>b>shot.start&&a<shot.end).map(([a,b])=>[max(shot.start,a),min(shot.end,b)]);
  let cursor=shot.start,voiced=[];
  for(const [a,b] of spans){if(a>cursor)voiced.push([cursor,a]);cursor=max(cursor,b)}
  if(cursor<shot.end)voiced.push([cursor,shot.end]);
  const speech=voiced.reduce((n,[a,b])=>n+b-a,0);
  if(speech>.3)shot.breaks=shot.breaks.map((frac,j)=>{
   if(j===shot.breaks.length-1)return 1;
   let remain=frac*speech;
   for(const [a,b] of voiced){if(remain<=b-a)return s((a+remain-shot.start)/seconds);remain-=b-a}
   return 1
  });
 }
 // Supplied cue times are relative to the original scene, then scaled only with the scene.
 if(Array.isArray(r.captionCues)&&r.captionCues.length){
  shot.cues=r.captionCues.map(q=>({text:q.text,start:q.start/r.seconds*seconds,end:q.end/r.seconds*seconds}));
 }
 t0+=seconds;return shot
 });
 for(let i=1;i<shots.length;i++){const a=shots[i-1],b=shots[i],cut=new Set(['feet','object','phone_screen']);if(a.bgKey===b.bgKey&&a.layout.map(v=>v.name).join('|')===b.layout.map(v=>v.name).join('|')&&!cut.has(a.camera)&&!cut.has(b.camera)&&!a.hardCut&&!b.hardCut){b.cameraBridge=resolveShotCamera(a,a.end,a.cameraEnd,a.layout.map(v=>motionPose(v,a,a.end,1)));}}
 lastPrefetchedShot=-1;total=t0;$('scrub').max=total;$('scrub').value=0;$('clock').textContent=fmt(0)+' / '+fmt(total);syncUI();
 syncRenderScale();BUILTIN_AUDIO.refresh();
 if(paint)paintFrame(0)
}

// Camera framing is computed from the same world positions as the characters.
function resolveShotCamera(r,time,base,poses){
 const q={...base},focus=poses.find(a=>a.name===r.camera),follow=focus||(r.cameraFollow?poses.find(a=>a.motionActive):null);
 if(follow){
  q.pos=270-follow.x;q.dip+=(716-follow.y)*q.zoom;
  if(!focus&&follow.route&&r.layout.length===1&&['wide','push','slow_zoom','pull'].includes(r.camera)){
   // Sample across a short interval instead of carrying state between frames.
   // This keeps tracking identical after a seek and softens waypoint corners.
   const atTime=dt=>{const u=reach10((time+dt-r.start-follow.moveDelay)/follow.moveDuration);return routePoint(follow.route,follow.route.length*u)};
   const past=atTime(-.32),future=atTime(.32),ahead=atTime(.55);
   const targetX=(past.x+follow.x*2+future.x)/4;
   const targetY=(past.y+follow.y*2+future.y)/4;
   const canPush=r.camera!=='wide';
   if(canPush)q.zoom=1.35+(q.zoom-1)*.63;
   q.pos=(270-targetX)*.89-(ahead.x-past.x)*.23;
   const footLine=r.subtitleMode==='none'?816:714;
   q.dip=footLine-472-(targetY-472)*q.zoom;
  }
 }
 // Baked plate covers [-165,705]. Never pan beyond its horizontal overscan.
 const maxPan=Math.max(0,435-270/q.zoom);q.pos=Math.max(-maxPan,Math.min(maxPan,q.pos));
 const up=Math.max(0,488*(q.zoom-1)),down=Math.max(0,472*(q.zoom-1));q.dip=Math.max(-up,Math.min(down,q.dip));
 return q
}
function smoothShotCamera(r,t,base,poses){
 const q=resolveShotCamera(r,t,base,poses);
 if(r.cameraBridge){const f=smooth10((t-r.start)/Math.min(.42,r.seconds*.4));for(const k of ['zoom','pos','dip'])q[k]=mix(r.cameraBridge[k],q[k],f)}
 // Interpolation can otherwise exceed the overscan at intermediate zoom.
 const limit=Math.max(0,435-270/q.zoom);q.pos=Math.max(-limit,Math.min(limit,q.pos));q.dip=Math.max(-488*(q.zoom-1),Math.min(472*(q.zoom-1),q.dip));return q
}
