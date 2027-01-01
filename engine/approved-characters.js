// Port of the exact approved procedural wardrobe vector artwork to the production Canvas renderer.
// No image downloads; the original characters and all original IDs remain available.
const APPROVED_DESIGNS={"casual_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ce9b72","shirt":"#437d99","bottom":"#283b50","outfit":"polo","pants":"long"},"curly_male":{"hairStyle":"curls","hair":"#33271e","skin":"#bd865c","shirt":"#d5793b","bottom":"#4e4b40","outfit":"pattern","pants":"shorts"},"tank_sample":{"hairStyle":"spiky","hair":"#292c2b","skin":"#b9815f","shirt":"#ebe5d5","bottom":"#373f56","outfit":"tank","pants":"shorts","sleeves":"none","showShorts":true},"basic_tee":{"hairStyle":"spiky","hair":"#292b32","skin":"#e3b181","shirt":"#718c64","bottom":"#a38b69","outfit":"tee","pants":"shorts","sleeves":"none","showShorts":false},"businessman":{"hairStyle":"sidepart","hair":"#24292e","skin":"#c68e65","shirt":"#36465c","bottom":"#293648","outfit":"suit","pants":"long"},"cook":{"hairStyle":"bun","hair":"#362b24","skin":"#b98259","shirt":"#e6cfa5","bottom":"#545d55","outfit":"apron","pants":"long","accent":"#467f78"},"delivery_rider":{"hairStyle":"spiky","hair":"#272923","skin":"#ce9b75","shirt":"#3b8469","bottom":"#36443e","outfit":"delivery","pants":"long","hat":"basecap","accent":"#ecc29b"},"teacher":{"hairStyle":"bob","hair":"#462f28","skin":"#ce9a76","shirt":"#657b94","bottom":"#3e4052","outfit":"blazer","pants":"long","accessory":"glasses"},"nurse":{"hairStyle":"bob","hair":"#382c25","skin":"#e4b68a","shirt":"#75b5c5","bottom":"#4c8599","outfit":"scrubs","pants":"long"},"student_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ca936c","shirt":"#ebeadf","bottom":"#344b60","outfit":"uniform","pants":"long"},"student_female":{"hairStyle":"ponytail","hair":"#594034","skin":"#e8b58d","shirt":"#f4e8d6","bottom":"#577181","outfit":"uniform","pants":"skirt"},"mom_casual":{"hairStyle":"bob","hair":"#674b3b","skin":"#e0ae87","shirt":"#c98180","bottom":"#6b4e55","outfit":"floral_dress","pants":"skirt"},"bob_female":{"hairStyle":"bob","hair":"#332c38","skin":"#e8bd96","shirt":"#8072a4","bottom":"#3a4258","outfit":"sweater","pants":"long"},"ponytail_female":{"hairStyle":"ponytail","hair":"#443129","skin":"#cf9b72","shirt":"#bb647c","bottom":"#6e3e52","outfit":"dress"},"lolo":{"hairStyle":"bald","hair":"#d6d4cb","skin":"#d5a17b","shirt":"#aec0b1","bottom":"#716b52","outfit":"polo","pants":"long","ageStyle":"senior","mustache":true,"accessory":"cane"},"senior_man":{"hairStyle":"sidepart","hair":"#8c8b80","skin":"#ba8967","shirt":"#996340","bottom":"#574735","outfit":"vest","pants":"long","ageStyle":"senior","mustache":true,"accessory":"glasses","hat":"flatcap"},"grandpa_formal":{"hairStyle":"bald","hair":"#d9d5ce","skin":"#e0af89","shirt":"#eee5ce","bottom":"#494747","outfit":"barong","pants":"long","ageStyle":"senior"},"grandpa_farmer":{"hairStyle":"bald","hair":"#c2b7a3","skin":"#b78460","shirt":"#ac5e50","bottom":"#5f5545","outfit":"plaid","pants":"long","ageStyle":"senior","hat":"straw"},"lola":{"hairStyle":"bun","hair":"#b6b4ae","skin":"#e2b794","shirt":"#698fa2","bottom":"#344958","outfit":"floral","pants":"skirt","ageStyle":"senior","accessory":"glasses"},"senior_woman":{"hairStyle":"curls","hair":"#bcb7b1","skin":"#dca77f","shirt":"#9c5363","bottom":"#763d52","outfit":"cardigan","pants":"skirt","ageStyle":"senior"},"grandma_casual":{"hairStyle":"bun","hair":"#bcb5a9","skin":"#d9a783","shirt":"#7e956b","bottom":"#494b41","outfit":"blouse","pants":"skirt","ageStyle":"senior","accent":"#8272a2"},"boy":{"hairStyle":"spiky","hair":"#342d29","skin":"#d8a373","shirt":"#bd5547","bottom":"#3b5b73","outfit":"striped","pants":"shorts","size":0.78},"girl":{"hairStyle":"pigtails","hair":"#48362f","skin":"#e5b38b","shirt":"#d9b34a","outfit":"dress","size":0.78},"baby_onesie":{"hairStyle":"tuft","hair":"#42352b","skin":"#dfab82","shirt":"#e2bc64","bottom":"#e2bc64","outfit":"onesie","pants":"shorts","size":0.57}};
for(const [id,p] of Object.entries(APPROVED_DESIGNS)){
 const female=['ponytail','bob','long','bun','pigtails'].includes(p.hairStyle);
 CHARACTER_PRESETS['ls_'+id]={approvedDesign:id,style:female?'female':'male',skin:p.skin,hair:p.hair,shirt:p.shirt,bottom:p.bottom||'#344957'};
}
// Palm coordinates start at the wrist. Positive artwork y points down.
// The same paths are used by the shot renderer and the detail tests.
const CARTOON_HAND=(()=>{
 const shapes={
  open:['M-5 0 Q-7 -2 -10 -7 L-15 -14 C-17 -18 -13 -20 -10 -17 L-7 -14 L-9 -26 C-10 -31 -4 -31 -3 -27 L-2 -20 L-2 -30 C-2 -35 4 -35 4 -30 L4 -20 L6 -26 C7 -30 13 -28 12 -24 L10 -12 Q10 -4 5 0 Q0 3 -5 0Z','M-7 -14 Q-2 -13 -2 -9 M-2 -17 L4 -17'],
  wave:['M-5 0 C-7 -1 -11 -8 -16 -14 C-19 -18 -15 -21 -11 -18 L-7 -15 L-12 -28 C-14 -33 -8 -35 -6 -30 L-2 -21 L-2 -34 C-2 -39 5 -39 5 -34 L5 -21 L10 -30 C12 -34 18 -31 16 -26 L11 -12 Q10 -4 5 0 Q0 3 -5 0Z','M-7 -15 Q-1 -14 -1 -8 M-1 -17 Q2 -16 6 -18'],
  fist:['M-6 0 Q-12 -5 -12 -12 Q-12 -17 -9 -18 L-9 -22 Q-8 -27 -3 -25 Q1 -29 5 -25 Q11 -26 11 -20 L11 -12 Q11 -4 6 0 Q0 3 -6 0Z','M-10 -17 Q-7 -20 1 -16 Q4 -12 0 -11 L-5 -12 M-3 -24 L-3 -19 M4 -24 L4 -17 Q7 -15 10 -17'],
  point:['M-5 0 Q-12 -5 -12 -15 Q-12 -19 -8 -19 L-8 -34 C-8 -40 -1 -40 -1 -34 L-1 -21 Q3 -24 6 -21 Q12 -21 12 -15 L11 -9 Q10 -3 5 0 Q0 3 -5 0Z','M-9 -18 Q-5 -19 0 -15 Q2 -11 -2 -10 L-6 -11 M5 -20 L5 -15 Q7 -13 11 -15'],
  grip:['M-5 0 Q-10 -2 -12 -9 L-13 -18 Q-12 -23 -8 -20 L-5 -16 L-4 -22 Q-3 -26 2 -24 Q7 -26 10 -21 L10 -11 Q9 -3 5 0 Q0 3 -5 0Z','M-10 -18 L-5 -13 Q-1 -10 -4 -6'],
  fingers:['M1 -22 Q10 -25 11 -20 Q12 -18 10 -16 Q13 -13 10 -10 Q10 -6 4 -6 L1 -6 Q-4 -7 -2 -11 Q-6 -14 -3 -17 Q-5 -21 1 -22Z','M-3 -17 L6 -17 M-2 -11 L6 -11']
 };
 const paths={};
 function paint(p,pose,skin,ink='#2b2027'){
  const [shape,crease]=paths[pose]||(paths[pose]=shapes[pose].map(d=>new Path2D(d)));
  p.save();p.lineCap=p.lineJoin='round';p.strokeStyle=ink;
  p.fillStyle=skin;p.fill(shape);p.save();p.clip(shape);
  p.fillStyle='rgba(93,33,20,.16)';p.beginPath();p.moveTo(-20,-18);p.quadraticCurveTo(-4,2,14,-8);p.lineTo(14,5);p.lineTo(-20,5);p.fill();p.restore();
  p.lineWidth=2.6;p.stroke(shape);p.lineWidth=1.65;p.stroke(crease);p.restore();
 }
 return paint;
})();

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
const earArt=poly2(pathParts(cubic([-.15,1],[.65,1],[1,.54],[.84,-.15]),cubic([.84,-.15],[.65,-.70],[.20,-1],[-.28,-.91]),cubic([-.28,-.91],[-.9,-.72],[-1,-.16],[-.85,.43]),cubic([-.85,.43],[-.73,.88],[-.40,1],[-.15,1])).slice(0,-1));
const earFold=poly2(pathParts(cubic([-.55,.43],[-.12,.74],[.65,.38],[.45,-.34]),cubic([.45,-.34],[.39,-.03],[.15,.38],[-.55,.43])).slice(0,-1));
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
  function art(mesh,a,b,d,sx,ry,col,roll=0,paint=1){let q=upper?upperPoint(a,b,bodyOffset):{x:a,y:b+bodyOffset};if(directed&&section==='torso'){q.x*=.78+.22*Math.abs(YC);sx*=.78+.22*Math.abs(YC)}
 if(directed&&section==='frontCloth'){if(front<.07)return;q.x=q.x*front+.045*YS;sx*=Math.max(.10,front)}
 if(directed&&section==='backCloth'){if(rear<.07)return;q.x=q.x*rear-.040*YS;sx*=Math.max(.10,rear)}
 if(section!=='head'){q.y=ageY(q.y);ry*=bodyRatio}else q.y=ageY(q.y);
 commands.push({mesh,a:q.x,b:q.y,d,sx,ry,col,roll:roll+(upper?lean:0),paint})}
  function oval(a,b,d,sx,ry,col,roll=0){art(disc,a,b,d,sx,ry,col,roll)}
  function bar(a,b,c,d,depth,w,col){let dx=c-a,dy=d-b;art(rounded,(a+c)/2,(b+d)/2,depth,w,Math.hypot(dx,dy)/2+w*.30,col,Math.atan2(-dx,dy))}
  function outline(mesh,a,b,depth,sx,ry,col,edge=.031){art(mesh,a,b,depth,sx+edge,ry+edge,ink);art(mesh,a,b,depth+.006,sx,ry,col)}
  skyContactShadow(x,y,k*size,r,walk?.42:1);
  for(const side of [-1,1]){
   const foot=gait.foot(side),danceStep=action==='dance'?side*.065*sin(local*3.5):0,danceFoot=action==='dance'?Math.max(0,side*sin(local*7))*.042:0;
   const hipX=.115*side*(directed?YC:1)+sway+(directed?side*YS*.024:0),hipY=.905+bob+hop-sitDrop,fx=directed?(foot.worldX??(side*.15*YC+foot.shift*YS+side*YS*.018))+danceStep:side*.15+foot.shift+danceStep,fy=.033+foot.lift+jumpLift+danceFoot+(directed?(foot.worldY!=null?foot.worldY/bodyRatio:(foot.shift*YC*.21+side*YS*.018)):0);
   // Knee bend follows the lifted foot; planted soles remain on the baseline.
   const dx=fx-hipX,dy=fy-hipY,len=Math.max(.01,Math.hypot(dx,dy)),bend=Math.min(.12,Math.sqrt(Math.max(0,.455**2-(len*.5)**2)))*(.25+.75*Math.min(1,foot.lift*9)),dir=directed?YS:side*.32;
   const kx=seated?side*.30*(directed?YC:1):(hipX+fx)*.5-dir*dy/len*bend,ky=seated?.30:(hipY+fy)*.5+dir*dx/len*bend;
   // Individual contact occlusion is attached to the projected sole, not the root.
   if(walk){
    const groundY=fy-foot.lift-jumpLift-danceFoot;
    const xx=x+(directed||!person.left?1:-1)*fx*scale,yy=y-ageY(groundY)*scale+ageY(.031)*scale;
    c.save();c.translate(xx,yy);c.scale(1,.30);
    const rad=scale*.108,g=c.createRadialGradient(0,0,0,0,0,rad);
    g.addColorStop(0,'rgba(29,23,26,'+( .44*(1-Math.min(1,foot.lift*7)))+')');g.addColorStop(1,'rgba(29,23,26,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,0,rad,0,TAU);c.fill();c.restore();
   }
   const dd=directed?-side*YS*.012:0;const legInk=directed&&side*YS>0?'#51434a':ink;bar(hipX,hipY,kx,ky,.011+dd,.017,legInk);bar(kx,ky,fx,fy,.012+dd,.017,legInk);oval(fx,fy,.014+dd,directed?.045+.027*sideView:.072,.031,legInk,-foot.lift*.8*(directed?YS:1))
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
 // Reverse panels carry fabric prints only. Buttons, lapels and
 // pocket stitching are confined to the front, including near profile.
 if(['pattern','floral','floral_dress'].includes(outfit)){for(let j=0;j<8;j++){let a=(j%3-1)*.125,b=1.09+Math.floor(j/3)*.15;for(let n=0;n<5;n++){let d=n*TAU/5;art(floralPetal,a+.016*cos(d),b+.016*sin(d),.084,.017,.024,outfit==='pattern'?'#f7cb8e':'#f7e6d5',d-PI/2)}dot(a,b,'#b99b60',.008,.100)}}
 if(outfit==='striped'||outfit==='plaid'){for(let yy of [1.06,1.16,1.26,1.36,1.46])line(-.18,yy,.18,yy,lit,.019,.085);if(outfit==='plaid')for(let xx of [-.13,-.06,0,.06,.13])line(xx,1.02,xx,1.44,dark,.008,.09)}
 if(outfit==='apron'){for(let d of [-1,1])bar(d*.13,1.45,-d*.11,1.12,.09,.026,actor.accent||'#4b8279');line(-.18,1.12,.18,1.12,dark,.012,.09)}
 if(dress||pants==='skirt'){art(hemPanel,0,1.23,.087,1,1,dress?tone(shirt,.94):bottom);for(let d of [-1,1])line(d*.10,1.10,d*.13,.97,seam,.004,.092)}
 section='torso';
 if(sideView>.4 && rear<.45){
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
 // Draw from projected joints, including child and teen proportions.
 function armSegment(ax,ay,bx,by,z){
  const a=upperPoint(ax,ay,bodyOffset),b=upperPoint(bx,by,bodyOffset);
  a.y=ageY(a.y);b.y=ageY(b.y);
  commands.push({arm:true,a:a.x,b:a.y,dx:b.x-a.x,dy:b.y-a.y,d:z});
 }
 // Upper arm and forearm are joined in the same coordinate space as the wrist.
 function wrist(side,x,y,ex,ey,depth,pose){
  const unit=.0046,dx=x-ex,dy=y-ey;
  let roll=Math.atan2(-dx,dy);
  if(pose==='wave')roll=-side*(.34+.30*sin(local*8));
  if(pose==='point')roll=-(x<0?-1:1)*1.50;
  if(pose==='grip')roll=-side*.24;
  const flip=pose==='wave'||pose==='point'||pose==='grip'?side:-side;
  const point=upperPoint(x,y,bodyOffset);
  const cmd={a:point.x,b:ageY(point.y),d:depth+.005,roll:roll+lean,sx:unit*flip,ry:-unit,hand:pose,col:skin};
  commands.push(cmd);
  hands.push({hx:x,hy:y,cmd});
 }
 for(const side of [-1,1]){
  const right=side===1,cycle=(1-cos(local*4+phase))/2,pulse=gestureBeat(local,phase+side*.35),beat=sin(PI*p),sx=side*.235,sy=1.46;
  // Relaxed bare stick limbs: stable shoulders, gravity-aligned elbows, modest
  // opposite-leg swing, and a single speech-driven gesture rather than akimbo.
  if(!held&&actor.accessory!=='cane'&&(walk||['talk','walk_talk','idle','nod','shake'].includes(action))){
   const swing=walk?-gait.swing(side):0;
   const emphasis=talk?strength*(.12+.88*mouthPower)*smooth(.46+.54*pulse)*(right?1:.24):0;
   const upperAngle=.38*swing+.20*emphasis,foreAngle=upperAngle+.12+.89*emphasis;
   const upperOut=.032+.085*emphasis,foreOut=.018+.13*emphasis;
   // The rear shoulder follows the silhouette. Ease away from the
   // centreline so the projected wrist cannot cross the actor's back.
   const near=side*YS<0,profile=smooth((sideView-.54)/.46);
   const wrap=smooth(rear/.62);
   const sx2=directed?mix(sx*YC-.045*YS*profile,-side*.218,wrap):sx;
   const followBack=v=>rear>0?mix(v,-side*Math.max(.274*(.82+.18*rear),Math.min(.375,-side*v)),wrap):v;
   const boundSwing=(v,reach)=>followBack(mix(v,turn*Math.max(-reach,turn*v),profile));
   // Let the far hand peek past the silhouette on its forward swing.
   const silhouette=side*(front-rear)*.045;
   const upperForward=.275*Math.sin(upperAngle),foreForward=.265*Math.sin(foreAngle);
   const ex=boundSwing(sx2+side*upperOut*(directed?YC:1)+(directed?YS*upperForward:side*upperForward*.18),.108);
   const ey=sy-.275*Math.cos(upperAngle);
   const hx=boundSwing(ex+silhouette+side*foreOut*(directed?YC:1)+(directed?YS*foreForward:side*foreForward*.18),.132);
   const hy=ey-.265*Math.cos(foreAngle);
   const depth=directed?(near&&rear<.62?.138:.010):.028;
   armSegment(sx2,sy,ex,ey,depth);armSegment(ex,ey,hx,hy,depth+.002);
   wrist(side,hx,hy,ex,ey,depth,mood==='angry'||gait.run?'fist':'open');continue
  }
  let hx=side*(.325+.012*pulse),hy=.94,gesture='rest';
  if(walk){const swing=-gait.swing(side);hx+=swing*(gait.run?.15:.09);hy+=Math.abs(swing)*(gait.run?.18:.065);if(held&&right){hx=.36;hy=1.10;gesture='grip'}}
  else if(action==='wave'&&right){hx=.565+.045*sin(local*8);hy=1.65+.025*sin(local*4);gesture='open';}
  else if(action==='point'&&right){hx=.685+.06*beat;hy=1.385+.035*pulse;gesture='point';}
  else if(action==='clap'||action==='plead'||action==='cover'){hx=side*(action==='clap'?.022+.14*Math.abs(sin(local*5)):.052);hy=action==='cover'?1.76:1.25+.025*pulse;gesture='open';}
  else if(action==='cry'||action==='wipe'){const u=.5+.5*sin(local*3.3);hx=right?.22-.07*u:-.15;hy=right?1.27+.43*u:1.16;gesture=right?'open':'rest';}
  else if(action==='cross'){hx=-side*.12;hy=1.22;}
  else if(action==='comfort'||action==='knock'){if(right){hx=action==='knock'?.53+.08*sin(local*10):.54;hy=(action==='knock'?1.445:1.36)+.035*pulse;gesture=action==='comfort'?'open':'grip';}}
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
  else if(held&&right){const tall=['paddle','fishing_net','broom','stick_broom','umbrella'].includes(held);hx=tall?.49:.455;hy=tall?.88:1.15;}
  else if(talk&&right){let amp=mood==='angry'?.13:mood==='sad'?.04:.10;hx=.34+amp*(.5+.5*beatMotion)*strength;hy=1.10+.20*strength*(.5+.5*beatMotion)*(.4+.6*mouthPower);gesture=mood==='angry'?'grip':'open';}
  else if(talk&&!right){hx=-.31-.09*strength*Math.max(0,-beatMotion);hy=1.02+.12*strength*Math.max(0,-beatMotion);gesture='open';}
  else if(mood==='sad'||mood==='shy'){hx=side*.14;hy=1.10;}
  let dx=hx-sx,dy=hy-sy,len=Math.max(.001,Math.hypot(dx,dy));const maxReach=action==='sweep'?.65:.565;if(!exchange&&len>maxReach){hx=sx+dx*maxReach/len;hy=sy+dy*maxReach/len;dx=hx-sx;dy=hy-sy;len=maxReach}const bend=Math.sqrt(Math.max(.001,.285**2-(len*.5)**2));
  const relaxed=gesture==='rest'&&side*hx>.285&&hy<1.04;
  const carrying=held&&right&&action==='hold'&&!twoHand&&hy>=1;
  const elbow=side*Math.tanh((side*dx+.54*dy-.043)*12);
  const ex=relaxed?side*.304:carrying?side*.293:(hx+sx)*.5+elbow*dy/len*bend;
  const ey=relaxed?1.195:carrying?1.17:(hy+sy)*.5-elbow*dx/len*bend;
  let SX=sx,EX=ex,HX=hx;
  let depth=Math.abs(hx)<.24?.13:.028;
  if(directed){const near=side*YS<0;depth=near?.138:.010;SX=sx*YC+side*YS*.034;const fore=walk?-gait.swing(side)*.15:(right&&held?.25:right&&gesture!=='rest'?.22:.02);HX=hx*YC+YS*fore;EX=ex*YC+YS*fore*.4; if(!walk&&held&&right){HX+=YS*.10;EX+=YS*.05}}
  const grips=held&&(right||twoHand||['read','type','count','text_phone','sweep'].includes(action));
  const pose=grips||actor.accessory==='cane'&&!right?'grip':right&&action==='wave'?'wave':right&&action==='point'?'point':gesture==='grip'||mood==='angry'||action==='run'?'fist':'open';
  // Project the extended reach in profile. Keep a turned-away hand
  // behind the shirt if it is on the far side of the body.
  if(directed&&right&&['point','wave'].includes(action)){
   const reach=action==='wave'?.53:.47;
   HX=hx*YC+YS*reach;EX=ex*YC+YS*reach*.54;
  }
  if(directed&&rear>.62)depth=.010;
  if(carrying&&(!directed||front>.90))depth=.138;
  if(directed&&sideView<.001&&front>.99)depth=Math.abs(hx)<.24?.13:.028;
  armSegment(SX,sy,EX,ey,depth);armSegment(EX,ey,HX,hy,depth+.002);
  wrist(side,HX,hy,EX,ey,depth,pose);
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
 // One round skull and one set of facial landmarks for the entire turn.
 // Longitude is measured around the scalp, not changed by discrete direction IDs.
 const radius=.55,earShade=tone(skin,.76),hairLight=tone(h,1.22);
 const project=(lx,z)=>({x:lx*YC+z*YS,depth:z*YC-lx*YS});
 const surface=(lx,yy)=>Math.sqrt(Math.max(.018,radius*radius-lx*lx-yy*yy));
 const rearX=-YS*.43;
 if(hs==='ponytail'){
  const sw=.020*sin(local*3.5+phase)+.034*gait.swing(1),px=rearX+front*.43;
  hOval(px,-.22,-.027,.18,.37,ink,sw-.18*YS);hOval(px,-.22,-.019,.158,.345,h,sw-.18*YS);
  hOval(px-.035,-.19,-.012,.026,.23,hairLight,sw-.18*YS);hOval(px,.105,-.007,.063,.048,'#ae7770');
  if(rear>.15){const f=smooth(rear);hOval(px,-.22,.151,.18*f,.37*f,ink,sw);hOval(px,-.22,.154,.158*f,.345*f,h,sw);hOval(px,.105,.158,.063*f,.048*f,'#ae7770')}
 }
 if(hs==='long'||hs==='bob'){hOval(rearX*.32,-.13,-.025,.56,hs==='long'?.65:.43,ink);hOval(rearX*.32,-.13,-.019,.535,hs==='long'?.62:.405,h)}
 if(hs==='bun'){hOval(rearX*.45,.60,-.025,.22,.185,ink);hOval(rearX*.45,.60,-.019,.195,.162,h);hOval(rearX*.45-.055,.65,-.012,.027,.10,hairLight,-.25)}
 if(hs==='pigtails')for(const d of [-1,1]){const p=project(d*.49,-.15);hOval(p.x,.22,p.depth>0?.126:-.02,.17,.145,ink,d*.45);hOval(p.x,.22,p.depth>0?.129:-.014,.148,.123,h,d*.45)}
 // Far ears are behind the outline; near ear moves naturally across the skull.
 for(const d of [-1,1]){
  const ear=project(d*.555,-.035),near=ear.depth>0;
  // Preserve the approved straight-on artwork exactly.
  if(sideView<.00001&&!rear){
   const visibility=near?1:smooth(1-Math.abs(ear.depth)/.27);
   const ex=ear.x,ey=-.075,ez=near?.150:.092,w=(.053+.013*sideView)*visibility;
   head(earArt,ex,ey,ez,d*(w+.008),.092*visibility,ink,d*.16);
   head(earArt,ex,ey,ez+.003,d*w,.080*visibility,skin,d*.16);
   head(earFold,ex,ey+.006,ez+.005,d*.030*visibility,.049*visibility,earShade,d*.14);
   continue;
  }
  const rearView=smooth(rear/.84),toward=-d*YS,visible=toward>=0?1:Math.max(rearView,1-smooth(sideView/.34));
  if(visible<.015)continue;
  const ex=mix(ear.x-.092*YS, -d*.578,rearView),ey=-.061-.014*(1-sideView);
  const z=toward>.13&&rearView<.98?.150:.092;
  const w=(.050+.016*sideView)*visible,height=(.085+.009*sideView)*visible;
  const orientation=turn;
  head(earArt,ex,ey,z,orientation*(w+.008*visible),height,ink,-turn*.13);
  head(earArt,ex,ey,z+.003,orientation*w,height*.86,skin,-turn*.13);
  head(earFold,ex,ey+.006,z+.005,turn*.044*visible,.060*visible,earShade,-turn*.13);
  if(toward>.2&&rearView<.98)hOval(ex-turn*.012,ey-.011,z+.007,.008,.015,earShade,-turn*.24);

 }
 head(disc,0,0,.10,.579,.579,ink);head(disc,0,0,.112,radius,radius,skin,0,2);
 if(hs==='bald'){
  for(const d of [-1,1]){const p=project(d*.47,-.08);if(p.depth>-.18){const f=smooth((p.depth+.18)/.24);hOval(p.x,.12,.137,.076*f,.205,h,d*.20)}}
  if(rear>.01)hOval(0,-.30,.134,.43*rear,.16,h);
  hOval(-.12*YC,.515,.142,.19,.014,h,.18);
 }else if(hs==='tuft'){
  const p=project(-.06,.08);hOval(p.x,.48,.137,.19,.12,ink,-.25*YC);hOval(p.x,.49,.141,.166,.10,h,-.25*YC);
 }else{
  // Smooth hairline around the visible hemisphere, low nape in rear.
  const edge=[],n=32;
  for(let i=0;i<=n;i++){
   const theta=-PI/2+i*PI/n,longitude=theta-yaw,f=Math.max(0,cos(longitude)),b=Math.max(0,-cos(longitude));
   const sweep=hs==='spiky'?.07*sin(longitude*11):hs==='curls'?.018*sin(longitude*17):.095*sin(longitude+.45)*f;
   const hairline=.075+.18*f-.43*b+sweep+(female?.025:0);
   const yy=mix(hairline,-.55*cos(theta),smooth(rear/.95));
   const xx=Math.sqrt(Math.max(.02,radius*radius-hairline*hairline))*sin(theta);
   edge.push([mix(xx,.562*sin(theta),smooth(rear/.95)),yy]);
  }
  const right=edge.at(-1),left=edge[0],a0=Math.atan2(right[1],right[0]),a1=Math.atan2(left[1],left[0]);
  const arc=[];for(let i=0;i<=32;i++){let a=mix(a0,a1<0?a1+TAU:a1,i/32),rad=.567+(hs==='spiky'?.035*Math.max(0,cos(a*13-yaw*3))**5:0);arc.push([rad*cos(a),rad*sin(a)])}
  const cap=poly2([...edge,...arc]);head(cap,0,0,.132,1.026,1.025,ink);head(cap,0,0,.138,1,1,h);
  if(hs==='curls'){for(let j=0;j<9;j++){let a=.14+j*(PI-.28)/8;hOval(.458*cos(a),.21+.30*sin(a),.144,.135,.132,ink);hOval(.458*cos(a),.21+.30*sin(a),.147,.116,.114,h);hOval(.458*cos(a)-.024,.23+.30*sin(a),.149,.042,.016,hairLight,-.4)}}
  else{head(hairSweep,-YS*.035,0,.144,.91,1,hairLight);head(hairSweep2,-YS*.045,0,.145,.82,1,tone(h,1.15));if(rear>.12)head(hairSweep3,-.015,.002,.146,.9,.96,tone(h,1+.18*rear))}
 }
 if(actor.hat){const hc=actor.hat==='straw'?'#be9b5d':actor.hat==='flatcap'?'#8d7751':actor.hat==='helmet'?'#e5b94e':actor.accent||tone(shirt,.88);hOval(0,.47,.17,.56,.19,ink);hOval(0,.49,.173,.53,.16,hc);hOval(YS*.22,.36,.178,actor.hat==='straw'?.67:.36+.12*sideView,.061,hc)}
 const blinkPhase=phase9Mod(t+phase*.71+.7,3.85),blink=Math.abs(blinkPhase-1.82)>.105?1:Math.max(.045,Math.abs(blinkPhase-1.82)/.105),op=eyeOpen*blink;
 const lookingDown=['read','text_phone','write','type'].includes(action),gaze=lookingDown?0:.010*sin(local*1.1+phase);
 for(const d of [-1,1]){
  const lx=d*.166,eye=project(lx,surface(lx,.02)),vis=smooth((eye.depth+.015)/.19);
  if(vis<.03)continue;
  const ex=eye.x*(1-.13*sideView),ey=.02-(lookingDown?.020:0),w=Math.max(.53,eye.depth/.51)*vis;
  if(mood==='laugh'&&op<.42)head(lashCurve,ex,ey,.156,w,vis,ink);
  else{hOval(ex+gaze*w,ey,.156,.036*w,Math.max(.005,.054*op)*vis,ink);if(op>.36)hOval(ex-.008*w,ey+.016*op,.159,.008*w,.010*op*vis,'#fff7df')}
  const brow=project(lx,surface(lx,.135+browUp));head(browShape,brow.x*(1-.13*sideView),.135+browUp+.009*strength*beatMotion,.155,w,vis,ink,d*(browAngle+.04*strength*beatMotion));
  if(blush>.08)hOval(ex,-.095,.151,.058*blush*w,.021*blush*vis,tone(skin,.88));
  if(tears>.08)head(tearShape,ex,-.095-phase9Mod(local*.55+phase*.15,1)*.17,.161,.65*w,.65*vis,'#a9dcf3');
  if(actor.accessory==='glasses')head(lensRing,ex,.024,.167,.12*w,.103*vis,ink);
 }
 if(actor.accessory==='glasses'&&front>.12)hOval(YS*.48,.028,.17,.052*front,.012,ink);
 // Nose emerges gradually at profile; no floating/disconnected facial feature.
 const nose=project(0,.535),noseVis=smooth((nose.depth+.085)/.20);
 if(noseVis>.02&&sideView>.10)hOval(nose.x,-.058,.164,.028*sideView*noseVis,.018*noseVis,tone(skin,.85),-.2*YS);
 const mouth=project(0,surface(0,-.185)),mv=smooth((mouth.depth+.16)/.20),mw=Math.max(.57,front)*mv;
 if(mv>.025){
  const mx=mouth.x*(1-.13*sideView),voice=talk?clamp(power||0)*(.88+.12*Math.abs(sin(local*9+phase))):0;
  if(actor.mustache){for(const d of [-1,1])hOval(mx+d*.048*mw,-.108,.171,.07*mw,.027*mv,h,d*.14)}
  if(mood==='laugh'){head(mouthWide,mx,-.175,.165,1.02*mw,1.05*mv,ink);head(teeth,mx,-.175,.167,.87*mw,.8*mv,'#fff4e5');head(tongue,mx,-.189,.168,.85*mw,.8*mv,'#d28c82')}
  else if(voice>.14||mood==='shocked'){const opening=Math.max(mood==='shocked'?.65:.10,voice*speech);head(openMouth,mx,-.182,.165,(.72+.28*voice)*mw,opening*mv,ink);if(voice>.52)head(tongue,mx,-.187,.168,.70*mw,voice*.65*mv,'#d28c82')}
  else head(smile<-.22?mouthFrown:smile>.33?happyMouth:mouthStraight,mx,-.185,.165,mw,.85*mv,ink);
  if(['senior','elder'].includes(actor.ageStyle))for(const d of [-1,1]){const z=project(d*.24,surface(d*.24,-.08));if(z.depth>0)head(mouthStraight,z.x,-.08,.156,.42*mw,.40*mv,tone(skin,.69),d*.44)}
 }
 // Stable z sort recreates the approved vector planes; paths are reused per character.
 c.save();c.translate(x,y);c.scale(directed?scale:person.left?-scale:scale,-scale);
 for(const q of commands.sort((a,b)=>a.d-b.d)){c.save();c.translate(q.a,q.b);
  if(q.arm){c.lineCap='round';c.lineWidth=.032;c.strokeStyle=ink;c.beginPath();c.moveTo(0,0);c.lineTo(q.dx,q.dy);c.stroke();c.restore();continue}
  c.rotate(q.roll);c.scale(q.sx,q.ry);let fill=q.col;if(q.paint===2){const g=c.createLinearGradient(0,-1,0,1);g.addColorStop(0,tone(q.col,.91));g.addColorStop(1,q.col);fill=g;}
  if(q.hand)CARTOON_HAND(c,q.hand,q.col,ink);
  else if(q.mesh.ring){c.beginPath();c.arc(0,0,1,0,TAU);c.arc(0,0,.82,0,TAU,true);c.fillStyle=fill;c.fill('evenodd');}
  else{const pts=q.mesh.points;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill();}
  c.restore();
 }
 c.restore();
 if(held&&!(directed&&rear>.7&&['read','text_phone','type','count'].includes(action))){const a=hands[1],center=twoHand||['read','type','count','text_phone'].includes(action),hx=center?(directed?(hands[0].hx+a.hx)/2:0):a.hx,hy=center?(hands[0].hy+a.hy)/2:a.hy,grip=upperPoint(hx,hy,-.035);grip.y=ageY(grip.y);
  c.save();c.translate(x+(directed?1:person.left?-1:1)*grip.x*scale,y-grip.y*scale);
  const propScale=action==='sweep'&&['broom','stick_broom'].includes(held)?grip.y*scale/(propSprite(held).bottom+13):(exchange?mix(k*size,exchange.scale,exchange.blend):k*size)*propGripScale(held);const handle=['hammer','microphone','paintbrush','flashlight','wrench'].includes(held);
  const handleShift=handle?-.066*scale:0;
  at(handle?(directed?1:person.left?-1:1)*.016*scale:0,handleShift,()=>propArtAt(held,t,r.signboard||undefined,'grip'),held==='guitar'?.82:0,propScale);
  c.restore();
  c.save();c.translate(x,y);c.scale(directed?scale:person.left?-scale:scale,-scale);
  for(const {cmd:q} of hands)if(q.hand==='grip'&&!(rear>.45&&Math.abs(q.a)<.24)){
   c.save();c.translate(q.a,q.b);c.rotate(q.roll);c.scale(q.sx,q.ry);CARTOON_HAND(c,'fingers',skin,ink);c.restore();
  }
  c.restore();
 }
 };
})();
