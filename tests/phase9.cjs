// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D,Image:NativeImage}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
fs.mkdirSync(out,{recursive:true});
const noop=()=>{};let webgl=0;
function LocalImage(){const im=new NativeImage(),d=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');Object.defineProperty(im,'src',{set(url){try{d.set.call(im,fs.readFileSync(path.join(root,url)))}catch(e){im.onerror?.(e)}}});return im}

function elem(tag){const b={value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop};
 if(tag==='canvas'){const cv=createCanvas(1080,1920);Object.assign(cv,b);const get=cv.getContext.bind(cv);cv.getContext=(type,...args)=>{if(type.includes("webgl")){webgl++;throw Error("WebGL explicitly forbidden during R7 live render")}return get(type,...args)};return cv}return b}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id==='film'?'canvas':''));return elements.get(id)},createElement:elem,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:elem(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D,Image:LocalImage,cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert'),crypto=require('crypto');
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 assert.equal(run('total'),10);assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');
 assert.equal(run('ALL_PLACES.length'),61);assert.equal(run("[...new Set([...objects,'table','chair'])].length"),100);
 const hash=cv=>crypto.createHash('sha256').update(cv.toBuffer('image/png')).digest('hex');
 const test=createCanvas(540,960);context.testCtx=test.getContext('2d');
 const ids=run('[...ANIMAL_IDS,...VEHICLE_IDS]'),hashes=new Set();
 for(let i=0;i<ids.length;i++){
  context.loc=ids[i];context.kind=i<12?'animal':'vehicle';
  const show=(t)=>{context.tt=t;context.testCtx.clearRect(0,0,540,960);run("(()=>{const old=c;c=testCtx;try{const v={type:loc,x:230,y:660,scale:1,move:kind==='animal'?(loc==='fish'?'swim':['bird','butterfly'].includes(loc)?'fly':'walk'):'drive'};if(kind==='animal')drawAnimal(v,tt,{seconds:3,place:'farm'});else drawVehicle(v,tt,{seconds:3,place:'city'})}finally{c=old}})()");assert(context.testCtx.getImageData(0,0,540,960).data.some((v,i)=>i%4===3&&v>0),ids[i]);return hash(test)};
  const a=show(.2),b=show(1.1);assert.notEqual(a,b,ids[i]);hashes.add(a);
 }
 assert.equal(hashes.size,22);console.log('PASS 22 unique animated animal/vehicle renders');
 assert(run("(()=>{for(const action of ['walk','run'])for(const left of [false,true]){const a={action,left},r={layout:[a],seconds:3,start:0};for(let t=0;t<3;t+=.025){const g=actorGait(r,a,t,137),l=g.foot(-1),rr=g.foot(1);if(Math.abs(Math.abs(l.phase-rr.phase)-.5)>1e-9||l.lift<0||rr.lift<0||Math.min(l.lift,rr.lift)>1e-8)return false}const g=actorGait(r,a,.05,137);if((left?1:-1)*(g.foot(-1).shift-actorGait(r,a,0,137).foot(-1).shift)<0)return false}return true})()"));console.log('PASS alternating gait phase, stance support and direction');
 const fx=run('EFFECT_IDS'),eh=new Set();
 for(const id of fx){context.loc=id;context.tt=id==='lightning'?7.95:.5;context.testCtx.clearRect(0,0,540,960);run("(()=>{const old=c;c=testCtx;try{drawEffects({weather:'clear',effects:[loc],start:0,place:'park'},tt)}finally{c=old}})()");assert(context.testCtx.getImageData(0,0,540,960).data.some((v,i)=>i%4===3&&v>0),id);eh.add(hash(test))}
 assert.equal(eh.size,14);console.log('PASS 14 distinct nonempty effect renders');
 context.sample=fs.readFileSync(path.join(root,'Phase9_Motion_Showcase.json'),'utf8');run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),16,elements.get('feedback').textContent);
 for(let i=0;i<16;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');run('paintFrame(shots[i].start+.7,.4)');if([0,1,3,6,7,9,10,15].includes(i))image('scene-'+i);run('paintFrame(shots[i].start+1.6,.7)');assert.equal(webgl,0)}
 console.log('PASS 16 full scene compositions, zero live WebGL');
 const approved=run('Object.keys(APPROVED_DESIGNS)');assert.equal(approved.length,24);
 const actions=run('options.action'),emotions=run('options.emotion');
 const cases=[...actions.map(action=>({action,emotion:'happy',preset:'ls_casual_male'})),...emotions.map(emotion=>({action:'talk',emotion,preset:'ls_ponytail_female'})),...approved.map(id=>({action:'talk',emotion:'calm',preset:'ls_'+id}))];
 context.sample=JSON.stringify({title:'Motion regression',characters:Object.fromEntries(cases.map((v,i)=>['C'+i,{preset:v.preset}])),scenes:cases.map((v,i)=>({place:'park',seconds:1.5,speaker:'C'+i,cast:[{name:'C'+i,action:v.action,emotion:v.emotion}],action:'idle',emotion:'calm',camera:'wide',text:'Test'}))});
 run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),cases.length,elements.get('feedback').textContent);
 for(let i=0;i<cases.length;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i])');run('paintFrame(shots[i].start+.45,.5);paintFrame(shots[i].start+.85,.6)');if(i>=actions.length+emotions.length)assert.equal(run('shots[i].layout[0].approvedDesign'),cases[i].preset.slice(3))}
 console.log('PASS '+actions.length+' actions, '+emotions.length+' base emotions, '+approved.length+' approved character presets');
 run('setExportQuality(true)');run('paintFrame(shots[0].start+.5,.4)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(webgl,0);
 console.log('PASS 1080x1920 compositor; actual MP4 encoding and live browser FPS not tested');
})().catch(e=>{console.error(e);process.exitCode=1});
