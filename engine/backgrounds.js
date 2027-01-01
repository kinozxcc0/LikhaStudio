function palm(x,y,z){at(x,y,()=>{
 path('M2 340Q-36 151 8 0L19 0Q-14 153 30 340Z',grad(-14,0,19,0,'#714739','#996039','#523429'));
 for(let i=0;i<9;i++){at(13,3,()=>{let size=130+rnd()*70;for(let j=0;j<20;j++){let t=j/20,a=size*t,b=112*t*t-60*t;poly([a,b,a+12,b+5,a+24,b+18+sin(t*PI)*42],['#1c5c47','#529045','#397843','#78b849'][Math.floor(rnd()*4)])}},i<5?-1.12+i*.47:-.88+(i-5)*.5,i<5?1:-1,1)}
},0,z)}
function pot(x,y,k){at(x,y,()=>{for(let i=0;i<11;i++){at(0,0,()=>{path('M0 0Q-28 -30 2 -68Q24 -28 0 0',i%2?'#598b3d':'#266145');line(0,0,2,-52,'#96b453',1)},i*.28-1.4,.5+rnd()*.7)}
poly([-24,0,24,0,16,35,-16,35],grad(-22,0,24,0,'#823a36','#f09048','#a84331'));rect(-27,0,54,8,'#df7845',2)},0,k)}
function house(x,y,z,roof,wall){at(x,y,()=>{
 rect(0,0,210,255,wall);for(let i=10;i<248;i+=10)rect(0,i,210,1,'#4f212e38');
 poly([0,0,210,0,210,39,0,72],'#3a30485e');rect(0,215,210,40,'#59515a');rect(75,86,64,167,'#412e35');rect(79,88,34,156,'#835134');
 for(const xx of [9,148]){rect(xx,85,55,83,'#eac58e',2);rect(xx+4,89,47,71,'#24475a');for(let j=0;j<5;j++)rect(xx+7+j*10,89,3,72,'#948981');rect(xx-3,163,60,7,'#71483b')}
 poly([-14,0,26,-102,190,-102,232,0],roof);for(let i=0;i<22;i++)line(-12+i*11,0,26+i*7.6,-102,'#411b243d',3);
 rect(-17,-2,250,10,'#fff1c3');rect(-14,8,244,6,'#472c2a')
},0,z)}
const cache=new Map();
// Physical pixels follow the size of the visible preview; exports always use the original 2x plate.
let renderScale=1,exportQuality=false,previewCap=1;
function syncRenderScale(){
 const h=canvas.clientHeight||0,dpr=window.devicePixelRatio||1;
 const next=exportQuality?1:Math.min(typeof previewBudget==='undefined'?1:previewBudget,previewCap,!h?1:h*dpr<=1000?.5:h*dpr<=1450?.75:1);
 if(next!==renderScale){renderScale=next;cache.clear()}
 return renderScale
}
function setExportQuality(on){if(exportQuality!==on){exportQuality=on;cache.clear()}syncRenderScale()}
function plateLimit(){return renderScale<=.5?8:renderScale===.75?6:5}

function plate(id,bake){
 if(cache.has(id)){const hit=cache.get(id);cache.delete(id);cache.set(id,hit);return hit}
 const old=c,oldSeed=seed,el=document.createElement('canvas');el.width=Math.round(1740*renderScale);el.height=Math.round(1920*renderScale);try{c=el.getContext('2d');c.scale(el.width/870,el.height/960);c.translate(165,0);c.lineJoin=c.lineCap='round';seed=56;bake()}finally{c=old;seed=oldSeed}
 while(cache.size>=plateLimit())cache.delete(cache.keys().next().value);cache.set(id,el);return el
}
function sky(){
 for(let n=0;n<3;n++){let points=[-170,655];for(let x=-170;x<730;x+=10)points.push(x,346+40*n+42*sin(x/100+2*n)+rnd()*7);poly([...points,730,655],['#669ea4','#528a7e','#366c59'][n])}
 for(let i=0;i<140;i++)oval(rnd()*880-170,410+rnd()*67,30,45,['#466e3a','#3e8050','#71a44b'][i%3])
 palm(604,174,1.14);palm(-94,168,1.22);palm(460,332,.62);

}
function ground(){
 rect(-170,590,890,390,grad(0,595,0,960,'#ad7050','#f0b96f','#ffe0a8','#dd975c'));
 for(let i=0;i<650;i++){let x=rnd()*900-170,y=600+rnd()*360;oval(x,y,.5+6*rnd(),.6+1.3*rnd(),i%2?'#88543136':'#fff6c34f')}
 for(let i=0;i<5;i++)poly([-160,810+i*35,85+i*31,930+i*21,-142,870+i*32],'#78453d24')
}

