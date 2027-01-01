function smallProp(v){if(v==='book'){path('M-30 -20Q-12 -26 0 -16Q12 -26 30 -20V16Q12 10 0 20Q-12 10 -30 16Z','#fff0cb',ink,2);line(0,-16,0,20,'#a47d56',2);for(let i=0;i<4;i++){line(-24,-12+i*6,-5,-9+i*6,'#b5a184',1);line(5,-9+i*6,24,-12+i*6,'#b5a184',1);}}else if(v==='phone'){rect(-12,-25,24,48,'#34333f',5,ink,2);rect(-9,-20,18,34,'#8cc9df',2);}else if(v==='cup'){oval(17,-9,9,12,null,'#79513b',3);rect(-17,-24,34,33,'#e8b76d',6,ink,2);oval(0,-24,17,5,'#70452d','#f6db9b',2);}else if(v==='laptop'){rect(-32,-38,64,40,'#424c59',4,ink,2);rect(-27,-33,54,30,'#8bc2d2',2);poly([-32,2,32,2,42,13,-42,13],'#a7b0b5',ink,2);}else if(v==='pencil'||v==='spoon'){line(-4,12,12,-22,v==='pencil'?'#e8b54c':'#b8c6cc',5);if(v==='spoon')oval(13,-25,6,10,'#d5dfe0',ink,1,.4);}else if(v==='broom'){line(0,-40,0,40,'#98643d',5);poly([-6,30,6,30,18,62,-18,62],'#d5a34f',ink,2);}else if(v==='bag'){rect(-25,-30,50,54,'#477c83',8,ink,2);oval(0,-31,12,9,null,ink,3);rect(-17,0,34,17,'#73a6a4',4,ink,2);}else if(v==='bottle'){rect(-12,-32,24,46,'#76b9bc',6,ink,2);rect(-7,-40,14,9,'#e9d6aa',2);rect(-11,-15,22,13,'#e8e2bb',2);}else if(v==='bread'){oval(0,-6,30,18,'#b97639',ink,2);for(let i=-1;i<=1;i++)line(i*13,-16,i*13+7,-5,'#f6d295',3);}else if(v==='apple'){oval(-8,-5,15,17,'#c94d3b',ink,2);oval(8,-5,15,17,'#e36b49',ink,2);line(0,-18,3,-28,'#6e4d32',3);oval(9,-25,9,4,'#61934d',null,0,-.5);}else if(v==='ball'){oval(0,-10,23,23,'#e59c49',ink,2);path('M-23 -10H23M0 -33Q-15 -10 0 13M0 -33Q15 -10 0 13',null,ink,2);}else if(v==='flower'){line(0,20,0,-25,'#568044',4);for(let i=0;i<6;i++)oval(cos(i*TAU/6)*12,-25+sin(i*TAU/6)*12,9,9,'#e58d9a');oval(0,-25,7,7,'#f4cb62');}}



const objects='envelope letter money coins sign bayong vegetables basket meal rice adobo soup plate pot lunchbox tissue heart frame gift key clock book phone cup laptop pencil spoon broom bag bottle bread apple ball flower'.split(' ');
objects.push(...PROP_IDS);
 const backgrounds=['eatery','village','market','house','kitchen','alley','city','closed_shop','terminal','sari_sari',...extraPlaces];
