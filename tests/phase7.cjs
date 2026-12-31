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
 assert.equal(run('total'),6);assert.equal(run('shots.length'),1);assert.equal(run('cache.size'),0);
 assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');
 const ids=['cemetery','airport','underwater'];
 assert.equal(run('ALL_PLACES.length'),61);
 for(const id of run('ALL_PLACES'))for(const suffix of ['', '-preview'])assert(fs.existsSync(path.join(root,'assets/environments/baked',id+suffix+'.webp')));
 console.log('PASS 61 registered locations have both plates, original six-second default voice demo unchanged');
 context.sample=fs.readFileSync(path.join(root,'Phase7_New_Locations_Showcase.json'),'utf8');
 run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),3);
 const groups=[];
 for(const id of ids){
   context.loc=id;const a=run("NATURE_WORLD.inspect({place:loc,light:'day',weather:'clear'})");
   assert(a.objectGroups>=12&&a.faces>100);groups.push(a.objectGroups);
 }
 run('const phase7OldPaint=NATURE_WORLD.paint; NATURE_WORLD.paint=()=>{throw Error("Unexpected runtime geometry fallback")}');
 for(let i=0;i<ids.length;i++){
   context.i=i;assert.equal(run('shots[i].place'),ids[i]);
   await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');assert(run('STABLE_PLATES.request(shots[i]).ready'));
   run('paintFrame(shots[i].start+.1,.3)');image(ids[i]);
   let start=performance.now();for(let j=1;j<=15;j++)run('paintFrame(shots[i].start+'+(j*.12)+',.3)');
   const elapsed=(performance.now()-start)/15;
   assert.equal(f.width,540);assert.equal(f.height,960);assert.equal(webgl,0);
   const px=f.getContext('2d').getImageData(0,0,540,960).data,colors=new Set();for(let k=0;k<px.length;k+=264)colors.add(px[k]+','+px[k+1]+','+px[k+2]);assert(colors.size>250);
   console.log('PASS '+ids[i]+' '+groups[i]+' geometry object groups, '+elapsed.toFixed(2)+' ms/frame offscreen, zero WebGL');
 }
 run('paintFrame(shots[2].start+.5,.3)');const a=f.toBuffer('image/png');run('paintFrame(shots[2].start+1.5,.3)');assert(!a.equals(f.toBuffer('image/png')));console.log('PASS underwater ambient motion changes pixels');
 run('setExportQuality(true)');for(let i=0;i<3;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i])');run('paintFrame(shots[i].start+.5,.3)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(run('cache.get(shots[i].bgKey).width'),1740)}assert.equal(webgl,0);
 assert(/captureStream\(60\)/.test(fs.readFileSync(path.join(root,'engine/exporter.js'),'utf8')));
 console.log('PASS all three at full 1080x1920 output size; 60 FPS capture request unchanged; actual MP4 encode not tested');
 run('setExportQuality(false);NATURE_WORLD.paint=phase7OldPaint;editor.value=JSON.stringify({title:"Legacy",scenes:[{place:"library",seconds:3,cast:"none",text:"Old story"},{place:"beach",seconds:3,cast:"none",text:"Old story"}]});generate(false,false)');await run('STABLE_PLATES.prepare(shots[0],shots[1])');run('paintFrame(.5,.3);paintFrame(3.5,.3)');assert.equal(webgl,0);console.log('PASS old library and beach scenes still render');
})().catch(e=>{console.error(e);process.exitCode=1});
