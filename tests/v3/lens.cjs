module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const story={characters:{Nico:{preset:'ls_casual_male'},Lia:{preset:'ls_ponytail_female'}},scenes:['park','park','lake','library','park','park'].map((place,i)=>({place,camera:['rack_focus','close_up','orbit_right','three_quarter','orbit_left','dutch'][i],cast:i===0?['Nico','Lia']:['Nico'],speaker:'Nico',seconds:3,emotion:'happy',text:'Sandali lang.',hardCut:true}))};
await run('editor.value='+JSON.stringify(JSON.stringify(story))+';generate(false,false)');
for(const [i,r] of story.scenes.entries()){
 await run('STABLE_PLATES.prepare(shots['+i+']).then(()=>true)');
 const h=await run('paintFrame('+(i*3+.56)+',.25);LIVE_STAGE.stats()');console.log(r.place,r.camera,h.mode,h.assets);assert(h.assets<=2);
 if(i>=2&&i<=4)assert.equal(h.mode,'live');
 await shot('lens'+i);if(!i){await run('paintFrame(2.64,.25)');await shot('rack')}
}

};
