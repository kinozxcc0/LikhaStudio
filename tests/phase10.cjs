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
 assert.equal(run('total'),10);assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');assert.equal(run('ALL_PLACES.length'),61);
 const views=run('Object.keys(FACING_ANGLES)'),ids=run('Object.keys(APPROVED_DESIGNS)');assert.equal(views.length,8);assert.equal(ids.length,24);assert.throws(()=>run("movementFields({facing:'wrong'},3)"));assert.throws(()=>run("movementFields({movement:{to:[200,700],duration:4}},3)"));
 const sheet=createCanvas(2000,740),sc=sheet.getContext('2d');sc.fillStyle='#f7f1e8';sc.fillRect(0,0,2000,740);
 const test=createCanvas(250,370);context.testCtx=test.getContext('2d');const hash=cv=>crypto.createHash('sha256').update(cv.toBuffer('image/png')).digest('hex');
 for(let i=0;i<ids.length;i++){
  const hs=new Set();context.id=ids[i];
  for(let j=0;j<views.length;j++){context.dir=views[j];context.testCtx.clearRect(0,0,250,370);run(`(()=>{const old=c;c=testCtx;try{const spec=APPROVED_DESIGNS[id],a={name:'A',approvedDesign:id,skin:spec.skin,hair:spec.hair,cloth:spec.shirt,hem:spec.bottom||'#344957',action:'idle',emotion:'happy',angle:FACING_ANGLES[dir],phase:0};drawApprovedActor(a,125,342,.92,{layout:[a],speaker:'Narrator',start:0,end:3,seconds:3,light:'day',weather:'clear'},.6,.2,.4)}finally{c=old}})()`);
    assert(context.testCtx.getImageData(0,0,250,370).data.some((v,i)=>i%4===3&&v>0),ids[i]+' '+views[j]);hs.add(hash(test));
    if(ids[i]==='casual_male'||ids[i]==='ponytail_female'){sc.putImageData(context.testCtx.getImageData(0,0,250,370),j*250,(ids[i]==='casual_male'?0:1)*370);fs.writeFileSync(path.join(out,ids[i]+'-'+views[j]+'.png'),test.toBuffer('image/png'))}
  }
  assert.equal(hs.size,8,ids[i]);
 }
 fs.writeFileSync(path.join(out,'direction-sheet.png'),sheet.toBuffer('image/png'));console.log('PASS 192 distinct per-preset direction rasterizations (24 x 8)');
 context.sample=fs.readFileSync(path.join(root,'Phase10_Locomotion_Showcase.json'),'utf8');run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),12,elements.get('feedback').textContent);
 assert(run(`(()=>{const r=shots[0],a=r.layout[0],s=motionPose(a,r,r.start,0),e=motionPose(a,r,r.end,1);return s.x===-65&&e.x===220&&Math.abs(e.y-716)<.001&&motionPose(shots[1].layout[0],shots[1],shots[1].start,0).x===220})()`));
 assert(run(`(()=>{const r=shots[3],a=r.layout[0],s=motionPose(a,r,r.start,0),e=motionPose(a,r,r.end,1);return e.y===515&&e.k<s.k&&Math.abs(e.angle)>90&&s.x===420&&e.x===270})()`));
 assert(run(`(()=>{const r=shots[9],a=r.layout[0];return a.route.pts.length>2&&a.route.pts.some(p=>Math.abs(p[1]-700)>35)})()`));
 assert(run(`(()=>{const r=shots[11],a=r.layout[0];return motionPose(a,r,r.end,1).x===630})()`));
 console.log('PASS explicit movement endpoints, continuity across cuts, depth scale, simple obstacle detour, exit offscreen');
 for(let i=0;i<12;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');run('paintFrame(shots[i].start+1.5,.5)');image('scene-'+i);run('paintFrame(shots[i].start+.2,.4);paintFrame(shots[i].start+2.8,.5)');assert.equal(webgl,0)}
 console.log('PASS 36 real scene frames, 12 shots, no live WebGL');
 assert(run(`(()=>{const r=shots[10],time=r.start+1.5;paintFrame(time,.5);let a=canvas.toDataURL();paintFrame(time,.5);return a===canvas.toDataURL()})()`),'camera redraw drift');
 console.log('PASS deterministic camera tracking repeated frame');
 const ages=['child','teen','adult','senior'];context.id='casual_male';context.dir='front';const ageHashes=new Set();
 for(const age of ages){context.age=age;context.testCtx.clearRect(0,0,250,370);run(`(()=>{const old=c;c=testCtx;try{const spec=APPROVED_DESIGNS[id],a={name:'A',approvedDesign:id,skin:spec.skin,hair:spec.hair,cloth:spec.shirt,hem:spec.bottom,action:'idle',emotion:'happy',ageStyle:age,angle:0,phase:0};drawApprovedActor(a,125,342,.92,{layout:[a],speaker:'Narrator',start:0,end:3,seconds:3,light:'day',weather:'clear'},.6,.2,.4)}finally{c=old}})()`);ageHashes.add(hash(test));fs.writeFileSync(path.join(out,'age-'+age+'.png'),test.toBuffer('image/png'))}
 assert.equal(ageHashes.size,4);console.log('PASS child, teen, adult and senior distinct render');
 // Retiming is proportional, seeking uses the same route independent of playback.
 run('setExportQuality(true);paintFrame(shots[0].start+1.5,.5)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(webgl,0);
 console.log('PASS 1080x1920 canvas; actual MP4 encoding / browser FPS not tested');
})().catch(e=>{console.error(e);process.exitCode=1});
