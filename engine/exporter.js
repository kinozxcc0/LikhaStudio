// Deterministic full-resolution export. The preview audio clock is never used.
function lock(val){
 recording=val;document.body.classList.toggle('recording',val);$('lock').inert=val;
 for(const el of document.querySelectorAll('figure button,#scrub'))el.disabled=val;
 if(val)$('export').textContent='Cancel export';else{setExportQuality(false);exportLabel()}
}
let exportRevision=0,exportJob=null;
function finish(abort){if(!abort)return;if(!exportJob)return;exportJob.cancelled=true;exportRevision++;for(const encoder of exportJob.encoders)try{encoder.close()}catch{};msg('Cancelling export…')}
const exportYield=()=>new Promise(resolve=>setTimeout(resolve,0));
function checkJob(job){if(job.cancelled||job.rev!==exportRevision)throw Error('Export cancelled');if(job.error)throw job.error}
function copyChunk(c,job){job.bytes=(job.bytes||0)+c.byteLength;if(job.bytes>750000000){job.error=Error('Export exceeds the local memory limit. Split the story into shorter parts.');return new Uint8Array(0)}const a=new Uint8Array(c.byteLength);c.copyTo(a);return a}
function description(meta){const d=meta?.decoderConfig?.description;return d?new Uint8Array(d instanceof ArrayBuffer?d.slice(0):d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)):null}
async function waitQueue(encoder,job){let start=performance.now();while(encoder.encodeQueueSize>5){checkJob(job);if(performance.now()-start>30000)throw Error('Encoder stalled. No incomplete video was saved.');await new Promise(r=>setTimeout(r,8))}}
async function renderAudio(duration,job){
 if(muted||!hasMix())return null;
 const sr=48000,length=Math.round(duration*sr),ctx=new OfflineAudioContext(2,length,sr);
 const connect=(buf,at,level,loop=false)=>{if(at>=duration||!buf||level<=0)return;const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf;n.loop=loop;g.gain.value=level;n.connect(g);g.connect(ctx.destination);n.start(at)};
 if(voiceOn){const res=await fetch(audio.currentSrc||audio.src);if(!res.ok)throw Error('Voice-over could not be decoded for export.');const b=await ctx.decodeAudioData(await res.arrayBuffer());connect(b,0,1);if(!voiceEnvelope?.length){const levels=[];const channel=b.getChannelData(0),step=Math.max(1,Math.round(b.sampleRate*.02));for(let i=0;i<channel.length;i+=step){let sum=0,n=0;for(let j=i;j<Math.min(i+step,channel.length);j+=4){sum+=channel[j]*channel[j];n++}levels.push(Math.min(1,Math.sqrt(sum/Math.max(1,n))*7))}job.envelope=Float32Array.from(levels)}}
 if(bg)connect(bg,0,+$('musicVol').value/100,true);
 for(const f of fx)connect(f.buffer,f.at,+$('fxVol').value/100);
 await BUILTIN_AUDIO.offline(ctx,ctx.destination,duration);checkJob(job);
 return await ctx.startRendering()
}
async function encodeAudio(buffer,job){
 if(!buffer)return null;
 const sr=48000,ch=2,config={codec:'mp4a.40.2',sampleRate:sr,numberOfChannels:ch,bitrate:128000};
 if(typeof AudioEncoder==='undefined'||typeof AudioData==='undefined'||!(await AudioEncoder.isConfigSupported(config)).supported)throw Error('AAC encoding is unavailable on this browser/device. Use Chrome or Edge with AAC support. No broken MP4 was saved.');
 const chunks=[];let cfg=null;const enc=new AudioEncoder({output:(c,m)=>{cfg=description(m)||cfg;chunks.push({timestamp:c.timestamp,data:copyChunk(c,job)})},error:e=>{job.error=e}});job.encoders.push(enc);enc.configure(config);
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1),block=1024;
 for(let at=0;at<buffer.length;at+=block){checkJob(job);await waitQueue(enc,job);const n=Math.min(block,buffer.length-at),data=new Float32Array(block*2);data.set(left.subarray(at,at+n));data.set(right.subarray(at,at+n),block);
  const a=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:block,numberOfChannels:ch,timestamp:Math.round(at*1e6/sr),data});try{enc.encode(a)}finally{a.close()};if(at%(block*32)===0)await exportYield()}
 await enc.flush();checkJob(job);enc.close();
 chunks.sort((a,b)=>a.timestamp-b.timestamp);
 // Negative timestamp packets contain encoder priming rather than story audio.
 const usable=chunks.filter(c=>c.timestamp>=-10),count=Math.ceil(buffer.length/block);
 if(!cfg||usable.length<count||usable.slice(0,count).some((c,i)=>Math.abs(c.timestamp-Math.round(i*block*1e6/sr))>500))throw Error('Audio encoder returned an incomplete or discontinuous track. No incomplete video was saved.');
 const samples=usable.slice(0,count).map((c,i)=>({data:c.data,duration:Math.min(block,buffer.length-i*block)}));
 return {config:cfg,samples,scale:sr,channels:ch}
}
async function encodeVideo(count,job){
 const w=1080,h=1920;
 let config=null;
 for(const codec of ['avc1.42E02A','avc1.42002A','avc1.4D002A']){const c={codec,width:w,height:h,framerate:60,bitrate:8000000,latencyMode:'quality',avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported){config=c;break}}catch{}}
 if(!config)throw Error('H.264 1080×1920 at 60 FPS is not supported by this device/browser.');
 let cfg=null,frames=[];const enc=new VideoEncoder({output:(c,m)=>{cfg=description(m)||cfg;frames.push({timestamp:c.timestamp,key:c.type==='key',data:copyChunk(c,job)})},error:e=>{job.error=e}});job.encoders.push(enc);enc.configure(config);
 let previous=-1;
 for(let i=0;i<count;i++){
  checkJob(job);await waitQueue(enc,job);const time=i/60,shot=shotIndexAt(time);
  if(shot!==previous){await STABLE_PLATES.prepare(shots[shot],shots[shot+1]);checkJob(job);previous=shot}
  let voice=voiceEnvelopeAt(time);if(job.envelope){voice=job.envelope[Math.min(job.envelope.length-1,Math.floor(time/.02))]||0}
  // When no recorded voice is attached, preserve the original synthetic talk pose.
  paintFrame(time,voiceOn?voice:undefined);
  if(canvas.width!==w||canvas.height!==h)throw Error('Unexpected export canvas resolution.');
  const timestamp=Math.round(i*1e6/60),duration=Math.round((i+1)*1e6/60)-timestamp;
  const frame=new VideoFrame(canvas,{timestamp,duration});try{enc.encode(frame,{keyFrame:i%120===0})}finally{frame.close()}
  if(i%4===0){msg('Rendering video '+Math.floor((i+1)/count*100)+'% · '+(i+1)+' / '+count+' frames');await exportYield()}
 }
 await enc.flush();checkJob(job);enc.close();
 // Quality mode and Baseline output should be presentation ordered. Reject reordered output instead of muxing with incorrect DTS.
 if(!cfg||frames.length!==count||frames.some((f,i)=>Math.abs(f.timestamp-Math.round(i*1e6/60))>2))throw Error('Video encoder dropped or reordered frames. No incomplete video was saved.');
 return {width:w,height:h,scale:60,config:cfg,samples:frames.map(f=>({data:f.data,key:f.key,duration:1}))}
}
$('export').onclick=async()=>{
 if(recording){finish(true);return}if(voiceLoading)return;
 if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined'||typeof OfflineAudioContext==='undefined'){msg('This export requires a recent Chrome or Edge with WebCodecs.');return}
 stop();setExportQuality(true);if(!generate(false,false)){setExportQuality(false);return}
 const job={rev:++exportRevision,encoders:[],cancelled:false,error:null};exportJob=job;$('dl').hidden=true;lock(true);
 try{
  const count=Math.ceil(total*60-1e-8),duration=count/60;if(count<=0||count>72000)throw Error('Export a story between 1 frame and 20 minutes.');
  msg('Preparing exact audio mix…');await document.fonts?.ready;
  const sound=await renderAudio(duration,job);checkJob(job);const audioTrack=await encodeAudio(sound,job);checkJob(job);
  const videoTrack=await encodeVideo(count,job);checkJob(job);
  msg('Finalizing verified frame count…');const file=LIKHA_MP4.mux(videoTrack,audioTrack);checkJob(job);
  if(lastURL)URL.revokeObjectURL(lastURL);lastURL=URL.createObjectURL(file);
  const a=$('dl');a.href=lastURL;a.download='LikhaStudioAnimator.mp4';a.textContent='Download MP4';a.hidden=false;a.click();
  msg('Export complete · 1080×1920 · 60 FPS · '+count+' frames.');
 }catch(e){msg(job.cancelled?'Export cancelled. No video saved.':'Export failed: '+e.message)}
 finally{for(const encoder of job.encoders)try{if(encoder.state!=='closed')encoder.close()}catch{};if(exportJob===job){exportJob=null;lock(false);try{paintFrame(0)}catch{}}}
};
BUILTIN_AUDIO.connectUI();initEnvironmentSamples();setSample('story',false);STABLE_PLATES.prefetch(shots[0]);
// Avoid GPU work and world mesh creation on reload. First actual interaction renders normally.
const initialPoster=$('startupPoster');initialPoster.onerror=()=>{if(!initialPoster.hidden)paintFrame(t)};
document.fonts.load('1000 37px LikhaRound').then(()=>{if(!playing&&initialPoster.hidden)paintFrame(t)});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden){if(!recording&&playing)stop()}});
// Stop stale render, audio and decode work on reload.
window.addEventListener?.('pagehide',event=>{if(recording)finish(true);else stop();cache.clear();warmToken++;if(!event.persisted&&ac&&ac.state!=='closed')ac.close().catch(()=>{});});
