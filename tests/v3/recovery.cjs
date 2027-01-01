module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
await page.route('**/mesh/park.bin',route=>route.fulfill({status:404,body:''}));
const story={characters:{Nico:{preset:'ls_casual_male'},medium:{preset:'ls_ponytail_female'}},scenes:['orbit_right','medium'].map(camera=>({camera,place:'park',cast:['Nico','medium'],seconds:3,text:'Kumusta?',speaker:'Nico'}))};
await run('editor.value='+JSON.stringify(JSON.stringify(story))+';generate(false,false);STABLE_PLATES.prepare(shots[0]).then(()=>true)');
const report=await run('paintFrame(1,.6);[LIVE_STAGE.stats(),shots[1].actorLens,shots[1].cameraEnd.zoom,canvas.toDataURL().length]');
console.log(report);assert.equal(report[0].mode,'plates');assert.match(report[0].reason,/Missing mesh/);assert(report[1]&&report[2]>2&&report[3]>40000)

};
