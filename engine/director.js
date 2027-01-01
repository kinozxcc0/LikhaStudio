// Story JSON is unchanged. The director sees only parsed, validated cues.
// Never infer a text message body or fabricate camera cuts on a timer.
const DIRECTOR=(()=>{
 function choose(r,i,scenes){
  const a=r.people.find(v=>v.name===r.speaker)||r.people.find(v=>v.movement||MOVE_ACTIONS.has(v.action))||r.people[0];
  const input=scenes[i],prev=scenes[i-1];
  const entry=!prev||prev.place!==input.place;
  if(!a)return entry?'wide':'slow_zoom';
  r.focusName=a.name;
  if(a.action==='text_phone'&&typeof r.phoneMessage?.text==='string'&&r.phoneMessage.text.trim()&&r.phoneMessage.text.length<=240&&typeof r.phoneMessage.sender==='string'&&r.phoneMessage.sender.length<=40)return 'phone_screen';
  if(a.action==='give'||a.action==='receive'||r.people.some(p=>p.action==='give'))return 'wide';
  if(a.movement||MOVE_ACTIONS.has(a.action)){
   r.cameraFollow=true;
   const from=a.movement?.from,to=a.movement?.to;
   if(from&&to&&!a.movement.via?.length){
    const x=to[0]-from[0],y=to[1]-from[1];
    if(Math.abs(y)>Math.abs(x)*2)return y<0?'rear_tracking':'front_tracking';
    if(Math.abs(x)>Math.abs(y)*2)return 'side_tracking'
   }
   return 'tracking'
  }
  if(a.emotion==='shocked'||a.emotion==='scared')return 'reaction';
  if(a.action==='cry'||a.emotion==='cry')return 'close_up';
  if(['sad','worried','nervous','in_love'].includes(a.emotion))return 'cinematic_push';
  if(entry||r.people.length>2)return 'wide';
  if(r.speaker==='Narrator')return i===scenes.length-1?'cinematic_push':'slow_zoom';
  if(r.seconds<1.3)return r.people.length===2?'full_body':'medium';
  if(r.people.length===2){
   if(prev?.speaker===r.speaker)return 'medium_close';
   return r.seconds>=2.5?'over_shoulder':'full_body'
  }
  return r.action==='laugh'?'medium_close':'medium'
 }
 return {choose}
})();
