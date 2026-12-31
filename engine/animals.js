// Phase 9: individual species silhouettes, grounded joint animation and scene-local travel.
// Canvas perspective art; no per-frame WebGL, generated textures or external downloads.
const phase9Mod=(x,n)=>((x%n)+n)%n;
const phase9Seed=n=>{let q=Math.sin(n*127.1+78.233)*43758.5453;return q-Math.floor(q)};
function animalMotion(v,t,r){
 const id=v.type||v,move=v.move||'idle',local=Math.max(0,t),fly=id==='butterfly'||id==='bird'&&move==='fly',swim=id==='fish';
 const defaults={dog:.75,cat:.65,chicken:.63,duck:.68,bird:.55,goat:.82,cow:1.04,carabao:1.1,rabbit:.6,pig:.80,fish:.57,butterfly:.46};
 let k=v.scale??defaults[id]??.8,x=v.x??390,y=v.y??(fly?350:swim?(r?.place==='underwater'?380:560):712),moving=['walk','run','hop','fly','swim','move'].includes(move);
 const direction=v.direction==='left'||v.direction===-1?-1:1,dist=move==='run'?108:fly?65:swim?44:52;
 if(moving)x+=direction*dist*(1-Math.cos(Math.PI*clamp01(local/Math.max(1,r?.seconds||4))))/2;
 if(fly)y+=Math.sin(local*2.1+x*.02)*13;if(swim)y+=Math.sin(local*1.4+x*.015)*5;
 return {id,k,x,y,moving,fly,swim,dir:direction,local}
}
function clamp01(v){return Math.max(0,Math.min(1,v))}
function drawAnimal(v,t,r){
 const m=animalMotion(v,t,r),{id,k,x,y,dir,local,moving,fly,swim}=m;
 const E='#3c3431',H=(a,b,A,B,...cols)=>grad(a,b,A,B,...cols);
 if(!fly&&!swim)oval(x,y+1,Math.max(10,(id==='cow'||id==='carabao'?65:42)*k),5*k,'#382f262e');
 at(x,y,()=>{
 c.scale(dir,1);
 const q=local*(v.move==='run'?11:6.5),pulse=sin(q),idle=sin(local*2.2),step=moving?1:0;
 const fur=(X,Y,w,h,col,rot=0)=>oval(X,Y,w,h,H(X-w,Y-h,X+w,Y+h,shadeColor(col,.19),col,shadeColor(col,-.18)),E,1.8,rot);
 const limb=(X,Y,len,side,col,back=false)=>{const p=sin(q+side*PI+(back?PI:0))*step,lift=Math.max(0,cos(q+side*PI+(back?PI:0)))*7*step;
 const fx=X+p*len*.30,fy=-lift;path('M'+X+' '+Y+'Q'+(X-p*4)+' '+(Y+len*.54)+' '+fx+' '+fy,null,E,7);path('M'+X+' '+Y+'Q'+(X-p*4)+' '+(Y+len*.54)+' '+fx+' '+(fy-1),null,col,4.6);oval(fx+2,fy-1,5,2.4,'#5d5144')};
 const eye=(X,Y)=>{oval(X,Y,3.2,3.6,'#30292a');oval(X-.8,Y-1.2,.9,.9,'#fff2dc')};
 if(id==='butterfly'){let a=.22+.78*Math.abs(sin(local*11));for(let d of [-1,1]){c.save();c.scale(d*a,1);path('M0 0Q-2 -27 -29 -29Q-39 -8 -7 4Q-30 2 -24 24Q-4 28 0 6Z',H(-28,-20,0,20,'#edbb66','#c97a4b'),E,1.4);path('M-23 -22L-9 -2M-19 19L-8 5',null,'#6d5147',1.1);oval(-19,-16,4,4,'#f8d899',E,.8);oval(-16,16,4,3,'#7c5146');c.restore()}line(0,-13,0,13,E,2.8);path('M0 -12Q-8 -23 -10 -19M0 -12Q8 -23 10 -19',null,E,1.2);return}
 if(id==='fish'){fur(-1,-3,33,15,'#6caaa9');poly([-27,-3,-47,-20+sin(local*10)*5,-47,14+sin(local*10)*5],'#79b8ab',E,1.4);poly([-12,-16,2,-27,14,-15],'#6a9895',E,1.2);oval(4,4,9,5,'#94c7b6',E,.9,-.4);for(let j=0;j<3;j++)path('M'+(-19+j*10)+' -9q7 5 0 10',null,'#c0d5be',.85);eye(21,-6);path('M28 0q5 2 7 -1',null,E,1);return}
 if(id==='bird'||id==='chicken'||id==='duck'){
 let col=id==='duck'?'#e6e2c9':id==='chicken'?'#bf8752':'#7799a8',head=id==='duck'?'#7a9870':id==='chicken'?'#d6a16b':'#89aeb7';
 if(!fly)for(let j=0;j<2;j++){let fx=(j?10:-9)+sin(q+j*PI)*5*step,fy=-Math.max(0,cos(q+j*PI))*5*step;line(j?10:-9,-19,fx,fy,'#9a7045',2.8);path('M'+(fx-4)+' '+fy+'l9 0m-5 0l1 -4',null,'#9a7045',1.8)}
 if(id==='chicken')for(let j=0;j<4;j++)fur(-27-j*3,-34-j*4,6,17,['#6d6455','#8f7858'][j%2],-.67);
 if(id==='duck')poly([-24,-32,-43,-24,-18,-16],'#c2c1a9',E,1.2);
 fur(-2,fly?0:-29,30,id==='duck'?16:21,col);
 if(fly){for(let d of [-1,1])at(0,0,()=>path('M-8 1Q-13 -15 -39 -20Q-48 -11 -31 1L-10 9Z','#92b3c0',E,1.6),d*(.35+sin(local*9)*.85),d,1)}
 else fur(-7,-28,19,10,col,-.16+idle*.05);
 let hx=id==='duck'?23:20,hy=fly?-9:id==='duck'?-41:-47; if(id==='duck')fur(16,-33,12,17,col,-.3);
 fur(hx,hy,13,13,head);if(id==='chicken'){for(let j=0;j<3;j++)oval(hx-7+j*6,hy-12,4,7,'#b9544c',E,.8);oval(hx+10,hy+8,4,6,'#b9544c')}
 poly([hx+10,hy-2,hx+(id==='duck'?32:24),hy+2,hx+11,hy+6],id==='duck'?'#dfa956':'#d3a45e',E,1.2);eye(hx+4,hy-3);return
 }
 const cfg={dog:['#ba916e',35,19,38,-46],cat:['#a69d93',31,17,33,-40],goat:['#d8d0b9',36,21,39,-55],cow:['#e2dac6',52,28,51,-58],carabao:['#74838b',54,29,50,-57],rabbit:['#dad1c0',25,20,25,-31],pig:['#d7a497',40,25,38,-34]}[id], [col,w,h,hx,headY]=cfg;
 const yb=-(h+19),hop=id==='rabbit'&&v.move==='hop'?Math.max(0,sin(q))*14:0;c.translate(0,-hop);
 for(let j=0;j<2;j++)limb((j?1:-1)*w*.64,-h*1.1,20,j,col,true);
 if(id==='dog'||id==='cat')path('M'+(-w+2)+' '+yb+'Q'+(-w-18)+' '+(yb-12+idle*7)+' '+(-w-15)+' '+(yb-29+idle*8),null,col,id==='cat'?6:8);
 if(id==='pig')path('M-37 -37q-20 -11 -17 3q12 9 13 -3q-9 -10 -12 0',null,'#b57971',2.7);
 if(id==='cow'||id==='carabao')path('M'+(-w)+' '+(yb-13)+'Q'+(-w-15)+' '+(yb+14+idle*6)+' '+(-w-9)+' -12',null,'#4f5757',3.3);
 fur(0,yb,w,h,col);
 if(id==='cow'){for(let j=0;j<3;j++)oval(-27+j*23,yb+(j%2)*12,10+j*2,12,'#69675d',null,0,(j-1)*.4)}
 if(id==='cat')for(let j=0;j<4;j++)path('M'+(-19+j*12)+' '+(yb-h+2)+'q-5 9 0 14',null,'#756e65',2);
 for(let j=0;j<2;j++)limb((j?1:-1)*w*.68,-h*1.1,21,j,col,false);
 fur(hx-8,headY+6,id==='rabbit'?15:19,id==='cow'||id==='carabao'?22:16,col,-.15);
 fur(hx,headY,id==='rabbit'?17:id==='pig'?20:19,id==='cow'||id==='carabao'?23:18,col);
 if(id==='dog'){fur(hx-9,headY-4,8,17,'#8c694f',.4);fur(hx+10,headY-6,8,12,'#987455',-.4);fur(hx+15,headY+8,14,9,'#deba90');oval(hx+26,headY+5,4.5,3.8,E);path('M'+(hx+9)+' '+(headY+11)+'q8 4 13 -2',null,E,1)}
 if(id==='cat'){for(let d of [-1,1]){poly([hx+d*6,headY-12,hx+d*13,headY-30,hx+d*19,headY-7],col,E,1.6);poly([hx+d*11,headY-14,hx+d*13,headY-23,hx+d*16,headY-12],'#c6a39f')}
  oval(hx+11,headY+5,4,2.6,'#9e6d6b');for(let j=0;j<3;j++)line(hx+10,headY+8,hx+27,headY+4+j*4,E,.75)}
 if(id==='rabbit'){for(let d of [-1,1]){fur(hx+d*8,headY-25,6,22,col,d*.15);oval(hx+d*8,headY-25,2.7,16,'#d2aaa6',null,0,d*.15)}oval(-w,-34,10,10,'#f1e9d6',E,1.2);oval(hx+13,headY+8,3,2,'#926a64')}
 if(id==='goat'){for(let d of [-1,1]){path('M'+(hx+d*7)+' '+(headY-13)+'Q'+(hx+d*13)+' '+(headY-35)+' '+(hx+d*4)+' '+(headY-38),null,'#8e816d',4);fur(hx+d*14,headY-5,10,4,col,d*.35)}poly([hx+10,headY+14,hx+5,headY+33,hx-3,headY+12],'#c3b8a2',E,1.2)}
 if(id==='cow'||id==='carabao'){for(let d of [-1,1]){fur(hx+d*18,headY-7,11,5,col,d*.4);path('M'+(hx+d*12)+' '+(headY-17)+'Q'+(hx+d*(id==='carabao'?39:26))+' '+(headY-23)+' '+(hx+d*(id==='carabao'?48:23))+' '+(headY-(id==='carabao'?40:35)),null,'#4d4e49',id==='carabao'?7:5)}fur(hx+8,headY+12,18,11,id==='cow'?'#c6a79b':'#87989a');oval(hx+16,headY+12,3,2,E)}
 if(id==='pig'){for(let d of [-1,1])poly([hx+d*4,headY-12,hx+d*15,headY-29,hx+d*19,headY-7],col,E,1.5);fur(hx+17,headY+5,13,10,'#e1b3a9');oval(hx+13,headY+4,2,3,E);oval(hx+21,headY+4,2,3,E)}
 eye(hx+8,headY-5);
 },0,k)
}
function drawWorldObjects(r,t){
 const local=Math.max(0,t-(r.start||0));
 const list=[...r.vehicles.map(v=>({v,type:'vehicle',y:vehicleMotion(v,local,r).y})),...r.animals.map(v=>({v,type:'animal',y:animalMotion(v,local,r).y}))].sort((a,b)=>a.y-b.y);
 for(const a of list){if(a.type==='vehicle')drawVehicle(a.v,local,r);else drawAnimal(a.v,local,r)}
}
