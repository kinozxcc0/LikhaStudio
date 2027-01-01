// Phase 6: 19 purpose-built health and nature environments, offline-baked at two resolutions.
// All layouts use the legacy actor projection. Background detail stays behind the cast.
const NATURE_WORLD=(()=>{
 const {MeshScene,project,rand,tone,blade,branch,plant,bench,crate,sign,house,roof,fence,vehicle,window3,bin,board,pole,lawn}=STREET_WORLD.mesh;
 const ids=['clinic','hospital','hospital_ward','hospital_corridor','beach','farm','park','forest','mountain','riverside','fishing_dock','rice_field','garden','countryside','waterfall','lake','coast','playground','campground','cemetery','airport','underwater'];
 const interiors=new Set(['clinic','hospital_ward','hospital_corridor','airport','underwater']);
 const waters=new Set(['beach','riverside','fishing_dock','lake','coast','waterfall']);
 const P=(x,y,z)=>[x,y,z],pf=a=>a.map(project).flat();
 // Irregular multi-lobed crowns with small leaf clusters, branching trunks and exposed roots.
 // No spherical tree blobs; deterministic mesh, rendered offline and never rebuilt per animation frame.
 function tree(M,x,z,h=4.5,kind='broadleaf'){
  M.mark(kind+'-tree');M.shadow(x,z,h*.25,h*.16);let seed=Math.floor((x+50)*111+z*23),lean=(rand(seed)-.5)*h*.15,
  base=P(x,0,z),fork=P(x+lean,h*.48,z+.12),top=P(x+lean*.8,h*.83,z+.19);
  M.tag='trunk';branch(M,base,fork,h*.048,h*.026,'#765b40',12);branch(M,fork,top,h*.026,h*.009,'#806348',10);
  for(let k=0;k<6;k++){let a=k*TAU/6+.2;branch(M,P(x+h*.14*cos(a),.015,z+h*.12*sin(a)),P(x,.29,z),.025,h*.029,'#796047',7)}
  function crown(cx,cy,cz,rx,ry,rz,seed2){
   // One pigment per crown. Dappled variation is continuous in world space.
   const detailed=typeof OFFLINE_GROVE!=='undefined'&&OFFLINE_GROVE;
   const n=detailed?15:8,rows=detailed?10:5,rings=[];
   const pigment=['#41763f','#527e38','#5a853a','#38714a','#709340'][Math.floor(rand(seed2+32)*5)];
   for(let j=0;j<=rows;j++){let b=PI*j/rows,row=[];
    for(let i=0;i<n;i++){let a=i*TAU/n,k=1+.105*sin(a*3+seed2)*sin(4*b)+.07*cos(a*5-b*3)*sin(b);
     row.push(P(cx+rx*sin(b)*cos(a)*k,cy+ry*cos(b)*(.96+.08*sin(a*3)*sin(b)),cz+rz*sin(b)*sin(a)*k))}
    rings.push(row)}
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let k=(i+1)%n,Q=[rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]];
    if(j===0)Q.shift();if(j===rows-1)Q.pop();
    M.face(Q,pigment,null,1,Q.map(v=>[(v[0]-cx)/(rx*rx),(v[1]-cy)/(ry*ry),(v[2]-cz)/(rz*rz)]),3)}
   // Small irregular leaf sprays break up the outline and cast shadows.
   for(let k=0;k<(detailed?(cz<21?135:65):14);k++){
    const seed=seed2*41+17*k,a=rand(seed)*TAU,u=.33+rand(seed+1)*.82;
    const xx=cx+rx*cos(a)*u,yy=cy+ry*sin(a)*u,zz=cz-rz*Math.sqrt(Math.max(0,1-u*u))*.98;
    for(let leaf=0;leaf<3;leaf++){
     const angle=a+leaf*2.25+rand(seed+4),w=(.014+.015*rand(seed+leaf+5))*h;
     const dx=w*cos(angle),dy=w*sin(angle)*.78,off=w*(rand(seed+leaf+8)-.5);
     const A=P(xx,yy,zz),B=P(xx+dx*.55-dy*.31,yy+dy*.52+dx*.28,zz+off*.33),C=P(xx+dx,yy+dy,zz+off),D=P(xx+dx*.45+dy*.28,yy+dy*.5-dx*.24,zz+off*.66);
     const normal=[.42*cos(a),.24+.64*sin(a)+rand(seed+leaf+12)*.3,-.65];
     M.face([A,B,C,D],tone(pigment,.81+.54*rand(seed+leaf+9)),null,1,[normal,normal,normal,normal],3);
    }
   }
  }
  for(let i=0;i<7;i++){let a=i*2.399+rand(seed+i)*.23,rr=h*(.13+.10*rand(seed+67+i)),yy=h*(.69+.25*rand(seed+90+i)),tip=P(x+lean+rr*cos(a),yy,z+.2+rr*sin(a));M.tag='trunk';branch(M,fork,tip,h*.018,h*.007,'#806348',8);M.tag='foliage';crown(tip[0],tip[1],tip[2],h*(.13+.045*rand(seed+i*2)),h*(.10+.055*rand(seed+i*3)),h*.15,seed+i*73)}
  M.tag='foliage';crown(top[0],h*.92,top[2],h*.19,h*.135,h*.16,seed+701);
 }
 function slab(M,x,z,w,d,color='#b7b9a7',y=.012,mat=13){M.face([P(x-w/2,y,z-d/2),P(x+w/2,y,z-d/2),P(x+w/2,y,z+d/2),P(x-w/2,y,z+d/2)],color,null,1,null,mat)}
 function plaque(M,text,x,y,z,w=1.1){M.mark('wall-notice');M.box(x,y,z,w,.48,.06,'#739b94');M.text(text,x,y+.25,z-.037,.16,'#f5f1db',w*.92)}
 function shelf(M,x,z,y,w){M.mark('shelf');M.box(x,y,z,w,.075,.35,'#92aaa3');for(let j=0;j<6;j++){let xx=x-w*.40+j*w*.16;M.box(xx,y+.075,z,.10,.13+rand(j)*.14,.15,['#c9d7cb','#a9c7bc','#d8cab0'][j%3]);M.box(xx,y+.14,z-.082,.07,.035,.01,'#f3eee0')}}
 function sink(M,x,z){M.mark('handwash-station');M.box(x,0,z,.64,.86,.50,'#96ada7');M.box(x,.86,z,.80,.09,.59,'#e8ebdf');M.box(x,.95,z,.49,.015,.31,'#859e99');M.cylinder(x,.95,z+.17,.022,.23,'#b0beba',10);M.stroke(P(x,1.18,z+.17),P(x,1.18,z+.025),'#b0beba',.038);M.box(x+.32,.96,z,.10,.15,.09,'#629d99');M.shadow(x,z,.4,.3)}
 function monitor(M,x,z,y){M.mark('patient-monitor');M.box(x,y,z,.48,.32,.14,'#5b6f72');M.box(x,y+.045,z-.081,.40,.23,.035,'#233b3a');for(let j=0;j<7;j++)M.stroke(P(x-.17+j*.049,y+.16+(j===3?.08:0),z-.103),P(x-.12+j*.049,y+.16+(j===2?.08:0),z-.103),'#9ada97',.013);M.box(x,y-.10,z,.08,.10,.08,'#82958f')}
 function healthDetail(M,id,r){
  if(id==='hospital'){
   M.mark('accessible-dropoff');slab(M,0,6.6,3.1,2.2,'#b0bfbc',.018,13);
   for(let q of [-1,1]){M.mark('curb');M.box(q*2.3,.012,11.1,2.8,.12,.20,'#d9cead');M.mark('bollard');for(let j=0;j<3;j++){let x=q*(1.85+j*.61);M.cylinder(x,0,12.15,.078,.78,'#78919a',12);M.cylinder(x,.57,12.15,.082,.13,'#d5b361',12)}}
   plaque(M,'EMERGENCY',-2.7,2.75,14.46,2.1);plaque(M,'OUTPATIENT',2.7,2.75,14.46,2.1);
   M.mark('covered-entry');M.box(0,2.98,13.63,4.90,.15,2.0,'#aac0b8');for(let x of [-1.55,0,1.55])M.box(x,2.90,12.72,.71,.045,.15,'#e3e3cf');
   return;
  }
  // Enclosed ceiling and side returns: no sky above the medical wall.
  M.mark('ceiling');M.face([P(-11,5.78,2.1),P(11,5.78,2.1),P(11,5.78,12.12),P(-11,5.78,12.12)],'#eee9d9',null,1,null,2);
  for(let x=-10;x<=10;x+=2)M.stroke(P(x,5.765,2.2),P(x,5.765,12.1),'#b5c4b8',.022);
  for(let z=3;z<12;z+=2.1)M.stroke(P(-11,5.762,z),P(11,5.762,z),'#b5c4b8',.025);
  for(let q of [-1,1]){M.mark('side-wall');M.face([P(q*5.45,0,5.0),P(q*5.45,0,12.08),P(q*5.45,5.78,12.08),P(q*5.45,5.78,5.0)],'#b4cbc3',null,1,null,2);M.mark('wall-protection');M.box(q*5.38,1.06,8.7,.105,.15,6.5,'#799e99');}
  M.mark('recessed-ceiling-light');for(let z of [6.6,9.2,11.4]){M.box(0,5.67,z,1.5,.067,.40,'#9eb0a7');M.box(0,5.66,z,1.38,.038,.31,'#fff5d4')}
  M.mark('floor-traffic-strip');slab(M,0,7.4,1.12,8.2,'#a7bfb8',.014,13);
  if(id==='clinic'){sink(M,4.15,10.8);shelf(M,-4.0,11.82,2.0,1.20);shelf(M,-4.0,11.82,2.42,1.20);
   plaque(M,'CONSULTATION',0,3.73,11.82,1.95);plaque(M,'HAND HYGIENE',3.85,2.35,11.82,1.40);
   M.mark('exam-stool');M.cylinder(2.2,0,8.3,.24,.075,'#7c918d',12);M.cylinder(2.2,.075,8.3,.045,.46,'#849a94',10);M.cylinder(2.2,.53,8.3,.26,.095,'#658d88',20);
   monitor(M,2.90,9.38,.90);M.mark('privacy-screen');for(let j=0;j<12;j++)M.box(-4.45+j*.11,1.04,10.83,.105,2.25,.10,['#b9ccbf','#d1dfd3'][j%2]);}
  if(id==='hospital_ward'){for(let q of [-1,1]){monitor(M,q*2.1,11.30,1.43);plaque(M,q<0?'BED 01':'BED 02',q*1.25,3.03,11.80,.90);M.mark('curtain-rail');M.box(q*3.1,4.36,10.70,2.0,.07,.07,'#a9b9b0');for(let j=0;j<14;j++)M.box(q*3.1-.94+j*.079,1.39,10.7,.074,2.92,.11,['#c3d6ca','#aebfb3'][j%2]);}
   sink(M,0,11.16);plaque(M,'NURSE CALL',0,3.55,11.85,1.20);
  }
  if(id==='hospital_corridor'){
   M.mark('end-door');M.box(0,0,11.89,1.55,2.64,.10,'#719690');M.box(0,.08,11.78,1.37,2.42,.08,'#afc9bd');M.box(0,1.54,11.72,.91,.62,.06,'#7ca5aa');M.box(.55,1.17,11.66,.06,.18,.08,'#b0bfba');plaque(M,'EXIT',0,2.80,11.70,.76);
   plaque(M,'WARD 01',-2.0,2.78,11.72,1.0);plaque(M,'WARD 02',2.0,2.78,11.72,1.0);
   M.mark('information-board');M.box(-4.0,1.7,11.76,1.0,1.08,.07,'#72908f');for(let j=0;j<4;j++)M.box(-4.0,1.81+j*.22,11.70,.80,.13,.03,'#e1e4d6');
   M.mark('wheelchair-footrests');for(let q of [-1,1]){M.box(3.2+q*.14,.14,7.69,.22,.045,.24,'#68817f');M.ellipsoid(3.2+q*.23,.13,7.66,.045,.13,.13,'#465655',12,7)}
  }
 }
 function crop(M,x,z,s,kind,seed){
  M.mark(kind);let h=s*(.35+.18*rand(seed));for(let i=0;i<(renderScale<1?3:5);i++){let a=i*2.399+rand(seed+i)*.4,ww=s*(kind==='palay'?.010:.045);
   blade(M,x,.025,z,a,h*(.9+.47*rand(seed+i*2)),ww,kind==='palay'?.49:.85,['#557b37','#749446','#3f7136'][i%3]);
   if(kind==='palay'){let xx=x+h*.24*cos(a),zz=z+h*.24*sin(a);M.stroke(P(x,.03,z),P(xx,h,zz),'#7f9b4d',.012);for(let q=0;q<4;q++)M.box(xx+.015*q,h-.024*q,zz,.035,.045,.035,'#c2b467')}
  }
 }
 function banana(M,x,z,s=1){M.mark('banana-plant');M.shadow(x,z,.45,.4);M.cylinder(x,0,z,.09*s,1.55*s,'#96a672',10);for(let i=0;i<10;i++)blade(M,x,1.30*s,z,i*2.39,1.5*s,.20*s,1.04,['#3e7839','#609843','#729c49'][i%3])}
 function fern(M,x,z,s=.6){M.mark('forest-fern');for(let i=0;i<8;i++){let a=i*2.399;blade(M,x,.03,z,a,s,.055*s,1.35,i%2?'#4e803b':'#75a04a')}}
 function hedgerow(M,z,x1,x2,seed){for(let i=0;i<Math.ceil((x2-x1)/1.05);i++){let x=x1+i*1.05,h=.40+rand(seed+i)*.43;M.mark('shrub');M.ellipsoid(x,h*.57,z,.62,h*.55,.47,['#4c783e','#618844','#71944e'][i%3],9,6);for(let k=0;k<3;k++)blade(M,x+(k-1)*.21,h*.7,z,k*2.4,.35,.065,1.1,'#659447')}}
 function edging(M,z1,z2,x1,x2,col){M.mark('path-edging');M.stroke(P(x1,.025,z1),P(x2,.025,z2),col,.105)}
 function landscapeDetail(M,id){
  if(['farm','rice_field','countryside'].includes(id)){
   // Crops sit in their own earth beds beyond the footpath; no grass/crops on the road.
   for(let q of [-1,1])for(let j=0;j<5;j++){let z=12.0+j*1.17,x=q*(3.0+.18*j);M.mark(id==='rice_field'?'rice-paddy':'cultivated-bed');slab(M,x,z,2.1,.97,id==='rice_field'?'#919968':'#807154',.029,17);
    if(id==='rice_field')slab(M,x,z,1.83,.70,'#7fa6a0',.032,7);
    for(let k=0;k<5;k++)for(let l=0;l<2;l++)crop(M,x-.8+k*.38,z-.23+l*.43,id==='rice_field'?.70:.65,id==='rice_field'?'palay':'vegetable-crop',j*23+k*7+l+q*29);
   }
   if(id==='farm'||id==='rice_field'){
    // Distinct working field behind the acting space: planted perspective rows, not an empty field.
    for(let j=0;j<6;j++){let zz=17+j*1.65;for(let k=0;k<4;k++){let xx=-4.5+k*3.0;M.mark(id==='rice_field'?'flooded-paddy':'raised-crop-bed');slab(M,xx,zz,2.72,1.32,id==='rice_field'?'#809c8d':'#8e7351',.026,id==='rice_field'?7:17);
     if(id==='rice_field'){M.mark('paddy-bund');M.box(xx,0,zz-.72,2.9,.085,.20,'#9b9963')}else{M.mark('furrow');M.box(xx,0,zz,2.55,.085,.56,'#a88a5c')}
     for(let i=0;i<(renderScale<1?5:7);i++){let x=xx-1.08+i*(renderScale<1?.54:.36);crop(M,x,zz-.29,id==='rice_field'?1.0:.80,id==='rice_field'?'palay':'vegetable-crop',31*j+13*k+i);if(renderScale===1)crop(M,x,zz+.29,id==='rice_field'?.93:.73,id==='rice_field'?'palay':'vegetable-crop',51*j+31*k+i)}
    }}
   }
   if(id==='farm'){banana(M,5.1,14.3,1.1);banana(M,5.5,16.1,1.2);M.mark('harvest-basket');M.cylinder(-2.9,0,10.3,.31,.29,'#b79159',14);for(let k=0;k<5;k++)M.ellipsoid(-2.9+(k%3-1)*.12,.31,10.3+Math.floor(k/3)*.12,.07,.09,.07,'#869b50',8,5)}
   if(id==='rice_field'){M.mark('irrigation-channel');slab(M,0,19,9,.45,'#6d9791',.035,7);for(let q of [-1,1]){M.mark('pilapil');M.box(q*3.0,0,18.1,2.3,.09,.30,'#9e865b')}}
   if(id==='countryside'){hut(M,3.4,23,.90);hut(M,-1.0,28,.65);banana(M,-4.45,17,1.30);M.mark('gravel-track');for(let q of [-1,1])slab(M,q*.68,18,1.02,9,'#b59c76',.022,17)}
   return;
  }
  if(id==='forest'){for(let j=0;j<7;j++){tree(M,-9+j*3.0,25+(j%3)*2.0,6.0+rand(j+92)*2.4);for(let q of [-1,1]){fern(M,q*(2.9+j*.34),8.4+j*1.22,.72+rand(j+4)*.42);M.mark('fallen-leaf-bank');slab(M,q*(3.4+j*.26),9+j*1.45,.71,.69,'#9d825c',.026,17)}}return}
  if(id==='mountain'){for(let q of [-1,1]){for(let j=0;j<6;j++){rock(M,q*(3.2+j*.5),14+j*1.1,.55+rand(j)*.37,.48+rand(j+3)*.45,.54);fern(M,q*(3.2+j*.5),13.5+j*1.0,.45)}fence(M,q*3.6,17.8,2.1)}M.mark('viewing-platform');for(let j=0;j<12;j++)M.box(0,.07,17.2+j*.21,2.2,.10,.20,'#ab8c62');return}
  if(['park','garden','playground','campground'].includes(id)){
   for(let j=0;j<5;j++)tree(M,-7+j*3.4,22+(j%2)*1.8,4.5+rand(j+32)*1.5);
   if(id==='park'){hedgerow(M,17.0,-7,-1.8,22);hedgerow(M,17.0,1.9,7,27);M.mark('park-path');for(let q of [-1,1])edging(M,5.8,15,q*2.65,q*1.45,'#b2ac86');M.mark('drinking-fountain');M.cylinder(3.0,0,10.1,.17,.85,'#809b91',12);M.cylinder(3.0,.85,10.1,.35,.11,'#ced6c4',20);bin(M,-3.1,11.3)}
   if(id==='garden'){for(let q of [-1,1]){hedgerow(M,15.8,q<0?-6:2.2,q<0?-2.2:6,41+q);for(let j=0;j<3;j++)flowerBed(M,q*(2.9+j*.2),9.75+j*1.35,1.25)}M.mark('garden-trellis');for(let q of [-1,1])M.box(q*1.18,0,17.4,.11,2.58,.13,'#8c7856');for(let j=0;j<10;j++)M.box(-1.18+j*.26,2.47,17.4,.09,.11,.68,'#a3885b');}
   if(id==='playground'){M.mark('safety-mat');slab(M,-3.15,12.6,2.1,3.1,'#c5a773',.031,17);slab(M,3.20,12.4,2.15,3.4,'#c5a773',.031,17);M.mark('seesaw');M.box(-1.0,0,17.5,.13,.65,.14,'#72978e');M.box(-1.0,.65,17.5,1.9,.11,.28,'#d6a25b');for(let q of [-1,1]){M.box(-1.0+q*.77,.75,17.5,.30,.10,.3,'#789f8a');M.cylinder(-1.0+q*.52,.72,17.5,.035,.29,'#576d65',8)}bin(M,3.9,11.2)}
   if(id==='campground'){M.mark('picnic-log');branch(M,P(-4.2,.26,10.8),P(-2.8,.26,10.8),.24,.22,'#9f7950',14);M.mark('camp-table');M.box(-3.7,.67,14.5,1.28,.10,.75,'#b69a6b');for(let q of [-1,1])M.box(-3.7+q*.52,0,14.5,.10,.67,.61,'#806b49');M.mark('lantern');M.cylinder(-3.65,.77,14.5,.12,.24,'#e3c78e',12);M.cylinder(-3.65,1.01,14.5,.13,.04,'#627770',12)}
   return;
  }
  if(waters.has(id)){
   if(id==='beach'||id==='coast'){for(let q of [-1,1])for(let j=0;j<5;j++){let x=q*(3.0+j*.28),z=9.4+j*.19;M.mark('coastal-dune-grass');grass(M,x,z,.36+rand(j)*.29)}for(let q of [-1,1]){rock(M,q*3.5,9.5,.32,.18,.28);rock(M,q*4.0,11.5,.47,.24,.42)}}
   else{for(let q of [-1,1])for(let j=0;j<8;j++){let x=q*(2.85+j*.17),z=10.6+.027*j;crop(M,x,z,.6,'reed',j+q*33)}}
   if(id==='riverside'){M.mark('bamboo-bridge');for(let j=0;j<26;j++)M.box(-2.65,.34,11.25+j*.24,1.55,.085,.22,'#b29b64');for(let q of [-1,1]){for(let j=0;j<5;j++){M.cylinder(-2.65+q*.65,0,11.4+j*1.45,.075,.42,'#8f7850',12);M.cylinder(-2.65+q*.73,.40,11.4+j*1.45,.044,.81,'#b79c5e',10)}M.stroke(P(-2.65+q*.73,1.18,11.4),P(-2.65+q*.73,1.18,17.3),'#a89155',.058)}}
   if(id==='fishing_dock'){M.mark('mooring-post');for(let q of [-1,1]){M.cylinder(-2.5+q*.89,.36,11.8,.095,.55,'#896d4d',12);for(let j=0;j<3;j++)M.cylinder(-2.5+q*.89,.65+j*.034,11.8,.106,.024,'#cbb385',12)}M.mark('fish-basket');M.cylinder(-3.0,.39,12.2,.29,.27,'#a98c5f',16);M.cylinder(-3.0,.66,12.2,.31,.04,'#bf9d67',16)}
   if(id==='lake'){for(let j=0;j<4;j++)tree(M,-7+j*4.6,31+j%2*2,5.0+j*.35);}
  }
 }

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
 function boat(M,x,z,w=2.1){
  M.mark('bangka');let L=w*.60,half=.40+Math.max(0,w-2)*.035,col='#a56f44',rim='#d7b77a';
  // Distinct carved canoe hull, open well, boat seats, bamboo outriggers and oar.
  let left=[],right=[],lowL=[],lowR=[];
  for(let i=0;i<=12;i++){let t=i/12,xx=x-L+2*L*t,width=half*Math.pow(Math.sin(PI*t),.80),y=.37+.21*Math.pow(Math.max(0,1-Math.sin(PI*t)),1.35);left.push(P(xx,y,z-width));right.push(P(xx,y,z+width));lowL.push(P(xx,.065+.13*Math.pow(1-Math.sin(PI*t),2),z-width*.57));lowR.push(P(xx,.065+.13*Math.pow(1-Math.sin(PI*t),2),z+width*.57))}
  for(let i=0;i<12;i++){
   for(let q of [-1,1]){let A=q<0?left:right,B=q<0?lowL:lowR;
    M.face([A[i],A[i+1],B[i+1],B[i]],i%3===0?'#976340':col,null,1,null,1);
    M.stroke(A[i],A[i+1],rim,.045);let u=[A[i][0],A[i][1]-.10,A[i][2]*.98+z*.02],v=[A[i+1][0],A[i+1][1]-.10,A[i+1][2]*.98+z*.02];M.stroke(u,v,'#74553a',.014)
   }
   M.face([lowL[i],lowL[i+1],lowR[i+1],lowR[i]],'#6e563d',null,1,null,1);
  }
  for(let q of [-1,0,1])M.box(x+q*L*.43,.31,z,.23,.058,half*1.57,'#cfad76');
  for(let q of [-1,1]){
   for(let j of [-1,1])branch(M,P(x+j*.36,.35,z),P(x+j*.48,.18,z+q*.90),.033,.027,'#b9a069',8);
   M.mark('bamboo-outrigger');branch(M,P(x-L*.83,.10,z+q*.91),P(x+L*.83,.10,z+q*.91),.050,.046,'#c4ac70',12);branch(M,P(x+L*.83,.10,z+q*.91),P(x+L*.98,.20,z+q*.91),.046,.025,'#c4ac70',9);
  }
  M.mark('paddle');M.stroke(P(x-.58,.40,z-.21),P(x+.53,.45,z+.18),'#967a50',.026);M.face([P(x+.46,.45,z+.14),P(x+.72,.45,z+.22),P(x+.80,.45,z+.31),P(x+.48,.45,z+.24)],'#c5a06b',null,1,null,1);
 }
 function dock(M,x,z,w=2.1,d=4){M.mark('wood-dock');for(let i=0;i<Math.ceil(d/.3);i++)M.box(x,.28,z-d/2+i*.30,w,.095,.28,['#94704b','#b09262','#a78256'][i%3]);for(let a of [-1,1])for(let b of [-1,1]){M.cylinder(x+a*w*.45,0,z+b*d*.42,.08,1.0,'#826447',10);M.stroke(P(x+a*w*.45,.92,z-d*.42),P(x+a*w*.45,.92,z+d*.42),'#b39a72',.034)}}
 function lamp(M,x,z,h=3.3){M.mark('lamp-post');M.cylinder(x,0,z,.065,h,'#536764',12);M.cylinder(x,h-.12,z,.22,.12,'#d7ba77',12);M.ellipsoid(x,h+.06,z,.24,.14,.24,'#d4c7a0',12,8)}
 function flowerBed(M,x,z,w=1.7){M.mark('flower-bed');for(let i=0;i<9;i++){let a=i*TAU/9;M.box(x+w*.43*cos(a),.01,z+.44*sin(a),.29,.13,.22,'#af997a');grass(M,x+w*.37*cos(a),z+.35*sin(a),.65,true)}}
 function tent(M,x,z,c='#b38a4d'){M.mark('tent');let a=x-1.05,b=x+1.05,e=z-.78,f=z+.78;M.face([P(a,0,e),P(x,1.43,e),P(b,0,e)],tone(c,.82),null,1,null,8);M.face([P(a,0,e),P(x,1.43,e),P(x,1.43,f),P(a,0,f)],c,null,1,null,8);M.face([P(b,0,e),P(x,1.43,e),P(x,1.43,f),P(b,0,f)],c,null,1,null,8);M.face([P(x-.39,0,e-.02),P(x,1.05,e-.02),P(x+.39,0,e-.02)],'#3d4a3c',null,1,null,8);for(let q of [-1,1])M.stroke(P(x,1.43,e),P(x+q*1.47,.025,e-.6),'#bdb89a',.022)}
 function health(M,id,r){const outside=id==='hospital';let z=12.1;
  if(outside){ground(M,2.1,13,'#b8b7a9',13);ground(M,13,37,'#a4b091');M.mark('hospital-building');M.box(0,0,17,11,5.6,4,'#d9dfd8');
   for(let j=0;j<2;j++)for(let i=0;i<7;i++)window3(M,-4.5+i*1.5,1.35+j*2.15,14.98,1.04,1.12,r.light==='night');M.mark('entrance');M.box(0,0,14.34,2.9,2.78,.38,'#74979d');M.box(0,2.78,13.83,4.9,.21,2,'#6d9896');for(let q of [-1,1])M.box(q*2.2,0,13.1,.15,2.78,.15,'#bec9c0');sign(M,r.signboard||'HOSPITAL',0,4.6,14.60,3.5,.62,'#4e7778');M.box(-.58,3.79,14.8,.34,.74,.07,'#ba6258');M.box(-.58,3.99,14.76,.74,.34,.07,'#ba6258');vehicle(M,4.15,12.35,'van','#e3e2d7');M.mark('ambulance');M.box(4.15,1.3,11.87,.45,.40,.06,'#b85c52');M.box(4.15,1.36,11.83,.75,.16,.06,'#b85c52');M.box(4.15,1.53,11.79,.16,.50,.06,'#b85c52');
   for(let q of [-1,1]){tree(M,q*6.0,18,5.2);bench(M,q*3.7,13.8);bin(M,q*5.0,13.7);lamp(M,q*5.2,13)}
   board(M,-2.8,12.7,'EMERGENCY','ENTRANCE');healthDetail(M,id,r);return}
  ground(M,2.1,z+.03,'#c0cfcb',13);M.mark('wall');M.face([P(-10,0,z),P(10,0,z),P(10,7.5,z),P(-10,7.5,z)],'#dbe4db',null,1,null,2);
  M.box(0,0,z-.05,10.5,.13,.11,'#7c9b9b');M.box(0,1.45,z-.04,10.5,.06,.12,'#97b4af');
  for(let q of [-1,1]){window3(M,q*2.65,2.75,z-.11,1.64,1.45,r.light==='night');M.mark('ceiling-light');M.box(q*1.95,5.6,10.7,1.62,.11,.34,'#e6e8d9')}
  function bed(x,zz){M.mark('hospital-bed');for(let q of [-1,1])for(let j of [-1,1]){M.box(x+q*.47,0,zz+j*.91,.065,.67,.065,'#8b9f9f');M.ellipsoid(x+q*.47,.075,zz+j*.91,.075,.075,.05,'#536b70',10,5)}M.box(x,.65,zz,1.15,.12,2.15,'#91a9a8');M.box(x,.77,zz,1.13,.16,2.08,'#e5e5dc');M.ellipsoid(x,.96,zz+.65,.47,.11,.31,'#f0eee1',16,7);M.box(x,.91,zz-.18,1.08,.07,1.43,'#7caeaa');for(let q of [-1,1]){M.box(x+q*.57,1.08,zz,.054,.08,1.67,'#a8bcb7');for(let j=0;j<4;j++)M.box(x+q*.57,.75,zz-.72+j*.48,.045,.32,.045,'#a8bcb7')}}
  function iv(x,zz){M.mark('iv-stand');M.cylinder(x,0,zz,.23,.04,'#7c9596',12);M.cylinder(x,.04,zz,.035,2.10,'#b0c0bd',12);M.box(x,2.08,zz,.36,.037,.045,'#b0c0bd');M.box(x+.13,1.70,zz,.16,.30,.08,'#bed9d4');M.stroke(P(x+.13,1.7,zz),P(x+.4,1.04,zz),'#869e9b',.014)}
  function cabinet(x,zz){M.mark('medical-cabinet');M.box(x,0,zz,.70,1.22,.53,'#9ab6b3');M.box(x,1.22,zz,.78,.07,.60,'#dae3da');for(let i=0;i<3;i++)M.box(x,.14+i*.34,zz-.28,.58,.26,.065,'#bbcfca');M.box(x,.68,zz-.33,.24,.04,.04,'#718c8d')}
  if(id==='hospital_ward'){bed(-2.8,9.9);bed(2.8,9.9);bed(-4.25,11.1);bed(4.25,11.1);iv(-2.0,10.1);iv(2.04,10.1);cabinet(-1.92,11.3);cabinet(1.95,11.3);M.mark('privacy-curtain');for(let j=0;j<15;j++)M.box(-3.85+j*.09,1.50,11.7,.088,2.69,.10,['#c9dcd0','#b4cbbf'][j%2]);sign(M,r.signboard||'WARD 03',0,4.8,11.87,2,.48,'#4e7979')}
  else if(id==='clinic'){bed(-2.65,10.1);iv(-1.85,10.2);cabinet(-3.5,11.0);cabinet(2.7,10.4);M.mark('exam-desk');M.box(2.75,.75,9.2,1.65,.12,.76,'#9d8665');for(let q of [-1,1])M.box(2.75+q*.69,0,9.2,.12,.75,.63,'#8b7b61');M.mark('weighing-scale');M.box(-3.1,0,8.0,.47,.085,.42,'#879e9b');M.cylinder(-3.1,.09,8.1,.045,1.05,'#acb9b4');M.box(-3.1,1.08,8.1,.36,.24,.13,'#eee4d4');sign(M,r.signboard||'KLINIKA',0,4.8,11.87,2,.48,'#4e7979');bench(M,3.5,8.1,1.0);M.mark('medical-supplies');for(let j=0;j<7;j++)M.cylinder(2.38+j*.10,1.30,10.4,.042,.17,'#d9cdb0',10)}
  else{for(let q of [-1,1]){for(let j=0;j<2;j++){let x=q*(1.75+j*1.4);M.mark('door');M.box(x,0,z-.14,1.24,2.57,.13,'#9eb2aa');M.box(x,.10,z-.23,1.05,2.31,.08,'#b9ccc2');M.box(x,1.63,z-.29,.75,.49,.06,'#799ea6');M.box(x+.40,1.11,z-.31,.075,.10,.08,'#7c8981')}bench(M,q*2.9,9.2,1.5);cabinet(q*4.1,11.2)}sign(M,r.signboard||'OUTPATIENT',0,4.65,11.87,2.5,.50,'#4e7979');M.mark('wheelchair');M.box(3.2,.53,8.0,.47,.075,.51,'#667c82');M.box(3.2,.62,8.27,.47,.56,.08,'#729b9f');for(let q of [-1,1]){M.ellipsoid(3.2+q*.30,.32,8.0,.06,.32,.31,'#414d50',14,7);M.ellipsoid(3.2+q*.34,.32,8.0,.032,.23,.23,'#a0afb0',14,7)}}
 }
 // Phase 7: location-specific geometry, no reusable random foreground clutter.
 function special(M,r){
  let id=r.place;
  if(id==='cemetery'){
   ground(M,2.1,42,'#829365',18);
   M.mark('stone-path');M.face([P(-2.4,.018,2.1),P(2.4,.018,2.1),P(1.12,.018,23),P(-1.12,.018,23)],'#bbb7a5',null,1,null,17);
   for(let z=5.1;z<20;z+=1.15){let w=2.4-(z-2.1)/20.9*1.28;M.stroke(P(-w,.026,z),P(w,.026,z),'#918e80',.018)}
   for(let q of [-1,1]){for(let j=0;j<5;j++){
    let z=8.7+j*2.45,x=q*(2.85+(j%2)*.38),w=.94+rand(j+q*31)*.28,col=['#b9b8aa','#8e928d','#d1c9b7'][j%3],h=.66+rand(j+22)*.3;
    M.mark('grave-plinth');M.box(x,.025,z,w+.13,.16,1.66,'#85877c');M.box(x,.185,z,w,.16,1.48,col);M.shadow(x,z,w*.65,.92);
    M.mark('headstone');M.box(x,.34,z+.56,w*.82,h*.75,.19,col);
    if(j%2===0){M.ellipsoid(x,.34+h*.72,z+.56,w*.41,h*.28,.105,col,16,8)}
    else {M.box(x,.34+h*.75,z+.56,w*.37,.22,.19,col)}
    M.box(x,.52,z+.445,w*.58,.25,.018,'#535b58');M.text('IN MEMORY',x,.65,z+.43,.055,'#e8e0ce',w*.5);
    M.mark('votive-candle');M.cylinder(x-.23,.35,z-.33,.075,.13,'#c5a06a',12);M.cylinder(x-.23,.48,z-.33,.042,.10,'#f3e3c3',12);M.ellipsoid(x-.23,.60,z-.33,.019,.038,.019,'#eabb5b',8,5);
    if(j%2===0){M.mark('flower-vase');M.cylinder(x+.22,.35,z-.31,.11,.22,'#a98f72',12);for(let k=0;k<4;k++){let xx=x+.22+(k-1.5)*.07,y=.69+rand(k+j)*.13;M.stroke(P(x+.22,.48,z-.31),P(xx,y,z-.31),'#557a45',.018);M.ellipsoid(xx,y,z-.31,.052,.041,.047,['#eadbc2','#c68d8a','#eac86b'][k%3],9,6)}}
   }
   tree(M,q*5.3,13.7,5.4);tree(M,q*6.3,23,6.2);
   lawn(M,q<0?-7:3.5,q<0?-3.5:7,8,22,91+q,105,false);
   for(let j=0;j<5;j++){M.mark('perimeter-fence');M.box(q*(1.8+j*1.5),.02,24.0,1.47,.88,.33,'#9ba095');M.box(q*(1.8+j*1.5),.90,24,1.50,.12,.43,'#b7b8ae')}
   }
   M.mark('cemetery-gate');for(let q of [-1,1]){M.box(q*1.36,0,22.3,.36,3.15,.45,'#b1b0a2');M.box(q*1.36,3.12,22.3,.58,.19,.59,'#827f72')}sign(M,r.signboard||'MEMORIAL PARK',0,2.56,22.3,2.85,.47,'#52665a');
   for(let j=0;j<5;j++)tree(M,-13+j*6.5,30+j%2,6.0+j%3);
  }else if(id==='airport'){
   ground(M,2.1,13.7,'#b4bfc0',17);ground(M,13.71,55,'#929fa6',17);
   // Ceiling, soffits and window frames contain actual volumes; a clear view through the panes.
   M.mark('apron-sky');for(let i=0;i<5;i++)M.face([P(-40,1.5+i*2.8,45),P(40,1.5+i*2.8,45),P(40,4.3+i*2.8,45),P(-40,4.3+i*2.8,45)],['#c5e0e8','#abd0e5','#91bfdc','#80b2d5','#70a9cc'][i],null,1,null,0);
   M.mark('terminal-floor');for(let x=-9;x<=9;x+=1.4)M.stroke(P(x,.013,2.1),P(x,.013,13.7),'#88979d',.016);for(let z=3;z<13.7;z+=1.4)M.stroke(P(-12,.013,z),P(12,.013,z),'#88979d',.016);
   M.mark('terminal-roof');M.box(0,5.85,8.0,24,.3,12,'#c8d2d0');M.box(0,5.56,13.4,24,.42,.8,'#708c98');
   for(let q of [-1,1]){M.mark('side-wall');M.box(q*8.0,0,8,1,5.85,12,'#c2c9c7');M.mark('ceiling-light');M.box(q*2.5,5.75,8.5,1.2,.055,7,'#edf4ee')}
   M.mark('window-sill');M.box(0,0,13.6,24,1.02,.32,'#b2c1c2');M.box(0,1.02,13.6,24,.12,.45,'#728991');
   // Airside aircraft, original unbranded transport model with wings, tail, engines and portholes.
   let az=20.2;M.mark('airplane');M.ellipsoid(.6,2.36,az,5.2,.66,.70,'#e7ece9',32,12);
   M.ellipsoid(-4.30,2.43,az-.22,.38,.29,.28,'#354f62',16,8);
   for(let j=0;j<14;j++)M.ellipsoid(-3.20+j*.49,2.55,az-.67,.115,.11,.045,'#456478',12,6);
   M.face([P(2.9,2.12,az-.34),P(1.25,2.10,az-3.0),P(-.30,2.11,az-2.3),P(.6,2.18,az)],'#a2b9c4',null,1,null,0);
   M.face([P(3.5,2.75,az),P(4.75,4.15,az),P(5.15,4.15,az),P(5.3,2.53,az)],'#318c95',null,1,null,0);
   M.ellipsoid(.65,1.87,az-1.4,.75,.35,.35,'#bbc9ce',20,8);
   for(let x of [-2.8,2.3]){M.box(x,.28,az,.09,1.45,.09,'#68757b');M.ellipsoid(x,.28,az,.27,.27,.22,'#343e44',14,8)}
   for(let x=-9;x<=9;x+=3){M.mark('glass-mullion');M.box(x,1.04,13.55,.12,4.50,.15,'#597782')}
   M.box(0,3.45,13.55,24,.07,.15,'#6f8991');
   for(let q of [-1,1]){
    let x=q*3.4;M.mark('check-in-counter');M.box(x,0,10.1,2.25,1.15,1.12,'#789a9f');M.box(x,1.15,10.1,2.35,.12,1.24,'#ddded5');M.box(x,0,9.51,2.1,.13,.07,'#526f7b');M.box(x,1.27,10.32,.62,.45,.10,'#40515b');M.box(x,1.33,10.25,.52,.30,.05,'#9bbcc8');sign(M,'CHECK-IN '+(q<0?'01':'02'),x,3.75,12.7,2.45,.5,'#265c73');
    for(let j=0;j<3;j++){let xx=x+(j-1)*.53,zz=8.7+j%2*.30;M.mark('luggage');M.box(xx,.08,zz,.34,.54,.23,['#546274','#aa7654','#698681'][j]);M.box(xx,.61,zz,.16,.04,.045,'#434b4e');for(let k of [-1,1])M.ellipsoid(xx+k*.11,.065,zz,.057,.062,.055,'#353d41',9,5);M.stroke(P(xx-.10,.14,zz-.12),P(xx-.10,.57,zz-.12),'#d2cab4',.015);M.shadow(xx,zz,.25,.19)}
    for(let j=0;j<3;j++){let z=7.8+j*.8,xx=q*2.65;M.mark('queue-stanchion');M.cylinder(xx,.03,z,.12,.055,'#86999e',16);M.cylinder(xx,.08,z,.036,.9,'#647980',12);if(j)M.stroke(P(xx,.91,z-.8),P(xx,.91,z),'#b07457',.045)}
    M.mark('waiting-seats');bench(M,q*5.9,12.0,2.1);M.mark('column');M.box(q*5.7,0,12.9,.5,5.8,.55,'#9aabad');
   }
   sign(M,r.signboard||'DEPARTURES',0,4.68,11.9,3.55,.56,'#365b72');
   M.mark('flight-display');M.box(0,3.75,12,.05,.05,.03,'#526c78');M.text('GATES  01 — 08',0,4.36,11.88,.16,'#e4e9da',2.9);
  }else{
   ground(M,2.1,42,'#b3bb9a',17);
   // Reef structure is kept at the sides and depth, with a clear sandy passage.
   for(let q of [-1,1])for(let j=0;j<6;j++){
    let z=7.2+j*2.1+rand(j+11*q)*.6,x=q*(2.85+j*.21+rand(j+q*12)*.55),s=.59+rand(j+q*29)*.86;
    rock(M,x,z,.95*s,.55*s,.68*s,['#597f7f','#628c81','#7c9490'][j%3]);
    M.mark('branching-coral');let color=['#bd746e','#dcad76','#997da8','#d48e82'][j%4],base=P(x,.29,z);
    for(let k=0;k<6;k++){let a=k*2.4,tip=P(x+.36*s*cos(a),(.69+rand(k+j)*.45)*s,z+.32*s*sin(a));branch(M,base,tip,.09*s,.035*s,color,9);for(let b of [-1,1])branch(M,P((base[0]+tip[0])*.5,(base[1]+tip[1])*.5,(base[2]+tip[2])*.5),P(tip[0]+b*.19*s,tip[1]-.05,tip[2]+.12*b),.045*s,.02*s,color,7)}
    M.mark('kelp');for(let k=0;k<5;k++)blade(M,x+(k-2)*.12,.04,z-.51,k*1.25,.68*s+rand(k+42)*.48,.09,.24,['#377d73','#54978a','#789d64'][k%3]);
    M.mark('tube-sponge');for(let k=0;k<4;k++){let xx=x+q*.57+k*.10,y=.13+.12*k;M.cylinder(xx,.06,z+.35,.095,y,'#c99565',12);M.cylinder(xx,.06+y,z+.35,.062,.015,'#765c66',12)}
   }
   for(let j=0;j<11;j++){let x=-13+j*2.6,z=24+rand(j+18)*6;rock(M,x,z,1.15+rand(j+6)*1.7,.8+rand(j+2)*2.9,1.5+rand(j+19),['#527f84','#5c8989','#669792'][j%3]);}
   for(let q of [-1,1])for(let j=0;j<4;j++){let x=q*(3.1+j*.28),z=8.8+j*2.0,h=.8+rand(j+q*7)*.6;M.mark('sea-fan');for(let k=-4;k<=4;k++){let tip=P(x+k*.13,h*(1-Math.abs(k)*.05),z+.13*sin(k));branch(M,P(x,.04,z),tip,.028,.009,'#b47d9a',6);if(k<4)M.stroke(tip,P(x+(k+1)*.13,h*(1-Math.abs(k+1)*.05),z+.13*sin(k+1)),'#a47791',.014)}}
   for(let q of [-1,1])for(let j=0;j<4;j++){M.mark('scallop-shell');let x=q*(2.15+j*.27),z=6+j*1.02;M.ellipsoid(x,.045,z,.16,.055,.13,'#e0cdb1',15,6);for(let k=-2;k<=2;k++)M.stroke(P(x,.096,z+.06),P(x+k*.05,.095,z-.075),'#a79985',.012)}
  }
 }
 function specialMotion(r,t,look){
  if(r.place==='underwater'){
   c.save();
   // Diffuse surface light, slow-moving shoal and rising bubbles, no expensive live GPU.
   for(let j=0;j<3;j++){let x=75+j*205+sin(t*.20+j)*16;c.globalAlpha=1;poly([x,0,x+25,0,x+155,600,x+55,600],grad(0,0,0,600,'#c8f9e830','#c8f9e80c','#c8f9e800'))}
   c.globalAlpha=.88;
   for(let j=0;j<7;j++){let x=-45+((t*16+j*93)%640),y=220+(j%3)*40+sin(t*1.7+j)*9,s=1.0+(j%3)*.27;let col=['#d8b765','#83c2bb','#b3c8b2'][j%3];oval(x,y,12*s,5.5*s,col);poly([x-9*s,y,x-17*s,y-6*s*sin(t*5+j),x-17*s,y+6*s*sin(t*5+j)],col);oval(x+6*s,y-1,1.2,1.2,'#315c64');line(x+3*s,y-3*s,x+3*s,y+3*s,'#507f824d',.8)}
   for(let j=0;j<11;j++){let x=(j%2?457:75)+sin(t*.7+j)*20,y=585-((t*31+j*49)%515);c.globalAlpha=.35;oval(x,y,2+j%3,2+j%3,null,'#dcf8f2',.9)}
   c.restore();
  }else if(r.place==='cemetery'&&look.night){for(let q of [-1,1]){let A=project(P(q*2.85-.23,.60,8.37));c.save();c.globalAlpha=.45+.22*sin(t*5+q);oval(A[0],A[1],2.3,4.4,'#ffe3a5');c.restore()}}
  else if(r.place==='airport'){let A=project(P(0,4.36,11.88));c.save();c.globalAlpha=.40+.2*sin(t*1.2);oval(A[0]-67,A[1],2.5,2.5,'#8cf3b6');c.restore()}
 }

 // The path and verges share identical sampled edge coordinates.
 function pathRibbon(M,id,col){
  const park=id==='park',detailed=typeof OFFLINE_GROVE!=='undefined'&&OFFLINE_GROVE;
  function edge(z,q){
   const t=(z-2.1)/12.1;
   if(park)return .18*sin(z*.74)+.65*sin(z*.39)*Math.min(1,z/14)+q*(1.64+.11*cos(z*.7)+.04*sin(3*z+q)+.018*cos(9*z));
   return q*(3.5-(q<0?2.55:2.15)*t+.035*sin(z*2+q)+.012*sin(11*z));
  }
  const count=park?165:86,far=park?24:14.2,up=Array(4).fill([0,1,0]);
  for(let j=0;j<count;j++){
   const z=2.1+(far-2.1)*j/count,b=2.1+(far-2.1)*(j+1)/count;
   const point=(a,q,y=.014)=>P(edge(a,q),y,a);
   M.mark('path');M.face([point(z,-1),point(z,1),point(b,1),point(b,-1)],col,null,1,up,park?20:17);
   for(const q of [-1,1]){
    const x=edge(z,q),y=edge(b,q);
    M.mark('lawn-bed');M.face([point(z,q),P(q*10,.014,z),P(q*10,.014,b),point(b,q)],park?'#739e40':'#668944',null,1,up,19);
    if(z<3.55||z>(park?20:14.2))continue;
    M.tag='grass';
    for(let n=0;n<(detailed?(park?255:110):13);n++){
     const k=j*11723+n*19+q*5873,u=rand(k),zz=mix(z,b,u),gap=rand(k+1)**1.6*3.3;
     const xx=mix(x,y,u)+q*(gap+.012),h=(.03+rand(k+2)*.087)*(.55+.45*Math.min(1,gap*5));
     const w=.006+.010*rand(k+3),lean=(rand(k+4)-.5)*.066;
     M.face([P(xx-w,.014,zz),P(xx+w,.014,zz+.003),P(xx+lean,h+.014,zz+.017)],['#699534','#83a738','#547f35','#96b94f','#779d48'][Math.floor(rand(k+5)*5)],null,1,[[0,.84,-.34],[.12,.81,-.48],[lean*10,1,-.3]],3)
    }
   }
  }
 }
 function parkGrove(M){
  // Distant ridges, residential edge, and a shaded pedestrian avenue.
  for(let band=0;band<3;band++){
   M.mark('hill-ridge');
   const depth=67-band*12;
   const crest=x=>P(x,10.7-band*2.5+2.3*sin(x*.14+band*4)+1.2*sin(x*.29+band)+.38*sin(x*.84),depth+.75*cos(x*.35));
   for(let x=-50;x<50;x+=.55)M.face([P(x,-1,depth),P(x+.55,-1,depth),crest(x+.55),crest(x)],['#67899c','#558479','#387259'][band],null,1,Array(4).fill([0,.32,-1]),18)
  }
  ground(M,34,68,'#61844b');
  for(let j=0;j<9;j++)tree(M,-17+j*4.3,34+rand(j)*5,4.8+rand(38+j)*3);
  for(const [x,z,w,height,col,roof,k] of [[-7.8,28,4,3.2,'#dfb386','#476c73',2],[-2.7,29,4.7,3.8,'#ffdb99','#b74d31',1],[3.9,26.4,4.5,3.35,'#f7d4a4','#367979',0],[10.6,28,5,4,'#faa989','#875138',3]])house(M,x,z,w,height,col,roof,false,k);
  for(const q of [-1,1]){
   for(let j=0;j<3;j++)tree(M,q*(3.78+j*.76+rand(87+j+q)*.58),11+j*5.4+(q>0?1.25:0),5.85+rand(j+q*9)*1.84);
   for(let j=0;j<5;j++)tree(M,q*(9.5+j*1.9),23+rand(16+j)*7,4+rand(87+j*q)*2.6);
   if(q<0)palm(M,-5.8,24.5,7.15);else palm(M,7.6,23.7,6.6);
   lamp(M,q*2.38,q<0?13.6:16.3,3.23);
   bench(M,q*2.82,q<0?11.3:10.3,1.68);
   hedgerow(M,15.9,q<0?-8:2.7,q<0?-2.7:8,77+q);
   fence(M,q*4.3,21.6,5.1);
  }
  bin(M,-4.3,10.8);M.mark('park-path');
  M.mark('drinking-fountain');M.cylinder(4.18,0,10.2,.17,.85,'#688989',12);M.cylinder(4.18,.85,10.2,.35,.11,'#ced6c4',20);
 }
 function make(r,fg=false){
  let M=new MeshScene(),id=r.place;
  if(fg)return M; // no compulsory foreground objects
  if(["cemetery","airport","underwater"].includes(id)){special(M,r);return M}
  if(['clinic','hospital','hospital_ward','hospital_corridor'].includes(id)){health(M,id,r);if(id!=='hospital')healthDetail(M,id,r);return M}
  const water=waters.has(id),sand=['beach','coast'].includes(id),shore=id==='fishing_dock'?12.0:11.2;
  ground(M,2.1,water?shore:37,sand?'#d8bd87':id==='forest'?'#927858':id==='mountain'?'#a39b80':id==='rice_field'?'#849e62':id==='garden'?'#84a46e':id==='campground'?'#a39b73':'#96ab71',sand?17:18);
  if(water){M.mark('water-surface');M.face([P(-35,0,shore),P(35,0,shore),P(35,0,sand?90:28),P(-35,0,sand?90:28)],id==='beach'||id==='coast'?'#277b89':'#4b8c88',null,1,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],7);
   if(sand){M.mark('shoreline-foam');for(let i=0;i<19;i++){let x=-11+i*1.14,z=shore+.08+rand(i*12+6)*.18,w=.43+rand(i+19)*.65;M.face([P(x,.012,z),P(x+w,.012,z+.06),P(x+w*.8,.014,z+.085),P(x+.11,.014,z+.055)],'#d9e7d6',null,1,null,12);}}
   if(!sand){ground(M,28,70,'#7d9863',18);for(let j=0;j<5;j++)tree(M,-12+j*5.7,29+j%2*2,4.7+j%3*.6);}
  }else{M.mark('path');let pathcol=id==='forest'?'#aa9875':id==='mountain'?'#a9977b':id==='park'?'#b6b8a5':id==='garden'?'#c5b8a1':id==='countryside'?'#b49b77':'#c0ae86';pathRibbon(M,id,id==='park'?'#d5b98b':pathcol)}
  if(id==='park'){parkGrove(M);return M}
  if(!['beach','park','garden','playground'].includes(id)){mountain(M,-10,63,32,17,20,'#799b96',11);mountain(M,11,51,30,13,16,'#72928b',41);mountain(M,-6,37,24,id==='mountain'?12:7.5,12,'#7b956a',71)}
  if(sand){for(let q of [-1,1]){palm(M,q*3.65,10.1,4.5);palm(M,q*5.15,10.9,5.2);rock(M,q*2.95,10.6,.64,.53,.43)}if(id==='beach'){M.mark('beach-hut');hut(M,-4.0,9.7,.70);M.mark('beach-umbrella');M.cylinder(3.45,0,10.1,.045,2.15,'#94734f',12);for(let j=0;j<12;j++){let a=j*TAU/12,b=(j+1)*TAU/12;M.face([P(3.45,2.23,10.1),P(3.45+.9*cos(a),1.91,10.1+.9*sin(a)),P(3.45+.9*cos(b),1.91,10.1+.9*sin(b))],j%2?'#eee1bb':'#c56d55',null,1,null,8)}bench(M,3.5,10.2,1.35)}
   else{rock(M,4.3,17.6,1.5,.55,1.65,'#8f927e');M.mark('lighthouse');M.cylinder(4.3,.48,17.6,.62,4.0,'#e0d8c5',24);for(let i=0;i<3;i++)M.cylinder(4.3,.6+i*1.2,17.6,.63,.43,'#b96657',24);M.cylinder(4.3,4.0,17.6,.82,.16,'#526f75',20);M.cylinder(4.3,4.16,17.6,.49,.65,'#b1c5c5',20);M.cylinder(4.3,4.81,17.6,.65,.18,'#5c7070',20);for(let j=0;j<7;j++)rock(M,2.8+j*.49,12.4+j*.66,.55,.5,.46)}
   boat(M,-2.1,17.4,2.6)
  }else if(water){for(let q of [-1,1]){tree(M,q*4.2,10.4,4.65);rock(M,q*3.2,10.8,.54,.34,.55);lawn(M,q<0?-4.7:3.1,q<0?-3.1:4.7,9.0,10.55,53+(q+1),125,false)}
   if(id==='riverside'){fence(M,4.1,13.5,2.5);boat(M,2.1,19,2.0)}
   if(id==='fishing_dock'){dock(M,-2.5,13.8,2.0,6.5);dock(M,4.1,15.6,1.5,6.8);boat(M,2.2,16.8,2.4);crate(M,-2.45,11.6);M.mark('fishing-net');for(let i=0;i<9;i++){M.stroke(P(-3.15+i*.13,.61,11.8),P(-2.92+i*.13,.33,12.8),'#aa9772',.018);M.stroke(P(-3.17,.61-i*.027,11.8+i*.11),P(-2.13,.61-i*.027,11.8+i*.11),'#ad9c79',.018)}}
   if(id==='lake'){boat(M,-2.3,17.8,2.0);dock(M,3.1,13.4,1.2,5);bench(M,-3.2,10.4,1.6)}
   if(id==='waterfall'){
    M.mark('waterfall-cliff');for(let q of [-1,1]){for(let j=0;j<4;j++)rock(M,q*(1.95+j*.88),16.2+j*.30,1.13,3.4+rand(j+q*9)*1.30,1.23,'#737d69');rock(M,q*1.25,17.2,1.04,4.25,1.16,'#6e7965');for(let j=0;j<4;j++)fern(M,q*(2.8+j*.27),14.9+j*.24,.63);}
    M.mark('cliff-back');M.box(0,0,17.8,3.55,4.2,1.25,'#73816e');
    // Falls face the camera and stand in front of the cliff, with a curved lip and a foam basin.
    M.mark('falling-water');for(let i=0;i<13;i++){let x=-1.31+i*.202,w=.212;M.face([P(x,0,15.30),P(x+w,0,15.30),P(x+w*.90,3.92,16.23),P(x+.025,3.92,16.23)],['#c5e6e5','#91c9ca','#e1edda','#a9d5d5'][i%4],null,1,null,12);M.face([P(x,3.92,16.23),P(x+w,3.92,16.23),P(x+w,4.17,16.78),P(x,4.17,16.78)],'#c3e7dc',null,1,null,12)}
    M.mark('waterfall-foam');for(let j=0;j<25;j++){let a=j*2.4;M.ellipsoid(1.32*cos(a)*rand(j+8),.05,15.05+.34*sin(a),.19+rand(j)*.20,.025,.14,'#d3eee0',9,5)}
   }
  }else if(['farm','rice_field','countryside'].includes(id)){if(id==='rice_field')hut(M,-5.2,20.3,.82);else hut(M,-3.65,15.3,1.1);fence(M,4.7,14.3,4.0);palm(M,-5.2,19.5,6.0);tree(M,5.3,17.2,5.1);

   if(id==='rice_field'){M.mark('scarecrow');M.cylinder(3.9,0,12.2,.052,2.3,'#976c44',10);M.box(3.9,1.28,12.2,1.13,.12,.10,'#ae8a56');M.box(3.9,.94,12.2,.52,.77,.12,'#bd8762');M.ellipsoid(3.9,1.93,12.2,.22,.25,.21,'#d4b276',14,8);M.cylinder(3.9,2.13,12.2,.37,.07,'#af9056',24)}
   crate(M,-3.3,11.8);crate(M,-3.9,12.0);board(M,3.65,13.0,id==='rice_field'?'PALAY':'DAANG BUKID','BAYAN')
  }else if(id==='mountain'||id==='forest'){
   if(id==='forest'){for(let j=0;j<6;j++){let x=-7+j*2.75;tree(M,x,19+j%2*2,5.7+rand(j+55)*2.0);for(let q of [-1,1]){let xx=q*(2.65+j*.28),zz=11.6+j*1.13;grass(M,xx,zz,.92);rock(M,xx+.18,zz+.35,.24,.16,.23,'#817961')}}}
   else{for(let q of [-1,1])for(let j=0;j<5;j++)rock(M,q*(2.7+j*.40),12.1+j*1.3,.42,.32+rand(j)*.33,.47,'#8a8b79');}
   for(let q of [-1,1])for(let j=0;j<(id==='forest'?5:3);j++){let x=q*(3.0+j*.75),zz=10.2+j*2.7;tree(M,x,zz,id==='forest'?4.8+j*.52:3.2+j*.72);rock(M,x*.97,zz-.5,.34+j*.10,.25+j*.07,.31)}
   board(M,-3.1,10.0,id==='forest'?'FOREST TRAIL':'VIEW DECK','TRAIL');bench(M,3.0,11.0,1.3)}
  else{for(let q of [-1,1]){tree(M,q*4.8,14.5,5.2);tree(M,q*6.8,17.5,6.1);if(id==='park'||id==='garden')bench(M,q*3.35,11.9,1.6);if(id==='playground')bench(M,q*4.5,10.4,1.3);if(id==='park'||id==='garden'||id==='playground')lamp(M,q*4.2,13.4)}
   if(id==='playground'){M.mark('swing');for(let q of [-1,1])for(let e of [-1,1])branch(M,P(-3+q*.83,0,13.1+e*.61),P(-3+q*.69,2.45,13.1),.047,.047,'#5c8e89');M.box(-3,2.44,13.1,1.68,.085,.09,'#628f8b');for(let q of [-1,1])M.stroke(P(-3+q*.27,2.42,13.10),P(-3+q*.27,.66,13.10),'#65776c',.023);M.box(-3,.66,13.1,.72,.095,.31,'#bd8958');M.mark('slide');M.box(3.10,1.60,13.2,.75,.10,.75,'#ba9b65');for(let q of [-1,1])M.box(3.10+q*.32,0,13.15,.085,1.6,.09,'#7f9b83');M.face([P(2.72,1.66,12.89),P(3.48,1.66,12.89),P(3.48,.13,10.8),P(2.72,.13,10.8)],'#d0a04b',null,1,null,4)}
   if(id==='campground'){tent(M,-3.4,12.3);tent(M,3.5,13.0,'#78988b');M.mark('campfire');for(let i=0;i<9;i++)rock(M,3.0+.49*cos(i*TAU/9),9.1+.49*sin(i*TAU/9),.15,.12,.13,'#8d8570');for(let i=0;i<3;i++)branch(M,P(2.75,.13,8.94+i*.2),P(3.25,.14,9.14-i*.2),.07,.07,'#775433');crate(M,-3.35,11.1)}
   
  }
  landscapeDetail(M,id);return M
 }
 function paint(r,look,fg=false){let M=make(r,fg);if(!fg&&r.place==='underwater')rect(-170,0,880,960,grad(0,0,0,960,'#63c9d1','#205d78'));else if(!fg&&interiors.has(r.place))rect(-170,0,880,960,'#d9e3dc');if(!REAL_WORLD.render(M.faces,look,interiors.has(r.place))){if(!fg&&!interiors.has(r.place))rect(-170,335,880,625,'#b7b79a');M.paintShadows(look);M.paint()}if(fg)M.paintShadows(look)}
 function motion(r,t,look){
  if(['object','phone_screen','feet'].includes(r.camera))return;
  if(['cemetery','airport','underwater'].includes(r.place)){specialMotion(r,t,look);return}
  if(waters.has(r.place)){
   let shore=r.place==='fishing_dock'?12:11.2,sea=['beach','coast'].includes(r.place);
   c.save();
   // Perspective water ripples in the actual water area only. No expensive GPU animation.
   for(let i=0;i<22;i++){let z=shore+.20+(i*1.37+t*(sea?.31:.10))%12,x=-6.5+(i*2.67+sin(t*.50+i)*.30)%13,w=.25+rand(i)*.63;
    if(r.place==='riverside'&&x>-3.6&&x<-1.65&&z<18.2||r.place==='fishing_dock'&&(x>-3.65&&x<-1.2&&z<17.1||x>3.0&&x<5.4&&z<19.3)||r.place==='lake'&&x>2.2&&x<4.0&&z<16.2||r.place==='waterfall'&&z>14.0||r.place==='coast'&&x>2.4&&z<19.5)continue;
    let A=project(P(x,.023,z)),B=project(P(x+w,.023,z));c.globalAlpha=(.11+.16*(.5+.5*sin(t*1.2+i)))*(look.night?.5:1);line(...A,...B,sea?'#d8efea':'#d6e8d9',1.1)}
   if(sea){for(let j=0;j<3;j++){let zz=shore+.13+(t*.45+j*.40)%1.15;let points=[];for(let i=0;i<17;i++){let x=-8+i;points.push(...project(P(x,.018,zz+.06*sin(x*1.5+t*1.5))))}c.globalAlpha=.16+.12*sin(t+j);for(let k=0;k<points.length-2;k+=2)line(points[k],points[k+1],points[k+2],points[k+3],'#f0f4de',1.2)}}
   if(r.place==='waterfall'){for(let j=0;j<16;j++){let u=(t*.66+j/16)%1,x=-1.18+j*.15,y=3.9*(1-u),z=15.28+.94*(1-u),A=project(P(x,y,z-.025)),B=project(P(x,Math.max(0,y-.36),z-.08));c.globalAlpha=.42;line(...A,...B,'#effdf4',2.2)}
    let p=project(P(0,.04,15.06));for(let j=0;j<8;j++){let v=(t*.7+j/8)%1;c.globalAlpha=(1-v)*.16;oval(p[0]+sin(j*2.4)*53*v,p[1]-v*14,8+v*17,2+v*6,'#e6f3e9')}}
   c.restore();
  }else if(r.place==='campground'){let [x,y]=project(P(3.0,.16,9.1));for(let j=0;j<5;j++){let a=t*3+j;c.save();c.globalAlpha=.78;oval(x+sin(a)*3,y-9-j*2,4-j*.4,9+sin(a)*4,['#e5a65b','#edc475','#de7742'][j%3],null,0,sin(a)*.2);c.restore()}}
  else if(r.place==='hospital_ward'||r.place==='clinic'){let q=r.place==='clinic'?2.90:-2.1,zz=r.place==='clinic'?9.38:11.30,y=r.place==='clinic'?1.08:1.61;let A=project(P(q+.15,y,zz-.12));oval(A[0],A[1],1.2,1.2,sin(t*3)>0?'#b6e6a9':'#527f61')}
  else if(r.place==='garden'||r.place==='forest'){for(let j=0;j<2;j++){let x=(j?440:92)+sin(t*.85+j*2)*27,y=490+sin(t*1.4+j)*24;oval(x-2,y,2,3+2*abs(sin(13*t)), '#f2c474');oval(x+2,y,2,3+2*abs(sin(13*t)), '#f0b06b')}}
 }
 return {ids,has:id=>ids.includes(id),interiors,paint,motion,geometry:(r,fg=false)=>make(r,fg).faces,inspect:r=>{let a=make(r),b=make(r,true);return {objectGroups:a.props.length+b.props.length,faces:a.faces.length+b.faces.length}}};
})();
