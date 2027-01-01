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
const SHORT_VOICE_DEMO={title:'Likha Studio — 10-second walking voice demo',subtitleMode:'none',characters:{Nico:{preset:'ls_casual_male',hairStyle:'two_block'}},scenes:[
 {place:'park',seconds:10,timing:'manual',speaker:'Nico',cast:[{name:'Nico',action:'walk_talk',emotion:'happy',facing:'auto',movement:{from:[210,665],via:[[210,735],[265,790],[345,790],[400,735],[400,665],[345,610],[265,610]],to:[210,665],duration:10,avoidObstacles:false}}],camera:'push',cameraFollow:true,emotion:'happy',light:'day',weather:'clear',text:''}
]};
const SHORT_VOICE_URL='./assets/audio/demo-voice.wav';
// Pre-calculated 20ms voice-energy profile of 10-second original source excerpt.
const SHORT_VOICE_PROFILE={"gaps":[2.78,5.92,7.5,8.04,9.4],"ranges":[[2.56,3.0],[5.66,6.18],[7.3,7.7],[7.98,8.1],[9.16,9.64]],"envelope":[0,0,0,0.5373,0.6731,1,1,1,1,1,1,1,1,1,1,0.9988,0.8567,0.4889,0.4305,0.5739,0.6919,0.9677,1,1,1,0.8201,0.814,0.7086,1,1,1,0.7086,0.7465,0.879,1,1,0.9163,0.9453,0.9622,1,1,0.9718,0.9628,1,1,1,1,0.6881,0.7555,0.7268,0.7017,0.7224,1,1,1,0.5834,0.4807,0.3404,0.2525,0.3112,0.5205,0.9987,1,1,1,1,0.7162,0.7751,1,1,0.8583,0.4173,0.3057,0.2878,0.2137,0.2043,1,0.5251,0.28,0.1166,0.131,0.0498,0.5898,1,0.7312,0.6079,0.5955,0.2297,0.0057,0,0.6016,1,1,0.6868,0.4635,0.3891,0.4914,0.7401,0.8491,1,1,0.9361,1,0.8733,1,0.9354,0.8226,0.734,0.688,0.6449,0.4981,0.6204,0.596,0.6936,0.6507,0.6776,0.7874,0.6571,0.7604,0.6164,0.6227,0.573,0.4048,0.252,0.2503,0.1953,0.0937,0.0213,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.1454,0.2806,0.6134,1,1,1,0.9633,1,0.9257,0.6723,0.9144,1,0.9589,0.9577,0.9452,0.954,1,0.735,0.8478,0.8898,0.9646,0.951,0.7046,0.4571,0.2296,0.1891,0.3924,0.7649,0.4846,0.397,0.3934,0.2521,0.658,1,0.9062,0.5817,0.6347,0.4971,0.1081,0,0,0.0541,0.8654,1,0.9445,0.7639,0.8496,1,1,0.7353,0.7334,0.8098,0.7766,0.3817,0.3012,0.179,0.3166,1,1,1,1,1,1,0.9105,0.7327,0.7385,0.8015,0.8827,1,0.7624,0.5583,0.4475,0.1777,0.196,0.1826,0.4676,0.7458,0.2186,0.0121,0,0,0.4447,1,1,0.7322,0.7498,0.5474,0.921,1,1,0.8809,0.4302,0.3282,0.2318,0.3014,0.9034,1,0.3971,0.2711,0.2747,0.4197,0.4771,0.7201,0.742,0.6385,0.5929,0.5213,0.5962,0.6681,0.6712,1,0.9986,0.8274,0.7966,0.5069,0.0452,0,0,0.0635,0.5108,0.7511,0.4586,0.2864,0.2967,0.3297,0.7502,0.7295,0.5762,0.3976,0.3848,0.2693,0.2089,0.059,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0452,0.4603,0.9892,1,1,0.1696,0,0,0.198,1,0.8937,0.5228,0.4501,0.4221,0.4379,0.6871,1,1,1,0.773,0.6577,0.6583,1,1,1,0.9176,0.8755,0.2903,0.19,0.1758,0.1148,0.8588,0.9948,0.5063,0.5286,0.646,0.8996,1,1,1,1,1,0.6127,0.6665,0.9313,1,0.8517,0.5106,0.3572,0.2391,0.223,0.5392,1,0.7863,0.4055,0.0796,0,0,0,0,0.0118,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0012,0.0366,0.3235,0.6969,1,1,1,1,1,0.9555,1,1,1,0.2045,0.0526,0,0,0,0,0,0,1,1,1,1,1,0.9627,0.6554,0.5353,0.5301,0.6632,0.7218,0.629,0.5546,0.3824,0.3937,1,1,1,0.8101,0.8558,0.8909,1,0.9015,0.8705,0.8419,0.9004,0.8086,1,0.8696,0.8151,0.7292,0.6324,0.3698,0.3182,0.2839,0.6168,0.8961,0.5394,0.4708,0.6313,0.5705,0.0606,0,0,0,0.0002,0.2888,0.3901,0.5053,0.6422,0.5617,0.3897,0.1551,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0451,0.2925,0.3074,0.5756,1,1,1,1,1,1,0.8807,0.7194,0.8819,0.8385,0.8521,0.6237,0.1787,0.0017]};
function initEnvironmentSamples(){
 samples.story=SHORT_VOICE_DEMO;
 $('loadSample').onclick=()=>setSample('story',false);
}
