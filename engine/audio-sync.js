let bg=null, fx=[], nodes=[], gainMusic,gainFx, pending, revision=0;
const hasMix=()=>Boolean(voiceOn||bg||fx.length||BUILTIN_AUDIO.has());
const canMP4=window.MediaRecorder&&MediaRecorder.isTypeSupported('video/mp4');
const exportName=canMP4?'Export MP4':'Export video';
const exportLabel=()=>{$('export').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M12 3V15M6 9L12 15L18 9M4 15V21H20V15"/></svg>'+exportName};
exportLabel();
function trackNode(n){nodes.push(n);n.onended=()=>{const i=nodes.indexOf(n);if(i>=0)nodes.splice(i,1);try{n.disconnect();n._builtinGain?.disconnect()}catch{}}}
function stopBeds(){const old=nodes;nodes=[];for(const n of old){n.onended=null;try{n.stop()}catch{}try{n.disconnect();n._builtinGain?.disconnect()}catch{}}BUILTIN_AUDIO.reset?.()}
function cueBeds(v){
 if(!ac)return;
 const when=ac.currentTime;
 function cue(buf,delay,offset,loop,gain){
 if(!loop&&offset>=buf.duration)return;
 let n=ac.createBufferSource();n.buffer=buf;n.loop=loop;n.connect(gain);
 n.start(when+delay,offset%buf.duration);trackNode(n)
 }
 if(bg)cue(bg,0,v,true,gainMusic);
 BUILTIN_AUDIO.cue(v,when);
 for(const f of fx){if(f.at<total)cue(f.buffer,max(0,f.at-v),max(0,v-f.at),false,gainFx)}
}
for(const k of ['music','fx'])$(k+'Vol').oninput=()=>{
 const val=+$(k+'Vol').value;$(k+'Val').value=val+'%';let g=k==='music'?gainMusic:gainFx;
 if(g)g.gain.setTargetAtTime(val/100,ac.currentTime,.012)
};
function fxUI(){
 $('fxList').replaceChildren();
 fx.forEach((f,i)=>{
 const item=document.createElement('div');item.className='fxitem';
 const txt=document.createElement('span');txt.className='fxname';txt.textContent=f.name;txt.title=f.name;
 const at=document.createElement('input');Object.assign(at,{type:'number',min:0,step:.01,value:f.at});at.setAttribute('aria-label','SFX '+(i+1)+' start in seconds');
 at.onchange=()=>{stop();f.at=max(0,+at.value||0);at.value=f.at;if(f.at>=total)msg('This sound effect starts after the video ends.');else msg()};
 const del=document.createElement('button');del.textContent='Remove';del.className='text';del.onclick=()=>{stop();fx.splice(i,1);fxUI()};
 item.append(txt,at,document.createTextNode('s'),del);$('fxList').append(item)
 })
}
async function importTrack(e,music){
 const files=Array.from(e.target.files);e.target.value='';if(!files.length)return;
 stop();let point=t>=total?0:Math.round(t*100)/100;
 $('export').disabled=true;msg('Loading audio…');
 try{
 await sound();
 for(const file of files){const buf=await ac.decodeAudioData(await file.arrayBuffer());
 if(music){bg=buf;$('musicName').textContent=file.name;$('musicRow').hidden=false}
 else{fx.push({at:point,buffer:buf,name:file.name});fxUI()}}
 BUILTIN_AUDIO.refresh();msg();
 }catch(err){msg('Unable to read this audio file. Try an MP3 or WAV file.')}
 finally{$('export').disabled=voiceLoading}
}
$('musicFile').onchange=e=>importTrack(e,true);
$('fxFiles').onchange=e=>importTrack(e,false);
$('removeMusic').onclick=()=>{stop();bg=null;$('musicRow').hidden=true;BUILTIN_AUDIO.refresh()};
let sampleOn=false,voiceLoading=false,align=null,voiceEnvelope=null;
function voiceEnvelopeAt(t){if(!voiceEnvelope?.length)return 0;const x=Math.max(0,t/.02),i=Math.min(voiceEnvelope.length-1,Math.floor(x));return mix(voiceEnvelope[i],voiceEnvelope[Math.min(i+1,voiceEnvelope.length-1)],x-i)}

function syncUI(){
 $('clear').hidden=!voiceOn&&!voiceLoading;
 $('sync').textContent=voiceLoading?'Syncing…':voiceOn?(data?.scenes?.every(v=>v.timing==='manual')?(data.scenes.every(v=>v.captionCues?.length)?'Timed phrase sync':'Manual scene sync'):'Estimated sync'):'Auto-sync';
 $('sync').classList.toggle('ready',voiceOn);
 $('sync').title=data?.scenes?.every(v=>v.timing==='manual')?(data.scenes.every(v=>v.captionCues?.length)?'Scene and phrase cues supplied by JSON; proportionally retimed to audio duration when needed':'Scene timing supplied by JSON; captions estimated from speech gaps'):align?'Matched to duration and nearby pauses':'Matched to voice-over duration';
 $('export').disabled=voiceLoading;
}
function timings(scenes){
 const weight=scenes.reduce((n,r)=>n+r.seconds,0),ratio=voiceOn?audio.duration/weight:1;
 let cursor=0;
 return scenes.map((r,i)=>{
 cursor+=r.seconds;
 if(!voiceOn)return cursor;
 if(scenes.every(v=>v.timing==='manual'))return i===scenes.length-1?audio.duration:cursor*ratio;
 if(i===scenes.length-1)return audio.duration;
 const target=cursor*ratio;if(!align)return target;
 const radius=min(.85,min(r.seconds,scenes[i+1].seconds)*ratio*.38);
 let best=target,score=radius;
 for(const gap of align){
 if(gap<target-radius)continue;if(gap>target+radius)break;
 if(abs(gap-target)<score){score=abs(gap-target);best=gap}
 }
 return best
 })
}
async function pauses(file,duration=audio.duration){
 if(file.size>90000000||duration>1500)return null;
 const buf=await new OfflineAudioContext(1,1,16000).decodeAudioData(await file.arrayBuffer());
 const signal=buf.getChannelData(0),width=320,levels=[];
 for(let i=0;i<signal.length;i+=width){
 let sum=0;for(let j=i;j<min(signal.length,i+width);j+=2)sum+=signal[j]**2;
 levels.push(Math.sqrt(sum/(width/2)))
 }
 const sorted=levels.slice().sort((a,b)=>a-b),pct=q=>sorted[Math.floor(q*sorted.length)];
 const threshold=max(.001,min(pct(.9)*.17,pct(.1)*2+pct(.9)*.055));
 let start=-1;const gaps=[],ranges=[];
 levels.forEach((v,i)=>{
 if(v<threshold){if(start<0)start=i}
 else{if(start>=0&&i-start>=6){gaps.push((start+i)*.01);ranges.push([start*.02,i*.02])}start=-1}
 });
 if(start>=0&&levels.length-start>=6){gaps.push((start+levels.length)*.01);ranges.push([start*.02,levels.length*.02])}
 gaps.ranges=ranges;
 const peak=Math.max(.002,pct(.90));gaps.envelope=Float32Array.from(levels,v=>s((v-threshold*.75)/(peak*.72)));return gaps
}
