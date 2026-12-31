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
cfg=P();n=I();attrs=(I*11)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3038);assert E('eglChooseConfig',[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)],U)(d,attrs,C.byref(cfg),1,C.byref(n)) and n.value
W,H=480,854
surf=E('eglCreatePbufferSurface',[P,P,C.POINTER(I)],P)(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=E('eglCreateContext',[P,P,P,C.POINTER(I)],P)(d,cfg,None,(I*3)(0x3098,2,0x3038));assert E('eglMakeCurrent',[P,P,P,P],U)(d,surf,surf,ctx)
root=Path(__file__).resolve().parent.parent
source=(root/'engine/sky-dome.js').read_text()
output=root/'tests'/'sky-rendered';output.mkdir(exist_ok=True)
prog=G('glCreateProgram',[],U)()
for typ,key in [(0x8B31,'SKY_VERTEX'),(0x8B30,'SKY_FRAGMENT')]:
 shader=G('glCreateShader',[U],U)(typ)
 ss=C.c_char_p(re.search(r'const '+key+r'=`(.*?)`;',source,re.S).group(1).encode())
 G('glShaderSource',[U,I,C.POINTER(C.c_char_p),P])(shader,1,C.byref(ss),None);G('glCompileShader',[U])(shader)
 status=I();G('glGetShaderiv',[U,U,C.POINTER(I)])(shader,0x8B81,C.byref(status))
 if not status.value:
  buf=C.create_string_buffer(4096);G('glGetShaderInfoLog',[U,I,P,P])(shader,4096,None,buf);raise Exception(buf.value)
 G('glAttachShader',[U,U])(prog,shader)
G('glLinkProgram',[U])(prog);status=I();G('glGetProgramiv',[U,U,C.POINTER(I)])(prog,0x8B82,C.byref(status));assert status.value
G('glUseProgram',[U])(prog)
pts=[];idx=[]
for r in range(25):
 for j in range(49):
  phi=r/24*math.pi;a=j/48*math.tau;pts.extend([math.sin(phi)*math.sin(a),math.cos(phi),math.sin(phi)*math.cos(a)])
for r in range(24):
 for j in range(48):
  a=r*49+j;b=a+49;idx.extend([a,a+1,b,a+1,b+1,b])
for typ,data in [(34962,np.array(pts,np.float32)),(34963,np.array(idx,np.uint16))]:
 b=U();G('glGenBuffers',[I,C.POINTER(U)])(1,C.byref(b));G('glBindBuffer',[U,U])(typ,b);G('glBufferData',[U,C.c_ssize_t,P,U])(typ,data.nbytes,data.ctypes.data,35044)
a=G('glGetAttribLocation',[U,C.c_char_p],I)(prog,b'aPosition');G('glEnableVertexAttribArray',[U])(a);G('glVertexAttribPointer',[U,I,U,B,I,P])(a,3,5126,0,0,None)
loc=lambda n:G('glGetUniformLocation',[U,C.c_char_p],I)(prog,n.encode())
G('glViewport',[I,I,I,I])(0,0,W,H);G('glEnable',[U])(0x0B44);G('glCullFace',[U])(0x0404);G('glFrontFace',[U])(0x0901)
for name,pal,night,side,elev,cover,blend in [('day',['327fc2','80c8ed','d6eee6','fff8dc'],0,-1,.69,.26,0),('dawn',['526a9e','dfa3ac','ffd1a0','ffe2ad'],0,-1,.18,.26,0),('afternoon',['5296cd','a7d8e3','f6d5a1','ffe7a7'],0,1,.39,.26,0),('evening',['394e83','ba7f94','f8bc84','ffd6a1'],0,1,.13,.26,0),('night',['101a39','273c61','63788b','e8eddd'],1,1,.57,.26,0),('storm',['546175','8192a0','9da9aa','fff8dc'],0,-1,.69,.85,.76)]:
 G('glClearColor',[F,F,F,F])(1,0,1,1);G('glClear',[U])(0x4000)
 for key,v in dict(uAspect=W/H,uYaw=0,uPitch=.22,uTime=3,uCover=cover,uBlend=blend,uNight=night,uSpeed=1).items():G('glUniform1f',[I,F])(loc(key),v)
 for key,hex in zip(['uTop','uMid','uHorizon','uSun'],pal):G('glUniform3f',[I,F,F,F])(loc(key),*(int(hex[i:i+2],16)/255 for i in (0,2,4)))
 G('glUniform2f',[I,F,F])(loc('uLight'),side,elev)
 G('glDrawElements',[U,I,U,P])(4,len(idx),0x1403,None)
 pix=np.empty((H,W,4),np.uint8);G('glReadPixels',[I,I,I,I,U,U,P])(0,0,W,H,0x1908,0x1401,pix.ctypes.data)
 assert not np.any(np.all(pix[:,:,:3]==[255,0,255],axis=-1)), 'Sky sphere coverage failed'
 assert len(np.unique(pix[:,:,:3].reshape(-1,3),axis=0))>100,'Sky gradient missing'
 Image.fromarray(np.flipud(pix).copy()).save(output/('gl-'+name+'.png'));print('PASS actual GLES shader',name)
