module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
const result=await run(`(()=>{const a=SKY_V3;canvas.width=540;canvas.height=960;let dig=[];for(const light of ['dawn','day','afternoon','evening','night'])for(const w of Object.keys(SKY_WEATHER)){
 c.setTransform(1,0,0,1,0,0);a.paint(getSkyLook(light,w),3,{});dig.push(canvas.toDataURL().slice(-1200))}
function draw(q,t=3){a.paint(getSkyLook('day','clear'),t,q);return canvas.toDataURL()}
const old=draw({}),moved=draw({eye:[12,4,2]}),rot=draw({eye:[12,4,2],yaw:.65}),i=a.root.position.equals(a.camera.position)&&a.root.quaternion.w===1;
return [new Set(dig).size,old===moved,rot!==old,i,old!==draw({},25),old===draw({}),a.cacheSize()]})()`);console.log(result);
assert.deepEqual(result.slice(0,6),[30,true,true,true,true,true]);await run('paintFrame(.42,.6)');await shot('sky')

};
