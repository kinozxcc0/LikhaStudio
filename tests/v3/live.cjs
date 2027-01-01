module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const ids=['orbit_right','overhead','dolly_zoom','crane_up','front_tracking','rear_tracking','three_quarter','side_profile'];
const demo={characters:{Nico:{preset:'ls_casual_male',hairStyle:'two_block'}},scenes:ids.map(camera=>({place:'park',camera,cast:['Nico'],speaker:'Nico',seconds:3,emotion:'happy',text:'Test',hardCut:true}))};
await run('editor.value='+JSON.stringify(JSON.stringify(demo))+';generate(false,false)');
await run('STABLE_PLATES.prepare(shots[0]).then(()=>true)');
for(const [i,id] of ids.entries()){
const stats=await run('paintFrame('+(i*3+2.3)+',.35);LIVE_STAGE.stats()');console.log(id,stats.mode,stats.reason,stats.lastCost);assert.equal(stats.mode,'live');await shot(id)
}

};
// Follow the eight preview checks with a full-size live angle seek.
const previewSuite=module.exports;
module.exports=async args=>{
 await previewSuite(args);
 const {run,assert}=args;
 const report=await run(`(async()=>{
  function project(){
   const r=shots[0],q=smoothShotCamera(r,2.1,cam,r.layout);
   const result=LIVE_STAGE.view(r,q,2.1,r.layout);
   return [result.sky, result.projected.map(v=>[v.x,v.y,v.k,v.angle])]
  }
  paintFrame(2.1,.35);const before=project();
  setExportQuality(true);await STABLE_PLATES.prepare(shots[0]);
  paintFrame(2.1,.35);const after=project();
  return [LIVE_STAGE.stats().mode,canvas.width,canvas.height,JSON.stringify(before)===JSON.stringify(after),SKY_V3.camera.position.equals(SKY_V3.root.position)]
 })()`);
 console.log('Live full-size projection',report);assert.deepEqual(report,['live',1080,1920,true,true])
}
