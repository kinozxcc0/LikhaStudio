module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const report=await run(`(()=>{const list=[...CINEMA.ids,'push','pull','pan','pan_left','pan_right','tilt_up','tilt_down','slow_zoom','wide','Nico','Lia'];
editor.value=JSON.stringify({characters:{Nico:{preset:'ls_casual_male'},Lia:{preset:'ls_ponytail_female'}},scenes:list.map(camera=>({place:'park',camera,cast:['Nico','Lia'],speaker:'Nico',text:'Oo',seconds:2}))});
generate(false,false);if(shots.length!==list.length)throw Error($('feedback').textContent||'bad shot count');
let maxStep=0,limit=0,prev;for(const r of shots){for(let i=0;i<120;i++){
const sec=r.start+i/60;tl.seek(sec,false);const q=smoothShotCamera(r,sec,cam,r.layout);if(!Number.isFinite(q.zoom+q.pos+q.dip))throw Error(r.camera);
limit=Math.max(limit,Math.abs(q.pos)+270/q.zoom-435);
if(prev)maxStep=Math.max(maxStep,Math.abs(q.pos-prev.pos));prev=q;
if(i===56)paintFrame(sec,.35)
}}return [list.length,maxStep,limit,CINEMA.glide(0),CINEMA.glide(1),CINEMA.glide(.5)]})()`);
console.log(report);assert(report[1]<15&&report[2]<.01);assert.deepEqual(report.slice(3),[0,1,.5]);await shot('cam')

};
