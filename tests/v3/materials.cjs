// One rendered frame per place in each quality tier, rotating time and weather.
module.exports=async({page,run,assert})=>{
 const result=await run(async()=>{
  setAudio(null,'No audio selected');
  const s=environmentSample();
  s.scenes.forEach((r,i)=>{
   r.light=['dawn','day','afternoon','evening','night'][i%5];
   r.weather=['clear','wind','rain','fog','snow','storm'][i%6]
  });
  editor.value=JSON.stringify(s);
  if(!generate(false,false))throw Error($('feedback').textContent);
  const counts=[];
  for(const full of [false,true]){
   exportQuality=full;renderScale=full?1:.5;cache.clear();
   const seen=new Set();
   for(const r of shots){
    await STABLE_PLATES.prepare(r);
    const entry=STABLE_PLATES.request(r);
    if(!entry?.ready||entry.img.width!==(full?1740:870))throw Error(r.place);
    paintFrame(r.start+1.1,.25);
    if(!cache.has(r.bgKey))throw Error('Missing cached set '+r.place);
    seen.add(r.place)
   }
   counts.push(seen.size)
  }
  return counts
 });
 assert.deepEqual(result,[61,61]);console.log('PASS preview / full resolution',result)
};
