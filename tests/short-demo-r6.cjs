// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
fs.mkdirSync(out,{recursive:true});
const noop=()=>{};
function elem(tag){const b={value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop};
 if(tag==='canvas'){const cv=createCanvas(1080,1920);Object.assign(cv,b);return cv}return b}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id==='film'?'canvas':''));return elements.get(id)},createElement:elem,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:elem(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D,cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert');
(async()=>{
assert.equal(run('shots.length'),1);assert.equal(run('total'),10);assert.equal(run('ALL_PLACES.length'),61);assert.equal(run('cache.size'),0);
assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');assert(run('sampleOn && voiceLoading'));
const wav=fs.readFileSync(path.join(root,'assets/audio/demo-voice.wav'));assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');let pos=12,rate=0,bytes=0;while(pos+8<=wav.length){const id=wav.toString('ascii',pos,pos+4),len=wav.readUInt32LE(pos+4);if(id==='fmt ')rate=wav.readUInt32LE(pos+16);if(id==='data')bytes=len;pos+=8+len+(len%2)}assert.equal(bytes/rate,10);
context.audioDuration=10;run('audio.duration=audioDuration');await run('audio.onloadedmetadata()');
assert(run('voiceOn && sampleOn && !voiceLoading'));assert.equal(run('total'),10);assert.equal(run('cache.size'),0);assert.equal(elements.get('clock').textContent,'0:00.0 / 0:10.0');
console.log('PASS default one scene / 10.000 s WAV, auto voice attachment, metadata sync without baking, 61 supported IDs');
run('paintFrame(0,.22);paintFrame(5,.5);paintFrame(9.99,.15)');assert.equal(run('cache.size'),1);assert.equal(elements.get('startupPoster').hidden,true);image('demo-frame');console.log('PASS 3 actual Canvas frames, one cached world');
run("editor.value=JSON.stringify({title:'Custom',scenes:[{place:'city',seconds:3,text:'Custom story',cast:'none'}]});generate(false,false)");assert(!run('sampleOn||voiceOn||voiceLoading'));assert.equal(run('total'),3);console.log('PASS sample audio clears when switching to a custom story');
run("$('loadSample').onclick()");assert(run('sampleOn && voiceLoading'));assert.equal(run('total'),10);assert.equal(elements.get('startupPoster').hidden,false);await run('audio.onloadedmetadata()');assert(run('voiceOn'));assert.equal(run('total'),10);console.log('PASS Load sample restores audio and 10-second story');
assert(/captureStream\(60\)/.test(fs.readFileSync(path.join(root,'engine/exporter.js'),'utf8')));assert.equal(elements.get('film').width,1080);assert.equal(elements.get('film').height,1920);
console.log('PASS 1080x1920 canvas, 60 FPS capture setting unchanged');
})().catch(e=>{console.error(e);process.exitCode=1})
