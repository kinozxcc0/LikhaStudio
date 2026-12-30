// Distinct, named facial identities: features remain the same in every outfit and pose.
// Ordinary stories without explicit profiles use a stable name-based identity.
const FACE_PROFILES={
 angular:{headX:.96,headY:.98,spacing:22,eyeY:-5,eyeW:1.07,eyeH:1.03,tilt:0,brow:3.2,browArch:-2,browW:12,nose:'bridge',mouthW:1.05,lip:0},
 gentle:{headX:.94,headY:.97,spacing:23,eyeY:-5,eyeW:1.02,eyeH:.94,tilt:-.05,brow:2.5,browArch:-4,browW:11,nose:'button',mouthW:1.02,lip:1},
 roundish:{headX:1.02,headY:.94,spacing:23,eyeY:-5,eyeW:.99,eyeH:1.0,tilt:.015,brow:2.5,browArch:-3,browW:10,nose:'small',mouthW:.95,lip:1},
 broad:{headX:1.08,headY:.98,spacing:25,eyeY:-6,eyeW:1.04,eyeH:.99,tilt:.025,brow:3.7,browArch:-1,browW:12,nose:'wide',mouthW:1.14,lip:0},
 slender:{headX:.93,headY:1.04,spacing:22,eyeY:-7,eyeW:.98,eyeH:.98,tilt:-.015,brow:2.6,browArch:-2,browW:10,nose:'long',mouthW:.96,lip:1},
 cheerful:{headX:1.02,headY:.98,spacing:24,eyeY:-5,eyeW:1.03,eyeH:1.03,tilt:-.02,brow:3.0,browArch:-4,browW:11,nose:'round',mouthW:1.1,lip:1},
 classic:{headX:.98,headY:.98,spacing:22,eyeY:-5,eyeW:1,eyeH:1,tilt:0,brow:2.8,browArch:-3,browW:10,nose:'small',mouthW:1,lip:0}
};
function faceIdentity(q){
 if(FACE_PROFILES[q.faceProfile])return FACE_PROFILES[q.faceProfile];
 const ids=['angular','gentle','roundish','broad','slender','cheerful'];
 let h=2166136261;for(const ch of String(q.name||q.faceShape||'')){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
 return FACE_PROFILES[ids[(h>>>0)%ids.length]];
}
// Original illustrated portrait rig. Coordinates are relative to upper torso pivot.
function drawPortrait(q,t,p,power,mood,crying,sad,angry,shy,wow,laugh,talk,hinge){
 const skin=q.skin,dark=q.hair, girl=q.girl, hs=q.hairStyle, elder=q.ageStyle==='senior', mature=q.ageStyle==='adult'||elder, phase=q.phase;
 const edge='#302522', hairEdge='#2f2425', shade=shadeColor, warm=shade(skin,-.16), identity=faceIdentity(q);
 // Anchor the jaw to the collar. Keep the head broad but not oversized, with a real chin.
 at(0,-193,()=>{
  c.translate(0,-47);
  const shapes={
   round:'M-55 -43C-52 -73 50 -78 56 -43C63 -22 62 17 51 37Q35 54 0 57Q-36 56 -51 37C-62 15 -65 -17 -55 -43Z',
   square:'M-56 -48Q-51 -73 0 -74Q46 -73 55 -48C61 -31 58 -3 55 19Q52 37 35 49Q16 59 0 59Q-18 59 -35 49Q-52 37 -55 19C-59 -2 -62 -31 -56 -48Z',
   heart:'M-55 -48Q-48 -74 0 -74Q48 -74 55 -48C62 -25 58 1 50 20Q41 42 21 54Q0 65 -21 54Q-42 42 -50 20C-59 0 -61 -25 -55 -48Z',
   oval:'M-48 -47Q-36 -78 0 -78Q39 -78 49 -45Q59 -14 52 20Q40 57 0 59Q-40 57 -52 20Q-59 -14 -48 -47Z',
   wide:'M-65 -40Q-56 -70 -1 -70Q54 -70 65 -42Q70 -10 60 28Q46 54 0 55Q-45 54 -61 28Q-71 -10 -65 -40Z',
   narrow:'M-43 -46Q-37 -76 0 -76Q38 -76 43 -46Q53 -8 45 30Q31 60 0 62Q-32 59 -45 30Q-54 -8 -43 -46Z',
   diamond:'M-52 -46Q-38 -73 0 -75Q36 -74 52 -46L60 -14Q47 28 23 50Q0 64 -24 50Q-49 27 -60 -14Z',
   pear:'M-47 -50Q-27 -76 0 -74Q39 -75 48 -44Q55 -12 63 13Q64 44 39 54Q0 64 -40 53Q-65 43 -63 13Q-52 -10 -47 -50Z',
   long_face:'M-49 -53Q-35 -81 0 -82Q40 -81 50 -52Q59 -16 51 27Q43 62 0 65Q-42 62 -51 27Q-60 -16 -49 -53Z'
  };
  const shape=shapes[q.faceShape]||shapes.round;
  const hairFill=grad(-61,-72,54,38,shade(dark,.20),dark,shade(dark,-.27));
  // Rear hair layers stay behind the cheek and collar.
  if(['ponytail','braid','long','bob','bun','double_bun'].includes(hs)){
   if(hs==='ponytail'){at(-46,-38,()=>{const tail='M-5 -22Q-49 -40 -53 8Q-60 48 -38 89Q-30 110 -44 124Q-2 112 -14 76Q-31 37 -10 1Z';path(tail,hairFill,hairEdge,4);for(let i=0;i<8;i++)path('M'+(-13-i*4)+' -10Q'+(-24-i*4)+' 25 '+(-31-i*2)+' 55Q'+(-14-i*2)+' 91 -40 119',null,shade(dark,.12+i*.022),1.3);path('M-12 -12Q-38 0 -47 -6',null,'#c97c67',7)},.055*sin(t*2.6+phase));}
   if(hs==='long'||hs==='bob'){const h=hs==='long'?103:55;path('M-59 -17Q-72 -65 0 -77Q67 -72 68 -15L74 '+h+'Q45 '+(h+7)+' 37 '+(h-6)+'L32 -7H-34L-38 '+(h-6)+'Q-58 '+(h+7)+' -73 '+h+'Z',hairFill,hairEdge,4);for(let d of [-1,1])for(let i=0;i<6;i++)path('M'+d*(42+i*4)+' -36Q'+d*(52+i*3)+' 16 '+d*(48+i*4)+' '+(h-3),null,shade(dark,.12+i*.025),1.5)}
   if(hs==='bun'||hs==='double_bun'){for(let d of hs==='bun'?[-1]:[-1,1]){oval(d*45,-65,25,23,hairFill,hairEdge,4);for(let i=0;i<5;i++)path('M'+(d*45-17+i*6)+' -80Q'+(d*45-3+i*3)+' -69 '+(d*45-11+i*4)+' -47',null,shade(dark,.14+i*.03),1.5)}}
  }
  // Neck blends into head and shirt; ears are placed behind the face.
  rect(-15,38,30,29,grad(-15,38,15,67,warm,skin),8,edge,3);
  for(let d of [-1,1]){oval(d*56,1,10,14,grad(d*64,-8,d*52,15,warm,skin),edge,3);path('M'+d*59+' -4q'+d*5+' 4 0 10',null,shade(skin,-.32),1.6)}
  path(shape,grad(-54,-52,53,60,shade(skin,.18),skin,shade(skin,-.12)),edge,3.2);
  c.save();c.clip(new Path2D(shape));
  // gentle ambient light, subtle paper-like freckles not heavy anime blush lines
  let g=c.createRadialGradient(-28,-24,4,-28,-24,72);g.addColorStop(0,'#fff5df38');g.addColorStop(1,'#fff5df00');rect(-70,-80,140,150,g);
  let shadow=c.createRadialGradient(48,40,4,48,40,65);shadow.addColorStop(0,'#7f44351a');shadow.addColorStop(1,'#7f443500');rect(-70,-80,140,150,shadow);
  for(let d of [-1,1]){let gx=d*35, gy=22;let blush=c.createRadialGradient(gx,gy,0,gx,gy,17);blush.addColorStop(0,shy?'#dc765b90':'#d77d602f');blush.addColorStop(1,'#d77d6000');rect(gx-19,gy-19,38,38,blush)}
  c.restore();
  // Hairline and crown are individual silhouettes, then clipped pencil-like directional strands.
  const crowns={
   messy:'M-59 -1Q-72 -25 -64 -48Q-54 -72 -31 -71Q-40 -82 -25 -80Q-9 -85 6 -75Q24 -89 39 -78Q62 -79 65 -55Q74 -29 58 4L50 -24Q40 -31 31 -43Q7 -25 -13 -38Q-28 -23 -43 -34L-53 -7Z',
   sidepart:'M-60 3Q-71 -26 -63 -51Q-53 -78 -16 -77Q26 -85 51 -64Q69 -48 62 -14L55 8L49 -22Q28 -25 9 -51Q-15 -21 -49 -25L-53 3Z',
   swept:'M-59 0Q-76 -29 -55 -59Q-34 -87 -3 -80Q37 -91 61 -56Q73 -33 60 1L52 -21Q27 -18 -5 -49Q-30 -15 -49 -25Z',
   ponytail:'M-59 5Q-70 -30 -59 -54Q-41 -79 -3 -77Q38 -80 59 -54Q70 -29 60 4L52 -13Q29 -19 13 -45Q-8 -22 -44 -26L-53 5Z',
   bob:'M-62 8Q-69 -37 -56 -59Q-41 -81 1 -80Q45 -82 59 -57Q70 -30 63 11L53 -20Q35 -13 25 -26Q13 -17 4 -27Q-8 -16 -20 -27Q-32 -17 -49 -29L-54 7Z',
   braid:'M-60 4Q-73 -30 -55 -59Q-35 -81 1 -79Q39 -80 58 -56Q69 -35 62 5L52 -17Q42 -17 30 -35Q8 -24 -10 -39Q-24 -20 -48 -22L-54 4Z',
   long:'M-60 3Q-73 -24 -58 -59Q-35 -77 0 -77Q39 -78 60 -55Q70 -30 62 8L51 -15Q23 -18 4 -46Q-13 -23 -48 -25L-54 5Z',
   bun:'M-59 2Q-73 -31 -55 -57Q-33 -79 0 -77Q39 -79 57 -53Q67 -30 60 4L50 -19Q19 -27 0 -52Q-26 -29 -49 -25Z',
   double_bun:'M-61 4Q-73 -31 -56 -57Q-38 -79 0 -76Q38 -80 56 -57Q70 -32 62 3L50 -19Q30 -16 19 -32Q5 -17 -9 -31Q-28 -17 -48 -24Z',
   crop:'M-58 0Q-69 -29 -57 -52Q-40 -74 -2 -75Q34 -75 54 -53Q65 -35 59 0L50 -25Q0 -44 -48 -26Z',
   buzzcut:'M-56 -3Q-63 -29 -49 -53Q-29 -69 0 -69Q31 -69 50 -53Q64 -30 57 -3L49 -27Q0 -46 -49 -27Z',
   pixie:'M-59 2Q-73 -40 -52 -61Q-33 -83 -13 -74L-7 -84Q33 -80 55 -59Q73 -31 59 5L51 -24L32 -28L38 -43Q9 -23 -11 -31Q-27 -20 -48 -30Z',
   spiky:'M-60 0L-69 -37L-57 -43L-55 -66L-36 -62L-23 -82L-8 -66L12 -86L23 -64L43 -78L48 -56L65 -49L62 -4L52 -25L34 -37L20 -27L8 -42L-11 -29L-29 -41L-50 -26Z',
   mohawk:'M-57 -7Q-62 -28 -49 -47L-29 -46L-24 -76L-8 -69L0 -96L15 -70L30 -78L39 -45Q60 -38 58 -7L46 -28Q0 -43 -48 -27Z',
   cap:'M-60 1Q-72 -40 -48 -61Q-19 -76 15 -72Q63 -73 65 -28L59 0L48 -30Q0 -43 -49 -28Z'
  };
  let crown=crowns[hs]||crowns.sidepart;
  if(hs!=='bald'&&hs!=='curls'){
   path(crown,hairFill,hairEdge,4);
   c.save();c.clip(new Path2D(crown));
   // Fine, layered curved strands; rooted in different directions by haircut.
   for(let i=0;i<21;i++){let x=-65+i*6.4, root=hs==='sidepart'||hs==='swept'?-14:4, direction=x<root?-1:1;
    let endY=-5-20*abs((x-root)/70);if(hs==='buzzcut'||hs==='crop')endY=-27;
    path('M'+(root+(x-root)*.22)+' '+(-82+abs(x-root)*.16)+'C'+(x+direction*19)+' -73 '+(x+direction*9)+' -38 '+x+' '+endY,null,shade(dark,i%5===0?.16:i%3===0?.08:-.05),i%5===0?1.5:.8);
   }
   path('M-48 -53Q-24 -74 8 -66M20 -67Q41 -61 53 -43',null,shade(dark,.26),2.3);
   c.restore();
  }else if(hs==='curls'){
   oval(0,-48,57,29,hairFill,hairEdge,4);
   for(let i=0;i<11;i++){let x=-54+i*10.8,y=-32-24*sin(i*PI/10);oval(x,y,12,14,hairFill,hairEdge,2);path('M'+(x-7)+' '+(y-3)+'q6 -12 13 -3',null,shade(dark,.28),1.5)}
  }
  if(hs==='braid'){at(-49,19,()=>{for(let i=0;i<6;i++){let x=-i*1.8,y=i*12;oval(x-4,y,11,9,hairFill,hairEdge,2,-.45);oval(x+4,y+5,10,8,hairFill,hairEdge,2,.48);path('M'+(x-8)+' '+(y-3)+'q7 -4 11 2',null,shade(dark,.3),1.5)}rect(-22,66,19,6,'#709b91',3,hairEdge,1.4);path('M-21 72Q-35 88 -13 92Q2 84 -4 72Z',hairFill,hairEdge,2)},.04*sin(t*2+phase))}
  if(hs==='cap'){path('M-60 -39Q-66 -76 0 -78Q60 -76 61 -39Z','#607b86',hairEdge,3);path('M-5 -40Q53 -45 79 -26Q48 -22 -7 -31Z','#42616b',hairEdge,3);path('M-35 -61Q4 -73 33 -59',null,'#a0babe',2)}
  if(hs==='bald'&&elder){for(let d of [-1,1])path('M'+d*53+' -36q'+d*5+' 12 0 21',null,dark,4)}
  if(q.accessory==='headband'){path('M-54 -37Q-2 -83 54 -37',null,'#c58f55',6)}
  // Expressive, modest-sized almond/rounded eye openings; aligned pupils.
  const blink=abs((t+phase+.65)%3.15-1.49)<.075;
  const gaze=.65+sin(t*.85+phase)*.55, spacing=identity.spacing;
  for(let d of [-1,1]){
   at(d*spacing,identity.eyeY,()=>{
    let w={round:12,almond:13,soft:12,small:10.8,large:13,narrow:12.5,droopy:11.8,bright:12.6}[q.eyes]||12;
    let h={round:8.5,almond:7.8,soft:8,small:7.0,large:8.8,narrow:6.5,droopy:7.2,bright:8.4}[q.eyes]||8;
    w*=identity.eyeW;h*=identity.eyeH;
    if(wow){w*=1.06;h*=1.17}if(mature)h*=elder?.74:.90;
    const closed=blink||q.action==='sleep'||mood==='sleepy'||laugh||mood==='relieved'||(crying&&sin(t*5)>.28);
    if(closed)path(sad?'M-'+w+' 0Q0 6 '+w+' 0':'M-'+w+' 1Q0 -10 '+w+' 1',null,edge,2.8);
    else {
      const eye='M-'+w+' 1C-'+(w*.90)+' -'+(h*.75)+' -'+(w*.49)+' -'+h+' 0 -'+h+'C'+(w*.56)+' -'+h+' '+(w*.9)+' -'+(h*.5)+' '+w+' 1Q'+(w*.4)+' '+h+' 0 '+(h*.8)+'Q-'+(w*.65)+' '+(h*.7)+' -'+w+' 1Z';
      path(eye,'#fff9ee',edge,1.6);
      c.save();c.clip(new Path2D(eye));
      oval(gaze,0,4.7,h*.83,grad(0,-h,0,h,'#49362b','#8d6544','#51382b'),edge,.65);oval(gaze+.25,-.25,2.6,h*.49,'#2d2624');oval(gaze-1.5,-h*.32,1.6,1.6,'#fff5e4');c.restore();
      path('M-'+w+' 1C-'+(w*.90)+' -'+(h*.75)+' -'+(w*.49)+' -'+h+' 0 -'+h+'C'+(w*.56)+' -'+h+' '+(w*.9)+' -'+(h*.5)+' '+w+' 1',null,edge,girl?2.25:1.9);
      if(girl)line(d*w*.82,-h*.35,d*(w+2),-h*.75,edge,1.7);
    }
    const browY=-h-10-(wow?3:0), angle=d*(angry?-.28:sad?.17:.025),bw=identity.browW;
    at(0,browY,()=>path('M-'+bw+' 1Q0 '+identity.browArch+' '+bw+' 0',null,shade(dark,-.11),identity.brow),angle);
    if(elder){path('M-11 11Q0 15 11 10',null,shade(skin,-.29),1.4);line(d*13,5,d*17,8,shade(skin,-.24),1.2)}
    if(crying){let drop=(t*1.15+phase+d*.2+10)%1,dy=11+drop*26;path('M1 8Q4 15 2 '+dy,null,'#8cc3d7c8',2.2);oval(2,dy,2.5,4.3,'#a5d8e9','#6da9c0',.7)}
   },d*identity.tilt)
  }
  // Small nose, restrained mouth and cheek contours; mouth uses audio-driven amplitude.
  const noseInk=shade(skin,-.31);
  if(identity.nose==='bridge'){path('M2 1Q-1 7 -2 12Q1 15 7 12',null,noseInk,2.0);path('M-2 14Q1 16 5 14',null,shade(skin,-.25),.9)}
  else if(identity.nose==='button'){path('M1 5Q-2 11 2 12Q5 13 8 10',null,noseInk,1.7);oval(3,9,2.8,1.8,shade(skin,.13))}
  else if(identity.nose==='wide'){path('M4 1Q-1 10 -6 13Q-7 18 0 18Q5 21 11 17Q17 18 18 13',null,noseInk,1.9);oval(0,16,2.1,1.2,noseInk);oval(11,16,2.1,1.2,noseInk)}
  else if(identity.nose==='long'){path('M5 -6Q1 8 1 17Q5 20 12 16',null,noseInk,1.9)}
  else if(identity.nose==='round'){path('M4 2Q-3 12 2 15Q7 19 13 13',null,noseInk,1.8)}
  else path('M4 4Q1 11 7 12Q10 12 11 10',null,noseInk,1.6);
  if(elder){for(let d of [-1,1]){path('M'+(3+d*11)+' 22Q'+(3+d*14)+' 28 '+(3+d*15)+' 35',null,shade(skin,-.26),1.25)}path('M-12 -31Q0 -34 12 -31',null,shade(skin,-.24),1.2)}
  if(q.mustache){path('M4 21Q-7 13 -14 24Q-3 26 4 23Q10 27 22 23Q13 13 4 21Z',dark,edge,1.1)}
  const amp=talk?power:0;
  at(1,identity.nose==='long'?34:30,()=>{
    if(wow&&!talk)oval(0,1,5,6,'#583c35',edge,1.8);
    else if(crying||sad||angry){if(amp>.25||crying){path('M-10 3Q0 -5 10 3Q0 9 -10 3Z','#63423b',edge,1.8)}else path('M-10 3Q0 -2 10 3',null,edge,2.5)}
    else if(laugh||amp>.18){let h=laugh?11:4+amp*6;path('M-12 -3Q0 1 12 -3Q10 '+h+' 0 '+h+'Q-10 '+h+' -12 -3Z','#49302e',edge,1.7);path('M-10 -2Q0 1 10 -2L8 2Q0 4 -8 2Z','#fff2da');if(h>7)oval(0,h-2,5,2.6,'#c77b70')}
    else if(mood==='calm'||mood==='serious')path('M-8 1Q0 1 8 0',null,edge,2.3);
    else {path('M-11 -1Q0 8 11 -1',null,edge,2.3);if(identity.lip)path('M-5 4Q0 6 5 4',null,shade(skin,-.18),1.1)}
  },0,identity.mouthW,1);
  if(q.glasses){for(let d of [-1,1]){let x=d*spacing,y=identity.eyeY;
    if(q.faceProfile==='roundish')oval(x,y,16,14,'#faffff15',edge,2.7);else rect(x-15,y-12,30,24,'#faffff15',6,edge,2.7);
    line(x+d*15,y-4,d*53,y-4,edge,2)}line(-spacing+15,identity.eyeY-4,spacing-15,identity.eyeY-4,edge,2)}
  if(q.accessory==='earrings'){for(let d of [-1,1])oval(d*57,13,5,7,'#dfa747',edge,1.5)}
 },hinge,identity.headX,identity.headY)
}
