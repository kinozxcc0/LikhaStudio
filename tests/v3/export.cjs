module.exports=async({fs,path,root,dest,page,run,shot,assert})=>{
await page.waitForFunction('!voiceLoading && voiceOn');
let mix=await run(`(async()=>{let buf=await renderAudio(total,{rev:exportRevision,encoders:[]}),peak=0;for(let x of buf.getChannelData(0))peak=Math.max(peak,Math.abs(x));return [buf.length,buf.sampleRate,peak,buf.numberOfChannels]})()`);
console.log('audio',mix);assert(mix[0]===480000&&mix[2]>.01&&mix[3]===2);
let res=await run('$("export").onclick().then(()=>$("msg").textContent)');console.log(res);
if(!res.includes('complete')){
 assert.match(res,/AAC/);
 res=await run('muted=true;$("export").onclick().then(()=>$("msg").textContent)');console.log(res)
}
assert.match(res,/600 frames/);
const encoded=await run(`(async()=>{const b=await (await fetch(lastURL)).blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(b)})})()`);
fs.writeFileSync(path.join(dest,'sample.mp4'),Buffer.from(encoded,'base64'))

};
