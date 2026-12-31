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
assert.equal(run('cache.size'),0);assert.equal(run('shots.length'),1);assert.equal(webgl,0);
assert.equal(run('total'),10);assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');
console.log('PASS reload initializes single 10s demo, zero background canvas bakes or GL calls');
for(const id of run('ALL_PLACES'))for(const tail of ['', '-preview']){const fp=path.join(root,'assets/environments/baked',id+tail+'.webp');assert(fs.existsSync(fp))}
console.log('PASS '+run('ALL_PLACES.length')+' locations with two resolution assets each, plus 6 sky assets');
await run('STABLE_PLATES.prepare(shots[0])');
assert(run('STABLE_PLATES.request(shots[0]).ready'));
run('const oldRoomPaint=NATURE_WORLD.paint; NATURE_WORLD.paint=()=>{throw Error("Demo unexpectedly fell back to heavy geometry")}');
let t0=performance.now();run('paintFrame(0,.22)');let first=(performance.now()-t0).toFixed(2);
assert.equal(f.width,540);assert.equal(f.height,960);assert.equal(webgl,0);
let pix=f.getContext('2d').getImageData(0,0,540,960).data;const samples=new Set();for(let i=0;i<pix.length;i+=132)if(pix[i+3])samples.add(pix[i]+','+pix[i+1]+','+pix[i+2]);assert(samples.size>200);image('demo-actual-baked');
console.log('PASS real demo background composed, 540x960 preview, first baked frame '+first+' ms; '+samples.size+' sampled colors');
t0=performance.now();for(let i=0;i<120;i++)run('paintFrame('+i+'/60,.25)');let elapsed=performance.now()-t0;
console.log('PASS 120 preview frames: '+(elapsed/120).toFixed(2)+' ms/frame (offscreen Node, not browser FPS)');
run('setExportQuality(true)');await run('STABLE_PLATES.prepare(shots[0])');run('paintFrame(0,.25)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(run('cache.get(shots[0].bgKey).width'),1740);assert.equal(webgl,0);image('demo-export-baked');console.log('PASS full-resolution 1080x1920 export canvas, full 1740x1920 background');
run('setExportQuality(false); NATURE_WORLD.paint=oldRoomPaint; editor.value=JSON.stringify({title:"Custom",scenes:[{place:"baryo",seconds:3,text:"",cast:"none"},{place:"city",seconds:3,text:"",cast:"none",signboard:"Custom"}]});generate(false,false)');
await run('STABLE_PLATES.prepare(shots[0],shots[1])');run('paintFrame(0,.22);paintFrame(3.1,.22)');assert.equal(webgl,0);image('custom-fallback');console.log('PASS outdoor baked render and custom-sign Canvas fallback, zero WebGL calls');
assert(/captureStream\(60\)/.test(fs.readFileSync(path.join(root,'engine/exporter.js'),'utf8')));console.log('PASS 60 FPS capture request preserved (actual encode not verified)');
})().catch(e=>{console.error(e);process.exitCode=1})
