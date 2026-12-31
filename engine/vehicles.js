// Phase 9 individual perspective vehicle art. Wheel contact at y; movement is scene-relative.
function vehicleMotion(v,t,r){
 const id=v.type||v,k=v.scale??({jeepney:.83,tricycle:.73,bus:.88,car:.73,truck:.85,ambulance:.76,bicycle:.64,motorcycle:.67,boat:.77,van:.79}[id]||.8);
 const dir=v.direction==='left'||v.direction===-1?-1:1,moving=['drive','ride','sail','move'].includes(v.move),distance=moving?Math.min(210,Math.max(42,(r?.seconds||4)*30)):0;
 const progress=clamp01(t/Math.max(.5,r?.seconds||4)),travel=distance*progress,x=(v.x??120)+dir*travel,y=v.y??(id==='boat'?626:['baryo','city','alley','street_corner','roadside','bus_stop','jeepney_stop','terminal'].includes(r?.place)?550:622);
 return {id,k,dir,x,y,travel}
}
function drawVehicle(v,t,r){
 const {id,k,dir,x,y,travel}=vehicleMotion(v,t,r),E='#3d3b38',glass='#a7c6cd',trim='#c6cec8';
 let col={jeepney:'#c19a58',tricycle:'#53868d',bus:'#4c8882',ambulance:'#f4efdf',truck:'#718ca6',boat:'#b48554',car:'#b96554',van:'#809da6',bicycle:'#548f90',motorcycle:'#9e6256'}[id];
 const G=(a,b,A,B,...colors)=>grad(a,b,A,B,...colors);
 if(id!=='boat')oval(x,y+1,(id==='bus'||id==='truck'||id==='jeepney'?99:72)*k,6*k,'#302b2a2d');
 at(x,y,()=>{
 c.scale(dir,1);
 function wheel(X,R=16){const cy=-R;oval(X,cy,R,R,'#363a3b',E,1.8);oval(X,cy,R*.62,R*.62,'#7d8c8e','#535e60',1.5);at(X,cy,()=>{for(let j=0;j<6;j++)line(0,0,cos(j*TAU/6)*R*.49,sin(j*TAU/6)*R*.49,'#c4cfcc',1.3)},travel/(k*R));oval(X,cy,R*.17,R*.17,'#485558')}
 function box(X,Y,w,h,d,color=col){poly([X,Y,X+d,Y-d,X+w+d,Y-d,X+w,Y],shadeColor(color,.2),E,1.5);poly([X+w,Y,X+w+d,Y-d,X+w+d,Y+h-d,X+w,Y+h],shadeColor(color,-.18),E,1.5);rect(X,Y,w,h,G(X,Y,X,Y+h,shadeColor(color,.12),color,shadeColor(color,-.14)),5,E,1.8)}
 function pane(X,Y,w,h){rect(X,Y,w,h,G(X,Y,X,Y+h,'#c0d5d5','#618c9b'),2,E,1.1);poly([X+2,Y+2,X+w*.44,Y+2,X+4,Y+h-3,X+2,Y+h-3],'#f4ffff32')}
 function light(X,Y,C='#e8d5a2'){rect(X,Y,8,6,C,2,E,.7)}
 if(id==='boat'){c.translate(0,Math.sin(t*2)*2);path('M-78 -17Q-24 -12 75 -21L55 -1Q0 15 -55 0Z',G(-70,-20,70,5,'#d3b07a','#946640'),E,2);path('M-75 -16Q0 -3 69 -17',null,'#f2d6a8',2);line(-42,-13,-60,-4,'#6d5138',3);line(36,-13,58,-5,'#6d5138',3);for(let d of [-1,1]){line(-52,-3,-58,d*8+8,'#9c7951',2);line(52,-3,58,d*8+8,'#9c7951',2);line(-70,d*5+12,66,d*5+12,'#d0ad78',3)}line(-17,-16,-17,-55,'#886b4d',3);poly([-17,-54,21,-24,-17,-21],'#e4ddc9',E,1.2);line(-19,-24,22,-24,'#715e46',2);for(let j=0;j<3;j++)line(-77-j*7,10+j*4,-42-j*9,10+j*4,'#d9e6df8a',1.6);return}
 if(id==='bicycle'||id==='motorcycle'||id==='tricycle'){
  let motor=id!=='bicycle',tri=id==='tricycle',X1=-36,X2=39,R=motor?17:21;
  wheel(X1,R);wheel(X2,R);
  path('M-36 '+(-R)+'L-8 -51L8 '+(-R)+'L-36 '+(-R)+'L24 -51L39 '+(-R)+'M-8 -51H24',null,col,motor?6:4);line(24,-51,30,-60,E,3);line(30,-60,43,-61,E,3);line(-19,-53,-2,-53,E,5);
  if(motor){furTank();rect(-12,-35,23,20,'#77858a',4,E,1.4);for(let j=0;j<3;j++)line(-8,-30+j*5,6,-30+j*5,'#c1c8c4',1);line(2,-17,-28,-12,'#899a9e',3.5);light(37,-45);rect(-32,-35,13,4,'#b05e4d',1)}
  else{oval(8,-R,6,6,null,E,1.5);line(8,-R,15,-R+7,E,2);line(11,-R+7,20,-R+7,E,2)}
  if(tri){box(-63,-57,45,38,8,col);pane(-56,-51,29,18);box(-67,-65,52,9,7,'#b4b39d');rect(-61,-22,44,6,'#54626a',2,E,1);wheel(-48,15);light(-24,-33)}
  function furTank(){oval(10,-44,20,10,G(-10,-53,30,-34,shadeColor(col,.23),col,shadeColor(col,-.16)),E,1.7)}
  return
 }
 if(id==='jeepney'){
  box(-94,-51,172,38,10,col);box(-97,-75,150,26,9,'#c1c6bf');for(let j=0;j<4;j++)pane(-89+j*33,-70,28,18);
  box(54,-52,32,38,10,'#b6c3c3');pane(47,-67,20,16);rect(-92,-45,141,7,'#e6ca86',2);rect(-78,-35,97,12,'#617779',2);label('BAYAN',-24,-26,9,'#e8e5d5',90);
  for(let j=0;j<5;j++)line(68,-47+j*5,84,-47+j*5,'#68767c',1.1);light(72,-40);rect(-96,-18,187,5,trim,1,E,1);wheel(-62);wheel(56);return
 }
 if(id==='bus'){box(-102,-91,197,78,10,col);rect(-99,-70,190,6,'#c8d4c5');for(let j=0;j<5;j++)pane(-91+j*31,-84,25,27);pane(68,-84,19,27);rect(37,-52,25,38,'#739b9d',2,E,1.3);line(49,-51,49,-15,E,1);label('BAYAN EXPRESS',-32,-38,10,'#e4e4cd',101);light(86,-28);wheel(-68,18);wheel(62,18);return}
 if(id==='truck'){box(-95,-78,116,62,10,col);for(let j=0;j<6;j++)line(-87+j*18,-73,-87+j*18,-20,'#526c81',1.1);box(27,-61,56,45,9,'#a7a99d');pane(40,-55,33,20);line(47,-31,47,-18,E,1.1);rect(68,-28,13,8,trim,1,E,1);light(78,-38);wheel(-68,17);wheel(-32,17);wheel(58,17);return}
 if(id==='van'||id==='ambulance'){box(-75,-70,145,54,8,col);pane(39,-63,25,21);pane(-64,-63,34,20);if(id==='van'){pane(-27,-63,30,20);line(15,-64,15,-19,E,1);rect(-24,-37,8,2,E,1)}else{rect(-10,-52,10,29,'#bc6054');rect(-20,-42,30,10,'#bc6054');label('AMBULANCE',-11,-21,8,'#9a5149',85);rect(7,-79,28,8,'#627c92',3,E,1);rect(8,-78,12,6,'#b9655b',2)}light(63,-33);wheel(-47);wheel(49);return}
 path('M-76 -22L-71 -42L-41 -48L-22 -72L22 -72L49 -46L69 -40L76 -20Z',G(-70,-55,65,-15,shadeColor(col,.18),col,shadeColor(col,-.20)),E,2);poly([-34,-49,-20,-66,1,-66,1,-49],glass,E,1.2);poly([6,-66,20,-66,39,-49,6,-49],glass,E,1.2);line(3,-45,3,-19,E,1);line(13,-39,23,-39,trim,2);light(63,-32);light(-71,-32,'#a85949');rect(-73,-20,148,4,trim,1,E,.8);wheel(-44);wheel(47);
 },0,k)
}
