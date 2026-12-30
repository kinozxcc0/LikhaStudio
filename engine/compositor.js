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
 
function paintFrame(sec,forced){
 t=min(total,max(0,sec));tl.seek(t,false);let i=shots.findIndex(r=>r.end>t);if(i===-1)i=shots.length-1;
 idx=i;
 const r=shots[i],p=s((t-r.start)/r.seconds), z=cam.zoom;
 plate(r.bgKey,()=>{stall(r.place,r.signboard,r.light);sceneFinish(r.place)});plate('sky',sky);
 c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round';
 function layer(key,depth){
 const k=1+(z-1)*depth;
 at(270+cam.pos*k*depth,472+cam.dip*depth,()=>c.drawImage(cache.get(key),-435,-472,870,960),0,k)
 }
 layer('sky',.36);
 if(r.camera==='object'){layer(r.bgKey,.87);}else if(r.layout.length>3){
 const edge=r.layout[0].y-35, key=cache.get(r.bgKey);
 at(270+cam.pos*z*.7,472,()=>{
 c.drawImage(key,0,0,key.width,1332,-435,-472,870,edge);
 c.drawImage(key,0,1332,key.width,588,-435,edge-473,870,962-edge);
 },0,1+(z-1)*.87)
 }else layer(r.bgKey,.87);
 if(r.light==='dawn'||r.light==='evening')rect(0,0,540,960,'#ef8d5532');
 if(r.light==='night')rect(0,0,540,960,['alley','city','baryo'].includes(r.place)?'#0a164d99':'#2719424d');else if(r.light==='afternoon')rect(0,0,540,960,'#e9983220');
 drawWorldObjects(r,t);
 let a=forced;
 if(a==null&&voiceOn&&analyser&&playing){
 analyser.getByteTimeDomainData(bins);let sum=0;for(const n of bins)sum+=(n-128)**2;
 a=s(Math.sqrt(sum/bins.length)/14)
 }
 if(a==null)a=.22+.78*abs(sin(14*t)*cos(4*t));
 if(voiceOn&&t>=audio.duration)a=0;
 if(r.camera==='feet')footsteps(p);
 else if(r.camera!=='object')at(270+cam.pos*z,472+cam.dip,()=>{
 if(r.props?.some(o=>(o.type||o)==='chair')){const occupied=r.layout.some(a=>a.x>325);sceneChair(occupied?-119:119)}
 for(const {name,x,y,k,left,action} of r.layout){
 if(['sit','eat'].includes(action)){rect(x-270-44*k,y-472-78*k,88*k,12*k,'#875332',3);rect(x-270-35*k,y-472-68*k,9*k,68*k,'#875332');rect(x-270+26*k,y-472-68*k,9*k,68*k,'#875332');}
 const shift=action==='walk'?(left?1:-1)*(1-p)*(r.layout.length>2?12:r.layout.length===2?33:145):0;
 drawActor(name,x+shift-270,y-472,k,r,t,p,a)
 }
 },0,z);
 if(r.camera!=='feet'&&r.props?.length){
 if(r.camera==='object'){rect(0,0,540,960,'#221d2a66');at(270,492,()=>{c.translate(0,-127);furniture(r.props.map(v=>typeof v==='object'?{type:v.type,label:v.label}:v),r,t,p,true)},0,min(3.7,4.4/r.props.length)+.12*p, min(3.7,4.4/r.props.length)+.12*p)}
 else at(270+cam.pos*z,472+cam.dip,()=>furniture(r.props,r,t,p),0,z)
 }
 drawEffects(r,t);
 const shade=c.createRadialGradient(267,430,255,270,465,579);shade.addColorStop(0,'#2a193100');shade.addColorStop(1,'#2a122c55');rect(0,0,540,960,shade);
 for(let j=0;j<21;j++){let ox=(j*89+sin(t*.36+j)*24+cam.pos*.28+540)%540,oy=155+(77*j+sin(.87*t+2*j)*16)%562;oval(ox,oy,1+j%3*.42,1+j%3*.42,'#fff5b551')}
 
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
 $('scrub').value=t;$('clock').textContent=fmt(t)+' / '+fmt(total)
}

function drawSpeechBubble(r){
 const text=r.text.trim();if(!text)return;
 let rows=[],lineText='';c.font='bold 22px Arial';
 for(const word of text.split(/\s+/).flatMap(w=>w.match(/.{1,28}/gu)||[])){let candidate=lineText?lineText+' '+word:word;if(c.measureText(candidate).width>418&&lineText){rows.push(lineText);lineText=word}else lineText=candidate}
 if(lineText)rows.push(lineText);const size=rows.length>7?18:22, rowH=size+6, h=rows.length*rowH+28, y=760-h/2;
 c.save();rect(36,y,468,h,'#fffaf0',17,ink,3);if(r.speaker!=='Narrator')poly([250,y,268,y-18,286,y],'#fffaf0',ink,2);
 c.font='bold '+size+'px Arial';c.textAlign='center';c.fillStyle=ink;for(let i=0;i<rows.length;i++)c.fillText(rows[i],270,y+22+i*rowH,430);c.restore();
}
