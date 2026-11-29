import ctypes as c, numpy as np, os, sys, json
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless'
E=c.CDLL('libEGL.so.1');P=c.c_void_p;I=c.c_int;U=c.c_uint;F=c.c_float;B=c.c_ubyte

def egl(n,r,args):
 f=getattr(E,n);f.restype=r;f.argtypes=args;return f
D=egl('eglGetDisplay',P,[P])(None); a=I();b=I();assert egl('eglInitialize',U,[P,P,P])(D,c.byref(a),c.byref(b)),hex(E.eglGetError());print('EGL',a.value,b.value)
assert egl('eglBindAPI',U,[U])(0x30A0)
attrs=(I*13)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038);config=P();count=I();assert egl('eglChooseConfig',U,[P,P,P,I,P])(D,attrs,c.byref(config),1,c.byref(count)) and count.value
W,H=(640,1100) if sys.argv[1].endswith("-p") else (1280,800)
surface=egl('eglCreatePbufferSurface',P,[P,P,P])(D,config,(I*5)(0x3057,W,0x3056,H,0x3038));context=egl('eglCreateContext',P,[P,P,P,P])(D,config,None,(I*3)(0x3098,3,0x3038));assert surface and context,hex(E.eglGetError());assert egl('eglMakeCurrent',U,[P,P,P,P])(D,surface,surface,context)
get=egl('eglGetProcAddress',P,[c.c_char_p]);defn={}
def gl(n,r,*args):
 f=c.CFUNCTYPE(r,*args)(get(n.encode()));return f
print(gl('glGetString',c.c_char_p,U)(0x1F01))
program=gl('glCreateProgram',U)()
for typ,n in [(0x8B31,'vs'),(0x8B30,'fs')]:
 sh=gl('glCreateShader',U,U)(typ);source=c.c_char_p(open('/tmp/anomaly-'+n+'.glsl','rb').read());gl('glShaderSource',None,U,I,P,P)(sh,1,c.byref(source),None);gl('glCompileShader',None,U)(sh);ok=I();gl('glGetShaderiv',None,U,U,P)(sh,0x8B81,c.byref(ok));log=c.create_string_buffer(4096);gl('glGetShaderInfoLog',None,U,I,P,P)(sh,4096,None,log);assert ok.value,log.value;gl('glAttachShader',None,U,U)(program,sh)
gl('glLinkProgram',None,U)(program);ok=I();gl('glGetProgramiv',None,U,U,P)(program,0x8B82,c.byref(ok));assert ok.value;gl('glUseProgram',None,U)(program)
v=np.fromfile('/tmp/anomaly-vertices.bin',dtype=np.float32);print('Triangles',v.size//30);vao=U();buf=U();gl('glGenVertexArrays',None,I,P)(1,c.byref(vao));gl('glBindVertexArray',None,U)(vao);gl('glGenBuffers',None,I,P)(1,c.byref(buf));gl('glBindBuffer',None,U,U)(0x8892,buf);gl('glBufferData',None,U,c.c_ssize_t,P,U)(0x8892,v.nbytes,v.ctypes.data,0x88E4)
for i,size,off in [(0,3,0),(1,3,12),(2,4,24)]:
 gl('glEnableVertexAttribArray',None,U)(i);gl('glVertexAttribPointer',None,U,I,U,B,I,P)(i,size,0x1406,0,40,off)
# Static light-space depth pass, identical shader and texture format to browser.
sp=gl('glCreateProgram',U)()
for typ,n in [(0x8B31,'shadowVS'),(0x8B30,'shadowFS')]:
 sh=gl('glCreateShader',U,U)(typ);source=c.c_char_p(open('/tmp/anomaly-'+n+'.glsl','rb').read());gl('glShaderSource',None,U,I,P,P)(sh,1,c.byref(source),None);gl('glCompileShader',None,U)(sh);ok=I();gl('glGetShaderiv',None,U,U,P)(sh,0x8B81,c.byref(ok));assert ok.value;gl('glAttachShader',None,U,U)(sp,sh)
gl('glLinkProgram',None,U)(sp);ok=I();gl('glGetProgramiv',None,U,U,P)(sp,0x8B82,c.byref(ok));assert ok.value
tex=U();fb=U();gl('glGenTextures',None,I,P)(1,c.byref(tex));gl('glBindTexture',None,U,U)(0x0DE1,tex);gl('glTexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x81A6,1536,1536,0,0x1902,0x1405,None)
for name,value in [(0x2801,0x2600),(0x2800,0x2600),(0x2802,0x812F),(0x2803,0x812F)]:gl('glTexParameteri',None,U,U,I)(0x0DE1,name,value)
gl('glGenFramebuffers',None,I,P)(1,c.byref(fb));gl('glBindFramebuffer',None,U,U)(0x8D40,fb);gl('glFramebufferTexture2D',None,U,U,U,U,I)(0x8D40,0x8D00,0x0DE1,tex,0);none=U(0);gl('glDrawBuffers',None,I,P)(1,c.byref(none));gl('glReadBuffer',None,U)(0);assert gl('glCheckFramebufferStatus',U,U)(0x8D40)==0x8CD5
light=np.fromfile('/tmp/anomaly-light.bin',dtype=np.float32);loc=gl('glGetUniformLocation',I,U,c.c_char_p);gl('glUseProgram',None,U)(sp);gl('glUniformMatrix4fv',None,I,I,B,P)(loc(sp,b'vp'),1,0,light.ctypes.data);gl('glViewport',None,I,I,I,I)(0,0,1536,1536);gl('glEnable',None,U)(0x0B71);gl('glClear',None,U)(0x0100);gl('glDrawArrays',None,U,I,I)(4,0,v.size//10);gl('glBindFramebuffer',None,U,U)(0x8D40,0);gl('glUseProgram',None,U)(program);gl('glUniformMatrix4fv',None,I,I,B,P)(loc(program,b'lightVP'),1,0,light.ctypes.data);gl('glUniform1i',None,I,I)(loc(program,b'depthMap'),0)
loc=gl('glGetUniformLocation',I,U,c.c_char_p);vp=np.fromfile('/tmp/anomaly-vp.bin',dtype=np.float32);eye=np.array(json.loads(sys.argv[2])[:3],np.float32);gl('glUniformMatrix4fv',None,I,I,B,P)(loc(program,b'vp'),1,0,vp.ctypes.data);gl('glUniform3fv',None,I,I,P)(loc(program,b'eye'),1,eye.ctypes.data);gl('glViewport',None,I,I,I,I)(0,0,W,H);gl('glEnable',None,U)(0x0B71);gl('glClearColor',None,F,F,F,F)(.07,.075,.07,1);gl('glClear',None,U)(0x4000|0x0100);gl('glDrawArrays',None,U,I,I)(4,0,v.size//10);gl('glFinish',None)();pixels=np.zeros((H,W,4),np.uint8);gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,pixels.ctypes.data);Image.fromarray(pixels[::-1,:,:3]).save(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'chamber-'+sys.argv[1]+'.webp'),quality=77);print('Rendered',pixels.mean())
