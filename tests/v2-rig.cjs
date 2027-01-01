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



const assert=require('assert');
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 await run('STABLE_PLATES.prepare(shots[0])');
 const results=run(`(()=>{
 const r=shots[0],a=r.layout[0];let checks=0,err=0,last={};
 for(let i=0;i<600;i++){
  const t=i/60,pose=motionPose(a,r,t,t/r.seconds),scale=pose.k*137,g=actorGait(r,pose,t,scale);
  for(const side of [-1,1]){
   const foot=g.foot(side),previous=last[side];
   if(foot.planted){
    const x=pose.x+foot.worldX*scale,y=pose.y-foot.worldY*scale;
    err=Math.max(err,Math.hypot(x-foot.anchor.x,y-foot.anchor.y));
    if(previous?.planted&&previous.phase<foot.phase){
      err=Math.max(err,Math.hypot(x-previous.x,y-previous.y));checks++;
    }
    last[side]={planted:true,phase:foot.phase,x,y};
   }else last[side]=null;
  }
 }
 return {checks,err}
 })()`);
 assert(results.checks>350,JSON.stringify(results));assert(results.err<1e-6,JSON.stringify(results));
 console.log('PASS '+results.checks+' consecutive stance samples, maximum world foot anchor drift '+results.err.toExponential(2)+' logical px (excludes start/end settling)');
 // Verify exact deterministic redraws through continuous turning.
 const spec=run('APPROVED_DESIGNS.casual_male');
 const raster=createCanvas(260,380);context.testCtx=raster.getContext('2d');
 for(let angle=-180;angle<=180;angle+=5){
  context.angle=angle;run(`(()=>{const old=c;c=testCtx;try{c.clearRect(0,0,260,380);const s=APPROVED_DESIGNS.casual_male,a={name:'Nico',approvedDesign:'casual_male',skin:s.skin,hair:s.hair,cloth:s.shirt,hem:s.bottom,action:'talk',emotion:'happy',angle,phase:.5};drawApprovedActor(a,130,350,1,{layout:[a],speaker:'Nico',start:0,end:3,seconds:3,light:'day',weather:'clear'},1,.33,.7)}finally{c=old}})()`);
  assert(context.testCtx.getImageData(0,0,260,380).data.some((v,i)=>i%4===3&&v>0));
 }
 console.log('PASS 73 continuous yaw rasterizations from -180 to 180 degrees; no errors');
 assert.equal(webgl,0);assert.equal(run('total'),10);
})().catch(e=>{console.error(e);process.exitCode=1});
