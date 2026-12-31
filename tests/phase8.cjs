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
 assert.equal(run('total'),10);assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');assert.equal(run('PROP_CACHE.size'),0);
 assert.equal(run('ALL_PLACES.length'),61);
 const ids=run("[...new Set([...objects,'table','chair'])]");assert.equal(ids.length,100);
 const hashes=new Set();const sheet=createCanvas(1000,1000),sc=sheet.getContext('2d');sc.fillStyle='#f6f0e7';sc.fillRect(0,0,1000,1000);
 for(let i=0;i<ids.length;i++){
  context.loc=ids[i];const a=run('propSprite(loc)');assert(a.r>a.l&&a.bottom>a.top,ids[i]);assert(a.canvas.width<640&&a.canvas.height<640);
  const hash=crypto.createHash('sha256').update(a.canvas.toBuffer('image/png')).digest('hex');hashes.add(hash);
  const k=Math.min(88/a.canvas.width,76/a.canvas.height),x=(i%10)*100+50,y=Math.floor(i/10)*100+42;
  sc.drawImage(a.canvas,x-a.canvas.width*k/2,y-a.canvas.height*k/2,a.canvas.width*k,a.canvas.height*k);sc.fillStyle='#302b28';sc.font='10px sans-serif';sc.textAlign='center';sc.fillText(ids[i],x,y+49,96);
 }
 assert.equal(hashes.size,100);assert(run('PROP_CACHE.size<=PROP_LIMIT'));fs.writeFileSync(path.join(out,'prop-audit.png'),sheet.toBuffer('image/png'));
 console.log('PASS 100 unique non-empty prop sprites, bounded lazy cache; all 61 place IDs and ten-second startup unchanged');
 context.sample=fs.readFileSync(path.join(root,'Phase8_Props_Showcase.json'),'utf8');
 run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),10);
 for(let i=0;i<10;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');run('paintFrame(shots[i].start+1.4,.3)');image('scene-'+i);
  assert.equal(webgl,0);assert.equal(f.width,540);let now=performance.now();for(let j=0;j<10;j++)run('paintFrame(shots[i].start+'+(j*.15)+',.3)');console.log('PASS showcase '+i+' '+((performance.now()-now)/10).toFixed(2)+' ms/frame local offscreen');
 }
 // Check the transferred prop is drawn exactly once, and its joint changes continuously at midpoint.
 const positions=[];context.logGrip=(x,y)=>positions.push([x,y]);run("const originalPropArtAt=propArtAt;propArtAt=function(id,t,title,kind,flip){if(id==='medal'&&kind==='grip'){let q=c.getTransform();logGrip(q.e,q.f)}return originalPropArtAt(id,t,title,kind,flip)}");
 await run('STABLE_PLATES.prepare(shots[2])');run('paintFrame(shots[2].start+1.499,.3)');assert.equal(positions.length,1);run('paintFrame(shots[2].start+1.501,.3)');assert.equal(positions.length,2);
 let d=Math.hypot(positions[0][0]-positions[1][0],positions[0][1]-positions[1][1]);assert(d<3,'handover jump '+d);console.log('PASS one prop in give/receive; midpoint grip displacement '+d.toFixed(3)+' px');
 run('setExportQuality(true)');await run('STABLE_PLATES.prepare(shots[0])');run('paintFrame(shots[0].start+.5,.3)');assert.equal(f.width,1080);assert.equal(f.height,1920);assert.equal(webgl,0);console.log('PASS 1080x1920 composition; MP4 encoding not tested');
 run('setExportQuality(false);editor.value=JSON.stringify({title:"Legacy",scenes:[{place:"baryo",seconds:3,cast:["Miguel","Tina"],speaker:"Miguel",action:"give",hold:"letter",text:"Example",camera:"wide"},{place:"library",seconds:3,cast:"none",props:[{type:"book",x:270,y:590,scale:1}],text:"Example",camera:"object"}]});generate(false,false)');await run('STABLE_PLATES.prepare(shots[0],shots[1])');run('paintFrame(.5,.3);paintFrame(3.5,.3)');assert.equal(webgl,0);console.log('PASS legacy character and object camera, explicit coordinates accepted');
})().catch(e=>{console.error(e);process.exitCode=1});
