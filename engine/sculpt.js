async function mountSculpt(signal){
 const canvas=document.querySelector('.sculpt')
 const ctx=canvas.getContext('2d')
 const mesh=await fetch('/engine/geometry.json').then(r=>r.json())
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
   face()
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
