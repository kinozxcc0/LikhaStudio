function lock(val){
 recording=val;document.body.classList.toggle('recording',val);$('lock').inert=val;
 for(const el of document.querySelectorAll('figure button,#scrub'))el.disabled=val;
 if(val)$('export').textContent='Cancel export';else{setExportQuality(false);exportLabel()}
}
let cancel=false,exportRevision=0;
function finish(abort){
 cancel=abort;stop();if(abort)exportRevision++;
 if(rec&&rec.state!=='inactive')rec.stop();else{rec=null;lock(false)}
}
$('export').onclick=async()=>{
 if(recording){finish(true);return}
 if(voiceLoading)return;setExportQuality(true);if(!generate(false,false)){setExportQuality(false);return}
 if(!window.MediaRecorder||!canvas.captureStream){setExportQuality(false);msg('Use an up-to-date version of Chrome to export videos.');return}
 let stream=null,encoder=null;const rev=++exportRevision;
 cancel=false;rec=null;$('dl').hidden=true;lock(true);msg('Preparing video and audio…');
 try{
  const mime=['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime)throw Error('This browser does not support a compatible video format.');
  const started=await start(0,{beforeStart:()=>{
   if(rev!==exportRevision)throw Error('Export cancelled');
   // start() has already decoded plates, primed audio and prepared the first frame.
   stream=canvas.captureStream(60);
   if(hasMix()&&!muted&&out?.stream.getAudioTracks().length)stream.addTrack(out.stream.getAudioTracks()[0]);
   encoder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6500000});rec=encoder;
   const chunks=[];
   encoder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   encoder.onerror=()=>{if(rec===encoder){finish(true);msg('Video encoding failed in this browser.')}};
   encoder.onstop=()=>{
    stream.getVideoTracks().forEach(tr=>tr.stop());
    if(rec!==encoder)return;rec=null;lock(false);
    if(cancel||!chunks.length||rev!==exportRevision){msg('No video was saved.');return}
    const ext=mime.includes('mp4')?'mp4':'webm';
    if(lastURL)URL.revokeObjectURL(lastURL);lastURL=URL.createObjectURL(new Blob(chunks,{type:mime.split(';')[0]}));
    const a=$('dl');a.href=lastURL;a.download='LikhaStudioAnimator.'+ext;a.textContent='Download '+ext.toUpperCase();a.hidden=false;msg('Export complete.');a.click()
   };
   encoder.start(1000);
  }});
  if(rev!==exportRevision)return;
  if(!started){if(recording)finish(true);return}
  if(recording)msg('Exporting '+(mime.includes('mp4')?'MP4':'WebM')+'. Keep this tab open.'+(muted?' Audio is muted.':''));
 }catch(e){stream?.getVideoTracks().forEach(tr=>tr.stop());if(rev===exportRevision){if(encoder&&encoder.state!=='inactive'){cancel=true;encoder.stop()}else{rec=null;lock(false)}msg('Export failed. '+e.message)}}
};
BUILTIN_AUDIO.connectUI();initEnvironmentSamples();setSample('story',false);STABLE_PLATES.prefetch(shots[0]);
// Avoid GPU work and world mesh creation on reload. First actual interaction renders normally.
const initialPoster=$('startupPoster');initialPoster.onerror=()=>{if(!initialPoster.hidden)paintFrame(t)};
document.fonts.load('1000 37px LikhaRound').then(()=>{if(!playing&&initialPoster.hidden)paintFrame(t)});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden){if(recording){finish(true);msg('Export stopped because the tab was hidden. Keep it visible during export.')}else if(playing)stop()}});
// Stop stale render, audio and decode work on reload.
window.addEventListener?.('pagehide',event=>{if(recording)finish(true);else stop();cache.clear();warmToken++;if(!event.persisted&&ac&&ac.state!=='closed')ac.close().catch(()=>{});});
