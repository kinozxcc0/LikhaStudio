// Port of the exact approved procedural wardrobe vector artwork to the production Canvas renderer.
// No image downloads; the original characters and all original IDs remain available.
const APPROVED_DESIGNS={"casual_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ce9b72","shirt":"#437d99","bottom":"#283b50","outfit":"polo","pants":"long"},"curly_male":{"hairStyle":"curls","hair":"#33271e","skin":"#bd865c","shirt":"#d5793b","bottom":"#4e4b40","outfit":"pattern","pants":"shorts"},"tank_sample":{"hairStyle":"spiky","hair":"#292c2b","skin":"#b9815f","shirt":"#ebe5d5","bottom":"#373f56","outfit":"tank","pants":"shorts","sleeves":"none","showShorts":true},"basic_tee":{"hairStyle":"spiky","hair":"#292b32","skin":"#e3b181","shirt":"#718c64","bottom":"#a38b69","outfit":"tee","pants":"shorts","sleeves":"none","showShorts":false},"businessman":{"hairStyle":"sidepart","hair":"#24292e","skin":"#c68e65","shirt":"#36465c","bottom":"#293648","outfit":"suit","pants":"long"},"cook":{"hairStyle":"bun","hair":"#362b24","skin":"#b98259","shirt":"#e6cfa5","bottom":"#545d55","outfit":"apron","pants":"long","accent":"#467f78"},"delivery_rider":{"hairStyle":"spiky","hair":"#272923","skin":"#ce9b75","shirt":"#3b8469","bottom":"#36443e","outfit":"delivery","pants":"long","hat":"basecap","accent":"#ecc29b"},"teacher":{"hairStyle":"bob","hair":"#462f28","skin":"#ce9a76","shirt":"#657b94","bottom":"#3e4052","outfit":"blazer","pants":"long","accessory":"glasses"},"nurse":{"hairStyle":"bob","hair":"#382c25","skin":"#e4b68a","shirt":"#75b5c5","bottom":"#4c8599","outfit":"scrubs","pants":"long"},"student_male":{"hairStyle":"sidepart","hair":"#302621","skin":"#ca936c","shirt":"#ebeadf","bottom":"#344b60","outfit":"uniform","pants":"long"},"student_female":{"hairStyle":"ponytail","hair":"#594034","skin":"#e8b58d","shirt":"#f4e8d6","bottom":"#577181","outfit":"uniform","pants":"skirt"},"mom_casual":{"hairStyle":"bob","hair":"#674b3b","skin":"#e0ae87","shirt":"#c98180","bottom":"#6b4e55","outfit":"floral_dress","pants":"skirt"},"bob_female":{"hairStyle":"bob","hair":"#332c38","skin":"#e8bd96","shirt":"#8072a4","bottom":"#3a4258","outfit":"sweater","pants":"long"},"ponytail_female":{"hairStyle":"ponytail","hair":"#443129","skin":"#cf9b72","shirt":"#bb647c","bottom":"#6e3e52","outfit":"dress"},"lolo":{"hairStyle":"bald","hair":"#d6d4cb","skin":"#d5a17b","shirt":"#aec0b1","bottom":"#716b52","outfit":"polo","pants":"long","ageStyle":"senior","mustache":true,"accessory":"cane"},"senior_man":{"hairStyle":"sidepart","hair":"#8c8b80","skin":"#ba8967","shirt":"#996340","bottom":"#574735","outfit":"vest","pants":"long","ageStyle":"senior","mustache":true,"accessory":"glasses","hat":"flatcap"},"grandpa_formal":{"hairStyle":"bald","hair":"#d9d5ce","skin":"#e0af89","shirt":"#eee5ce","bottom":"#494747","outfit":"barong","pants":"long","ageStyle":"senior"},"grandpa_farmer":{"hairStyle":"bald","hair":"#c2b7a3","skin":"#b78460","shirt":"#ac5e50","bottom":"#5f5545","outfit":"plaid","pants":"long","ageStyle":"senior","hat":"straw"},"lola":{"hairStyle":"bun","hair":"#b6b4ae","skin":"#e2b794","shirt":"#698fa2","bottom":"#344958","outfit":"floral","pants":"skirt","ageStyle":"senior","accessory":"glasses"},"senior_woman":{"hairStyle":"curls","hair":"#bcb7b1","skin":"#dca77f","shirt":"#9c5363","bottom":"#763d52","outfit":"cardigan","pants":"skirt","ageStyle":"senior"},"grandma_casual":{"hairStyle":"bun","hair":"#bcb5a9","skin":"#d9a783","shirt":"#7e956b","bottom":"#494b41","outfit":"blouse","pants":"skirt","ageStyle":"senior","accent":"#8272a2"},"boy":{"hairStyle":"spiky","hair":"#342d29","skin":"#d8a373","shirt":"#bd5547","bottom":"#3b5b73","outfit":"striped","pants":"shorts","size":0.78},"girl":{"hairStyle":"pigtails","hair":"#48362f","skin":"#e5b38b","shirt":"#d9b34a","outfit":"dress","size":0.78},"baby_onesie":{"hairStyle":"tuft","hair":"#42352b","skin":"#dfab82","shirt":"#e2bc64","bottom":"#e2bc64","outfit":"onesie","pants":"shorts","size":0.57}};
for(const [id,p] of Object.entries(APPROVED_DESIGNS)){
 const female=['ponytail','bob','long','bun','pigtails'].includes(p.hairStyle);
 CHARACTER_PRESETS['ls_'+id]={approvedDesign:id,hairStyle:p.hairStyle,style:female?'female':'male',skin:p.skin,hair:p.hair,shirt:p.shirt,bottom:p.bottom||'#344957'};
}
const drawApprovedActor=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},tone=(hex,k)=>'#'+hex.slice(1).match(/../g).map(v=>Math.round(clamp(parseInt(v,16)/255*k)*255).toString(16).padStart(2,'0')).join('');
// The fringe is sampled in scalp longitude, so it turns with the head.
// Each entry defines the fringe from temple to temple, then the crown.
const CUTS={
 bob:[[.03,.16,.25,.23,.27,.24,.28,.23,.23,.15,.03],.036,0,0],
 two_block:[[.00,.145,.208,.215,.248,.216,.281,.35,.221,.167,.015],.107,.105,.036],
 middle_part:[[.02,.14,.19,.24,.31,.388,.31,.24,.19,.14,.02],.101,0,.065],
 low_fade:[[.07,.22,.29,.33,.35,.36,.36,.34,.30,.22,.07],.045,-.01,0],
 undercut:[[.08,.22,.26,.245,.27,.30,.34,.39,.38,.26,.08],.13,-.11,0],
 pompadour:[[.05,.16,.255,.31,.35,.38,.39,.37,.335,.24,.05],.206,-.12,0],
 wavy:[[0,.14,.27,.21,.235,.31,.27,.2,.29,.17,.02],.105,-.036,.02],
 messy:[[0,.2,.29,.18,.34,.22,.31,.19,.31,.15,.01],.073,.03,0],
 swept:[[0,.12,.15,.185,.245,.32,.38,.39,.31,.18,0],.109,.115,0],
 crop:[[.04,.21,.274,.26,.265,.253,.27,.27,.28,.20,.04],.025,0,0],
 buzzcut:[[.065,.24,.307,.35,.36,.366,.36,.35,.31,.24,.065],0,0,0],
 mohawk:[[.07,.25,.37,.448,.40,.315,.40,.448,.37,.25,.07],.018,0,0],
 pixie:[[0,.17,.3,.23,.35,.24,.29,.34,.23,.19,.03],.058,.06,0],
 curtain_bangs:[[0,.10,.15,.175,.223,.33,.223,.175,.15,.1,0],.071,.01,.04],
 wavy_long:[[0,.09,.153,.23,.271,.314,.389,.274,.216,.14,0],.087,.02,.015],
 wolf_cut:[[0,.144,.22,.15,.274,.19,.27,.155,.28,.17,0],.077,.018,0],
 half_ponytail:[[0,.118,.207,.284,.298,.34,.366,.28,.25,.15,0],.045,.064,0],
 afro:[[0,.15,.244,.26,.292,.27,.31,.30,.25,.19,.04],.088,0,0],
 top_knot:[[.013,.15,.26,.312,.36,.34,.36,.312,.26,.15,.013],.025,0,0],
 blunt_bangs:[[0,.185,.232,.227,.232,.23,.225,.224,.226,.18,0],.058,0,0],
 braid:[[0,.124,.21,.22,.26,.34,.28,.29,.20,.16,0],.054,0,0],
 twin_braids:[[0,.15,.21,.25,.307,.361,.307,.25,.21,.15,0],.046,0,.02],
 double_bun:[[0,.152,.204,.31,.27,.34,.27,.31,.204,.152,0],.023,0,.02],
 high_pony:[[.01,.14,.24,.285,.319,.335,.34,.33,.25,.11,0],.04,0,0],
 mullet:[[0,.17,.32,.27,.26,.25,.278,.301,.31,.13,0],.077,0,0]
};
function scalpFringe(cut,longitude){
 const u=(longitude/PI+.5)*(cut.length-1),i=Math.floor(u),k=u-i;
 const P=j=>cut[Math.min(cut.length-1,Math.max(0,i+j))];
 const a=P(-1),b=P(0),d=P(1),e=P(2);
 return b+.5*k*(d-a+k*(2*a-5*b+4*d-e+k*(3*(b-d)+e-a)));
}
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
const browShape=poly2([[-.09,-.012],[-.06,.021],[.005,.032],[.065,.021],[.085,.001],[.02,.006],[-.05,-.003]]);
const mouthStraight=poly2(ellipsePts(0,0,.056,.011));
const lashCurve=poly2(pathParts(cubic([-.060,-.014],[-.026,.048],[.026,.048],[.060,-.014]),cubic([.060,-.014],[.026,.020],[-.026,.020],[-.060,-.014])).slice(0,-1));
const tearShape=poly2(pathParts(cubic([0,.035],[.014,.010],[.030,-.004],[.024,-.022]),cubic([.024,-.022],[.015,-.046],[-.015,-.046],[-.024,-.022]),cubic([-.024,-.022],[-.03,-.004],[-.014,.010],[0,.035])).slice(0,-1));
const EMOTIONS={
 calm:[.94,.02,0,.12,.75,0,0,0],happy:[1,.02,.008,.85,1,-.035,0,.08],
 excited:[1.16,.06,.025,.98,1.12,-.045,0,.12],laugh:[.18,.07,.018,1,1.28,-.045,0,.1],
 sad:[.71,-.28,.005,-.78,.6,.065,0,0],worried:[.95,-.33,.022,-.53,.65,.045,0,0],
 angry:[.59,.37,-.025,-.83,.8,.018,0,0],shocked:[1.44,-.12,.052,-.05,1.25,-.02,0,0],
 cry:[.53,-.36,.022,-.96,.72,.06,1,.08],shy:[.78,-.04,.012,.55,.65,-.06,0,.55],
 sleepy:[.12,.04,-.013,-.22,.25,0,0,0],relieved:[.7,.03,.014,.72,.6,-.025,0,.12],
 proud:[1.02,0,.025,.78,.86,-.025,0,.08],confused:[.96,-.18,.025,-.15,.7,.08,0,0],tired:[.38,-.08,-.012,-.22,.5,.04,0,0],serious:[.77,.11,-.01,-.18,.68,0,0,0],embarrassed:[.65,-.10,.005,.32,.6,.08,0,.7],
 curious:[1.12,.06,.017,.24,.85,-.115,0,0],
 skeptical:[.68,.09,.002,-.18,.62,.062,0,0],
 scared:[1.32,-.35,.033,-.66,.85,.037,0,0],
 annoyed:[.45,.16,-.018,-.22,.66,-.018,0,0],
 amused:[.62,.08,.012,.8,1,.056,0,.18],
 wink:[1,.03,.021,.93,.88,-.083,0,.26],
 nervous:[.93,-.24,.014,.41,.73,-.042,0,.26],
 in_love:[1.12,-.11,.015,.91,.83,.065,0,.87]
};
const moodAlias={neutral:'calm',serious:'calm',confused:'worried',surprised:'shocked',scared:'shocked',fear:'shocked',embarrassed:'shy',proud:'happy',tired:'sleepy',sleep:'sleepy',crying:'cry',laughing:'laugh',smile:'happy'};

