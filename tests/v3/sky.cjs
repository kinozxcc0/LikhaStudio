module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
// Sample tracking arc at 60 Hz. Translation follows the camera; orientation stays fixed.
await page.waitForFunction('voiceOn&&!voiceLoading');
await run('STABLE_PLATES.prepare(shots[0]).then(()=>true)');
assert(await run('SKY_V3.volumeReady()'));
const tests=await run(`(async()=>{
const stage=SKY_V3, r=shots[0],results=[];
for(const full of [false,true]){
 setExportQuality(full);await STABLE_PLATES.prepare(r);
 const a=[];
 for(let i=420;i<=540;i++){
 const sec=i/60;tl.seek(sec,false);
 const actors=r.layout.map(v=>motionPose(v,r,sec,sec/10)),q=smoothShotCamera(r,sec,cam,actors);
 const f=stage.pose(sec,q);
 const cloud=stage.banks.find(b=>b.i===0&&b.k===0);
 const pt=cloud.o.getWorldPosition(new THREE.Vector3()).applyMatrix4(stage.camera.matrixWorldInverse);
 a.push([q.yaw,270-pt.x*f.f/pt.z,stage.root.position.distanceTo(stage.camera.position),stage.root.quaternion.w])
 }
 results.push(a)
}
return results})()`);
assert.deepEqual(tests[0],tests[1]);
const xs=tests[0].map(q=>q[1]);console.log('7-9s projected cloud x',Math.min(...xs),Math.max(...xs));
assert(Math.max(...xs)-Math.min(...xs)>25);assert(tests[0].every(q=>q[2]===0&&q[3]===1));
await run('setExportQuality(false);true');
const result=await run(`(()=>{const a=SKY_V3;canvas.width=540;canvas.height=960;let dig=[];for(const light of ['dawn','day','afternoon','evening','night'])for(const w of Object.keys(SKY_WEATHER)){
 c.setTransform(1,0,0,1,0,0);a.paint(getSkyLook(light,w),3,{});dig.push(canvas.toDataURL().slice(-1200))}
function draw(q,t=3){a.paint(getSkyLook('day','clear'),t,q);return canvas.toDataURL()}
const old=draw({}),moved=draw({eye:[12,4,2]}),rot=draw({eye:[12,4,2],yaw:.65}),i=a.root.position.equals(a.camera.position)&&a.root.quaternion.w===1;
return [new Set(dig).size,old===moved,rot!==old,i,old!==draw({},25),old===draw({}),a.cacheSize()]})()`);console.log(result);
assert.deepEqual(result.slice(0,6),[30,true,true,true,true,true]);await run('paintFrame(.42,.6)');await shot('sky')

};
