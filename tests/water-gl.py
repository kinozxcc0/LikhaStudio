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
W,H=768,208
surf=E('eglCreatePbufferSurface',[P,P,C.POINTER(I)],P)(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=E('eglCreateContext',[P,P,P,C.POINTER(I)],P)(d,cfg,None,(I*3)(0x3098,2,0x3038));assert E('eglMakeCurrent',[P,P,P,P],U)(d,surf,surf,ctx)
import sys,json
root=Path(__file__).resolve().parent.parent
source=(root/'engine/water-surface.js').read_text()
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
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

p=prog('WATER_V','WATER_F');G('glUseProgram',[U])(p)
a=np.array([-1,-1,1,-1,-1,1,1,1],np.float32);b=U();G('glGenBuffers',[I,C.POINTER(U)])(1,C.byref(b));G('glBindBuffer',[U,U])(0x8892,b);G('glBufferData',[U,C.c_ssize_t,P,U])(0x8892,a.nbytes,a.ctypes.data,0x88E4)
at=G('glGetAttribLocation',[U,C.c_char_p],I)(p,b'a');G('glEnableVertexAttribArray',[U])(at);G('glVertexAttribPointer',[U,I,U,B,I,P])(at,2,0x1406,0,0,None)
loc=lambda n:G('glGetUniformLocation',[U,C.c_char_p],I)(p,n.encode())
G('glViewport',[I,I,I,I])(0,0,W,H)
for n,col in [('sky','327fc2'),('horizon','d6eee6'),('sun','fff8dc')]:G('glUniform3f',[I,F,F,F])(loc(n),*(int(col[i:i+2],16)/255 for i in (0,2,4)))
for n,v in dict(cloud=0,night=0,side=-1,elev=.69).items():G('glUniform1f',[I,F])(loc(n),v)
frames=[]
for t in (0.,1.2,2.4):
 G('glUniform1f',[I,F])(loc('t'),t);G('glDrawArrays',[U,I,I])(5,0,4);pix=np.empty((H,W,4),np.uint8);G('glReadPixels',[I,I,I,I,U,U,P])(0,0,W,H,0x1908,0x1401,pix.ctypes.data);assert G('glGetError',[],U)()==0;frames.append(pix);Image.fromarray(np.flipud(pix).copy()).save(out/f'water-{t}.png')
assert np.mean(np.abs(frames[0].astype(float)-frames[1].astype(float)))>.1
print('PASS native GLES water shader compile and time-varying pixels')
