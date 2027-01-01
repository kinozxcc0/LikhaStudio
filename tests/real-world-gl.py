import ctypes as C, os, re, math
import numpy as np
from PIL import Image
from pathlib import Path
os.environ['EGL_PLATFORM']='surfaceless';os.environ['LIBGL_ALWAYS_SOFTWARE']='1'
egl=C.CDLL('libEGL.so.1');g=C.CDLL('libGLESv2.so.2')
I=C.c_int;U=C.c_uint;F=C.c_float;P=C.c_void_p;B=C.c_ubyte
def bind(lib,name,args,restype=None):
 f=getattr(lib,name);f.argtypes=args;f.restype=restype;return f
def E(n,a,r=None):return bind(egl,n,a,r)
def G(n,a,r=None):return bind(g,n,a,r)
d=E('eglGetDisplay',[P],P)(None);maj=I();mi=I();assert E('eglInitialize',[P,C.POINTER(I),C.POINTER(I)],U)(d,C.byref(maj),C.byref(mi));assert E('eglBindAPI',[U],U)(0x30A0)
cfg=P();n=I();attrs=(I*15)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,16,0x3038);assert E('eglChooseConfig',[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)],U)(d,attrs,C.byref(cfg),1,C.byref(n)) and n.value
W,H=(1740,1920) if os.environ.get("FULL_SIZE")=="1" else (870,960) if os.environ.get("PREVIEW_SIZE")=="1" else (435,480)
surf=E('eglCreatePbufferSurface',[P,P,C.POINTER(I)],P)(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=E('eglCreateContext',[P,P,P,C.POINTER(I)],P)(d,cfg,None,(I*3)(0x3098,2,0x3038));assert E('eglMakeCurrent',[P,P,P,P],U)(d,surf,surf,ctx)
import sys,json
root=Path(__file__).resolve().parent.parent
source=(root/'engine/real-world.js').read_text()
mesh=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
def prog(v,f):
 p=G('glCreateProgram',[],U)()
 for typ,key in [(0x8B31,v),(0x8B30,f)]:
  sh=G('glCreateShader',[U],U)(typ);ss=C.c_char_p(re.search(r'const '+key+r'=`(.*?)`;',source,re.S).group(1).encode())
  G('glShaderSource',[U,I,C.POINTER(C.c_char_p),P])(sh,1,C.byref(ss),None);G('glCompileShader',[U])(sh)
  status=I();G('glGetShaderiv',[U,U,C.POINTER(I)])(sh,0x8B81,C.byref(status))
  if not status.value:
   log=C.create_string_buffer(4096);G('glGetShaderInfoLog',[U,I,P,P])(sh,4096,None,log);raise Exception(key+str(log.value))
  G('glAttachShader',[U,U])(p,sh)
 G('glLinkProgram',[U])(p);status=I();G('glGetProgramiv',[U,U,C.POINTER(I)])(p,0x8B82,C.byref(status));assert status.value
 return p
lit=prog('VERT','FRAG');shadow=prog('DEPTHV','DEPTHF');print('PASS compile/link world and shadow shaders',flush=True)
def gen(n):
 x=U();G(n,[I,C.POINTER(U)])(1,C.byref(x));return x
buf=gen('glGenBuffers');tex=gen('glGenTextures');dt=gen('glGenTextures');fb=gen('glGenFramebuffers');rb=gen('glGenRenderbuffers');rt=gen('glGenTextures');rf=gen('glGenFramebuffers');rd=gen('glGenRenderbuffers')
def bindtex(t,filter):
 G('glBindTexture',[U,U])(0x0DE1,t)
 for a,b in [(0x2801,filter),(0x2800,filter),(0x2802,0x812F),(0x2803,0x812F)]:G('glTexParameteri',[U,U,I])(0x0DE1,a,b)
bindtex(dt,0x2600);G('glTexImage2D',[U,I,I,I,I,I,U,U,P])(0x0DE1,0,0x1908,1024,1024,0,0x1908,0x1401,None)
G('glBindFramebuffer',[U,U])(0x8D40,fb);G('glFramebufferTexture2D',[U,U,U,U,I])(0x8D40,0x8CE0,0x0DE1,dt,0)
G('glBindRenderbuffer',[U,U])(0x8D41,rb);G('glRenderbufferStorage',[U,U,I,I])(0x8D41,0x81A5,1024,1024);G('glFramebufferRenderbuffer',[U,U,U,U])(0x8D40,0x8D00,0x8D41,rb)
assert G('glCheckFramebufferStatus',[U],U)(0x8D40)==0x8CD5
bindtex(rt,0x2601);G('glTexImage2D',[U,I,I,I,I,I,U,U,P])(0x0DE1,0,0x1908,W,H,0,0x1908,0x1401,None)
G('glBindFramebuffer',[U,U])(0x8D40,rf);G('glFramebufferTexture2D',[U,U,U,U,I])(0x8D40,0x8CE0,0x0DE1,rt,0)
G('glBindRenderbuffer',[U,U])(0x8D41,rd);G('glRenderbufferStorage',[U,U,I,I])(0x8D41,0x81A5,W,H);G('glFramebufferRenderbuffer',[U,U,U,U])(0x8D40,0x8D00,0x8D41,rd)
assert G('glCheckFramebufferStatus',[U],U)(0x8D40)==0x8CD5

def loc(p,n):return G('glGetUniformLocation',[U,C.c_char_p],I)(p,n.encode())
def vec(p,n,x):G('glUniform3f',[I,F,F,F])(loc(p,n),*x)
def num(p,n,x):G('glUniform1f',[I,F])(loc(p,n),x)
def attr(p,n,size,ofs):
 a=G('glGetAttribLocation',[U,C.c_char_p],I)(p,n.encode())
 if a>=0:G('glEnableVertexAttribArray',[U])(a);G('glVertexAttribPointer',[U,I,U,B,I,P])(a,size,0x1406,0,48,P(ofs*4))
def norm(v):return v/np.linalg.norm(v)
L=norm(np.array([-.62,.69,-.67]));right=norm(np.cross([0,1,0],L));up=norm(np.cross(L,right))
def light(p):
 vec(p,'uL',L);vec(p,'uRight',right);vec(p,'uUp',up)
def clear(r,g,b,a):
 G('glClearColor',[F,F,F,F])(r,g,b,a);G('glClear',[U])(0x4100)
G('glEnable',[U])(0x0B71);G('glDepthFunc',[U])(0x0203)
sky_mode=os.environ.get('PARK_SUN','day')
sun_angles={'dawn':[-.52,.35,.85],'day':[-.32,.69*1.25,.85],'afternoon':[.48,.55,.85],'evening':[.56,.32,.85],'night':[.42,.72,.85],'cloudy':[-.32,.76,.85]}
for file in sorted(mesh.glob('*.bin')):
 if os.environ.get('ONLY_SCENE') and file.stem!=os.environ['ONLY_SCENE']:continue
 name=file.stem;inside=name.split('-')[0] in ['library','kitchen','gym','classroom','office','school_hall','church','community_center','computer_lab','science_lab','workshop','observatory','karinderya','grocery','bakery','cafe','restaurant','bookstore','hardware_store','convenience_store','pharmacy','bedroom','living_room','laundry','clinic','hospital_ward','hospital_corridor','airport','underwater'];L=norm(np.array([-.62,.69,-.67] if inside else sun_angles[sky_mode]));right=norm(np.cross([0,1,0],L));up=norm(np.cross(L,right));data=np.fromfile(file,np.float32);info=json.loads((mesh/(name+'.json')).read_text());solid,count=info['solid'],info['count'];assert len(data)==count*12
 if count==0:
  print('PASS intentionally empty automatic foreground',name,flush=True);continue
 G('glBindBuffer',[U,U])(0x8892,buf);G('glBufferData',[U,C.c_ssize_t,P,U])(0x8892,data.nbytes,data.ctypes.data,0x88E0)
 G('glDisable',[U])(0x0BE2);G('glBindFramebuffer',[U,U])(0x8D40,fb);G('glViewport',[I,I,I,I])(0,0,1024,1024);clear(1,1,1,1);G('glUseProgram',[U])(shadow);light(shadow);attr(shadow,'aP',3,0);G('glDrawArrays',[U,I,I])(4,0,info['casters'])
 G('glBindFramebuffer',[U,U])(0x8D40,0);G('glViewport',[I,I,I,I])(0,0,W,H);clear(0,0,0,0);G('glUseProgram',[U])(lit);light(lit)
 for n,size,offset in [('aP',3,0),('aN',3,3),('aC',3,6),('aM',1,9),('aUV',2,10)]:attr(lit,n,size,offset)
 for n,col in ([('uSky','2e8da8'),('uHorizon','4caeaf'),('uSun','b6f4ed')] if name.startswith('underwater') else [('uSky','327fc2'),('uHorizon','d6eee6'),('uSun','fff8dc')]):vec(lit,n,[int(col[i:i+2],16)/255 for i in (0,2,4)])
 for n,v in [('uNight',float(sky_mode=='night')),('uCloud',.94 if sky_mode=='cloudy' else 0),('uInside',int(inside)),('uTime',0),('uMirror',0),('uWet',.8 if name=='city' else 0),('uHasReflection',0)]:num(lit,n,v)
 G('glActiveTexture',[U])(0x84C0);G('glBindTexture',[U,U])(0x0DE1,dt);G('glUniform1i',[I,I])(loc(lit,'uShadow'),0)
 G('glActiveTexture',[U])(0x84C1);bindtex(tex,0x2601);image=np.array(Image.open(mesh/(name+'-atlas.png')).convert('RGBA'));G('glTexImage2D',[U,I,I,I,I,I,U,U,P])(0x0DE1,0,0x1908,1024,1024,0,0x1908,0x1401,image.ctypes.data);G('glUniform1i',[I,I])(loc(lit,'uAtlas'),1)
 G('glUniform2f',[I,F,F])(loc(lit,'uResolution'),W,H)
 G('glActiveTexture',[U])(0x84C2);G('glUniform1i',[I,I])(loc(lit,'uReflection'),2);bindtex(tex,0x2601)
 has_reflection=name in ['beach','lake','coast','riverside','waterfall','fishing_dock','city']
 if has_reflection:
  G('glBindFramebuffer',[U,U])(0x8D40,rf);clear(0,0,0,0);num(lit,'uMirror',1);G('glDrawArrays',[U,I,I])(4,0,solid)
  refl=np.empty((H,W,4),np.uint8);G('glReadPixels',[I,I,I,I,U,U,P])(0,0,W,H,0x1908,0x1401,refl.ctypes.data);assert G('glGetError',[],U)()==0;assert np.count_nonzero(refl[:,:,3])>50
  Image.fromarray(np.flipud(refl).copy()).save(out/(name+'-reflection.png'));print('PASS planar mirrored geometry',name,flush=True)
  G('glBindFramebuffer',[U,U])(0x8D40,0);num(lit,'uMirror',0);num(lit,'uHasReflection',1)
 bindtex(rt,0x2601)
 G('glDrawArrays',[U,I,I])(4,0,solid);G('glEnable',[U])(0x0BE2);G('glBlendFunc',[U,U])(0x0302,0x0303);G('glDrawArrays',[U,I,I])(4,solid,count-solid)
 pix=np.empty((H,W,4),np.uint8);G('glReadPixels',[I,I,I,I,U,U,P])(0,0,W,H,0x1908,0x1401,pix.ctypes.data);assert G('glGetError',[],U)()==0;assert np.count_nonzero(pix[:,:,3])>50
 Image.fromarray(np.flipud(pix).copy()).save(out/(name+'.png'));print('PASS native GLES render',name,solid,count,flush=True)
