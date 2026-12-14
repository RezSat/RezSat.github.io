const lava=(()=>{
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
 // Interpolate the displacement field so channels bend continuously
 // across pixel boundaries even on a downscaled transition canvas.
 function smooth(x,y){
   const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
   return (1-v)*((1-u)*sample(i,j)+u*sample(i+1,j))+
     v*((1-u)*sample(i,j+1)+u*sample(i+1,j+1))
 }
 // Charcoal crust, cooling red, incandescent fissures and white hot cores.
 const stops=[[13,11,15,255],[32,23,24,255],[65,23,18,255],[140,29,9,255],[227,46,5,255],[255,89,8,255],[255,155,25,255],[255,211,76,255],[255,249,183,255]]
 for(let i=0;i<256;i++){
   const a=i>>5,f=(i%32)/32
   for(let j=0;j<4;j++)heat[i]|=((1-f)*stops[a][j]+f*stops[a+1][j])<<(8*j)
 }
 // Two periodic fields cross at different rates. Neither texture is
 // resized on scroll or on mobile browser chrome changes.
 const edge=document.createElement('div')
 edge.className='foundry fall'
 edge.setAttribute('aria-hidden','true')
 document.body.prepend(edge)
 for(const phase of [0,93]){
   const tile=document.createElement('canvas')
   const w=tile.width=106,h=768
   tile.height=h*2
   const ctx=tile.getContext('2d'),img=ctx.createImageData(w,h)
   const pixels=new Uint32Array(img.data.buffer)
   for(let j=0;j<h;j++){
     const v=j*256/h+phase
     const rim=.29+.083*sample(19,v)+.035*sample(73,3*v)
     for(let i=0;i<w;i++){
       const x=i/w
       const d=rim-x+.027*sample(i*3,v)
       const a=i*2.5+6*sample(i,v)
       const shear=sample(a,v)+.6*sample(a*3,v*3)+.26*sample(i*9,v*9)
       const core=1-Math.min(1,Math.abs(x-.112)/.19)
       const lum=99+core*112+shear*80+21*Math.sin(a*.7)-Math.max(0,-d)*850
       const alpha=d>0?255:Math.round(145*Math.exp(d*7))
       const color=d>-.025?heat[Math.max(0,Math.min(255,lum|0))]:heat[105]
       pixels[j*w+i]=(color&0xffffff)|(alpha<<24)
     }
   }
   ctx.putImageData(img,0,0);ctx.putImageData(img,0,h)
   edge.append(tile)
 }
 const sheet=document.createElement('canvas')
 sheet.className='flood'
 sheet.hidden=true
 sheet.setAttribute('aria-hidden','true')
 document.body.append(sheet)
 const ctx=sheet.getContext('2d')
 const clamp=x=>Math.max(0,Math.min(1,x))
 let frame,stamp,w,h,img,out,front,raf,release,resolve
 function draw(now){
   raf=requestAnimationFrame(draw)
   if(now-frame<30)return
   frame=now
   const t=(now-stamp)/1000
   const fill=clamp(t/1.22),fade=release?clamp((now-release)/1470):0
   const fall=fill*fill*.57+.43*fill
   const travel=t*94
   for(let i=0;i<w;i++){
     const x=i/w
     const head=fall*1.65-.50+front[i]+.047*sample(x*211,t*29)+.021*sample(x*764,t*71)
     const limit=Math.min(h,Math.ceil(head*h))
     // Shear the flow into channels. Broad dark plates drift more slowly
     // than the bright, narrow seams of exposed melt.
     const lane=smooth(x*90,21)
     const speed=travel*(.78+.105*lane)
     for(let j=0;j<h;j++){
       const k=j*w+i
       if(j>=limit){out[k]=0;continue}
       const y=j/h,depth=head-y
       const a=x*208,b=y*132-speed
       const curl=smooth(a,b)
       const u=a+11*curl+2*sample(2*a,b*.8)
       const grain=sample(u*4,b*2.4)+.48*sample(u*9,b*6)
       const crust=sample(u,b*.86)+.23*grain
       const seam=Math.max(0,1-Math.abs(crust+.13)*10)
       const stream=sample(a*2+5*curl,y*83-travel)
       const v=107+crust*157+grain*37+seam*72+stream*63+lane*46+Math.max(0,1-depth*17)*80
       const dissolve=1.31-fade*1.75-y*.13+sample(a*.74,y*178+t*52)*.29+grain*.12
       const alpha=clamp(depth*112)*clamp(dissolve*4)
       const color=heat[Math.max(8,Math.min(255,(v+76*clamp(1-dissolve*6))|0))]
       out[k]=(color&0xffffff)|((255*alpha)|0)<<24
     }
   }
   ctx.putImageData(img,0,0)
   if(fill===1&&resolve){resolve();resolve=null}
   if(fade===1){
     cancelAnimationFrame(raf);sheet.hidden=true
     document.documentElement.classList.remove('pouring')
     finish()
   }
 }
 let finish
 function cover(){
   if(paused)return Promise.resolve()
   w=sheet.width=Math.min(430,Math.round(innerWidth*.62))
   h=sheet.height=Math.min(545,Math.round(innerHeight*.62))
   img=ctx.createImageData(w,h);out=new Uint32Array(img.data.buffer)
   const seed=Math.random()*255
   front=Float32Array.from({length:w},(_,i)=>{
     const x=i/w
     const broad=smooth(x*99,seed)
     const strand=smooth(x*212,seed+36)
     return Math.min(.405,Math.max(.02,.21+.29*broad+.13*strand))
   })
   release=0;frame=0;stamp=performance.now()
   sheet.hidden=false
   document.documentElement.classList.add('pouring')
   window.swell?.(true)
   return new Promise(done=>{resolve=done;raf=requestAnimationFrame(draw)})
 }
 function reveal(){
   if(sheet.hidden)return Promise.resolve()
   window.swell?.(false)
   release=performance.now()
   return new Promise(done=>finish=done)
 }
 return {cover,reveal}
})()
