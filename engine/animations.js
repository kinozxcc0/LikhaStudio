const placeIds=new Map([['eatery','karinderya'],['village','baryo'],['market','palengke']]);
const samples={
 story:{title:'Lutong Miguel',characters:{Miguel:{style:'male',top:'polo',faceShape:'oval',eyes:'almond'},Tina:{style:'female',top:'cardigan',hairStyle:'ponytail',faceShape:'heart'},Tindera:{style:'female',outfit:'dress',shirt:'#d98b33',hairStyle:'bun',top:'apron',faceShape:'wide',glasses:true}},scenes:[
 {seconds:1.76,speaker:'Miguel',action:'wave',camera:'wide',text:'Pag may sarili na tayong restaurant'},
 {seconds:1.46,speaker:'Miguel',action:'talk',camera:'Miguel',text:'Anong ipapangalan mo?'},
 {seconds:1.26,speaker:'Tina',emotion:'happy',camera:'Tina',text:'Lutong Miguel'},
 {seconds:2.38,speaker:'Tina',action:'point',camera:'push',text:'Para alam nila kung sinong sisisihin'},
 {seconds:1.47,speaker:'Narrator',action:'laugh',camera:'Tina',text:'Sa lakas ng tawa niya'},
 {seconds:1.87,speaker:'Narrator',cast:[{name:'Miguel',action:'laugh'},{name:'Tina',action:'laugh'},{name:'Tindera',emotion:'shocked'}],camera:'wide',text:'Napatingin sa amin ang tindera'}]}
};
function shadeColor(hex,n){
 const rgb=hex.slice(1).match(/../g).map(x=>Math.round(mix(parseInt(x,16),n<0?0:255,abs(n))));
 return 'rgb('+rgb.join(',')+')'
}
const palette=['#467ac1','#a95290','#c37529','#285e99','#7662b3','#c04935','#428659','#a4365c','#32617c','#a5653a','#197f93','#925c82'];
const options={action:['walk_talk','talk','idle','wave','point','walk','laugh','sit','eat','hold','cook','give','run','jump','dance','read','write','drink','phone','text_phone','sit_laugh','clap','think','sleep','sweep','type','cry','wipe','cover','plead','cross','shrug','count','knock','comfort','receive','nod','shake'],emotion:['happy','shy','sad','shocked','angry','calm','cry','worried','relieved','sleepy']};
options.emotion.push(...EXTRA_EMOTIONS);
const cameras=['auto','wide','push','pan','object','phone_screen','feet','pull','pan_left','pan_right','tilt_up','tilt_down','slow_zoom'];
const originalCameraIDs=cameras.slice();cameras.push(...CINEMA.ids);
function nameOK(name){return typeof name==='string'&&name.length>0&&name.length<=40&&name===name.trim()&&![...originalCameraIDs,'Narrator','none','both'].includes(name)}
function wordWeight(txt){return max(1,txt.trim().split(/\s+/).reduce((n,w)=>n+1.4+w.length*.35,0))}
const take=(src=$('code').value)=>{
 let raw;try{raw=JSON.parse(src)}catch(e){throw Error('Invalid JSON. '+e.message.slice(0,190))}
 if(raw && !Array.isArray(raw) && !raw.scenes && (raw.place||raw.cast))raw={title:raw.title||'Untitled scene',characters:raw.characters||{},scenes:[raw]};
 if(Array.isArray(raw))raw={title:'Lutong Miguel',scenes:raw.map(v=>Array.isArray(v)?{speaker:v[0],seconds:v[1],text:v[2],camera:v[3]}:v)};
 if(!raw||!Array.isArray(raw.scenes)||!raw.scenes.length||raw.scenes.length>800)throw Error('Add 1 to 800 shots to the scenes array.');
 const roster=new Map(),obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
 function profile(name,config={}){
 const fail=m=>{throw Error('Character '+name.slice(0,40)+' — '+m)};
 if(!nameOK(name)||!obj(config))fail('Use a unique name of 1–40 characters and an object for its design.');
 if(config.preset){if(!CHARACTER_PRESETS[config.preset])fail('Unknown character preset: '+config.preset);config={...CHARACTER_PRESETS[config.preset],...config}}
 for(const key of ['skin','hair','shirt','bottom'])if(key in config&&(typeof config[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(config[key])))fail('Use a color like #278174 for '+key+'.');
 if('style' in config&&!['male','female'].includes(config.style))fail('Choose male or female.');
 if(CLOTHING_PRESETS[config.outfit])config={...config,...CLOTHING_PRESETS[config.outfit]};
 if('outfit' in config&&!['shorts','skirt','dress'].includes(config.outfit))fail('Choose shorts, skirt or dress.');
 if('glasses' in config&&typeof config.glasses!=='boolean')fail('Set glasses to true or false.');
 let id=0;for(const letter of name)id=(31*id+letter.codePointAt(0))>>>0;
 const girl=config.style?config.style==='female':name==='Tina';
 for(const [field,values] of [['faceShape',faces],['top',tops],['hairStyle',haircuts],['eyes',EYE_IDS]])if(config[field]&&!values.includes(config[field]))fail('Choose '+field+' from '+values.join(', ')+'.');
 const look={girl,top:config.top||'classic',eyes:config.eyes||'round',hairStyle:config.hairStyle||APPROVED_DESIGNS[config.approvedDesign]?.hairStyle|| (girl?'ponytail':'messy'),mustache:config.mustache===true,faceShape:config.faceShape||'round',phase:name==='Miguel'?0:name==='Tina'?2.1:id%97*.05,
 cloth:config.shirt||(name==='Tina'?'#d24a45':name==='Miguel'?'#187975':palette[id%palette.length]),
 hair:config.hair||(girl?'#602b2a':'#1f2031'),skin:config.skin||(girl?'#ffcf9c':'#f2ae75'),
 hem:config.bottom||(girl?'#354265':'#263652'),outfit:config.outfit||(girl?'skirt':'shorts'),glasses:config.glasses===true,pattern:config.pattern||'plain',accessory:config.accessory||'none'};
 Object.assign(look,sceneLook(config));roster.set(name,look);return look
 }
 if('characters' in raw&&!obj(raw.characters))throw Error('Use a characters object keyed by name.');
 for(const [name,config] of Object.entries(raw.characters||{}))profile(name,config);
 const clean=raw.scenes.map((u,i)=>{
 const err=m=>{throw Error('Shot '+(i+1)+' — '+m)};
 if(!obj(u))err('Use a scene object.');
 if(u.text==null)u={...u,text:''};if(typeof u.text!=='string'||u.text.length>350)err('Use text up to 350 characters.');
 const speaker=u.speaker??(u.cast==='none'||Array.isArray(u.cast)?'Narrator':u.cast&&u.cast!=='both'?u.cast:'Miguel');
 const r={place:'karinderya',emotion:'happy',action:speaker==='Narrator'?'idle':'talk',cast:['Miguel','Tina','Narrator'].includes(speaker)?'both':[speaker],camera:'auto',seconds:min(60,max(1.2,wordWeight(u.text)*.125)),...u,speaker};
 r.place=placeIds.get(r.place)||r.place;
 if(r.place==='hospital')r.place='hospital';
 r.subtitleMode=r.subtitleMode||raw.subtitleMode||'chunk';if(!['chunk','bubble','none'].includes(r.subtitleMode))err('Unknown subtitleMode');
 r.weather=r.weather||'clear';r.effects=r.effects||[];r.animals=r.animals||[];r.vehicles=r.vehicles||[];
 if(!WEATHER.includes(r.weather))err('Unknown weather '+r.weather);
 for(const [field,list] of [['effects',EFFECT_IDS],['animals',ANIMAL_IDS],['vehicles',VEHICLE_IDS]]){if(!Array.isArray(r[field])||r[field].some(v=>!list.includes(v.type||v)))err('Unknown '+field+' asset.');}
 if(!['day','night','afternoon','dawn','evening',undefined].includes(r.light))err('Unknown light.');
 if(!ALL_PLACES.includes(r.place))err('Unknown location: '+r.place);
 if(r.signboard!=null&&(typeof r.signboard!=='string'||r.signboard.length>45))err('Signboard must be text up to 45 characters.');
 r.bgKey=JSON.stringify([r.place,r.signboard??null,r.light,r.weather]);
 if(r.props!=null&&!Array.isArray(r.props))err('Props must be an array.');
 for(const prop of r.props||[]){
 if(!prop||![...objects,'table','chair'].includes(prop.type||prop))err('Unknown prop. Use a supported prop ID.');
 for(const key of ['x','y','scale'])if(prop[key]!=null&&!Number.isFinite(prop[key]))err('Use numbers for prop placement.');
 if(prop.scale!=null&&(prop.scale<.1||prop.scale>5))err('Use a prop scale between 0.1 and 5.');
 }
 if(r.hold&&!objects.includes(r.hold))err('Unknown held prop.');
 if(!Number.isFinite(r.seconds)||r.seconds<.5||r.seconds>60)err('Set seconds between 0.5 and 60.');
 if(r.captionCues!=null){
  if(!Array.isArray(r.captionCues)||!r.captionCues.length||r.captionCues.length>100)err('captionCues must contain 1–100 timed phrases.');
  let last=0;
  for(const q of r.captionCues){
   if(!obj(q)||typeof q.text!=='string'||!q.text.trim()||q.text.length>140||!Number.isFinite(q.start)||!Number.isFinite(q.end)||q.start<last-.001||q.end<=q.start||q.end>r.seconds+.001)err('Invalid captionCues: use ordered relative start/end seconds and text.');
   last=q.end;
  }
 }
 function check(v){for(const [field,allowed] of Object.entries(options))if(field in v&&!allowed.includes(v[field]))err('Choose '+field+' from '+allowed.join(', ')+'.')}
 r.action=ACTION_ALIAS[r.action]||r.action;r.emotion=EMOTION_ALIAS[r.emotion]||r.emotion;check(r);
 const actors=Array.isArray(r.cast)?r.cast:r.cast==='both'?['Miguel','Tina']:r.cast==='none'?[]:[r.cast];
 if(actors.length>12)err('Use up to 12 characters per shot. Split larger crowds into groups.');
 const names=new Set();
 r.people=actors.map((input,j)=>{
 const v=typeof input==='string'?{name:input}:{...input};
 if(v.action)v.action=ACTION_ALIAS[v.action]||v.action;if(v.emotion)v.emotion=EMOTION_ALIAS[v.emotion]||v.emotion;
 if(!obj(v)||!nameOK(v.name))err('Each cast member needs a valid name. Narrator stays off screen.');
 const name=v.name;if(names.has(name))err('Duplicate cast member '+name+'.');names.add(name);
 check(v);
 const base=roster.get(name)||profile(name,v);
 if(v.preset&&!CHARACTER_PRESETS[v.preset])err('Unknown character preset: '+v.preset);
 const config={...(v.preset?CHARACTER_PRESETS[v.preset]:{}),...v};if(CLOTHING_PRESETS[config.outfit]){Object.assign(config,CLOTHING_PRESETS[config.outfit]);}
 const look={...base,...sceneLook(config)},active=speaker===name||speaker==='Narrator';
 const hold=v.hold??((speaker===name||speaker==='Narrator'&&j===0)?r.hold:undefined);
 if(hold&&!objects.includes(hold))err('Unknown held prop on '+name+'.');
 return {...look,...movementFields(v,r.seconds),name,hold,left:actors.length===1?look.girl:j>=(actors.length/2),
 action:v.action??(active?r.action:'idle'),emotion:v.emotion??(active?r.emotion:r.emotion==='sad'?'sad':'calm')}
 });
 const carrier=r.people.find(q=>['hold','give'].includes(q.action)&&!q.hold);
 if(carrier&&r.props?.length===1&&typeof r.props[0]==='string'&&objects.includes(r.props[0])&&!PROP_FIXTURE.has(r.props[0])&&r.camera!=='object'){
 carrier.hold=r.props[0];r.props=[]
 }
 if(speaker!=='Narrator'&&!names.has(speaker))err('Include the speaker in cast or use Narrator.');
 if(r.hardCut!=null&&typeof r.hardCut!=='boolean')err('hardCut must be true or false.');
 if(r.cameraFollow!=null&&typeof r.cameraFollow!=='boolean')err('cameraFollow must be true or false.');
 if(!cameras.includes(r.camera)&&!names.has(r.camera))err('Unknown camera ID or character name.');
 if(r.camera==='phone_screen'){const m=r.phoneMessage;if(!obj(m)||typeof m.sender!=='string'||m.sender.length>40||typeof m.text!=='string'||!m.text.trim()||m.text.length>240)err('Phone screen requires phoneMessage with sender and text.');}
 if(r.camera==='object'&&!r.props?.length)err('Add a prop for the object camera.');
 // Characters named after a newly added camera keep their legacy focus shot.
 r.actorLens=names.has(r.camera)&&CINEMA.ids.includes(r.camera);
 if(r.camera==='auto')r.camera=DIRECTOR.choose(r,i,raw.scenes);
 return r
 });
 return {title:typeof raw.title==='string'?raw.title.slice(0,65):'Story',scenes:clean}
};
let data,shots,tl,cam,total=1,t=0,playing=false,raf,zero,idx=-1,voiceOn=false,ac,src,speakerOut,analyser,bins,out,muted=false,rec=null,recording=false,lastURL,voiceURL,env=null;
