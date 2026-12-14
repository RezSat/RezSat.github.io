// Advect a periodic turbulence field down a narrowing hot sheet and across
// the footer. Only the edge and visible pool get rasterised.
;(()=>{
 const footer=document.querySelector('footer')
 function surface(name){
   const el=document.createElement('canvas')
   el.className='foundry '+name
   el.setAttribute('aria-hidden','true')
   document.body.prepend(el)
   const ctx=el.getContext('2d')
   return {el,ctx}
 }
 const fall=surface('fall'),pool=surface('pool')
 const noise=new Float32Array(65536),heat=new Uint32Array(256)
 for(let size=8;size<=256;size*=2){
   const cells=Float32Array.from({length:size*size},()=>Math.random()-.5)
   const at=(x,y)=>cells[(y%size)*size+x%size]
   for(let j=0;j<256;j++)for(let i=0;i<256;i++){
     const a=i*size/256,b=j*size/256,x=a|0,y=b|0,u=a-x,v=b-y
     noise[j*256+i]+=Math.pow(8/size,.53)*(
       (1-v)*((1-u)*at(x,y)+u*at(x+1,y))+v*((1-u)*at(x,y+1)+u*at(x+1,y+1)))
   }
 }
 const sample=(x,y)=>noise[((y&255)<<8)+(x&255)]
 const stops=[[7,7,8,0],[33,9,8,160],[95,15,4,240],[177,27,3,255],[251,59,4,255],[255,126,9,255],[255,196,43,255],[255,237,143,255],[255,255,210,255]]
 for(let i=0;i<256;i++){
   const a=i>>5,f=(i%32)/32
   for(let j=0;j<4;j++)heat[i]|=((1-f)*stops[a][j]+f*stops[a+1][j])<<(8*j)
 }
 function buffer(s,w,h){
   s.el.width=w;s.el.height=h
   s.img=s.ctx.createImageData(w,h)
   s.data=new Uint32Array(s.img.data.buffer)
 }
 let level=0,deep=0,dirty=true,t=0
 function place(){
   const rect=footer.getBoundingClientRect()
   deep=rect.height*.25
   level=rect.bottom-deep
   pool.el.style.top=(level-12)+'px'
   pool.el.style.height=(deep+12)+'px'
   fall.el.style.height=Math.min(innerHeight,level+14)+'px'
   dirty=false
 }
 function resize(){
   buffer(fall,Math.min(124,fall.el.clientWidth),Math.min(innerHeight,850))
   buffer(pool,Math.min(innerWidth,880),Math.min(150,Math.round(innerHeight*.2)))
   place()
 }
 function pour(){
   const {width:w,height:h}=fall.img
   const yScale=Math.min(innerHeight,level+14)/h
   for(let j=0;j<h;j++){
     const y=j*yScale
     // Inverse of distance under constant gravitational acceleration.
     const q=16*(Math.sqrt(3600+12*y)-60)
     const v=q*.21-t*158
     const rim=.3+.065*sample(19,v*.56)+.08*sample(73,y*.65)+.08*Math.exp(-y*.012)
     const swell=Math.max(0,1-(level-y)/95)
     for(let i=0;i<w;i++){
       const x=i/w
       const d=rim-x+.035*sample(i*3,v)
       const line=sample(i*3+5*sample(i,v),v)+.55*sample(i*9,v*1.53)
       let lum=d>0?157+line*105+35*Math.sin(i*.47+sample(i,v)*2)-x*95:Math.max(0,60+line*38+d*132)
       lum+=swell*swell*(1-x)*115
       fall.data[j*w+i]=heat[Math.max(0,Math.min(255,lum|0))]
     }
   }
   fall.ctx.putImageData(fall.img,0,0)
   const outlet=Math.max(0,Math.min(1,(innerHeight-level)/deep))
   window.flowAudio?.(.19+.1*Math.sin(t*2)+outlet*.34,outlet,paused)
   if(level>innerHeight+12)return
   const W=pool.img.width,H=pool.img.height
   for(let j=0;j<H;j++){
     const y=j/H, drift=t*106+18*Math.sin(y*13+t)
     const dy=y*215
     for(let i=0;i<W;i++){
       const x=i/W,u=i*.61-drift
       const eddy=sample(u*.38,dy*.65)
       const wave=sample(u+eddy*23,dy+eddy*12)
       const cracks=Math.max(0,1-8*Math.abs(wave+.21*eddy))
       const crest=.07+.045*sample(u,18)+.018*sample(i*3-t*90,37)
       const impact=Math.max(0,1-x*5-y*.9)
       const lum=88+wave*100+cracks*87+impact*155+65*Math.max(0,1-y*5)-y*61+eddy*55
       pool.data[j*W+i]=y<crest?0:heat[Math.max(0,Math.min(255,lum|0))]
     }
   }
   pool.ctx.putImageData(pool.img,0,0)
   // Short incandescent arcs thrown off the impact zone.
   const c=fall.ctx
   c.fillStyle='#ffbe58'
   for(let k=0;k<55;k++){
     const u=(t*(.5+k%7*.14)+k*.618)%1
     const px=w*(.24+u*(.16+.58*Math.sin(k*38)**2))
     const py=h-4*u*(1-u)*(8+78*Math.sin(k*11)**2)
     c.globalAlpha=1-u
     c.fillRect(px,py,k%2+1,2)
   }
   c.globalAlpha=1
 }
 let last=0,raf=0
 function loop(now){
   raf=0
   const moved=dirty
   if(moved)place()
   if(!paused&&!document.hidden){
     if(now-last>=40){t+=Math.min(.08,(now-last)*.001);last=now;pour()}
     raf=requestAnimationFrame(loop)
   }else if(moved)pour()
 }
 function wake(){dirty=true;if(!raf)raf=requestAnimationFrame(loop)}
 addEventListener('scroll',wake,{passive:true})
 addEventListener('resize',()=>{resize();wake()})
 document.addEventListener('visibilitychange',wake)
 new MutationObserver(wake).observe(document.documentElement,{attributeFilter:['class']})
 if(!document.querySelector('#motion')){
   const btn=document.createElement('button')
   btn.className='thermal'
   const sync=()=>{btn.textContent=paused?'Play motion':'Pause motion';wake()}
   btn.onclick=()=>{paused=!paused;sync()}
   reduced.addEventListener('change',()=>{paused=reduced.matches;sync()})
   footer.append(btn);sync()
 }
 resize();pour();wake()
})()
