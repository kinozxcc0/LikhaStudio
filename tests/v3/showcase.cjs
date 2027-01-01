module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const story=JSON.parse(fs.readFileSync(path.join(root,'LikhaStudio_V3_Camera_Showcase.json'),'utf8'));
const count=await run('editor.value='+JSON.stringify(JSON.stringify(story))+';if(!generate(false,false))throw Error($("feedback").textContent);shots.length');
assert.equal(count,story.scenes.length);
const result=await run(`(async()=>{
 const seen=new Set();for(const r of shots){await STABLE_PLATES.prepare(r);paintFrame(r.start+r.seconds*.63,.4);seen.add(r.camera)}
 return [shots.length,CINEMA.ids.filter(k=>!seen.has(k)),LIVE_STAGE.stats()]
})()`);console.log(result);assert.equal(result[1].length,0)

};
