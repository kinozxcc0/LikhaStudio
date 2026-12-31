// Port of the exact approved procedural wardrobe vector artwork to the production Canvas renderer.
// No image downloads; the original characters and all original IDs remain available.
const APPROVED_DESIGNS={"casual_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ce9b72","shirt":"#437d99","bottom":"#283b50","outfit":"polo","pants":"long"},"curly_male":{"hairStyle":"curls","hair":"#33271e","skin":"#bd865c","shirt":"#d5793b","bottom":"#4e4b40","outfit":"pattern","pants":"shorts"},"tank_sample":{"hairStyle":"spiky","hair":"#292c2b","skin":"#b9815f","shirt":"#ebe5d5","bottom":"#373f56","outfit":"tank","pants":"shorts","sleeves":"none","showShorts":true},"basic_tee":{"hairStyle":"spiky","hair":"#292b32","skin":"#e3b181","shirt":"#718c64","bottom":"#a38b69","outfit":"tee","pants":"shorts","sleeves":"none","showShorts":false},"businessman":{"hairStyle":"sidepart","hair":"#24292e","skin":"#c68e65","shirt":"#36465c","bottom":"#293648","outfit":"suit","pants":"long"},"cook":{"hairStyle":"bun","hair":"#362b24","skin":"#b98259","shirt":"#e6cfa5","bottom":"#545d55","outfit":"apron","pants":"long","accent":"#467f78"},"delivery_rider":{"hairStyle":"spiky","hair":"#272923","skin":"#ce9b75","shirt":"#3b8469","bottom":"#36443e","outfit":"delivery","pants":"long","hat":"basecap","accent":"#ecc29b"},"teacher":{"hairStyle":"bob","hair":"#462f28","skin":"#ce9a76","shirt":"#657b94","bottom":"#3e4052","outfit":"blazer","pants":"long","accessory":"glasses"},"nurse":{"hairStyle":"bob","hair":"#382c25","skin":"#e4b68a","shirt":"#75b5c5","bottom":"#4c8599","outfit":"scrubs","pants":"long"},"student_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ca936c","shirt":"#ebeadf","bottom":"#344b60","outfit":"uniform","pants":"long"},"student_female":{"hairStyle":"ponytail","hair":"#594034","skin":"#e8b58d","shirt":"#f4e8d6","bottom":"#577181","outfit":"uniform","pants":"skirt"},"mom_casual":{"hairStyle":"bob","hair":"#674b3b","skin":"#e0ae87","shirt":"#c98180","bottom":"#6b4e55","outfit":"floral_dress","pants":"skirt"},"bob_female":{"hairStyle":"bob","hair":"#332c38","skin":"#e8bd96","shirt":"#8072a4","bottom":"#3a4258","outfit":"sweater","pants":"long"},"ponytail_female":{"hairStyle":"ponytail","hair":"#443129","skin":"#cf9b72","shirt":"#bb647c","bottom":"#6e3e52","outfit":"dress"},"lolo":{"hairStyle":"bald","hair":"#d6d4cb","skin":"#d5a17b","shirt":"#aec0b1","bottom":"#716b52","outfit":"polo","pants":"long","ageStyle":"senior","mustache":true,"accessory":"cane"},"senior_man":{"hairStyle":"sidepart","hair":"#8c8b80","skin":"#ba8967","shirt":"#996340","bottom":"#574735","outfit":"vest","pants":"long","ageStyle":"senior","mustache":true,"accessory":"glasses","hat":"flatcap"},"grandpa_formal":{"hairStyle":"bald","hair":"#d9d5ce","skin":"#e0af89","shirt":"#eee5ce","bottom":"#494747","outfit":"barong","pants":"long","ageStyle":"senior"},"grandpa_farmer":{"hairStyle":"bald","hair":"#c2b7a3","skin":"#b78460","shirt":"#ac5e50","bottom":"#5f5545","outfit":"plaid","pants":"long","ageStyle":"senior","hat":"straw"},"lola":{"hairStyle":"bun","hair":"#b6b4ae","skin":"#e2b794","shirt":"#698fa2","bottom":"#344958","outfit":"floral","pants":"skirt","ageStyle":"senior","accessory":"glasses"},"senior_woman":{"hairStyle":"curls","hair":"#bcb7b1","skin":"#dca77f","shirt":"#9c5363","bottom":"#763d52","outfit":"cardigan","pants":"skirt","ageStyle":"senior"},"grandma_casual":{"hairStyle":"bun","hair":"#bcb5a9","skin":"#d9a783","shirt":"#7e956b","bottom":"#494b41","outfit":"blouse","pants":"skirt","ageStyle":"senior","accent":"#8272a2"},"boy":{"hairStyle":"spiky","hair":"#342d29","skin":"#d8a373","shirt":"#bd5547","bottom":"#3b5b73","outfit":"striped","pants":"shorts","size":0.78},"girl":{"hairStyle":"pigtails","hair":"#48362f","skin":"#e5b38b","shirt":"#d9b34a","outfit":"dress","size":0.78},"baby_onesie":{"hairStyle":"tuft","hair":"#42352b","skin":"#dfab82","shirt":"#e2bc64","bottom":"#e2bc64","outfit":"onesie","pants":"shorts","size":0.57}};
for(const [id,p] of Object.entries(APPROVED_DESIGNS)){
 const female=['ponytail','bob','long','bun','pigtails'].includes(p.hairStyle);
 CHARACTER_PRESETS['ls_'+id]={approvedDesign:id,style:female?'female':'male',skin:p.skin,hair:p.hair,shirt:p.shirt,bottom:p.bottom||'#344957'};
}
const drawApprovedActor=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},tone=(hex,k)=>'#'+hex.slice(1).match(/../g).map(v=>Math.round(clamp(parseInt(v,16)/255*k)*255).toString(16).padStart(2,'0')).join('');
 function poly2(points){return {points}}
