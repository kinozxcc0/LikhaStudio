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
  return {place,seconds:3,speaker:'Narrator',cast:place==='underwater'?'none':pair,camera:'wide',emotion:'calm',action:'idle',light:place==='observatory'?'night':'day',weather:'clear',text:titleFor(place)}
 });
 return {title:placeList.length===1?'Location sample — '+titleFor(placeList[0]):'Likha Studio — All '+placeList.length+' locations',subtitleMode:'chunk',characters,scenes};
}
// Only this small demo is loaded at startup. The location registry is unchanged.
const SHORT_VOICE_DEMO={title:'Likha Studio — 6-second voice demo',subtitleMode:'none',characters:{Nico:{preset:'ls_casual_male'}},scenes:[
 {place:'karinderya',seconds:6,timing:'manual',speaker:'Nico',cast:['Nico'],camera:'slow_zoom',emotion:'happy',action:'talk',light:'day',weather:'clear',text:''}
]};
const SHORT_VOICE_URL='./assets/audio/demo-voice.wav';
// Pre-calculated 20ms speech-energy profile of the included, unchanged 6-second WAV.
const SHORT_VOICE_PROFILE={"gaps":[2.78,5.83],"ranges":[[2.56,3.0],[5.66,6.0]],"envelope":[0,0,0,0.5296,0.6636,1,1,1,1,1,1,1,1,1,1,0.9851,0.8448,0.4818,0.4242,0.5657,0.6822,0.9544,1,1,1,0.8087,0.8026,0.6986,1,1,1,0.6987,0.736,0.8669,1,1,0.9036,0.9323,0.949,1,1,0.9585,0.9496,0.9969,1,1,1,0.6785,0.7449,0.7166,0.6919,0.7123,1,1,1,0.575,0.4737,0.3352,0.2485,0.3064,0.513,0.985,1,1,1,1,0.7061,0.7643,1,1,0.8464,0.4111,0.301,0.2833,0.2102,0.2009,1,0.5175,0.2757,0.1143,0.1285,0.0484,0.5814,1,0.721,0.5992,0.587,0.226,0.0049,0,0.593,1,1,0.6771,0.4567,0.3833,0.4842,0.7298,0.8373,1,1,0.9232,1,0.8612,1,0.9225,0.8112,0.7238,0.6783,0.6358,0.4909,0.6116,0.5875,0.6839,0.6415,0.668,0.7764,0.6479,0.7498,0.6077,0.6139,0.5648,0.3988,0.2479,0.2463,0.192,0.0918,0.0203,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.1427,0.2762,0.6047,1,1,1,0.95,1,0.913,0.6628,0.9018,1,0.9457,0.9445,0.9322,0.9408,1,0.7247,0.8361,0.8775,0.9514,0.9379,0.6947,0.4504,0.2259,0.1859,0.3866,0.7543,0.4775,0.3911,0.3875,0.2481,0.6487,1,0.8937,0.5734,0.6257,0.4898,0.1059,0,0,0.0527,0.8534,1,0.9315,0.7532,0.8378,1,1,0.725,0.7231,0.7985,0.7658,0.376,0.2966,0.1759,0.3117,1,1,1,1,1,1,0.898,0.7225,0.7281,0.7904,0.8705,1,0.7518,0.5503,0.4409,0.1746,0.1927,0.1795,0.4607,0.7354,0.215,0.0112,0,0,0.4381,1,1,0.7219,0.7394,0.5396,0.9083,1,1,0.8688,0.4238,0.3232,0.228,0.2967,0.8909,1,0.3912,0.2669,0.2704,0.4135,0.4702,0.7101,0.7316,0.6294,0.5844,0.5138,0.5878,0.6587,0.6618,1,0.9849,0.8159,0.7855,0.4995,0.0438,0,0,0.0619,0.5034,0.7406,0.4519,0.282,0.2921,0.3246,0.7397,0.7193,0.568,0.3917,0.3791,0.265,0.2055,0.0574,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]};
function initEnvironmentSamples(){
 samples.story=SHORT_VOICE_DEMO;
 $('loadSample').onclick=()=>setSample('story',false);
}
