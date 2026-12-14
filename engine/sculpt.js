// Two live studies. All coordinates are projected from model space each frame.
async function mountSculpt(signal){
 const canvas=document.querySelector('.sculpt')
 const ctx=canvas.getContext('2d')
 const portrait=canvas.dataset.form==='portrait'
 const mesh=portrait?await fetch('/engine/geometry.json').then(r=>r.json()):null
 if(signal.aborted)return
 const {sin,cos,PI,pow,abs}=Math
 let x=0,y=0,tx=0,ty=0,pulse=0,t=0
 const size=Math.min(1000,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)))
 canvas.width=canvas.height=size
 const colors=['#1553ff','#40ecff','#fa1d88','#ffd736','#ff4512','#faf5ed','#a2ff29']
 function line(a,b,c,width=1){
   ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 function face(){
   const yaw=.42*sin(t*.76)+.66*x+.21, pitch=.11*sin(t)+y*.34
   const phase=sin(t*.95)*215
   const pts=mesh.vertices.map(([a,b,c])=>{
     const Z=c-3
     const X=a*cos(yaw)+Z*sin(yaw),z=Z*cos(yaw)-a*sin(yaw)
     const Y=-b*cos(pitch)+z*sin(pitch)
     return [X*22,Y*22,z*22]
   })
   const facets=mesh.faces.map(([i,j,k],index)=>{
     const a=pts[i],b=pts[j],c=pts[k]
     return {a,b,c,index,z:a[2]+b[2]+c[2]}
   }).sort((a,b)=>a.z-b.z)
   for(const {a,b,c,index:i} of facets){
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
     const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
     const nz=dx*v-dy*u,nx=dy*w-dz*v,ny=dz*u-dx*w
     const norm=Math.hypot(nx,ny,nz)||1
     const intensity=((-nz*.44+ny*.77+nx*.48)/norm)
     const l=15+72*Math.max(0,intensity)+11*sin(10*intensity+t*.8)
     const offset=Math.exp(-((a[1]-phase)**2)/940)
     const dist=(pulse*1.8+offset)*sin(i*72.1)*.38
     const sx=a[0]*dist,sy=a[1]*dist*.46
     const col=colors[i%7]
     ctx.beginPath()
     ctx.moveTo(a[0]+sx,a[1]+sy);ctx.lineTo(b[0]+sx,b[1]+sy);ctx.lineTo(c[0]+sx,c[1]+sy);ctx.closePath()
     ctx.fillStyle=i%27===0||offset>.74&&i%3===0?col:'hsl(217 14% '+l+'%)'
     ctx.fill()
     ctx.strokeStyle='rgba(186,215,255,.26)';ctx.lineWidth=.56;ctx.stroke()
     if(i%19===0||offset>.6&&i%5===0){
       ctx.fillStyle=col;ctx.globalAlpha=.8
       ctx.fillRect(a[0]+sx,a[1]+sy,4+abs(sin(i))*36,2+i%13)
       ctx.globalAlpha=1
     }
   }
   line([-220,phase],[220,phase],'#64d9ff99')
   for(let i=0;i<78;i++){
     const px=sin(i*267)*175+34*cos(t+i),py=cos(i*58)*184
     const width=15+35*sin(i+t)
     ctx.strokeStyle=i%4?'#b1caff44':colors[i%7];ctx.lineWidth=.65
     ctx.strokeRect(px,py,width,2+i%23)
     if(i%3===0){
       ctx.fillStyle=colors[i%7];ctx.fillRect(px,py,width*.54,2+i%7)
     }
   }
 }
 function bloom(){
   const turn=.22*sin(t*.56)+x*.78+.14
   const open=.84+.13*sin(t*1.36)+pulse*.42
   const tilt=.42+y*.48+.14*cos(t*.74)
   const project=(a,b,z)=>[a,b*cos(tilt)-z*sin(tilt)]
   const petals=[]
   for(let i=0;i<9;i++){
     const angle=i*2.4+turn
     const len=(i<6?195:133)*(1+.09*sin(i*72))
     const curl=.42*sin(i+t*.8)
     function point(u,v){
       const fan=sin(PI*u)**.72
       const along=len*(u*open+.13*sin(PI*u))
       const across=len*.32*fan*v
       const depth=len*(.48*sin(u*PI*.96)+.16*u+.18*fan*v*v+curl*u*v+.08*sin(t+i+u*6)*u)
       const a=angle+u*.27+.16*sin(t*.55+i)
       return project(cos(a)*along-sin(a)*across,sin(a)*along+cos(a)*across,depth)
     }
     petals.push({angle,point,i})
   }
   ctx.globalCompositeOperation='lighter'
   for(const {point,i} of petals){
     const tip=point(1,0)
     const gradient=ctx.createLinearGradient(0,0,...tip)
     gradient.addColorStop(0,'#ff792b93');gradient.addColorStop(.38,'#ff4d0f58')
     gradient.addColorStop(.78,'#ff942375');gradient.addColorStop(1,'#fa28664a')
     for(let k=-44;k<=44;k++){
       ctx.beginPath()
       for(let j=0;j<=38;j++){
         const p=point(j/38,k/44)
         if(j===0)ctx.moveTo(...p);else ctx.lineTo(...p)
       }
       ctx.strokeStyle=abs(k)===44?'#ffee9b':k%19===0?'#728fff89':gradient
       ctx.lineWidth=k%11===0?1.65:.85;ctx.stroke()
     }
     for(let k=0;k<30;k++){
       const p=point(.55+.45*abs(sin(k*76)),cos(k*82))
       const f=sin(k*31+i+t*2)
       ctx.globalAlpha=.18+.5*abs(f)
       ctx.fillStyle=colors[(k+i)%6]
       ctx.fillRect(p[0]+f*22,p[1],f*28,1+k%3)
     }
     ctx.globalAlpha=1
   }
   ctx.globalCompositeOperation='source-over'
   for(let i=0;i<13;i++){
     const a=turn+i*2.4
     const px=cos(a)*(23+i*2),py=sin(a)*27-48-8*sin(t+i)
     ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(px*.2,py*.85,px,py)
     ctx.strokeStyle='#fff497';ctx.lineWidth=1.6;ctx.stroke()
     ctx.beginPath();ctx.ellipse(px,py,3,7,a,0,PI*2);ctx.fillStyle='#210912';ctx.fill()
   }
 }
 let raf=0,last=0,visible=true
 function draw(now){
   raf=0
   if(!visible||document.hidden)return
   if(!paused)raf=requestAnimationFrame(draw)
   if(!paused&&now-last<33)return
   if(!paused)t+=Math.min(.06,(now-last)*.001)
   last=now
   x+=(tx-x)*.11;y+=(ty-y)*.11;pulse*=.938
   ctx.setTransform(size/500,0,0,size/500,size/2,size/2)
   ctx.clearRect(-250,-250,500,500)
   ctx.save()
   if(portrait)face();else bloom()
   ctx.restore()
 }
 function wake(){if(!raf)raf=requestAnimationFrame(draw)}
 canvas.onpointermove=e=>{
   const bounds=canvas.getBoundingClientRect()
   tx=(e.clientX-bounds.left)/bounds.width*2-1
   ty=(e.clientY-bounds.top)/bounds.height*2-1
 }
 canvas.onpointerdown=()=>pulse=1
 canvas.onpointerleave=()=>tx=ty=0
 const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
 watch.observe(canvas)
 document.addEventListener('visibilitychange',wake,{signal})
 document.querySelector('.thermal').addEventListener('click',wake)
 reduced.addEventListener('change',wake,{signal})
 wake()
 signal.addEventListener('abort',()=>{watch.disconnect();cancelAnimationFrame(raf)})
}