const extraPlaces=["classroom", "library", "office", "cafe", "restaurant", "clinic", "bedroom", "living_room", "grocery", "bakery", "beach", "farm", "park", "forest", "mountain", "riverside"];
function extraBackground(place,signboard){
 const outdoor=['beach','farm','park','forest','mountain','riverside'].includes(place);
 if(outdoor){ground();if(place==='beach'||place==='riverside'){rect(-170,390,880,215,grad(0,390,0,605,'#3b9eaa','#8bd4d2','#d9eee0'));for(let i=0;i<35;i++){let x=rnd()*880-170,y=410+rnd()*175;line(x,y,x+20+rnd()*65,y,'#f5ffff88',2);}}if(place==='forest'||place==='park'){for(let i=0;i<9;i++){let x=i*110-150;rect(x,270,22,330,'#76513b',5);for(let j=0;j<9;j++)oval(x+rnd()*110-55,230+rnd()*120,58,65,['#37694b','#53894c','#83aa56'][j%3]);}}if(place==='farm'){for(let i=0;i<8;i++){let y=510+i*20;poly([-170,y,710,y,710,y+9,-170,y+9],'#775338');for(let j=0;j<14;j++)oval(j*65-160,y-6,12,8,'#78a74a');}house(330,310,.85,'#a74936','#e4b16b');}if(place==='mountain'){poly([-170,550,100,90,330,550],'#527d83');poly([110,550,440,110,710,550],'#658e91');poly([45,185,100,90,158,207,100,180],'#e4f0e8');}return;}
 rect(-170,0,880,960,grad(0,0,0,650,'#f8dfb2','#c99c78','#a77a60'));rect(-170,590,880,370,grad(0,590,0,960,'#a87959','#e5bd88'));for(let i=0;i<10;i++)line(-170,600+i*i*4,710,600+i*i*4,'#694a3830',2);for(let i=-4;i<8;i++)line(270+i*42,590,270+i*140,960,'#694a3830',2);
 rect(28,130,220,230,'#704d3c',8);skyWindow(38,140,200,210);line(138,140,138,350,'#704d3c',8);line(38,245,238,245,'#704d3c',8);poly([40,350,238,350,350,590,125,590],'#fff3c430');
 rect(275,125,235,54,'#543b36',6);label(signboard||place.replaceAll('_',' ').toUpperCase(),392,160,23,'#fff1c4',220);
 if(['library','grocery','bakery'].includes(place)){rect(270,205,245,360,'#77503b',5);for(let row=0;row<5;row++){let y=265+row*65;for(let j=0;j<10;j++){let x=280+j*22,h=25+rnd()*28;rect(x,y-h,17,h,['#bc6548','#e0b96d','#658d87','#a2799e'][j%4],2);rect(x+3,y-h+4,3,h-8,'#fff4ce55');}rect(275,y,235,8,'#c18b53');}}else if(place==='classroom'){rect(270,205,245,175,'#80553b',6);rect(279,214,227,157,'#315d4c',3);label('A B C   1 2 3',392,272,23,'#e9e5c9',210);line(300,310,480,310,'#d8dfc4',2);}else if(place==='bedroom'||place==='clinic'){rect(285,380,220,150,'#805f50',8);rect(270,440,250,100,'#e6d8b9',12);rect(280,450,75,45,'#fff3d9',9);rect(365,440,145,100,place==='clinic'?'#9dc9c1':'#b66f76',8);}else{rect(280,360,230,180,'#79513b',9);rect(270,350,250,22,'#e0ae73',5);for(let j=0;j<4;j++)rect(290+j*55,385,42,130,'#a67550',4,'#654534',2);if(place==='office')at(390,345,()=>smallProp('laptop'),0,1.7);else if(place==='cafe'||place==='restaurant')for(let j=0;j<3;j++)at(315+j*75,345,()=>smallProp('cup'));else rect(325,210,145,100,'#493d3d',5);}
 pot(35,550,1.1);pot(510,550,.8);
}

