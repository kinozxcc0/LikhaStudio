const fmt=v=>{let n=Math.floor((v+.00001)*10);return Math.floor(n/600)+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+(n%10)};
function msg(m=''){$('msg').textContent=m}
function seek(v){if(recording)return;stop();paintFrame(v)}
let startRevision=0;
function stop(){startRevision++;cancelAnimationFrame(raf);playing=false;audio.pause();stopBeds();$('playText').textContent='Play';$('play').dataset.playing='false'}
async function sound(){
 if(!ac){
 ac=new AudioContext();src=ac.createMediaElementSource(audio);speakerOut=ac.createGain();speakerOut.gain.value=muted?0:1;
 analyser=ac.createAnalyser();analyser.fftSize=1024;bins=new Uint8Array(1024);out=ac.createMediaStreamDestination();
 src.connect(analyser);analyser.connect(speakerOut);speakerOut.connect(ac.destination);analyser.connect(out);
 gainMusic=ac.createGain();gainFx=ac.createGain();gainMusic.gain.value=$('musicVol').value/100;gainFx.gain.value=$('fxVol').value/100;
 for(const gain of [gainMusic,gainFx]){gain.connect(speakerOut);gain.connect(out)}}
 await ac.resume();await BUILTIN_AUDIO.prepare()
}
let slowFrames=0;
function step(){
 if(!playing)return;
 let now=(performance.now()-zero)/1000;
 if(voiceOn){now=audio.ended?total:audio.currentTime;zero=performance.now()-1000*now}
 const begin=performance.now();paintFrame(now);if(ac&&hasMix()&&!audio.seeking)BUILTIN_AUDIO.tick(now);
 if(!recording){const cost=performance.now()-begin;slowFrames=cost>25?slowFrames+1:Math.max(0,slowFrames-1);if(slowFrames>=10){previewCap=Math.min(previewCap,renderScale>.5?.5:.375);slowFrames=0}}
 if(t>=total){stop();if(recording)finish(false);return}
 raf=requestAnimationFrame(step)
}
async function start(v,opts={}){
 if(voiceLoading){msg('Wait for the voice-over to finish syncing.');return}
 stop();msg();const rev=startRevision;v=v>=total?0:v;const at=shotIndexAt(v);
 const soundReady=hasMix()?sound().then(()=>null,e=>e):Promise.resolve(null);
 await STABLE_PLATES.prepare(shots[at],shots[at+1]);if(rev!==startRevision)return;paintFrame(v);
 const soundError=await soundReady;if(rev!==startRevision)return;
 if(soundError){msg('Audio initialization failed. '+soundError.message);if(recording)finish(true);return false}
 if(ac&&hasMix())BUILTIN_AUDIO.prime(v);if(rev!==startRevision)return false;
 if(voiceOn&&audio.readyState<3){await Promise.race([new Promise(done=>audio.addEventListener('canplay',done,{once:true})),new Promise(done=>setTimeout(done,1400))]);if(rev!==startRevision)return false}
 opts.beforeStart?.();
 if(voiceOn&&v<audio.duration){
 try{audio.currentTime=v;await audio.play()}catch(e){if(rev===startRevision){msg('Audio playback failed. '+e.message);if(recording)finish(true)}return false}}
 if(rev!==startRevision){if(!playing)audio.pause();return false}
 zero=performance.now()-1000*v;playing=true;cueBeds(v);$('playText').textContent='Pause';$('play').dataset.playing='true';step();return true
}
function generate(play=false,paint=true){
 clearTimeout(pending);highlight();try{const next=take();dropSample(next);data=next;build(play?false:paint);msg();codeState();if(play)start(0);return true}catch(e){codeState(e.message);return false}
}
function dropSample(next){
 if(sampleOn&&(next.title!==samples.story.title||next.scenes.length!==samples.story.scenes.length||next.scenes.some((r,i)=>r.text!==samples.story.scenes[i].text)))setAudio(null,'No audio selected')
}
function setAudio(url,name,deferPaint=false){
 const version=++revision,file=typeof url!=='string'?url:null;
 sampleOn=typeof url==='string';voiceLoading=!!url;align=null;voiceEnvelope=null;
 stop();voiceOn=false;audio.onloadedmetadata=audio.onerror=null;
 audio.removeAttribute('src');$('audioName').textContent=name;$('duration').textContent='';msg();syncUI();
 if(voiceURL){URL.revokeObjectURL(voiceURL);voiceURL=null}
 if(!url){audio.load();return}
 if(file){voiceURL=URL.createObjectURL(file);url=voiceURL}
 audio.onerror=()=>{
 if(version!==revision)return;
 setAudio(null,'No audio selected');build(!deferPaint||$('startupPoster').hidden===true);msg('Unable to read this audio file. Try an MP3 or WAV file.')
 };
 audio.onloadedmetadata=async()=>{
 if(version!==revision)return;
 if(!Number.isFinite(audio.duration)||audio.duration<=0){audio.onerror();return}
 $('duration').textContent=fmt(audio.duration);
 let gaps=null;
 try{
 if(!file&&typeof SHORT_VOICE_URL!=='undefined'&&url===SHORT_VOICE_URL){gaps=SHORT_VOICE_PROFILE.gaps.slice();gaps.ranges=SHORT_VOICE_PROFILE.ranges;gaps.envelope=Float32Array.from(SHORT_VOICE_PROFILE.envelope)}
 else{const source=file||await (await fetch(url)).blob();gaps=await pauses(source,audio.duration)}
 }catch{}
 if(version!==revision)return;
 align=gaps;voiceEnvelope=gaps?.envelope||null;voiceLoading=false;voiceOn=true;syncUI();build(!deferPaint||$('startupPoster').hidden===true)
 };
 audio.src=url
}
function setSample(name,paint=true){
 $('code').value=JSON.stringify(samples[name],null,2);editor.scrollTop=0;editor.scrollLeft=0;setAudio(null,'No audio selected');
 if(name==='story'&&!paint)$('startupPoster').hidden=false;
 if(generate(false,paint)&&name==='story')STABLE_PLATES.prefetch(shots[0],shots[1]);
}
audio.addEventListener('waiting',()=>{if(playing&&voiceOn)stopBeds()});
audio.addEventListener('playing',()=>{if(playing&&voiceOn){stopBeds();cueBeds(audio.currentTime)}});
$('generate').onclick=()=>generate(true);$('play').onclick=()=>playing?stop():start(t);
$('replay').onclick=()=>start(0);$('scrub').oninput=e=>seek(+e.target.value);
$('mute').onclick=()=>{muted=!muted;if(speakerOut)speakerOut.gain.value=muted?0:1;$('mute').textContent=muted?'Unmute':'Mute'};
$('audioFile').onchange=e=>{let f=e.target.files[0];if(!f)return;setAudio(f,f.name);build();e.target.value=''};
$('clear').onclick=()=>{setAudio(null,'No audio selected');build()};
