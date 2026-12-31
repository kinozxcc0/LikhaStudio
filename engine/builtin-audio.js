/* Original built-in sound design. No external sound service or personal audio data required at runtime. */
const BUILTIN_AUDIO = (() => {
  const musicCatalog = [
    {id:'warm',name:'Warm moments',file:'./assets/audio/warm-moments.ogg'},
    {id:'reflective',name:'Quiet reflection',file:'./assets/audio/quiet-reflection.ogg'}
  ];
  let seed=0,ambientGain,cache=new Map(),musicBuffers=new Map(),loadingMusic=new Map(),musicErrors=new Set(),plan=null,scheduledUntil=0;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const hash=s=>{let h=2166136261;for(const x of String(s)){h^=x.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
  const random=s=>()=>{s+=0x6D2B79F5;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296};
  const enabled=id=>!!$(id)?.checked;
  const selected=()=>$( 'builtinMusic')?.value||'off';
  function musicChoice(title,mode=selected(),variation=seed){
    if(mode==='off')return null;
    return mode==='random'?musicCatalog[hash(title+':'+variation)%musicCatalog.length]:musicCatalog.find(m=>m.id===mode)||null;
  }
  function has(){return enabled('autoAmbience')||enabled('autoSfx')||!!musicChoice(data?.title||'')}
  // Scene-specific sound worlds: same neighborhood, weather and light stay continuous across dialogue cuts.
  function world(r){
    if(['rain','storm','heavy_rain','drizzle'].includes(r.weather))return 'rain';
    if(/beach|coast|dock|lake|river|waterfall|underwater/.test(r.place))return 'water';
    if(/kitchen|karinderya|restaurant|cafe|bakery/.test(r.place))return 'eatery';
    if(/palengke|market|sari_sari|grocery|store|terminal/.test(r.place))return 'market';
    if(/city|roadside|street|alley|bus_stop|jeepney_stop|school_gate|plaza/.test(r.place))return 'street';
    if(/baryo|farm|forest|field|countryside|park|garden|mountain|campground|playground|cemetery/.test(r.place))return r.light==='night'?'night':'nature';
    if(r.light==='night'&&/closed_shop/.test(r.place))return 'night';
    return 'room';
  }
  const actions={walk_talk:'step',walk:'step',run:'step',jump:'step',cook:'cook',eat:'dish',drink:'dish',sweep:'sweep',knock:'knock',type:'type',write:'paper',read:'paper',clap:'clap',give:'rustle',receive:'rustle'};
  function makePlan(shots,title,variation=seed){
    const r=random(hash(title+':'+variation)),beds=[],effects=[];let last=null,previous=new Set(),lastEvent={};
    const add=(at,id,volume,until)=>{if(at>=until-.04||at<0)return;effects.push({at,id,volume:volume*(.85+r()*.3),variant:Math.floor(r()*3),until})};
    for(const s of shots){
      const w=world(s);
      if(last&&last.id===w&&Math.abs(last.end-s.start)<.01)last.end=s.end;
      else {last={id:w,start:s.start,end:s.end,variant:Math.floor(r()*3)};beds.push(last)}
      const items=new Map();
      for(const a of s.people||s.cast||[]){const name=a.name||String(a),id=actions[a.action],pose=s.layout?.find(b=>b.name===name);if(id)items.set(id+':'+name,{id,action:a.action,pose});if(pose?.route?.length>0)items.set('step:'+name,{id:'step',action:a.action,pose})}
      const span=s.end-s.start;
      for(const [key,{id,action,pose}] of items){
        if(id==='step'){
          const begin=s.start+(pose?.route?pose.moveDelay:0),until=pose?.route?Math.min(s.end,begin+pose.moveDuration):s.end;
          if(pose?.route&&!pose.route.length)continue;const interval=action==='run'?.29:.55,count=Math.min(pose?.route?Math.ceil((until-begin)/interval):8,Math.ceil((until-begin)/interval));
          for(let n=0;n<count;n++)add(begin+.12+n*interval,id,.19,until);
        }else if(!previous.has(key)||s.start-(lastEvent[id]??-99)>6){
          if(s.start-(lastEvent[id]??-99)<.45)continue;
          add(s.start+Math.min(.22,span*.2),id,id==='knock'?.37:.20,s.end);
          lastEvent[id]=s.start;
        }
      }
      previous=new Set(items.keys());
      if(s.effects?.some(e=>(e.type||e)==='lightning'))add(s.start+.35,'thunder',.26,s.end);
    }
    // Sporadic environmental cues are scheduled once per contiguous sound world, never per sentence.
    for(const b of beds){
      const id={nature:'bird',night:'cricket',street:'passby',market:'rustle',eatery:'dish',water:'waterdrop'}[b.id];
      if(!id)continue;
      for(let at=b.start+2+r()*4;at<b.end-1;at+=4+r()*8)add(at,id,.075,b.end);
    }
    effects.sort((a,b)=>a.at-b.at);
    return {beds,effects,music:musicChoice(title,selected(),variation)};
  }
  // Deterministic synthetic Foley: filtered noise and damped physical resonances, not musical loops.
  function buffer(id,variant=0,context=ac){
    const key=id+':'+variant;if(cache.has(key))return cache.get(key);
    const loop=['rain','water','eatery','market','street','night','nature','room'].includes(id);
    const lengths={step:.28,cook:1.5,dish:.48,sweep:.72,knock:.65,type:.58,paper:.50,clap:.50,rustle:.32,thunder:2,bird:.87,cricket:.7,passby:2.1,waterdrop:.44};
    const dur=loop?8:(lengths[id]||.4),sr=22050,buf=context.createBuffer(1,Math.ceil(sr*dur),sr),a=buf.getChannelData(0),rng=random(hash(key));let low=0,slow=0,mid=0,phase=0;
    for(let i=0;i<a.length;i++){
      const t=i/sr,n=rng()*2-1;low+=.018*(n-low);slow+=.0018*(n-slow);mid+=.12*(n-mid);
      let x=0,env=Math.min(1,t/.014,(dur-t)/.06);
      if(loop){const swell=.78+.22*Math.sin(2*Math.PI*t/dur+variant);
        if(id==='rain')x=(n*.06+mid*.22)*swell;
        if(id==='water')x=(mid*.24+low*.35)*(.5+.5*Math.sin(2*Math.PI*t/3.9+variant)**2);
        if(id==='street')x=(low*.45+slow*.9+mid*.035)*swell;
        if(id==='market'||id==='eatery')x=(low*.25+mid*.055)*(.75+.25*Math.sin(t*1.7+variant));
        if(id==='nature')x=(mid*.07+low*.13)*swell;
        if(id==='night')x=(mid*.025+low*.08)*swell;
        if(id==='room')x=low*.12+slow*.1;
        env=Math.min(1,t/.12,(dur-t)/.12);
      }else{
        const pulse=(start,decay)=>t<start?0:Math.exp(-(t-start)*decay);
        switch(id){
          case 'step':x=(low*1.5+mid*.20+Math.sin(t*2*Math.PI*(77+variant*8))*.21)*pulse(0,18);break;
          case 'dish':x=(Math.sin(t*2*Math.PI*(1460+variant*90))*.13+Math.sin(t*2*Math.PI*2271)*.08+mid*.15)*pulse(0,10);break;
          case 'cook':x=(mid*.28+n*.09)*(0.4+.6*rng())*Math.sin(Math.PI*t/dur);break;
          case 'sweep':x=(mid*.32+n*.025)*Math.sin(Math.PI*t/dur)**2;break;
          case 'knock':x=(low*.9+Math.sin(t*2*Math.PI*132)*.16)*(pulse(.02,24)+pulse(.24,24));break;
          case 'type':x=(n*.13+mid*.20)*(pulse(.02,55)+pulse(.14,55)+pulse(.30,55)+pulse(.44,55));break;
          case 'paper':case 'rustle':x=(mid*.19+n*.05)*Math.sin(Math.PI*t/dur)**2;break;
          case 'clap':x=(n*.15+mid*.45)*(pulse(.02,30)+pulse(.28,30));break;
          case 'bird':{phase+=(2100+500*Math.sin(t*24+variant))*2*Math.PI/sr;x=Math.sin(phase)*.12*(Math.sin(t*15)**6);break;}
          case 'cricket':x=Math.sin(t*2*Math.PI*(3100+variant*150))*.07*Math.sin(t*32)**8;break;
          case 'passby':x=(low*.4+slow*.6)*Math.sin(Math.PI*t/dur)**2;break;
          case 'waterdrop':x=Math.sin(2*Math.PI*(700*t+1900*t*t))*.13*pulse(0,18);break;
          case 'thunder':x=(low*.8+slow*1.4)*Math.sin(Math.PI*t/dur)**2;break;
        }
      }
      a[i]=clamp(x*env,-.85,.85);
    }
    cache.set(key,buf);return buf;
  }
  function init(){
    if(!ambientGain){ambientGain=ac.createGain();ambientGain.gain.value=Number($('ambienceVol')?.value??22)/100;ambientGain.connect(speakerOut);ambientGain.connect(out)}
  }
  async function prepare(){
    init();
    const m=bg?null:musicChoice(data?.title||''); if(!m||musicBuffers.has(m.id))return;
    if(!loadingMusic.has(m.id))loadingMusic.set(m.id,(async()=>{
      try{const response=await fetch(m.file);if(!response.ok)throw Error('Missing soundtrack');musicBuffers.set(m.id,await ac.decodeAudioData(await response.arrayBuffer()));musicErrors.delete(m.id)}
      catch{musicErrors.add(m.id)}
      finally{loadingMusic.delete(m.id)}
    })());
    await loadingMusic.get(m.id);
  }
  // Only keep an upcoming window of events scheduled; long stories do not create thousands of nodes at Play.
  function reset(){scheduledUntil=0;plan=null}
  function prime(v){const p=makePlan(shots,data.title);if(enabled('autoAmbience'))for(const b of p.beds)if(b.end>v&&b.start<v+18)buffer(b.id,b.variant);if(enabled('autoSfx'))for(const e of p.effects)if(e.at>=v-2.2&&e.at<v+18)buffer(e.id,e.variant)}
  function cue(v,when,extend=false){
    if(!extend){plan=makePlan(shots,data.title);scheduledUntil=v}
    if(!plan)return;
    const low=scheduledUntil,high=Math.min(total,v+18);
    const due=(at,end)=>end>v&&at<high&&(extend?at>=low: end>low);
    const attach=(buf,at,end,loop,master,level,offset=0,fade=0)=>{
      if(end<=v||end<=at)return;
      const begin=Math.max(at,v),pos=loop?(offset+begin-at)%buf.duration:begin-at;
      if(!loop&&pos>=buf.duration)return;
      const n=ac.createBufferSource(),g=ac.createGain(),start=when+begin-v,duration=end-begin;
      n.buffer=buf;n.loop=loop;n.connect(g);g.connect(master);n._builtinGain=g;
      g.gain.setValueAtTime(fade?0:level,start);
      if(fade){const f=Math.min(fade,duration*.45);g.gain.linearRampToValueAtTime(level,start+f);g.gain.setValueAtTime(level,start+duration-f);g.gain.linearRampToValueAtTime(0,start+duration)}
      n.start(start,pos);n.stop(start+duration);trackNode(n);
    };
    if(enabled('autoAmbience'))for(const b of plan.beds){if(!due(b.start,b.end))continue;attach(buffer(b.id,b.variant),b.start,b.end,true,ambientGain,.72,0,.12)}
    if(enabled('autoSfx'))for(const e of plan.effects){const finish=Math.min(e.until,e.at+2.15);if(!due(e.at,finish))continue;const b=buffer(e.id,e.variant);attach(b,e.at,Math.min(e.until,e.at+b.duration),false,gainFx,e.volume,0,.025)}
    const m=plan.music,b=m&&musicBuffers.get(m.id);
    if(!extend&&!bg&&b)attach(b,0,total,true,gainMusic,.62,0,.08);
    scheduledUntil=high;
    if(!extend)refresh();
  }
  function tick(v){if(plan&&scheduledUntil<total&&scheduledUntil-v<7)cue(v,ac.currentTime,true)}
  function refresh(){
    const el=$('autoSoundStatus');if(!el||!data||!shots)return;
    const p=makePlan(shots,data.title);
    const m=bg?'Custom music':p.music&&musicErrors.has(p.music.id)?'Music unavailable':p.music?.name||'Music off';
    el.textContent=[m,enabled('autoAmbience')?p.beds.length+' ambience sections':null,enabled('autoSfx')?p.effects.length+' sound cues':null].filter(Boolean).join(' · ');
  }
  // Offline export uses the same scene plan/levels without a wall-clock scheduler.
  async function offline(ctx,destination,duration){
    const p=makePlan(shots,data.title);
    const attach=(buf,at,end,loop,level,fade=0)=>{
      const elapsed=Math.min(end,duration)-at;if(elapsed<=0||level<=0)return;
      const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf;n.loop=loop;n.connect(g);g.connect(destination);
      const f=Math.min(fade,elapsed*.45);g.gain.setValueAtTime(f?0:level,at);
      if(f){g.gain.linearRampToValueAtTime(level,at+f);g.gain.setValueAtTime(level,at+elapsed-f);g.gain.linearRampToValueAtTime(0,at+elapsed)}
      n.start(at);n.stop(at+elapsed)
    };
    if(enabled('autoAmbience'))for(const b of p.beds)attach(buffer(b.id,b.variant,ctx),b.start,b.end,true,.72*(+$('ambienceVol').value/100),.12);
    if(enabled('autoSfx'))for(const e of p.effects){const b=buffer(e.id,e.variant,ctx);attach(b,e.at,Math.min(e.until,e.at+b.duration),false,e.volume*(+$('fxVol').value/100),.025)}
    if(!bg&&p.music){let b=musicBuffers.get(p.music.id);if(!b){const response=await fetch(p.music.file);if(!response.ok)throw Error('Built-in soundtrack could not be loaded.');b=await ctx.decodeAudioData(await response.arrayBuffer());musicBuffers.set(p.music.id,b)}attach(b,0,duration,true,.62*(+$('musicVol').value/100),.08)}
  }
  function connectUI(){
    for(const id of ['autoAmbience','autoSfx','builtinMusic']){$(id).onchange=()=>{stop();refresh()}}
    $('shuffleSound').onclick=()=>{stop();seed++;refresh()};
    $('ambienceVol').oninput=()=>{const v=Number($('ambienceVol').value);$('ambienceVal').value=v+'%';if(ambientGain)ambientGain.gain.setTargetAtTime(v/100,ac.currentTime,.02)};
  }
  return {has,prepare,cue,prime,tick,reset,refresh,connectUI,makePlan,world,musicChoice,buffer,offline};
})();
