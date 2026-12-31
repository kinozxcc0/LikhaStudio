const ACTION_ALIAS={wipe_tears:'wipe',walking:'walk',running:'run',waving:'wave',speaking:'talk',laughing:'laugh',sitting:'sit',crying:'cry',pointing:'point',reading:'read',writing:'write'};
const EMOTION_ALIAS={crying:'cry',sadness:'sad',surprised:'shocked',neutral:'calm',smiling:'happy',fearful:'worried'};
function sceneLook(v){
 const o={};if(v.approvedDesign&&typeof APPROVED_DESIGNS!=='undefined'&&APPROVED_DESIGNS[v.approvedDesign])o.approvedDesign=v.approvedDesign;for(const key of ['top','eyes','hairStyle','faceShape','outfit','glasses','pattern','accessory','mustache','ageStyle','faceProfile']){
 if(v[key]!=null){let allowed={top:tops,eyes:EYE_IDS,hairStyle:haircuts,faceShape:faces,outfit:['shorts','skirt','dress'],accessory:ACCESSORY_IDS,ageStyle:['child','teen','young_adult','adult','senior'],faceProfile:['angular','gentle','roundish','broad','slender','cheerful','classic']}[key];if(allowed&&!allowed.includes(v[key]))throw Error('Unknown '+key+': '+v[key]);o[key]=v[key]}}
 for(const [src,dest] of [['shirt','cloth'],['bottom','hem'],['skin','skin'],['hair','hair']])if(v[src]!=null){if(!/^#[0-9a-f]{6}$/i.test(v[src]))throw Error('Invalid color '+src);o[dest]=v[src]}
 for(const key of ['bodyWidth','bodyHeight'])if(v[key]!=null){if(!Number.isFinite(v[key])||v[key]<.75||v[key]>1.25)throw Error(key+' must be 0.75–1.25');o[key]=v[key]}
 return o
}
// Original college-story backgrounds selected by existing place + signboard values.
function collegeBackground(place,light,signboard){
 const tag=String(signboard||'').toUpperCase();
 if(place==='school_gate'&&tag==='UNIVERSITY CAMPUS'){
  
  rect(-170,395,880,260,'#9bb68e');
  for(let i=0;i<8;i++){const x=-100+i*105;oval(x,345,72,113,'#708e6e');rect(x-7,349,15,214,'#78654c',4)}
  rect(-115,191,770,312,'#cdb8a0',3,'#6c7472',3);rect(-130,176,800,20,'#536d81',3);
  for(let floor=0;floor<2;floor++)for(let j=0;j<7;j++){
   let x=-84+j*100,y=226+floor*120;rect(x,y,78,85,'#f2e8d5',3,'#687985',3);rect(x+6,y+6,66,73,'#7799ab',2);line(x+39,y+6,x+39,y+79,'#d9e9e5',3);line(x+6,y+42,x+72,y+42,'#d9e9e5',3);
  }
  rect(173,337,194,166,'#eee5ca',4,'#8d8779',3);rect(190,358,160,145,'#526a76',2);line(270,365,270,500,'#e1dbc7',4);
  rect(74,148,392,70,'#374f67',7,'#e7d7b3',3);label('UNIVERSITY CAMPUS',270,191,25,'#fff4d8',367);
  for(let i=0;i<4;i++)rect(156-i*11,503+i*10,228+i*22,12,'#a6a294',1);
  rect(-170,559,880,401,grad(0,559,0,960,'#d6c7a9','#ecdfc1','#b7a990'));
  for(let i=0;i<8;i++)line(-170,570+i*i*5,710,570+i*i*5,'#a59b8b55',2);
  return true
 }
 if(place==='school_hall'&&['UNIVERSITY AUDITORIUM','UNIVERSITY AUDIENCE'].includes(tag)){
  const audience=tag==='UNIVERSITY AUDIENCE';
  rect(-170,0,880,960,grad(0,0,0,960,'#322e48','#624257','#ab856d'));
  if(audience){
   for(let row=0;row<4;row++){let y=292+row*65;for(let j=0;j<11;j++){let x=-140+j*77;rect(x,y,66,55,'#763745',12,'#49283a',2);rect(x+5,y+44,56,13,'#ab5960',4)}}
   rect(-170,570,880,390,grad(0,570,0,960,'#906f5c','#57464e'));label('UNIVERSITY AUDITORIUM',270,138,23,'#f9e1b0',480);return true
  }
  rect(-170,141,880,467,'#78534d',4);rect(22,182,496,364,'#4c5370',5);
  // Original theatrical curtains and warm spotlight wash.
  for(let i=0;i<7;i++){let x=-165+i*33;path('M'+x+' 142Q'+(x+39)+' 303 '+(x+10)+' 590L'+(x+42)+' 590Q'+(x+70)+' 288 '+(x+32)+' 142Z','#9c3f55','#633047',2)}
  for(let i=0;i<7;i++){let x=492+i*33;path('M'+x+' 142Q'+(x+39)+' 303 '+(x+10)+' 590L'+(x+42)+' 590Q'+(x+70)+' 288 '+(x+32)+' 142Z','#9c3f55','#633047',2)}
  for(let i=0;i<10;i++)oval(-140+i*90,151,57,43,'#913c53','#683044',2);
  rect(-170,88,880,38,'#583044');label('UNIVERSITY AUDITORIUM',270,112,23,'#ffe6bb',480);
  poly([95,155,150,155,350,595,110,595],'#ffe1a22d');poly([390,155,445,155,430,590,190,590],'#ffe1a22d');
  rect(-170,570,880,390,grad(0,570,0,960,'#d5a471','#b28061','#765650'));
  for(let i=0;i<9;i++)line(-170,590+i*i*4,710,590+i*i*4,'#835c4a66',2);
  return true
 }
 if(place==='school_hall'&&tag==='UNIVERSITY CANTEEN'){
  rect(-170,0,880,960,grad(0,0,0,960,'#e5dab8','#c8d4c2','#e8cfa6'));
  rect(-170,120,880,400,'#d8c5a2');rect(25,160,490,70,'#476d69',6);label('UNIVERSITY CANTEEN',270,203,25,'#fff0cc',465);
  rect(12,266,8,235,'#95734d');rect(520,266,8,235,'#95734d');rect(20,268,500,26,'#98764d');
  for(let i=0;i<8;i++){let x=34+i*60;rect(x,320,37,84,'#d7e0d0',3,'#90785d',2);oval(x+18,329,18,6,'#edd6a6');}
  rect(-170,480,880,32,'#865a40');rect(-170,512,880,93,'#d2a66a');
  for(let i=0;i<8;i++)line(-160+i*110,518,-160+i*110,602,'#9b734c',2);
  rect(-170,605,880,355,grad(0,605,0,960,'#e0cba7','#c4b5a1'));return true
 }
 if(place==='roadside'&&tag==='FISHBALL STALL'){
  ground();
  rect(-170,596,880,364,grad(0,596,0,960,'#d4bb96','#e4d2b0','#c4b49b'));
  rect(-170,534,880,57,'#a88a64');rect(-170,591,880,12,'#7c775e');
  // Stall cart sits behind the foreground eating table, on a pedestrian area.
  rect(46,264,448,35,'#783f39',4);rect(56,300,428,43,'#b84e3b',3);label('FISHBALL',270,325,26,'#fff2ce',405);
  for(let j=0;j<8;j++)rect(56+j*53,343,53,24,j%2?'#f7dfae':'#d27248',4);
  rect(70,367,10,202,'#8e5c41');rect(462,367,10,202,'#8e5c41');rect(88,484,362,27,'#ac7851',4);
  rect(99,510,340,59,'#c58a58',4);for(let i=0;i<3;i++){oval(150+i*120,481,37,12,'#b8bdba','#6a6d68',2);for(let j=0;j<4;j++)oval(135+i*120+j*10,479,5,5,'#dfb276','#926b49',1)}
  return true
 }
 return false
}

function drawExtraBackground(place,light,signboard){
 if(collegeBackground(place,light,signboard))return true;
 if(['hospital','hospital_ward','hospital_corridor'].includes(place))return drawPaintedMedical(place,light,signboard);
 if(place==='garden')return drawPaintedGarden(place);
 if(place==='sari_sari'||place==='closed_shop')return drawPaintedShop(place,signboard);
 const spec=NEW_PLACES[place];if(!spec)return false;
 const [type,wall,accent,title]=spec;
 if(['field','water','street'].includes(type)){
 ground();
 if(type==='water'){rect(-170,365,880,230,grad(0,365,0,595,accent,'#9fcbd3','#cae1d8'));for(let i=0;i<65;i++){let x=rnd()*880-170,y=370+rnd()*205;line(x,y,x+20+rnd()*80,y,'#ffffff55',2)}if(place==='waterfall'){for(let i=0;i<8;i++)oval(260+i*35,335,35,130,'#627b72');rect(310,230,90,228,grad(310,0,400,0,'#d4f5f8','#6cbdc9','#e3ffff'));}if(place==='fishing_dock'){poly([30,565,430,565,520,700,-50,700],'#9b7049');for(let i=0;i<8;i++)line(0,576+i*16,480,576+i*16,'#65492d',3)}}
 if(type==='field'){rect(-170,440,880,170,grad(0,440,0,610,wall,accent));for(let j=0;j<7;j++){let y=450+j*22;for(let i=0;i<26;i++){let x=-170+i*35;path('M'+x+' '+y+'q-7 -20 -12 -27m12 27q6 -21 14 -25',null,'#426a4c77',2)}}if(place==='playground'){line(120,570,190,320,accent,12);line(190,320,380,320,accent,12);line(380,320,450,570,accent,12);for(let x of [245,325]){line(x-20,325,x-20,502,'#695f56',4);line(x+20,325,x+20,502,'#695f56',4);rect(x-23,502,46,9,'#d29a47',4)}}else if(place==='campground'){poly([126,580,230,361,335,580],'#d9984d','#79553d',4);poly([230,361,273,580,190,580],'#aa6f43');}}
 if(type==='street'){for(let i=0;i<5;i++)house(-130+i*175,315+(i%2)*30,.82,accent,wall);rect(-170,610,880,350,grad(0,610,0,960,'#757d7d','#aaa398'));if(place==='roadside'||place==='street_corner'||place==='bus_stop'||place==='jeepney_stop'){rect(-170,610,880,132,'#c9b79b');rect(-170,736,880,12,'#887b6e');for(let i=0;i<12;i++)line(-170+i*80,610,-180+i*80,736,'#ab9980',1)}for(let i=0;i<10;i++)rect(-170+i*95,838,58,6,'#e4d4a1');if(title){rect(80,251,380,75,accent,5,ink,3);label(signboard||title,270,300,28,'#fff3d2',362)}}
 return true;
 }
 rect(-170,0,880,960,grad(0,0,0,640,shadeColor(wall,.23),wall,shadeColor(wall,-.14)));
 rect(-170,592,880,370,grad(0,590,0,960,shadeColor(accent,.4),'#c6b9a3'));
 for(let j=0;j<10;j++)line(-170,600+j*j*4,710,600+j*j*4,'#645c5138',2);
 for(let j=-6;j<7;j++)line(270+j*45,592,270+j*140,960,'#645c5138',2);
 rect(-170,530,880,62,accent);rect(-170,530,880,5,shadeColor(accent,.35));
 rect(28,155,212,245,accent,6,ink,3);skyWindow(37,164,194,227);line(133,165,133,390,accent,7);line(37,277,230,277,accent,7);

 if(type==='medical'){rect(270,145,225,52,accent,4);label(signboard||title,382,178,23,'#fff',210);rect(296,242,170,215,'#e7efeb',6,accent,4);rect(311,257,140,55,'#c0d6d6',5);rect(367,264,28,41,'#c95b5b');rect(360,271,42,27,'#c95b5b');rect(312,330,138,108,'#a7c0bf',4);for(let i=0;i<3;i++)line(320,344+i*24,440,344+i*24,'#e9f1eb',3)}
 else if(type==='shelves'){rect(265,160,249,420,accent,4);for(let y=210;y<570;y+=77){for(let j=0;j<8;j++){let h=28+rnd()*29;rect(274+j*29,y-h,22,h,['#f0cd7c','#ae765f','#e7ead4','#769ca4'][j%4],3,ink,1)}rect(265,y,249,9,'#d6bc90');}}
 else if(type==='lab'){rect(265,280,250,22,accent,4);for(let i=0;i<3;i++){rect(282+i*72,197,61,68,'#3c4656',5);rect(288+i*72,203,49,52,'#9ce1e1',4);rect(305+i*72,265,15,15,accent)}rect(265,304,250,230,shadeColor(accent,.16));}
 else{rect(275,150,220,391,accent,8);rect(287,162,196,374,shadeColor(accent,.23),5);rect(303,183,164,170,wall,4);oval(461,380,9,9,'#eac57f',ink,2)}
 if(type!=='medical')label(signboard||title,270,104,25,accent,490);
 rect(30,397,211,12,accent,4);pot(34,550,.8);
 return true
}
function drawExtraProp(v,t){
 if(!PROP_IDS.includes(v))return false;
 const a='#d9e7e5',b='#527e89',gold='#ecc976',red='#c86154';
 if(v==='hospital_bed'){rect(-83,-8,166,48,b,6,ink,3);rect(-83,-32,166,35,'#edf7f2',8,ink,2);rect(-30,-30,113,31,'#8ab4bd',5);oval(-57,-17,24,10,'white',ink,1);for(let d of [-1,1]){line(d*72,-37,d*72,45,ink,4);oval(d*72,45,9,9,'#555',ink,2)}}
 else if(v==='flowers'){for(let j=0;j<5;j++){let x=(j-2)*13,y=-32-Math.abs(j-2)*-5;line(0,30,x,y,'#478059',3);for(let n=0;n<5;n++)oval(x+cos(n*TAU/5)*7,y+sin(n*TAU/5)*7,6,6,[red,gold,'#e59bb1'][j%3],ink,1);oval(x,y,4,4,gold)}poly([-16,1,17,1,8,35,-8,35],'#ead4a1',ink,2)}
 else if(v==='medicine'||v==='medical_kit'){rect(-32,-24,64,48,'#e8efeb',6,ink,2);rect(-6,-15,12,30,red);rect(-15,-6,30,12,red)}
 else if(v==='handkerchief'||v==='blanket'||v==='pillow'){path('M-32 -22Q-4 -27 31 -21L35 22Q0 17 -33 23Z',v==='blanket'?'#80a9b3':'#f3eee4',ink,2);line(-24,-15,27,-15,'#a8b8b5',2)}
 else if(v==='umbrella'){path('M-48 -8Q0 -70 48 -8Q24 -20 0 -8Q-24 -20 -48 -8Z',red,ink,3);path('M0 -8V35Q0 48 13 43',null,ink,4)}
 else if(v==='wheelchair'){oval(-14,16,26,26,null,ink,5);oval(28,31,9,9,b,ink,2);rect(-24,-25,11,37,b,4);rect(-24,7,45,10,b,4);path('M-14 16L18 16L28 30M-14 16L-14 -27H-30',null,ink,4)}
 else if(v==='iv_stand'){line(0,-55,0,46,b,4);line(-19,45,19,45,ink,4);rect(-13,-49,22,30,a,4,ink,2);path('M0 -18V5Q22 15 22 37',null,b,2)}
 else if(['banana','mango','coconut','carrot','tomato','fish','chicken'].includes(v)){if(v==='banana')path('M-32 -20Q-12 31 33 -4Q13 49 -20 20Z',gold,ink,2);else if(v==='carrot'){poly([-15,-13,16,-13,0,37],'#e58d3e',ink,2);for(let j=-1;j<=1;j++)line(0,-13,j*12,-35,'#438452',4)}else if(v==='fish'){oval(0,0,28,14,b,ink,2);poly([-24,0,-44,-17,-44,17],b,ink,2);oval(15,-3,3,3,ink)}else{oval(0,0,v==='mango'?19:24,28,v==='tomato'?red:v==='coconut'?'#9c704a':gold,ink,2);line(0,-22,9,-32,'#438452',4)}}
 else if(['stethoscope','thermometer','syringe','wrench','hammer','paintbrush','scissors','flashlight','microphone','telescope','microscope'].includes(v)){if(v==='stethoscope'){path('M-22 -25V-6Q-22 19 0 19Q22 19 22 -6V-25M0 19V33Q18 45 31 26',null,b,5);oval(31,26,8,8,a,ink,2)}else if(v==='scissors'){for(let d of [-1,1]){oval(d*12,15,10,13,null,red,5);line(d*12,5,-d*19,-28,b,5)}}else{at(0,0,()=>{rect(-5,-34,10,68,b,4,ink,2);if(v==='hammer'||v==='wrench')rect(-22,-36,44,14,a,3,ink,2);else if(v==='microphone')oval(0,-30,13,16,ink);else rect(-10,-32,20,24,a,3,ink,2)},-.5)}}
 else if(['potted_plant','candle','lantern','traffic_cone','road_sign','bench','door','window'].includes(v)){if(v==='potted_plant')pot(0,0,.75);else if(v==='bench'){rect(-43,-13,86,14,gold,4,ink,2);rect(-45,6,90,10,b,3);for(let d of [-1,1])line(d*31,15,d*31,35,ink,4)}else if(v==='traffic_cone'){poly([0,-35,27,30,-27,30],red,ink,2);rect(-17,6,34,8,a);rect(-31,29,62,7,ink,2)}else if(v==='road_sign'){rect(-29,-33,58,37,gold,5,ink,2);line(0,4,0,35,ink,4);label('STOP',0,-11,13,ink,55)}else if(v==='candle'||v==='lantern'){rect(-11,-9,22,40,gold,3,ink,2);oval(0,-19,6,11,'#ffb647');}else{rect(-24,-37,48,74,gold,4,ink,3);rect(-17,-30,34,42,v==='window'?a:b,3);oval(15,16,3,3,ink)}}
 else if(v==='water_bottle'){rect(-13,-28,26,56,'#9fd6e0',9,ink,2);rect(-8,-36,16,9,b,3,ink,2);rect(-12,-3,24,18,'#f3f5e9',3)}
 else if(v==='clipboard'||v==='notebook'||v==='certificate'||v==='calendar'||v==='school_board'){let w=v==='school_board'?43:29;rect(-w,-35,w*2,70,v==='school_board'?'#316c5d':gold,4,ink,2);rect(-w+5,-29,w*2-10,56,v==='school_board'?'#356f60':'#fff8e5',2);if(v==='clipboard')rect(-12,-39,24,12,b,3);for(let i=0;i<4;i++)line(-w+10,-17+i*10,w-10,-17+i*10,v==='school_board'?'#cde9d9':b,2)}
 else if(v==='basketball'||v==='globe'||v==='headphones'){oval(0,0,26,26,v==='basketball'?'#d99151':b,ink,2);if(v==='headphones'){oval(0,-4,23,26,null,ink,6);rect(-27,-5,12,23,a,4);rect(15,-5,12,23,a,4)}else{path('M-25 0H25M0 -25Q-18 0 0 25M0 -25Q18 0 0 25',null,ink,2)}}
 else{let color=['backpack','shopping_bag','suitcase','parcel'].includes(v)?gold:a;rect(-27,-30,54,60,color,6,ink,2);if(['backpack','shopping_bag','suitcase'].includes(v))oval(0,-31,13,10,null,ink,3);else if(['camera','radio','calculator'].includes(v)){rect(-20,-23,40,27,b,4);oval(0,-10,10,10,ink);for(let i=0;i<3;i++)rect(-20+i*15,12,10,9,ink,2)}else{for(let i=0;i<4;i++)line(-18,-18+i*10,18,-18+i*10,b,2)}}
 return true
}
// Deterministic layered particles. Counts remain bounded and no canvas-sized
// image or texture is generated in the render loop.
function drawEffects(r,t){
 const set=new Map();if(r.weather&&r.weather!=='clear')set.set(r.weather,{type:r.weather});for(const raw of r.effects||[]){const q=typeof raw==='string'?{type:raw}:raw;set.set(q.type,q)}
 if(set.has('storm')){set.delete('storm');set.set('rain',{type:'rain',storm:true});set.set('lightning',{type:'lightning'})}
 const wrap=phase9Mod,rand=phase9Seed,local=Math.max(0,t-(r.start||0)),quality=renderScale<1?.70:1;
 for(const [e,o] of set){c.save();
  const n=Math.ceil(({rain:o.storm?112:78,snow:45,wind:13,dust:27,leaves:16,confetti:46,sparkles:17,fireflies:18,bubbles:24,steam:9}[e]||0)*quality);
  if(n)for(let i=0;i<n;i++){
   const seed=i*17+e.length*79,depth=.35+rand(seed)*.65,px=rand(seed+1)*580-20,py=rand(seed+2)*980,speed=.6+rand(seed+3)*.8,phase=rand(seed+4)*TAU;
   if(e==='rain'){let x=wrap(px-local*95*depth,580)-20,y=wrap(py+local*500*speed*depth,1020)-30;line(x,y,x-14*depth,y+37*depth,'#d7ecfd8b',.6+1.2*depth);continue}
   if(e==='snow'){let x=wrap(px+sin(local*.75+phase)*24+local*9,580)-20,y=wrap(py+local*36*speed,1000);c.globalAlpha=.36+.46*depth;oval(x,y,1.3+depth*2,1.3+depth*2,'#f3f6f4');continue}
   if(e==='wind'){let x=wrap(px+local*94*speed,620)-40,y=160+rand(seed+2)*510;c.globalAlpha=.12+.16*depth;path('M'+x+' '+y+'q18 -8 42 1t24 -2',null,'#f0e9d7',1.5*depth);continue}
   if(e==='dust'){let x=wrap(px+local*35*speed,580)-20,y=620+wrap(py*.17-local*9,165);c.globalAlpha=.12+.15*depth;oval(x,y,3+4*depth,2+depth*2,'#cdb795');continue}
   if(e==='leaves'){let x=wrap(px+local*38*speed+sin(local+phase)*17,580)-20,y=wrap(py+local*29*speed,960);at(x,y,()=>{path('M-7 0Q0 -6 8 0Q0 5 -7 0Z',['#b9a05b','#a17947','#839253'][i%3],'#645b394d',.7);line(-5,0,6,0,'#6a704b',.7)},phase+local*(.5+depth));continue}
   if(e==='confetti'){let x=wrap(px+sin(local*1.8+phase)*17,580)-20,y=wrap(py+local*62*speed,980);at(x,y,()=>rect(-2.4,-4,4.8,8,['#d98c85','#edcb73','#77aea4','#9ab2d4'][i%4],1),phase+local*speed*2,Math.max(.25,Math.abs(cos(local*2+phase))),1);continue}
   if(e==='sparkles'||e==='fireflies'){let x=wrap(px+sin(local*.8+phase)*26,580)-20,y=100+rand(seed+2)*600+sin(local+phase)*14,glow=.3+.7*(.5+.5*sin(local*2+phase));c.globalAlpha=glow*.22;oval(x,y,5*depth,5*depth,e==='fireflies'?'#e8d482':'#f8ecd1');c.globalAlpha=glow*.85;if(e==='sparkles')poly([x,y-4*depth,x+1.2,y-1,x+4*depth,y,x+1.2,y+1,x,y+4*depth,x-1.2,y+1,x-4*depth,y,x-1.2,y-1],'#f8ecd1');else oval(x,y,1.8*depth,1.8*depth,'#fff2a2');continue}
   if(e==='bubbles'){let x=(o.x??(r.place==='underwater'?270:400))+(rand(seed+1)-.5)*(r.place==='underwater'?450:110)+sin(local*1.3+phase)*10,y=(o.y??660)-wrap(py*.65+local*42*speed,610),radius=2+5*depth;c.globalAlpha=.44*depth;oval(x,y,radius,radius,null,'#d3ebe5',.9);oval(x-radius*.33,y-radius*.35,radius*.22,radius*.18,'#f2fff7');continue}
   if(e==='steam'){const source=r.props?.find(q=>['pot','soup','meal','cup'].includes(q.type||q)),xx=o.x??source?.x??270,yy=o.y??source?.y??565,u=wrap(rand(seed)+local*.33*speed,1);c.globalAlpha=(1-u)*.24;let x=xx+sin(u*5+phase)*12+((i%3)-1)*13,y=yy-u*83;path('M'+x+' '+y+'q-7 -8 0 -18t0 -15',null,'#f0f1e6',3+2*u);continue}
  }
  else if(e==='fog'){rect(0,310,540,400,grad(0,310,0,710,'#dce7e000','#dce7e060','#e6ebe62d','#e6ebe600'))}
  else if(e==='lightning'){const a=wrap(local+.3,8.2);if(a<.28){c.globalAlpha=.14*Math.max(0,1-a/.28);rect(0,0,540,960,'#e4eef8');c.globalAlpha=.55*Math.max(0,1-a/.28);path('M390 0L358 77L378 76L345 155L385 106L369 106L406 24',null,'#e6edf8',2.2)}}
  else if(e==='sun_rays'){for(let j=0;j<3;j++){let x=45+j*105+sin(local*.2+j)*6;poly([x,0,x+22,0,x+154,650,x+80,650],grad(0,0,0,650,'#fff2cc18','#fff2cc00'))}}
  else if(e==='vignette'){let g=c.createRadialGradient(270,430,235,270,480,590);g.addColorStop(0,'#0000');g.addColorStop(1,'#19132155');rect(0,0,540,960,g)}
  c.restore()
 }
}
