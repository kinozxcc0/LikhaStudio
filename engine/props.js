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

 if(detailedProp(v,time)||drawExtraProp(v,time))return;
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
function tabletopIds(props){return props.some(o=>['table','rice','soup','pot','plate','meal','adobo','coins'].includes(o.type||o))}
function sceneChair(x){
 const y=239;
 oval(x,y+4,48,7,'#47253740');
 rect(x-40,48,80,84,'#925a39',5,ink,2);
 for(const d of [-1,1])rect(x+d*32-4,126,8,y-126,'#795136',3,ink,1.5);
 rect(x-47,118,94,16,'#c98b54',4,ink,2)
}
function furniture(props,r,t,p,objectOnly=false,skipTable=false){
 const list=props.filter(o=>!['chair','table'].includes(o.type||o));
 const tabletop=!objectOnly&&(tabletopIds(props)||skipTable);
 if(tabletop&&!skipTable){
 oval(0,247,206,13,'#47253738');
 for(const d of [-1,1]){
   rect(d*174-8,147,17,96,'#75452c',4,ink,2);
   rect(d*145-5,147,10,84,'#895f40',3,ink,1.3);
 }
 rect(-198,136,396,28,'#8f502e',5,ink,3);
 rect(-207,106,414,31,'#dc9251',8,'#623526',3);
 line(-199,121,199,121,'#aa693e',2);
 }
 // In enhanced rooms, individual place settings follow the actors rather than clustering left.
 const meals=list.filter(o=>['meal','rice','adobo','soup','plate'].includes(o.type||o));
 const splitMeals=skipTable&&r.layout?.length===2&&meals.length===2;
 const studyItems=list.filter(o=>['book','notebook','clipboard','laptop','calculator'].includes(o.type||o));const splitStudy=skipTable&&ROOM_WORLD.studyPlaces.has(r.place)&&r.layout?.length===2&&studyItems.length===2;
 list.forEach((o,j)=>{
 const kind=o.type||o,mealIndex=splitMeals?list.slice(0,j).filter(v=>['meal','rice','adobo','soup','plate'].includes(v.type||v)).length:-1,
 x=o.x!=null?o.x-270:splitStudy&&['book','notebook','clipboard','laptop','calculator'].includes(kind)?r.layout[list.slice(0,j).filter(v=>['book','notebook','clipboard','laptop','calculator'].includes(v.type||v)).length].x-270:splitMeals&&['meal','rice','adobo','soup','plate'].includes(kind)?r.layout[mealIndex].x-270:splitMeals&&['cup','bottle','water_bottle'].includes(kind)?0:(j-(list.length-1)/2)*min(106,348/Math.max(1,list.length)),
 y=o.y!=null?o.y-472:objectOnly?127:tabletop?119:145;
 const k=o.scale??((splitMeals||splitStudy)? .89:min(1.2,3.6/Math.max(1,list.length)));
 // Paper/book assets lie flat on the tabletop, not upright over its front.
 const flat=tabletop&&['book','notebook','letter','envelope','clipboard','certificate','calendar','money','pencil'].includes(kind)&&y>=95&&y<=150;
 if(!tabletop&&['book','notebook'].includes(kind)&&y>195){
  at(x,y,()=>item(kind,t,o.label||r.signboard||undefined),-.12,k,k*.5)
 }else if(flat){
  const fy=min(120,max(110,y));
  at(x,fy+4,()=>oval(0,0,27,5,'#523b293b'),0,k);
  at(x,fy,()=>item(kind,t,o.label||r.signboard||undefined),0,k,k*.43)
 }else at(x+(o.move==='slide'?(1-p)*94:0),y,()=>item(kind,t,o.label||r.signboard||undefined),0,k)
 })
}
