function lock(val){
 recording=val;document.body.classList.toggle('recording',val);$('lock').inert=val;
 for(const el of document.querySelectorAll('figure button,#scrub'))el.disabled=val;
 if(val)$('export').textContent='Cancel export';else{setExportQuality(false);exportLabel()}
}
let cancel=false;
function finish(abort){cancel=abort;stop();if(rec&&rec.state!=='inactive'){rec.stop()}else lock(false)}
$('export').onclick=async()=>{
 if(recording){finish(true);return}
 if(voiceLoading)return;setExportQuality(true);if(!generate(false,false)){setExportQuality(false);return}
 if(!window.MediaRecorder||!canvas.captureStream){setExportQuality(false);msg('Use an up-to-date version of Chrome to export videos.');return}
 let stream;
 try{
 cancel=false;$('dl').hidden=true;await STABLE_PLATES.prepare(shots[0],shots[1]);paintFrame(0);if(hasMix()&&!muted)await sound();if(voiceOn){audio.currentTime=0;if(audio.readyState<3)await Promise.race([new Promise(done=>audio.addEventListener('canplay',done,{once:true})),new Promise(done=>setTimeout(done,1600))])}stream=canvas.captureStream(60);if(hasMix()&&!muted)stream.addTrack(out.stream.getAudioTracks()[0]);
 let mime=['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
 if(!mime)throw Error('This browser does not support a compatible video format.');
 rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6500000});
 const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onerror=()=>{finish(true);msg('Video encoding failed in this browser.')};
 rec.onstop=()=>{
 stream.getVideoTracks().forEach(tr=>tr.stop());lock(false);
 if(cancel||!chunks.length){msg('No video was saved.');return}
 let ext=mime.includes('mp4')?'mp4':'webm';
 if(lastURL)URL.revokeObjectURL(lastURL);lastURL=URL.createObjectURL(new Blob(chunks,{type:mime.split(';')[0]}));
 let a=$('dl');a.href=lastURL;a.download='LikhaStudio2.5DMaker.'+ext;a.textContent='Download '+ext.toUpperCase();a.hidden=false;msg('Export complete.');a.click()
 };
 lock(true);rec.start(1000);await start(0);if(recording)msg('Exporting '+(mime.includes('mp4')?'MP4':'WebM')+'. Keep this tab open.'+(muted?' Audio is muted.':''))
 }catch(e){stream?.getVideoTracks().forEach(tr=>tr.stop());lock(false);msg('Export failed. '+e.message)}
};
BUILTIN_AUDIO.connectUI();initEnvironmentSamples();setSample('story',false);STABLE_PLATES.prefetch(shots[0]);
// Avoid GPU work and world mesh creation on reload. First actual interaction renders normally.
const initialPoster=$('startupPoster');initialPoster.onerror=()=>{if(!initialPoster.hidden)paintFrame(t)};
document.fonts.load('1000 37px LikhaRound').then(()=>{if(!playing&&initialPoster.hidden)paintFrame(t)});

// Cancel the old render/audio loop as the page is being reloaded or discarded.
window.addEventListener?.('pagehide',event=>{stop();cache.clear();if(!event.persisted&&ac&&ac.state!=='closed')ac.close().catch(()=>{});});
