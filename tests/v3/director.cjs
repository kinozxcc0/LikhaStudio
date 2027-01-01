module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const scenes=[
 {},{speaker:'Nico',seconds:3},{speaker:'Lia',seconds:1.5},{speaker:'Lia',emotion:'sad'},{speaker:'Nico',emotion:'shocked'},
 {speaker:'Nico',action:'cry'},{speaker:'Nico',camera:'pan_right',emotion:'cry'},
 {action:'text_phone',speaker:'Lia',phoneMessage:{sender:'Nico',text:'Andito na ako.'}},
 {speaker:'Lia',action:'text_phone'},{action:'give',speaker:'Nico',hold:'book'},
 ...[[350,700],[250,610],[250,790]].map(to=>({cast:[{name:'Nico',action:'walk',movement:{from:[250,700],to}}]})),{speaker:'Narrator'}];
const story={characters:{Nico:{preset:'ls_casual_male'},Lia:{preset:'ls_ponytail_female'}},scenes:scenes.map(v=>({place:'park',camera:'auto',cast:['Nico','Lia'],seconds:2,text:'Hintayin mo ako.',...v}))};
const ids=await run('editor.value='+JSON.stringify(JSON.stringify(story))+';if(!generate(false,false))throw Error($("feedback").textContent);shots.map(r=>r.camera)');
console.log(ids);
assert.deepEqual(ids,['wide','over_shoulder','full_body','cinematic_push','reaction','close_up','pan_right','phone_screen','medium_close','wide','side_tracking','rear_tracking','front_tracking','cinematic_push']);
await run(`(async()=>{for(const r of shots){await STABLE_PLATES.prepare(r);paintFrame(r.start+.7,.65)}})()`);
console.log('PASS 14 director selections, rendering and manual override')

};