function item(v,time=0,title='LUTONG MIGUEL'){
 const foodLabel=String(title||'').toUpperCase();
 if(v==='bread'&&(foodLabel==='SANDWICH'||foodLabel==='UNIVERSITY CANTEEN')){
  oval(0,10,33,8,'#38242036');
  poly([-30,2,30,2,0,-30],'#c78d4e',ink,2);
  poly([-26,-1,25,-1,0,-25],'#fff0c1',ink,1);
  poly([-27,5,27,5,0,-20],'#75a556','#426f42',1);
  poly([-28,7,28,7,0,-17],'#c9664b','#9b523a',1);
  poly([-31,11,31,11,0,-20],'#efc47e',ink,2);
  line(-24,8,22,8,'#fff0c5',2);return
 }
 if(v==='meal'&&foodLabel==='FISHBALL'){
  oval(0,5,44,13,'#d1cab2',ink,2);oval(0,1,44,12,'#fff4db','#42655d',2);
  for(let row=0;row<2;row++){
   let y=-8+row*12;line(-33,y+7,35,y-6,'#9a6337',3);
   for(let j=0;j<4;j++)oval(-20+j*12,y+3-j*2,7,7,'#e4bd78','#a57d44',1.5);
  }
  oval(30,1,9,5,'#84a87a','#596d42',1);return
 }

 if(phase8Prop(v,time,title)||detailedProp(v,time)||drawExtraProp(v,time))return;
 const cream='#fff5d3',gold='#edb456';
 switch(v){
 case 'envelope':case 'letter':
 if(v==='letter'){rect(-26,-46,52,54,cream,3,ink,2);for(let i=0;i<4;i++)line(-17,-36+6*i,16,-36+6*i,'#887052',2)}
 rect(-35,-16,70,43,'#f6c777',4,ink,2.8);path('M-33 24L0 1L33 24','#fbe1ac','#a56740',1.6);
 path('M-34 -15L0 10L34 -15Z',cream,ink,2.5);oval(0,9,5,5,'#c65841');break;
 case 'money':rect(-32,-15,64,33,'#7fb492',3,ink,2);rect(-27,-11,54,24,null,2,'#cde9b6',2);label('100',0,6,14,'#174f41',45);break;
 case 'coins':for(let i=0;i<5;i++){let x=i<3?-10:11,y=7-i%3*7;oval(x,y+4,13,6,'#a56522',ink,1.8);oval(x,y,13,6,'#ffd274','#946027',2)}break;
 case 'sign':rect(-55,-23,110,46,'#124e48',5,ink,3);rect(-51,-19,102,38,null,4,'#f9bf54',2);label(title,0,5,14,cream,94);break;
 case 'vegetables':
 for(let j=0;j<4;j++)oval(j*12-22,-8,9,20,'#6aab47',ink,2,(j-2)*.51);
 for(let j=0;j<3;j++){oval(j*19-20,8,12,12,j===2?'#f19c3e':'#df5042',ink,2);oval(j*19-20,-2,7,3,'#266346')}break;
 case 'basket':
 oval(0,0,28,28,null,'#c78a45',6);path('M-41 0Q-40 40 0 38Q40 40 41 0Z','#ac5f33',ink,3);oval(0,0,41,10,'#5d3723','#deaa63',4);path('M-35 13Q0 29 35 13M-26 26Q0 36 26 26',null,'#ebbc6e',3);break;
 case 'bayong':
 oval(0,3,25,31,null,'#59352b',5);for(let j=0;j<6;j++)oval(j*10-25,0,9,17,['#39723d','#ef6942','#8eaf35'][j%3],ink,1.3,(j-2)*.45);
 path('M-38 1L-28 47Q0 52 28 47L38 1Z','#cb893e',ink,3);for(let j=-3;j<=3;j++)line(j*10,5,j*8,45,'#99582a',2);
 for(let j=0;j<5;j++)line(-34+j*1.6,j*9+4,34-j*1.6,j*9+4,'#ffe295',3);break;
 case 'meal':case 'adobo':case 'soup':case 'rice':case 'plate':
 oval(0,4,46,14,'#e1a76a',ink,2);oval(0,1,47,13,cream,'#286357',2);
 if(v==='soup')oval(0,0,39,9,gold);
 if(v==='meal'||v==='rice')for(let j=0;j<4;j++)oval((v==='meal'?-16:0)+j*6-10,-6+j%2*3,12,12,'#fffffb');
 if(v==='meal'||v==='adobo'){for(let j=0;j<5;j++)rect((v==='meal'?1:-18)+j%3*11,-12+cos(j)*5,15,13,'#a8532e',4,'#653224',1.6);oval(17,-9,10,3,'#678738',null,0,-.6)}
 if(v!=='plate')for(let j=0;j<2;j++)path('M'+(-15+j*27+sin(time*4)*3)+' -19q-5 -5 0 -11t0 -12',null,'#fff7d0bd',2.6);break;
 case 'pot':rect(-47,-16,94,9,'#343644',5);rect(-35,-23,70,44,grad(-35,0,35,0,'#677379','#dde6dd','#858e99'),11,ink,3);oval(0,-21,35,9,'#9c4527',ink,2);for(let i=0;i<4;i++)oval(i*12-17,-22+sin(time+i)*3,4,2,'#ffcd6b');break;
 case 'lunchbox':rect(-36,-14,72,36,'#eeddb0',5,ink,2);rect(-38,-18,76,12,'#df674b',4,ink,2);rect(-9,-10,18,10,cream,2,ink,2);break;
 case 'tissue':path('M-21 -17L16 -21L27 14L8 12L-3 20L-22 13Z','#fff','#b3baca',2);line(-12,-12,4,8,'#b3cbea',2);break;
 case 'heart':path('M0 20C-59 -17 -10 -40 0 -14C10 -40 59 -17 0 20Z','#e94959',ink,2);break;
 case 'frame':rect(-30,-35,60,70,'#8b5635',4,ink,2);rect(-24,-29,48,58,'#9ad6d3');oval(0,20,20,10,'#49828e');oval(1,-5,13,16,'#fab079');oval(0,-15,15,8,ink);break;
 case 'gift':rect(-29,-19,58,43,'#e95749',3,ink,2);rect(-33,-23,66,11,'#fc7361',2,ink,2);rect(-5,-22,10,45,gold);for(const d of [-1,1])oval(d*12,-29,13,7,null,gold,5,-d*.45);break;
 case 'key':oval(-12,-7,12,12,null,gold,6);path('M-3 0L22 22L27 15M10 12L16 6',null,gold,6);break;
 case 'clock':oval(0,0,24,24,cream,ink,3);path('M0 -16V0L12 5',null,ink,3);break;
 default:smallProp(v)
 }
}
// Rasterize only requested props, lazily. Bounds are measured from their alpha
// channel once, not guessed from a fixed origin or scanned on every frame.
const PROP_GROUND=new Set(['tombstone','electric_fan','tv','sofa','bed','hospital_bed','wheelchair','iv_stand','bench','door','window','traffic_cone','road_sign','school_board','table','chair','potted_plant','pail','suitcase','broom','stick_broom','paddle','fishing_net']);
const PROP_FIXTURE=new Set(['tombstone','electric_fan','tv','sofa','bed','hospital_bed','wheelchair','iv_stand','bench','door','window','school_board','table','chair','traffic_cone','road_sign']);
const PROP_WALL=new Set(['window','school_board','clock','frame']);
const PROP_FLAT=new Set(['book','notebook','letter','envelope','clipboard','certificate','calendar','money','pencil','coins']);
const PROP_TWO_HAND=new Set(['sign','laptop','meal','plate','pot','book','lunchbox','adobo','rice','soup','cake','guitar']);
const PROP_CACHE=new Map(),PROP_LIMIT=32;
function propSprite(id,title){
 const key=id+'|'+(['sign','bread','meal'].includes(id)?title||'':'');
 if(PROP_CACHE.has(key)){let a=PROP_CACHE.get(key);PROP_CACHE.delete(key);PROP_CACHE.set(key,a);return a}
 const cv=document.createElement('canvas');cv.width=cv.height=640;const ctx=cv.getContext('2d',{alpha:true}),old=c;
 c=ctx;try{ctx.translate(320,320);ctx.scale(2,2);ctx.lineJoin=ctx.lineCap='round';item(id,0,title)}finally{c=old}
 const pix=ctx.getImageData(0,0,640,640).data;let l=640,r=0,u=640,b=0;
 for(let y=0;y<640;y++)for(let x=0;x<640;x++)if(pix[(y*640+x)*4+3]>26){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)}
 if(r<l||b<u)throw Error('Empty prop artwork: '+id);
 const crop=document.createElement('canvas');crop.width=r-l+1;crop.height=b-u+1;crop.getContext('2d').drawImage(cv,l,u,crop.width,crop.height,0,0,crop.width,crop.height);
 const a={canvas:crop,l:(l-320)/2,r:(r-320)/2,top:(u-320)/2,bottom:(b-320)/2};PROP_CACHE.set(key,a);
 while(PROP_CACHE.size>PROP_LIMIT)PROP_CACHE.delete(PROP_CACHE.keys().next().value);
 return a
}
function propArtAt(id,t,title,kind='center',flip=false){
 const a=propSprite(id,title);let gx=0,gy=0;
 if(kind==='base')gy=a.bottom;
 if(kind==='grip'){
  const grip={hammer:[5.54,10.64],paintbrush:[5.54,10.64],flashlight:[5.54,10.64],wrench:[5.54,10.64],microphone:[5.54,10.64],cup:[30,0],bag:[0,-40],bayong:[0,-40],basket:[0,-40],backpack:[0,-37],suitcase:[0,-36],shopping_bag:[0,-36],pail:[0,-49],broom:[0,-13],stick_broom:[0,-13],guitar:[0,-12],paddle:[0,0],fishing_net:[0,38],medal:[0,-35],umbrella:[0,30],pencil:[0,0],spoon:[0,0],phone:[0,7],plate:[0,8],meal:[0,8],rice:[0,8],adobo:[0,8],soup:[0,10],cake:[0,17],book:[0,12],laptop:[0,18],bottle:[0,2],water_bottle:[0,2]};
  [gx,gy]=grip[id]||[0,0]
 }
 c.save();if(flip)c.scale(-1,1);c.translate(-gx,-gy);
 if(id==='electric_fan')item(id,t,title);else c.drawImage(a.canvas,a.l,a.top,a.canvas.width/2,a.canvas.height/2);c.restore();
 return a
}
function propGripScale(id){return ['broom','stick_broom','paddle','fishing_net'].includes(id)?1.15:PROP_GROUND.has(id)? .45:id==='phone'?.65:id==='guitar'?.98:PROP_TWO_HAND.has(id)?.74:.77}
function exchangePair(r){
 if(r.layout?.length!==2)return null;
 const giver=r.layout.find(a=>a.action==='give'&&a.hold),receiver=r.layout.find(a=>a.action==='receive'&&(!a.hold||a.hold===giver?.hold));
 return giver&&receiver&&giver!==receiver?{giver,receiver,id:giver.hold,x:(giver.x+receiver.x)/2,y:(giver.y+receiver.y)/2-156*Math.min(giver.k,receiver.k),scale:Math.min(giver.k,receiver.k)}:null
}
function handoverTarget(person,r,p){
 const e=exchangePair(r);if(!e||![e.giver.name,e.receiver.name].includes(person.name))return null;
 return {x:Math.abs(e.x-person.x),y:e.y-person.y,blend:Math.sin(Math.PI*p)**2,scale:e.scale,id:e.id,carried:person.action==='give'?p<.5:p>=.5}
}
function tabletopIds(props){return props.some(o=>['table','rice','soup','pot','plate','meal','adobo','coins','cake'].includes(o.type||o))}
function sceneChair(x,y=244,k=1){
 at(x,y,()=>{oval(0,2,37,7,'#47253732');propArtAt('chair',0,undefined,'base')},0,k*1.05)
}
function furniture(props,r,t,p,objectOnly=false,skipTable=false,layer='all'){
 const tabletop=!objectOnly&&(tabletopIds(props)||skipTable||ROOM_WORLD.studyPlaces.has(r.place)&&r.layout?.some(a=>['sit','read','write','type','think'].includes(a.action))&&props.some(o=>['book','notebook','pencil','laptop','calculator','clipboard'].includes(o.type||o)));
 const ground=o=>(PROP_GROUND.has(o.type||o)||PROP_WALL.has(o.type||o))&&!['chair','table'].includes(o.type||o);
 const list=props.filter(o=>objectOnly||!['chair','table'].includes(o.type||o));
 const floorList=list.filter(o=>!tabletop||ground(o)),tableList=list.filter(o=>tabletop&&!ground(o));
 const active=objectOnly?list:layer==='ground'?floorList:layer==='table'?tableList:list;
 if(!objectOnly&&layer!=='ground'&&tabletop&&!skipTable){
  oval(0,247,206,13,'#47253738');
  for(const d of [-1,1]){rect(d*174-8,147,17,96,'#75452c',4,ink,2);rect(d*145-5,147,10,84,'#895f40',3,ink,1.3)}
  poly([-207,106,185,106,207,121,-185,121],'#d1a371','#623526',2);
  rect(-198,121,396,28,'#8f502e',5,ink,2);line(-194,128,194,128,'#bd8a59',2)
 }
 const meals=tableList.filter(o=>['meal','rice','adobo','soup','plate'].includes(o.type||o)),study=tableList.filter(o=>['book','notebook','clipboard','laptop','calculator'].includes(o.type||o));
 active.forEach((o,j)=>{
  const id=o.type||o,isFloor=!objectOnly&&(!tabletop||ground(o)),wall=!objectOnly&&PROP_WALL.has(id),group=isFloor?floorList:tableList,
   split=(meals.length===2&&meals.includes(o)?meals:study.length===2&&study.includes(o)?study:null),
   title=o.label||r.signboard||undefined;
  let x=o.x!=null?o.x-270:objectOnly?(j-(active.length-1)/2)*Math.min(118,348/Math.max(1,active.length)):split&&r.layout?.length===2?r.layout[split.indexOf(o)].x-270:!isFloor&&meals.length===2&&['cup','bottle','water_bottle'].includes(id)?0:isFloor&&r.layout?.length?((j%2===0?-1:1)*(196-(Math.floor(j/2)*48))):(group.indexOf(o)-(group.length-1)/2)*Math.min(104,348/Math.max(1,group.length));
  let k=o.scale??(objectOnly?Math.min(1,3.3/Math.max(1,active.length)):isFloor?PROP_GROUND.has(id)?1.35:.67:split?.89:Math.min(1,3.6/Math.max(1,group.length)));
  if(isFloor&&o.scale==null&&['door','window','sofa','bed','hospital_bed','tv','school_board'].includes(id))k=1.32;
  let y=o.y!=null?o.y-472:objectOnly?127:wall?-75:isFloor?244:skipTable?110:117;
  if(isFloor&&!r.layout?.length&&group.length>1&&o.x==null){x=(group.indexOf(o)-(group.length-1)/2)*Math.min(200,400/Math.max(1,group.length-1));if(group.length===2&&['bed','hospital_bed','sofa'].includes(id))k=Math.min(k,1.15)}
  if(isFloor&&tabletop&&id==='sofa'&&o.y==null){y=166;k=Math.min(k,1.8);x=0;}
  if(!isFloor&&meals.length===2&&['cup','bottle','water_bottle'].includes(id)&&o.scale==null)k=.65;
  x+=o.move==='slide'?(1-p)*94:0;
  const flat=!objectOnly&&!isFloor&&PROP_FLAT.has(id)&&(o.y==null||y>=95&&y<=150),anchor=o.y!=null||objectOnly||wall?'center':'base';
  if(!objectOnly&&o.y==null&&!wall){const a=propSprite(id,title),width=(a.r-a.l)*k;oval(x,y+(isFloor?2:1),Math.max(4,width*.47),isFloor?5:2.8,'#44342b28')}
  at(x,y,()=>propArtAt(id,t,title,anchor),0,k,flat?k*.45:k)
 })
}
