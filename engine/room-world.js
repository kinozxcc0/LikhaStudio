// Phase 3 + 4: purpose-built, cached perspective rooms and storefronts.
// Meshes share the projection and shading vocabulary of Phase 2, not its street layouts.
const ROOM_WORLD=(()=>{
 const {MeshScene,project,tone,rand,window3,plant,crate,bench,sign}=STREET_WORLD.mesh;
 const ids=['karinderya','palengke','sari_sari','closed_shop','grocery','bakery','cafe','restaurant','bookstore','hardware_store','convenience_store','pharmacy','house','kitchen','bedroom','living_room','laundry','classroom','library','office','school_hall','school_gate','municipal_hall','church','community_center','computer_lab','science_lab','workshop','observatory','gym'];
 const facades=new Set(['house','closed_shop','sari_sari','palengke','school_gate','municipal_hall']);
 const themes={
 karinderya:['#d8c5a2','#a97d58','#497e72','#d4c4ab','KARINDERYA'],
 palengke:['#d6c7ac','#a58a62','#718873','#bbb5a3','PALENGKE'],
 sari_sari:['#c9d0b0','#a67e56','#527971','#c8b8a0','SARI-SARI'],
 closed_shop:['#c8bfa7','#9d7e62','#7d918b','#b9b3a0','SARADO'],
 grocery:['#e4dbc8','#9c9c83','#688f79','#d0cabe','GROCERY'],
 bakery:['#e6cba8','#9e7857','#a96f4e','#d0b398','PANADERYA'],
 cafe:['#d8c6ad','#9d7253','#557c70','#b8a28e','CAFE'],
 restaurant:['#dbc8ae','#8d6652','#9f6457','#c8b5a2','RESTAURANT'],
 bookstore:['#cfccb5','#a68b67','#758776','#c5b59d','BOOKSTORE'],
 hardware_store:['#d1c4ac','#938169','#8b7657','#b1b1a3','HARDWARE'],
 convenience_store:['#e2dcc8','#b2baa9','#477e77','#c4c7be','MINI MART'],
 pharmacy:['#d9e4d9','#96a99a','#548776','#d1d6c9','BOTIKA'],
 house:['#d4c9b1','#9e8263','#547e70','#c2b6a0','BAHAY'],
 kitchen:['#e5dec9','#a6a18a','#7b9989','#c6c5b6',''],
 bedroom:['#d7c9c7','#a48c7b','#9f888f','#c9b6a4',''],
 living_room:['#d6d1b5','#a18a6c','#5e8e83','#bfa789',''],
 laundry:['#cbd6cb','#a4aa98','#71938f','#c9c8b9',''],
 classroom:['#f1c794','#985730','#577e68','#84502d',''],
 library:['#d2c6af','#997452','#698379','#c2aa8b','LIBRARY'],
 office:['#d7ddd5','#9a9e91','#62847f','#c3c5b7','OFFICE'],
 school_hall:['#d9c9b1','#94735b','#936a65','#bfaa91','SCHOOL HALL'],
 school_gate:['#d5c6a3','#a89069','#4f886d','#c1b49b','UNIVERSITY CAMPUS'],
 municipal_hall:['#e1ddc6','#a59b80','#577a78','#c5bb9f','MUNICIPAL HALL'],
 church:['#e4d3b3','#987651','#836c58','#c2ad89',''],
 community_center:['#d9d4ba','#a49473','#629384','#c7b9a1','BARANGAY CENTER'],
 computer_lab:['#cad9d5','#9aa6a0','#587d84','#c0c5b9','COMPUTER LAB'],
 science_lab:['#d6dfd3','#9ca79a','#56877b','#c5cabb','SCIENCE LAB'],
 workshop:['#d4c4a9','#998068','#7c897a','#b3a68e','WORKSHOP'],
 observatory:['#bfc7c5','#7c8d8e','#5d7d8b','#b3b9b0','OBSERVATORY'],
 gym:['#e0d3b6','#a79473','#6c8b80','#cba778','GYMNASIUM']
 };
 const P=(x,y,z)=>[x,y,z], pf=a=>a.map(project).flat(), colors=['#b66855','#d0a56e','#74938c','#d8c99c','#7696ad','#a3859e'];
 function shadow(M,x,z,w,d){M.shadow(x,z,w*.62,d*.65)}
 function frame(M,x,y,z,w,h,col='#947353'){
  M.mark('picture-frame');M.box(x,y,z,w+.12,h+.12,.11,col);M.box(x,y+.06,z-.075,w,h,.035,'#ead9b7');
  M.face([[x-w*.47,y+.08,z-.102],[x+w*.47,y+.08,z-.102],[x+w*.22,y+h*.65,z-.102],[x-w*.15,y+h*.4,z-.102]],'#789789');
  M.ellipsoid(x+w*.22,y+h*.72,z-.13,.10,.10,.012,'#d9ac72',10,4);
 }
 function notice(M,x,y,z,w,h,heading,rows=['•  OPEN','•  WELCOME']){
  M.mark('notice-board');M.box(x,y,z,w,h,.11,'#a28a67');M.box(x,y+.05,z-.07,w-.10,h-.10,.035,'#f1e4ca');M.text(heading,x,y+h*(rows.length?.72:.38),z-.105,rows.length?.19:Math.min(.16,h*.26),'#4e685c',w*.88);
  rows.forEach((v,i)=>M.text(v,x,y+h*.52-i*h*.14,z-.108,.12,'#6f6454',w*.88))
 }
 function pane(M,r,x,y,z,w,h,curtain=false){
  M.mark('window');let a=project(P(x-w/2,y+h,z-.12)),b=project(P(x+w/2,y,z-.12));
  // glass backdrop is drawn into the wall plane, before meshes; actual frame has depth.
  M.box(x,y-.08,z,w+.16,h+.16,.12,'#aa8c6a');
  M.box(x,y,z-.09,w,h,.08,r.light==='night'?'#344963':'#9ac8cf');
  const l=getSkyLook(r.light,r.weather);
  M.face([[x-w/2,y+h,z-.146],[x+w/2,y+h,z-.146],[x+w/2,y+h*.52,z-.146],[x-w/2,y+h*.52,z-.146]],l.mid);
  M.face([[x-w/2,y+h*.52,z-.148],[x+w/2,y+h*.52,z-.148],[x+w/2,y,z-.148],[x-w/2,y,z-.148]],l.horizon);
  if(r.light==='night'){for(let j=0;j<10;j++)M.ellipsoid(x-w*.44+rand(j+55)*w*.86,y+h*(.54+rand(j+16)*.4),z-.17,.012,.012,.008,'#e9e8c8',6,3)}
  else{M.face([[x-w*.50,y,z-.17],[x-w*.50,y+h*.26,z-.17],[x-w*.1,y+h*.43,z-.17],[x+w*.20,y+h*.19,z-.17],[x+w*.50,y+h*.30,z-.17],[x+w*.50,y,z-.17]],'#719986')}
  for(let q of [-.5,0,.5])M.box(x+w*q,y,z-.21,.065,h,.065,'#eddfc5');
  M.box(x,y+h*.48,z-.22,w,.065,.08,'#eddfc5');M.box(x,y-.05,z-.23,w+.22,.08,.24,'#8f775c');
  if(curtain){for(let q of [-1,1])for(let j=0;j<5;j++){let xx=x+q*(w*.48-j*w*.045);M.box(xx,y-.04,z-.32-j*.006,w*.05,h+.10,.065,j%2?'#b2786d':'#d09a86')}M.box(x,y+h+.10,z-.34,w+ .45,.045,.04,'#716052')}
 }
 function lamp(M,x,z,y=5.4){
  M.mark('pendant-light');M.stroke(P(x,y+.9,z),P(x,y,z),'#756f61',.035);M.cylinder(x,y-.10,z,.24,.10,'#746b50',12);M.cylinder(x,y-.16,z,.34,.10,'#bb9d69',14);M.cylinder(x,y-.18,z,.27,.035,'#f0d9a5',14)
 }
 function door(M,x,z,w=1.35,col='#936f55'){
  M.mark('door');M.box(x,0,z,w+.15,3.12,.14,'#c0aa83');M.box(x,.06,z-.12,w,2.98,.075,col);for(let i=0;i<2;i++)M.box(x,.22+i*1.34,z-.18,w*.78,1.16,.035,tone(col,1.13));M.ellipsoid(x+w*.35,1.34,z-.24,.055,.055,.035,'#d5b577')
 }
 function cabinet(M,x,z,w,h,col='#9d7957',y=0,d=.78){
  M.mark('cabinet');shadow(M,x,z,w,d);M.box(x,y,z,w,h,d,col);M.box(x,y+h,z,w+.10,.09,d+.13,'#d6c2a3');
  let n=Math.max(2,Math.round(w/.65));for(let i=0;i<n;i++){let xx=x-w/2+(i+.5)*w/n;M.box(xx,y+.09,z-d/2-.03,w/n-.055,h-.17,.035,tone(col,1.10));M.box(xx,y+h*.53,z-d/2-.075,w/n*.31,.035,.06,'#b8a48d')}
 }
 function shelf(M,x,z,w,h,kind,levels=4,col='#a28060'){
  M.mark(kind+'-shelf');let d=.64;shadow(M,x,z,w,d);M.box(x,0,z+.29,w,h,.10,tone(col,.66));
  for(let side of [-1,1])M.box(x+side*w*.49,0,z,.10,h,d,col);
  const dh=h/levels;
  for(let row=0;row<levels;row++){
   let y=row*dh+.1;M.box(x,y,z,w,.09,d+.10,col);
   let n=Math.max(3,Math.floor(w/(kind==='book'?.25:.42)));
   for(let i=0;i<n;i++){
    let xx=x-w/2+(i+.5)*w/n,cc=colors[(i+row*3)%colors.length],hh=dh*(.32+rand(i*7+row)*.27);
    if(kind==='bottle'||kind==='medicine'){M.cylinder(xx,y+.10,z-.05,.11,hh,cc,8);M.cylinder(xx,y+hh+.10,z-.05,.07,.08,'#eee0bd',8);M.box(xx,y+.18,z-.185,.16,.14,.024,'#e7dbc0')}
    else if(kind==='bread'){M.ellipsoid(xx,y+.21,z-.02,.19,.12,.20,'#c69855',10,4);M.stroke(P(xx-.06,y+.32,z-.10),P(xx+.04,y+.33,z+.05),'#ecd1a0',.026)}
    else if(kind==='tools'){M.box(xx,y+.10,z,.16,hh,.31,cc);M.cylinder(xx,y+.10,z-.10,.075,hh+.05,'#b3b4ab',8)}
    else{M.box(xx,y+.10,z,w/n*.69,hh,.35,cc);M.box(xx,y+.18,z-.19,w/n*.52,.045,.025,'#e6d8bb');if(kind!=='book')M.box(xx,y+.27,z-.193,w/n*.51,.12,.022,'#ebe0c8')}
   }
  }
  M.box(x,h,z,w+.12,.11,d+.13,col)
 }
 function counter(M,x,z,w,col,y=0,h=1.4,d=.85){
  M.mark('counter');shadow(M,x,z,w,d);M.box(x,y,z,w,h,d,col);for(let i=0;i<Math.floor(w/.27);i++){let xx=x-w/2+i*.27;M.stroke(P(xx,y+.11,z-d/2-.014),P(xx,y+h-.12,z-d/2-.014),tone(col,.73),.023)}
  M.box(x,y+h,z,w+.18,.12,d+.2,'#d5b48c')
 }
 function pot3(M,x,y,z,r=.26,col='#9da7a5'){
  M.mark('cooking-pot');M.cylinder(x,y,z,r,.34,col,16);M.cylinder(x,y+.34,z,r+.035,.045,'#c0c7bd',16);M.cylinder(x,y+.385,z,r*.91,.03,'#8e9690',16);M.cylinder(x,y+.418,z,.065,.04,'#534f42',10);for(let s of [-1,1])M.box(x+s*(r+.07),y+.21,z,.17,.055,.12,'#65655c')
 }
 function jar(M,x,y,z,col='#bc9e67'){M.mark('jar');M.cylinder(x,y,z,.14,.33,col,10);M.cylinder(x,y+.33,z,.15,.06,'#eadbc0',10);M.box(x,y+.09,z-.153,.18,.12,.024,'#f3dfb5')}
 function register(M,x,y,z){M.mark('cash-register');M.box(x,y,z,.48,.12,.40,'#686e65');M.box(x,y+.12,z+.08,.42,.24,.12,'#464f50');M.box(x,y+.16,z-.015,.34,.13,.035,'#9cb9aa');for(let i=0;i<3;i++)M.box(x-.13+i*.13,y+.13,z-.10,.065,.025,.06,'#c3c9bd')}
 function fridge(M,x,z,col='#d1dcd4',glass=false){
  M.mark('refrigerator');shadow(M,x,z,1.25,.85);M.box(x,0,z,1.22,3.12,.85,col);M.box(x,1.02,z-.46,1.08,1.98,.05,glass?'#78989c':tone(col,.94));M.box(x,.12,z-.46,1.08,.79,.05,tone(col,1.04));M.box(x+.39,1.33,z-.51,.06,.64,.08,'#727c73');M.box(x+.39,.30,z-.51,.06,.34,.08,'#727c73');
  if(glass)for(let i=0;i<3;i++){let yy=1.2+i*.55;M.box(x,yy,z-.502,.94,.045,.025,'#ecdfc9');for(let j=0;j<4;j++)M.box(x-.33+j*.22,yy+.045,z-.55,.13,.33,.025,colors[(i+j)%6])}
 }
 function display(M,x,z,w,kind,col='#a97a57'){
  counter(M,x,z,w,col,0,.92,.92);M.mark('glass-display');
  M.box(x,.99,z+.4,w,.67,.05,'#8faaa2');M.box(x,1.66,z,w,.07,.95,'#c6d3c9');for(let q of [-1,1])M.box(x+q*w*.49,.99,z,.06,.67,.95,'#76948f');
  for(let i=0;i<Math.floor(w/.43);i++){let xx=x-w/2+.23+i*.43;if(kind==='bread')M.ellipsoid(xx,1.12,z-.12,.18,.12,.22,'#d3a35f',12,4);else if(kind==='fish'){M.ellipsoid(xx,1.10,z-.15,.17,.08,.26,'#92aaa8',9,4);M.face([[xx-.08,1.12,z+.12],[xx+.10,1.12,z+.12],[xx,1.12,z+.27]],'#698f91')}else M.ellipsoid(xx,1.12,z-.12,.17,.12,.17,colors[i%6],8,4)}
  M.box(x,1.00,z-.48,w,.045,.035,'#a7c3be');M.stroke(P(x-w*.48,1.61,z-.49),P(x+w*.48,1.61,z-.49),'#dce8dd',.025)
 }
 function table(M,x,z,w=1.65,d=.84,col='#a9805a',linen=false){
  M.mark('table');shadow(M,x,z,w,d);for(let sx of [-1,1])for(let sz of [-1,1])M.box(x+sx*(w/2-.12),0,z+sz*(d/2-.10),.09,1.12,.09,'#86674e');
  M.box(x,1.08,z,w, .13,d,col);if(linen){M.box(x,1.20,z,w+.08,.035,d+.08,'#e3d5bd');M.box(x,.95,z-d/2-.055,w+.08,.25,.035,'#bb7c70')}
 }
 function chair(M,x,z,col='#9c7856'){M.mark('chair');shadow(M,x,z,.50,.45);for(let sx of [-1,1])for(let sz of [-1,1])M.box(x+sx*.19,0,z+sz*.18,.055,.66,.055,col);M.box(x,.65,z,.49,.09,.48,col);M.box(x,.74,z+.21,.49,.48,.06,col)}
 function plate3(M,x,y,z){M.mark('plate');M.cylinder(x,y,z,.19,.036,'#e8dfc9',16);M.cylinder(x,y+.036,z,.14,.015,'#fff3d8',16)}
 function cup3(M,x,y,z,col='#c4d4c3'){
  M.mark('cup');let n=24;
  for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n;const ring=(r,h,aa)=>P(x+r*cos(aa),y+h,z+r*sin(aa));let na=[cos(a),0,sin(a)],nb=[cos(b),0,sin(b)];M.face([ring(.085,0,a),ring(.085,0,b),ring(.12,.235,b),ring(.12,.235,a)],col,null,1,[na,nb,nb,na],6);
   M.face([ring(.12,.235,a),ring(.12,.235,b),ring(.104,.235,b),ring(.104,.235,a)],'#e6e5d5',null,1,null,6);M.face([ring(.104,.235,a),ring(.104,.235,b),ring(.076,.025,b),ring(.076,.025,a)],tone(col,.68),null,1,null,6)}
  M.cylinder(x,y+.145,z,.092,.005,'#76513a',24);for(let i=0;i<14;i++){let a=-PI*.72+i*PI*1.44/14,b=-PI*.72+(i+1)*PI*1.44/14;let A=P(x+.12+.071*cos(a),y+.124+.088*sin(a),z),B=P(x+.12+.071*cos(b),y+.124+.088*sin(b),z);M.stroke(A,B,col,.024)}
 }
  function dining(M,x,z,linen=false){table(M,x,z,1.62,.82,'#a47c55',linen);chair(M,x-.62,z+.58);chair(M,x+.62,z+.58);plate3(M,x-.43,1.23,z);plate3(M,x+.42,1.23,z);cup3(M,x,1.24,z+.22,'#d3a66a')}
 function basket3(M,x,z,y=0,col='#ac8d63'){
  M.mark('woven-basket');M.cylinder(x,y,z,.23,.30,col,12);M.cylinder(x,y+.29,z,.27,.055,'#d0ae7c',12);for(let j=0;j<3;j++)M.cylinder(x,y+.06+j*.08,z,.24,.025,tone(col,.77),12)
 }
 function stove(M,x,z,y=1.52){
  M.mark('stove');M.box(x,y,z,.98,.12,.64,'#636e6c');for(let j of [-1,1]){M.cylinder(x+j*.25,y+.12,z,.17,.035,'#363f40',12);M.cylinder(x+j*.25,y+.155,z,.11,.025,'#9b9b88',10);M.ellipsoid(x+j*.25,y+.06,z-.34,.05,.045,.025,'#b4b2a0')}
 }
 function sink(M,x,z,y=1.52){M.mark('sink');M.box(x,y,z,.94,.07,.65,'#aeb7b1');M.box(x,y+.075,z-.04,.74,.025,.45,'#697b7c');M.box(x,y+.085,z-.04,.62,.013,.35,'#97b2b3');M.cylinder(x,y+.08,z+.26,.038,.34,'#b6c8c4',8);M.box(x,y+.40,z+.15,.07,.055,.27,'#c5d2ca')}
 function riceCooker(M,x,y,z){M.mark('rice-cooker');M.cylinder(x,y,z,.25,.37,'#d4d4bd',14);M.cylinder(x,y+.37,z,.26,.065,'#8d9a86',14);M.box(x,y+.12,z-.26,.12,.08,.04,'#a66d54');M.box(x,y+.45,z,.16,.045,.09,'#65766c')}
 function fan(M,x,z,y){M.mark('electric-fan');M.cylinder(x,0,z,.23,.08,'#718881',12);M.cylinder(x,.08,z,.035,y-.08,'#7d9189',8);M.ellipsoid(x,y,z,.29,.29,.055,'#97aaa2',16,6);M.ellipsoid(x,y,z-.07,.26,.26,.022,'#cbd7ce',16,4)}
 function tv(M,x,z,y){M.mark('television');M.box(x,y,z,1.70,.95,.13,'#4a5553');M.box(x,y+.055,z-.09,1.57,.82,.035,'#5c7574');M.stroke(P(x-.70,y+.78,z-.12),P(x+.49,y+.19,z-.12),'#77928c',.018);M.box(x,y-.08,z,.56,.075,.24,'#44524e')}
 function sofa(M,x,z,w=2.85,col='#6c9886'){
  M.mark('sofa');shadow(M,x,z,w,1.08);M.box(x,.12,z,w,.50,1.05,tone(col,.77));M.box(x,.63,z+.37,w,1.14,.35,col);
  for(let q of [-1,1]){M.box(x+q*(w/2-.16),.50,z,.28,.67,1.10,tone(col,.88));M.box(x+q*w*.23,.62,z-.10,w*.42,.15,.73,tone(col,1.08));M.box(x+q*w*.20,.84,z+.09,.44,.43,.20,q===-1?'#cfb67b':'#bd8a72')}
  for(let q of [-1,1])M.box(x+q*w*.36,0,z,.12,.13,.15,'#765d48')
 }
 function bed(M,x,z,w=2.15){M.mark('bed');shadow(M,x,z,w,1.9);M.box(x,.10,z,w,.41,1.85,'#946f55');M.box(x,.52,z,w+.04,.22,1.85,'#e2d9c9');M.box(x,.75,z+.19,w+.06,.095,1.37,'#91a8a4');M.box(x,.57,z-.72,w+.06,.22,.30,'#7a9896');M.box(x,0,z+.94,w+.16,1.55,.12,'#9a7659');for(let q of [-1,1])M.box(x+q*w*.23,.75,z+.60,w*.41,.13,.39,'#e5dfcf');for(let i=0;i<5;i++)M.stroke(P(x-w*.46+i*w*.22,.85,z-.46),P(x-w*.46+i*w*.22,.85,z+.33),'#bfd0c3',.014)}
 function wash(M,x,z){M.mark('washing-machine');shadow(M,x,z,1.0,.89);M.box(x,0,z,1.0,1.52,.88,'#c3d2cc');M.box(x,1.52,z,1.04,.09,.91,'#e0e3d6');M.ellipsoid(x, .76,z-.46,.32,.32,.05,'#6a8784',20,6);M.ellipsoid(x,.76,z-.51,.25,.25,.025,'#a2b7b3',18,6);M.box(x,1.35,z-.48,.74,.07,.06,'#7d9690');M.ellipsoid(x+.31,1.38,z-.53,.055,.055,.027,'#e9e2cf')}
 function clothesline(M,x,z,w){M.mark('sampayan');M.stroke(P(x-w/2,4.55,z),P(x+w/2,4.55,z),'#786c5d',.035);for(let i=0;i<5;i++){let xx=x-w/2+(i+.5)*w/5;M.face([[xx-.28,4.52,z-.02],[xx+.28,4.52,z-.02],[xx+.36,3.88,z-.03],[xx-.32,3.88,z-.02]],colors[i]);M.box(xx-.20,4.50,z-.05,.05,.10,.05,'#977b56')}}
 // Phase 5 assets: classroom/workplace/community-specific procedural meshes.
 function board3(M,x,y,z,w,h,heading,col='#42665b',rows=[]){
  M.mark('teaching-board');M.box(x,y,z,w+.16,h+.16,.14,'#ae9872');M.box(x,y+.07,z-.10,w,h,.05,col);
  M.text(heading,x,y+h*.77,z-.14,.23,'#f3e7c8',w*.88);
  for(let i=0;i<rows.length;i++)M.text(rows[i],x,y+h*(.53-i*.15),z-.142,.16,'#efdfbd',w*.84);
  M.box(x,y-.01,z-.15,w+.09,.055,.18,'#a78b65');M.box(x+w*.27,y+.04,z-.22,.14,.04,.06,'#e3d6ba')
 }
 function desk(M,x,z,w=1.23,col='#aa875d'){
  M.mark('school-desk');shadow(M,x,z,w,.62);for(let a of [-1,1])for(let b of [-1,1])M.box(x+a*(w*.40),0,z+b*.25,.065,1.16,.065,'#6d8177');
  M.box(x,1.13,z,w,.085,.65,col);M.box(x,.76,z+.13,w-.20,.055,.40,'#829086');
  M.box(x,.82,z+.31,w-.23,.32,.045,'#ab8b61');M.box(x,1.22,z-.07,w*.32,.06,.22,'#e4d8be');M.box(x+w*.23,1.23,z,.13,.03,.23,'#78978c')
 }
 function armchair(M,x,z,col='#a4835c'){
  chair(M,x,z,col); M.mark('writing-arm');M.box(x+.27,.74,z-.10,.065,.45,.06,'#718077');M.box(x+.16,1.18,z-.13,.42,.075,.32,col)
 }
 function desktop(M,x,y,z,active=true){
  M.mark('desktop-computer');M.box(x,y,z,.55,.06,.27,'#737f7f');M.box(x,y+.06,z+.06,.08,.22,.08,'#778381');
  M.box(x,y+.28,z+.07,.76,.50,.09,'#3e4f52');M.box(x,y+.32,z+.005,.68,.40,.018,active?'#6f9fa5':'#526665');
  if(active){for(let i=0;i<3;i++)M.box(x-.16+i*.16,y+.43,z-.012,.11,.14,.012,['#b4c8b6','#d8bb85','#91b2bd'][i])}
  M.box(x,y+.07,z-.21,.59,.045,.19,'#687674');for(let i=0;i<5;i++)M.stroke(P(x-.23+i*.10,y+.093,z-.28),P(x-.23+i*.10,y+.093,z-.13),'#b1bdb3',.012);
  M.box(x+.42,y,z-.18,.12,.06,.17,'#687674');M.box(x+.46,y-.48,z+.12,.20,.48,.41,'#617271')
 }
 function bookPile(M,x,y,z,col='#8b9c85'){M.mark('book-stack');for(let i=0;i<3;i++){M.box(x+(i%2)*.035,y+i*.075,z,.41,.065,.27,[col,'#a97a65','#d7c39b'][i]);M.box(x,y+i*.075+.016,z-.14,.34,.040,.018,'#e8dfc7')}}
 function podium(M,x,z,col='#9b7957'){M.mark('podium');shadow(M,x,z,.68,.62);M.box(x,0,z,.68,1.45,.65,col);M.box(x,1.45,z,.82,.10,.68,'#c1a379');M.box(x,.31,z-.35,.45,.84,.03,'#b58d63');M.box(x,.60,z-.38,.24,.24,.018,'#587f75');M.cylinder(x,1.55,z+.10,.025,.28,'#4c5e5a',8);M.ellipsoid(x,1.87,z+.10,.07,.045,.045,'#455654',10,4)}
 function pew(M,x,z,w=1.8){M.mark('pew');shadow(M,x,z,w,.76);for(let q of [-1,1])M.box(x+q*(w/2-.08),0,z,.14,.92,.68,'#92724f');M.box(x,.54,z,w,.11,.57,'#b18a5c');M.box(x,.67,z+.24,w,.59,.09,'#97714e');M.box(x,.44,z-.28,w,.07,.19,'#93714d')}
 function microscope(M,x,y,z){
  M.mark('microscope');M.box(x,y,z,.44,.06,.34,'#8b9d97');M.box(x+.13,y+.05,z+.04,.09,.50,.09,'#b7c6b9');M.box(x-.03,y+.32,z,.36,.06,.28,'#5d7775');M.box(x-.13,y+.42,z,.10,.19,.10,'#858f8a');M.box(x-.05,y+.60,z,.16,.10,.15,'#c5d0c4');M.ellipsoid(x-.05,y+.72,z,.10,.055,.075,'#506768',10,4);M.ellipsoid(x+.15,y+.24,z-.065,.055,.06,.035,'#526a6a',10,4)
 }
 function flask(M,x,y,z,col='#8eb8a7'){
  M.mark('flask');M.ellipsoid(x,y+.16,z,.14,.17,.14,'#b9cfbf',12,5);M.ellipsoid(x,y+.10,z-.012,.12,.09,.12,col,12,4);M.cylinder(x,y+.21,z,.057,.22,'#d7e2d3',10);M.cylinder(x,y+.43,z,.07,.025,'#8ca49b',10)
 }
 function clockFace(x,y,z,t){let [px,py]=project(P(x,y,z));let R=10.5;oval(px,py,R,R,'#f1e6c9','#8c816c',1.4);for(let i=0;i<12;i++){let a=i*TAU/12;line(px+sin(a)*8.4,py-cos(a)*8.4,px+sin(a)*9.4,py-cos(a)*9.4,'#887a64',.8)}line(px,py,px+sin(t*.6)*7,py-cos(t*.6)*7,'#596f66',1.4);line(px,py,px+4,py+2,'#596f66',1.8)}
 function flag3(M,x,z,y=0){M.mark('flagpole');M.cylinder(x,y,z,.045,4.25,'#899790',9);M.cylinder(x,y,z,.18,.10,'#a6ad9b',12);M.ellipsoid(x,y+4.31,z,.07,.07,.07,'#cab177',9,4)}
 function flagCloth(x,z,y,t){let ps=[];for(let i=0;i<=8;i++){let u=i/8;ps.push([x+u*1.30,y+4.20+.05*sin(t*2+u*5),z+.05*sin(t*2+u*5)])}let lower=ps.map(([a,b,d])=>[a,b-.43,d]);let mid=ps.map(([a,b,d])=>[a,b-.215,d]);poly(pf([...ps,...mid.slice().reverse()]),'#6581ab');poly(pf([...mid,...lower.slice().reverse()]),'#bc6e64');poly(pf([ps[0],lower[0],[x+.38,y+3.985,z-.01]]),'#ede6cc');let a=project(P(x+.12,y+3.985,z-.03));oval(a[0],a[1],3,3,'#e4b54f')}
 function archWindow(M,x,z){M.mark('arched-window');M.box(x,2.22,z,1.1,2.55,.10,'#b19a76');M.box(x,2.30,z-.07,.93,2.32,.035,'#83a5a2');M.ellipsoid(x,4.62,z-.071,.465,.44,.025,'#c5b675',14,6);for(let i=0;i<3;i++){M.box(x-.30+i*.30,2.35,z-.10,.025,2.25,.025,'#b1a27e');M.box(x,2.55+i*.58,z-.11,.91,.035,.04,'#ddc59c')}M.box(x,2.26,z-.14,1.19,.08,.17,'#a68d67')}
 function bleacher(M,x,z,w=2.4){M.mark('bleachers');shadow(M,x,z,w,1.8);for(let i=0;i<3;i++){M.box(x,0,z+i*.42,w,.35+i*.31,.45,'#889c92');M.box(x,.35+i*.31,z+i*.42,w+.08,.07,.48,'#b6a17f')}}
 function hoop(M,x,z){M.mark('basketball-hoop');M.cylinder(x,0,z,.08,3.5,'#7b8b83',10);M.box(x,3.42,z-.34,1.80,1.04,.10,'#ede3c7');M.box(x,3.57,z-.41,.78,.54,.025,'#79948a');M.box(x,3.62,z-.43,.61,.42,.018,'#eee5cc');M.cylinder(x,3.45,z-.70,.32,.035,'#bb7758',18);M.cylinder(x,3.48,z-.70,.26,.015,'#b4b1a0',18);for(let i=0;i<10;i++){let a=i*TAU/10;M.stroke(P(x+.28*cos(a),3.46,z-.70+.28*sin(a)),P(x+.18*cos(a+.2),3.08,z-.70+.18*sin(a+.2)),'#e3ddc6',.018)}}
 function boothShim(M,x,z,col){M.mark('service-booth');M.box(x,0,z,1.10,2.0,.72,'#d4c5a5');M.box(x,1.0,z-.38,.82,.61,.06,'#86a7a0');M.box(x,2.0,z,1.25,.10,.87,col);sign(M,'INFO',x,1.73,z-.42,.82,.23,col)}
 function telescope3(M,x,z){
  M.mark('telescope');shadow(M,x,z,1.35,1.2);for(let i=0;i<3;i++){let a=i*TAU/3;M.stroke(P(x+.13*cos(a),1.55,z+.13*sin(a)),P(x+.63*cos(a),.08,z+.55*sin(a)),'#697d7c',.095)}
  M.cylinder(x,1.32,z,.14,.45,'#8a9c99',12);
  // Oblique barrel with rings projected from genuine 3-D vertex positions.
  const a=[x-.82,1.70,z+.15],b=[x+.72,2.72,z-.10],r=.22,faces=16;
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=[-dy/len,dx/len,0];
  let A=[],B=[];for(let i=0;i<faces;i++){let q=i*TAU/faces;A.push([a[0]+r*u[0]*cos(q),a[1]+r*u[1]*cos(q),a[2]+r*sin(q)]);B.push([b[0]+r*u[0]*cos(q),b[1]+r*u[1]*cos(q),b[2]+r*sin(q)])}
  for(let i=0;i<faces;i++){let j=(i+1)%faces;M.face([A[i],A[j],B[j],B[i]],'#b1c0bb',null,.78+.22*(.5+.5*cos(i*TAU/faces)))}M.face(B,'#527c88');M.face(A,'#819893');M.ellipsoid(x-.91,1.60,z+.15,.10,.11,.10,'#536a70',10,4);
 }
 function wall(r,q){
  // Perspective shell: wall/floor junction, baseboards, grout and separate sidewall planes.
  const ext=facades.has(r.place),back=ext?14:12.2,wall=q[0],floor=q[3];
  if(ext){const top= ['sari_sari','closed_shop','palengke','house'].includes(r.place)?202:142;rect(-170,top,880,960-top,grad(0,top,0,650,tone(wall,1.06),wall,tone(wall,.91)));}else rect(-170,0,880,960,grad(0,0,0,650,tone(wall,1.06),wall,tone(wall,.91)));
  const bottom=project(P(0,0,back))[1],top=project(P(0,7.45,back))[1];
  poly(pf([P(-9,0,back),P(9,0,back),P(9,0,2.2),P(-9,0,2.2)]),floor);
  rect(-170,bottom,880,960-bottom,floor);
  if(!ext){
   poly([-170,0,710,0,project(P(7,7.45,back))[0],top,project(P(-7,7.45,back))[0],top],tone(wall,.88));
   poly([-170,0,project(P(-4.35,7.45,back))[0],top,project(P(-4.35,0,back))[0],bottom,-170,850],tone(wall,.90));
   poly([710,0,project(P(4.35,7.45,back))[0],top,project(P(4.35,0,back))[0],bottom,710,850],tone(wall,.83));
  }
  if(r.place==='school_gate'){
   // Open campus sky remains visible above the building instead of an opaque indoor roof.
   c.clearRect(-170,0,880,240);rect(-170,240,880,bottom-240,'#c9b899');
   for(let i=0;i<7;i++)line(-170,255+i*25,710,255+i*25,'#ad9c7b55',1.2);
   rect(-170,232,880,16,'#718b76');rect(-170,248,880,9,'#d8c9a6');
  }else if(r.place==='observatory'){
   // Interior dome ribs and open observation slit.
   rect(-170,0,880,top+100,'#748b92');
   path('M-170 228 Q270 -170 710 228 L710 0 L-170 0Z','#617986');
   path('M-170 228 Q270 -170 710 228',null,'#9eada6',7);
   for(let i=0;i<5;i++)path('M'+(-95+i*180)+' 0 Q270 80 '+(-170+i*220)+' 228',null,'#a2b0aa88',3);
   let l=getSkyLook(r.light,r.weather);rect(206,0,128,top+80,l.mid);
   for(let i=0;i<24;i++){let x=210+rand(i+94)*117,y=rand(i+50)*(top+72);if(l.night)oval(x,y,.8+rand(i)*.9,.8,'#f1e9c9')}
   rect(201,0,7,top+80,'#b0bdb4');rect(334,0,7,top+80,'#b0bdb4');
  }else if(ext&&!['sari_sari','closed_shop','palengke','house'].includes(r.place)){
   // Raised eave, varied roofing channels and columns make an actual shop front silhouette.
   rect(-170,137,880,31,tone(q[2],.72));rect(-170,133,880,10,tone(q[2],1.15));
   for(let j=0;j<28;j++)line(-170+j*33,135,-164+j*33,164,'#f4e6c138',1.2);
   rect(-170,168,880,18,tone(q[1],.90));for(let side of [-1,1])rect(side===-1?4:505,186,30,bottom-186,tone(q[1],.82));
  }else if(!ext){
   // Crown molding, beams and subtle decorative wall paneling; no oversized empty ceiling.
   rect(-170,top,880,13,tone(q[1],.78));rect(-170,top+13,880,5,tone(wall,1.07));
   for(let x of [-85,96,270,444,625]){line(x,0,270+(x-270)*.48,top,'#6c625333',4);line(x+9,0,279+(x-270)*.48,top,'#e5d6bc44',1.5)}
   if(!['kitchen','laundry','pharmacy','grocery'].includes(r.place)){rect(-170,top+20,880,42,tone(wall,1.04));line(-170,top+61,710,top+61,tone(q[1],.91),2.1);}
  }
  WORLD_ATMOSPHERE.surface(-170,ext?240:0,880,ext?720:960,.12);
  for(let zz=2.4;zz<back;zz+=.72)line(...project(P(-12,0,zz)),...project(P(12,0,zz)),'#6b675a32',1.15);
  for(let xx=-13;xx<13;xx+=.72)line(...project(P(xx,0,2.3)),...project(P(xx,0,back)),'#746e6030',1.15);
  rect(-170,bottom-10,880,10,tone(q[1],.82));
  if(['kitchen','karinderya','laundry','bakery','pharmacy','grocery'].includes(r.place)){
   for(let y=top+22;y<bottom-12;y+=32)line(-170,y,710,y,'#746f6022',1);
   for(let x=-170;x<710;x+=47)line(x,top+15,x,bottom-12,'#746f601e',1);
  }else for(let i=0;i<28;i++){let x=-170+rand(i+7)*880,y=top+rand(i+35)*(bottom-top);line(x,y,x+8+rand(i)*17,y+1,'#554a3712',1)}
  if(r.place==='gym'){
   for(let i=0;i<18;i++){let zz=2.5+i*.49;line(...project(P(-12,0,zz)),...project(P(12,0,zz)),'#a88a5836',1.1)}
   for(let a of [-1,1])line(...project(P(a*2.8,0,2.3)),...project(P(a*2.8,0,back)),'#f0dfb6',4);
   let ring=[];for(let j=0;j<=40;j++){let a=j*TAU/40;ring.push(project(P(1.35*cos(a),0,7.2+1.35*sin(a))))}for(let j=1;j<ring.length;j++)line(...ring[j-1],...ring[j],'#f3e0b8',2.4);
  }
  for(let i=0;i<235;i++){let x=-170+rand(i*3+11)*880,y=bottom+rand(i*3+12)*(960-bottom);oval(x,y,.6+rand(i+23)*1.4,.45,'#796b5422')}
 }
 function make(r,fg=false){
  let M=new MeshScene(),id=r.place,q=themes[id],wood=q[1],acc=q[2],back=facades.has(id)?14:12.2, z=back-1.4;
  if(fg)return M; // No arbitrary baskets, boxes, balls, or pots in the walkable foreground.
  if(!facades.has(id)){lamp(M,-2.8,10.8,6.35);lamp(M,2.8,10.8,6.35);M.mark('wall-vent');M.box(0,6.5,back-.18,1.12,.38,.10,tone(q[1],.78));for(let i=0;i<5;i++)M.box(0,6.55+i*.065,back-.25,1.00,.025,.04,'#e0d6bf')}
  if(q[4])sign(M,r.signboard||q[4],0,5.28,back-.20,5.3,.70,acc);
  if(id==='classroom'){M.mark('wall-clock');let x=3.37,y=5.61,z=back-.30;M.ellipsoid(x,y,z,.235,.235,.052,'#776b56',24,8);M.ellipsoid(x,y,z-.045,.202,.202,.030,'#f0ead7',24,8);for(let i=0;i<12;i++){let a=i*TAU/12;M.stroke(P(x+.162*sin(a),y+.162*cos(a),z-.079),P(x+.181*sin(a),y+.181*cos(a),z-.079),'#595b51',.015)}M.stroke(P(x,y,z-.084),P(x+.085,y+.11,z-.084),'#595b51',.025);M.stroke(P(x,y,z-.084),P(x-.12,y+.02,z-.084),'#595b51',.019);}
  if(['sari_sari','closed_shop','palengke','house'].includes(id)){
   // Building body, gable and full roof, with an overhang and separate support posts.
   M.mark('facade-wall');M.box(0,0,back+.62,12.2,6.55,1.0,q[0]);M.mark('building-roof');let L=-6.3,R=6.3,E=back-1.55,F=back+1.45,H=6.55,RIDGE=8.3;
   M.face([P(L,H,E),P(R,H,E),P(0,RIDGE,E)],tone(q[1],.92),null,1,null,2);
   M.face([P(L,H,E),P(0,RIDGE,E),P(0,RIDGE,F),P(L,H,F)],acc,null,1,null,15);
   M.face([P(0,RIDGE,E),P(R,H,E),P(R,H,F),P(0,RIDGE,F)],acc,null,1,null,15);
   M.face([P(L,H-.04,E),P(R,H-.04,E),P(R,H-.04,back+.62),P(L,H-.04,back+.62)],tone(q[1],.85),null,1,null,2);M.box(0,H-.09,E,12.7,.14,.22,tone(acc,.79));for(let x of [-5.3,5.3])M.box(x,0,E+.20,.16,H-.06,.18,wood);
  }
  if(id==='karinderya'){
   shelf(M,-2.42,z,2.12,4.25,'bottle',5,wood);shelf(M,2.40,z,2.10,4.25,'bottle',5,wood);notice(M,0,3.24,back-.24,1.70,1.15,'MENU',['ADOBO •  RICE','SABAW •  GULAY','TUBIG']);
   counter(M,0,z-1.0,5.55,acc);for(let i=0;i<5;i++)pot3(M,-1.84+i*.91,1.52,z-1.18,.31);
   jar(M,-2.58,1.52,z-1.21,'#976f4d');jar(M,2.58,1.52,z-1.2,'#b79372');dining(M,-3.15,8.6);dining(M,3.15,8.6);fan(M,3.35,z-.60,2.5)
  }else if(id==='palengke'){
   for(let j=0;j<3;j++){let x=(j-1)*2.55;display(M,x,z-1.1,2.18,j===1?'fish':'vegetable','#ac845b');sign(M,['GULAY','ISDA','PRUTAS'][j],x,3.62,z,2.0,.36,acc);for(let k=0;k<3;k++)basket3(M,x-.6+k*.6,z-2.15)}
   shelf(M,-2.72,z+.3,1.7,2.7,'box',3,wood);shelf(M,2.72,z+.3,1.7,2.7,'box',3,wood);M.mark('weighing-scale');M.box(0,1.02,z-1.7,.42,.24,.38,'#7d9186');M.cylinder(0,1.26,z-1.7,.21,.05,'#b9bcb0',12);notice(M,0,2.5,back-.3,1.45,.75,'SUKLI',['TIMBANG'])
  }else if(id==='sari_sari'){
   shelf(M,-2.0,z,2.5,3.9,'box',5,wood);shelf(M,.75,z,2.62,3.9,'bottle',5,wood);fridge(M,3.0,z,'#d2d7c4',true);counter(M,-.45,z-1.0,5.5,acc);for(let i=0;i<5;i++)jar(M,-2+i*.62,1.52,z-1.1,colors[i]);
   for(let j=0;j<14;j++){M.mark('window-grille');M.box(-3.10+j*.39,1.52,z-1.53,.045,2.40,.055,'#69756a')}M.box(-.55,3.88,z-1.55,5.2,.06,.07,'#68766b');
   for(let j=0;j<8;j++){M.mark('sachet-strip');for(let k=0;k<3;k++)M.box(-2.85+j*.52,3.84-k*.29,z-1.63,.22,.23,.035,colors[(j+k)%6])}
  }else if(id==='closed_shop'){
   M.mark('roll-up-shutter');M.box(0,0,back-.50,6.55,4.45,.19,'#9eaaa1');
   for(let i=0;i<26;i++){let yy=.10+i*.165;M.box(0,yy,back-.68,6.45,.035,.035,'#72877e');M.box(0,yy+.035,back-.70,6.45,.025,.03,'#bdc7b9')}
   M.mark('padlock');M.box(0,.65,back-.76,.15,.18,.07,'#c8a86d');M.ellipsoid(0,.86,back-.76,.075,.09,.035,'#a7a99b',10,4);notice(M,0,2.21,back-.76,1.5,.79,'SARADO',['BUKAS  8 AM']);
   door(M,3.75,back-.65,.90);crate(M,-2.9,z-1.1);crate(M,-2.2,z-1.0);bench(M,3.2,z-1.05,1.0);for(let i=0;i<4;i++){M.mark('shutter-bolt');M.box(-2.7+i*1.8,.15,back-.75,.13,.11,.08,'#8a7964')}
  }else if(id==='grocery'||id==='convenience_store'||id==='pharmacy'||id==='bookstore'||id==='hardware_store'){
   let kind=id==='bookstore'?'book':id==='hardware_store'?'tools':id==='pharmacy'?'medicine':'box';
   shelf(M,-2.7,z,2.28,4.60,kind,6,wood);shelf(M,0,z+.15,2.0,4.60,kind,6,wood);shelf(M,2.6,z,2.25,4.60,id==='grocery'?'bottle':kind,6,wood);
   counter(M,2.55,z-2.2,1.68,acc);register(M,2.55,1.52,z-2.2);notice(M,2.76,3.8,z-2.8,1.25,.6,id==='pharmacy'?'COUNTER':'CASHIER',[]);
   if(['grocery','convenience_store','pharmacy'].includes(id)){fridge(M,-3.45,z-2.12,'#d6e1da',true);for(let i=0;i<3;i++)basket3(M,-2.55+i*.50,z-2.1)}
   else if(id==='bookstore'){table(M,-2.7,z-2.25,1.65);for(let i=0;i<4;i++){M.mark('school-supplies');M.box(-3.2+i*.33,1.24,z-2.2,.24,.10,.34,colors[i])}frame(M,3.28,2.36,z-3.0,.50,.65)}
   else{for(let i=0;i<4;i++){M.mark('paint-can');M.cylinder(-3.2+i*.38,.0,z-2.3,.17,.33,colors[i],10);M.cylinder(-3.2+i*.38,.33,z-2.3,.18,.035,'#bdbeb2',10)}for(let i=0;i<4;i++){M.mark('pipe');M.cylinder(-3.3+i*.17,0,z-2.7,.062,1.25+i*.25,'#9daba7',9)}}
   notice(M,-3.55,3.8,z-2.7,.95,.55,id==='pharmacy'?'RESIBO':'PRESYO',[])
  }else if(id==='bakery'){
   shelf(M,-2.28,z,2.8,4.4,'bread',5,wood);shelf(M,2.50,z,2.0,4.4,'bread',5,wood);display(M,0,z-1.35,4.65,'bread',acc);
   M.mark('oven');M.box(3.0,0,z-2.2,1.32,2.16,.95,'#858e83');M.box(3.0,.68,z-2.71,1.15,1.04,.06,'#39494a');M.box(3.0,.82,z-2.77,.87,.64,.03,'#947b59');M.box(3.0,1.74,z-2.76,.70,.07,.06,'#c5c4b3');for(let i=0;i<4;i++)M.ellipsoid(2.57+i*.28,1.94,z-2.76,.066,.066,.025,'#e7d8b8');
   register(M,-2.26,1.69,z-1.35);jar(M,-2.95,1.69,z-1.35);basket3(M,-3.30,z-2.5);basket3(M,-2.70,z-2.55);notice(M,0,3.45,back-.3,1.65,.85,'PANDESAL',['MAIN TINAPAY']);
  }else if(id==='cafe'||id==='restaurant'){
   pane(M,r,-2.62,2.60,back-.24,2.20,1.64,true);shelf(M,2.42,z,2.05,3.35,'bottle',4,wood);counter(M,.25,z-.5,3.60,acc);
   if(id==='cafe'){M.mark('espresso-machine');M.box(.45,1.52,z-.5,.94,.69,.55,'#9ea9a1');M.box(.45,1.67,z-.81,.75,.32,.04,'#485b59');M.box(.45,1.60,z-.89,.76,.07,.23,'#c0c7b8');cup3(M,.27,1.70,z-.91);cup3(M,.65,1.70,z-.90);jar(M,-.96,1.52,z-.52);notice(M,.15,3.0,back-.24,1.6,1.12,'MENU',['KAPE •  TSAA','TINAPAY','MALAMIG'])}
   else {for(let i=0;i<3;i++)pot3(M,-.85+i*.85,1.52,z-.5);notice(M,0,3.0,back-.24,1.6,1.12,'MENU',['KANIN','ULAM','SABAW'])}
   dining(M,-3.1,8.6,id==='restaurant');dining(M,3.05,8.6,id==='restaurant');plant(M,-3.7,z,.93);frame(M,3.55,3.8,back-.24,.72,.76)
  }else if(id==='house'){
   // Residential frontage: roof edge, window, gate, door, tiled porch.
   M.mark('porch-canopy');M.box(0,4.68,back-.52,7.80,.19,1.77,'#8b9989');M.box(0,4.54,back-1.45,7.9,.16,.16,'#70887b');
   for(let q of [-1,1])M.box(q*3.65,0,back-1.5,.15,4.57,.17,'#a18e70');
   pane(M,r,-2.32,2.0,back-.25,2.18,1.83,true);door(M,.30,back-.40,1.38,'#8f6e58');pane(M,r,2.45,2.0,back-.25,1.84,1.83,false);
   M.mark('gate');for(let j=0;j<8;j++){M.box(-3.6+j*.35,0,z-.6,.09,1.62,.09,'#6a857a');M.box(2.15+j*.35,0,z-.6,.09,1.62,.09,'#6a857a')}for(let y of [.30,1.51])for(let q of [-1,1])M.box(q*2.84,y,z-.57,2.72,.08,.10,'#6a857a');
   plant(M,-2.7,z-1.5,1.0,true);plant(M,2.8,z-1.5,1.1);bench(M,-3.1,z,1.1);frame(M,1.48,3.48,back-.25,.37,.35);M.mark('slippers');for(let j=0;j<2;j++)M.ellipsoid(-.45+j*.28,.06,z-.9,.11,.055,.24,'#698b81',10,4);notice(M,-.80,2.8,back-.45,.72,.47,'PUROK',[])
  }else if(id==='kitchen'){
   pane(M,r,-2.1,3.04,back-.22,2.2,1.68);cabinet(M,-.8,z,4.90,1.34,wood,0,.96);cabinet(M,1.72,z,2.60,1.25,acc,3.30,.56);fridge(M,3.1,z);
   sink(M,-1.85,z,1.45);stove(M,.18,z,1.45);pot3(M,-.06,1.63,z,.23);riceCooker(M,1.55,1.45,z);jar(M,2.35,1.45,z,'#c3ac79');jar(M,-2.65,1.45,z,'#b38165');shelf(M,-3.05,z+.12,.94,2.6,'bottle',3,wood);
   M.mark('utensil-rack');M.box(.15,3.12,z+.03,1.42,.05,.10,'#85938c');for(let i=0;i<4;i++){M.mark('hanging-utensil');M.box(-.44+i*.37,2.58,z-.05,.035,.47,.035,'#a1a8a0');M.ellipsoid(-.44+i*.37,2.49,z-.05,.095,.15,.035,'#a8b3ae',9,4)}
  }else if(id==='bedroom'){
   pane(M,r,-2.3,3.02,back-.26,2.01,1.65,true);bed(M,-2.22,z-.70,2.45);cabinet(M,2.15,z,2.12,3.8,wood);cabinet(M,.03,z-1.25,.77,.80,wood);
   lamp(M,.03,z-1.25,1.53);frame(M,.17,3.42,back-.24,.84,1.05);frame(M,1.27,3.57,back-.25,.48,.66);fan(M,3.3,z-1.80,2.48);basket3(M,2.4,z-2.3);M.mark('folded-blanket');M.box(-2.55,.87,z-1.34,.80,.08,.45,'#c59b85')
  }else if(id==='living_room'){
   pane(M,r,-2.55,3.01,back-.25,2.22,1.60,true);sofa(M,-1.98,z-.6,2.85,acc);cabinet(M,2.38,z-.45,1.95,.92,wood);tv(M,2.38,z-.45,1.05);
   frame(M,.15,3.40,back-.24,1.03,.82);frame(M,1.44,3.72,back-.23,.61,.62);frame(M,2.28,3.72,back-.23,.51,.62);fan(M,3.45,z-2.0,2.45);table(M,-2.64,z-2.27,1.12,.61);cup3(M,-2.63,1.24,z-2.27);plant(M,-3.55,z-1.8,.82,true);basket3(M,1.30,z-2.3)
  }else if(id==='laundry'){
   pane(M,r,1.88,3.05,back-.25,2.35,1.53);wash(M,-2.56,z);cabinet(M,1.46,z,2.55,1.34,acc);sink(M,1.72,z,1.45);shelf(M,-.73,z,1.22,2.74,'bottle',4,wood);
   clothesline(M,-.4,z-.8,5.3);for(let i=0;i<3;i++)basket3(M,-2.6+i*.67,z-2.12);M.mark('wash-basin');M.cylinder(2.65,.02,z-2.4,.43,.28,'#7da7a3',16);M.cylinder(2.65,.28,z-2.4,.44,.035,'#a6c7be',16);M.cylinder(2.65,.315,z-2.4,.35,.025,'#668d8d',14);jar(M,1.0,1.45,z);jar(M,.53,1.45,z);
  }
  // School, work and public/community environments, each a purpose-specific set.
  if(id==='classroom'){
   // Grade school room. Leave the centre aisle open for the cast.
   const box=(...args)=>M.box(...args), ink='#443a35', oak='#99542f',paper='#ffefcd';
   M.mark('timber-wainscot');
   box(0,0,12.32,20,8,.16,'#f7d6a1');
   box(0,0,12.15,20,2.17,.12,'#63958a');
   for(let x=-7;x<=7;x+=.26)box(x,.1,12.07,.018,2,.03,'#487468');
   for(const y of [0,2.13,6.62])box(0,y,12,18,.12,.17,oak);
   for(let x of [-4.9,-2.38,2.38,4.9])box(x,0,12,.12,6.7,.15,oak);
   for(let d of [5,7.7,10.5])box(0,6.65,d,17,.2,.26,'#915833');
   // Framed teaching wall, chalk ledge and Philippine flag.
   board3(M,0,2.52,11.86,4.38,2.28,r.signboard||'Magandang umaga!','#235644',['ARALIN  •  ANG PAMILYA','Nanay    Tatay    Ate    Kuya']);
   box(-1.31,2.56,11.61,.3,.075,.11,'#aa6732');
   for(let i=0;i<3;i++)box(-.95+i*.19,2.54,11.6,.14,.036,.07,[paper,'#ffe393','#f6aca4'][i]);
   M.mark('class-flag');
   box(0,5.15,11.84,1.56,.78,.05,paper);
   for(let j=0;j<2;j++)box(0,5.19+j*.35,11.79,1.47,.35,.04,j?'#184287':'#da4130');
   M.face([P(-.74,5.18,11.75),P(-.74,5.9,11.75),P(-.13,5.54,11.75)],paper,null,1,null,2);
   M.ellipsoid(-.53,5.54,11.73,.081,.081,.018,'#ffaf27',12,6);
   pane(M,r,-3.62,2.42,11.8,2.02,2.52,true);
   M.mark('art-gallery');box(3.64,2.64,11.85,2.21,2.25,.09,oak);
   box(3.64,2.71,11.77,2.08,2.11,.10,'#36735b');
   M.text('MGA LIKHANG SINING',3.64,4.49,11.69,.158,paper,1.87);
   const colors=['#d85630','#2c8790','#ecab34','#bb5964','#67914a'];
   for(let i=0;i<12;i++){
    const x=2.94+(i%4)*.47,y=2.84+Math.floor(i/4)*.54;
    box(x,y,11.67,.4,.46,.02,paper);box(x,y+.05,11.645,.32,.065,.01,'#9bb267');
    box(x,y+.1,11.64,.029,.18,.02,oak);M.ellipsoid(x,y+.27,11.62,.11,.12,.015,colors[i%5],8,4);
   }
   M.mark('locker-bank');
   for(let i=0;i<3;i++){
    const x=-4.13+i*.53;
    box(x,0,11.1,.52,2.18,.64,'#415f54');box(x,.08,10.76,.485,2.04,.06,'#82a28a');
    for(let j=0;j<5;j++)box(x,1.69+j*.064,10.72,.35,.022,.025,'#3b5e54');
    box(x+.13,.94,10.69,.05,.26,.055,ink);box(x,1.47,10.7,.19,.09,.035,paper)
   }
   shelf(M,3.82,11.16,1.73,2.26,'book',4,oak);
   fan(M,3.47,z-1.5,2.75);
   table(M,0,10.23,2.56,.96,oak);box(0,.27,9.82,2.24,.79,.08,'#b77741');
   bookPile(M,-.8,1.21,10.15);bookPile(M,.78,1.21,10.27,'#be5033');
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const d=9.1-1.45*i,x=side*(2.31-.12*i);
    desk(M,x,d,1.37,i%2?'#bc7437':'#ce8846');
    chair(M,x,d-.57,'#94552e');
    box(x-.23,1.225,d-.11,.47,.013,.31,paper);
    box(x-.2,1.248,d-.2,.37,.023,.024,colors[i]);
    if(i%2===0)bookPile(M,x+.36,1.22,d,colors[i+1]);
    else{
     M.mark('school-bag');const c=side<0?'#993e39':'#205a79';
     box(x,.72,d-.57,.51,.63,.27,c);box(x,.79,d-.73,.42,.26,.075,tone(c,1.3));
     box(x,1.03,d-.78,.37,.02,.04,'#efb54f');box(x,1.35,d-.57,.19,.06,.07,ink)
    }
   }
   M.mark('fiesta-bunting');
   for(const d of [6.5,9.75]){
    const h=x=>6.18+.061*x*x;
    for(let i=-12;i<12;i++){
     const x=i*.46,xx=x+.46;
     M.stroke(P(x,h(x),d),P(xx,h(xx),d),'#604233',.014);
     M.face([P(x+.025,h(x),d),P(xx-.025,h(xx),d),P(x+.24,h(x+.23)-.51,d-.04)],colors[(i+13)%5],null,1,null,2)
    }
   }
  }else if(id==='library'){
   shelf(M,-2.68,z,2.46,4.42,'book',6,wood);shelf(M,.16,z+.18,2.28,4.42,'book',6,wood);shelf(M,2.71,z,2.16,4.42,'book',6,wood);
   notice(M,-2.74,4.61,back-.24,1.46,.47,'TAHIMIK',[]);counter(M,3.25,z-1.60,1.46,acc,0,1.25,.73);bookPile(M,3.25,1.37,z-1.65);register(M,3.40,1.37,z-1.45);
   for(let q of [-1,1]){table(M,q*2.98,8.77,1.72,.91,wood);chair(M,q*2.7,9.55);bookPile(M,q*3.08,1.20,8.80);bookPile(M,q*2.53,1.20,8.89,'#a18881')}fan(M,-3.56,z-.45,2.58)
  }else if(id==='office'){
   pane(M,r,-2.64,2.85,back-.24,2.0,1.68,true);cabinet(M,2.78,z,1.45,3.62,wood);shelf(M,1.18,z,1.46,3.6,'book',4,wood);frame(M,-.2,3.36,back-.25,.86,1.06);notice(M,2.96,4.55,back-.26,1.4,.65,'MEETING',['MON • 9 AM']);
   for(let q of [-1,1]){desk(M,q*2.75,8.9,1.65,wood);desktop(M,q*2.75,1.22,8.9);chair(M,q*2.75,9.62,'#728d83');bookPile(M,q*2.75+.50,1.24,8.90)}
   table(M,0,z-.44,1.65,.82,wood);bookPile(M,0,1.23,z-.44);fan(M,3.35,z-1.40,2.55)
  }else if(id==='school_hall'||id==='community_center'){
   const school=id==='school_hall';M.mark('stage');M.box(0,0,z+.05,6.8,.48,1.70,'#9b7d5b');M.box(0,.48,z+.05,6.9,.08,1.76,'#ceb28c');M.box(0,0,z-1.04,2.12,.22,.41,'#b9a27e');M.box(0,.22,z-.84,1.92,.22,.37,'#b9a27e');
   // Curtain folds / stage drapes and podium.
   for(let q of [-1,1])for(let i=0;i<8;i++){M.mark('curtain-fold');M.box(q*(2.19+i*.22),.58,back-.44,.24,4.18,.15,i%2?acc:tone(acc,.77))}
   notice(M,0,3.27,back-.30,3.30,1.11,school?'GRADUATION':'BARANGAY MEETING',[school?'CONGRATULATIONS':'MALIGAYANG PAGDALO']);podium(M,-1.9,z-.1,wood);
   for(let q of [-1,1])for(let j=0;j<3;j++){if(school)chair(M,q*(2.17+j*.55),8.72+j*.12,wood);else chair(M,q*(2.17+j*.55),8.72+j*.12,'#92a79b')}
   for(let q of [-1,1]){M.mark('speaker-cabinet');M.box(q*3.14,.55,z-.39,.47,.86,.42,'#4e605d');for(let i=0;i<2;i++)M.ellipsoid(q*3.14,.80+i*.38,z-.63,.15,.15,.023,'#87958d',12,4)}
   if(!school){table(M,0,z-.54,1.56,.71,wood);bookPile(M,0,1.22,z-.54)}
  }else if(id==='school_gate'){
   M.mark('campus-building');M.box(0,0,back+.84,8.10,4.12,1.4,'#c6b493');for(let j=0;j<2;j++)for(let i=0;i<6;i++){M.mark('campus-window');window3(M,-3.35+i*1.32,.85+j*1.64,back+.10,.96,.92,false,false)}
   M.box(0,0,back-.1,1.80,2.38,.18,'#708f88');M.box(0,2.40,back-.10,2.10,.20,.58,'#9fa48a');
   // Open pedestrian gate with pickets on both sides.
   for(let q of [-1,1]){M.mark('gate-post');M.box(q*1.53,0,z-.25,.27,2.76,.29,'#b49f75');M.box(q*1.53,2.76,z-.25,.41,.13,.42,'#d5bd8c');for(let i=0;i<10;i++){M.mark('gate-picket');M.box(q*(1.76+i*.25),0,z-.23,.055,2.21,.07,acc);M.face([P(q*(1.76+i*.25)-.07,2.2,z-.27),P(q*(1.76+i*.25)+.07,2.2,z-.27),P(q*(1.76+i*.25),2.40,z-.27)],'#b8ad7d')}M.box(q*2.92,.45,z-.23,2.65,.085,.07,acc);M.box(q*2.92,1.95,z-.23,2.65,.085,.07,acc)}
   M.mark('guard-house');M.box(-3.23,0,z-1.35,1.22,2.14,.86,'#d5c4a3');window3(M,-3.23,1.06,z-1.83,.81,.63,false,true);M.box(-3.23,2.14,z-1.35,1.42,.16,1.10,acc);sign(M,'GUARD',-3.23,1.85,z-1.87,.94,.22,acc);
   counter(M,3.16,z-1.63,1.17,'#a77c56',0,.94,.64);M.box(3.16,2.16,z-1.63,1.48,.095,.85,'#a77b62');for(let q of [-1,1])M.box(3.16+q*.57,1.0,z-1.65,.055,1.16,.055,'#8c7a59');jar(M,3.05,1.06,z-1.65,'#b9ac69');jar(M,3.43,1.06,z-1.65,'#b58162');
   flag3(M,.92,z-.6);bench(M,-3.57,z-.8,1.1)
  }else if(id==='municipal_hall'){
   M.mark('municipal-facade');M.box(0,0,back+.30,7.54,4.6,.70,'#e2d7b8');for(let q of [-1,1]){for(let i=0;i<2;i++){window3(M,q*(1.70+i*1.22),1.7,back-.12,.85,1.15,false,true);M.mark('column');M.box(q*(1.0+i*2.1),0,back-.40,.24,4.45,.29,'#b3aa89');M.box(q*(1.0+i*2.1),4.45,back-.40,.37,.16,.40,'#d5c6a4')}}
   door(M,0,back-.46,1.50,'#788f83');M.mark('portico');M.box(0,4.42,back-.53,7.10,.22,.76,'#a0a696');
   for(let j=0;j<3;j++){M.mark('steps');M.box(0,j*.13,back-1.36+j*.18,4.8-j*.52,.13,.68,'#c7baa0')}
   flag3(M,-2.9,z-1.25);notice(M,2.79,1.76,z-.45,1.21,.82,'SERBISYO',['LUNES • BIYERNES']);boothShim(M,3.15,z-1.53,acc);bench(M,-3.35,z-2.0,1.18);bench(M,2.8,z-2.48,1.16);
  }else if(id==='church'){
   for(let q of [-1,1]){archWindow(M,q*2.6,back-.26);M.mark('pillar');M.box(q*3.7,0,back-.48,.36,4.9,.36,'#c5b28c');M.box(q*3.7,4.9,back-.48,.55,.17,.55,'#d7c6a3')}
   M.mark('altar');M.box(0,0,z+.12,3.4,.39,1.03,'#b79f78');M.box(0,.39,z+.12,2.32,1.12,.72,'#d6c8a9');M.box(0,1.5,z+.12,2.58,.12,.83,'#eee2c5');M.box(0,1.62,z+.12,1.00,.08,.85,'#c69d82');
   M.mark('cross');M.box(0,2.95,back-.31,.16,1.81,.08,'#8c6e50');M.box(0,4.12,back-.33,1.03,.16,.08,'#8c6e50');
   for(let q of [-1,1]){M.mark('altar-candle');M.cylinder(q*.93,1.62,z+.12,.055,.34,'#e5dec1',10);M.ellipsoid(q*.93,2.01,z+.12,.035,.055,.022,'#d7a45f',9,4);for(let j=0;j<3;j++)pew(M,q*2.8,8.10+j*.93,1.67);}
   podium(M,-1.73,z-.4,wood)
  }else if(id==='computer_lab'){
   board3(M,0,2.87,back-.25,3.8,1.61,'ICT LAB','#627f82',['COMPUTER BASICS','SAVE YOUR WORK']);pane(M,r,-3.12,2.88,back-.24,1.43,1.34);cabinet(M,3.10,z,.91,2.95,wood);
   for(let q of [-1,1])for(let j=0;j<3;j++){let x=q*(2.31+j*.61),zz=8.75+j*.77;desk(M,x,zz,1.13,wood);desktop(M,x,1.22,zz);chair(M,x,zz+.62,'#79948c')}
   fan(M,-3.35,z-1.4,2.70);notice(M,2.89,4.58,back-.25,1.22,.57,'LAB RULES',['LOG OUT'])
  }else if(id==='science_lab'){
   board3(M,0,2.75,back-.25,3.60,1.65,'SCIENCE LAB','#5d8380',['OBSERVE • RECORD','LAB SAFETY']);shelf(M,-2.92,z,1.52,3.72,'bottle',5,wood);cabinet(M,2.92,z,1.45,2.68,wood);sink(M,2.92,z,2.77);
   for(let q of [-1,1]){table(M,q*2.89,8.81,1.92,.88,wood);microscope(M,q*2.89,1.22,8.81);flask(M,q*2.89+.47,1.22,8.86,q===1?'#b3ac72':'#80b7aa');flask(M,q*2.89-.46,1.22,8.63,'#c7a179');chair(M,q*2.89,9.42,'#78958a');bookPile(M,q*2.89,1.22,8.45)}
   notice(M,3.08,3.5,back-.26,1.05,.72,'LAB NOTES',['OBSERVE']);
  }else if(id==='workshop'){
   M.mark('pegboard');M.box(0,2.43,back-.28,3.79,1.92,.12,'#b5a07e');for(let xi=0;xi<14;xi++)for(let yi=0;yi<7;yi++)M.ellipsoid(-1.64+xi*.25,2.59+yi*.24,back-.368,.012,.012,.008,'#867b65',6,3);
   for(let i=0;i<6;i++){let x=-1.52+i*.59;M.mark('hanging-tool');M.box(x,2.77+(i%2)*.16,back-.42,.07,.53,.08,'#946f51');M.box(x,3.35+(i%2)*.16,back-.42,.24,.09,.06,'#758682')}
   shelf(M,-2.75,z,1.40,3.7,'tools',4,wood);cabinet(M,2.72,z,1.47,2.85,wood);table(M,0,z-.64,3.43,.92,wood);M.mark('hand-saw');M.face([P(-1.05,1.26,z-.52),P(-.37,1.27,z-.54),P(-.37,1.46,z-.54),P(-.92,1.38,z-.52)],'#9aa9a2');M.box(-1.17,1.23,z-.53,.25,.17,.20,'#936d4e');for(let i=0;i<8;i++)M.face([P(-.92+i*.07,1.27,z-.54),P(-.87+i*.07,1.27,z-.54),P(-.89+i*.07,1.22,z-.54)],'#879b92');
   for(let i=0;i<3;i++)crate(M,-2.94+i*.61,z-2.1,wood);for(let i=0;i<3;i++){M.mark('paint-can');M.cylinder(2.40+i*.35,0,z-2.23,.14,.34,colors[i],10)}
   desk(M,3.15,8.6,1.24,wood);fan(M,3.45,z-1.2,2.55)
  }else if(id==='observatory'){
   telescope3(M,0,z-1.4);telescope3(M,-2.7,z-.42);board3(M,2.55,2.88,back-.25,1.73,1.52,'STAR MAP','#496777',['N E S W','OBSERVATION']);
   // Curved dome arch and rails above observation platform.
   M.mark('dome-rim');for(let i=0;i<18;i++){let a=Math.PI*i/18,b=Math.PI*(i+1)/18;M.stroke(P(4.2*cos(a),3.1+3.1*sin(a),back-.40),P(4.2*cos(b),3.1+3.1*sin(b),back-.40),'#aebeb6',.065)}
   M.mark('observation-platform');M.cylinder(0,0,z-1.45,1.28,.24,'#8eaaa7',18);desk(M,2.80,8.75,1.52,wood);desktop(M,2.80,1.22,8.75);chair(M,2.80,9.45,'#798d87');bookPile(M,2.47,1.22,8.56);cabinet(M,-3.45,z,.89,2.5,wood);notice(M,-3.10,3.81,back-.26,1.18,.66,'TONIGHT',['SKY WATCH']);bench(M,-3.20,8.6,1.10)
  }else if(id==='gym'){
   hoop(M,0,z+.25);for(let q of [-1,1]){bleacher(M,q*3.06,z-1.2,1.78);bleacher(M,q*3.29,z+.25,1.8);pane(M,r,q*2.68,4.24,back-.23,1.53,.84);bench(M,q*3.1,8.05,1.2)}
   M.mark('scoreboard');M.box(0,5.20,back-.31,2.55,.62,.10,'#4c6060');M.text('HOME   00  :  00   AWAY',0,5.41,back-.39,.16,'#e8d6a3',2.42);notice(M,3.18,2.62,back-.26,1.28,.72,'COURT RULES',['PLAY FAIR']);
   for(let i=0;i<3;i++){M.mark('ball-rack');M.ellipsoid(-3.25+i*.30,.21,z-2.05,.15,.15,.15,'#c58b51',12,5)}M.mark('ball-bin');M.box(-2.97,0,z-1.94,1.14,.17,.42,'#7b8e83');M.mark('water-station');M.box(3.20,0,z-2.0,.53,1.0,.50,'#c4d1b9');M.cylinder(3.20,1.0,z-2.0,.20,.41,'#8aadb0',12)
  }
  if(['bedroom','living_room'].includes(id)){M.mark('rug');let zz=8.2;M.face([P(-1.4,.014,zz-1.0),P(1.4,.014,zz-1.0),P(1.4,.014,zz+.4),P(-1.4,.014,zz+.4)],id==='bedroom'?'#c1a8aa':'#b79875');for(let i=0;i<3;i++){let a=zz- .90+i*.48;M.stroke(P(-1.25,.022,a),P(1.25,.022,a),'#e1c9a8',.035)}}
  if(id==='bedroom'){M.mark('mosquito-net');for(let side of [-1,1])M.box(-2.22+side*1.25,0,z, .045,4.15,.045,'#b8a58e');M.box(-2.22,4.09,z,2.52,.065,.07,'#b5a68f');for(let side of [-1,1]){let xx=-2.22+side*1.22;M.face([P(xx,4.04,z-.02),P(xx-side*.44,4.04,z-.02),P(xx-side*.16,2.08,z-.025),P(xx,1.40,z-.03)],'#dfd9cb')}}
  if(id==='living_room'){M.mark('family-photo');M.box(.15,3.45,back-.43,.93,.73,.04,'#e6d9bf');for(let i=0;i<3;i++){let x=-.10+i*.24;M.ellipsoid(x,3.68,back-.48,.10,.11,.013,['#a77e67','#c09978','#b58c72'][i],9,4);M.ellipsoid(x,3.55,back-.48,.12,.11,.013,['#728b83','#a97d75','#a3a17b'][i],9,4)}}
  if(id==='convenience_store'){M.mark('checkout-display');M.box(.0,4.8,back-.42,2.5,.35,.08,'#dcddd0');M.text('OPEN  •  SNACKS  •  DRINKS',0,4.86,back-.48,.15,'#456d62',2.38)}
  if(id==='hardware_store'){M.mark('pegboard');M.box(0,4.8,back-.42,2.5,.36,.11,'#ad9a7d');for(let i=0;i<9;i++)M.stroke(P(-1.02+i*.25,4.85,back-.49),P(-1.02+i*.25,5.08,back-.49),'#687a77',.035)}
  return M
 }
 function shellGeometry(r){
  let M=new MeshScene(),id=r.place,ext=facades.has(id),q=themes[id],z=ext?14:12.2;
  M.mark('tile-floor');
  const material=id==='gym'?1:ext?9:13;
  M.face([P(-20,0,2.05),P(20,0,2.05),P(20,0,z+.045),P(-20,0,z+.045)],q[3],null,1,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],material);
  if(id==='classroom'){
   M.mark('timber-parquet');
   for(let i=-14;i<14;i++)for(let j=-1;j<5;j++){
    const x=i*.49,a=Math.max(2.05,2.05+j*2.63+(i%3+3)%3*.84),b=Math.min(z,2.05+(j+1)*2.63+(i%3+3)%3*.84-.012);
    if(b>a)M.face([P(x,.024,a),P(x+.476,.024,a),P(x+.476,.024,b),P(x,.024,b)],tone('#b47340',.87+.23*rand(80+i*9+j)),null,1,Array(4).fill([0,1,0]),1)
   }
  }
  if(id==='gym'){for(let x of [-2.8,2.8])M.face([P(x-.025,.009,2.3),P(x+.025,.009,2.3),P(x+.025,.009,z),P(x-.025,.009,z)],'#f1e2bb',null,1,null,12);for(let i=0;i<48;i++){let a=i*TAU/48,b=(i+1)*TAU/48;M.face([P(1.32*cos(a),.009,7.2+1.32*sin(a)),P(1.38*cos(a),.009,7.2+1.38*sin(a)),P(1.38*cos(b),.009,7.2+1.38*sin(b)),P(1.32*cos(b),.009,7.2+1.32*sin(b))],'#f1e2bb',null,1,null,12)}}
  return M.faces
 }
  function paint(r,look,fg=false){
  if(!fg)wall(r,themes[r.place]);let M=make(r,fg);M.paintShadows(look);if(!REAL_WORLD.render(fg?M.faces:[...shellGeometry(r),...M.faces],look,!facades.has(r.place)))M.paint();
  if(fg&&look.opacity){c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=look.opacity;rect(-170,0,880,960,look.tint);c.restore()}
 }
 function motion(r,t){
  if(['object','phone_screen','feet'].includes(r.camera))return;
  const id=r.place, z=(facades.has(id)?14:12.2)-1.4;
  function spinning(x,zz,y){let [px,py]=project(P(x,y,zz-.105)),rad=640*.226/zz;c.save();c.translate(px,py);for(let j=0;j<3;j++){c.rotate(TAU/3);c.save();c.rotate(t*7.0);oval(rad*.39,0,rad*.46,rad*.18,'#688781');c.restore()}oval(0,0,rad*.17,rad*.17,'#e6e3d3');c.restore();oval(px,py,rad*1.05,rad*1.05,null,'#667c74',1.1)}
  if(id==='classroom')spinning(3.47,z-1.5,2.75);
  if(id==='library')spinning(-3.56,z-.45,2.58);
  if(id==='office')spinning(3.35,z-1.4,2.55);
  if(id==='computer_lab')spinning(-3.35,z-1.4,2.70);
  if(id==='workshop')spinning(3.45,z-1.2,2.55);
  if(id==='school_gate')flagCloth(.92,z-.60,0,t);
  if(id==='municipal_hall')flagCloth(-2.9,z-1.25,0,t);
  if(id==='church'){for(let q of [-1,1]){let a=project(P(q*.93,2.01,z+.10));oval(a[0],a[1],1.8+sin(t*8+q)*.4,3.5,'#e9b96e')}}
  if(id==='karinderya')spinning(3.35,z-.60,2.5);
  if(id==='bedroom')spinning(3.3,z-1.8,2.48);
  if(id==='living_room')spinning(3.45,z-2,2.45);
  if(['karinderya','kitchen','cafe','restaurant','bakery'].includes(id)&&r.layout?.some(a=>['cook','eat','drink'].includes(a.action))){
   let [x,y]=project(P(id==='kitchen'?-.06:id==='cafe'?.27:0,2.0,z-(id==='karinderya'?1.18:.50)));
   for(let j=0;j<3;j++){let v=(t*.36+j/3)%1;c.save();c.globalAlpha=(1-v)*.40;path('M'+(x+j*10-9)+' '+(y-56*v)+'q-9 -11 1 -24t0 -17',null,'#f9eee0',2.8);c.restore()}
  }
  if(id==='laundry'||id==='bedroom'||id==='house'){let [x,y]=project(P(id==='laundry'?-1.82:-2.9,id==='laundry'?4.45:3.75,z-.84));c.save();c.globalAlpha=.14;let w=8+sin(t*1.2)*2;path('M'+x+' '+y+'q'+w+' 18 -2 39',null,'#fbf3da',3);c.restore()}
 }
 const studyPlaces=new Set(['classroom','library','office','computer_lab','science_lab','workshop']);
 function storyTable(r){let study=studyPlaces.has(r.place)&&r.layout?.some(a=>['sit','read','write','type','think'].includes(a.action))&&r.props?.some(o=>['book','notebook','pencil','laptop','calculator','clipboard'].includes(o.type||o));if(!r.props?.length||(!tabletopIds(r.props)&&!study))return false;let M=new MeshScene(),z=6.5,w=3.85,d=.75,y=.96;
  M.shadow(0,z,w*.53,d*.67);for(let a of [-1,1])for(let b of [-1,1])M.box(a*(w*.43),0,z+b*.29,.12,y,.13,'#79573e');
  M.box(0,y-.13,z,w-.10,.19,d-.06,'#956b48');M.box(0,y+.06,z,w,.10,d,'#c39a6b');
  for(let j=0;j<3;j++)M.stroke(P(-w*.47,y+.163,z-d*.34+j*d*.31),P(w*.47,y+.163,z-d*.34+j*d*.31),'#98714c',.012);
  M.paintShadows(getSkyLook(r.light,r.weather));M.paint();return true
 }
 return {ids,facades,studyPlaces,has:id=>ids.includes(id),paint,motion,storyTable,geometry:(r,fg=false)=>fg?make(r,true).faces:[...shellGeometry(r),...make(r).faces],inspect:r=>{const m=make(r),f=make(r,true);return {objectGroups:m.props.length+f.props.length,objects:[...m.props,...f.props],faces:m.faces.length+f.faces.length}}}
})();
