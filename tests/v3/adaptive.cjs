module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const story={characters:{Nico:{preset:'ls_casual_male'}},scenes:['orbit_left','rear_tracking','side_tracking','overhead'].map(camera=>({place:'park',seconds:2,camera,cast:['Nico'],speaker:'Nico',text:'Hi'}))};
await run('editor.value='+JSON.stringify(JSON.stringify(story))+';generate(false,false);STABLE_PLATES.prepare(shots[0]).then(()=>true)');
const result=await run(`(()=>{const times=[];for(let i=0;i<160;i++){let a=performance.now();paintFrame(i/20,.5);times.push(performance.now()-a)}return {...LIVE_STAGE.stats(),p95:times.sort((a,b)=>a-b)[152],max:times.at(-1)}})()`);console.log(result);assert(result.mode==='plates'&&result.p95<40);
console.log(await run(`(async()=>[ (await VideoEncoder.isConfigSupported({codec:'avc1.42E02A',width:1080,height:1920,framerate:60,bitrate:8000000})).supported,(await AudioEncoder.isConfigSupported({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:128000})).supported])()`))

};
