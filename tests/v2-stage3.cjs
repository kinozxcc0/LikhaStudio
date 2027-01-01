// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D,Image:NativeImage}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=process.env.LIKHA_ROOT||path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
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



const assert=require('assert');
const crypto=require('crypto');
const hash=cv=>crypto.createHash('sha256').update(cv.data()).digest('hex');
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 const sheet=createCanvas(1810,965),p=sheet.getContext('2d');
 p.fillStyle='#fbf1df';p.fillRect(0,0,1810,965);
 const label=(txt,x,y,sz,col='#2b2027')=>{p.fillStyle=col;p.font='bold '+sz+'px DejaVu Sans';p.fillText(txt,x,y)};
 label('LIKHA STUDIO    /    KAMAY',50,70,40);
 const poses=['open','fist','point','wave','grip'],labels=['Bukas','Kuyom','Turo','Kaway','Hawak'];
 const rig=createCanvas(660,850);context.testCtx=rig.getContext('2d');
 const render=(action,angle=0,hold=null,id='casual_male',time=.57)=>{
  Object.assign(context,{id,act:action,angle,testHeldItem:hold,sec:time});
  context.testCtx.clearRect(0,0,660,850);
  run(`(()=>{const old=c;c=testCtx;try{const spec=APPROVED_DESIGNS[id],a={name:'Nico',approvedDesign:id,skin:spec.skin,hair:spec.hair,cloth:spec.shirt,hem:spec.bottom||'#344957',action:act,emotion:'happy',angle,hold:testHeldItem,phase:0};
  drawApprovedActor(a,321,787,2.15,{layout:[a],speaker:'Narrator',start:0,end:3,seconds:3,light:'day',weather:'clear'},sec,sec/3,.65)
  }finally{c=old}})()`);
 };
 const distinct=new Set();
 for(const [i,name] of poses.entries()){
  let x=195+i*355;
  p.save();p.translate(x,375);
  if(i===2){p.translate(-95,-130);p.rotate(1.49)}
  p.fillStyle='#2b2027';p.fillRect(-11,-3,22,i===2?54:60);
  p.scale(6.3,6.3);context.ctx=p;context.pose=name;
  run("CARTOON_HAND(ctx,pose,'#ce9b72')");
  if(i===4){
   p.lineWidth=10;p.strokeStyle='#302621';p.beginPath();p.moveTo(2,-33);p.lineTo(2,6);p.stroke();p.lineWidth=6;p.strokeStyle='#c47e44';p.stroke();
   run("CARTOON_HAND(ctx,'fingers','#ce9b72')");
  }
  p.restore();p.textAlign='center';label(labels[i],x,492,33);
  render(['idle','knock','point','wave','hold'][i],0,i===4?'hammer':null);
  distinct.add(hash(rig));p.drawImage(rig,50,45,600,797,x-155,516,310,412)
 }
 assert.equal(distinct.size,5);
 fs.writeFileSync(path.join(out,'hands.png'),sheet.toBuffer('image/png'));
 console.log('PASS 5 distinct gesture rasters');
 const angles=createCanvas(1600,620),a=angles.getContext('2d');a.fillStyle='#fff4df';a.fillRect(0,0,1600,620);
 for(let i=0;i<16;i++){render('walk_talk',i*22.5,null,'casual_male',.3+i*.082);a.drawImage(rig,i%8*200,Math.floor(i/8)*310,204,294)}
 fs.writeFileSync(path.join(out,'angles.png'),angles.toBuffer('image/png'));
 run('setExportQuality(true);voiceOn=true;voiceEnvelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope)');
 for(const l of ['day','afternoon','night']){
  context.light=l;run('Object.assign(shots[0],{light,weather:"clear",bgKey:JSON.stringify(["park",null,light,"clear"])})');
  await run('STABLE_PLATES.prepare(shots[0])');assert(run('STABLE_PLATES.request(shots[0]).ready'));
  run('paintFrame(0,0)');image(l);const initial=hash(f);
  run('paintFrame(2,.35);paintFrame(0,0)');assert.equal(initial,hash(f));
  const sky=createCanvas(1080,510);context.testCtx=sky.getContext('2d');
  run('(()=>{let old=c;c=testCtx;try{c.scale(2,2);SKY_DOME.paint(getSkyLook(light,"clear"),0,{pos:0,zoom:1,dip:0})}finally{c=old}})()');
  fs.writeFileSync(path.join(out,l+'-sky.png'),sky.toBuffer('image/png'));
 }
 console.log('PASS 3 full scenes with deterministic redraw after seek');
 context.testCtx=rig.getContext('2d');
 let count=0;
 for(const action of run('options.action'))for(const angle of [0,90,135,180,-90]){
  render(action,angle,action==='hold'?'cup':null);count++;
 }
 console.log('PASS '+count+' action/angle draws without exceptions');
 context.demoText=fs.readFileSync(path.join(root,'V2_Stage3_Demo.json'),'utf8');
 run('editor.value=demoText;generate(false,false)');
 assert.equal(run('shots.length'),5,elements.get('feedback').textContent);
 assert.equal(run('total'),10);
 for(let i=0;i<5;i++){
  context.shot=i;
  await run('STABLE_PLATES.prepare(shots[shot])');
  run('paintFrame(shots[shot].start+.58,.5)');
 }
 console.log('PASS 5 shot JSON, 10 seconds');
 assert.equal(webgl,0)
})().catch(e=>{console.error(e);process.exitCode=1});
