// No new story schema or IDs. Samples are generated from the actual location catalog.
function environmentSample(placeList=ALL_PLACES){
 const school=new Set(['classroom','library','school_hall','school_gate','computer_lab','science_lab','gym']);
 const medical=new Set(['clinic','hospital','hospital_ward','hospital_corridor','pharmacy']);
 const workplace=new Set(['office','municipal_hall','workshop','hardware_store']);
 const titleFor=id=>id.split('_').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(' ');
 const characters={
  Nico:{preset:'ls_casual_male'},Lia:{preset:'ls_ponytail_female'},
  StudentNico:{preset:'ls_student_male'},StudentLia:{preset:'ls_student_female'},
  Nurse:{preset:'ls_nurse'},Visitor:{preset:'ls_basic_tee'},
  Staff:{preset:'ls_businessman'},Teacher:{preset:'ls_teacher'}
 };
 let scenes=placeList.map(place=>{
  const pair=school.has(place)?['StudentNico','StudentLia']:medical.has(place)?['Nurse','Visitor']:workplace.has(place)?['Staff','Teacher']:['Nico','Lia'];
  return {place,seconds:3,speaker:'Narrator',cast:pair,camera:'wide',emotion:'calm',action:'idle',light:place==='observatory'?'night':'day',weather:'clear',text:titleFor(place)}
 });
 return {title:placeList.length===1?'Location sample — '+titleFor(placeList[0]):'Likha Studio — All '+placeList.length+' locations',subtitleMode:'chunk',characters,scenes};
}
function initEnvironmentSamples(){
 const select=$('sampleSelect');samples.locations=environmentSample();select.value='locations';samples.lighting=environmentSample(['baryo','baryo','baryo','baryo','baryo','baryo','baryo','town_plaza','beach','lake','city','kitchen','forest','waterfall','hospital_ward','coast']);samples.lighting.title='Likha Studio — Lighting and materials';const settings=[['dawn','clear'],['day','clear'],['afternoon','clear'],['evening','clear'],['night','clear'],['day','rain'],['day','fog'],['day','clear'],['afternoon','clear'],['night','clear'],['afternoon','rain'],['evening','clear'],['dawn','fog'],['day','clear'],['night','clear'],['afternoon','wind']];samples.lighting.scenes.forEach((r,i)=>{[r.light,r.weather]=settings[i];r.text=r.place.replaceAll('_',' ')+' • '+r.light+' • '+r.weather;r.seconds=4;});
 for(const id of ALL_PLACES){const opt=document.createElement('option');opt.value='place:'+id;opt.textContent=id.split('_').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(' ');select.append(opt)}
 $('loadSample').onclick=()=>{
  const v=select.value;
  if(v==='story'||v==='locations'||v==='lighting'){setSample(v);return}
  const id=v.slice(6);if(!v.startsWith('place:')||!ALL_PLACES.includes(id))return;
  samples.single=environmentSample([id]);setSample('single')
 };
}
