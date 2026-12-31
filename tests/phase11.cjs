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



const assert=require('assert'),{spawn,execFileSync}=require('child_process'),{once}=require('events');
(async()=>{
 const f=elements.get('film');f.clientHeight=712;context.devicePixelRatio=1;
 assert.equal(run('total'),10);assert.equal(run('cache.size'),0);assert.equal(webgl,0);
 assert.equal(run('audio.src'),'./assets/audio/demo-voice.wav');
 // Every place really composed at preview size, not just validated against catalog.
 const places=run('ALL_PLACES');assert.equal(places.length,61);
 context.sample=JSON.stringify(run('environmentSample()'));run('editor.value=sample;generate(false,false)');assert.equal(run('shots.length'),61);
 let costs=[];
 for(let i=0;i<61;i++){context.i=i;await run('STABLE_PLATES.prepare(shots[i],shots[i+1])');let now=performance.now();run('paintFrame(shots[i].start+.5,.4)');costs.push(performance.now()-now);assert.equal(f.width,540);assert.equal(webgl,0);assert(run('cache.size<=plateLimit()'));if(i%10===0)console.log('location',i+1,places[i])}
 costs.sort((a,b)=>a-b);console.log('PASS all 61 locations, bounded plate cache; local first-frame median '+costs[30].toFixed(1)+' ms, p95 '+costs[57].toFixed(1)+' ms');
 // Named camera retains the cast and uses previous end framing at the boundary.
 context.sample=JSON.stringify({title:'Camera transition test',characters:{A:{preset:'ls_casual_male'},B:{preset:'ls_ponytail_female'}},scenes:[
 {place:'park',seconds:2,cast:['A','B'],speaker:'A',camera:'A',text:'A'},
 {place:'park',seconds:2,cast:['A','B'],speaker:'B',camera:'B',text:'B'},
 {place:'park',seconds:2,cast:['A','B'],speaker:'A',camera:'A',hardCut:true,text:'A'}]});
 run('editor.value=sample;generate(false,false)');
 assert.equal(run('shots[0].layout.length'),2);assert(run('!!shots[1].cameraBridge&&!shots[2].cameraBridge'));
 assert(run(`(()=>{const a=shots[0],b=shots[1],prev=resolveShotCamera(a,a.end,a.cameraEnd,a.layout.map(v=>motionPose(v,a,a.end,1))),next=smoothShotCamera(b,b.start,{zoom:2.06,pos:0,dip:-12},b.layout.map(v=>motionPose(v,b,b.start,0)));return ['zoom','pos','dip'].every(k=>Math.abs(prev[k]-next[k])<.001)})()`));
 await run('STABLE_PLATES.prepare(shots[0])');run('paintFrame(1.99,.3)');image('camera-before');run('paintFrame(2.01,.3)');image('camera-after');
 console.log('PASS named-camera preserves both actors; compatible cuts start from exact previous framing; hardCut override');
 // Manual timing and cue remap use the same audio clock.
 context.sample=JSON.stringify({title:'Timing test',characters:{A:{preset:'ls_casual_male'}},scenes:[
 {place:'park',seconds:2,timing:'manual',cast:['A'],speaker:'A',captionCues:[{start:.25,end:1.75,text:'Una'}],text:'Una'},
 {place:'park',seconds:2,timing:'manual',cast:['A'],speaker:'A',captionCues:[{start:0,end:2,text:'Pangalawa'}],text:'Pangalawa'}]});
 run('editor.value=sample;generate(false,false);audio.duration=6;voiceOn=true;build(false)');
 assert.equal(run('total'),6);assert.equal(run('shots[0].end'),3);assert.equal(run('shots[0].cues[0].start'),.375);assert.equal(run('shots[1].cues[0].end'),3);
 assert(run('shotIndexAt(2.999)===0&&shotIndexAt(3)===1&&shotIndexAt(6)===1'));console.log('PASS manual scene and phrase cue retiming, exact shot boundaries');
 // Audio scheduling test in mocked WebAudio, 4-minute story. No audio is synthesized for delivery.
 const mockGain=()=>({gain:{value:0,setValueAtTime:noop,linearRampToValueAtTime:noop,setTargetAtTime:noop},connect:noop,disconnect:noop});
 const calls=[];context.audioCalls=calls;context.fakeAc={currentTime:0,createGain:mockGain,createBufferSource:()=>({connect:noop,disconnect:noop,start:(t,o)=>calls.push([t,o]),stop:noop}),createBuffer:(n,l,sr)=>({duration:l/sr,getChannelData:()=>new Float32Array(l)})};
 elements.get('autoAmbience').checked=true;elements.get('autoSfx').checked=true;elements.get('builtinMusic').value='off';
 run('voiceOn=false;audio.duration=0;ac=fakeAc;speakerOut=ac.createGain();out={};gainMusic=ac.createGain();gainFx=ac.createGain()');
 context.sample=JSON.stringify({title:'Long',scenes:Array.from({length:80},(_,i)=>({place:i%2?'city':'park',seconds:3,cast:['A'],speaker:'A',action:'walk',text:'Test'}))});
 run('editor.value=sample;generate(false,false)');
 await run('BUILTIN_AUDIO.prepare()');run('BUILTIN_AUDIO.prime(0);BUILTIN_AUDIO.cue(0,0)');
 const count=calls.length;assert(count>0&&count<100);assert(calls.every(([at])=>at<18.001));
 run('ac.currentTime=12;BUILTIN_AUDIO.tick(12)');assert(calls.length>count);assert(calls.every(([at])=>at<30.001));const more=calls.length;run('BUILTIN_AUDIO.tick(12)');assert.equal(calls.length,more);
 console.log('PASS 240s story schedules '+count+' initial audio nodes (18s window); extension has no duplicate nodes');
 // Encode exact 600 full-res engine frames and the supplied ten-second demo voice.
 run('stopBeds();ac=null;voiceOn=false;setSample("story",false);voiceLoading=false;voiceOn=true;audio.duration=10;build(false);setExportQuality(true)');
 const voice=path.join(root,'assets/audio/demo-voice.wav');
 assert.equal(run('SHORT_VOICE_PROFILE.envelope.length'),500);
 run('voiceEnvelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope)');
 await run('STABLE_PLATES.prepare(shots[0])');
 const mp4=path.join(out,'phase11-60fps-audit.mp4');
 const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','60','-i','pipe:0','-i',voice,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','ultrafast','-crf','20','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-t','10','-movflags','+faststart',mp4],{stdio:['pipe','ignore','inherit']});
 const begin=performance.now();for(let i=0;i<600;i++){context.frame=i;run('paintFrame(frame/60,voiceEnvelopeAt(frame/60))');assert.equal(f.width,1080);assert.equal(f.height,1920);
 const data=f.getContext('2d').getImageData(0,0,1080,1920).data;if(!ff.stdin.write(Buffer.from(data.buffer,data.byteOffset,data.byteLength)))await once(ff.stdin,'drain');if(i%60===0)console.log('encoded frame',i+1)}
 ff.stdin.end();const [code]=await once(ff,'close');assert.equal(code,0);
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',mp4]));const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
 assert.equal(v.width,1080);assert.equal(v.height,1920);assert.equal(v.avg_frame_rate,'60/1');assert.equal(Number(v.nb_frames),600);assert(a&&Math.abs(Number(a.duration)-10)<.1);
 fs.writeFileSync(path.join(out,'ffprobe.json'),JSON.stringify(probe,null,2));console.log('PASS real MP4 H.264 + AAC, 1080x1920, 60/1 FPS, 600 frames, '+Number(probe.format.duration).toFixed(3)+'s, encoded in '+((performance.now()-begin)/1000).toFixed(1)+'s; offscreen FFmpeg, not browser MediaRecorder');
})().catch(e=>{console.error(e);process.exitCode=1});
