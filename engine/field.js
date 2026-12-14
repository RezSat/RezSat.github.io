// A closed parametric tube. Sample the surface in the vertex shader so its
// normals follow deformation without streaming a new mesh from JS each frame.
const vertex = `
precision highp float;
attribute vec2 uv;
uniform float t, phase, spread, zoom;
uniform vec2 pointer;
varying vec3 normal, pos;
varying vec2 st;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 curve(float u,float id){
 float q=3.,p=2.,r=.46,h=.57;
 if(id<-.5){
   float w=.45*sin(t*.4);
   return vec3(1.18*cos(u),.76*sin(2.*u+w),.53*sin(u));
 }
 if(id>.5){q=2.;p=1.;r=.23;h=.83;}
 if(id>1.5){q=5.;p=2.;r=.36;h=.59;}
 if(id>2.5){q=4.;p=1.;r=.19;h=.64;}
 if(id>3.5){q=7.;p=2.;r=.25;h=.48;}
 if(id>4.5){q=3.;p=1.;r=.47;h=.80;}
 float a=u*p, b=u*q+.28*sin(.78*t);
 return vec3((1.+r*cos(b))*vec2(cos(a),sin(a)),h*sin(b));
}
vec3 center(float u){
 return mix(curve(u,floor(phase)),curve(u,ceil(phase)),smoothstep(0.,1.,fract(phase)));
}
vec3 surface(float u,float v){
 vec3 c=center(u);
 vec3 tangent=normalize(center(u+.003)-center(u-.003));
 vec3 a=normalize(cross(tangent,vec3(0.,0.,1.)));
 vec3 b=cross(tangent,a);
 float radius=(.33+.065*sin(4.*u+t)+.032*cos(7.*u-t))*(1.-.38*spread);
 float theta=v+2.*u+.45*sin(3.*u+t);
 vec3 s=c*(1.+spread*.16)+radius*(a*cos(theta)+b*sin(theta))*(1.+.105*sin(3.*v+2.*u-t));
 s.yz=turn(.37+.31*sin(.52*t)+pointer.y)*s.yz;
 s.xz=turn(.44*sin(t*.68)+pointer.x)*s.xz;
 s.xy=turn(.42+t*.19)*s.xy;
 return s;
}
void main(){
 st=uv;
 vec3 s=surface(uv.x,uv.y);
 vec3 du=surface(uv.x+.002,uv.y)-surface(uv.x-.002,uv.y);
 vec3 dv=surface(uv.x,uv.y+.002)-surface(uv.x,uv.y-.002);
 normal=normalize(cross(du,dv));
 pos=s;
 float w=1.-s.z*.115;
 gl_Position=vec4(s.xy*.52*zoom,-s.z*.32,w);
}`
const fragment = `
precision highp float;
varying vec3 normal,pos;
varying vec2 st;
uniform float spread,t;
uniform vec3 tint;
float band(float x,float width,float softness){
 return 1.-smoothstep(width,width+softness,abs(x));
}
void main(){
 vec3 n=normalize(normal);
 vec3 eye=normalize(vec3(-pos.xy*.115,1.));
 if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 float f=pow(1.-abs(dot(n,eye)),3.);
 float v=r.y+.23*r.x+.095*sin(6.*r.x+pos.y*3.);
 float edge=sin(48.*st.y+6.*st.x);
 float slice=sin(st.x*184.+.6*t);
 if(spread>.01 && slice<spread*1.89-1. && edge<.95)discard;
 vec3 steel=vec3(.81,.86,.95);
 vec3 col=vec3(.021,.022,.032);
 col+=steel*(.15+.4*max(0.,r.y))*smoothstep(.04,.85,v);
 col+=steel*(band(v-.59,.065,.19)*.62+band(v-.36,.009,.04)*.94);
 col+=vec3(.97,.98,1.)*(band(r.x+.74,.03,.08)*smoothstep(-.3,.6,r.z)+band(v+.29,.008,.035)*.8);
 col+=steel*(.28*band(v+.5,.08,.18)+.13*band(v-.03,.03,.12));
 float light=clamp(.49+.53*pos.x-.32*pos.y-.45*r.y+.25*sin(3.*pos.y+r.z),0.,1.);
 col=mix(col,col*tint*1.45,light);
 col+=tint*(band(v+.76,.12,.21)*1.32+band(r.x-.63,.04,.16)+.38*band(v,.032,.14));
 col+=tint*pow(max(0.,-r.y),4.);
 col+=f*(.24*steel+.75*tint);
 col*=smoothstep(-1.55,.9,pos.z)*.76+.31;
 col+=steel*pow(max(0.,dot(r,normalize(vec3(-.55,.75,.34)))),38.)*1.5;
 col+=.012*edge+.008*sin(st.x*365.);
 col+=spread*(.24*steel+.7*tint);
 gl_FragColor=vec4(col*.91,1.);
}`
const compact=matchMedia('(pointer:coarse), (max-width:760px)').matches
function gpu(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:!compact,preserveDrawingBuffer:false})
 if(!gl)return
 const program=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type)
   gl.shaderSource(sh,code);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(program,sh)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const points=[],indices=[],U=compact?152:288,V=compact?28:48
 for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
   points.push(i/U*Math.PI*2,j/V*Math.PI*2)
   const k=i*(V+1)+j
   if(i<U&&j<V)indices.push(k,k+1,k+V+1,k+1,k+V+2,k+V+1)
 }
 function bind(target,data){
   gl.bindBuffer(target,gl.createBuffer())
   gl.bufferData(target,data,gl.STATIC_DRAW)
 }
 bind(gl.ARRAY_BUFFER,new Float32Array(points))
 bind(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
 const loc=gl.getAttribLocation(program,'uv')
 gl.enableVertexAttribArray(loc)
 gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.enable(gl.DEPTH_TEST)
 const u={}
 for(const k of ['t','pointer','phase','spread','tint','zoom'])u[k]=gl.getUniformLocation(program,k)
 return s=>{
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   for(const k of ['t','phase','spread','zoom'])gl.uniform1f(u[k],s[k])
   gl.uniform2f(u.pointer,s.x,s.y)
   gl.uniform3fv(u.tint,s.tint)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}

function mountField(signal){
const model=$('.model'),canvas=$('.model canvas'),screenEl=$('.screen'),journey=$('#journey')
const scenes=[...document.querySelectorAll('.name, .copy article')]
const ticks=[...document.querySelectorAll('.meter i')]
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
let previous=-1,settle=0, active=0, pos=0, velocity=0, lastY=scrollY, lastTime=performance.now(), split=false
let targetX=0,targetY=0,drag,inside=true,render,sketch
const state={phase:+document.body.dataset.scene||-1,t:0,x:0,y:0,spread:0,zoom:1,tint:[1,.25,.16]}
function setupGPU(){
 try{render=gpu(canvas)}catch(error){console.warn(error.message);render=null}
}
setupGPU()
canvas.addEventListener('webglcontextlost',e=>{if(signal.aborted)return;e.preventDefault();render=null;refresh()})
canvas.addEventListener('webglcontextrestored',()=>{setupGPU();refresh()})
function resize(){
 const size=Math.min(compact?600:1250,Math.round(model.clientWidth*Math.min(compact?1.25:2,devicePixelRatio)))
 canvas.width=canvas.height=size
 sketch?.resizeCanvas(screenEl.clientWidth,screenEl.clientHeight)
 measure()
}
function color(hex){
 state.tint=hex.match(/../g).map(n=>parseInt(n,16)/255)
 screenEl.style.setProperty('--c','#'+hex)
}
color(screenEl.style.getPropertyValue('--c').slice(1)||'ff4027')
function refresh(){if(sketch&&inside&&!document.hidden&&!sketch.isLooping())sketch.redraw()}
function interval(){return journey?(journey.offsetHeight-screenEl.offsetHeight)/6.6:1}
function measure(){
 const now=performance.now(),dy=scrollY-lastY
 velocity=clamp(dy/Math.max(10,now-lastTime)/3,-1,1)
 lastY=scrollY;lastTime=now
 if(journey){
   pos=clamp(scrollY/interval(),0,6)
   const index=Math.floor(pos+.5001)
   if(dy)settle=Math.min(1,settle+Math.abs(dy)*.045)
   if(index!==active){
     const back=index<active
     active=index
     window.dispatchEvent(new CustomEvent("chapter",{detail:index}))
     color(scenes[index].dataset.color||'ff4027')
     screenEl.classList.toggle('chapter',index>0)
     $('.console output').value='0'+index+' / 06'
     if(!paused&&window.gsap)gsap.fromTo(Array.from(scenes[index].children),{y:back?-34:34,opacity:0},{y:0,opacity:1,duration:.52,stagger:.045,overwrite:true,ease:'power3.out'})
   }
   if(!dy||index!==previous){
   previous=index
   scenes.forEach((node,i)=>{
     node.inert=i!==active
     node.style.visibility=i===active?'visible':'hidden'
     node.style.opacity=1
   })
   }
   ticks.forEach((node,i)=>{
     const d=Math.abs(i-pos*7)
     node.classList.toggle('lit',d<1)
     if(!paused && (d<6||node.style.transform!==''))node.style.transform=d>5?'':'scaleY('+(1+2.5*Math.exp(-d*d/4))+')'
   })
   $('.console .down').href=active===6?'#work':'#chapter-'+(active+1)
 }
 refresh()
}
function travel(i){
 if(i>6)return $('#work').scrollIntoView({behavior:paused?'instant':'smooth'})
 scrollTo({top:Math.max(0,i)*interval(),behavior:paused?'instant':'smooth'})
}
if(journey){
 document.body.classList.add('running')
 $('#prev').onclick=()=>travel(active-1)
 $('#next').onclick=$('.console .down').onclick=e=>{e.preventDefault();travel(active+1)}
 $('.intro .pill').onclick=e=>{e.preventDefault();travel(1)}
 addEventListener('keydown',e=>{
   if(!inside||e.metaKey||e.ctrlKey||e.altKey)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')travel(active+(e.key==='ArrowRight'?1:-1))
 },{signal})
}
model.onpointerdown=e=>{
 drag=[e.clientX,e.clientY,targetX,targetY]
 model.setPointerCapture(e.pointerId)
}
screenEl.onpointermove=e=>{
 if(drag){
   targetX=drag[2]+(e.clientX-drag[0])*.013
   targetY=drag[3]+(e.clientY-drag[1])*.011
 }else if(e.pointerType==='mouse'&&!paused){
   targetX=(e.clientX/innerWidth-.6)*1.35
   targetY=(e.clientY/innerHeight-.5)*.9
 }
 refresh()
}
model.onpointercancel=()=>drag=null
model.onpointerup=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 drag=null
 if(journey&&e.pointerType==='touch'&&Math.abs(dx)>85&&Math.abs(dx)>Math.abs(dy)*1.5)travel(active-Math.sign(dx))
 else if(Math.hypot(dx,dy)<8)$('#explode').click()
}
$('#explode').onclick=e=>{
 split=!split
 e.currentTarget.setAttribute('aria-pressed',split)
 refresh()
}
function running(){
 if(!sketch)return
 if(paused||!inside||document.hidden)sketch.noLoop()
 else sketch.loop()
}
function motion(value){
 paused=value
 document.documentElement.classList.toggle("still",paused)
 const btn=$('#motion')
 btn.textContent=paused?'▶':'Ⅱ'
 btn.title=paused?'Play motion':'Pause motion'
 btn.setAttribute('aria-label',btn.title)
 if(paused){
   window.gsap?.getTweensOf('header>*,.role,.name h1 span,.intro,.inside h1,.detail .copy p,.detail .links,.model,.copy article>*').forEach(t=>t.progress(1))
   window.anime?.running.slice().forEach(a=>a.seek(a.duration))
 }
 running();measure()
}
$('#motion').onclick=()=>motion(!paused)
reduced.addEventListener('change',e=>motion(e.matches),{signal})
const watch=new IntersectionObserver(([entry])=>{
 inside=entry.isIntersecting
 running();refresh()
})
watch.observe(screenEl)
document.addEventListener('visibilitychange',running,{signal})
addEventListener('scroll',measure,{passive:true,signal})
addEventListener('resize',resize,{signal})
resize()
motion(paused)

const glyphs=['λ','∑','0101','fn','→','∇','0xFF','∂','∫','x²','≠','{}','IR','∏','∞','1010','π','f(x)','LLVM','√','∈','Δ']
function space(p){
 let stars=[]
 p.setup=()=>{
   p.pixelDensity(1)
   p.createCanvas(screenEl.clientWidth,screenEl.clientHeight)
   p.frameRate(innerWidth<800?30:45)
   p.randomSeed(42)
   for(let i=0;i<(compact?180:580);i++)stars.push([p.random(6.283),p.random(),p.random(),p.random()])
   sketch=p
   $('.tools').hidden=false
   running()
 }
 p.draw=()=>{
   const dt=Math.min(.065,p.deltaTime*.001)
   if(!paused)state.t+=dt*.95
   const k=paused?1:1-Math.exp(-dt*8)
   state.x+=(targetX-state.x)*k
   state.y+=(targetY-state.y)*k
   velocity*=Math.exp(-dt*4)
   if(performance.now()-lastTime>110)settle*=Math.exp(-dt*8)
   if(paused)settle=0
   const progress=active+(pos-active)*settle
   const portal=paused?0:journey?Math.pow(Math.sin(Math.PI*progress),6)*settle:clamp(scrollY/screenEl.offsetHeight*1.5)
   if(!journey){
     model.style.scale=1+portal*.55
     model.style.opacity=1-portal*.92
   }
   if(journey){
     scenes[active].style.opacity=1-portal*.9
     model.style.setProperty('--warp',portal)
     model.classList.toggle('warping',portal>.005)
   }
   const warp=paused?0:Math.max(portal,Math.abs(velocity))
   if(journey)state.phase=paused?(active===0?0:active===1?-1:active-1):progress<=1?-progress:progress<2?-1+2*(progress-1):progress-1
   state.spread+=((split?.82:0)-state.spread)*k
   const s={...state,x:state.x+(paused?0:progress*Math.PI*2),spread:Math.max(state.spread,portal),zoom:.94+portal*.78}
   if(render)render(s)
   p.clear()
   const ctx=p.drawingContext
   const cx=model.offsetLeft,cy=model.offsetTop,size=model.clientWidth
   const ink=screenEl.style.getPropertyValue('--c')
   ctx.save();ctx.translate(cx,cy)
   ctx.font='13px monospace'
   // On crossing a chapter boundary, a second projection moves from the
   // sculpture centre to the viewport centre. Reverse scroll reverses depth.
   if(warp>.02){
     ctx.save()
     ctx.translate((p.width/2-cx)*portal,(p.height/2-cy)*portal)
     const words=['int main()', '→ LLVM IR', '01001101', 'H(X)', 'x ≠ 1', '∫ f(x) dx', 'SELECT *', 'fn main()', 'let x', 'const', 'async', 'await']
     for(let i=0;i<(compact?24:68);i++){
       const [a,z,b]=stars[i]
       const depth=(z+pos*1.1+state.t*.08)%1
       const rr=depth*depth*Math.max(p.width,p.height)*.85
       const angle=a+pos*1.3
       ctx.save()
       ctx.translate(Math.cos(angle)*rr,Math.sin(angle)*rr)
       ctx.rotate(angle+Math.PI/2)
       ctx.scale(.5+depth*2,.5+depth*2)
       ctx.fillStyle=b>.45?ink:'#fff'
       ctx.globalAlpha=Math.sin(depth*Math.PI)*warp*.85
       ctx.fillText(words[(i%2)+2*Math.max(0,active-1)],0,0)
       ctx.restore()
     }
     ctx.restore()
   }
   for(let i=0;i<stars.length;i++){
     const [a,z,b,h]=stars[i]
     const angle=a+.025*state.t*(b+.3)+(paused?0:pos*.55)
     const rad=(.06+((z+state.t*.006+(paused?0:pos*.75))%1)**2)*Math.max(p.width,p.height)
     const x=Math.cos(angle)*rad,y=Math.sin(angle)*rad
     ctx.fillStyle=i%4? '#f6e7df':ink
     ctx.globalAlpha=(.18+.6*h)*Math.min(1,rad/size*2)*(1-z*.5)
     if(i%5===0&&warp>.11){
       ctx.globalAlpha*=warp
       ctx.fillText(glyphs[i%glyphs.length],x,y)
     }else if(warp>.06){
       ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.5+b
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x*(1+warp*.28),y*(1+warp*.28));ctx.stroke()
     }else ctx.fillRect(x,y,b*1.7+.4,b*1.7+.4)
   }
   if(!render){
     // Draw the curve as a spatial ribbon of hundreds of cross-sections.
     ctx.rotate(.4+s.t*.23+s.x*.55)
     const r=size*.24*s.zoom
     for(let j=0;j<440;j+=compact?2:1){
       const u=j*Math.PI/220,v=u*(3+Math.round(s.phase))+.5*Math.sin(s.t)
       const radius=r*(1+.45*Math.cos(v)),z=Math.sin(v+s.y)
       const x=radius*Math.cos(2*u),y=radius*Math.sin(2*u)
       ctx.globalAlpha=.44+.33*z;ctx.strokeStyle=j%7===0?'white':ink
       ctx.beginPath();ctx.ellipse(x,y,r*(.29+.13*z),r*(.45-.24*s.spread),u*3+s.t,0,6.284);ctx.stroke()
     }
   }
   ctx.restore()
   model.classList.add('live')
 }
}
function start(){
 if(signal.aborted)return
 if(window.p5)sketch=new p5(space,$('.space'))
 else {
   const p={randomSeed(){},random:limit=>Math.random()*(limit||1),pixelDensity(){},frameRate(){},
     createCanvas(w,h){const c=document.createElement('canvas');$('.space').append(c);this.drawingContext=c.getContext('2d');this.resizeCanvas(w,h)},
     resizeCanvas(w,h){this.drawingContext.canvas.width=this.width=w;this.drawingContext.canvas.height=this.height=h},
     clear(){this.drawingContext.clearRect(0,0,this.width,this.height)},
     isLooping(){return !!this.timer},redraw(){this.draw()},deltaTime:33,
     noLoop(){cancelAnimationFrame(this.timer);this.timer=null},
     loop(){
       if(this.timer)return
       let last=performance.now()
       const step=now=>{
         this.timer=requestAnimationFrame(step)
         if(now-last<30)return
         this.deltaTime=now-last
         last=now
         this.draw()
       }
       this.timer=requestAnimationFrame(step)
     }
   }
   space(p);p.setup();p.draw()
 }
}
if(compact||window.p5)start()
else {
 const lib=document.createElement('script')
 lib.src='/v/p5.min.js'
 lib.onload=lib.onerror=start
 document.head.append(lib)
}

 signal.addEventListener('abort',()=>{
   watch.disconnect()
   sketch?.noLoop()
   sketch?.remove?.()
   if(render)canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
 })
 return {travel,scenes,get active(){return active},get pos(){return pos},get sketch(){return sketch},get render(){return render},state,interval,canvas}
}
