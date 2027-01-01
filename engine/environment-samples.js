// No new story schema or IDs. Samples are generated from the actual location catalog.
function environmentSample(placeList=ALL_PLACES){
 const school=new Set(['classroom','library','school_hall','school_gate','computer_lab','science_lab','gym']);
 const medical=new Set(['clinic','hospital','hospital_ward','hospital_corridor','pharmacy']);
 const workplace=new Set(['office','municipal_hall','workshop','hardware_store']);
 const titleFor=id=>id.split('_').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(' ');
 const characters={
  Nico:{preset:'ls_casual_male',hairStyle:'two_block'},Lia:{preset:'ls_ponytail_female'},
  StudentNico:{preset:'ls_student_male'},StudentLia:{preset:'ls_student_female'},
  Nurse:{preset:'ls_nurse'},Visitor:{preset:'ls_basic_tee'},
  Staff:{preset:'ls_businessman'},Teacher:{preset:'ls_teacher'}
 };
 let scenes=placeList.map(place=>{
  const pair=school.has(place)?['StudentNico','StudentLia']:medical.has(place)?['Nurse','Visitor']:workplace.has(place)?['Staff','Teacher']:['Nico','Lia'];
  return {place,seconds:3,speaker:'Narrator',cast:place==='underwater'?'none':pair,camera:'wide',emotion:'calm',action:'idle',light:place==='observatory'?'night':'day',weather:'clear',text:titleFor(place)}
 });
 return {title:placeList.length===1?'Location sample — '+titleFor(placeList[0]):'Likha Studio — All '+placeList.length+' locations',subtitleMode:'chunk',characters,scenes};
}
// Only this small demo is loaded at startup. The location registry is unchanged.
const SHORT_VOICE_DEMO={
 title:'Likha Studio — Hi, Nico!',subtitleMode:'chunk',
 characters:{Nico:{preset:'ls_casual_male',hairStyle:'two_block'}},
 scenes:['classroom','sari_sari','palengke','park'].map((place,i)=>({
  place,seconds:2.5,timing:'manual',camera:'wide',light:i===3?'afternoon':'day',
  speaker:i?'Narrator':'Nico',text:i?'':'Hi!',
  cast:[{name:'Nico',action:'wave',emotion:'happy',facing:'front'}]
 }))
};
function initEnvironmentSamples(){
 samples.story=SHORT_VOICE_DEMO;
 $('loadSample').onclick=()=>setSample('story',false);
}
