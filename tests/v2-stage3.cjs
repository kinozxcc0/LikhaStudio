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
 assert.equal(run("typeof CARTOON_HAND"),"undefined");
 console.log("PASS original stick hands, no Stage 3 palm renderer");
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
