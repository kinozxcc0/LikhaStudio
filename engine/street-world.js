// Phase 2 — procedural street meshes. 3D vertices projected onto cached Canvas plates.
// Y is height; positive Z is depth away from the camera. No external textures.
// The legacy actors remain a separate composited foreground layer.
const STREET_WORLD=(()=>{
 const ids=['baryo','city','alley','street_corner','roadside','bus_stop','jeepney_stop','terminal','town_plaza'];
 const C={f:640,h:3.6,horizon:335};
 const project=(p)=>[270+C.f*p[0]/p[2],C.horizon+C.f*(C.h-p[1])/p[2]];
 const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16));
 function tone(h,a){let v=rgb(h);return '#'+v.map(x=>Math.max(0,Math.min(255,Math.round(x*a))).toString(16).padStart(2,'0')).join('')}
 const avg=a=>a.reduce((n,p)=>n+p[2],0)/a.length;
 const P=(x,y,z)=>[x,y,z];
 const rand=(n)=>{let x=Math.sin(n*127.1+13.7)*43758.5453;return x-Math.floor(x)};
 class MeshScene{
  constructor(){this.faces=[];this.shadows=[];this.props=[];this.tag=""}
  mark(id){this.props.push(id);this.tag=id}
  face(points,col,edge=null,shade=1,normals=null,material=null){if(points.some(p=>p[2]<2))return;let a=points.map(project);let xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);if(Math.max(...xs)<-190||Math.min(...xs)>730||Math.max(...ys)<-25||Math.min(...ys)>985)return;
   this.faces.push({kind:'face',depth:avg(points),points:a.flat(),world:points,base:col,tag:this.tag,normals,material,col:tone(col,shade),edge});}
  stroke(a,b,col,width=.025){this.faces.push({kind:'line',world:[a,b],depth:avg([a,b]),points:[...project(a),...project(b)],col,w:Math.max(.55,C.f*width/avg([a,b]))})}
  text(str,x,y,z,h,col='#f4ebd4',width=3){this.faces.push({kind:'text',world:[x,y,z],depth:z,points:project([x,y,z]),str,col,h:C.f*h/z,w:C.f*width/z})}
  box(x,y,z,w,h,d,col){
   let a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;
   // Closed geometry gives the shadow and reflection passes actual occluders.
   this.face([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],col,null,.95);
   this.face([[a,t,e],[b,t,e],[b,t,f],[a,t,f]],col,null,1.12);
   this.face([[a,y,e],[a,t,e],[a,t,f],[a,y,f]],col,null,.77);
   this.face([[b,y,e],[b,t,e],[b,t,f],[b,y,f]],col,null,.86);this.face([[a,y,f],[a,t,f],[b,t,f],[b,y,f]],col,null,.83);
  }
  cylinder(x,y,z,r,h,col,n=10){
   let top=[];for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n,ax=x+r*cos(a),az=z+r*sin(a),bx=x+r*cos(b),bz=z+r*sin(b);top.push([ax,y+h,az]);
   this.face([[ax,y,az],[bx,y,bz],[bx,y+h,bz],[ax,y+h,az]],col,null,.78+.26*(.5+.5*cos(a-.5)),[[cos(a),0,sin(a)],[cos(b),0,sin(b)],[cos(b),0,sin(b)],[cos(a),0,sin(a)]])}
   this.face(top,col,null,1.13,top.map(()=>[0,1,0]));
  }
  ellipsoid(x,y,z,rx,ry,rz,col,n=10,m=5){
   let rings=Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>{let b=PI*j/m,a=TAU*i/n;return [x+rx*sin(b)*cos(a),y+ry*cos(b),z+rz*sin(b)*sin(a)]}));
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=TAU*(i+.5)/n,p=[rings[j][i],rings[j][(i+1)%n],rings[j+1][(i+1)%n],rings[j+1][i]];this.face(p,col,null,.78+.20*cos(PI*(j+.5)/m)+.10*cos(a-.6),p.map(v=>[(v[0]-x)/(rx*rx),(v[1]-y)/(ry*ry),(v[2]-z)/(rz*rz)]))}
  }
  shadow(x,z,rx,rz){this.shadows.push({x,z,rx,rz})}
  paintShadows(look){const side=look?.side||-1;for(const a of this.shadows){let p=project([a.x-side*.12,0,a.z]),scale=C.f/a.z;let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#26263455');g.addColorStop(.6,'#34303928');g.addColorStop(1,'#34303900');c.save();c.translate(...p);c.scale(a.rx*scale,a.rz*scale*.44);oval(0,0,1,1,g);c.restore()}}
  paint(){// Painter depth order; detail surfaces have physical depth offsets instead of coplanar duplicates.
   this.faces.sort((a,b)=>b.depth-a.depth);for(let a of this.faces){
    if(a.kind==='face')poly(a.points,a.col,a.edge,.55);
    else if(a.kind==='line')line(...a.points,a.col,a.w);
    else label(a.str,...a.points,a.h,a.col,a.w,'bold');
   }
  }
 }
 const floorFace=(a,b,col)=>{let p=[[-20,0,a],[20,0,a],[20,0,b],[-20,0,b]].map(project).flat();poly(p,col)};
 function pavement(kind,look){
  // Each floor strip owns a disjoint depth interval: no coplanar double floor.
  const rural=['baryo','roadside'].includes(kind),plaza=kind==='town_plaza',alley=kind==='alley';
  const ground=plaza?'#bba995':rural?'#d0b58c':'#b8b5a9';
  rect(-170,335,880,625,ground);
  floorFace(2.2,9.2,ground);
  if(plaza){floorFace(9.2,25,'#c7bba0')}
  else if(alley){floorFace(9.2,25,'#a79f91')}
  else{floorFace(9.2,9.55,'#8f8b7d');floorFace(9.55,12.9,rural?'#a99b85':'#777d7d');floorFace(12.9,13.22,'#b9aa95');floorFace(13.22,25,rural?'#ccb38d':'#bab6a9')}
  const front=plaza||alley?9.2:9.05;
  // Tile grid and wear painted in a single surface, not stacked meshes.
  if(!rural){for(let z=2.8;z<front;z+=.56){let a=project([-15,0,z]),b=project([15,0,z]);line(...a,...b,'#57564b32',1.25)}
   for(let x=-12;x<=12;x+=.62){let a=project([x,0,2.25]),b=project([x,0,front]);line(...a,...b,'#57564b2d',1.1)}}
  if(!plaza&&!alley){for(let x=-14;x<14;x+=1.7){let pts=[[x,0,11.12],[x+.82,0,11.12],[x+.82,0,11.23],[x,0,11.23]].map(project).flat();poly(pts,rural?'#eee0b7':'#f0e7ba')}}
  if(['city','street_corner','bus_stop'].includes(kind)){for(let j=0;j<6;j++){let x=-2.15+j*.48;poly([[x,0,9.64],[x+.28,0,9.64],[x+.28,0,12.72],[x,0,12.72]].map(project).flat(),'#e4dfc9')}}
  for(let i=0;i<460;i++){let xx=-160+rand(i*3+1)*870,yy=560+rand(i*3+2)*400;if(yy<590&&!rural)continue;let sz=.6+rand(i*3+3)*2.0;oval(xx,yy,sz,.5+sz*.2,i%3===0?'#f7ecd128':'#5e5a4b28')}
  // Foreground cracked grout and little scattered leaves; keep the caption centre clear.
  for(let i=0;i<16;i++){let xx=i%2?510+rand(i)*140:-70+rand(i)*110,yy=705+rand(i+42)*245;line(xx,yy,xx+9,yy+3,'#7a694e55',.8);oval(xx+11,yy+3,3,1.1,'#886e49',null,0,.4)}
 }
 function window3(M,x,y,z,w,h,night=false,barred=false){
  M.box(x,y-.055,z-.035,w+.16,h+.17,.10,'#f0dfbc');
  let original=M.tag;M.tag='window-glass';M.box(x,y,z-.11,w,h,.07,night?'#a99c68':'#7ba7b6');
  M.box(x-w*.23,y+.04,z-.16,w*.40,h*.90,.03,night?'#c3ad76':'#476e80');
  M.box(x+w*.24,y+.04,z-.16,w*.39,h*.90,.03,night?'#d6bf87':'#9dc3cc');
  M.tag=original;for(let q of [-.5,0,.5])M.box(x+q*w,y,z-.22,.052,h,.06,'#e2d6c4');
  M.box(x,y+h*.52,z-.20,w,.055,.06,'#e2d6c4');M.box(x,y+h,z-.22,w+.08,.05,.07,'#e2d6c4');M.box(x,y-.06,z-.24,w+.11,.07,.19,'#82664f');
  if(barred)for(let i=1;i<5;i++)M.box(x-w/2+w*i/5,y,z-.26,.026,h,.035,'#59534b');
  if(!night)M.stroke([x-w*.40,y+h*.88,z-.26],[x+w*.05,y+h*.49,z-.26],'#d6edf0',.025)
 }
 function sign(M,str,x,y,z,w,h,col='#375b60'){M.box(x,y,z,w,h,.10,'#b19a73');M.box(x,y+.04,z-.09,w-.12,h-.08,.09,col);M.text(str,x,y+h*.35,z-.155,h*.36,'#fff0d3',w*.88)}
 function roof(M,x,y,z,w,d,col){
  let tag=M.tag;M.tag='metal-roof';let e=z-d/2,f=z+d/2,a=x-w/2,b=x+w/2,ridge=y+.87;
  M.face([[a,y,e],[b,y,e],[x,ridge,e]],tone(col,.95));
  M.face([[a,y,e],[x,ridge,e],[x,ridge,f],[a,y,f]],col,null,1.08);M.face([[x,ridge,e],[b,y,e],[b,y,f],[x,ridge,f]],col,null,.83);
  M.box(x,y-.09,e-.02,w,.10,.14,'#e4ceb0');
  // corrugated galvanised roof channels in depth, not random overlay noise
  for(let j=0;j<9;j++){let q=j/9;M.stroke([a+w*q*.5,y+.87*q+.012,e-.015],[a+w*q*.5,y+.87*q+.012,f-.015],tone(col,.64),.025);M.stroke([b-w*q*.5,y+.87*q+.012,e-.015],[b-w*q*.5,y+.87*q+.012,f-.015],tone(col,.7),.025)}
  M.stroke([x,ridge+.025,e],[x,ridge+.025,f],tone(col,1.25),.06);M.box(x,y-.045,e-.055,w+.10,.065,.085,'#6b7775');M.cylinder(x+w*.47,y-1.10,e-.11,.035,1.08,'#87908b',10);M.tag=tag
 }
 function house(M,x,z,w,h,wall,roofCol,night,variant=0){
  M.mark('house-'+variant);const front=z-1.1;M.shadow(x,z,w*.65,1.35);
  M.tag=variant%3===1?'masonry-wall':'house-timber';M.box(x,0,z,w,h,2.2,wall);M.tag='house-'+variant;M.box(x,.04,z,w+.08,.24,2.25,'#938a72');roof(M,x,h,z,w+.42,2.55,roofCol);
  // timber/cement lines and aging in the facade
  for(let y=.45;y<h-.18;y+=variant%3===1?.47:.27)M.stroke([x-w/2+.035,y,front-.018],[x+w/2-.035,y,front-.018],tone(wall,.85),.018);
  M.box(x,0,front-.05,.79,1.81,.11,'#866448');M.box(x,0.06,front-.14,.61,1.68,.06,'#573f34');
  M.box(x,.25,front-.19,.47,.75,.04,'#8d6446');M.box(x,.97,front-.19,.47,.65,.04,'#8d6446');M.box(x+.21,.88,front-.25,.08,.08,.08,'#d9b775');
  for(let q of [-1,1]){window3(M,x+q*w*.31,1.05,front-.025,w*.25,.94,night,true);
  M.mark('window-awning');M.face([[x+q*w*.31-w*.16,2.17,front-.07],[x+q*w*.31+w*.16,2.17,front-.07],[x+q*w*.31+w*.18,2.06,front-.58],[x+q*w*.31-w*.18,2.06,front-.58]],roofCol,null,1,null,15);
  M.box(x+q*w*.31,1.02,front-.30,w*.29,.06,.20,'#9b8265');}
  if(variant===1){M.mark('porch-awning');M.face([[x-.85,2.45,front-.04],[x+.85,2.45,front-.04],[x+.92,2.21,front-.76],[x-.92,2.21,front-.76]],roofCol,null,1,null,15);for(let q of [-1,1])M.box(x+q*.81,0,front-.69,.06,2.21,.06,'#927451');}
  M.mark('doorstep');M.box(x,.03,front-.35,1.04,.14,.60,'#ae9b7f');M.box(x,.02,front-.68,1.15,.075,.38,'#9f9279');
  for(let j=0;j<7;j++){let xx=x-w*.44+rand(j+variant*77)*w*.86,yy=.28+rand(j+71)*.44;M.stroke([xx,yy,front-.025],[xx+.09,yy+.04,front-.025],tone(wall,.77),.014)}
 }
 function tower(M,x,z,w,h,col,night,variant=0){
  M.mark('building-'+variant);let d=2.8,f=z-d/2;M.shadow(x,z,w*.55,1.5);M.box(x,0,z,w,h,d,col);
  let floors=Math.max(2,Math.floor(h/1.05)),columns=Math.max(2,Math.floor(w/.8));
  for(let j=0;j<floors;j++){let yy=.45+j*(h-.65)/floors;for(let i=0;i<columns;i++){let xx=x-w/2+(i+.5)*w/columns;window3(M,xx,yy,f-.03,w/columns*.57,.54,night,false)}
   M.box(x,yy+.77,f-.016,w+.035,.055,.095,tone(col,.78))}
  M.box(x,h,z,w+.22,.19,d+.21,'#778283');M.box(x+w*.22,h+.19,z,.55,.55,.6,'#9a9e91');
  M.box(x,0,f-.14,.86,1.0,.21,'#596c70');
 }
 function blade(M,x,y,z,a,length,width,lean,col){
  // Curved leaf blade with midrib and paired surfaces, not an ellipsoid.
  let left=[],mid=[],right=[];for(let i=0;i<=7;i++){let u=i/7,d=length*lean*u,yy=y+length*(.96*u-.52*u*u),xx=x+d*cos(a),zz=z+d*sin(a),w=width*Math.pow(Math.sin(PI*u),.72);mid.push([xx,yy+.045*sin(PI*u),zz]);left.push([xx-w*sin(a),yy,zz+w*cos(a)]);right.push([xx+w*sin(a),yy,zz-w*cos(a)])}
  for(let i=0;i<7;i++){M.face([left[i],mid[i],mid[i+1],left[i+1]],col,null,1.03,null,3);M.face([mid[i],right[i],right[i+1],mid[i+1]],col,null,.88,null,3)}
  for(let i=0;i<6;i++)M.stroke(mid[i],mid[i+1],tone(col,1.23),.005)
 }
 function plant(M,x,z,s=1,flower=false){
  M.mark(flower?'flower-pot':'potted-plant');M.shadow(x,z,.46*s,.34*s);
  // Tapered terracotta vessel with lip, dark soil and unglazed rings.
  let rings=[.19,.215,.265,.30].map((r,i)=>Array.from({length:20},(_,j)=>[x+r*s*cos(j*TAU/20),(.03+i*.13)*s,z+r*s*sin(j*TAU/20)]));
  for(let i=0;i<3;i++)for(let j=0;j<20;j++){let k=(j+1)%20;M.face([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],'#ab674b',null,.87+.13*cos(j*TAU/20),[[cos(j*TAU/20),-.14,sin(j*TAU/20)],[cos(k*TAU/20),-.14,sin(k*TAU/20)],[cos(k*TAU/20),-.14,sin(k*TAU/20)],[cos(j*TAU/20),-.14,sin(j*TAU/20)]],6)}
  M.cylinder(x,.39*s,z,.32*s,.065*s,'#c68b65',24);M.cylinder(x,.455*s,z,.265*s,.012*s,'#594735',24);
  M.tag='leaf';for(let j=0;j<19;j++){let a=j*2.399+rand(j+6)*.23,len=(.51+rand(j+2)*.45)*s,ww=(.064+rand(j+4)*.055)*s;blade(M,x+(j%3-1)*.04*s,.45*s,z,a,len,ww,.44+rand(j+8)*.73,['#355c34','#547b3c','#719b4d','#395f42'][j%4])}
  if(flower){for(let j=0;j<3;j++){let a=j*2.4,xx=x+.19*s*cos(a),zz=z+.19*s*sin(a),yy=(.89+j*.08)*s;M.stroke([x,.45*s,z],[xx,yy,zz],'#56763e',.016*s);for(let q=0;q<5;q++)M.ellipsoid(xx+.045*s*cos(q*TAU/5),yy+.035*s*sin(q*TAU/5),zz,.043*s,.033*s,.025*s,['#db826b','#e0b465','#e5d8b1'][j],10,6);M.ellipsoid(xx,yy,zz-.026*s,.025*s,.025*s,.018*s,'#d5a44d',10,5)}}
 }
 function branch(M,a,b,r1,r2,col,n=9){
  let d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d)||1,dn=d.map(v=>v/len),ref=Math.abs(dn[1])>.92?[1,0,0]:[0,1,0];
  let cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],u=cross(dn,ref),l=Math.hypot(...u)||1;u=u.map(v=>v/l);let v=cross(dn,u);
  const normal=t=>u.map((x,i)=>x*cos(t)+v[i]*sin(t)),pt=(p,r,t)=>p.map((x,i)=>x+r*normal(t)[i]);
  for(let i=0;i<n;i++){let t=i*TAU/n,k=(i+1)*TAU/n;M.face([pt(a,r1,t),pt(a,r1,k),pt(b,r2,k),pt(b,r2,t)],col,null,1,[normal(t),normal(k),normal(k),normal(t)],1)}
 }
 function tree(M,x,z,h=3.5){
  M.mark('tree');M.shadow(x,z,1.3,.82);M.tag='trunk';let seed=Math.floor((x+30)*117+z*19),dx=(rand(seed)-.5)*.38,place=[x,0,z],fork=[x+dx,h*.57,z];
  branch(M,place,fork,h*.047,h*.026,'#73543a',12);
  for(let i=0;i<6;i++){let a=i*TAU/6;branch(M,[x+.65*cos(a),.02,z+.57*sin(a)],[x,.30,z],.025,h*.032,'#74543a',8)}
  for(let i=0;i<6;i++){let a=i*2.4+rand(seed+i),r=h*(.13+rand(i+seed+4)*.13),yy=h*(.73+rand(i+seed+17)*.23),tip=[x+dx+r*cos(a),yy,z+r*sin(a)];branch(M,fork,tip,h*.022,h*.009,'#75593d',9);M.tag='foliage';
   for(let j=0;j<7;j++){let aa=j*2.4,rr=h*(.07+rand(seed+i*7+j)*.08),cx=tip[0]+rr*cos(aa),cy=tip[1]+(rand(j+77+seed)-.25)*h*.20,cz=tip[2]+rr*sin(aa);
    M.ellipsoid(cx,cy,cz,h*(.075+rand(j+18)*.052),h*(.07+rand(j+33)*.05),h*(.075+rand(j+47)*.045),['#355c30','#507c35','#739745','#496d34','#608b3b'][(j+i)%5],11,6);
    for(let k=0;k<2;k++)blade(M,cx,cy,cz,aa+k*2.,h*.12,h*.022,.88,['#4f813c','#759e48','#447337'][(j+k)%3]);}
   M.tag='trunk'
  }
 }
  function fence(M,x,z,w,style='bamboo'){
  M.mark('fence');let col=style==='bamboo'?'#c09c62':'#8a9190';for(let j=0;j<=Math.floor(w/.17);j++){let xx=x-w/2+j*.17,h=.85+rand(j)*.11;M.box(xx,0,z,.095,h,.09,col);M.stroke([xx+.02,.18,z-.065],[xx+.02,h-.04,z-.065],tone(col,.79),.012)}
  for(let y of [.25,.72])M.box(x,y,z+.055,w,.075,.12,tone(col,.69));
 }
 function bench(M,x,z,w=1.7){M.mark('bench');M.shadow(x,z,w*.6,.52);for(let side of [-1,1]){M.box(x+side*w*.37,0,z,.11,.48,.48,'#536568');M.box(x+side*w*.37,.42,z+.23,.10,.55,.10,'#536568')}
  for(let j=0;j<4;j++)M.box(x,.48,z-.21+j*.14,w,.075,.12,'#9e744f');
  for(let j=0;j<2;j++)M.box(x,.68+j*.16,z+.24,w,.12,.065,'#9e744f')
 }
 function bin(M,x,z){M.mark('bin');M.shadow(x,z,.38,.31);M.cylinder(x,0,z,.25,.68,'#5e7970');M.cylinder(x,.66,z,.28,.09,'#3d615b');M.text('BASURA',x,.37,z-.28,.09,'#f2e9cf',.43)}
 function pole(M,x,z,h=4.4,kind='lamp'){
  M.mark(kind);M.shadow(x,z,.16,.21);M.cylinder(x,0,z,.08,h,'#77796d',8);M.cylinder(x,0,z,.15,.19,'#8e9184');
  if(kind==='utility'){M.box(x,h-.42,z,1.05,.09,.09,'#6d6354');for(let q of [-.42,0,.42])M.cylinder(x+q,h-.40,z,.065,.15,'#c7bba3')}
  else{M.box(x+.22,h-.10,z,.51,.075,.09,'#6b7776');M.box(x+.45,h-.17,z,.28,.13,.24,'#515b5d');M.box(x+.45,h-.19,z,.23,.032,.19,'#e9db9b')}
 }
 function wires(M,x1,x2,z,h){for(let j=0;j<3;j++){let last;for(let i=0;i<=20;i++){let q=i/20,p=[mix(x1,x2,q),h-j*.10-.34*sin(q*PI),z+.09*j];if(last)M.stroke(last,p,'#56564b',.027);last=p}}}
 function waiting(M,x,z,title,col='#437a77'){
  M.mark('waiting-shed');M.shadow(x,z,1.8,.85);
  M.box(x,.02,z,3.25,.15,1.15,'#b5ab94');
  for(let xx of [-1.42,1.42])for(let zz of [-.47,.47])M.box(x+xx,.15,z+zz,.13,2.35,.13,'#6e7771');
  M.box(x,2.47,z,3.47,.13,1.53,col);M.box(x,2.61,z-.52,3.48,.085,.38,tone(col,1.26));M.box(x,2.40,z-.76,3.48,.15,.10,tone(col,.72));
  M.box(x,.21,z+.48,3.08,1.95,.09,'#d5dfd6');for(let xx of [-1.25,0,1.25])M.box(x+xx,.33,z+.40,.065,1.75,.10,'#647f7c');
  bench(M,x,z+.20,2.4);sign(M,title,x,2.12,z-.88,2.77,.36,col);
 }
 function board(M,x,z,title,sub){M.mark('route-board');M.box(x,0,z,.10,1.73,.10,'#647473');sign(M,title,x,1.31,z-.10,1.05,.38,'#436e80');sign(M,sub,x,.96,z-.11,1.05,.25,'#846946')}
 function crate(M,x,z,col='#a87e50'){
  M.mark('crate');M.shadow(x,z,.42,.33);M.box(x,0,z,.66,.38,.55,col);
  for(let i=0;i<3;i++)M.box(x,.07+i*.11,z-.29,.69,.065,.04,tone(col,1.16));
  for(let q of [-1,1])M.box(x+q*.30,.03,z-.32,.06,.34,.05,tone(col,.70))
 }
 function cart(M,x,z){M.mark('fishball-cart');M.shadow(x,z,1,.50);M.box(x,.35,z,1.4,.56,.82,'#c29b67');M.box(x,.92,z,1.54,.08,.90,'#efd3a4');
  for(let q of [-1,1]){M.ellipsoid(x+q*.49,.21,z-.46,.19,.20,.075,'#4a4b48',12,4);M.ellipsoid(x+q*.49,.21,z-.54,.08,.08,.018,'#a5aaa1',9,3);M.box(x+q*.63,.99,z,.07,.84,.07,'#8a765a')}
  M.box(x,1.81,z,1.60,.10,.91,'#b95d4e');sign(M,'FISHBALL',x,1.49,z-.50,1.48,.27,'#a54f42');
  for(let q of [-1,0,1]){M.cylinder(x+q*.40,1.00,z-.10,.15,.075,'#a6aca0');for(let j=0;j<4;j++)M.ellipsoid(x+q*.40+(j%2-.5)*.11,1.09,z-.13+Math.floor(j/2)*.09,.052,.04,.05,'#e4bb73',6,3)}
  M.cylinder(x+.48,1.00,z+.23,.065,.27,'#b46f47')
 }
 function vehicle(M,x,z,kind,color,angle=0){
  M.mark(kind);let w=kind==='bus'?3.65:kind==='jeepney'?3.05:kind==='truck'?3.1:2.05,d=kind==='bus'?1.12:.86,h=kind==='bus'?1.62:kind==='jeepney'?1.26:.86;
  M.shadow(x,z,w*.57,d*.68);
  M.box(x,.25,z,w,h*.53,d,color);M.box(x-.13,.25+h*.53,z,w-.36,h*.46,d*.91,color);
  M.box(x-.13,.25+h*.95,z,w-.28,.085,d*.95,tone(color,1.24));
  const nf=kind==='bus'?5:kind==='jeepney'?4:2,ww=(w-.65)/nf;
  for(let j=0;j<nf;j++){let xx=x-w/2+.27+(j+.5)*ww;M.box(xx,.28+h*.56,z-d*.465,ww*.79,h*.28,.035,'#365a66');M.box(xx,.30+h*.58,z-d*.49,ww*.68,h*.25,.025,'#9bc8ce');M.stroke([xx-ww*.25,.33+h*.80,z-d*.515],[xx+ww*.13,.33+h*.63,z-d*.515],'#d7edf0',.018)}
  for(let q of [-1,1]){M.ellipsoid(x+q*(w*.34),.23,z-d*.54,.225,.225,.105,'#34383a',12,5);M.ellipsoid(x+q*(w*.34),.23,z-d*.64,.10,.10,.018,'#b3b9b5',10,3)}
  M.box(x,.27,z-d*.52,w-.08,.075,.045,'#bcc0b5');M.box(x,.48,z-d*.54,w-.15,.08,.045,kind==='jeepney'?'#e9ca78':tone(color,.76));
  M.box(x+w/2-.16,.52,z-d*.54,.15,.12,.06,'#f2d89b');M.box(x-w/2+.15,.52,z-d*.54,.12,.11,.06,'#a74e45');
  if(kind==='jeepney')M.text('PUJ • BAYAN',x,.58,z-d*.56,.10,'#253e46',w*.8)
 }
 function laundry(M,x,z,w){M.mark('laundry-line');M.stroke([x-w/2,4.3,z],[x+w/2,4.3,z],'#4e524c',.035);for(let i=0;i<7;i++){let xx=x-w/2+(i+.5)*w/7;M.face([[xx-.18,4.28,z-.018],[xx+.18,4.28,z-.018],[xx+.23,3.67+(i%2)*.13,z-.06],[xx-.19,3.67+(i%2)*.13,z-.06]],['#d7a66d','#82a8a0','#c9766e','#e0d9bf'][i%4]);M.box(xx-.12,4.28,z-.04,.035,.06,.04,'#765b43')}}
 function monument(M,x,z){M.mark('monument');M.shadow(x,z,1.2,.78);M.box(x,0,z,1.67,.18,1.45,'#a3a49a');M.box(x,.18,z,1.35,.18,1.16,'#c9c3ad');M.box(x,.36,z,.95,1.1,.81,'#b5ad96');M.box(x,1.46,z,1.14,.17,.93,'#d1cbb6');M.box(x,1.63,z,.39,.76,.32,'#778c7e');M.ellipsoid(x,2.52,z,.21,.24,.21,'#788a7c');M.box(x-.25,1.89,z,.15,.44,.19,'#788a7c');M.box(x+.26,1.94,z,.15,.35,.19,'#788a7c');sign(M,'BAYAN',x,.73,z-.46,.76,.25,'#716c58')}
 function fountain(M,x,z){M.mark('fountain');M.shadow(x,z,1.35,1.02);M.cylinder(x,0,z,1.08,.32,'#a0a8a0',18);M.cylinder(x,.32,z,.94,.05,'#65a5ae',32);if(M.faces.length)M.faces.at(-1).material=7;M.cylinder(x,.36,z,.13,.63,'#9baca7',10);M.cylinder(x,.81,z,.45,.10,'#b6c0b2',14);M.cylinder(x,.92,z,.34,.02,'#84bdc3',24);if(M.faces.length)M.faces.at(-1).material=7}
 function booth(M,x,z,title,col){M.mark('ticket-booth');M.shadow(x,z,1,.8);M.box(x,0,z,1.6,2.20,1.1,'#d2bda0');M.box(x,2.20,z,1.8,.15,1.28,col);M.box(x,.88,z-.60,1.21,.87,.12,'#466469');M.box(x,.98,z-.68,1.03,.65,.05,'#9ab7b7');M.box(x,.87,z-.74,1.36,.12,.3,'#9a7652');sign(M,title,x,1.84,z-.65,1.47,.29,col)}
 function trafficLight(M,x,z){M.mark('traffic-light');M.cylinder(x,0,z,.075,3.82,'#717e79');M.box(x,3.02,z,.32,.68,.20,'#41494b');for(let j=0;j<3;j++)M.ellipsoid(x,3.16+j*.19,z-.13,.105,.085,.029,['#57936d','#d5b56d','#ad5e55'][j],8,4)}
 function flags(M,x1,x2,z,h){M.mark('bunting');let last;
  for(let j=0;j<=20;j++){let q=j/20,p=[mix(x1,x2,q),h-.35*sin(q*PI),z];if(last){M.stroke(last,p,'#77675b',.024);if(j%2){let col=['#c76d56','#e1bb66','#58928b','#e8ddbe'][j%4];M.face([last,p,[(last[0]+p[0])/2,p[1]-.32,z-.04]],col)}}last=p}}
 function make(r,foreground=false){
  const M=new MeshScene(),id=r.place,n=r.light==='night';
  if(foreground){plant(M,-1.75,4.55,.65,true);plant(M,1.77,4.70,.82,false);if(['city','bus_stop','terminal','jeepney_stop'].includes(id))bin(M,2.50,5.3);else if(id==='baryo')crate(M,-2.40,5.1);return M}
  // Actual authored mesh placements per ID; generic repeated geometry is varied by location.
  if(id==='baryo'){
   for(let i=0;i<5;i++){let x=-11+i*5.3;tree(M,x,22.5+(i%2)*1.5,6.4+(i%3)*.48);}
   house(M,-4.25,14.7,3.65,4.15,'#e0b788','#a7604d',n,0);house(M,0,17.5,3.85,3.65,'#e2c49a','#8b9c80',n,1);house(M,4.1,15.6,3.55,4.45,'#c8a98d','#5e8a89',n,2);
   tree(M,-5.8,17,6.0);tree(M,5.8,18,6.2);fence(M,-3.45,13.7,3.2);fence(M,3.45,13.7,3.2);plant(M,-2.55,13.1,1.1,true);plant(M,3.3,13.0,1);crate(M,-5,13);pole(M,-5.8,13,5.2,'utility');pole(M,5.8,13,5.2,'utility');wires(M,-5.8,5.8,13,4.98);board(M,2.1,13.0,r.signboard||'PUROK 3','BARYO');bench(M,4.6,13.1,1.35);bin(M,-4.6,13.0);
  }else if(id==='city'){
   tower(M,-5.7,20,4.7,7.8,'#8eaaa8',n,0);tower(M,-.7,22.0,4.4,8.7,'#adad9b',n,1);tower(M,4.6,20.2,4.6,7.3,'#a6b9bb',n,2);tower(M,8.7,24,3.6,9.5,'#a3abb6',n,3);
   booth(M,-3.35,14.0,'NEWS', '#65847e');bench(M,3.7,13.6);bin(M,4.55,13.55);plant(M,-5.0,13.3,1.1,true);plant(M,1.5,13.4,1.1);pole(M,-4.8,13,4.5);pole(M,4.8,13,4.5);trafficLight(M,-3.3,12.9);board(M,3.2,12.85,r.signboard||'CITY CENTER','BUS ROUTE');vehicle(M,5.4,11.9,'car','#9f695c');
  }else if(id==='alley'){
   house(M,-3.4,12.6,3.0,5.0,'#c28b72','#9b7864',n,1);house(M,3.4,12.9,3.1,5.2,'#bcbca2','#6e8f8a',n,2);house(M,0,22,3.9,3.0,'#d1b893','#ba775b',n,3);
   house(M,-5.5,18,3,4.1,'#d2b693','#65877a',n,4);house(M,5.4,18,3.0,4.2,'#c69c7d','#9b7961',n,5);laundry(M,0,13.75,4.5);
   pole(M,-3.1,15,4.8,'utility');pole(M,3.5,15,4.8,'utility');wires(M,-3.1,3.5,15,4.7);plant(M,-2.33,11.4,.95);plant(M,2.26,11.4,1.0,true);crate(M,-2.7,10.8);bin(M,2.9,11.1);bench(M,3.6,14.4,1.1);board(M,-1.8,15,r.signboard||'ESKINITA','DAAN');
  }else if(id==='street_corner'){
   house(M,-4.0,16,3.8,4.6,'#d0b28c','#a56854',n,0);tower(M,3.5,18,4.5,5.5,'#9eafaa',n,1);booth(M,-.6,15.6,'SARI-SARI','#567b70');cart(M,-2.78,13.1);
   pole(M,-5.2,15,4.9,'utility');pole(M,5.6,15,4.9,'utility');wires(M,-5.2,5.6,15,4.65);trafficLight(M,3.8,13);board(M,2.6,13,r.signboard||'KANTO','TAWIRAN');bench(M,4.4,13.7);tree(M,6.0,19,4.9);plant(M,-4.4,13.8,1,true);bin(M,3.6,14.6);crate(M,-1.7,13.5);vehicle(M,4.2,11.7,'car','#629394');
  }else if(id==='roadside'){
   tree(M,-5.5,17,6.1);tree(M,-2.6,20,5.8);tree(M,3.8,18,6.4);tree(M,7,18,6.7);house(M,4.8,18.5,3.3,2.9,'#d8b888','#87957a',n,1);
   if(/fishball/i.test(r.signboard||'')){cart(M,-1.5,14.2)}else waiting(M,-1.5,14.2,r.signboard||'WAITING SHED','#527f78');fence(M,4.6,15.6,3.8);plant(M,-3.45,13.25,1.2,true);plant(M,2.05,13.5,1.2);board(M,1.2,13.3,'BAYAN','2 KM');pole(M,4.2,13.5,4.8,'utility');pole(M,-5.8,15.2,4.8,'utility');wires(M,-5.8,4.2,15.2,4.6);bin(M,-3.4,14);crate(M,3.8,13.5);bench(M,4.6,14.4,1.3);
  }else if(id==='bus_stop'||id==='jeepney_stop'){
   const bus=id==='bus_stop';tower(M,-4.7,20,4.7,6.0,bus?'#9caaa4':'#c2b39b',n,0);house(M,4.3,17.7,3.9,4.25,'#d7bd97','#748c81',n,1);tree(M,6,18.5,5.0);
   waiting(M,-1.75,14.1,r.signboard||(bus?'BUS STOP':'JEEPNEY STOP'),bus?'#537c87':'#68866b');board(M,1.0,13.2,bus?'ROUTE 02':'PUJ ROUTE',bus?'BAYAN • CITY':'MARKET • BAYAN');vehicle(M,3.15,11.8,bus?'bus':'jeepney',bus?'#568487':'#b7954f');
   pole(M,-4.6,13.2,4.4);pole(M,5.35,13.5,4.4);bench(M,4.1,13.7);bin(M,-3.9,13.4);plant(M,-4.65,14.25,1.0,true);plant(M,2.15,13.5,1.0);crate(M,4.7,14.25);booth(M,5.2,15.0,bus?'FARE':'DISPATCH','#778980');if(!bus)cart(M,-5.6,14.4);
  }else if(id==='terminal'){
   tower(M,-5.8,23,5.0,6.6,'#a3a9a3',n,0);tower(M,5.8,23,5.0,6.1,'#a4b0ad',n,1);M.mark('terminal-canopy');M.box(0,.05,15.7,10.5,.16,1.8,'#b9b3a1');for(let x of [-4.6,-1.6,1.6,4.6])M.box(x,.21,15.3,.20,3.26,.18,'#69817f');
   M.box(0,3.47,15.7,10.7,.20,2.3,'#688e8a');M.box(0,3.38,14.46,10.7,.19,.14,'#426b6c');sign(M,r.signboard||'BAYAN TERMINAL',0,2.96,14.32,4.8,.52,'#426b6c');booth(M,-3.7,15.0,'TICKET','#5d817d');booth(M,3.7,15.0,'INFORMATION','#6c897d');
   bench(M,-1.5,15.1,2.0);bench(M,1.3,15.1,2.0);board(M,-2.3,13.3,'BAY 01','DEPARTURES');board(M,2.3,13.3,'BAY 02','ARRIVALS');vehicle(M,4.65,11.9,'bus','#78999a');vehicle(M,-4.6,12,'jeepney','#c39355');bin(M,-4.45,13.65);bin(M,4.4,13.65);plant(M,.35,14.3,1.2,true);pole(M,-5.4,13,4.5);pole(M,5.4,13,4.5);
  }else if(id==='town_plaza'){
   tower(M,-5.0,23.4,4.7,5.2,'#d2c2a6',n,0);tower(M,5.0,23.4,4.7,5.2,'#bfc1ac',n,1);tree(M,-4.3,15.5,5.3);tree(M,4.35,15.5,5.1);tree(M,0,25,6.1);
   monument(M,0,16.9);fountain(M,-3.0,13.15);bench(M,3.4,12.5);bench(M,-4.65,12.6);plant(M,-1.5,14.6,1.3,true);plant(M,1.5,14.6,1.3,true);bin(M,4.0,12.6);pole(M,-4.5,12.8,4.2);pole(M,4.5,12.8,4.2);board(M,2.9,15,r.signboard||'TOWN PLAZA','PARK');flags(M,-4.5,4.5,13.3,4.05);fence(M,0,20,4.0,'metal');
  }
  // Sidewalk border props occupy the middle layer, separate from actors' walkable centre.
  if(['baryo','roadside','town_plaza'].includes(id)){
   for(let q of [-1,1])for(let i=0;i<8;i++){let x=q*(2.7+rand(i*11+3)*1.9),z=6.7+i*.65;M.mark('grass-tuft');for(let j=0;j<5;j++)blade(M,x+(rand(j+i*13)-.5)*.18,.006,z+(rand(j+i*17)-.5)*.17,j*2.4,.12+rand(i+j)*.14,.011+rand(i*19+j)*.011,.55,['#5e753b','#80944a','#527038'][j%3]);}
   for(let side of [-1,1]){for(let i=0;i<4;i++){let x=side*(2.60+i*.13),z=8.4+i*.83;M.mark('grass-tuft');for(let j=0;j<9;j++){let a=j*2.4,xx=x+(rand(j+i*19)-.5)*.19,zz=z+(rand(j+7+i*19)-.5)*.19;blade(M,xx,.008,zz,a,.15+rand(j+i)*.24,.010+rand(j+14)*.018,.38+rand(j+8)*.4,['#5a763a','#7b9446','#46693e'][j%3])}}}}
  else{plant(M,-2.58,7.7,.72,true);plant(M,2.61,7.9,.89,false);}
  return M
 }
 function groundMesh(id){
  const M=new MeshScene(),rural=['baryo','roadside'].includes(id),plaza=id==='town_plaza',alley=id==='alley',g=plaza?'#bba995':rural?'#bfa27a':'#b8b5a9';
  const strip=(a,b,col,mat=9)=>{M.face([[-20,0,a],[20,0,a],[20,0,b],[-20,0,b]],col,null,1,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],mat)};
  strip(2.2,9.2,g);if(plaza||alley)strip(9.2,33,plaza?'#c7bba0':'#a79f91');else{strip(9.2,9.55,'#8f8b7d');strip(9.55,12.9,rural?'#817b70':'#6e7474',10);strip(12.9,13.22,'#b9aa95');strip(13.22,33,rural?'#c3a67d':'#bab6a9')}
  if(!plaza&&!alley)for(let x=-14;x<14;x+=1.7)M.face([[x,.009,11.12],[x+.82,.009,11.12],[x+.82,.009,11.23],[x,.009,11.23]],'#e4d8ad',null,1,null,12);
  if(!rural){for(let z=2.8;z<9.15;z+=.56)M.stroke([-15,.008,z],[15,.008,z],'#8d867a',.012);for(let x=-12;x<=12;x+=.62)M.stroke([x,.008,2.25],[x,.008,9.05],'#8d867a',.009)}
  if(['city','street_corner','bus_stop'].includes(id))for(let j=0;j<6;j++){let x=-2.15+j*.48;M.face([[x,.013,9.64],[x+.28,.013,9.64],[x+.28,.013,12.72],[x,.013,12.72]],'#e4dfc9',null,1,null,12)}
  // Raised, bevel-like curb with actual thickness, non-coplanar markings.
  if(!plaza&&!alley){M.mark('curb');for(let x=-12;x<12;x+=1.0){M.box(x,.004,9.34,.97,.07,.23,'#b2aa95');M.box(x,.004,13.05,.97,.075,.23,'#bfb29b')}}
  return M.faces
 }
 function paint(r,look,fg=false){let M=make(r,fg);if(!fg){rect(-170,335,880,625,look.horizon);if(!REAL_WORLD.render([...groundMesh(r.place),...M.faces],look,false)){pavement(r.place,look);M.paintShadows(look);M.paint()}}else{M.paintShadows(look);if(!REAL_WORLD.render(M.faces,look,false))M.paint()}if(fg&&look.opacity){c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=look.opacity;rect(-170,0,880,960,look.tint);c.restore()}return {count:M.props.length,faces:M.faces.length}}
 // Dynamic 3D vehicle moves within the far lane; no per-frame rebuilding of static world.
 function motion(r,t,look){if(r.camera==='feet'||r.camera==='phone_screen'||r.camera==='object')return;let M=new MeshScene(),u=(t-r.start);
  if(['city','street_corner','roadside','bus_stop','jeepney_stop','terminal'].includes(r.place)){
   // Respect explicit vehicles; don't add a second traffic vehicle to the scene.
   if(!r.vehicles?.length){let x=((u*.78+1.2)%14)-7;vehicle(M,x,11.55,r.place==='jeepney_stop'?'jeepney':'car',r.place==='jeepney_stop'?'#b69c52':'#a27e67')}
  }else if(r.place==='baryo'||r.place==='alley'||r.place==='town_plaza'){
   // Moving small pennants at the rim; projection places them away from cast.
   let xx=-4.5,zz=13.8,yy=4.35;
   for(let j=0;j<7;j++){let x=xx+j*.32,h=yy-.09*sin(j*.4);M.face([[x,h,zz],[x+.26,h,zz],[x+.13,h-.26,zz+.09*sin(t*1.5+j)]],['#cd7961','#dfbc73','#7da49a'][j%3])}
   M.stroke([xx,yy,zz],[xx+2.1,yy-.09,zz],'#6b6659',.025)
  }
  M.paintShadows(look);M.paint();
  // The dispatcher and ticket queue use the existing approved vector rig, not a new character style.
  if(r.layout.length<=4&&['jeepney_stop','terminal'].includes(r.place)){
   const backgroundPerson=(id,x,y,action,phase)=>{const d=APPROVED_DESIGNS[id];drawApprovedActor({approvedDesign:id,name:'__background',skin:d.skin,hair:d.hair,cloth:d.shirt,hem:d.bottom||'#344957',action,emotion:'calm',phase},x,y,.25,{...r,speaker:'Narrator'},t,0,0)};
   if(r.place==='jeepney_stop')backgroundPerson('casual_male',79,501,'wave',1);
   else{backgroundPerson('basic_tee',76,495,'idle',1);backgroundPerson('bob_female',110,492,'idle',2);backgroundPerson('casual_male',145,489,'idle',3)}
  }
 }
 return {mesh:{MeshScene,project,tone,rand,window3,plant,crate,bench,sign,tree,blade,branch,house,roof,fence,vehicle,board,bin,pole},ids,has:id=>ids.includes(id),paint,motion,geometry:(r,fg=false)=>fg?make(r,true).faces:[...groundMesh(r.place),...make(r).faces],inspect:r=>{let m=make(r);return {objectGroups:m.props.length,objects:m.props,faces:m.faces.length}}};
})();
