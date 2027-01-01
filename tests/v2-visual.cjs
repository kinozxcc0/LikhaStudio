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
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 assert.equal(run('total'),10);assert.equal(run('shots.length'),1);assert.equal(webgl,0);assert.equal(run('cache.size'),0);
 assert.equal(run('SHORT_VOICE_PROFILE.envelope.length'),500);
 const actor=run('shots[0].layout[0]');assert.equal(actor.route.pts.length,9);
 const times=run(`(()=>{const r=shots[0],a=r.layout[0],dist=a.route.length;let sum=0;return a.route.lengths.map(len=>{const d=sum+len/2;sum+=len;let lo=0,hi=10;for(let j=0;j<35;j++){const mid=(lo+hi)/2;if(motionPose(a,r,mid,mid/10).distance<d)lo=mid;else hi=mid}return (lo+hi)/2})})()`);
 const cv=createCanvas(400,600),fronts={};
 context.testCtx=cv.getContext('2d');
 for(const id of run('Object.keys(APPROVED_DESIGNS)'))for(const action of ['idle','walk','talk']){
  context.id=id;context.poseAction=action;
  context.testCtx.clearRect(0,0,400,600);
  run(`(()=>{const old=c;c=testCtx;try{
    const spec=APPROVED_DESIGNS[id],a={name:'A',approvedDesign:id,skin:spec.skin,hair:spec.hair,cloth:spec.shirt,hem:spec.bottom||'#344957',action:poseAction,emotion:'happy',angle:0,phase:0};
    drawApprovedActor(a,200,532,1.42,{layout:[a],speaker:'A',start:0,end:3,seconds:3,light:'day',weather:'clear'},.6,.2,.4)
   }finally{c=old}})()`);
  fronts[id+'/'+action]=require('crypto').createHash('sha256').update(cv.data()).digest('hex')
 }
 assert.equal(Object.keys(fronts).length,72);
 fs.writeFileSync(path.join(out,'fronts.json'),JSON.stringify(fronts,null,2));
 if(process.argv[3])assert.deepStrictEqual(fronts,JSON.parse(fs.readFileSync(process.argv[3])));
 console.log('PASS 72 front rasters'+(process.argv[3]?' match reference':' recorded'));
 run('voiceOn=true;audio.duration=10;voiceEnvelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope);setExportQuality(true)');
 await run('STABLE_PLATES.prepare(shots[0])');
 // Same inputs, first using each build's tracking, then a locked camera for both.
 run('globalThis.tracking=smoothShotCamera');
 for(const i of [0,2,4]){
  context.time=times[i];run('smoothShotCamera=tracking;paintFrame(time,voiceEnvelopeAt(time))');image('auto-'+i);
  run('smoothShotCamera=(r,t,base,[a])=>({zoom:1.52,pos:270-a.x,dip:Math.min(237,330-(a.y-472)*1.52)});paintFrame(time,voiceEnvelopeAt(time))');image('locked-'+i);
 }
 run('smoothShotCamera=tracking;setExportQuality(false)');
 if(process.env.LIKHA_ROOT)return;
 const bounds=run(`(()=>{let minY=Infinity,maxY=0;for(let i=0;i<600;i++){
 const t=i/60;tl.seek(t,false);const r=shots[0],a=motionPose(r.layout[0],r,t,t/10),q=smoothShotCamera(r,t,cam,[a]);
 const top=472+q.dip+(a.y-472-342*a.k)*q.zoom,bottom=472+q.dip+(a.y-472+14*a.k)*q.zoom;
 minY=Math.min(minY,top);maxY=Math.max(maxY,bottom)
 }return [minY,maxY]})()`);
 assert(bounds[0]>0&&bounds[1]<960,JSON.stringify(bounds));console.log('PASS demo head and foot margins at 600 timestamps',bounds);
 let count=0;
 for(const light of run('Object.keys(SKY_PRESETS)'))for(const weather of run('Object.keys(SKY_WEATHER)')){
  context.light=light;context.weather=weather;
  run('Object.assign(shots[0],{light,weather,bgKey:JSON.stringify(["park",null,light,weather])})');
  await run('STABLE_PLATES.prepare(shots[0])');
  assert(run('STABLE_PLATES.request(shots[0]).ready'),light+'/'+weather);
  run('paintFrame(.6,.4)');if(weather==='clear'||weather==='rain'&&light==='day')image(light+'-'+weather);
  count++
 }
 assert.equal(count,30);assert.equal(webgl,0);console.log('PASS all 30 park light/weather combinations without live WebGL');
})().catch(e=>{console.error(e);process.exitCode=1});
