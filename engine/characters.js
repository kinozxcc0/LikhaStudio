function drawActor(name,x,y,k,r,t,p,power){
const person=r.layout.find(v=>v.name===name),{girl,phase,skin,cloth,action,outfit,hem}=person,
 active=r.speaker===name||r.speaker==='Narrator',
 walk=['walk','run'].includes(action),laugh=action==='laugh',mood=({proud:'happy',confused:'worried',excited:'shocked',tired:'sleepy',serious:'calm',embarrassed:'shy'})[person.emotion]||person.emotion,
 crying=action==='cry'||action==='wipe'||mood==='cry',sad=crying||mood==='sad'||mood==='worried',angry=mood==='angry',shy=mood==='shy',wow=mood==='shocked',
 beat=Math.sin(PI*p),bounce=sin(t*3.7+phase),step=sin(t*(action==='run'?19:11)+phase),dark=person.hair,
 hop=action==='jump'?abs(sin(t*4))*65:action==='dance'?abs(sin(t*7))*18:walk?abs(step)*7:laugh?abs(sin(t*14))*9:wow?10*sin(PI*s(p*6)):0,
 up=hop+bounce*1.4+(crying?2.8*sin(t*12)+1.8*sin(t*18):0), talk=active&&r.speaker!=='Narrator'&&action!=='idle';
 oval(x-37*k,y+4,91*k,10*k,'#47253759',null,0,-.047);oval(x,y+2,51*k,6*k,'#31183245');
 at(x,y,()=>{
 for(const side of [-1,1]){
 const seated=['sit','eat'].includes(action);
 const foot=side*17+(walk?side*30*step:0), lift=walk?max(0,side*cos(11*t+phase))*20:0;
 if(seated){poly([side*16,-103-up,side*43,-65,side*43,-6],null,'#000',7);oval(side*43,-5,13,6.5,'#000');continue;}
 poly([side*16,-103-up,side*18+(walk?14+side*step*15:0),-58-lift*.65,foot,-6-lift],null,'#000',7);
 oval(foot+side*4,-5-lift,13,6.5,'#000')
 }
 c.translate(0,-up);
 const tilt=crying?.16:shy?-.14:sad?.12:angry?.06:.02;
 let hinge=tilt+.03*bounce+(action==='nod'?.14*abs(sin(t*6)):action==='shake'?.18*sin(t*12):crying?.04*sin(t*11):0)+(talk?.05*sin(t*6.1):0);
 if(person.hairStyle==='ponytail')at(-49,-268,()=>{
 path('M4 -7C-34 -50 -61 -5 -47 50Q-35 94 -55 115C27 102 -30 10 13 15Z',grad(-50,0,4,0,'#37202e',dark,'#341b2c'),ink,4);
 path('M-37 5Q-45 27 -32 59',null,'#a3573f',4);path('M-10 5L-34 -9L-33 15L-10 10L-16 32L-1 18Z','#e04439',ink,3);oval(-8,8,8,9,'#ffa946',ink,2)
 },sin(t*3+.4)*.064-hinge);
 const body=grad(-48,0,48,0,shadeColor(cloth,-.32),cloth,shadeColor(cloth,.18),cloth);
 path('M-31 -203Q-43 -187 -44 -128L-42 -114Q0 -107 42 -114L44 -128Q40 -185 29 -202Z',body,ink,4.5);
 const top=person.top;
 if(top==='hoodie'){
 path('M-35 -170Q-60 -205 -25 -209L23 -209Q58 -203 34 -171L0 -157Z',shadeColor(cloth,-.28),ink,3);
 for(let d of [-1,1])line(d*13,-168,d*15,-142,'#f9edce',3);
 path('M-28 -126L-17 -143H17L28 -126',shadeColor(cloth,-.13),ink,2)
 }else if(top==='cardigan'){
 path('M-22 -196L-9 -121H10L21 -196Z','#ffeace',ink,2.3);
 path('M-32 -184L-22 -170L-26 -164L-10 -135L-19 -188M32 -184L22 -170L26 -164L10 -135L19 -188',shadeColor(cloth,.28),ink,2);
 for(let j=0;j<3;j++)oval(19,-149+j*10,2,2,'#ffc876')
 }else if(top==='apron'){
 for(const d of [-1,1])line(23*d,-197,19*d,-163,hem,8);
 path('M-24 -174L-39 -119H39L24 -174Z',hem,ink,3);
 rect(-17,-159,34,20,cloth,4,'#fff9d7',2);oval(0,-149,5,5,'#ffe58a')
 }else if(top==='tee'){
 path('M-26 -196Q-2 -155 26 -196',null,shadeColor(cloth,-.36),7);
 path('M-13 -151L0 -164L13 -151L0 -138Z','#fff7d8')
 }else if(top==='barong'){
 path('M-23 -188L0 -170L24 -188L14 -176L0 -168L-16 -176Z','#fff0c9',ink,2);line(0,-168,0,-124,'#997640',2);
 for(let d of [-1,1])for(let j=0;j<5;j++)oval(16*d,-169+8*j,3,6,'#bc9257',null,0,d*.6)
 }else if(top==='uniform'||top==='polo'){
 path('M-30 -190L-16 -164L0 -181L16 -164L30 -190',top==='uniform'?'#fff9e5':shadeColor(cloth,.23),ink,3);
 rect(12,-155,22,17,null,2,ink,2);for(let j=0;j<4;j++)oval(0,-169+j*12,2,2,ink)
 }else if(girl){
 path('M-31 -192Q-19 -168 -1 -190Q19 -167 30 -193Z','#fff4cb',ink,2.5);
 for(let i=0;i<3;i++)oval(-1,-172+i*13,2.3,2.3,'#ffe595');
 for(const a of [-25,24]){oval(a,-149,4,2,'#ffe3b4');oval(a,-149,2,4,'#fee0af')}
 }else{
 path('M-26 -192L0 -152L19 -194Z','#ffe8b7',ink,2.3);
 path('M-30 -194L-35 -177L-21 -174L-29 -161L3 -138L23 -171L13 -173L24 -194L0 -152Z',shadeColor(cloth,.1),ink,2.8);
 line(2,-140,1,-121,'#0005',2.4);rect(13,-145,19,14,shadeColor(cloth,.08),3,'#0006',2);
 for(let i=0;i<2;i++)oval(8,-133+i*9,1.9,2,'#ffe09d')
 }
 if(person.pattern==='stripes'){for(let yy=-153;yy<-118;yy+=9)line(-35,yy,35,yy,'#ffffff65',3);}else if(person.pattern==='dots'){for(let yy=-157;yy<-118;yy+=13)for(let xx=-24;xx<=24;xx+=16)oval(xx,yy,2.6,2.6,'#fff5cb');}else if(person.pattern==='checks'){for(let yy=-155;yy<-118;yy+=10)line(-35,yy,35,yy,'#ffffff55',2);for(let xx=-24;xx<=24;xx+=12)line(xx,-158,xx,-119,'#ffffff55',2);} if(person.accessory==='tie')path('M0 -184L-7 -172L-5 -143L0 -134L7 -143L5 -172Z','#a82f43',ink,2);if(person.accessory==='badge'){rect(14,-158,18,12,'#f5e4b1',2,ink,1);line(17,-152,29,-152,'#536777',2);}
 if(person.accessory==='scarf')path('M-30 -193Q0 -181 30 -193L23 -173L5 -176L9 -134L-8 -136L-12 -177L-26 -177Z','#db9b51',ink,2);
 if(person.accessory==='bowtie')poly([-17,-184,0,-178,17,-184,17,-167,0,-173,-17,-167],'#c76158',ink,2);
 if(person.accessory==='necklace'){path('M-21 -191Q0 -158 21 -191',null,'#e9c86a',3);oval(0,-173,5,7,'#f5d06b',ink,1)}
 const trim=grad(-50,0,50,0,shadeColor(hem,-.23),hem,shadeColor(hem,.16),hem);
 if(outfit==='shorts'){
 path('M-43 -124Q0 -117 43 -124L46 -85L7 -83L0 -96L-7 -83L-46 -85Z',trim,ink,4);
 path('M-39 -117L-28 -105M39 -117L28 -105M0 -118V-102',null,'#17132499',2.5);
 path('M-42 -91L-10 -90M10 -90L42 -91',null,'#ffffff55',2)
 }else if(outfit==='skirt'){
 path('M-43 -132Q0 -125 42 -133L52 -89Q0 -78 -52 -89Z',trim,ink,4);
 for(let i=-2;i<=2;i++)line(i*15,-124,i*18,-91,'#11142b70',2)
 }else{
 path('M-43 -134Q0 -128 43 -134L62 -73Q0 -56 -62 -73Z',body,ink,4);
 path('M-42 -135Q0 -130 42 -135L44 -126Q0 -120 -44 -126Z',hem,ink,2);
 path('M-54 -80Q0 -66 54 -80',null,'#fff0bf',3);
 for(let i=-2;i<=2;i++)oval(i*20,-95+cos(i)*4,2.5,2.5,'#fff2d1')
 }
 at(0,-193,()=>{
 const faceY=-59;
 c.translate(0,faceY);
 const f=person.faceShape,shape=({narrow:'M-48 -27Q-53 -82 0 -82Q55 -82 49 -25Q57 40 9 64Q-8 68 -34 40Q-52 22 -48 -27Z',diamond:'M0 -80Q50 -70 64 -10L43 35L0 67L-43 35L-64 -10Q-50 -70 0 -80Z',pear:'M-42 -43Q0 -91 42 -43Q86 20 58 48Q0 73 -58 48Q-86 20 -42 -43Z',long_face:'M-57 -35Q0 -98 57 -35L53 26Q43 75 0 75Q-43 75 -53 26Z',heart:'M-66 -27C-65 -85 56 -86 66 -30Q76 11 47 31L18 55Q4 66 -12 56Q-75 25 -66 -27Z',oval:'M-60 -22C-58 -94 60 -88 63 -28Q75 53 7 63Q-65 60 -60 -22Z',square:'M-68 -24Q-63 -76 1 -72Q71 -75 68 -14L65 33Q61 57 34 58L-29 57Q-61 56 -65 26Z',wide:'M-73 -13C-69 -88 75 -83 75 -15Q83 52 8 59Q-72 59 -73 -13Z'})[f]||'M-67 -26C-66 -80 43 -88 64 -37Q81 12 51 43Q32 60 4 60Q-47 59 -62 25Z';
 const hs=person.hairStyle,hair=grad(0,-85,0,4,shadeColor(dark,.23),dark,shadeColor(dark,-.31)),shine=shadeColor(dark,.36);
 if(hs==='braid'){path('M-53 -50Q-86 -14 -62 58Q-44 69 -54 100',null,dark,18);for(let i=0;i<5;i++)oval(-61+i%2*5,35+i*14,11,13,dark,ink,2);}
 if(hs==='double_bun'){for(let d of [-1,1])oval(d*53,-69,26,25,hair,ink,4);}
 if(hs==='bob'||hs==='long'){
 const h=hs==='bob'?49:113;
 path('M-78 0Q-80 -84 0 -81Q80 -81 78 6L87 '+h+'Q56 '+(h+11)+' 41 '+(h-5)+'L35 0H-35L-42 '+(h-5)+'Q-53 '+(h+6)+' -87 '+h+'Z',hair,ink,4);
 for(let d of [-1,1])line(d*74,14,d*75,h-10,shine,2)
 }
 if(hs==='bun'){oval(-39,-73,37,33,hair,ink,4);path('M-64 -73Q-51 -101 -24 -92',null,shine,3);line(-60,-62,-11,-74,'#cf9658',6)}
 oval(-65,8,12,15,skin,ink,4);oval(63,7,11,14,skin,ink,4);
 path(shape,grad(-62,33,47,-43,shadeColor(skin,-.19),skin,shadeColor(skin,.16)),ink,4.6);
 if(hs==='buzzcut'){path('M-66 -5Q-73 -79 0 -76Q73 -79 66 -5L52 -30Q0 -53 -52 -30Z',hair,ink,3);for(let i=0;i<9;i++)line(-44+i*10,-44,-42+i*10,-55,shine,2)}else if(hs==='mohawk'){path('M-29 -58L-21 -96L-7 -80L7 -109L20 -85L29 -63Z',hair,ink,3)}else if(hs==='swept'||hs==='braid'||hs==='double_bun'){path('M-66 6Q-83 -78 0 -79Q77 -79 71 1L46 -31Q8 -16 -42 -47L-55 3Z',hair,ink,4);path('M-41 -47Q3 -78 45 -51',null,shine,3)}else if(hs==='spiky'){poly([-65,0,-75,-39,-57,-32,-54,-77,-27,-60,-10,-92,5,-65,35,-92,40,-62,70,-73,64,-46,78,-19,66,5,49,-30,-51,-30],hair,ink,3)}else if(hs==='bob'){
 path('M-70 10Q-88 -77 -7 -79Q77 -86 68 5L50 -30L42 -24L35 -37L30 -27L-11 -27L-18 -42L-23 -27L-51 -23Z',hair,ink,4);
 path('M-47 -41Q-35 -67 2 -65M28 -59Q43 -52 46 -42',null,shine,4)
 }else if(hs==='bun'||hs==='long'){
 path('M-65 8Q-89 -67 -3 -78Q79 -79 66 13Q42 -34 12 -54Q-4 -32 -54 -20Z',hair,ink,4);
 path('M-52 -36Q-11 -48 1 -64M25 -58L52 -34',null,shine,3)
 }else if(hs==='curls'){
 oval(0,-49,69,34,hair,ink,4);
 for(let j=0;j<9;j++){const x=-66+j*16,y=-24-39*sin(j*PI/8);oval(x,y,18,20,hair,ink,2.8);oval(x-4,y-8,7,3,shine,null,0,-.45)}
 }else if(hs==='crop'||hs==='pixie'){
 path(hs==='crop'?'M-67 -1Q-80 -79 -4 -77Q73 -82 66 0L50 -33Q0 -47 -50 -33Z':'M-63 12Q-96 -63 -15 -74L-22 -86Q28 -78 41 -67Q80 -55 70 1L43 -42L36 -27L26 -42Q-14 -12 -44 -18L-34 -32Z',hair,ink,4);
 path('M-41 -51Q-11 -70 31 -57',null,shine,4)
 }else if(hs==='ponytail'){
 path('M-65 8Q-91 -51 -41 -72Q-8 -90 18 -74Q68 -74 73 -32L66 8L52 -14Q31 -21 24 -41Q2 -20 -45 -21L-55 9Z',hair,ink,4.3);
 path('M-59 -30Q-43 -60 -11 -65M-37 -42L-11 -57M38 -59Q56 -49 62 -31',null,shine,4);
 line(-47,-26,-56,-37,'#ffc553',4);line(-40,-30,-49,-42,'#ffc553',4);
 oval(-63,23,5.4,5.4,'#ffbf40',ink,2);oval(-64,21,2.1,2.1,'#fff2bd')
 }else if(person.hairStyle==='bald'){
 }else if(person.hairStyle==='sidepart'||person.hairStyle==='cap'){
 path('M-65 4Q-82 -72 -20 -80Q65 -95 70 -30L62 4L45 -36Q0 -12 -42 -40Z',hair,ink,4);if(person.hairStyle==='cap'){oval(0,-62,72,27,'#496578',ink,4);rect(-5,-48,88,10,'#334657',4);}
 }else{
 path('M-66 10Q-79 -9 -69 -35L-82 -30Q-76 -48 -51 -62L-63 -66L-22 -71L-33 -80Q-12 -87 13 -76Q36 -95 57 -85L45 -74Q72 -72 79 -55L67 -53Q84 -36 72 -6L65 3L57 -20L38 -40Q40 -27 19 -20L21 -36Q5 -20 -18 -18L-11 -32L-38 -19L-53 -20L-54 9Z',hair,ink,4.5);
 path('M-59 -40Q-39 -61 -12 -61M-32 -43L-12 -54M18 -62Q40 -68 52 -61',null,'#655b6e',4)
 }
 const blink=abs((t+phase+.65)%3.15-1.49)<.073;
 for(const side of [-1,1]){
 const ex=9+side*(f==='wide'?31:f==='oval'?24:27),ey=f==='heart'?1:5;
 const closed=blink||action==='sleep'||mood==='sleepy'||laugh||shy||mood==='relieved'||crying&&sin(t*5)>.26;
 at(ex,ey,()=>{
 if(closed){
 path(sad?'M-11 0Q0 10 11 0':'M-12 2Q-1 -12 11 1',null,ink,4.5)
 }else{
 let w=wow?17:person.eyes==='large'?19:person.eyes==='narrow'?16:person.eyes==='small'?10:person.eyes==='almond'?16:14,h=wow?18:person.eyes==='large'?19:person.eyes==='narrow'?6:person.eyes==='droopy'?8:person.eyes==='bright'?17:person.eyes==='small'?10:person.eyes==='almond'?10:person.eyes==='soft'?12:girl?16:14;
 c.save();c.scale(w/14,h/14);w=h=14;
 oval(0,0,w,h,'#fff9ef',ink,3.8);oval(4,1,wow?5:8,wow?6:10,'#382332');oval(5,3,4,5,'#985539');oval(4,-1,6,6,ink);oval(1,-4,3,3,'white');oval(7,4,1.5,1.5,'white');
 if(girl)line(side*10,-9,side*16,-15,ink,3.2);c.restore()
 }
 let by=wow?-26:crying?-23+sin(t*12):mood==='worried'?-23:-19;
 if(crying){
 const q=(t*1.05+side*.24+phase+1)%1,y=closed?3:14,dy=y+q*q*47;
 oval(0,y,9,3.6,'#83e3ffbb');
 line(0,y,side*2,min(dy,36),'#88deffc9',4.1);
 oval(side*2,dy,3.5,5.6,'#8ceaff','#4aacc4',.8);oval(side*2-1,dy-2,1.4,2,'white')
 }
 at(0,by,()=>path('M-12 1Q-2 -4 11 0',null,ink,girl?3.3:5.1),side*(angry?-.47:sad?.38:.03));
 oval(side*13,23,11,5.4,shy?'#f47766':'#ee6d5c70');
 for(let j=0;j<3;j++)line(side*13+j*5-4,20,side*13+j*5-6,25,'#c7574888',1.6)
 })
 }
 if(person.accessory==='earrings'){for(let d of [-1,1])oval(d*65,22,4,7,'#facb62',ink,1)}
 if(person.accessory==='headband')path('M-60 -25Q-2 -86 60 -25',null,'#d9a352',7);
 if(person.glasses){
 for(const ex of [-18,36])oval(ex,5,21,20,'#dff7ff19',ink,3.5);
 line(3,4,15,4,ink,3);
 }
 if(person.mustache)path('M-13 24Q0 13 13 24Q0 30 -13 24Z',dark);
 const amp=talk?power:0;
 if(sad||angry){
 at(9,33+(crying?1.5*sin(t*17):0),()=>{
 if(amp>.14||crying){
 path('M-12 4Q-1 -12 12 4Q0 12 -12 4Z','#572338',ink,2.6);
 path('M-6 5Q0 1 6 5Q0 8 -6 5','#f08791')
 }else path('M-12 4Q0 -7 12 4',null,ink,3.7)
 },0,1,crying?.85+amp*.52:.65+amp)
 }else if(laugh||amp>.13){
 at(9,32,()=>{
 path('M-14 -3Q-2 0 14 -4Q13 13 1 14Q-12 14 -14 -3Z','#4c192d',ink,2.8);
 path('M-8 9Q1 2 9 8Q2 16 -8 9','#ff8187');
 path('M-11 -2Q0 0 12 -2L10 1Q2 4 -10 1Z','#fff8da')
 },0,laugh?1.08:1,laugh?1.1:.24+.83*amp)
 }else if(mood==='sleepy')oval(9,33,5,4,'#512438',ink,2);else if(wow)oval(11,34,6,8,'#5a2837',ink,2);
 else at(10,33,()=>path(sad||angry?'M-11 4Q0 -6 11 4':mood==='calm'?'M-7 0H8':'M-13 -2Q0 12 13 -3',null,ink,3.6));
 if(shy||wow){path('M-47 -10Q-62 9 -48 11Q-37 10 -47 -10','#8be6f7',ink,1.8)}
 },hinge);
const cycle=(1-cos(t*4+phase))/2, pulse=sin(t*6+phase),ease=s(p*2.5),grip=person.hold;
const twoHand=grip&&['sign','laptop','meal','plate','pot','book','lunchbox','adobo'].includes(grip)&&action!=='give';
const joints=[];
for(const d of [-1,1]){
 const right=d===1, ax=d*36,ay=-178;
 let x=d*(53+2*pulse),y=-102+2*bounce,hand='fist';
 if(walk){x+=d*step*(action==='run'?38:24);y-=abs(step)*21+(action==='run'?30:0)}
 else if(action==='wave'&&right){x=85+20*pulse;y=-225+9*abs(pulse);hand='open'}
 else if(action==='point'&&right){x=96+18*beat;y=-168-24*beat;hand='point'}
 else if(action==='wipe'||crying){
 if(right){const q=action==='wipe'?s(sin(p*PI)*1.6):s((cycle-.25)*1.6);x=mix(15,38+pulse*12,q);y=mix(-145,-224,q);hand='hand'}
 else{x=-22;y=-146+3*cycle}
 }
 else if(action==='cover'){x=d*25+6;y=-228+pulse*2;hand='hand'}
 else if(action==='cross'){x=-d*32;y=-159+d*9}
 else if(action==='plead'){x=d*7;y=-182+5*pulse;hand='hand'}
 else if(action==='comfort'&&right){x=110;y=-176+7*pulse;hand='open'}
 else if(action==='knock'&&right){x=81-16*sin(t*16);y=-192+6*sin(t*16)}
 else if(action==='shrug'||(wow||laugh)&&!grip){x=d*(action==='shrug'?83:wow?43:23);y=(action==='shrug'?-190:wow?-214:-176)+4*sin(t*11);hand=action==='shrug'?'open':'fist'}
 else if(action==='clap'){x=d*(9+37*abs(sin(t*6)));y=-164+4*pulse;hand='hand'}
 else if(action==='dance'||action==='jump'){x=d*73;y=-184+32*sin(t*7+d);hand='open'}
 else if(action==='sweep'){x=d*26+21*pulse;y=-121+d*15}
 else if(action==='type'||action==='write'){x=d*22+4*pulse;y=-125+6*sin(t*14+d)}
 else if(action==='sleep'){x=d*12+23;y=-203+bounce}
 else if(action==='cook'&&right){x=48+26*sin(t*4);y=-139+12*cos(t*4)}
 else if(action==='eat'&&right){x=38-34*cycle;y=-118-80*cycle}
 else if(action==='drink'&&right){x=48-24*cycle;y=-135-64*cycle}
 else if((action==='phone'||action==='think')&&right){x=action==='phone'?65:19;y=action==='phone'?-221:-191+2*pulse}
 else if((action==='give'||action==='receive')&&right){x=57+(person.girl?66:62)*sin(PI*p);y=-135-22*sin(PI*p);hand='open'}
 else if(twoHand||action==='read'||action==='hold'&&!grip){x=d*(grip==='sign'?53:32);y=-141+4*bounce}
 else if(action==='count'){x=d*21+(right?14*pulse:0);y=-138+(right?13*cycle:0)}
 else if(grip&&right){x=63+4*pulse;y=grip==='bayong'?-105:-153+6*bounce}
 else if(action==='talk'&&right&&!sad){x=59+18*cycle;y=-128-41*beat+9*pulse;hand='open'}
 else if(shy||sad){x=d*14;y=-132+4*bounce}
 else if(!right&&girl){x=-36;y=-132}
 if(grip&&action==='wave'&&right){x=84+10*pulse;y=-150;hand='fist'}
 if(grip==='bayong'&&right&&action==='hold'){x=77+4*pulse;y=-106+3*bounce}
 const dx=x-ax,dy=y-ay,len=max(1,Math.hypot(dx,dy)),bend=Math.sqrt(max(20,44**2-(len*.5)**2));
 const elbow=d*Math.tanh((dy-d*dx-9)/10),mx=(x+ax)*.5+elbow*dy/len*bend,my=(y+ay)*.5-elbow*dx/len*bend;
 poly([ax,ay,mx,my,x,y],null,'#000',6.7);
 joints.push({x,y,hand,d})
}
const {x:hx,y:hy}=joints[1];
const transfer=r.layout.length===2&&r.layout.find(q=>q.action==='give'&&q.hold);
const exchange=transfer&&r.layout.some(q=>q.action==='receive'&&!q.hold);
const carried=exchange&&action==='give'?(p<.5?grip:null):exchange&&action==='receive'?(p>=.5?transfer.hold:null):grip;
const held=carried||({read:'book',write:'pencil',drink:'cup',phone:'phone',type:'laptop',sweep:'broom',eat:'spoon',cook:'spoon',count:'money',wipe:'tissue'})[action];
if(held){
 const lift=held==='bayong'?22:held==='cup'?-1:held==='phone'?-9:0;
 const center=twoHand||['read','type','count'].includes(action);
 const roll=action==='cook'?PI+sin(t*4)*.4:action==='drink'?-.56*cycle:action==='eat'?-.7:action==='sweep'?-.32+pulse*.32:.055*pulse;
 at(center?0:hx,hy+lift,()=>{
 if(person.left&&['sign','money'].includes(held))c.scale(-1,1);
 item(held,t,r.signboard||undefined)
 },roll,held==='sign'?1.15:held==='broom'?1.75:held==='tissue'?.55:.88)
}
for(const {x,y,hand,d} of joints){
 at(x,y,()=>{
 oval(0,0,hand==='fist'?8:9,8,'#000');
 if(hand==='point'){line(2,0,17,-4,'#000',5);line(2,0,4,-9,'#000',4)}
 if(hand==='open'||hand==='hand'){
 for(let j=-1;j<=1;j++)line(j*4,-2,j*5,-11-2*(1-abs(j)),'#000',4);
 line(-5,0,-12,-5,'#000',5)
 }
 },hand==='open'?.23*pulse:0,d,1)
}
 },0,(person.left?-k:k)*(person.bodyWidth||1),k*(person.bodyHeight||1))
}