// Sample the timeline directly so scrubbing and playback yield identical poses.
function moodFor(a){
 const act=a.action;
 if(act==='laugh'||act==='sit_laugh')return 'laugh';
 if(act==='cry'||act==='wipe')return 'cry';
 if(act==='sleep')return 'sleepy';
 return EMOTIONS[a.emotion]?a.emotion:moodAlias[a.emotion]||'calm';
}
function pulse(time,start,rise,hold,fall){
 return smooth((time-start)/rise)*(1-smooth((time-start-rise-hold)/fall));
}
function mouthPath(width,bend,gap,skew,round){
 // Two curved edges meet at the corners. Keep the smile through a syllable.
 const left=[-width,bend-skew],right=[width,bend+skew];
 const inner=width*(.45+.76*round),top=gap*.43-bend*.32,bottom=-gap*.9-bend*.32;
 return poly2(pathParts(cubic(left,[-inner,top],[inner,top],right,12),
  cubic(right,[inner,bottom],[-inner,bottom],left,12)).slice(0,-1));
}
 return function(person,x,y,k,r,t,p,power){
  const spec=APPROVED_DESIGNS[person.approvedDesign],actor={...spec,skin:person.skin,hair:person.hair,shirt:person.cloth,bottom:person.hem,ageStyle:person.ageStyle||spec.ageStyle};
  if(person.hairStyle)actor.hairStyle=person.hairStyle;
  
  if(person.legacyDirectional){actor.hairStyle=person.hairStyle;actor.outfit=({classic:'polo',tee:'tee',hoodie:'hoodie',cardigan:'cardigan',polo:'polo',apron:'apron',uniform:'uniform',barong:'barong'})[person.top]||'polo';actor.accessory=person.glasses?'glasses':person.accessory;actor.mustache=person.mustache;}
  if(person.ageStyle==='senior'&&spec.ageStyle!=='senior')actor.hair='#9d9a94';
  if(['child','teen'].includes(person.ageStyle)){actor.mustache=false;}
  const directed=Number.isFinite(person.angle),yaw=directed?person.angle*Math.PI/180:0,YC=Math.cos(yaw),YS=Math.sin(yaw),front=Math.max(0,YC),rear=Math.max(0,-YC),sideView=Math.abs(YS),turn=YS<0?-1:1;
  const aged=person.ageStyle,ageSize=aged==='child'?.88:aged==='teen'?.96:aged==='senior'?.96:aged?1:spec.size||1,bodyRatio=aged==='child'?.82:aged==='teen'?.94:1;
  const ageY=v=>v<1.55?v*bodyRatio:1.55*bodyRatio+(v-1.55);
  const action=person.action||'idle',talk=r.speaker===person.name&&action!=='text_phone',local=t-r.start,phase=person.phase||0;
  const walk=person.motionActive?person.walking:MOVE_ACTIONS.has(action),seated=['sit','eat','sit_laugh'].includes(action),mood=moodFor(person);
  const blend=smooth(local/Math.min(.22,(r.end-r.start)*.5));
  const last=blend<1&&typeof shots!=='undefined'&&idx>0&&shots[idx]===r?shots[idx-1]:null;
  const prior=last&&last.place===r.place&&last.layout.find(a=>a.name===person.name);
  const before=prior?moodFor(prior):mood;
  const weight=id=>(before===id?1-blend:0)+(mood===id?blend:0);
  const e=before===mood?EMOTIONS[mood]:EMOTIONS[mood].map((v,i)=>mix(EMOTIONS[before][i],v,blend));
  const size=ageSize,hs=actor.hairStyle,outfit=actor.outfit,pants=actor.pants,female=['ponytail','bob','long','bun','pigtails'].includes(hs),skin=actor.skin,h=actor.hair,shirt=actor.shirt,bottom=actor.bottom,ink='#2b2027';
  const envelope=smooth(local/.25)*smooth((r.end-t)/.25), strength=talk?envelope:0, exchangePose=handoverTarget(person,r,p);
  let upper=false,bodyOffset=0,commands=[],scale=k*137*size,section='limb';
  const gait=actorGait(r,person,t,scale),beatMotion=gestureBeat(local,phase),gestureEnergy=.48+.18*sin(local*2.14+phase)+.09*sin(local*3.48+phase*.72);
  const jumpCycle=phase9Mod(local*1.35,1),jumpLift=action==='jump'?Math.pow(Math.sin(PI*jumpCycle),2)*.18:0;
  const danceLift=action==='dance'?.025*(1-Math.cos(local*7)):0;
  const hop=jumpLift+danceLift;
  const sitDrop=seated?.32:0, lean=exchangePose?0:walk?.027*gait.swing(1)*(directed?YS:1):action==='dance'?.045*sin(local*3.5):mood==='sad'?.025:.023*strength*beatMotion;
  const sway=exchangePose?0:walk?.012*gait.swing(1):action==='dance'?.025*sin(local*3.5):.010*strength*beatMotion;
  const bob=.005*sin(local*2.2+phase)+gait.rootBob+(action==='laugh'||action==='sit_laugh'?.018*Math.sin(local*12+phase)**2:0)+(mood==='cry'?.008*Math.sin(local*10):0);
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
   const dd=directed?-side*YS*.012:0;const legInk=ink;bar(hipX,hipY,kx,ky,.011+dd,.017,legInk);bar(kx,ky,fx,fy,.012+dd,.017,legInk);oval(fx,fy,.014+dd,directed?.045+.027*sideView:.072,.031,legInk,-foot.lift*.8*(directed?YS:1))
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
 const exchange=(!directed||person.facing==='front'&&!person.turnTo)?exchangePose:null;
 // A front-facing rig is not mirrored by the canvas. Reach with the inner hand.
 const handSide=exchange&&directed&&exchangePair(r).x<person.x?-1:1;
 const offering=action==='give';
 const reach=exchange?(offering?smooth((p-.06)/.37)*(1-smooth((p-.54)/.24))
                              :smooth((p-.26)/.22)*(1-smooth((p-.57)/.39))):0;
 const armTime=local*(1+.065*sin(phase*2))+phase*.73;
 const twoHand=person.hold&&PROP_TWO_HAND.has(person.hold)&&!['give','receive'].includes(action);
 const carried=exchange?(exchange.carried?exchange.id:null):person.hold;
 const held=carried||({read:'book',write:'pencil',drink:'cup',phone:'phone',text_phone:'phone',type:'laptop',sweep:'broom',eat:'spoon',cook:'spoon',count:'money',wipe:'tissue'})[action];
 let hands=[];
 for(const side of [-1,1]){
  const right=side===1,cycle=(1-cos(armTime*4))/2,pulse=gestureBeat(local,phase+side*.35),beat=sin(PI*p),sx=side*.235,sy=1.46;
  // Relaxed bare stick limbs: stable shoulders, gravity-aligned elbows, modest
  // opposite-leg swing, and a single speech-driven gesture rather than akimbo.
  if(!held&&actor.accessory!=='cane'&&(walk||['talk','walk_talk','idle','nod','shake'].includes(action))){
   const swing=walk?-gait.swing(side):0;
   const emphasis=talk?strength*(walk?.64:1)*gestureEnergy*smooth(.46+.54*pulse)*(right?1:.24):0;
   const upperAngle=.38*swing+.20*emphasis,foreAngle=upperAngle+.12+.89*emphasis;
   const rest=walk?0:.006*sin(armTime*1.8+side);
   const upperOut=.032+.085*emphasis+rest,foreOut=.018+.13*emphasis+rest;
   // The rear shoulder follows the silhouette. Ease away from the
   // centreline so the projected wrist cannot cross the actor's back.
   const near=side*YS<0,profile=smooth((sideView-.54)/.46);
   // Preserve the silhouette as the shoulder rotates. Blend from the
   // unbounded projected positions only once per joint. A hard clamp at
   // the wrist would stall the swing then release it in a single frame.
   const wrap=smooth(rear/.66);
   const sx2=directed?sx*YC-.045*YS*profile*(1-wrap):sx;
   const shoulder=mix(sx2,-side*.222,wrap);
   const boundSwing=(v,reach,offset)=>{
    const d=turn*v+reach;
    const gentleLimit=turn*(.5*(d+Math.hypot(d,.067))-reach);
    return mix(mix(v,gentleLimit,profile),-side*offset,wrap)
   };
   const upperForward=.275*Math.sin(upperAngle),foreForward=.265*Math.sin(foreAngle);
   const elbowRaw=sx2+side*upperOut*(directed?YC:1)+(directed?YS*upperForward:side*upperForward*.18);
   const wristRaw=elbowRaw+side*foreOut*(directed?YC:1)+(directed?YS*foreForward:side*foreForward*.18);
   const ex=boundSwing(elbowRaw,.108,.267+.02*emphasis);
   const ey=sy-.275*Math.cos(upperAngle);
   const hx=boundSwing(wristRaw,.142,.302+.077*emphasis+.018*swing);
   const hy=ey-.265*Math.cos(foreAngle);
   const depth=directed?.010:.028;
   // Keep the entire limb behind the torso and draw a connected near-arm
   // pass over it. Only the occluded portion changes visibility at a turn.
   bar(shoulder,sy,ex,ey,depth,.016,ink);bar(ex,ey,hx,hy,depth+.002,.016,ink);
   oval(hx,hy,depth+.004,.022,.028,ink);
   const visibility=near?smooth(sideView/.35)*(1-smooth((rear-.23)/.47)):0;
   if(visibility>0){
    const joint=(a,b)=>{const v=upperPoint(a,b,bodyOffset);return [v.x,ageY(v.y)]};
    commands.push({d:.138,limb:[joint(shoulder,sy),joint(ex,ey),joint(hx,hy)],visibility});
   }
   hands.push({hx,hy});continue
  }
  // Front wave uses the story clock so adjacent shots share the same wrist arc.
  if(action==='wave'&&!held&&Math.abs(yaw)<1e-6&&actor.accessory!=='cane'){
   const a=.26+.34*sin(t*TAU*1.2+phase);
   const ex=right?.51:-.28,ey=right?1.51:1.19;
   const hx=right?ex+.30*sin(a):-.30+.008*sin(t*2+phase),hy=right?ey+.30*cos(a):.925;
   bar(sx,sy,ex,ey,.03,.016,ink);bar(ex,ey,hx,hy,.034,.016,ink);
   oval(hx,hy,.04,right?.03:.022,.029,ink);
   if(right)for(let j=-1;j<=1;j++)bar(hx+j*.012,hy+.012,hx+.046*sin(a+j*.48),hy+.053*cos(a+j*.48),.042,.007,ink);
   hands.push({hx,hy});continue
  }
  if(exchange){
   const active=side===handSide;
   const carry=active?(offering?1-smooth((p-.53)/.24):smooth((p-.51)/.18)):0;
   const blend=active?reach:0;
   const hx=side*mix(.295+.03*carry+.007*pulse,exchange.x/scale,blend);
   const hy=mix(.93+.225*carry+.006*pulse,-exchange.y/scale+.035-bob-hop+sitDrop,blend);
   const ex=(sx+hx)/2+side*(.04+.04*carry),ey=(sy+hy)/2-.102*blend-.025*carry;
   bar(sx,sy,ex,ey,.028,.016,ink);bar(ex,ey,hx,hy,.135,.016,ink);
   oval(hx,hy,.14,.023,.029,ink);hands.push({hx,hy});continue
  }
  let hx=side*(.325+.012*pulse),hy=.94,gesture='rest';
  if(walk){const swing=-gait.swing(side);hx+=swing*(gait.run?.15:.09);hy+=Math.abs(swing)*(gait.run?.18:.065);if(held&&right){hx=.36;hy=1.10;gesture='grip'}}
  else if(action==='wave'&&right){hx=.46+.07*sin(local*8);hy=1.70+.04*sin(local*4);gesture='open';}
  else if(action==='point'&&right){const lift=smooth(p/.24)*(1-smooth((p-.69)/.31));hx=.30+.26*lift;hy=.94+(.36+.025*pulse)*lift;gesture='point';}
  else if(action==='clap'||action==='plead'||action==='cover'){hx=side*(action==='clap'?.022+.14*Math.abs(sin(local*5)):.052);hy=action==='cover'?1.76:1.25+.025*pulse;gesture='open';}
  else if(action==='cry'||action==='wipe'){const u=.5+.5*sin(local*3.3);hx=right?.22-.07*u:-.15;hy=right?1.27+.43*u:1.16;gesture=right?'open':'rest';}
  else if(action==='cross'){hx=-side*.12;hy=1.22;}
  else if(action==='comfort'||action==='knock'){if(right){hx=action==='knock'?.45+.11*sin(local*10):.54;hy=1.36+.035*pulse;gesture=action==='comfort'?'open':'grip';}}
  else if(action==='shrug'||action==='jump'||action==='dance'){hx=side*(.43+.07*pulse);hy=action==='jump'?1.20+.45*Math.sin(PI*jumpCycle):1.36+.15*sin(local*4+side);gesture='open';}
  else if(action==='sweep'){hx=(right?.49:.32)+.04*pulse;hy=right?.82:1.03;}
  else if(held==='guitar'&&twoHand){hx=right?.27:-.20;hy=right?1.33:1.08;}
  else if(['type','write','read','count','text_phone'].includes(action)||twoHand){hx=side*.10+.012*pulse;hy=1.20+.012*sin(armTime*3.4+side);}
  else if(action==='sleep'){hx=side*.08+.12;hy=1.54;}
  else if(action==='cook'&&right){hx=.28+.12*pulse;hy=1.14+.05*cos(local*5);}
  else if(['eat','drink'].includes(action)&&right){hx=.25-.11*cycle;hy=1.15+.45*cycle;}
  else if(action==='phone'&&right){hx=.33;hy=1.74;}
  else if(action==='think'&&right){hx=.11;hy=1.55;}
  else if(['give','receive'].includes(action)&&right){hx=.38+.16*beat;hy=1.20+.04*beat;}
  else if(held&&right){const tall=['paddle','fishing_net','broom','stick_broom','umbrella'].includes(held);hx=tall?.49:.34;hy=tall?.88:1.14;}
  else if(talk&&right){let amp=mood==='angry'?.13:mood==='sad'?.04:.10;hx=.34+amp*(.5+.5*beatMotion)*strength;hy=1.10+.20*strength*(.5+.5*beatMotion)*(.4+.6*gestureEnergy);gesture=mood==='angry'?'grip':'open';}
  else if(talk&&!right){hx=-.31-.09*strength*Math.max(0,-beatMotion);hy=1.02+.12*strength*Math.max(0,-beatMotion);gesture='open';}
  else if(mood==='sad'||mood==='shy'){hx=side*.14;hy=1.10;}
  let dx=hx-sx,dy=hy-sy,len=Math.max(.001,Math.hypot(dx,dy));const maxReach=action==='sweep'?.65:.565;if(!exchange&&len>maxReach){hx=sx+dx*maxReach/len;hy=sy+dy*maxReach/len;dx=hx-sx;dy=hy-sy;len=maxReach}const bend=Math.sqrt(Math.max(.001,.285**2-(len*.5)**2));
  const elbow=action==='point'&&right?-1:side*Math.tanh((dy-side*dx-.05)*10),ex=(hx+sx)*.5+elbow*dy/len*bend,ey=(hy+sy)*.5-elbow*dx/len*bend;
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
 const expressiveLift=action==='nod'?.032*sin(local*5):.022*weight('shocked')-.014*weight('sad')+.008*strength*beatMotion;
 const C=cos(headRoll),S=sin(headRoll);
 function head(mesh,x,y,z,sx,sy,col,roll=0,paint=1){art(mesh,headScale*(C*x-S*y),hy+expressiveLift+headScale*(S*x+C*y),z,sx*headScale,sy*headScale,col,roll+headRoll,paint)}
 function hOval(x,y,z,sx,sy,col,roll=0){head(disc,x,y,z,sx,sy,col,roll)}
 // One round skull and one set of facial landmarks for the entire turn.
 // Longitude is measured around the scalp, not changed by discrete direction IDs.
 const radius=.55,hairLight=tone(h,1.22);
 const project=(lx,z)=>({x:lx*YC+z*YS,depth:z*YC-lx*YS});
 const surface=(lx,yy)=>Math.sqrt(Math.max(.018,radius*radius-lx*lx-yy*yy));
 const rearX=-YS*.43;
 const cut=CUTS[hs];
 const curlySide=hs==='wavy_long'||hs==='wolf_cut';
 const drape=({bob:.49,curtain_bangs:.76,wavy_long:.91,wolf_cut:.65,half_ponytail:.78,blunt_bangs:.65,mullet:.62})[hs];
 // Rear mass and tapered locks remain behind the cheeks in profile.
 if(drape){
  const x=rearX*.46,w=hs==='mullet'?.50:.62;
  for(const sign of [-1,1]){
   const broad=hs==='mullet'?.26:.31;
   const center=x+sign*(w-broad);
   const lock=poly2(pathParts(
    cubic([-.22,.31],[-.07,.52],[.28,.45],[broad,.05]),
    cubic([broad,.05],[broad+.04,-.37],[broad-.04,-drape+.20],[broad+.045,-drape+.06]),
    cubic([broad+.045,-drape+.06],[.10,-drape-.05],[-.25,-drape],[-.32,-drape+.075]),
    cubic([-.32,-drape+.075],[-.22,-.45],[-.39,.01],[-.22,.31])));
   head(lock,center,0,-.037,sign*1.066,1.026,ink);
   head(lock,center,0,-.028,sign,1,h);
   if(curlySide||hs==='mullet'){
    const n=hs==='wavy_long'?4:3;
    for(let j=0;j<n;j++){
     const xp=x+sign*(w-.077+.035*sin(j*4)),yp=-.08-j*.19;
     hOval(xp,yp,-.031,.145,.21,ink,-sign*.32);
     hOval(xp,yp,-.025,.124,.193,h,-sign*.32);
     hOval(xp+sign*.08,yp,-.016,.01,.10,hairLight,-sign*.32);
    }
   }else hOval(x+sign*(w-.033),-.29,-.017,.011,.258,hairLight,sign*.052);
  }
 }
 if(hs==='double_bun'||hs==='top_knot'){
  for(const sign of hs==='double_bun'?[-1,1]:[0]){
   const xp=sign*.44*YC-.23*YS,yp=sign?.425:.605,a=sign?.212:.154;
   hOval(xp,yp,-.03,a+.025,a+.015,ink);hOval(xp,yp,-.024,a,a-.007,h);
   hOval(xp-.04,yp+.09,-.018,a*.57,.018,hairLight,.27);
   if(!sign)hOval(xp,yp-.087,.151,.127,.028,'#774834')
  }
 }
 if(hs==='braid'||hs==='twin_braids'){
  for(const sign of hs==='braid'?[-1]:[-1,1]){
   for(let j=0;j<7;j++){
    const p=project(sign*(.48+.10*Math.sin(j*.38)),-.20);
    const px=p.x+.012*j*sin(local*2+phase+sign),py=-.115-.102*j,w=.106-.006*j;
    const z=-.034;
    hOval(px,py,z,w+.019,.10,ink,sign*.52);
    hOval(px,py,z+.004,w,.083,j===5?'#db785c':h,sign*.52);
    if(j<5)hOval(px-.014,py+.018,z+.008,.056,.014,hairLight,sign*.57);
    const vis=smooth((p.depth+.09)/.23)*smooth(rear/.64);
    if(vis>.001){
     hOval(px,py,.150,(w+.019)*vis,.10*vis,ink,sign*.52);
     hOval(px,py,.153,w*vis,.083*vis,j===5?'#db785c':h,sign*.52)
    }
   }
  }
 }
 if(hs==='high_pony'||hs==='half_ponytail'){
  const high=hs==='high_pony',xx=-.53*YS+.37*front,yy=high?.49:.31,sw=.038*sin(local*3+phase);
  hOval(xx,yy,-.029,.211,.22,ink);hOval(xx,yy,-.023,.19,.20,h);
  const tail=poly2(pathParts(cubic([-.07,.11],[.38,.19],[.20,-.60],[.40,-.79]),cubic([.40,-.79],[.06,-.88],[.08,-.39],[-.08,-.20]),cubic([-.08,-.20],[-.16,-.05],[-.17,.07],[-.07,.11])));
  const w=.98*front-YS*.59;
  head(tail,xx,yy,-.04,w,1.18,ink,sw);head(tail,xx,yy,-.032,w*.90,1.14,h,sw);
  if(rear>0){hOval(xx,yy-.39,.151,.17*rear,.50*rear,ink,sw);hOval(xx,yy-.39,.153,.15*rear,.48*rear,h,sw)}
  hOval(xx,yy,.155,.105,.033,'#dd8367',-.38*front)
 }
 if(hs==='ponytail'){
  const sw=.020*sin(local*3.5+phase)+.034*gait.swing(1),px=rearX+front*.43;
  hOval(px,-.22,-.027,.18,.37,ink,sw-.18*YS);hOval(px,-.22,-.019,.158,.345,h,sw-.18*YS);
  hOval(px-.035,-.19,-.012,.026,.23,hairLight,sw-.18*YS);hOval(px,.105,-.007,.063,.048,'#ae7770');
  if(rear>.15){const f=smooth(rear);hOval(px,-.22,.151,.18*f,.37*f,ink,sw);hOval(px,-.22,.154,.158*f,.345*f,h,sw);hOval(px,.105,.158,.063*f,.048*f,'#ae7770')}
 }
 if(hs==='long'){hOval(rearX*.32,-.13,-.025,.58,.69,ink);hOval(rearX*.32,-.13,-.019,.56,.67,h)}
 if(hs==='bun'){hOval(rearX*.45,.60,-.025,.22,.185,ink);hOval(rearX*.45,.60,-.019,.195,.162,h);hOval(rearX*.45-.055,.65,-.012,.027,.10,hairLight,-.25)}
 if(hs==='pigtails')for(const d of [-1,1]){const p=project(d*.49,-.15);hOval(p.x,.22,p.depth>0?.126:-.02,.17,.145,ink,d*.45);hOval(p.x,.22,p.depth>0?.129:-.014,.148,.123,h,d*.45)}
 head(disc,0,0,.10,.579,.579,ink);head(disc,0,0,.112,radius,radius,skin,0,2);
 if(hs==='bald'){
  // Plain scalp in every view.
 }else if(hs==='tuft'){
  const p=project(-.06,.08);hOval(p.x,.48,.137,.19,.12,ink,-.25*YC);hOval(p.x,.49,.141,.166,.10,h,-.25*YC);
 }else{
  // Interpolate the forehead and nape continuously as the actor turns.
  const edge=[],n=cut?64:32;
  for(let i=0;i<=n;i++){
   const theta=-PI/2+i*PI/n,longitude=theta-yaw,f=Math.max(0,cos(longitude)),b=Math.max(0,-cos(longitude));
   const sweep=hs==='spiky'?.07*sin(longitude*11):hs==='curls'?.018*sin(longitude*17):.095*sin(longitude+.45)*f;
   let hairline=.075+.18*f-.43*b+sweep+(female?.025:0);
   if(cut){
    const angle=Math.atan2(sin(longitude),cos(longitude));
    hairline=scalpFringe(cut[0],angle)-.39*b;
   }
   const yy=mix(hairline,-.557*cos(theta),smooth(rear/.70));
   const xx=Math.sqrt(Math.max(.02,radius*radius-hairline*hairline))*sin(theta);
   edge.push([mix(xx,.562*sin(theta),smooth(rear/.70)),yy]);
  }
  const right=edge.at(-1),left=edge[0],a0=Math.atan2(right[1],right[0]),a1=Math.atan2(left[1],left[0]);
  const arc=[];
  for(let i=0;i<=n;i++){
   const a=mix(a0,a1<0?a1+TAU:a1,i/n),up=Math.max(0,sin(a)),u=cos(a);
   let rad=.567+(hs==='spiky'?.035*Math.max(0,cos(a*13-yaw*3))**5:0);
   if(cut){
    const shift=cut[2]*YC+.14*YS;
    rad+=cut[1]*up**1.4*(1+2.6*shift*u)-cut[3]*Math.exp(-((u-shift)**2)/.012)*up;
    if(['wavy','wolf_cut','wavy_long','two_block'].includes(hs))rad+=(hs==='two_block'?.013:.034)*sin(a*10-YS*2.2)*up;
    if(hs==='messy'||hs==='pixie'||hs==='mullet')rad+=up*(.025+.063*Math.max(0,cos(a*17-YS*2))**4+.019*sin(7*a));
    if(hs==='mohawk')rad+=.186*Math.exp(-((u-.24*YS)**2)/.055)*up*(.8+.2*cos(27*a))
   }
   arc.push([rad*cos(a),rad*sin(a)])
  }
  const cap=poly2([...edge,...arc]);
  head(cap,0,0,.132,1.026,1.025,ink);head(cap,0,0,.138,1,1,h);
  if(hs==='curls'||hs==='afro'){
   const big=hs==='afro',n=big?15:9;
   for(let j=0;j<n;j++){
    const a=big?-.13+j*(PI+.26)/(n-1):.14+j*(PI-.28)/8;
    const x=(big?.55:.458)*cos(a),y=(big?.115:.21)+(big?.47:.30)*sin(a),w=big?.173+.019*cos(j*4):.135;
    hOval(x,y,.144,w,w-.003,ink);hOval(x,y,.147,w-.019,w-.021,h);hOval(x-.024,y+.02,.149,.042,.016,hairLight,-.4)
   }
  }else if(cut){
   // Highlights follow each crown instead of drawing a fixed stripe.
   for(const [a,b] of [[.56,.79],[.26,.42]]){
    const m=Math.floor(a*n),k=Math.floor(b*n),pts=[];
    for(let j=m;j<=k;j++)pts.push(arc[j].map(v=>v*.926));
    for(let j=k;j>=m;j--)pts.push(arc[j].map(v=>v*(.926-.044*sin(PI*(j-m)/(k-m)))));
    head(poly2(pts),0,0,.144,1,1,tone(h,hs==='buzzcut'?1.09:1.34));
   }
   if(['undercut','low_fade','two_block','buzzcut'].includes(hs)){
    const fade=hs==='low_fade'||hs==='undercut';
    const strip=edge.map(([x,y])=>[x,y]).concat(edge.slice().reverse().map(([x,y])=>{
     const f=Math.min(1,Math.abs(x)*1.9);
     return [x*(1-.066*f),y+(fade?.156:.055)*f**3*(1-rear)]
    }));
    head(poly2(strip),0,0,.141,1,1,tone(h,fade?1.60:1.21));
   }
   if(hs==='pompadour'||hs==='swept'||hs==='undercut'){
    const x=YS*.15-.02*YC,w=hs==='pompadour'?.42:.35;
    hOval(x,.505,.143,w,.136,h,.20*YC);
    hOval(x-.062,.563,.145,w*.72,.017,tone(h,1.34),.20*YC);
   }
  }else{head(hairSweep,-YS*.035,0,.144,.91,1,hairLight);head(hairSweep2,-YS*.045,0,.145,.82,1,tone(h,1.15));if(rear>.12)head(hairSweep3,-.015,.002,.146,.9,.96,tone(h,1+.18*rear))}
 }
 if(hs==='cap'&&!actor.hat){
  const brim=YS*.34,cc='#48788b';
  const crown=poly2(pathParts(cubic([-.585,.275],[-.55,.82],[.55,.82],[.585,.275]),cubic([.585,.275],[.37,.33],[-.37,.33],[-.585,.275])));
  head(crown,0,0,.169,1.035,1.035,ink);head(crown,0,0,.17,1,1,cc);
  hOval(0,.691,.171,.056,.027,ink);
  hOval(brim,.282,.173,.55-.18*sideView,.066,ink,-YS*.082);
  hOval(brim,.283,.174,.535-.18*sideView,.045,'#35576e',-YS*.082);
  if(front>.01)hOval(YS*.44,.464,.174,.068*front,.065,'#ffdc86');
 }
 if(actor.hat){const hc=actor.hat==='straw'?'#be9b5d':actor.hat==='flatcap'?'#8d7751':actor.hat==='helmet'?'#e5b94e':actor.accent||tone(shirt,.88);hOval(0,.47,.17,.56,.19,ink);hOval(0,.49,.173,.53,.16,hc);hOval(YS*.22,.36,.178,actor.hat==='straw'?.67:.36+.12*sideView,.061,hc)}
 // Gentle eye darts and staggered blinks use the actor phase, not frame counts.
 const time=phase9Mod(t+phase*.71,10.4);
 const blink=pulse(time,1.03,.066,.024,.108)+pulse(time,4.28,.08,.038,.135)+pulse(time,8.54,.068,.03,.10);
 const wink=pulse(phase9Mod(local,2.4),.29,.115,.24,.14)*weight('wink');
 const laugh=weight('laugh'),shock=weight('shocked'),fear=weight('scared');
 const sleepy=weight('sleepy'),relief=weight('relieved'),love=weight('in_love');
 const unsure=weight('skeptical'),curious=weight('curious'),amused=weight('amused');
 const nervous=weight('nervous'),confused=weight('confused'),annoyed=weight('annoyed');
 const lookingDown=['read','text_phone','write','type'].includes(action);
 const other= !talk&&r.layout?.find(a=>a.name===r.speaker);
 const focus=other?clamp((other.x-person.x)/100,-1,1)*.018*envelope:0;
 const dart=pulse(time,2.14,.16,.76,.20)-pulse(time,6.43,.14,.53,.17);
 const gaze=lookingDown?0:front*clamp(focus+.012*dart+.023*(unsure-annoyed-weight('shy'))+.024*nervous*sin(t*4+phase),-.034,.034);
 const drop=lookingDown?.034:.019*(weight('shy')+weight('embarrassed')+weight('sad'))-.015*curious;
 const raised=.037*unsure+.026*curious-.033*confused-.015*amused;
 const voice=talk&&action!=='sleep'?smooth(((power||0)-.028)/.95):0;
 for(const d of [-1,1]){
  const lx=d*.166,eye=project(lx,surface(lx,.02)),vis=smooth((eye.depth+.015)/.19);
  if(vis<.03)continue;
  const ex=eye.x*(1-.13*sideView),ey=.02-drop,w=Math.max(.53,eye.depth/.51)*vis;
  const closed=clamp(laugh+sleepy+relief*.95+(d===1?wink:0));
  const lid=(1-blink*(1-wink))*(1-closed);
  const op=lid*(eyeOpen+d*raised*5+.04*strength*beatMotion+.028*sin(t*2.4+phase));
  const irisX=ex+gaze*w;
  if(lid>.015)hOval(irisX,ey,.156,.036*w*lid,.054*op*vis,ink);
  const shine=smooth((op-.25)/.45);
  if(shine>0)hOval(irisX-.008*w,ey+.016*op,.159,.009*w*shine,.011*op*vis*shine,'#fff7df');
  if(lid<.99)head(lashCurve,ex,ey,.156,w*(1-lid),vis*(1-lid)*mix(-.69,1,clamp(laugh+wink+relief)),ink);
  const by=.135+browUp+d*raised+.012*strength*beatMotion+.004*sin(t*2.35+phase)+.012*(d===1?wink:0);
  const brow=project(lx,surface(lx,by));
  head(browShape,brow.x*(1-.13*sideView),by,.155,w,vis,ink,d*(browAngle+.04*strength*beatMotion)-raised*3);
  if(blush>.08)hOval(ex,-.095,.151,.084*blush*w,.035*blush*vis,'#da625e9c');
  if(tears>.01){
   const fall=phase9Mod(t*.73+phase*.15+d*.14,1),size=.86*tears*smooth(fall/.13)*smooth((1-fall)/.18);
   head(tearShape,ex,-.041-fall*fall*.285,.161,size*w,size*vis,'#bce7fe');
  }
  if(actor.accessory==='glasses')head(lensRing,ex,.024,.167,.12*w,.103*vis,ink);
 }
 if(actor.accessory==='glasses'&&front>.12)hOval(YS*.48,.028,.17,.052*front,.012,ink);
 // Nose emerges gradually at profile; no floating/disconnected facial feature.
 const nose=project(0,.535),noseVis=smooth((nose.depth+.085)/.20);
 if(noseVis>.02&&sideView>.10)hOval(nose.x,-.058,.164,.028*sideView*noseVis,.018*noseVis,tone(skin,.85),-.2*YS);
 const mouth=project(0,surface(0,-.185)),mv=smooth((mouth.depth+.16)/.20),mw=Math.max(.57,front)*mv;
 if(mv>.025){
  const mx=mouth.x*(1-.13*sideView);
  if(actor.mustache){for(const d of [-1,1])hOval(mx+d*.048*mw,-.108,.171,.07*mw,.027*mv,h,d*.14)}
  const round=clamp(shock+.68*fear+.62*curious+voice*(.43+.33*sin(t*14+phase)+.22*sin(t*23)));
  const base=.084*shock+.063*fear+.077*laugh+.036*weight('excited')+.019*curious+.015*nervous;
  const gape=.024+.008*Math.abs(smile)+Math.max(base,.103*voice*speech)+laugh*.017*sin(t*12+phase);
  const width=(.066+.030*Math.abs(smile)+.021*laugh+.026*voice+.011*love)*(1-.34*round);
  const bend=smile*.043*(1-.45*voice),skew=.024*amused+.016*weight('proud')-.014*unsure+.011*confused;
  const my=-.185-.16*gape;
  head(mouthPath(width,bend,gape,skew,round),mx,my,.165,mw,mv,ink);
  const inside=smooth((gape-.047)/.062);
  if(inside>.01){
   hOval(mx,my-(.40*gape+.22*bend)*mv,.167,.46*width*mw*inside,.135*gape*mv*inside,'#e28b89');
   if(smile>.1)hOval(mx,my+(.14*gape+.17*bend)*mv,.168,.60*width*mw*inside,.009*mv*inside*smooth(smile/.6),'#fff4e5');
  }
  if(['senior','elder'].includes(actor.ageStyle))for(const d of [-1,1]){const z=project(d*.24,surface(d*.24,-.08));if(z.depth>0)head(mouthStraight,z.x,-.08,.156,.42*mw,.40*mv,tone(skin,.69),d*.44)}
 }
 // Stable z sort recreates the approved vector planes; paths are reused per character.
 c.save();c.translate(x,y);c.scale(directed?scale:person.left?-scale:scale,-scale);
 for(const q of commands.sort((a,b)=>a.d-b.d)){c.save();
  if(q.limb){
   const [a,b,h]=q.limb;
   c.globalAlpha*=q.visibility;c.strokeStyle=c.fillStyle=ink;
   c.lineWidth=.032;c.lineCap=c.lineJoin='round';
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...h);c.stroke();
   c.beginPath();c.ellipse(...h,.022,.028,lean,0,TAU);c.fill();
   c.restore();continue
  }
  c.translate(q.a,q.b);c.rotate(q.roll);c.scale(q.sx,q.ry);let fill=q.col;if(q.paint===2){const g=c.createLinearGradient(0,-1,0,1);g.addColorStop(0,tone(q.col,.91));g.addColorStop(1,q.col);fill=g;}
  if(q.mesh.ring){c.beginPath();c.arc(0,0,1,0,TAU);c.arc(0,0,.82,0,TAU,true);c.fillStyle=fill;c.fill('evenodd');}
  else{const pts=q.mesh.points;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill();}
  c.restore();
 }
 c.restore();
 if(held&&!(directed&&rear>.7&&['read','text_phone','type','count'].includes(action))){const a=hands[handSide===1?1:0],center=twoHand||['read','type','count','text_phone'].includes(action),hx=center?(directed?(hands[0].hx+a.hx)/2:0):a.hx,hy=center?(hands[0].hy+a.hy)/2:a.hy,grip=upperPoint(hx,hy,-.035);grip.y=ageY(grip.y);
  c.save();c.translate(x+(directed?1:person.left?-1:1)*grip.x*scale,y-grip.y*scale);
  const propScale=action==='sweep'&&['broom','stick_broom'].includes(held)?grip.y*scale/(propSprite(held).bottom+13):(exchange?mix(k*size,exchange.scale,exchange.blend):k*size)*propGripScale(held);at(0,0,()=>propArtAt(held,t,r.signboard||undefined,'grip'),held==='guitar'?.82:0,propScale);
  const handDot=(xx,yy)=>{c.beginPath();c.ellipse(xx,yy,3.2*k,3.7*k,0,0,TAU);c.fillStyle=ink;c.fill()};if(!center)handDot(0,0);else for(const h of hands){let q=upperPoint(h.hx,h.hy,-.035);handDot((directed?1:person.left?-1:1)*(q.x-grip.x)*scale,-(ageY(q.y)-grip.y)*scale)}c.restore();
 }
 };
})();
