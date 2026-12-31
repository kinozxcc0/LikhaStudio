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
 assert.equal(run('total'),10);assert.equal(run('shots.length'),1);assert.equal(webgl,0);assert.equal(run('cache.size'),0);
 assert.equal(run('SHORT_VOICE_PROFILE.envelope.length'),500);
 const actor=run('shots[0].layout[0]');assert.equal(actor.route.pts.length,9);
 const times=run(`(()=>{const r=shots[0],a=r.layout[0],dist=a.route.length;let sum=0;return a.route.lengths.map(len=>{const d=sum+len/2;sum+=len;let lo=0,hi=10;for(let j=0;j<35;j++){const mid=(lo+hi)/2;if(motionPose(a,r,mid,mid/10).distance<d)lo=mid;else hi=mid}return (lo+hi)/2})})()`);
 const poses=times.map(v=>run('motionPose(shots[0].layout[0],shots[0],'+v+','+v/10+')'));
 const sectors=poses.map(p=>Math.round(p.angle/45+8)%8);assert.equal(new Set(sectors).size,8);assert(poses.every(p=>p.walking));
 await run('STABLE_PLATES.prepare(shots[0])');run('voiceOn=true;audio.duration=10;voiceEnvelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope)');
 // Same camera framing, all eight faces, full body and shadows.
 for(let i=0;i<times.length;i++){run('paintFrame('+times[i]+')');image('angle-'+i)}
 const first=run('motionPose(shots[0].layout[0],shots[0],0,0)'),last=run('motionPose(shots[0].layout[0],shots[0],10,1)');assert.equal(last.x,first.x);assert.equal(last.y,first.y);assert(!last.walking);
 // Save the startup still from the actual full-resolution renderer.
 run('setExportQuality(true)');await run('STABLE_PLATES.prepare(shots[0])');run('paintFrame(0,0)');fs.writeFileSync(path.join(out,'startup.png'),f.toBuffer('image/png'));assert.equal(f.width,1080);assert.equal(f.height,1920);
 run('setExportQuality(false)');
 const begin=performance.now();for(let i=0;i<600;i++)run('paintFrame('+i+'/60)');console.log('PASS 600 sequential frames; eight heading sectors '+sectors.join(',')+'; actual translated route '+actor.route.length.toFixed(1)+'px; local preview '+((performance.now()-begin)/600).toFixed(2)+'ms/frame; not browser FPS');
 // Independent stationary speaking sample (both phases of mouth/gesture), preserves appearance.
 context.sample=JSON.stringify({title:'Arm check',characters:{Nico:{preset:'ls_casual_male'}},scenes:[{place:'park',seconds:3,cast:['Nico'],speaker:'Nico',camera:'wide',action:'talk',text:'Hello'}]});
 run('editor.value=sample;generate(false,false)');await run('STABLE_PLATES.prepare(shots[0])');for(let i=0;i<4;i++){run('paintFrame('+(.2+i*.65)+',.85)');image('talk-'+i)}
 assert.equal(webgl,0);console.log('PASS 4 stationary speech arm checks and one-scene startup, no live WebGL');
})().catch(e=>{console.error(e);process.exitCode=1});