function circlePoints(n=72){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [Math.cos(a),Math.sin(a)]})}
function outlineRoundRect(w,h,r){let p=[];for(let j=0;j<4;j++){let a=j*Math.PI/2,cx=(j===0||j===3?1:-1)*(w-r),cy=(j<2?1:-1)*(h-r);for(let k=0;k<=14;k++){let t=a+k/14*Math.PI/2;p.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}}return p}
function ellipsePts(x,y,rx,ry,n=72){return circlePoints(n).map(q=>[x+q[0]*rx,y+q[1]*ry])}
function cubic(a,b,c,d,n=18){return Array.from({length:n+1},(_,i)=>{let t=i/n,u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]})}
function pathParts(...parts){return parts.flatMap((p,i)=>i&&p.length>1?p.slice(1):p)}
const disc=poly2(circlePoints()),rounded=poly2(outlineRoundRect(1,1,.26));
const headContour=pathParts(cubic([0,.57],[.34,.59],[.57,.37],[.58,.03]),cubic([.58,.03],[.58,-.34],[.32,-.54],[0,-.54]),cubic([0,-.54],[-.34,-.54],[-.58,-.32],[-.58,.02]),cubic([-.58,.02],[-.58,.38],[-.34,.58],[0,.57])).slice(0,-1);
const faceShape=poly2(headContour);
const maleHair=poly2(pathParts(cubic([-.58,.03],[-.66,.39],[-.35,.63],[.01,.59]),cubic([.01,.59],[.36,.59],[.59,.42],[.59,.07]),cubic([.59,.07],[.32,.11],[.08,.22],[-.10,.34]),cubic([-.10,.34],[-.22,.19],[-.43,.19],[-.52,.12]),cubic([-.52,.12],[-.54,.08],[-.57,.06],[-.58,.03])).slice(0,-1));
const spikeHair=poly2([[-.58,.01],[-.59,.28],[-.44,.47],[-.24,.57],[-.06,.55],[.12,.65],[.10,.53],[.36,.62],[.32,.49],[.52,.49],[.49,.36],[.62,.29],[.55,.03],[.41,.15],[.29,.32],[.08,.18],[.05,.33],[-.17,.16],[-.19,.25],[-.45,.08]]);
const femaleHair=poly2(pathParts(cubic([-.58,-.04],[-.67,.35],[-.41,.63],[-.05,.60]),cubic([-.05,.60],[.33,.64],[.63,.37],[.59,-.05]),cubic([.59,-.05],[.48,.04],[.41,.24],[.22,.33]),cubic([.22,.33],[.02,.16],[-.24,.20],[-.50,.08]),cubic([-.50,.08],[-.54,.02],[-.56,-.02],[-.58,-.04])).slice(0,-1));
const fringe=poly2(pathParts(cubic([-.35,.47],[-.20,.55],[.02,.54],[.12,.43]),cubic([.12,.43],[.02,.47],[-.18,.50],[-.35,.47])).slice(0,-1));
const lensRing={points:circlePoints(48),ring:true};
const hairSweep=poly2(pathParts(cubic([-.48,.24],[-.40,.50],[-.12,.62],[.19,.51]),cubic([.19,.51],[-.06,.55],[-.32,.42],[-.48,.24])).slice(0,-1));
const hairSweep2=poly2(pathParts(cubic([-.36,.34],[-.19,.46],[.02,.49],[.26,.40]),cubic([.26,.40],[.05,.44],[-.17,.41],[-.36,.34])).slice(0,-1));
const hairSweep3=poly2(pathParts(cubic([.22,.46],[.37,.44],[.47,.32],[.51,.19]),cubic([.51,.19],[.44,.33],[.33,.40],[.22,.46])).slice(0,-1));
const ponyLock=poly2(pathParts(cubic([.38,.30],[.72,.42],[.80,.18],[.73,-.10]),cubic([.73,-.10],[.70,-.35],[.77,-.48],[.58,-.57]),cubic([.58,-.57],[.61,-.37],[.48,-.26],[.49,-.02]),cubic([.49,-.02],[.48,.12],[.43,.21],[.38,.30])).slice(0,-1));
const ponyShine=poly2(pathParts(cubic([.55,.23],[.71,.13],[.66,-.10],[.66,-.26]),cubic([.66,-.26],[.68,-.02],[.63,.13],[.55,.23])).slice(0,-1));
const skirtArt=poly2([[-.22,.22],[.22,.22],[.32,-.21],[.18,-.25],[-.18,-.25],[-.32,-.21]]);
const tailoredTop=poly2(pathParts(cubic([-.10,.35],[-.19,.34],[-.245,.26],[-.232,.14]),cubic([-.232,.14],[-.235,-.02],[-.21,-.28],[-.17,-.32]),cubic([-.17,-.32],[-.06,-.355],[.06,-.355],[.17,-.32]),cubic([.17,-.32],[.21,-.28],[.235,-.02],[.232,.14]),cubic([.232,.14],[.245,.26],[.19,.34],[.10,.35]),[[.10,.35],[-.10,.35]]).slice(0,-1));
const dressArt=poly2(pathParts(cubic([-.10,.42],[-.18,.40],[-.19,.26],[-.16,.10]),cubic([-.16,.10],[-.17,-.10],[-.28,-.34],[-.31,-.43]),cubic([-.31,-.43],[-.14,-.48],[.14,-.48],[.31,-.43]),cubic([.31,-.43],[.28,-.34],[.17,-.10],[.16,.10]),cubic([.16,.10],[.19,.26],[.18,.40],[.10,.42]),[[.10,.42],[-.10,.42]]).slice(0,-1));
const shirtBody=poly2(pathParts(cubic([-.09,.35],[-.13,.34],[-.22,.29],[-.245,.21]),cubic([-.245,.21],[-.245,.07],[-.235,-.22],[-.204,-.30]),cubic([-.204,-.30],[-.12,-.35],[.12,-.35],[.204,-.30]),cubic([.204,-.30],[.235,-.22],[.245,.07],[.245,.21]),cubic([.245,.21],[.22,.29],[.13,.34],[.09,.35]),[[.09,.35],[-.09,.35]]).slice(0,-1));
const sleevelessBody=poly2(pathParts(cubic([-.085,.35],[-.14,.34],[-.19,.32],[-.19,.25]),cubic([-.19,.25],[-.17,.18],[-.20,.10],[-.226,.05]),cubic([-.226,.05],[-.24,-.13],[-.225,-.24],[-.19,-.31]),cubic([-.19,-.31],[-.10,-.35],[.10,-.35],[.19,-.31]),cubic([.19,-.31],[.225,-.24],[.24,-.13],[.226,.05]),cubic([.226,.05],[.20,.10],[.17,.18],[.19,.25]),cubic([.19,.25],[.19,.32],[.14,.34],[.085,.35]),[[.085,.35],[-.085,.35]]).slice(0,-1));
const sleeveCap=poly2([[-.88,1.0],[.04,.79],[.48,.13],[.92,-.56],[-.15,-.95],[-.84,-.36]]);
const collarFlap=poly2([[-.82,.75],[.63,.94],[.99,.36],[-.21,-.95],[-.89,-.17]]);
const ovalTorso=poly2(pathParts(cubic([0,.355],[.168,.355],[.245,.265],[.245,.12]),cubic([.245,.12],[.245,-.12],[.248,-.355],[0,-.355]),cubic([0,-.355],[-.248,-.355],[-.245,-.12],[-.245,.12]),cubic([-.245,.12],[-.245,.265],[-.168,.355],[0,.355])).slice(0,-1));
const hemPanel=poly2(pathParts([[-.23,-.13],[.23,-.13]],cubic([.23,-.13],[.225,-.25],[.17,-.338],[0,-.34]),cubic([0,-.34],[-.17,-.338],[-.225,-.25],[-.23,-.13])).slice(0,-1));
// Garment illustration meshes, all clipped by construction to the sleeveless capsule.
const fabricShade=poly2(pathParts(cubic([-.208,.19],[-.241,.08],[-.238,-.20],[-.137,-.29]),cubic([-.137,-.29],[-.191,-.17],[-.178,.08],[-.208,.19])).slice(0,-1));
const fabricLight=poly2(pathParts(cubic([.14,.234],[.213,.17],[.215,-.06],[.184,-.18]),cubic([.184,-.18],[.19,.01],[.17,.14],[.14,.234])).slice(0,-1));
const pocketMesh=poly2([[-1,1],[1,1],[1,-.65],[0,-1],[-1,-.65]]);
const collarPoint=poly2([[0,1],[1,.7],[.65,-1],[-.8,.3]]);
const lapelMesh=poly2([[-.75,1],[.55,.84],[.31,.23],[.78,.05],[-.72,-1],[-.20,.12],[-.95,.42]]);
const shirtInset=poly2([[-.12,.28],[.12,.28],[0,-.075]]);
const tieMesh=poly2([[0,1],[.62,.62],[.30,.29],[.50,-.70],[0,-1],[-.50,-.70],[-.30,.29],[-.62,.62]]);
const leafMesh=poly2(pathParts(cubic([-1,0],[-.25,.83],[.60,.53],[1,0]),cubic([1,0],[.10,-.83],[-.60,-.43],[-1,0])).slice(0,-1));
const floralPetal=poly2(pathParts(cubic([0,-.30],[-.8,.10],[-.80,1],[0,1]),cubic([0,1],[.8,1],[.8,.10],[0,-.30])).slice(0,-1));
const palmArt=poly2(pathParts(cubic([-.22,.92],[-.48,.92],[-.61,.28],[-.55,-.32]),cubic([-.55,-.32],[-.47,-.93],[-.04,-1.0],[.14,-.66]),cubic([.14,-.66],[.32,-.46],[.20,-.14],[.29,-.10]),cubic([.29,-.10],[.43,-.24],[.65,-.13],[.61,.13]),cubic([.61,.13],[.56,.52],[.31,.84],[.10,.95]),cubic([.10,.95],[-.03,.99],[-.12,.96],[-.22,.92])).slice(0,-1));
const pantsArt=poly2([[-.27,.18],[.27,.18],[.27,-.18],[.04,-.18],[0,-.10],[-.04,-.18],[-.27,-.18]]);
const collar=poly2([[-.13,.10],[0,-.04],[.13,.10],[.06,.13],[0,.05],[-.06,.13]]);
const happyMouth=poly2(pathParts(cubic([-.08,.025],[-.03,.00],[.03,.00],[.08,.025]),cubic([.08,.025],[.05,-.06],[-.05,-.06],[-.08,.025])).slice(0,-1));
const openMouth=poly2(ellipsePts(0,0,.073,.048)),tongue=poly2(ellipsePts(0,-.017,.036,.017));
const browShape=poly2([[-.09,-.012],[-.06,.021],[.005,.032],[.065,.021],[.085,.001],[.02,.006],[-.05,-.003]]);
const mouthFrown=poly2(pathParts(cubic([-.075,-.020],[-.026,.032],[.025,.032],[.075,-.020]),cubic([.075,-.020],[.027,.009],[-.027,.009],[-.075,-.020])).slice(0,-1));
const mouthStraight=poly2(ellipsePts(0,0,.056,.011));
const mouthWide=poly2(pathParts(cubic([-.088,.026],[-.035,.013],[.035,.013],[.088,.026]),cubic([.088,.026],[.068,-.075],[-.068,-.075],[-.088,.026])).slice(0,-1));
const teeth=poly2(pathParts(cubic([-.068,.017],[-.022,.011],[.022,.011],[.068,.017]),cubic([.068,.017],[.048,-.014],[-.048,-.014],[-.068,.017])).slice(0,-1));
const lashCurve=poly2(pathParts(cubic([-.060,-.014],[-.026,.048],[.026,.048],[.060,-.014]),cubic([.060,-.014],[.026,.020],[-.026,.020],[-.060,-.014])).slice(0,-1));
const tearShape=poly2(pathParts(cubic([0,.035],[.014,.010],[.030,-.004],[.024,-.022]),cubic([.024,-.022],[.015,-.046],[-.015,-.046],[-.024,-.022]),cubic([-.024,-.022],[-.03,-.004],[-.014,.010],[0,.035])).slice(0,-1));
const EMOTIONS={
 calm:[.94,.02,0,.12,.75,0,0,0],happy:[1,.02,.008,.85,1,-.035,0,.08],
 excited:[1.16,.06,.025,.98,1.12,-.045,0,.12],laugh:[.18,.07,.018,1,1.28,-.045,0,.1],
 sad:[.71,-.28,.005,-.78,.6,.065,0,0],worried:[.95,-.33,.022,-.53,.65,.045,0,0],
 angry:[.59,.37,-.025,-.83,.8,.018,0,0],shocked:[1.44,-.12,.052,-.05,1.25,-.02,0,0],
 cry:[.53,-.36,.022,-.96,.72,.06,1,.08],shy:[.78,-.04,.012,.55,.65,-.06,0,.55],
 sleepy:[.12,.04,-.013,-.22,.25,0,0,0],relieved:[.7,.03,.014,.72,.6,-.025,0,.12],
 proud:[1.02,0,.025,.78,.86,-.025,0,.08],confused:[.96,-.18,.025,-.15,.7,.08,0,0],tired:[.38,-.08,-.012,-.22,.5,.04,0,0],serious:[.77,.11,-.01,-.18,.68,0,0,0],embarrassed:[.65,-.10,.005,.32,.6,.08,0,.7]
};
const moodAlias={neutral:'calm',serious:'calm',confused:'worried',surprised:'shocked',scared:'shocked',fear:'shocked',embarrassed:'shy',proud:'happy',tired:'sleepy',sleep:'sleepy',crying:'cry',laughing:'laugh',smile:'happy'};

 return function(person,x,y,k,r,t,p,power){
  const spec=APPROVED_DESIGNS[person.approvedDesign],actor={...spec,skin:person.skin,hair:person.hair,shirt:person.cloth,bottom:person.hem,ageStyle:person.ageStyle||spec.ageStyle};
  if(person.legacyDirectional){actor.hairStyle=person.hairStyle;actor.outfit=({classic:'polo',tee:'tee',hoodie:'hoodie',cardigan:'cardigan',polo:'polo',apron:'apron',uniform:'uniform',barong:'barong'})[person.top]||'polo';actor.accessory=person.glasses?'glasses':person.accessory;actor.mustache=person.mustache;}
  if(person.ageStyle==='senior'&&spec.ageStyle!=='senior')actor.hair='#9d9a94';
  if(['child','teen'].includes(person.ageStyle)){actor.mustache=false;}
  const directed=Number.isFinite(person.angle),yaw=directed?person.angle*Math.PI/180:0,YC=Math.cos(yaw),YS=Math.sin(yaw),front=Math.max(0,YC),rear=Math.max(0,-YC),sideView=Math.abs(YS),turn=YS<0?-1:1;
  const aged=person.ageStyle,ageSize=aged==='child'?.88:aged==='teen'?.96:aged==='senior'?.96:aged?1:spec.size||1,bodyRatio=aged==='child'?.82:aged==='teen'?.94:1;
  const ageY=v=>v<1.55?v*bodyRatio:1.55*bodyRatio+(v-1.55);
  const action=person.action||'idle',talk=r.speaker===person.name&&action!=='text_phone',local=t-r.start,phase=person.phase||0;
  const walk=person.motionActive?person.walking:MOVE_ACTIONS.has(action),seated=['sit','eat','sit_laugh'].includes(action),mood=action==='laugh'||action==='sit_laugh'?'laugh':action==='cry'||action==='wipe'?'cry':action==='sleep'?'sleepy':EMOTIONS[person.emotion]?person.emotion:moodAlias[person.emotion]||'calm';
  const e=EMOTIONS[mood],size=ageSize,hs=actor.hairStyle,outfit=actor.outfit,pants=actor.pants,female=['ponytail','bob','long','bun','pigtails'].includes(hs),skin=actor.skin,h=actor.hair,shirt=actor.shirt,bottom=actor.bottom,ink='#2b2027';
  const envelope=smooth(local/.25)*smooth((r.end-t)/.25), strength=talk?envelope:0, exchangePose=handoverTarget(person,r,p);
  let upper=false,bodyOffset=0,commands=[],scale=k*137*size,section='limb';
  const gait=actorGait(r,person,t,scale),beatMotion=gestureBeat(local,phase),mouthPower=clamp(power||0);
  const jumpCycle=phase9Mod(local*1.35,1),jumpLift=action==='jump'?Math.pow(Math.sin(PI*jumpCycle),2)*.18:0;
  const danceLift=action==='dance'?.025*(1-Math.cos(local*7)):0;
  const hop=jumpLift+danceLift;
  const sitDrop=seated?.32:0, lean=exchangePose?0:walk?.027*gait.swing(1)*(directed?YS:1):action==='dance'?.045*sin(local*3.5):mood==='sad'?.025:.023*strength*beatMotion;
  const sway=exchangePose?0:walk?.012*gait.swing(1):action==='dance'?.025*sin(local*3.5):.010*strength*beatMotion;
  const bob=.005*sin(local*2.2+phase)+gait.rootBob+(action==='laugh'||action==='sit_laugh'?.018*Math.sin(local*12)**2:0)+(mood==='cry'?.008*Math.sin(local*10):0);
  const m={strength};
  function upperPoint(a,b,offset){let Y=b-.95;return {x:a*cos(lean)-Y*sin(lean)+sway,y:.95+a*sin(lean)+Y*cos(lean)+offset+bob+hop-sitDrop}}
  function art(mesh,a,b,d,sx,ry,col,roll=0,paint=1){let q=upper?upperPoint(a,b,bodyOffset):{x:a,y:b+bodyOffset};if(directed&&section==='torso'){q.x*=.66+.34*Math.abs(YC);sx*=.66+.34*Math.abs(YC)}
 if(directed&&section==='frontCloth'){if(front<.07)return;q.x=q.x*front+.045*YS;sx*=Math.max(.10,front)}
 if(directed&&section==='backCloth'){if(rear<.07)return;q.x=q.x*rear-.040*YS;sx*=Math.max(.10,rear)}
 if(section!=='head'){q.y=ageY(q.y);ry*=bodyRatio}else q.y=ageY(q.y);
 commands.push({mesh,a:q.x,b:q.y,d,sx,ry,col,roll:roll+(upper?lean:0),paint})}
  function oval(a,b,d,sx,ry,col,roll=0){art(disc,a,b,d,sx,ry,col,roll)}
  function bar(a,b,c,d,depth,w,col){let dx=c-a,dy=d-b;art(rounded,(a+c)/2,(b+d)/2,depth,w,Math.hypot(dx,dy)/2+w*.30,col,Math.atan2(-dx,dy))}
  function outline(mesh,a,b,depth,sx,ry,col,edge=.031){art(mesh,a,b,depth,sx+edge,ry+edge,ink);art(mesh,a,b,depth+.006,sx,ry,col)}
  skyContactShadow(x,y,k*size,r);
  for(const side of [-1,1]){
   const foot=gait.foot(side),danceStep=action==='dance'?side*.065*sin(local*3.5):0,danceFoot=action==='dance'?Math.max(0,side*sin(local*7))*.042:0;
   const hipX=.115*side*(directed?YC:1)+sway+(directed?side*YS*.024:0),hipY=.905+bob+hop-sitDrop,fx=directed?side*.15*YC+foot.shift*YS+danceStep+side*YS*.034:side*.15+foot.shift+danceStep,fy=.033+foot.lift+jumpLift+danceFoot+(directed?foot.shift*YC*.21+side*YS*.012:0);
   // Knee bend follows the lifted foot; planted soles remain on the baseline.
   const kx=seated?side*.30*(directed?YC:1):(hipX+fx)*.5+(directed?YS:side)*(.015+foot.lift*.22),ky=seated?.30:(hipY+fy)*.5+foot.lift*.10;
   const dd=directed?side*YS*.012:0;const legInk=directed&&side*YS>0?'#51434a':ink;bar(hipX,hipY,kx,ky,.011+dd,.017,legInk);bar(kx,ky,fx,fy,.012+dd,.017,legInk);oval(fx+(directed?YS*.028:0),fy,.014+dd,directed?.045+.027*sideView:.072,.031,legInk,-foot.lift*.8*(directed?YS:1))
  }
  upper=true;bodyOffset=-.035;section='torso';
 const dress=['dress','floral_dress'].includes(outfit);
 const dark=tone(shirt,.64), seam=tone(shirt,.78), lit=tone(shirt,1.25), warm='#f5e9cc';
 const line=(x,y,X,Y,c=seam,w=.004,z=.110)=>bar(x,y,X,Y,z,w,c);
 const dot=(x,y,c=warm,r=.009,z=.125)=>oval(x,y,z,r,r,c);
 const stitch=(x,y,X,Y,n=7,c=lit)=>{for(let j=0;j<n;j++){let a=j/n,b=a+.48/n;line(mix(x,X,a),mix(y,Y,a),mix(x,X,b),mix(y,Y,b),c,.0025,.124)}};
 const button=(x,y,c=warm)=>{dot(x,y,ink,.012);dot(x,y,c,.0085,.129);dot(x-.002,y+.002,ink,.002,.132);dot(x+.003,y-.002,ink,.002,.132)};
 const pocket=(x,y,w=.049,h=.050,c=shirt)=>{outline(pocketMesh,x,y,.089,w,h,c,.005);line(x-w*.85,y+h*.77,x+w*.85,y+h*.77,tone(c,.57),.004,.105);stitch(x-w*.72,y+h*.60,x+w*.72,y+h*.60,5,tone(c,1.3))};
 const neck=(c=dark)=>{oval(0,1.526,.097,.080,.042,c);oval(0,1.547,.102,.064,.028,skin);};
 const collar=(c=shirt)=>{neck();for(let k of [-1,1]){art(collarPoint,k*.054,1.467,.100,k*.054,.058,ink);art(collarPoint,k*.054,1.467,.105,k*.045,.049,tone(c,1.10));line(k*.034,1.477,k*.071,1.436,tone(c,.73),.003,.114)}};
 const placket=(ys=[1.36,1.22,1.08])=>{art(rounded,0,1.21,.087,.022,.239,tone(shirt,.86));line(-.022,1.43,-.022,.985,dark,.003);line(.021,1.43,.021,.985,lit,.003);ys.forEach(y=>button(0,y))};
 outline(ovalTorso,0,1.23,.032,1,1,shirt,.040);
 art(fabricShade,0,1.23,.043,1,1,tone(shirt,.83));art(fabricLight,0,1.23,.044,1,1,tone(shirt,1.10));
 section='frontCloth';
 // Hem stitching and rounded garment contour.
 for(let y of [.966,.979])line(-.093,y,.093,y,seam,.003,.061);
 stitch(-.09,.985,.09,.985,9,lit);
 if(dress||pants==='skirt'){
   art(hemPanel,0,1.23,.056,1,1,dress?tone(shirt,.94):bottom);
   line(-.202,1.10,.202,1.10,dress?dark:tone(bottom,.65),.009,.068);
   for(let k of [-1,1]){line(k*.058,1.085,k*.081,.959,dress?seam:tone(bottom,.64),.005,.075);line(k*.14,1.09,k*.15,.988,dress?lit:tone(bottom,1.2),.004,.075);}
 }
 if(outfit==='striped'){for(let yy of [1.04,1.145,1.25,1.355,1.46]){let w=yy>1.4?.132:yy<1.08?.15:.213;art(rounded,0,yy,.066,w,.026,tone(shirt,1.40));line(-w*.9,yy-.028,w*.9,yy-.028,dark,.003,.071);}neck();}
 if(['pattern','floral','floral_dress'].includes(outfit)){
   const points=[[-.13,1.09],[.12,1.18],[-.085,1.35],[.105,1.44],[.025,1.013],[-.13,1.44],[.145,1.30],[-.025,1.22],[.10,1.06],[-.17,1.24]];
   for(let [x,y] of points){
    for(let k=0;k<5;k++){let a=k*Math.PI*2/5;art(floralPetal,x+.017*Math.cos(a),y+.017*Math.sin(a),.073,.018,.025,outfit==='pattern'?'#f7cb8e':'#f7e6d5',a-Math.PI/2);}
    dot(x,y,outfit==='pattern'?'#bd653a':'#c69b56',.008,.080);
    art(leafMesh,x+.031,y-.025,.079,.026,.010,outfit==='pattern'?'#749077':'#91a38a',.75);
   }
 }
 if(['polo','uniform','blouse','pattern','floral','plaid','barong','henley'].includes(outfit)){
   if(outfit==='polo'||outfit==='henley'){art(rounded,0,1.358,.085,.030,.091,tone(shirt,.85));line(-.025,1.427,-.025,1.282,dark);for(let y of [1.36,1.30])button(0,y);}
   else placket();
   collar();
   if(['polo','uniform','blouse','plaid'].includes(outfit))pocket(.12,1.29,.049,.045,tone(shirt,1.04));
   if(outfit==='uniform'&&pants==='skirt'){art(tieMesh,0,1.374,.136,.041,.075,'#323e58');dot(0,1.423,'#27354b',.014,.141);}
 }
 if(outfit==='tank'||outfit==='tee'||outfit==='sweater'||dress||outfit==='onesie'){neck();for(let k of [-1,1]){line(k*.158,1.433,k*.202,1.33,dark,.006);line(k*.147,1.427,k*.190,1.333,lit,.003);}}
 if(dress){line(-.203,1.14,.203,1.14,dark,.008,.1);line(-.198,1.152,.198,1.152,lit,.003,.11);if(outfit==='dress'){button(0,1.40);button(0,1.33);}}
 if(outfit==='apron'){
   neck();const ac=actor.accent||'#4b8279';for(let k of [-1,1]){bar(k*.12,1.51,k*.096,1.29,.077,.026,ac);line(k*.12,1.50,k*.096,1.30,tone(ac,1.4),.004,.088);}
   outline(rounded,0,1.20,.075,.142,.235,ac,.009);pocket(0,1.28,.074,.052,tone(ac,1.12));pocket(0,1.06,.098,.063,tone(ac,1.10));line(-.13,1.16,.13,1.16,tone(ac,.64),.009,.125);for(let k of [-1,1])dot(k*.097,1.405,warm,.012,.13);
 }
 if(['suit','coat','jacket','blazer','cardigan','vest'].includes(outfit)){
   art(shirtInset,0,1.23,.073,1,1,outfit==='cardigan'?'#e7cfba':'#f1e8d9');
   for(let k of [-1,1]){
    art(lapelMesh,k*.098,1.365,.090,k*.078,.16,ink);art(lapelMesh,k*.098,1.365,.096,k*.069,.149,tone(shirt,1.18));line(k*.12,1.33,k*.067,1.24,dark,.003,.105);
    pocket(k*.126,1.075,.054,.026,tone(shirt,.92));line(k*.16,1.11,k*.092,1.11,lit,.004,.121);
   }
   if(['suit','vest'].includes(outfit))art(tieMesh,0,1.405,.102,.029,.109,outfit==='vest'?'#bda16e':'#557393');
   else if(outfit==='cardigan'){for(let k of [-1,1])line(k*.065,1.38,k*.065,1.00,dark,.006,.110);}
   pocket(.125,1.30,.043,.022,tone(shirt,.9));
   line(0,1.17,0,.986,dark,.004);for(let y of [1.15,1.07,1.00])button(.018,y,tone(shirt,1.55));
 }
 if(outfit==='scrubs'||outfit==='sailor'){
   for(let k of [-1,1]){line(k*.106,1.51,0,1.385,dark,.011);line(k*.124,1.49,0,1.354,lit,.004,.113);}
   if(outfit==='scrubs'){pocket(.113,1.31,.048,.040,tone(shirt,1.09));for(let k of [-1,1])pocket(k*.105,1.09,.063,.068,tone(shirt,1.04));outline(rounded,.115,1.405,.111,.038,.020,'#f5eee1',.005);line(.09,1.406,.105,1.406,'#447890',.003,.130);}
   else art(tieMesh,0,1.40,.122,.045,.078,'#344b69');
 }
 if(['delivery','guard','utility','overalls'].includes(outfit)){
   neck();const ac=actor.accent||'#c7b08c';
   art(rounded,0,1.405,.080,.175,.033,ac);for(let k of [-1,1]){pocket(k*.105,1.135,.064,.064,tone(shirt,.89));line(k*.16,1.18,k*.06,1.18,ac,.008);stitch(k*.15,1.15,k*.07,1.15,4,lit);}
   line(0,1.45,0,.982,dark,.011);line(.008,1.45,.008,.982,lit,.002,.113);art(rounded,0,1.405,.128,.015,.026,'#cbbfa3');outline(rounded,.13,1.335,.123,.040,.022,warm,.003);
 }
 if(outfit==='plaid'){for(let k=-2;k<=2;k++)line(k*.066,1.018,k*.066,1.435,tone(shirt,.54),.010,.078);for(let y of [1.07,1.164,1.258,1.352,1.446]){let w=y>1.4?.14:y<1.10?.15:.207;line(-w,y,w,y,tone(shirt,1.35),.013,.080);line(-w,y+.017,w,y+.017,tone(shirt,.67),.003,.082);}}
 if(outfit==='barong'){for(let k of [-1,1]){line(k*.052,1.40,k*.052,1.00,'#c1a87c',.003,.11);line(k*.137,1.40,k*.137,1.02,'#c1a87c',.003,.11);for(let n=0;n<6;n++){let yy=1.06+n*.055;art(leafMesh,k*.092,yy,.119,.023,.009,'#b79b6d',k*.65);art(leafMesh,k*.092,yy+.017,.119,.023,.009,'#cab48b',-k*.65);}}}
 if(outfit==='onesie'){line(0,1.44,0,.976,dark,.004);for(let y of [1.37,1.27,1.17,1.07])button(0,y);pocket(.105,1.27,.047,.044,tone(shirt,1.12));}
 if(outfit==='sweater'){for(let k=-5;k<=5;k++){let x=k*.027;line(x,.972,x,.998,dark,.003,.083);line(x,1.493,x,1.514,dark,.003,.091);}line(-.15,1.006,.15,1.006,dark,.008);}
 if(outfit==='hoodie'){neck();pocket(0,1.09,.13,.060,tone(shirt,.85));for(let k of [-1,1])line(k*.05,1.48,k*.06,1.29,lit,.005);}

 if(directed){
 section='backCloth';
 line(-.18,1.07,.18,1.07,seam,.005,.075);stitch(-.16,1.04,.16,1.04,9,lit);
 line(-.17,1.425,.17,1.425,lit,.004,.082);
 if(['suit','blazer','coat','vest','cardigan','barong','uniform','polo','delivery'].includes(outfit)){line(0,1.40,0,1.015,dark,.003,.083);line(-.12,1.39,-.18,1.23,seam,.005,.083);line(.12,1.39,.18,1.23,seam,.005,.083)}
 if(['pattern','floral','floral_dress'].includes(outfit)){for(let j=0;j<8;j++){let a=(j%3-1)*.125,b=1.09+Math.floor(j/3)*.15;for(let n=0;n<5;n++){let d=n*TAU/5;art(floralPetal,a+.016*cos(d),b+.016*sin(d),.084,.017,.024,outfit==='pattern'?'#f7cb8e':'#f7e6d5',d-PI/2)}dot(a,b,'#b99b60',.008,.100)}}
 if(outfit==='striped'||outfit==='plaid'){for(let yy of [1.06,1.16,1.26,1.36,1.46])line(-.18,yy,.18,yy,lit,.019,.085);if(outfit==='plaid')for(let xx of [-.13,-.06,0,.06,.13])line(xx,1.02,xx,1.44,dark,.008,.09)}
 if(outfit==='apron'){for(let d of [-1,1])bar(d*.13,1.45,-d*.11,1.12,.09,.026,actor.accent||'#4b8279');line(-.18,1.12,.18,1.12,dark,.012,.09)}
 if(dress||pants==='skirt'){art(hemPanel,0,1.23,.087,1,1,dress?tone(shirt,.94):bottom);for(let d of [-1,1])line(d*.10,1.10,d*.13,.97,seam,.004,.092)}
 section='torso';
 if(sideView>.4){line(-.155*turn,1.45,-.16*turn,1.00,seam,.006,.095);
 if(['polo','uniform','suit','barong','blazer','vest','scrubs','pattern','floral','plaid','blouse','delivery'].includes(outfit)){line(.055*turn,1.49,.14*turn,1.40,lit,.009,.10);line(.14*turn,1.40,.12*turn,1.33,seam,.005,.105);if(['polo','uniform','scrubs','delivery'].includes(outfit))line(.065*turn,1.28,.14*turn,1.28,lit,.006,.11)}
 if(['striped','plaid'].includes(outfit))for(let yy of [1.08,1.19,1.30,1.41])line(-.143,yy,.143,yy,lit,.012,.095);
 if(['pattern','floral','floral_dress'].includes(outfit))for(let j=0;j<6;j++){let xx=(j%2?-.09:.09),yy=1.08+Math.floor(j/2)*.15;for(let n=0;n<5;n++){let a=n*TAU/5;art(floralPetal,xx+.013*cos(a),yy+.013*sin(a),.102,.013,.018,outfit==='pattern'?'#f7cb8e':'#f7e6d5',a)}}
 if(outfit==='apron')line(.14*turn,1.46,.12*turn,1.03,actor.accent||'#4b8279',.020,.098)}
 }
 section='arm';
 const exchange=directed?null:exchangePose;
 const twoHand=person.hold&&PROP_TWO_HAND.has(person.hold)&&!['give','receive'].includes(action);
 const carried=exchange?(exchange.carried?exchange.id:null):person.hold;
 const held=carried||({read:'book',write:'pencil',drink:'cup',phone:'phone',text_phone:'phone',type:'laptop',sweep:'broom',eat:'spoon',cook:'spoon',count:'money',wipe:'tissue'})[action];
 let hands=[];
 for(const side of [-1,1]){
  const right=side===1,cycle=(1-cos(local*4+phase))/2,pulse=gestureBeat(local,phase+side*.35),beat=sin(PI*p),sx=side*.235,sy=1.46;
  // Relaxed bare stick limbs: stable shoulders, gravity-aligned elbows, modest
  // opposite-leg swing, and a single speech-driven gesture rather than akimbo.
  if(!held&&actor.accessory!=='cane'&&(walk||['talk','walk_talk','idle','nod','shake'].includes(action))){
   const swing=walk?-gait.swing(side):0;
   const emphasis=talk&&right?strength*(.18+.82*mouthPower)*Math.max(0,.45+.55*pulse):0;
   const upperAngle=.32*swing+.09*emphasis,foreAngle=upperAngle+.12+.72*emphasis;
   const upperOut=.035+.025*emphasis,foreOut=.025+.095*emphasis;
   const sx2=directed?sx*YC+side*YS*.034:sx;
   const upperForward=.275*Math.sin(upperAngle),foreForward=.265*Math.sin(foreAngle);
   const ex=sx2+side*upperOut*(directed?YC:1)+(directed?YS*upperForward:side*upperForward*.18);
   const ey=sy-.275*Math.cos(upperAngle);
   const hx=ex+side*foreOut*(directed?YC:1)+(directed?YS*foreForward:side*foreForward*.18);
   const hy=ey-.265*Math.cos(foreAngle);
   const depth=directed?(side*YS<0?.138:.010):.028;
   bar(sx2,sy,ex,ey,depth,.016,ink);bar(ex,ey,hx,hy,depth+.002,.016,ink);
   oval(hx,hy,depth+.004,.022,.028,ink);hands.push({hx,hy});continue
  }
  let hx=side*(.325+.012*pulse),hy=.94,gesture='rest';
  if(walk){const swing=-gait.swing(side);hx+=swing*(gait.run?.15:.09);hy+=Math.abs(swing)*(gait.run?.18:.065);if(held&&right){hx=.36;hy=1.10;gesture='grip'}}
  else if(action==='wave'&&right){hx=.46+.07*sin(local*8);hy=1.70+.04*sin(local*4);gesture='open';}
  else if(action==='point'&&right){hx=.53+.07*beat;hy=1.33+.06*pulse;gesture='point';}
  else if(action==='clap'||action==='plead'||action==='cover'){hx=side*(action==='clap'?.022+.14*Math.abs(sin(local*5)):.052);hy=action==='cover'?1.76:1.25+.025*pulse;gesture='open';}
  else if(action==='cry'||action==='wipe'){const u=.5+.5*sin(local*3.3);hx=right?.22-.07*u:-.15;hy=right?1.27+.43*u:1.16;gesture=right?'open':'rest';}
  else if(action==='cross'){hx=-side*.12;hy=1.22;}
  else if(action==='comfort'||action==='knock'){if(right){hx=action==='knock'?.45+.11*sin(local*10):.54;hy=1.36+.035*pulse;gesture=action==='comfort'?'open':'grip';}}
  else if(action==='shrug'||action==='jump'||action==='dance'){hx=side*(.43+.07*pulse);hy=action==='jump'?1.20+.45*Math.sin(PI*jumpCycle):1.36+.15*sin(local*4+side);gesture='open';}
  else if(action==='sweep'){hx=(right?.49:.32)+.04*pulse;hy=right?.82:1.03;}
  else if(held==='guitar'&&twoHand){hx=right?.27:-.20;hy=right?1.33:1.08;}
  else if(['type','write','read','count','text_phone'].includes(action)||twoHand){hx=side*.10+.012*pulse;hy=1.20+.02*sin(local*9+side);}
  else if(action==='sleep'){hx=side*.08+.12;hy=1.54;}
  else if(action==='cook'&&right){hx=.28+.12*pulse;hy=1.14+.05*cos(local*5);}
  else if(['eat','drink'].includes(action)&&right){hx=.25-.11*cycle;hy=1.15+.45*cycle;}
  else if(action==='phone'&&right){hx=.33;hy=1.74;}
  else if(action==='think'&&right){hx=.11;hy=1.55;}
  else if(['give','receive'].includes(action)&&right){hx=.38+.16*beat;hy=1.20+.04*beat;if(exchange){hx=mix(hx,exchange.x/scale,exchange.blend);hy=mix(hy,-exchange.y/scale+.035-bob-hop+sitDrop,exchange.blend)}}
  else if(held&&right){const tall=['paddle','fishing_net','broom','stick_broom','umbrella'].includes(held);hx=tall?.49:.34;hy=tall?.88:1.14;}
  else if(talk&&right){let amp=mood==='angry'?.13:mood==='sad'?.04:.10;hx=.34+amp*(.5+.5*beatMotion)*strength;hy=1.10+.20*strength*(.5+.5*beatMotion)*(.4+.6*mouthPower);gesture=mood==='angry'?'grip':'open';}
  else if(talk&&!right){hx=-.31-.09*strength*Math.max(0,-beatMotion);hy=1.02+.12*strength*Math.max(0,-beatMotion);gesture='open';}
  else if(mood==='sad'||mood==='shy'){hx=side*.14;hy=1.10;}
  let dx=hx-sx,dy=hy-sy,len=Math.max(.001,Math.hypot(dx,dy));const maxReach=action==='sweep'?.65:.565;if(!exchange&&len>maxReach){hx=sx+dx*maxReach/len;hy=sy+dy*maxReach/len;dx=hx-sx;dy=hy-sy;len=maxReach}const bend=Math.sqrt(Math.max(.001,.285**2-(len*.5)**2));
  const elbow=side*Math.tanh((dy-side*dx-.05)*10),ex=(hx+sx)*.5+elbow*dy/len*bend,ey=(hy+sy)*.5-elbow*dx/len*bend;
  let SX=sx,EX=ex,HX=hx;
  let depth=Math.abs(hx)<.24?.13:.028;
  if(directed){const near=side*YS<0;depth=near?.138:.010;SX=sx*YC+side*YS*.034;const fore=walk?-gait.swing(side)*.15:(right&&held?.25:right&&gesture!=='rest'?.22:.02);HX=hx*YC+YS*fore;EX=ex*YC+YS*fore*.4; if(!walk&&held&&right){HX+=YS*.10;EX+=YS*.05}}
  bar(SX,sy,EX,ey,depth,.016,ink);bar(EX,ey,HX,hy,depth+.002,.016,ink);oval(HX,hy,depth+.004,gesture==='open'?.030:.023,gesture==='open'?.034:.029,ink);if(gesture==='point'&&right)bar(HX,hy,HX+.067*(directed?turn:1),hy+.008,depth+.007,.009,ink);if(gesture==='open'&&!(held&&right)){for(let j=0;j<3;j++)bar(HX+(j-1)*.012,hy+.014,HX+(j-1)*.020,hy+.047,depth+.006,.006,ink)}hands.push({hx:HX,hy});
  if(actor.accessory==='cane'&&side===-1&&!held){bar(HX,hy,HX-.018,.02,.043,.016,'#805b3c');}
 }
 oval(0,1.62,.051,.070,.080,ink);oval(0,1.62,.058,.058,.071,skin);
 bodyOffset=-.165;section='head';
 const hy=2.04,headScale=.655;
 let [eyeOpen,browAngle,browUp,smile,speech,tilt,tears,blush]=e;
 const nod=action==='nod'?.065*sin(local*5):action==='shake'?.095*sin(local*8):0,headRoll=tilt+nod+.030*strength*beatMotion+.009*sin(local*2.1+phase);
 const expressiveLift=action==='nod'?.032*sin(local*5):mood==='shocked'?.022*smooth(local/.18):mood==='sad'?-.014:0;
 const C=cos(headRoll),S=sin(headRoll);
 function head(mesh,x,y,z,sx,sy,col,roll=0,paint=1){art(mesh,headScale*(C*x-S*y),hy+expressiveLift+headScale*(S*x+C*y),z,sx*headScale,sy*headScale,col,roll+headRoll,paint)}
 function hOval(x,y,z,sx,sy,col,roll=0){head(disc,x,y,z,sx,sy,col,roll)}
 if(directed&&Math.abs(YS)+rear>.025){
  // Round skull with an independently built profile/rear hair surface: not a mirrored front face.
  const back=YC<-.035,profile=Math.abs(YC)<.20,hw=.55-.025*sideView,shade=tone(skin,.91);
  const hairOffset=-YS*.055;
  if(hs==='ponytail'){hOval(-YS*.46,-.23,-.03,.23,.43,ink,YS*.25);hOval(-YS*.46,-.23,-.024,.20,.40,h,YS*.25);hOval(-YS*.48,.08,-.015,.074,.072,'#ae7770')}
  if(hs==='long'||hs==='bob'){hOval(-YS*.15,-.15,-.025,.54,hs==='long'?.67:.43,ink);hOval(-YS*.15,-.15,-.02,.51,hs==='long'?.64:.40,h)}
  if(hs==='bun'){hOval(-YS*.20,.58,-.025,.22,.20,ink);hOval(-YS*.20,.58,-.019,.19,.17,h)}
  if(hs==='pigtails'){for(let d of [-1,1]){hOval(d*.45-YS*.10,.22,-.02,.21,.15,ink,d*.5);hOval(d*.45-YS*.10,.22,-.014,.18,.12,h,d*.5)}}
  hOval(0,0,.10,hw+.025,.574,ink);hOval(0,0,.112,hw,.549,skin);
  if(back){
   if(hs==='bald'){hOval(0,-.08,.130,.48,.30,h);hOval(0,.14,.135,.424,.31,skin);for(let d of [-1,1])hOval(d*.45,.04,.140,.09,.24,h,d*.12)}
   else if(hs==='tuft'){hOval(-YS*.1,.49,.134,.17,.11,h,-.2)}
   else{hOval(hairOffset,.085,.132,hw,.475,ink);hOval(hairOffset,.085,.138,hw-.022,.453,h);if(hs==='curls')for(let j=0;j<9;j++){const a=.06+j*PI/8;hOval(.46*cos(a),.16+.37*sin(a),.144,.13,.13,ink);hOval(.46*cos(a),.16+.37*sin(a),.147,.11,.11,h)}
    for(let j=0;j<3;j++)hOval(hairOffset-.12+j*.11,.25,.149,.026,.22,tone(h,1.22),-.25+j*.17);
    if(hs==='ponytail'){hOval(-YS*.20,-.25,.15,.19,.42,ink,YS*.15);hOval(-YS*.20,-.25,.155,.165,.39,h,YS*.15);hOval(-YS*.20,.10,.16,.075,.05,'#ae7770')}
   }
  }else{
   if(hs==='bald'){hOval(-turn*.44,.14,.137,.085,.225,ink);hOval(-turn*.44,.14,.143,.067,.20,h)}
   else if(hs==='curls'){for(let j=0;j<8;j++){const a=.08+j*PI/7;hOval(.45*cos(a)+hairOffset,.23+.30*sin(a),.14,.14,.137,ink);hOval(.45*cos(a)+hairOffset,.23+.30*sin(a),.146,.118,.117,h)}}
   else if(hs==='tuft'){hOval(hairOffset,.47,.14,.20,.13,h,-.3)}
   else{head(hs==='spiky'?spikeHair:female?femaleHair:maleHair,hairOffset,.01,.137,.93,1,h);head(hairSweep,hairOffset,0,.145,.93,1,tone(h,1.28));hOval(-turn*.43,.06,.142,.10,.24,h,turn*.16)}
  }
  if(sideView<.5){for(let d of [-1,1]){hOval(d*.49,-.07,.15,.071,.105,ink);hOval(d*.49,-.07,.155,.046,.078,skin)}}
  else{const ex=-turn*(.25+.08*rear);hOval(ex,-.065,.15,.063,.092,ink);hOval(ex,-.065,.155,.045,.070,skin);hOval(ex,-.05,.159,.017,.035,shade)}
  if(actor.hat){const hc=actor.hat==='straw'?'#be9b5d':actor.hat==='flatcap'?'#8d7751':actor.accent||tone(shirt,.88);hOval(0,.47,.17,.56,.20,ink);hOval(0,.49,.173,.53,.17,hc);hOval(back?-YS*.12:YS*.23,.36,.178,actor.hat==='straw'?.67:.36,.061,hc)}
  if(!back){const blinkPhase=phase9Mod(t+phase*.71+.7,3.85),blink=Math.abs(blinkPhase-1.82)>.105?1:Math.max(.045,Math.abs(blinkPhase-1.82)/.105),op=eyeOpen*blink,center=YS*.30;
   const eyes=profile?[turn*.26]:[-.166,.166].map(v=>center+v*Math.max(.40,front));
   for(let j=0;j<eyes.length;j++){let ex=eyes[j],w=profile?.037:.035*(j===0&&turn===1||j===1&&turn===-1?.78:1);hOval(ex,.02,.17,w,Math.max(.006,.054*op),ink);if(op>.36)hOval(ex-.009,.033,.175,.009,.010,'#fff7df');head(browShape,ex,.135+browUp,.172,.85,1,ink,browAngle*(j===0?-1:1));if(actor.accessory==='glasses')head(lensRing,ex,.024,.179,.084,.103,ink);if(tears)head(tearShape,ex,-.09-phase9Mod(local*.5,1)*.13,.18,.65,.65,'#a9dcf3')}
   if(profile){hOval(turn*.52,-.063,.109,.060,.045,ink);hOval(turn*.52,-.06,.115,.044,.031,skin)}
   const mx=profile?turn*.40:center+.02*YS,voice=talk?clamp(power||0):0;
   if(voice>.28||mood==='shocked'||mood==='laugh')head(openMouth,mx,-.185,.18,profile?.48:.8,Math.max(.32,voice*speech),ink);
   else head(smile<-.22?mouthFrown:smile>.33?happyMouth:mouthStraight,mx,-.185,.18,profile?.55:.85,.85,ink);
   if(actor.mustache)hOval(mx,-.11,.182,.08,.026,h);
   if(actor.ageStyle==='senior'){head(mouthStraight,center-turn*.12,-.12,.18,.44,.4,shade,turn*.45)}
  }
 }else{
 if(actor.hairStyle==='ponytail'){const swing=.045*Math.sin(t*3.1+phase)+lean*.3;head(ponyLock,0,0,-.027,1.035,1.035,ink,swing);head(ponyLock,0,0,-.02,1,1,h,swing);head(ponyShine,0,0,-.013,1,1,tone(h,1.25),swing);hOval(.53,.21,.002,.07,.048,'#ae7770')}
 if(hs==='long'||hs==='bob'){for(let k of [-1,1]){hOval(k*.43,hs==='long'?-.26:-.115,-.028,.18,hs==='long'?.53:.34,ink);hOval(k*.43,hs==='long'?-.26:-.115,-.021,.15,hs==='long'?.50:.31,h);}}
 if(hs==='bun'){hOval(0,.66,-.025,.22,.21,ink);hOval(0,.66,-.019,.198,.186,h);hOval(-.06,.72,-.012,.032,.12,tone(h,1.22),-.3);}
 if(hs==='pigtails')for(let k of [-1,1]){hOval(k*.54,.24,-.020,.21,.15,ink,k*.6);hOval(k*.54,.24,-.013,.18,.12,h,k*.6);hOval(k*.45,.22,.005,.055,.055,'#d58c63');}
 head(disc,0,0,.10,.579,.579,ink);head(disc,0,0,.112,.55,.55,skin,0,2);
 hOval(-.48,-.07,.106,.071,.112,ink);hOval(-.48,-.07,.115,.045,.080,skin);
 hOval(.48,-.07,.106,.071,.112,ink);hOval(.48,-.07,.115,.045,.080,skin);
 if(hs==='bald'){for(let k of [-1,1]){hOval(k*.49,.17,.14,.075,.23,ink,k*.2);hOval(k*.49,.17,.145,.060,.20,h,k*.2);}hOval(-.12,.52,.143,.24,.018,h,.18);}
 else if(hs==='curls'){for(let k=0;k<9;k++){let a=.13+k*(Math.PI-.26)/8,xx=.48*Math.cos(a),yy=.23+.31*Math.sin(a);hOval(xx,yy,.14,.145,.142,ink);hOval(xx,yy,.146,.124,.122,h);hOval(xx-.027,yy+.028,.149,.050,.018,tone(h,1.25),-.45);}}
 else if(hs==='tuft'){hOval(0,.47,.14,.21,.14,ink,-.3);hOval(0,.49,.146,.18,.12,h,-.3);}
 else{head(hs==='spiky'?spikeHair:female?femaleHair:maleHair,0,0,.13,1.022,1.025,ink);head(hs==='spiky'?spikeHair:female?femaleHair:maleHair,0,0,.137,1,1,h);head(hairSweep,0,0,.143,1,1,tone(h,1.28));head(hairSweep2,0,0,.144,1,1,tone(h,1.19));head(hairSweep3,0,0,.145,1,1,tone(h,1.22));}
 if(actor.hat==='flatcap'){hOval(0,.49,.157,.62,.18,ink,-.06);hOval(0,.51,.163,.58,.15,'#8d7751',-.06);hOval(.12,.39,.167,.38,.075,ink);hOval(.12,.40,.171,.35,.055,'#a08962');}
 if(['basecap','helmet','straw'].includes(actor.hat)){const hc=actor.hat==='straw'?'#be9b5d':actor.hat==='helmet'?'#e5b94e':actor.accent||tone(shirt,.88);if(actor.hat==='scarf'){for(let k of [-1,1]){hOval(k*.48,-.04,.137,.13,.36,hc,k*.18);hOval(k*.06,-.48,.15,.13,.07,hc,k*.6);}hOval(0,.44,.152,.51,.16,hc);}else{hOval(0,.48,.153,.54,.22,ink);hOval(0,.49,.159,.51,.19,hc);hOval(.08,.36,.168,actor.hat==='straw'?.72:.52,.067,ink);hOval(.08,.37,.174,actor.hat==='straw'?.68:.48,.044,hc);}}
 const blinkPhase=phase9Mod(t+phase*.71+.7,3.85),blink=Math.abs(blinkPhase-1.82)>.105?1:Math.max(.045,Math.abs(blinkPhase-1.82)/.105),eyeScale=Math.max(.035,eyeOpen*blink),eyeY=.02;
 const gaze=(action==='read'||action==='text_phone'?0:.013*Math.sin(local*1.1+phase))+(mood==='shy'?-.012:0),gazeY=['read','text_phone','write','type'].includes(action)?-.019:0;
 for(let side of [-1,1]){
  let ex=side*.166;
  if(mood==='laugh'&&eyeScale<.42)head(lashCurve,ex,eyeY,.155,1,1,ink);
  else{hOval(ex+gaze,eyeY+gazeY,.15,.036,Math.max(.006,.054*eyeScale),ink);if(eyeScale>.36)hOval(ex+gaze-.009,eyeY+gazeY+.018*eyeScale,.155,.009,.011*eyeScale,'#fff7df')}
  head(browShape,ex,.135+browUp+.012*strength*beatMotion,.151,.97,1,ink,side*(browAngle+.05*strength*beatMotion));
  if(blush>.08)hOval(side*.26,-.095,.145,.065*blush,.021*blush,tone(skin,.85))
  if(tears>.08){let down=(local*.52+phase*.16+side*.08)%1;hOval(ex,-.058-down*.16,.16,.016*tears,.030*tears,'#9cd0ed');head(tearShape,ex+.01,-.10-down*.26,.161,.65*tears,.65*tears,'#a9dcf3')}
 }
 if(actor.accessory==='glasses'){for(let k of [-1,1])head(lensRing,k*.166,.022,.167,.12,.105,ink);hOval(0,.028,.17,.052,.014,ink);}
 if(actor.mustache){hOval(-.056,-.105,.165,.080,.030,h,-.14);hOval(.056,-.105,.165,.080,.030,h,.14);}
 // Deterministic speech-mouth amplitude; no actual phoneme recognition.
 const voicing=talk?clamp(power||0)*(.84+.16*Math.abs(sin(local*9+phase))):0;
 if(mood==='shocked'&&!talk){head(openMouth,0,-.186,.155,.71,.98,ink)}
 else if(mood==='laugh'){head(mouthWide,0,-.175,.155,1.02,1.05,ink);head(teeth,0,-.175,.157,.87,.8,'#fff4e5');head(tongue,0,-.189,.158,.85,.8,'#d28c82')}
 else if(voicing>.30){head(openMouth,0,-.182,.155,.70+.35*voicing,Math.max(.18,voicing*speech),ink);if(voicing>.52)head(tongue,0,-.187,.158,.70,voicing*.65,'#d28c82')}
 else if(smile<-.22){head(mouthFrown,0,-.18,.155,.68+.36*Math.abs(smile),1,ink)}
 else if(smile>.33){head(happyMouth,0,-.185,.155,.72+.3*smile,.84+.16*smile,ink)}
 else{head(mouthStraight,0,-.186,.155,1,.85,ink)}
 if(['senior','elder'].includes(actor.ageStyle)||['lolo','lola'].includes(actor.preset)){for(let side of [-1,1]){head(mouthStraight,side*.24,-.068,.156,.46,.40,tone(skin,.69),side*.44);head(mouthStraight,side*.27,-.125,.156,.36,.39,tone(skin,.69),side*.55)}}

 }
 // Stable z sort recreates the approved vector planes; paths are reused per character.
 c.save();c.translate(x,y);c.scale(directed?scale:person.left?-scale:scale,-scale);
 for(const q of commands.sort((a,b)=>a.d-b.d)){c.save();c.translate(q.a,q.b);c.rotate(q.roll);c.scale(q.sx,q.ry);let fill=q.col;if(q.paint===2){const g=c.createLinearGradient(0,-1,0,1);g.addColorStop(0,tone(q.col,.91));g.addColorStop(1,q.col);fill=g;}
  if(q.mesh.ring){c.beginPath();c.arc(0,0,1,0,TAU);c.arc(0,0,.82,0,TAU,true);c.fillStyle=fill;c.fill('evenodd');}
  else{const pts=q.mesh.points;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill();}
  c.restore();
 }
 c.restore();
 if(held&&!(directed&&rear>.7&&['read','text_phone','type','count'].includes(action))){const a=hands[1],center=twoHand||['read','type','count','text_phone'].includes(action),hx=center?(directed?(hands[0].hx+a.hx)/2:0):a.hx,hy=center?(hands[0].hy+a.hy)/2:a.hy,grip=upperPoint(hx,hy,-.035);grip.y=ageY(grip.y);
  c.save();c.translate(x+(directed?1:person.left?-1:1)*grip.x*scale,y-grip.y*scale);
  const propScale=action==='sweep'&&['broom','stick_broom'].includes(held)?grip.y*scale/(propSprite(held).bottom+13):(exchange?mix(k*size,exchange.scale,exchange.blend):k*size)*propGripScale(held);at(0,0,()=>propArtAt(held,t,r.signboard||undefined,'grip'),held==='guitar'?.82:0,propScale);
  const handDot=(xx,yy)=>{c.beginPath();c.ellipse(xx,yy,3.2*k,3.7*k,0,0,TAU);c.fillStyle=ink;c.fill()};if(!center)handDot(0,0);else for(const h of hands){let q=upperPoint(h.hx,h.hy,-.035);handDot((directed?1:person.left?-1:1)*(q.x-grip.x)*scale,-(ageY(q.y)-grip.y)*scale)}c.restore();
 }
 };
})();
