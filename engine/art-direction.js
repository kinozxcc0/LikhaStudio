// Layered painted-look procedural background art. Artwork is original and reusable.
function wallTexture(x,y,w,h,base){for(let i=0;i<230;i++){let xx=x+rnd()*w,yy=y+rnd()*h;line(xx,yy,xx+1+rnd()*12,yy+rnd()*2,i%3?'#fff9ee12':'#4a3c3510',.7+rnd()*.7)}}
function paintWindow(x,y,w,h,night=false){
 rect(x+3,y+5,w,h,'#443a3240',8);rect(x,y,w,h,'#647d84',8,'#4c5d62',2);rect(x+8,y+8,w-16,h-16,grad(0,y,0,y+h,night?'#293f58':'#7eb5c7',night?'#667683':'#dce7ce'),3);
 c.save();c.beginPath();c.rect(x+8,y+8,w-16,h-16);c.clip();
 if(night){oval(x+w*.70,y+h*.23,14,14,'#e9dfb9');for(let i=0;i<20;i++)oval(x+10+rnd()*(w-20),y+10+rnd()*h*.55,1,1,'#fff7d7')}
 else{for(let i=0;i<6;i++)oval(x+rnd()*w,y+h*.24+rnd()*18,25,8,'#fff8e2a1');}
 for(let i=0;i<18;i++){let xx=x+i*w/17;oval(xx,y+h*.9,21,18+rnd()*24,night?'#3e5960':'#8eac86');}
 poly([x+w*.22,y+8,x+w*.4,y+8,x+w*.78,y+h-8,x+w*.64,y+h-8],'#fff8e926');
 c.restore();line(x+w/2,y+8,x+w/2,y+h-8,'#637c80',5);line(x+8,y+h*.52,x+w-8,y+h*.52,'#637c80',5);rect(x-5,y+h-1,w+10,11,'#bac6c1',3,'#637c80',1)
}
function medicalBed(x,y,k){at(x,y,()=>{oval(0,69,122,13,'#30444b25');for(let d of [-1,1]){line(d*95,3,d*95,67,'#728e96',6);oval(d*95,68,6,6,'#455459')};rect(-107,-14,214,38,grad(0,-14,0,24,'#92a9ae','#70898e'),8,'#536b73',2);path('M-110 -17Q-107 -34 -82 -34H97Q111 -33 113 -16L108 -6H-105Z','#edf2eb','#869b99',2);path('M-29 -31H93Q107 -30 108 -13L105 5Q25 5 -31 -7Z',grad(-20,-35,74,8,'#c6ded7','#8cafac'),'#769b99',2);for(let i=0;i<4;i++)path('M'+(i*27-12)+' -25Q'+(i*27-5)+' -15 '+(i*27-9)+' -6',null,'#749a9970',1.3);oval(-70,-27,27,11,'#faf5e5','#9caca4',1.4);for(let d of [-1,1]){line(d*108,-48,d*108,27,'#738c92',4.5);line(d*108,-46,d*81,-46,'#738c92',4.5);line(d*108,-12,d*81,-12,'#738c92',4.5)}},0,k)}
function drawPaintedMedical(place,light,signboard){
 const night=light==='night',ward=place==='hospital_ward',corridor=place==='hospital_corridor';
 rect(-170,0,880,960,grad(0,0,550,600,night?'#b6c4c7':'#eee7d3','#dce7db','#b6ccc9'));
 rect(-170,430,880,171,grad(0,430,0,601,'#a2bdb7','#789d9c'));wallTexture(-170,0,880,600);
 rect(-170,430,880,7,'#e2eee3');rect(-170,594,880,12,'#647f80');
 rect(-170,606,880,354,grad(0,606,0,960,'#c9d4cd','#a6b8b5','#c0bcb0'));
 for(let j=0;j<12;j++)line(-170,611+j*j*3.1,710,611+j*j*3.1,'#6c858250',1.5);
 for(let j=-8;j<9;j++)line(270+j*30,606,270+j*120,960,'#6c85824b',1.5);
 if(corridor){poly([-170,0,200,120,200,604,-170,960],'#a9c0bb');poly([710,0,350,120,350,604,710,960],'#95aaa9');for(let d of [-1,1])for(let j=0;j<3;j++){let x=d===-1?-90+j*96:410+j*96,y=170+j*18;rect(x,y,72,420-j*30,'#728f90',4);rect(x+6,y+6,60,390-j*30,'#a7b8ad',3);rect(x+16,y+25,39,90,'#719eab',3);oval(x+53,y+200,4,4,'#dfc17a')}rect(216,155,118,410,'#648080',6);rect(226,165,98,400,'#b5c7bb',4);rect(239,185,72,100,'#89b1b6');}
 else{
  paintWindow(-16,118,230,268,night);
  poly([-4,388,204,388,406,650,211,650],night?'#b8d6e012':'#fff2bf35');
  if(ward){rect(307,115,177,270,'#a8bdb3',4,'#839b93',2);for(let i=0;i<7;i++)rect(308+i*25,116,13,267,i%2?'#cde0d0':'#94b2a8');line(291,109,498,109,'#788a85',5);medicalBed(421,503,1.06);
   rect(236,456,53,101,grad(236,456,289,557,'#b4c9bd','#849d91'),6,'#eeeee1',2);rect(232,450,61,10,'#e9e9d7',3);oval(263,478,5,4,'#6f8b83');at(264,432,()=>item('water_bottle'),0,.55);
   at(502,465,()=>item('iv_stand'),0,1.15);
  }else{
   rect(282,147,244,432,'#75928e',7);rect(294,160,220,410,grad(294,160,514,570,'#b1c7b7','#91aca3'),4);rect(318,184,169,141,grad(0,184,0,325,'#6c9da8','#c6dfd6'),3);rect(318,184,169,141,null,3,'#819b99',4);line(402,187,402,323,'#819b99',4);oval(479,370,8,8,'#bcad70','#65746b',2);
   rect(234,456,37,79,'#cadae0',4,'#72918f',2);rect(240,464,25,19,'#6d9d9b',2);
  }
  pot(25,557,.92);
 }
 const title=signboard||(ward?'WARD 03':corridor?'OUTPATIENT':'HOSPITAL');
 rect(158,63,224,38,'#3e706f',5,'#e5e8cc',2);label(title,270,88,18,'#f3ead0',210);
 if(!night){let glow=c.createRadialGradient(78,150,5,78,150,315);glow.addColorStop(0,'#fff4cc28');glow.addColorStop(1,'#fff4cc00');rect(-170,0,880,606,glow)}
 return true
}
function leafyTree(x,y,k){at(x,y,()=>{path('M-14 20Q-8 -72 -20 -159L-12 -178L2 -103L23 -155L29 -149L10 -75L14 20Z',grad(-17,-120,22,-40,'#7a6a44','#4f5740'),'#5c5a3b',2);for(let i=0;i<35;i++){let px=(rnd()-.5)*160,py=-110-rnd()*95;oval(px,py,28+rnd()*22,18+rnd()*24,['#356a52','#4b8260','#76a16b','#8fb17a'][i%4],null,0,rnd()*.5)}for(let i=0;i<27;i++){let px=(rnd()-.5)*142,py=-120-rnd()*70;oval(px,py,12+rnd()*18,9+rnd()*11,'#b7cb8b42',null,0,rnd())}},0,k)}
function drawPaintedGarden(place){
 ground();
 rect(-170,445,880,187,grad(0,445,0,632,'#9cb578','#6c9664','#a7b283'));
 for(let i=0;i<8;i++)leafyTree(-120+i*117,590,.8+(i%3)*.14);
 // curving path through layered flowering garden; clear lower foreground for action
 path('M-120 960Q-25 735 194 604Q257 566 292 542Q324 548 342 560Q260 616 312 695Q390 805 662 960Z',grad(90,560,430,960,'#c9b99a','#e4c69a','#c79f75'));
 for(let i=0;i<350;i++){let x=rnd()*880-170,y=600+rnd()*360;oval(x,y,.5+rnd()*3,.4+rnd()*1.8,i%2?'#eee5bd4a':'#766c4940')}
 for(let i=0;i<45;i++){let x=rnd()*880-170,y=570+rnd()*70;for(let j=0;j<4;j++)oval(x+rnd()*20,y+rnd()*12,8,6,['#4f895d','#738f62','#89a06c'][j%3]);if(i%3===0)for(let j=0;j<5;j++)oval(x+cos(j*TAU/5)*4,y+sin(j*TAU/5)*4,3,3,['#e4b76b','#df9b87','#e6d9a9'][i%3])}
 if(place==='garden'){at(462,615,()=>item('bench'),0,1.8);pot(15,605,.95)}
 return true
}
function sceneFinish(place){
 // Low-opacity grain is baked once into every background plate; no performance churn per frame.
 wallTexture(-170,0,880,960);
 const floor=c.createLinearGradient(0,650,0,960);floor.addColorStop(0,'#483d2c00');floor.addColorStop(1,'#61493712');rect(-170,650,880,310,floor);
}
function drawPaintedShop(place,signboard){
 ground();const closed=place==='closed_shop';
 // Beveled carpentry, corrugated canopy and deep shaded display.
 poly([-47,205,541,205,605,625,-38,654],'#553b3229');
 rect(-32,175,604,446,grad(-32,175,570,620,'#aa825b','#70533e','#a4784e'),5);
 for(let i=-25;i<570;i+=34){line(i,180,i,621,'#5f47394b',2);line(i+3,180,i+3,621,'#e6c19532',1)}
 rect(28,250,484,304,grad(0,250,0,554,'#3f3932','#75523b','#4e3b30'),4,'#4f4034',3);
 if(closed){for(let i=0;i<19;i++){let yy=251+i*16;rect(30,yy,480,15,grad(0,yy,0,yy+15,'#aab8ad','#798c89'),2);line(33,yy+2,507,yy+2,'#e2e6d5',1)}}
 else{
  const colors=['#b5644c','#6a9995','#e0b86e','#a4ac76','#d8d0ac','#857ba0'];
  for(let row=0;row<4;row++){let yy=321+row*61;for(let j=0;j<18;j++){const x=42+j*25.7,col=colors[Math.floor(rnd()*colors.length)],h=23+rnd()*22;
   if(j%4===0){rect(x+4,yy-h-8,9,9,'#e9d9b7',2,'#4a4236',1);rect(x,yy-h,17,h,grad(x,0,x+17,0,shadeColor(col,-.15),col,shadeColor(col,.19)),5,'#574638',1);rect(x+1,yy-h*.53,15,h*.27,'#e6d6aa',1);line(x+3,yy-h+3,x+3,yy-3,'#fff4d24a',1.5)}
   else if(j%4===1){rect(x,yy-h,19,h,grad(x,0,x+19,0,shadeColor(col,-.2),col,shadeColor(col,.17)),3,'#4d4135',1);oval(x+9.5,yy-h,9.5,3,'#d9c3a2','#786853',.7);rect(x+2,yy-h+9,15,9,'#e4cf99',1);line(x+4,yy-h+13,x+14,yy-h+13,'#947955',1)}
   else {poly([x,yy-h+3,x+18,yy-h,x+20,yy,x-1,yy],col,'#4a4136',1);rect(x+2,yy-h+10,14,12,'#e1caa1',2);line(x+3,yy-h+14,x+13,yy-h+14,'#a5785c',1)}
  }rect(26,yy,488,9,grad(0,yy,0,yy+9,'#d4a675','#815f43'),2);rect(26,yy+8,488,6,'#302c2655');}
 }
 // Shelves and front counter with worn wood grain.
 rect(18,534,504,75,grad(0,534,0,609,'#65877a','#496c61','#3c594f'),4,'#466253',2);
 for(let i=24;i<524;i+=29){line(i,544,i,608,'#304e464d',1.3);line(i+3,544,i+3,608,'#b8bc8f27',1)}
 rect(14,529,512,12,grad(0,529,0,541,'#d0ad77','#9f7b50'),4,'#6a533b',2);
 for(let i=0;i<11;i++){let x=-23+i*54;poly([x,212,x+53,212,x+64,288,x-10,288],i%2?'#e4c897':'#a96b52','#7a5946',1);rect(x-10,286,74,19,i%2?'#c9aa79':'#8f523f',[0,0,8,8]);line(x+4,217,x-4,278,'#fbe6b940',1.7)}
 rect(43,121,454,89,'#6e5136',6,'#54412d',3);rect(50,128,440,74,grad(0,128,0,202,'#396c60','#2c534b'),5,'#d3b776',2);
 label(signboard||(closed?'SARADO':'SARI-SARI STORE'),270,173,29,'#f2e0ae',421);
 if(closed)at(270,374,()=>{rect(-82,-28,164,56,'#ede1be',5,'#815d46',2);label('SARADO',0,8,25,'#9c5546',147)},-.07);
 for(let i=0;i<75;i++){let x=-20+rnd()*580,y=180+rnd()*430;line(x,y,x+2+rnd()*9,y,'#fff0cd17',1)}
 pot(12,607,.85);pot(529,608,1.0);return true
}
