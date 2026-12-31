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
(async()=>{const f=elements.get('film');
 // Encode exact 600 full-res engine frames and the supplied ten-second demo voice.
 run('voiceLoading=false;voiceOn=true;audio.duration=10;build(false);setExportQuality(true)');
 const voice=path.join(root,'assets/audio/demo-voice.wav');
 assert.equal(run('SHORT_VOICE_PROFILE.envelope.length'),500);
 run('voiceEnvelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope)');
 await run('STABLE_PLATES.prepare(shots[0])');
 const mp4=path.join(out,'phase11-60fps-audit.mp4');
 const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','60','-i','pipe:0','-i',voice,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','ultrafast','-crf','20','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-t','10','-movflags','+faststart',mp4],{stdio:['pipe','ignore','inherit']});
 const begin=performance.now();for(let i=0;i<600;i++){context.frame=i;run('paintFrame(frame/60,voiceEnvelopeAt(frame/60))');assert.equal(f.width,1080);assert.equal(f.height,1920);
 const data=f.data();if(!ff.stdin.write(data))await once(ff.stdin,'drain');if(i%8===0&&global.gc)global.gc();if(i%60===0)console.log('encoded frame',i+1)}
 ff.stdin.end();const [code]=await once(ff,'close');assert.equal(code,0);
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',mp4]));const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
 assert.equal(v.width,1080);assert.equal(v.height,1920);assert.equal(v.avg_frame_rate,'60/1');assert.equal(Number(v.nb_frames),600);assert(a&&Math.abs(Number(a.duration)-10)<.1);
 fs.writeFileSync(path.join(out,'ffprobe.json'),JSON.stringify(probe,null,2));console.log('PASS real MP4 H.264 + AAC, 1080x1920, 60/1 FPS, 600 frames, '+Number(probe.format.duration).toFixed(3)+'s, encoded in '+((performance.now()-begin)/1000).toFixed(1)+'s; offscreen FFmpeg, not browser MediaRecorder');
})().catch(e=>{console.error(e);process.exitCode=1});