function room(place,light,signboard){
 const night=light==='night',inside=['kitchen','house','living_room','bedroom'].includes(place);
 if(inside){
 rect(-170,0,880,960,grad(0,0,0,940,'#b97955','#ffe0a1','#dab57e'));
 for(let x=-170;x<700;x+=48)line(x,0,x,615,'#915c3a38',2);
 rect(-170,447,880,173,'#548377');rect(-170,437,880,15,'#375850');rect(-170,608,880,13,'#6c493b');
 rect(-170,621,880,340,grad(0,620,0,940,'#a16c48','#ebb472'));for(let y=0;y<10;y++)line(-170,622+y*y*5,710,622+y*y*5,'#72453666',2);
 for(let i=-7;i<=7;i++)line(270+i*74,621,270+i*140,960,'#72453655',2);
 rect(23,157,225,229,'#693c2e',3);skyWindow(29,163,213,217);
 if(!night) for(let j=0;j<10;j++)oval(51+j*19,342,20,35+rnd()*15,'#497c56');
 line(138,166,138,378,'#683e30',8);line(30,270,242,270,'#683e30',8);rect(12,374,248,14,'#633828',3);
 for(let d of [-1,1])at(137,154,()=>path('M-123 0H-54Q-55 74 -92 111L-69 215H-125Z','#d66747','#8b3f38',3),0,d,1);
 if(place==='kitchen'){
 for(let j=0;j<3;j++){rect(290+74*j,161,72,146,'#995a37',5,ink,3);rect(299+74*j,170,54,109,'#c18152',2);oval(326+j*74,290,5,5,'#fed492')}
 rect(-36,474,650,142,'#ab6741');rect(-42,452,660,25,'#ffdfaa',4,ink,3);
 for(let j=0;j<5;j++){rect(5+108*j,487,99,114,'#ce8e57',4,'#845131',2);rect(39+108*j,499,33,5,ink,3)}
 for(let j=0;j<3;j++)at(327+j*67,420,()=>item(['cup','pot','bottle'][j]),0,.85);
 }else if(place==='house'){
 rect(297,175,209,444,'#693927',7);rect(308,188,187,429,'#a95f38');
 for(let y of [206,406])rect(325,y,152,180,'#944e33',3,'#733e29',4);oval(468,391,11,11,'#ffcf60',ink,3);pot(39,605,1.15)
 }else{
 at(399,256,()=>item('frame'),.03,2.15);
 if(place==='bedroom'){rect(82,412,492,123,'#664136',12,ink,4);oval(324,615,263,15,'#382d3933');rect(67,557,518,45,'#664136',7,ink,3);rect(82,598,18,20,'#54382e',3);rect(550,598,18,20,'#54382e',3);poly([90,483,548,483,585,552,56,552],'#fcf0d4',ink,3);rect(56,552,529,17,'#d8cbb4',4,ink,2);poly([220,483,548,483,585,552,198,552],'#56898e',ink,2);rect(198,552,387,29,'#46737e',4,ink,2);path('M95 493Q90 484 102 480L183 480Q196 482 194 493L181 522Q180 529 169 529L83 529Q74 527 80 517Z','#fffce0',ink,2)}
 else{rect(45,395,445,200,'#315b59',25,ink,3);rect(48,519,445,69,'#427977',15,ink,3);for(let j of [42,431])rect(j,474,66,139,'#477e73',14,ink,3);for(let j of [159,369])at(j,469,()=>rect(-42,-36,84,72,'#e8aa53',9,'#673831',3),.2)}
 }
 line(269,0,269,91,ink,4);oval(269,129,22,22,'#fff39e');path('M217 127Q269 40 321 127Z','#1b6f67',ink,3);
 const glow=c.createRadialGradient(270,136,5,270,136,235);glow.addColorStop(0,'#fff5b2a1');glow.addColorStop(1,'#ffe37500');rect(10,0,520,416,glow);return true
 }
 if(['city','alley','terminal'].includes(place)){
 ground();
 for(let j=0;j<12;j++){
 let h=110+rnd()*360,x=j*79-170;
 rect(x,h,79,608-h,['#545577','#986653','#375c77','#99826a'][j%4]);
 for(let y=h+22;y<578;y+=52)for(let i=0;i<2;i++)rect(x+12+i*34,y,21,31,rnd()<.55?'#f8dc86':'#334968',2)
 }
 rect(-170,612,880,348,'#655e65');rect(-170,619,880,39,'#c3a895');
 for(let j=0;j<8;j++)rect(-156+j*119,855,77,7,'#f4c271');
 if(place==='alley'){
 for(let j=0;j<3;j++)path('M-180 '+(65+j*20)+'Q180 290 720 80',null,ink,3);
 for(let j=0;j<9;j++){let x=j*72-26;at(x,184-(x-270)**2*.00064,()=>path('M-18 0Q0 15 18 0L39 24L26 35L20 28V80H-20V28L-26 35L-39 24Z',['#4499ad','#fcce6a','#d76c62'][j%3],ink,2),.08)}
 pot(22,615,1.3);pot(513,625,1.4)
 }else if(place==='terminal'){
 rect(-65,282,655,308,'#14736e',40,ink,4);for(let j=0;j<6;j++)rect(-38+j*111,321,101,118,'#bcdad6',8,ink,5);rect(-44,463,635,29,'#f1b747');for(let x of [68,466]){oval(x,578,54,54,ink);oval(x,578,28,28,'#d7d7d4')}rect(122,236,296,68,'#f9de93',4,ink,3);label(signboard||'TERMINAL',270,281,30,ink,270)
 }
 return true
 }
 if(place==='closed_shop'||place==='sari_sari'){
 ground();rect(-50,107,640,525,'#713934');rect(17,210,506,406,'#727987');
 if(place==='closed_shop'){for(let j=0;j<18;j++){rect(20,235+j*21,500,16,'#9297a1');line(20,236+j*21,520,236+j*21,'#ccd2d2',2)}}
 else{rect(23,201,493,403,'#553029');for(let j=0;j<4;j++){for(let i=0;i<14;i++)rect(38+i*34,279+j*69,28,54,['#4f9b84','#f1b041','#e46642','#fff5d3'][(i+j*2)%4],4,ink,2);rect(21,332+j*69,500,10,'#ca8148')}rect(5,534,530,97,'#467364')}
 for(let i=0;i<16;i++)rect(-9+i*35,171,35,77,i%2?'#f6d892':'#b74838',[0,0,14,14]);
 rect(49,76,442,90,'#134b49',8,ink,4);label(signboard||(place==='closed_shop'?'KARINDERYA':'SARI-SARI STORE'),270,134,39,'#ffedbc',415);
 if(place==='closed_shop')at(270,310,()=>{rect(-109,-36,218,72,'#fee5b4',5,ink,3);label('SARADO',0,11,34,'#a2332d',193)},-.06);return true
 }
 return false
}
function stall(place,signboard,light){
 if(drawExtraBackground(place,light,signboard))return;
 if(room(place,light,signboard))return;
 if(extraPlaces.includes(place)){extraBackground(place,signboard);return;}
 const market=place==='palengke',village=['baryo','city','alley'].includes(place);
 ground();
 if(village){
 house(-113,287,1.35,'#b84338','#f1c47f');house(388,330,1.14,'#227685','#df995f');house(198,417,.7,'#af4740','#fcdda6');
 for(let x=-104;x<670;x+=22)if(x<165||x>380){rect(x,540,17,90,'#d9954e',3);rect(x+2,543,3,84,'#f4c471')}
 for(const x of [-120,383]){rect(x,556,295,10,'#996134');rect(x,602,295,10,'#996134')}
 pot(95,590,1.45);pot(445,611,.96)
 }else{
 house(-180,346,1.1,'#6f5755','#ffc166');house(476,302,1.25,'#c34b42','#eca969');
 poly([-25,578,548,577,661,650,31,675],'#57394759');
 rect(7,263,527,370,grad(0,310,0,594,'#39222b','#885739','#3e3033'));
 for(let i=0;i<30;i++){rect(10+i*17.6,300,2.4,295,'#1e0b2644')}
 for(let j=0;j<3;j++){
 let y=416+j*52;
 for(let i=0;i<24;i++){
 let x=41+i*19,h=14+rnd()*18;
 rect(x,y-h,14,h,['#81b7b5','#f7d07b','#d35e44','#477384','#ebb269','#71944a'][Math.floor(rnd()*6)],2);
 rect(x+3,y-h-4,8,5,'#ecd1ab',1);rect(x,y-h+6,14,7,'#fef2cdba');rect(x+2,y-h+1,2,h-3,'#fff8c640')
 }
 rect(30,y,484,8,'#b97742');rect(30,y+8,484,5,'#362332')
 }
 rect(16,520,513,107,grad(0,520,0,620,'#69332a','#c4713f'));for(let x=17;x<535;x+=29)rect(x,530,2,94,'#52293688');
 rect(9,514,524,13,'#edba6f',3);rect(6,617,530,15,'#553639');
 if(market){for(let j=0;j<7;j++){let x=j*71+58;for(let i=0;i<23;i++)oval(x+rnd()*48-25,499-rnd()*24,11,10,['#96bc3f','#e8502f','#edb339','#629033'][j%4]);rect(x-30,495,64,26,'#c58248',2);rect(x-30,499,64,4,'#794938')}}
 else{for(const x of [80,193,307,445]){rect(x-42,484,85,30,grad(x-40,0,x+44,0,'#718189','#eee4cb','#90948f','#5b6d73'),9);oval(x,484,46,6,'#c6d1c7');oval(x,480,35,5,'#f2efd9');rect(x-7,469,14,10,'#433039',3)}}
 for(const x of [7,510])rect(x,289,26,355,grad(x,0,x+26,0,'#ffdb89','#ae6533','#784632'),4)
 rect(0,342,540,44,grad(0,342,0,386,'#241827b0','#27172300'))
 for(let i=0;i<16;i++){
 let x=-25+i*37,top=12+i*32.4,co=i%2?'#ffedbc':market?'#e36334':'#158281';
 poly([top,256,top+33,256,x+38,333,x,333],co);
 rect(x,326,38,29,i%2?'#f8d490':market?'#c84829':'#106363',[0,0,17,17]);
 line(top,258,x,329,'#392a352e',1.6)}
 rect(6,262,528,11,'#392c30');rect(20,178,500,88,'#51322d',10);
 rect(24,172,492,86,market?'#983727':'#134b49',7,'#723824',4);rect(31,179,478,72,null,5,'#ffd678',2);
 label(signboard??(market?'PALENGKE':'KARINDERYA'),270,market?224:231,market?38:32,'#fff2bb',439);
 if(market)label('G U L A Y   •   P R U T A S',270,244,11,'#ffd072',405);
 pot(31,607,1.27);pot(525,600,1.42)
 }
 for(let i=-6;i<22;i++){let x=i*36,y=86-.00054*(x-249)**2;poly([x,y,x+31,y+(250-x)*.038,x+15,y+38],['#ef503b','#ffce54','#f6ede1','#147e79'][(i+8)%4])}
 path('M-170 -7Q265 181 706 -24',null,'#574333',2)
}
