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
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){let src=fs.readFileSync(path.join(root,m[1]),'utf8');
 if(m[1]==='engine/approved-characters.js'){
   src=src.replace("hands.push({hx,hy});continue","wristLog.push([hx*scale,hy*scale,depth]);hands.push({hx,hy});continue")
          .replace("oval(0,1.62,.051","if(globalThis.wristLog)return;oval(0,1.62,.051")
 }
 vm.runInContext(src,context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert');
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 assert.equal(run('shots.length'),4);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'walk-fixture.js'),'utf8'),context);
 run('editor.value=JSON.stringify(WALK_FIXTURE);generate(false,false)');
 assert.equal(run('total'),10);assert.equal(run('shots.length'),1);assert.equal(webgl,0);assert.equal(run('cache.size'),0);
 assert.equal(run('WALK_LEVELS.envelope.length'),500);
 const actor=run('shots[0].layout[0]');assert.equal(actor.route.pts.length,9);
 const record=run(`(level)=>{
 const r=shots[0],a=r.layout[0],series=[];
 for(let i=0;i<600;i++){
 const t=i/60,person=motionPose(a,r,t,t/10);
 globalThis.wristLog=[];
 const power=level==='voice'?WALK_LEVELS.envelope[Math.floor(t/.02)]:level==='pulse'?i%2:0;
 drawApprovedActor(person,270,716,person.k,r,t,t/10,power);
 series.push(wristLog)
 }
 delete globalThis.wristLog;return series}`);
 const data={},samples={};
 for(const level of ['voice','quiet','pulse']){
  const series=samples[level]=record(level);assert(series.every(x=>x.length===2));
  data[level]=[0,1].map(k=>{
   const accel=series.slice(1,-1).map((f,i)=>Math.hypot(...[0,1].map(axis=>series[i][k][axis]-2*f[k][axis]+series[i+2][k][axis])));
   const peak=Math.max(...accel);return {peak,at:(accel.indexOf(peak)+1)/60,rms:Math.sqrt(accel.reduce((s,x)=>s+x*x,0)/accel.length)}
  })
 }
 console.log(JSON.stringify(data,null,2));
 if(!process.env.LIKHA_ROOT){
  assert.deepStrictEqual(samples.voice,samples.quiet);assert.deepStrictEqual(samples.voice,samples.pulse);
  assert(data.voice.every(x=>x.peak<2));console.log('PASS matched wrist coordinates for both arms across 600 frames and three audio inputs');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
