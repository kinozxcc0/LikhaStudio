// R3: authored medical and natural environments using the common depth-buffered geometry renderer.
// All layouts use the legacy actor projection. Background detail stays behind the cast.
const NATURE_WORLD=(()=>{
 const {MeshScene,project,rand,tone,tree,blade,branch,plant,bench,crate,sign,house,roof,fence,vehicle,window3,bin,board,pole,lawn}=STREET_WORLD.mesh;
 const ids=['clinic','hospital','hospital_ward','hospital_corridor','beach','farm','park','forest','mountain','riverside','fishing_dock','rice_field','garden','countryside','waterfall','lake','coast','playground','campground'];
 const interiors=new Set(['clinic','hospital_ward','hospital_corridor']);
 const waters=new Set(['beach','riverside','fishing_dock','lake','coast','waterfall']);
 const P=(x,y,z)=>[x,y,z],pf=a=>a.map(project).flat();
 function ground(M,a,b,color,material=18,x1=-35,x2=35){M.mark('terrain-surface');M.face([P(x1,0,a),P(x2,0,a),P(x2,0,b),P(x1,0,b)],color,null,1,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],material)}
 function mountain(M,x,z,w,h,d,col,seed){M.mark('mountain-ridge');let n=13,rows=8,G=[];for(let j=0;j<=rows;j++){let row=[];for(let i=0;i<=n;i++){let u=i/n,v=j/rows,xx=x+(u-.5)*w,zz=z+(v-.5)*d,edge=Math.sin(Math.PI*u)*Math.sin(Math.PI*v),ridge=0.70+.30*Math.sin(u*8.5+v*6+seed);let y=h*Math.pow(Math.max(edge,0),.68)*ridge*(.70+.30*rand(i*17+j*37+seed));row.push(P(xx,y,zz))}G.push(row)}
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let cc=tone(col,.86+rand(seed+j*15+i)*.24);M.face([G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]],cc,null,1,null,16)}
 }
 function rock(M,x,z,w,h,d,col='#8c9181'){M.mark('rock');let rings=[];for(let j=0;j<4;j++){let r=[.78,1,.76,.27][j];rings.push(Array.from({length:11},(_,i)=>{let a=i*TAU/11,k=.82+.30*rand(i+j*31+Math.floor(x*70+z*15));return P(x+w*r*k*cos(a),h*[0,.27,.69,1][j],z+d*r*k*sin(a))}))}for(let j=0;j<3;j++)for(let i=0;i<11;i++){let k=(i+1)%11;M.face([rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]],tone(col,.83+.24*rand(i+j*21)),null,1,null,16)}M.face(rings[3],col,null,1,null,16);M.shadow(x,z,w,d)}
 function grass(M,x,z,s=1,flowers=false){M.mark(flowers?'flowers':'grass-tuft');for(let i=0;i<8;i++){let a=i*2.4,xx=x+(rand(i+21)-.5)*s*.25,zz=z+(rand(i+42)-.5)*s*.25;blade(M,xx,.005,zz,a,s*(.22+rand(i+11)*.40),s*.025,.70,['#4c7937','#6d983c','#3f7139'][i%3]);if(flowers&&i%3===0){let y=s*(.30+i*.018);M.stroke(P(xx,0,zz),P(xx,y,zz),'#598647',.018);M.ellipsoid(xx,y,zz,.046*s,.039*s,.04*s,['#eac66c','#e9a18d','#efdfbb'][i%3],9,5)}}}
 function palm(M,x,z,h){M.mark('palm-tree');M.shadow(x,z,.7,.7);let old=P(x,0,z);for(let i=1;i<=9;i++){let u=i/9,Q=P(x+.46*u*u,h*u,z+.22*u);branch(M,old,Q,.14-.05*u,.13-.05*u,'#976e47',12);M.tag='trunk';old=Q}
  M.tag='leaf';for(let j=0;j<10;j++){let a=j*2.399,dx=cos(a),dz=sin(a),len=h*.46;for(let i=0;i<10;i++){let u=i/10,v=(i+1)/10,y=h+h*.18*sin(u*PI)-h*.19*u*u,y2=h+h*.18*sin(v*PI)-h*.19*v*v;let A=P(old[0]+dx*len*u,y,old[2]+dz*len*u),B=P(old[0]+dx*len*v,y2,old[2]+dz*len*v);M.stroke(A,B,'#76914e',.028);for(let q of [-1,1]){let side=.62*sin(u*PI+.16)*q*(1-u*.30);M.face([A,B,P(B[0]-dz*side+dx*.22,B[1]-.17,B[2]+dx*side+dz*.22)],['#3a7239','#548b42','#79a34b'][(i+j)%3],null,1,null,3)}}}
 }
 function hut(M,x,z,scale=1){M.mark('bahay-kubo');let w=2.8*scale,d=2.2*scale,base=.46*scale,h=1.75*scale;for(let q of [-1,1])for(let e of [-1,1])M.box(x+q*(w*.41),0,z+e*d*.40,.12*scale,base+.06,d*.06,'#775b3b');M.box(x,base,z,w,h,d,'#bba16c');roof(M,x,base+h,z,w+.45,d+.50,'#94774c');for(let i=0;i<16;i++)M.stroke(P(x-w*.46+i*w*.06,base+.04,z-d*.5-.015),P(x-w*.46+i*w*.06,base+h,z-d*.5-.015),'#886b3e',.025);M.box(x,base,z-d*.5-.07,.65*scale,1.35*scale,.09,'#806344');window3(M,x+w*.28,base+.55,z-d*.5-.04,.62*scale,.65*scale,false,true);for(let i=0;i<3;i++)M.box(x,.10+i*.12,z-d*.5-.51+i*.14,.78*scale,.12,.24,'#98784f')}
 function boat(M,x,z,w=2.1){M.mark('bangka');let L=w/2;for(let q of [-1,1])M.face([P(x-L,.11,z),P(x-L*.66,.09,z+q*.31),P(x+L*.68,.09,z+q*.31),P(x+L,.11,z),P(x+L*.70,.43,z+q*.48),P(x-L*.70,.43,z+q*.48)],'#8c6746');M.face([P(x-L*.68,.28,z-.27),P(x+L*.68,.28,z-.27),P(x+L*.68,.28,z+.27),P(x-L*.68,.28,z+.27)],'#c49862',null,1,null,1);for(let q of [-1,1]){M.box(x,.30,z+q*.33,w*.76,.10,.07,'#c7a56c');M.box(x,.23,z+q*.81,w*.73,.08,.10,'#b8a274');M.box(x-.36,.25,z,.065,.065,1.8,'#b58a56');M.box(x+.38,.25,z,.065,.065,1.8,'#b58a56')}M.box(x,.43,z,.40,.075,.68,'#b68c58')}
 function dock(M,x,z,w=2.1,d=4){M.mark('wood-dock');for(let i=0;i<Math.ceil(d/.3);i++)M.box(x,.28,z-d/2+i*.30,w,.095,.28,['#94704b','#b09262','#a78256'][i%3]);for(let a of [-1,1])for(let b of [-1,1]){M.cylinder(x+a*w*.45,0,z+b*d*.42,.08,1.0,'#826447',10);M.stroke(P(x+a*w*.45,.92,z-d*.42),P(x+a*w*.45,.92,z+d*.42),'#b39a72',.034)}}
 function lamp(M,x,z,h=3.3){M.mark('lamp-post');M.cylinder(x,0,z,.065,h,'#536764',12);M.cylinder(x,h-.12,z,.22,.12,'#d7ba77',12);M.ellipsoid(x,h+.06,z,.24,.14,.24,'#d4c7a0',12,8)}
 function flowerBed(M,x,z,w=1.7){M.mark('flower-bed');for(let i=0;i<9;i++){let a=i*TAU/9;M.box(x+w*.43*cos(a),.01,z+.44*sin(a),.29,.13,.22,'#af997a');grass(M,x+w*.37*cos(a),z+.35*sin(a),.65,true)}}
 function tent(M,x,z,c='#b38a4d'){M.mark('tent');let a=x-1.05,b=x+1.05,e=z-.78,f=z+.78;M.face([P(a,0,e),P(x,1.43,e),P(b,0,e)],tone(c,.82),null,1,null,8);M.face([P(a,0,e),P(x,1.43,e),P(x,1.43,f),P(a,0,f)],c,null,1,null,8);M.face([P(b,0,e),P(x,1.43,e),P(x,1.43,f),P(b,0,f)],c,null,1,null,8);M.face([P(x-.39,0,e-.02),P(x,1.05,e-.02),P(x+.39,0,e-.02)],'#3d4a3c',null,1,null,8);for(let q of [-1,1])M.stroke(P(x,1.43,e),P(x+q*1.47,.025,e-.6),'#bdb89a',.022)}
 function health(M,id,r){const outside=id==='hospital';let z=12.1;
  if(outside){ground(M,2.1,13,'#b8b7a9',13);ground(M,13,37,'#a4b091');M.mark('hospital-building');M.box(0,0,17,11,5.6,4,'#d9dfd8');
   for(let j=0;j<2;j++)for(let i=0;i<7;i++)window3(M,-4.5+i*1.5,1.35+j*2.15,14.98,1.04,1.12,r.light==='night');M.mark('entrance');M.box(0,0,14.34,2.9,2.78,.38,'#74979d');M.box(0,2.78,13.83,4.9,.21,2,'#6d9896');for(let q of [-1,1])M.box(q*2.2,0,13.1,.15,2.78,.15,'#bec9c0');sign(M,'HOSPITAL',0,4.6,14.60,3.5,.62,'#4e7778');M.box(-.58,3.79,14.8,.34,.74,.07,'#ba6258');M.box(-.58,3.99,14.76,.74,.34,.07,'#ba6258');vehicle(M,4.15,12.35,'van','#e3e2d7');M.mark('ambulance');M.box(4.15,1.3,11.87,.45,.40,.06,'#b85c52');M.box(4.15,1.36,11.83,.75,.16,.06,'#b85c52');M.box(4.15,1.53,11.79,.16,.50,.06,'#b85c52');
   for(let q of [-1,1]){tree(M,q*6.0,18,5.2);bench(M,q*3.7,13.8);bin(M,q*5.0,13.7);lamp(M,q*5.2,13)}
   board(M,-2.8,12.7,'EMERGENCY','ENTRANCE');return}
  ground(M,2.1,z+.03,'#c0cfcb',13);M.mark('wall');M.face([P(-10,0,z),P(10,0,z),P(10,7.5,z),P(-10,7.5,z)],'#dbe4db',null,1,null,2);
  M.box(0,0,z-.05,10.5,.13,.11,'#7c9b9b');M.box(0,1.45,z-.04,10.5,.06,.12,'#97b4af');
  for(let q of [-1,1]){window3(M,q*2.65,2.75,z-.11,1.64,1.45,r.light==='night');M.mark('ceiling-light');M.box(q*1.95,5.6,10.7,1.62,.11,.34,'#e6e8d9')}
  function bed(x,zz){M.mark('hospital-bed');for(let q of [-1,1])for(let j of [-1,1]){M.box(x+q*.47,0,zz+j*.91,.065,.67,.065,'#8b9f9f');M.ellipsoid(x+q*.47,.075,zz+j*.91,.075,.075,.05,'#536b70',10,5)}M.box(x,.65,zz,1.15,.12,2.15,'#91a9a8');M.box(x,.77,zz,1.13,.16,2.08,'#e5e5dc');M.ellipsoid(x,.96,zz+.65,.47,.11,.31,'#f0eee1',16,7);M.box(x,.91,zz-.18,1.08,.07,1.43,'#7caeaa');for(let q of [-1,1]){M.box(x+q*.57,1.08,zz,.054,.08,1.67,'#a8bcb7');for(let j=0;j<4;j++)M.box(x+q*.57,.75,zz-.72+j*.48,.045,.32,.045,'#a8bcb7')}}
  function iv(x,zz){M.mark('iv-stand');M.cylinder(x,0,zz,.23,.04,'#7c9596',12);M.cylinder(x,.04,zz,.035,2.10,'#b0c0bd',12);M.box(x,2.08,zz,.36,.037,.045,'#b0c0bd');M.box(x+.13,1.70,zz,.16,.30,.08,'#bed9d4');M.stroke(P(x+.13,1.7,zz),P(x+.4,1.04,zz),'#869e9b',.014)}
  function cabinet(x,zz){M.mark('medical-cabinet');M.box(x,0,zz,.70,1.22,.53,'#9ab6b3');M.box(x,1.22,zz,.78,.07,.60,'#dae3da');for(let i=0;i<3;i++)M.box(x,.14+i*.34,zz-.28,.58,.26,.065,'#bbcfca');M.box(x,.68,zz-.33,.24,.04,.04,'#718c8d')}
  if(id==='hospital_ward'){bed(-2.8,9.9);bed(2.8,9.9);bed(-4.25,11.1);bed(4.25,11.1);iv(-2.0,10.1);iv(2.04,10.1);cabinet(-1.92,11.3);cabinet(1.95,11.3);M.mark('privacy-curtain');for(let j=0;j<15;j++)M.box(-3.85+j*.09,1.50,11.7,.088,2.69,.10,['#c9dcd0','#b4cbbf'][j%2]);sign(M,'WARD 03',0,4.8,11.87,2,.48,'#4e7979')}
  else if(id==='clinic'){bed(-2.65,10.1);iv(-1.85,10.2);cabinet(-3.5,11.0);cabinet(2.7,10.4);M.mark('exam-desk');M.box(2.75,.75,9.2,1.65,.12,.76,'#9d8665');for(let q of [-1,1])M.box(2.75+q*.69,0,9.2,.12,.75,.63,'#8b7b61');M.mark('weighing-scale');M.box(-3.1,0,8.0,.47,.085,.42,'#879e9b');M.cylinder(-3.1,.09,8.1,.045,1.05,'#acb9b4');M.box(-3.1,1.08,8.1,.36,.24,.13,'#eee4d4');sign(M,'KLINIKA',0,4.8,11.87,2,.48,'#4e7979');bench(M,3.5,8.1,1.0);M.mark('medical-supplies');for(let j=0;j<7;j++)M.cylinder(2.38+j*.10,1.30,10.4,.042,.17,'#d9cdb0',10)}
  else{for(let q of [-1,1]){for(let j=0;j<2;j++){let x=q*(1.75+j*1.4);M.mark('door');M.box(x,0,z-.14,1.24,2.57,.13,'#9eb2aa');M.box(x,.10,z-.23,1.05,2.31,.08,'#b9ccc2');M.box(x,1.63,z-.29,.75,.49,.06,'#799ea6');M.box(x+.40,1.11,z-.31,.075,.10,.08,'#7c8981')}bench(M,q*2.9,9.2,1.5);cabinet(q*4.1,11.2)}sign(M,'OUTPATIENT',0,4.65,11.87,2.5,.50,'#4e7979');M.mark('wheelchair');M.box(3.2,.53,8.0,.47,.075,.51,'#667c82');M.box(3.2,.62,8.27,.47,.56,.08,'#729b9f');for(let q of [-1,1]){M.ellipsoid(3.2+q*.30,.32,8.0,.06,.32,.31,'#414d50',14,7);M.ellipsoid(3.2+q*.34,.32,8.0,.032,.23,.23,'#a0afb0',14,7)}}
 }
 function make(r,fg=false){
  let M=new MeshScene(),id=r.place;
  if(fg)return M; // no compulsory foreground objects
  if(['clinic','hospital','hospital_ward','hospital_corridor'].includes(id)){health(M,id,r);return M}
  const water=waters.has(id),sand=['beach','coast'].includes(id),shore=id==='fishing_dock'?12.0:11.2;
  ground(M,2.1,water?shore:37,sand?'#d8bd87':id==='forest'?'#927858':id==='mountain'?'#b7ab89':'#a3ae70',sand?17:18);
  if(water){M.mark('water-surface');M.face([P(-35,0,shore),P(35,0,shore),P(35,0,sand?90:28),P(-35,0,sand?90:28)],id==='beach'||id==='coast'?'#277b89':'#4b8c88',null,1,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],7);
   if(sand){M.mark('shoreline-foam');for(let i=0;i<19;i++){let x=-11+i*1.14,z=shore+.08+rand(i*12+6)*.18,w=.43+rand(i+19)*.65;M.face([P(x,.012,z),P(x+w,.012,z+.06),P(x+w*.8,.014,z+.085),P(x+.11,.014,z+.055)],'#d9e7d6',null,1,null,12);}}
   if(!sand){ground(M,28,70,'#7d9863',18);for(let j=0;j<5;j++)tree(M,-12+j*5.7,29+j%2*2,4.7+j%3*.6);}
  }else{M.mark('path');let pathcol=id==='forest'?'#b3a184':'#c9b68d';M.face([P(-3.5,.008,2.1),P(3.5,.008,2.1),P(1.35,.009,14.2),P(-.95,.009,14.2)],pathcol,null,1,null,17)}
  if(!['beach','park','garden','playground'].includes(id)){mountain(M,-10,63,32,17,20,'#799b96',11);mountain(M,11,51,30,13,16,'#72928b',41);mountain(M,-6,37,24,id==='mountain'?12:7.5,12,'#7b956a',71)}
  if(sand){for(let q of [-1,1]){palm(M,q*3.65,10.1,4.5);palm(M,q*5.15,10.9,5.2);rock(M,q*2.95,10.6,.64,.53,.43)}if(id==='beach'){M.mark('beach-hut');hut(M,-4.0,9.7,.70);M.mark('beach-umbrella');M.cylinder(3.45,0,10.1,.045,2.15,'#94734f',12);for(let j=0;j<12;j++){let a=j*TAU/12,b=(j+1)*TAU/12;M.face([P(3.45,2.23,10.1),P(3.45+.9*cos(a),1.91,10.1+.9*sin(a)),P(3.45+.9*cos(b),1.91,10.1+.9*sin(b))],j%2?'#eee1bb':'#c56d55',null,1,null,8)}bench(M,3.5,10.2,1.35)}
   else{rock(M,4.3,17.6,1.5,.55,1.65,'#8f927e');M.mark('lighthouse');M.cylinder(4.3,.48,17.6,.62,4.0,'#e0d8c5',24);for(let i=0;i<3;i++)M.cylinder(4.3,.6+i*1.2,17.6,.63,.43,'#b96657',24);M.cylinder(4.3,4.0,17.6,.82,.16,'#526f75',20);M.cylinder(4.3,4.16,17.6,.49,.65,'#b1c5c5',20);M.cylinder(4.3,4.81,17.6,.65,.18,'#5c7070',20);for(let j=0;j<7;j++)rock(M,2.8+j*.49,12.4+j*.66,.55,.5,.46)}
   boat(M,-2.4,18.5,2.1)
  }else if(water){for(let q of [-1,1]){tree(M,q*4.2,10.4,4.65);rock(M,q*3.2,10.8,.54,.34,.55);lawn(M,q<0?-4.7:3.1,q<0?-3.1:4.7,9.0,10.55,53+(q+1),125,false)}
   if(id==='riverside'){dock(M,-3.25,14.2,1.55,7.3);fence(M,4.1,13.5,2.5);boat(M,2.1,19,2.0)}
   if(id==='fishing_dock'){dock(M,-2.5,13.8,2.0,6.5);dock(M,4.1,15.6,1.5,6.8);boat(M,2.2,16.8,2.4);crate(M,-2.45,11.6);M.mark('fishing-net');for(let i=0;i<9;i++){M.stroke(P(-3.15+i*.13,.61,11.8),P(-2.92+i*.13,.33,12.8),'#aa9772',.018);M.stroke(P(-3.17,.61-i*.027,11.8+i*.11),P(-2.13,.61-i*.027,11.8+i*.11),'#ad9c79',.018)}}
   if(id==='lake'){boat(M,-2.3,17.8,2.0);dock(M,3.1,13.4,1.2,5);bench(M,-3.2,10.4,1.6)}
   if(id==='waterfall'){for(let i=0;i<15;i++)rock(M,(i%5-2)*1.37,16+Math.floor(i/5)*.6,1.2,2.8+(i%4)*.46,1.0,'#788a79');M.mark('falling-water');for(let i=0;i<8;i++){let x=-.86+i*.25;M.face([P(x,0,15.08),P(x+.25,0,15.08),P(x+.15,3.85,16),P(x-.13,3.85,16)],['#badfdd','#93c7c8','#d1ebdf'][i%3],null,1,null,6)}}
  }else if(['farm','rice_field','countryside'].includes(id)){hut(M,-3.65,15.3,1.1);fence(M,4.7,14.3,4.0);palm(M,-5.2,19.5,6.0);tree(M,5.3,17.2,5.1);
   for(let q of [-1,1])for(let j=0;j<6;j++)for(let i=0;i<5;i++){let x=q*(2.4+i*.51),zz=9.0+j*1.0;grass(M,x,zz,id==='rice_field'?.85:.60,false)}
   if(id==='rice_field'){M.mark('scarecrow');M.cylinder(3.9,0,12.2,.052,2.3,'#976c44',10);M.box(3.9,1.28,12.2,1.13,.12,.10,'#ae8a56');M.box(3.9,.94,12.2,.52,.77,.12,'#bd8762');M.ellipsoid(3.9,1.93,12.2,.22,.25,.21,'#d4b276',14,8);M.cylinder(3.9,2.13,12.2,.37,.07,'#af9056',24)}
   crate(M,-3.3,11.8);crate(M,-3.9,12.0);board(M,3.65,13.0,id==='rice_field'?'PALAY':'DAANG BUKID','BAYAN')
  }else if(id==='mountain'||id==='forest'){
   if(id==='forest'){for(let j=0;j<6;j++){let x=-7+j*2.75;tree(M,x,19+j%2*2,5.7+rand(j+55)*2.0);for(let q of [-1,1]){let xx=q*(2.65+j*.28),zz=11.6+j*1.13;grass(M,xx,zz,.92);rock(M,xx+.18,zz+.35,.24,.16,.23,'#817961')}}}
   else{for(let q of [-1,1])for(let j=0;j<5;j++)rock(M,q*(2.7+j*.40),12.1+j*1.3,.42,.32+rand(j)*.33,.47,'#8a8b79');}
   for(let q of [-1,1])for(let j=0;j<(id==='forest'?5:3);j++){let x=q*(3.0+j*.75),zz=10.2+j*2.7;tree(M,x,zz,id==='forest'?4.8+j*.52:3.2+j*.72);rock(M,x*.97,zz-.5,.34+j*.10,.25+j*.07,.31)}
   board(M,-3.1,10.0,id==='forest'?'FOREST TRAIL':'VIEW DECK','TRAIL');bench(M,3.0,11.0,1.3)}
  else{for(let q of [-1,1]){tree(M,q*4.8,14.5,5.2);tree(M,q*6.8,17.5,6.1);bench(M,q*3.35,11.9,1.6);if(id==='garden')flowerBed(M,q*3.6,10.2);lamp(M,q*4.2,13.4)}
   if(id==='playground'){M.mark('swing');for(let q of [-1,1])for(let e of [-1,1])branch(M,P(-3+q*.83,0,13.1+e*.61),P(-3+q*.69,2.45,13.1),.047,.047,'#5c8e89');M.box(-3,2.44,13.1,1.68,.085,.09,'#628f8b');for(let q of [-1,1])M.stroke(P(-3+q*.27,2.42,13.10),P(-3+q*.27,.66,13.10),'#65776c',.023);M.box(-3,.66,13.1,.72,.095,.31,'#bd8958');M.mark('slide');M.box(3.10,1.60,13.2,.75,.10,.75,'#ba9b65');for(let q of [-1,1])M.box(3.10+q*.32,0,13.15,.085,1.6,.09,'#7f9b83');M.face([P(2.72,1.66,12.89),P(3.48,1.66,12.89),P(3.48,.13,10.8),P(2.72,.13,10.8)],'#d0a04b',null,1,null,4)}
   if(id==='campground'){tent(M,-3.4,12.3);tent(M,3.5,13.0,'#78988b');M.mark('campfire');for(let i=0;i<9;i++)rock(M,3.0+.49*cos(i*TAU/9),9.1+.49*sin(i*TAU/9),.15,.12,.13,'#8d8570');for(let i=0;i<3;i++)branch(M,P(2.75,.13,8.94+i*.2),P(3.25,.14,9.14-i*.2),.07,.07,'#775433');crate(M,-3.35,11.1)}
   if(id==='garden')for(let q of [-1,1]){for(let j=0;j<3;j++)flowerBed(M,q*(2.7+j*.46),12.3+j*1.24,1.65);flowerBed(M,q*3.35,13.3,2.3);}
  }
  if(!sand&&!water){
   // Natural lawn starts beyond the tapering dirt path, not on top of it.
   // Split depth bands so the grass hugs the actual path boundary.
   for(let j=0;j<5;j++){let z1=4.8+j*1.62,z2=z1+1.61,u=(z1-2.1)/12.1,left=3.5-2.55*u+.18,right=3.5-2.15*u+.18;
    lawn(M,-7,-left,z1,z2,86+j,95,false);lawn(M,right,7,z1,z2,96+j,95,false)}
  }
  return M
 }
 function paint(r,look,fg=false){let M=make(r,fg);if(!fg&&interiors.has(r.place))rect(-170,0,880,960,'#d9e3dc');if(!REAL_WORLD.render(M.faces,look,interiors.has(r.place))){if(!fg&&!interiors.has(r.place))rect(-170,335,880,625,'#b7b79a');M.paintShadows(look);M.paint()}if(fg)M.paintShadows(look)}
 function motion(r,t,look){
  if(['object','phone_screen','feet'].includes(r.camera))return;
  if(waters.has(r.place)){let shore=r.place==='fishing_dock'?12:11.2;
   c.save();for(let i=0;i<14;i++){let z=shore+.35+(i*1.43+t*.09)%11,x=-5.5+(i*2.67+sin(t*.44+i)*.30)%11;let a=project(P(x,.013,z)),b=project(P(x+.24+rand(i)*.52,.013,z));c.globalAlpha=(.13+.16*(.5+.5*sin(t*1.1+i)))*(look.night?.6:1);line(...a,...b,'#d6e8dc',1.1)}c.restore();
   if(r.place==='waterfall'){for(let j=0;j<9;j++){let y=(t*1.5+j/9)%1,a=project(P(-.82+j*.21,3.65*(1-y),15.0)),b=project(P(-.82+j*.21,3.65*(1-y)-.23,15.0));line(...a,...b,'#e6f5ef80',2.5)}}
  }else if(r.place==='campground'){let [x,y]=project(P(3.0,.16,9.1));for(let j=0;j<5;j++){let a=t*3+j;c.save();c.globalAlpha=.78;oval(x+sin(a)*3,y-9-j*2,4-j*.4,9+sin(a)*4,['#e5a65b','#edc475','#de7742'][j%3],null,0,sin(a)*.2);c.restore()}}
  else if(r.place==='garden'||r.place==='forest'){for(let j=0;j<2;j++){let x=(j?440:92)+sin(t*.85+j*2)*27,y=490+sin(t*1.4+j)*24;oval(x-2,y,2,3+2*abs(sin(13*t)), '#f2c474');oval(x+2,y,2,3+2*abs(sin(13*t)), '#f0b06b')}}
 }
 return {ids,has:id=>ids.includes(id),interiors,paint,motion,geometry:(r,fg=false)=>make(r,fg).faces,inspect:r=>{let a=make(r),b=make(r,true);return {objectGroups:a.props.length+b.props.length,faces:a.faces.length+b.faces.length}}};
})();
