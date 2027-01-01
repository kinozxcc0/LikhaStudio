module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
let loads=[];
for(let i=0;i<3;i++){
 const start=Date.now();
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction('!voiceLoading && voiceOn && shots?.length===1');
 loads.push(Date.now()-start)
}
console.log('reload to voice ready ms',loads);
const playback=await run(`(async()=>{
 if(!await start(0))throw Error($('msg').textContent);
 const begin=performance.now(),gaps=[];let prev=begin;
 while(playing&&performance.now()-begin<15000){await new Promise(requestAnimationFrame);let now=performance.now();gaps.push(now-prev);prev=now}
 gaps.sort((a,b)=>a-b);return {total,t,playing,renderScale,frames:gaps.length,elapsed:prev-begin,p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1)}
})()`); console.log(playback);assert(!playback.playing&&playback.t===10);
const audit=await run(`(async()=>{
 function sample(i){const sec=i/60,r=shots[0];tl.seek(sec,false);
 const poses=r.layout.map(a=>motionPose(a,r,sec,sec/10)),q=smoothShotCamera(r,sec,cam,poses);
 return [q.zoom,q.pos,q.dip,q.focal,q.cy,q.pitch,q.yaw,poses[0].x,poses[0].y,poses[0].angle]}
 const preview=Array.from({length:600},(_,i)=>sample(i));
 setExportQuality(true);await STABLE_PLATES.prepare(shots[0]);
 const output=Array.from({length:600},(_,i)=>sample(i));
 paintFrame(2.75,.44);let x=canvas.toDataURL();paintFrame(8.1,.44);paintFrame(2.75,.44);
 return [JSON.stringify(preview)===JSON.stringify(output),canvas.width,canvas.height,x===canvas.toDataURL(),preview.flat().every(Number.isFinite)]
})()`);
console.log('pose+camera, resolution, replay exact, finite',audit);
assert.deepEqual(audit,[true,1080,1920,true,true])
assert(playback.frames>180, 'low callback rate, investigate browser load');

};
