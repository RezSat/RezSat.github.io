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
 const stops=[[7,7,8,0],[33,9,8,160],[95,15,4,240],[177,27,3,255],[251,59,4,255],[255,126,9,255],[255,196,43,255],[255,237,143,255],[255,255,210,255]]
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
     const rim=.293+.087*sample(19,v)+.067*sample(73,3*v)
     for(let i=0;i<w;i++){
       const x=i/w
       const d=rim-x+.042*sample(i*3,v)
       const line=sample(i*2+5*sample(i,v),v)+.55*sample(i*5,v*3)
       const lum=d>0?146+line*97+30*Math.sin(i*.47+sample(i,v)*2)-x*95:56+line*32+d*155
       pixels[j*w+i]=heat[Math.max(0,Math.min(255,lum|0))]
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
     const head=fall*1.6-.51+front[i]+.033*sample(x*174,t*33)
     const limit=Math.min(h,Math.ceil(head*h))
     for(let j=0;j<h;j++){
       const k=j*w+i
       if(j>=limit){out[k]=0;continue}
       const y=j/h,depth=head-y
       const a=x*240,b=y*151-travel
       const curl=sample(a,b)
       const grain=sample(3*a+17*curl,b*1.73)+.48*sample(a*9,b*6)
       const v=119+curl*94+grain*83+Math.max(0,1-depth*21)*107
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
     let z=.12+.13*sample(x*200,seed)
     for(let k=0;k<13;k++){
       const u=(x-(k+.4+.32*Math.sin(k+seed))/12)*28
       z+=.32*(.66+.34*Math.sin(k*71+seed))/Math.sqrt(1+u*u*3)
     }
     return Math.min(.49,Math.max(0,z-.16))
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
