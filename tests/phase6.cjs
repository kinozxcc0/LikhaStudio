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
 assert.equal(run('shots.length'),1);assert.equal(run('total'),6);assert.equal(run('cache.size'),0);
 assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');console.log('PASS unchanged six-second R8 startup, no background bakes');
 const ids=run('NATURE_WORLD.ids.filter(x=>!["cemetery","airport","underwater"].includes(x))');assert.equal(ids.length,19);
 context.ids=ids;run('editor.value=JSON.stringify(environmentSample(ids));generate(false,false)');
 assert.equal(run('shots.length'),19);assert.equal(run('ALL_PLACES.length'),61);
 const objectGroups=[];
 for(let i=0;i<ids.length;i++){
  context.loc=ids[i];const audit=run("NATURE_WORLD.inspect({place:loc,light:'day',weather:'clear'})");assert(audit.objectGroups>=12&&audit.faces>100,ids[i]+': insufficient mesh detail');objectGroups.push(audit.objectGroups);
  for(const suffix of ['', '-preview']){const fp=path.join(root,'assets/environments/baked',ids[i]+suffix+'.webp');assert(fs.existsSync(fp)&&fs.statSync(fp).size>1000)}
 }
 run('NATURE_WORLD.paint=()=>{throw Error("Unexpected runtime geometry fallback")}');
 for(let i=0;i<ids.length;i++){
  context.i=i;await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');assert(run('STABLE_PLATES.request(shots[i]).ready'));
  run('paintFrame(shots[i].start+.1,.3)');image(ids[i]);let start=performance.now();
  for(let j=1;j<=6;j++)run('paintFrame(shots[i].start+'+(j*.33)+',.3)');
  assert.equal(webgl,0);assert.equal(f.width,540);assert.equal(f.height,960);
  let pix=f.getContext('2d').getImageData(0,0,540,960).data,colors=new Set();for(let k=0;k<pix.length;k+=264)colors.add(pix[k]+','+pix[k+1]+','+pix[k+2]);assert(colors.size>250);
  console.log('PASS '+ids[i]+' mesh groups='+objectGroups[i]+' baked frames, zero WebGL, '+((performance.now()-start)/6).toFixed(1)+' ms/frame including pixel audit (offscreen Node)');
 }
 run('setExportQuality(true)');context.i=ids.indexOf('waterfall');await run('STABLE_PLATES.prepare(shots[i])');run('paintFrame(shots[i].start+.5,.3)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(run('cache.get(shots[i].bgKey).width'),1740);assert.equal(webgl,0);console.log('PASS 1080x1920 export-size waterfall frame, full-size offline plate; actual MP4 encode not tested');
})().catch(e=>{console.error(e);process.exitCode=1});
