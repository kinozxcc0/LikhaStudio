// Phase 9 shared locomotion. Local shot time keeps replay and seeking deterministic.
// Travel direction and stance trajectory derive from the same root displacement.
function actorDistance(r,actor){if(!actor||!MOVE_ACTIONS.has(actor.action))return 0;return r.layout.length>2?20:r.layout.length===2?(actor.action==='run'?85:63):(actor.action==='run'?180:145)}
function actorTravel(r,actor,p){return actorDistance(r,actor)*(actor.left?1:-1)*(1-p)}
// V2: a deterministic distance-driven gait. Route feet are anchored in scene
// coordinates for the entire stance, even when the actor changes heading or depth.
function routeFootAnchor(path,d,side,spacing){
 const q=routePoint(path,Math.max(0,Math.min(path.length,d)));
 const a=routePoint(path,Math.max(0,d-12)),b=routePoint(path,Math.min(path.length,d+12));
 const rad=(Math.hypot(b.x-a.x,b.y-a.y)>.001?facingAngle(b.x-a.x,b.y-a.y):q.angle)*Math.PI/180;
 return {x:q.x+side*spacing*Math.cos(rad),y:q.y-side*spacing*Math.sin(rad)*.38};
}
function actorGait(r,person,t,k){
 const local=Math.max(0,t-r.start),walk=person.motionActive?person.walking:MOVE_ACTIONS.has(person.action),run=person.action==='run',dist=person.route?.length??actorDistance(r,person),duration=Math.max(.5,person.moveDuration||r.seconds||r.end-r.start||3);
 const speed=dist/duration,cycles=run?Math.max(1.25,Math.min(2.5,speed/65)):Math.max(.65,Math.min(1.55,speed/47));
 const stance=run?.54:.64,period=1/cycles,amplitude=Math.max(.018,Math.min(run?.23:.19,speed*period*stance/(2*Math.max(30,k))));
 const gain=person.motionActive?person.movementGain??1:1;
 const stride=Math.max(18,speed/cycles),distance=person.distance??0;
 const q=person.motionActive?distance/stride:local*cycles;
 function foot(side){
  const phase=q+(side===1?.5:0),u=phase9Mod(phase,1);let shift,lift;
  if(u<stance){shift=amplitude*(1-2*u/stance);lift=0}
  else{const v=(u-stance)/(1-stance),e=v*v*(3-2*v);shift=amplitude*(-1+2*e);lift=Math.sin(Math.PI*v)*(run?.20:.115)}
  const result={shift:walk?shift*gain*(Number.isFinite(person.angle)?1:person.left?-1:1):0,lift:walk?lift*gain:0,phase:u};
  if(walk&&person.route&&person.route.length>0){
   const spacing=k*(person.baseK||person.k||1)/(person.k||1)*.132;
   const center=(Math.floor(phase)-(side===1?.5:0)+stance*.5)*stride;
   const a=routeFootAnchor(person.route,center,side,spacing),b=routeFootAnchor(person.route,center+stride,side,spacing);
   const f=u<stance?0:smooth10((u-stance)/(1-stance));
   const x=mix(a.x,b.x,f),y=mix(a.y,b.y,f);
   // Endpoint settling is confined to the first/last few pixels; ordinary
   // stance uses precisely the same anchor, with no root-relative sliding.
   const settle=smooth10(distance/Math.min(12,stride*.25))*smooth10((dist-distance)/Math.min(12,stride*.25));
   const rad=(person.angle||0)*Math.PI/180;
   result.worldX=mix(side*.15*Math.cos(rad),(x-person.x)/k,settle);
   result.worldY=mix(side*.018*Math.sin(rad),-(y-person.y)/k,settle);
   result.planted=u<stance&&settle>.999;
   result.anchor={x,y};
  }
  return result
 }
 return {q,walk,run,foot,swing:side=>walk?gain*Math.cos((q+(side===1?.5:0))*TAU):0,rootBob:walk?gain*(run?.030:.012)*(1-Math.cos(q*TAU*2)):0}
}
function gestureBeat(local,phase){return .60*Math.sin(local*3.4+phase)+.27*Math.sin(local*5.3+phase*1.7)+.13*Math.sin(local*1.32)}
function drawActor(name,x,y,k,r,t,p,power,pose){
const approved=pose||r.layout.find(v=>v.name===name);if(approved.approvedDesign&&APPROVED_DESIGNS[approved.approvedDesign])return drawApprovedActor(approved,x,y,k,r,t,p,power);
if(Number.isFinite(approved.angle)||approved.motionActive||['child','teen'].includes(approved.ageStyle))return drawApprovedActor({...approved,approvedDesign:approved.girl?'ponytail_female':'casual_male',legacyDirectional:true},x,y,k,r,t,p,power);
const person=approved,{girl,phase,skin,cloth,action,outfit,hem}=person,
 active=r.speaker===name||r.speaker==='Narrator',
 walk=['walk','run'].includes(action),laugh=['laugh','sit_laugh'].includes(action),mood=({proud:'happy',confused:'worried',excited:'shocked',tired:'sleepy',serious:'calm',embarrassed:'shy'})[person.emotion]||person.emotion,
 crying=action==='cry'||action==='wipe'||mood==='cry',sad=crying||mood==='sad'||mood==='worried',angry=mood==='angry',shy=mood==='shy',wow=mood==='shocked',
 beat=Math.sin(PI*p),bounce=sin(t*3.7+phase),step=sin(t*(action==='run'?19:11)+phase),dark=person.hair,gait=actorGait(r,person,t,k*137),
 hop=action==='jump'?Math.sin(PI*phase9Mod((t-r.start)*1.35,1))**2*38:action==='dance'?abs(sin(t*7))*8:walk?gait.rootBob*137:laugh?abs(sin(t*14))*6:0,
 up=hop+bounce*1.4+(crying?2.8*sin(t*12)+1.8*sin(t*18):0), talk=active&&r.speaker!=='Narrator'&&!['idle','text_phone'].includes(action);
 skyContactShadow(x,y,k,r);
 at(x,y,()=>{
 for(const side of [-1,1]){
 const seated=['sit','eat','sit_laugh'].includes(action);
 const f=gait.foot(side),foot=side*17+f.shift*137,lift=f.lift*137+(action==='jump'?hop:0);
 if(seated){poly([side*16,-103-up,side*43,-65,side*43,-6],null,'#000',7);oval(side*43,-5,13,6.5,'#000');continue;}
 poly([side*16,-103-up,(side*16+foot)*.5+side*f.lift*11,-58-lift*.65,foot,-6-lift],null,'#000',7);
 oval(foot+side*4,-5-lift,13,6.5,'#1d1b1c');path('M'+(foot-4)+' '+(-7-lift)+'q7 -4 13 0',null,'#61534d',1.3)
 }
 c.translate(0,-up);
 const tilt=crying?.16:shy?-.14:sad?.12:angry?.06:.02;
 let hinge=tilt+.03*bounce+(action==='nod'?.14*abs(sin(t*6)):action==='shake'?.18*sin(t*12):crying?.04*sin(t*11):0)+(talk?.05*sin(t*6.1):0);
 const body=grad(-48,-195,48,-108,shadeColor(cloth,-.21),shadeColor(cloth,.11),cloth,shadeColor(cloth,-.16));
 path('M-31 -203Q-43 -187 -44 -128L-42 -114Q0 -107 42 -114L44 -128Q40 -185 29 -202Z',body,ink,4.5);
 path('M-36 -175Q-31 -148 -35 -122M33 -175Q30 -145 36 -122',null,shadeColor(cloth,-.19),1.6);
 const top=person.top;
 if(top==='hoodie'){
 path('M-35 -170Q-60 -205 -25 -209L23 -209Q58 -203 34 -171L0 -157Z',shadeColor(cloth,-.28),ink,3);
 for(let d of [-1,1])line(d*13,-168,d*15,-142,'#f9edce',3);
 path('M-28 -126L-17 -143H17L28 -126',shadeColor(cloth,-.13),ink,2)
 }else if(top==='cardigan'){
 path('M-22 -196L-9 -121H10L21 -196Z','#ffeace',ink,2.3);
 path('M-32 -184L-22 -170L-26 -164L-10 -135L-19 -188M32 -184L22 -170L26 -164L10 -135L19 -188',shadeColor(cloth,.28),ink,2);
 for(let j=0;j<3;j++)oval(19,-149+j*10,2,2,'#ffc876')
 }else if(top==='apron'){
 for(const d of [-1,1])line(23*d,-197,19*d,-163,hem,8);
 path('M-24 -174L-39 -119H39L24 -174Z',hem,ink,3);
 rect(-17,-159,34,20,cloth,4,'#fff9d7',2);oval(0,-149,5,5,'#ffe58a')
 }else if(top==='tee'){
 path('M-26 -196Q-2 -155 26 -196',null,shadeColor(cloth,-.36),7);
 path('M-13 -151L0 -164L13 -151L0 -138Z','#fff7d8')
 }else if(top==='barong'){
 path('M-23 -188L0 -170L24 -188L14 -176L0 -168L-16 -176Z','#fff0c9',ink,2);line(0,-168,0,-124,'#997640',2);
 for(let d of [-1,1])for(let j=0;j<5;j++)oval(16*d,-169+8*j,3,6,'#bc9257',null,0,d*.6)
 }else if(top==='uniform'||top==='polo'){
 path('M-30 -190L-16 -164L0 -181L16 -164L30 -190',top==='uniform'?'#fff9e5':shadeColor(cloth,.23),ink,3);
 rect(12,-155,22,17,null,2,ink,2);for(let j=0;j<4;j++)oval(0,-169+j*12,2,2,ink)
 }else if(girl){
 path('M-31 -192Q-19 -168 -1 -190Q19 -167 30 -193Z','#fff4cb',ink,2.5);
 for(let i=0;i<3;i++)oval(-1,-172+i*13,2.3,2.3,'#ffe595');
 for(const a of [-25,24]){oval(a,-149,4,2,'#ffe3b4');oval(a,-149,2,4,'#fee0af')}
 }else{
 path('M-26 -192L0 -152L19 -194Z','#ffe8b7',ink,2.3);
 path('M-30 -194L-35 -177L-21 -174L-29 -161L3 -138L23 -171L13 -173L24 -194L0 -152Z',shadeColor(cloth,.1),ink,2.8);
 line(2,-140,1,-121,'#0005',2.4);rect(13,-145,19,14,shadeColor(cloth,.08),3,'#0006',2);
 for(let i=0;i<2;i++)oval(8,-133+i*9,1.9,2,'#ffe09d')
 }
 if(person.pattern==='floral'){for(let y=-157;y<-115;y+=19)for(let x=-28;x<30;x+=22){for(let j=0;j<5;j++)oval(x+cos(j*TAU/5)*3.4,y+sin(j*TAU/5)*3.4,2.5,2.5,'#f6e3d0cc');oval(x,y,1.7,1.7,'#c49b57')}}
 if(person.pattern==='stripes'){for(let yy=-153;yy<-118;yy+=9)line(-35,yy,35,yy,'#ffffff65',3);}else if(person.pattern==='dots'){for(let yy=-157;yy<-118;yy+=13)for(let xx=-24;xx<=24;xx+=16)oval(xx,yy,2.6,2.6,'#fff5cb');}else if(person.pattern==='checks'){for(let yy=-155;yy<-118;yy+=10)line(-35,yy,35,yy,'#ffffff55',2);for(let xx=-24;xx<=24;xx+=12)line(xx,-158,xx,-119,'#ffffff55',2);} if(person.accessory==='tie')path('M0 -184L-7 -172L-5 -143L0 -134L7 -143L5 -172Z','#a82f43',ink,2);if(person.accessory==='badge'){rect(14,-158,18,12,'#f5e4b1',2,ink,1);line(17,-152,29,-152,'#536777',2);}
 if(person.accessory==='scarf')path('M-30 -193Q0 -181 30 -193L23 -173L5 -176L9 -134L-8 -136L-12 -177L-26 -177Z','#db9b51',ink,2);
 if(person.accessory==='bowtie')poly([-17,-184,0,-178,17,-184,17,-167,0,-173,-17,-167],'#c76158',ink,2);
 if(person.accessory==='necklace'){path('M-21 -191Q0 -158 21 -191',null,'#e9c86a',3);oval(0,-173,5,7,'#f5d06b',ink,1)}
 const trim=grad(-50,0,50,0,shadeColor(hem,-.23),hem,shadeColor(hem,.16),hem);
 if(outfit==='shorts'){
 path('M-43 -124Q0 -117 43 -124L46 -85L7 -83L0 -96L-7 -83L-46 -85Z',trim,ink,4);
 path('M-39 -117L-28 -105M39 -117L28 -105M0 -118V-102',null,'#17132499',2.5);
 path('M-42 -91L-10 -90M10 -90L42 -91',null,'#ffffff55',2)
 }else if(outfit==='skirt'){
 path('M-43 -132Q0 -125 42 -133L52 -89Q0 -78 -52 -89Z',trim,ink,4);
 for(let i=-2;i<=2;i++)line(i*15,-124,i*18,-91,'#11142b70',2)
 }else{
 path('M-43 -134Q0 -128 43 -134L62 -73Q0 -56 -62 -73Z',body,ink,4);
 path('M-42 -135Q0 -130 42 -135L44 -126Q0 -120 -44 -126Z',hem,ink,2);
 path('M-54 -80Q0 -66 54 -80',null,'#fff0bf',3);
 for(let i=-2;i<=2;i++)oval(i*20,-95+cos(i)*4,2.5,2.5,'#fff2d1')
 }
 drawPortrait(person,t,p,power,mood,crying,sad,angry,shy,wow,laugh,talk,hinge);
const cycle=(1-cos(t*4+phase))/2, pulse=sin(t*6+phase),ease=s(p*2.5),grip=person.hold;
const exchange=handoverTarget(person,r,p);
const twoHand=grip&&PROP_TWO_HAND.has(grip)&&!['give','receive'].includes(action);
const joints=[];
for(const d of [-1,1]){
 const right=d===1, ax=d*36,ay=-178;
 let x=d*(53+2*pulse),y=-102+2*bounce,hand='fist';
 if(walk){const sw=-gait.swing(d);x+=sw*(action==='run'?28:16);y-=Math.abs(sw)*(action==='run'?24:9);if(grip&&right){x=63;y=-146}}
 else if(action==='wave'&&right){x=85+20*pulse;y=-225+9*abs(pulse);hand='open'}
 else if(action==='point'&&right){x=96+18*beat;y=-168-24*beat;hand='point'}
 else if(action==='wipe'||crying){
 if(right){const q=action==='wipe'?s(sin(p*PI)*1.6):s((cycle-.25)*1.6);x=mix(15,38+pulse*12,q);y=mix(-145,-224,q);hand='hand'}
 else{x=-22;y=-146+3*cycle}
 }
 else if(action==='cover'){x=d*25+6;y=-228+pulse*2;hand='hand'}
 else if(action==='cross'){x=-d*32;y=-159+d*9}
 else if(action==='plead'){x=d*7;y=-182+5*pulse;hand='hand'}
 else if(action==='comfort'&&right){x=110;y=-176+7*pulse;hand='open'}
 else if(action==='knock'&&right){x=81-16*sin(t*16);y=-192+6*sin(t*16)}
 else if(action==='shrug'||(wow||laugh)&&!grip){x=d*(action==='shrug'?83:wow?43:23);y=(action==='shrug'?-190:wow?-214:-176)+4*sin(t*11);hand=action==='shrug'?'open':'fist'}
 else if(action==='clap'){x=d*(9+37*abs(sin(t*6)));y=-164+4*pulse;hand='hand'}
 else if(action==='dance'||action==='jump'){x=d*73;y=-184+32*sin(t*7+d);hand='open'}
 else if(action==='sweep'){x=(right?73:50)+6*pulse;y=right?-105:-135}
 else if(action==='type'||action==='write'){x=d*22+4*pulse;y=-125+6*sin(t*14+d)}
 else if(action==='sleep'){x=d*12+23;y=-203+bounce}
 else if(action==='cook'&&right){x=48+26*sin(t*4);y=-139+12*cos(t*4)}
 else if(action==='eat'&&right){x=38-34*cycle;y=-118-80*cycle}
 else if(action==='drink'&&right){x=48-24*cycle;y=-135-64*cycle}
 else if(action==='text_phone'){x=right?22:-15;y=-152+(right?0:3*sin(t*5));hand='fist'}
 else if((action==='phone'||action==='think')&&right){x=action==='phone'?65:19;y=action==='phone'?-221:-191+2*pulse}
 else if((action==='give'||action==='receive')&&right){x=57+(person.girl?66:62)*sin(PI*p);y=-135-22*sin(PI*p);if(exchange){x=mix(x,exchange.x/(k*(person.bodyWidth||1)),exchange.blend);y=mix(y,(exchange.y+up*k*(person.bodyHeight||1))/(k*(person.bodyHeight||1)),exchange.blend)}hand='open'}
 else if(grip==='guitar'&&twoHand){x=right?38:-30;y=right?-165:-136}
 else if(twoHand||action==='read'||action==='hold'&&!grip){x=d*(grip==='sign'?53:32);y=-141+4*bounce}
 else if(action==='count'){x=d*21+(right?14*pulse:0);y=-138+(right?13*cycle:0)}
 else if(grip&&right){let tall=['paddle','fishing_net','broom','stick_broom','umbrella'].includes(grip);x=tall?82:63+4*pulse;y=tall?-110:grip==='bayong'?-105:-153+6*bounce}
 else if(action==='talk'&&right&&!sad){const g=gestureBeat(t-r.start,phase);x=57+16*g;y=-136-26*(.5+.5*g)*s(power||.3);hand='open'}
 else if(shy||sad){x=d*14;y=-132+4*bounce}
 else if(!right&&girl){x=-36;y=-132}
 if(grip&&action==='wave'&&right){x=84+10*pulse;y=-150;hand='fist'}
 if(grip==='bayong'&&right&&action==='hold'){x=77+4*pulse;y=-106+3*bounce}
 const dx=x-ax,dy=y-ay,len=max(1,Math.hypot(dx,dy)),bend=Math.sqrt(max(20,44**2-(len*.5)**2));
 const elbow=d*Math.tanh((dy-d*dx-9)/10),mx=(x+ax)*.5+elbow*dy/len*bend,my=(y+ay)*.5-elbow*dx/len*bend;
 poly([ax,ay,mx,my,x,y],null,'#000',6.7);
 joints.push({x,y,hand,d,mx,my})
}
const {x:hx,y:hy}=joints[1];
const carried=exchange?(exchange.carried?exchange.id:null):grip;
const held=carried||({read:'book',write:'pencil',drink:'cup',phone:'phone',text_phone:'phone',type:'laptop',sweep:'broom',eat:'spoon',cook:'spoon',count:'money',wipe:'tissue'})[action];
if(held){
 const lift=0;
 const center=twoHand||['read','type','count','text_phone'].includes(action);
 const roll=action==='cook'?PI+sin(t*4)*.4:action==='drink'?-.56*cycle:action==='eat'?-.7:action==='sweep'?0:.055*pulse;
 at(center?0:hx,hy+lift,()=>{
 if(person.left)c.scale(-1,1);
 propArtAt(held,t,r.signboard||undefined,'grip')
 },exchange?0:held==='guitar'?.82:roll,action==='sweep'&&['broom','stick_broom'].includes(held)?(-hy+up)/(propSprite(held).bottom+13):propGripScale(held))
}
for(const {x,y,hand,d,mx,my} of joints){
 const gripping=held&&(d>0||twoHand||['read','type','count','text_phone','sweep'].includes(action));
 const pose=gripping?'grip':d>0&&action==='wave'?'wave':hand==='point'?'point':angry||action==='knock'||action==='run'?'fist':'open';
 const angle=pose==='wave'?.28+.32*pulse:pose==='point'?1.48:gripping?.21*d:Math.atan2(x-mx,my-y);
 at(x,y,()=>{CARTOON_HAND(c,pose,skin);if(gripping)CARTOON_HAND(c,'fingers',skin)},angle,.63*d*(pose==='open'?-1:1),.63)
}
 },0,(person.left?-k:k)*(person.bodyWidth||1),k*(person.bodyHeight||1))
}
