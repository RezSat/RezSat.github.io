// Screen-space cohesive particle fluid. The solver uses a fixed timestep;
// the renderer only shades pixels touched by the compact density kernels.
;(()=>{
 const layer=document.createElement('canvas')
 layer.className='mercury'
 layer.setAttribute('aria-hidden','true')
 document.body.append(layer)
 const ctx=layer.getContext('2d',{alpha:true})
 if(!ctx)return
 const max=640,dt=1/60
 const x=new Float32Array(max),y=x.slice(),vx=x.slice(),vy=x.slice()
 const next=new Int16Array(max),life=x.slice()
 const footer=document.querySelector('footer')
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 let W,H,scale,r,cell,stride,grid,field,list,frame,pixels,used=0,n=0,time=0,carry=0
 let shelves=[],bend=0,dirty=true,impact=0,lastRead=0
 const palette=new Uint32Array(65536)
 const rgb=(a,b,c)=>255<<24|clamp(c,0,255)<<16|clamp(b,0,255)<<8|clamp(a,0,255)
 // A reflected strip light, warm underlight and dark horizon on polished metal.
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const u=(i-128)/128,v=(j-128)/128
   const z=1/Math.sqrt(1+6*(u*u+v*v))
   const a=4.9*u*z*z,b=4.9*v*z*z
   const h=b+.24*a+.14*Math.sin(6*a)
   const band=(d,k)=>Math.exp(-d*d*k)
   const silver=23+178*band(h-.49,16)+142*band(h-.22,460)+138*band(a+.76,86)+105*band(h+.49,110)+65*(1-z)
   const flame=band(h+.77,13)+band(a-.83,33)+.44*band(h+.12,52)
   palette[j*256+i]=rgb(silver+flame*234,silver*.99+flame*48,silver*1.06+flame*9)
 }
 function resize(){
   scale=Math.min(1,780/innerHeight,1450/innerWidth)
   W=layer.width=Math.round(innerWidth*scale)
   H=layer.height=Math.round(innerHeight*scale)
   r=clamp(W*.018,6,11)
   cell=r*2.2;stride=Math.ceil(W/cell)+4
   grid=new Int16Array(stride*(Math.ceil(H/cell)+8))
   field=new Float32Array(W*H)
   list=new Uint32Array(W*H)
   frame=ctx.createImageData(W,H)
   pixels=new Uint32Array(frame.data.buffer)
   used=n=0;dirty=true
 }
 function measure(){
   dirty=false
   const f=footer.getBoundingClientRect()
   bend=clamp(1-(f.bottom-innerHeight)/Math.max(1,f.height*.74),0,1)
   shelves=[]
   // Short permeable ledges let liquid skim the lettering and spill off it.
   for(const el of document.querySelectorAll('h1 span, h1:not(.name h1), h2, .pill, .intro>a, .copy .links a, .row strong, .mail, .sound, footer .links a, .bio p, .story p')){
     if(el.closest('[inert]')||el.hidden)continue
     const box=el.getBoundingClientRect()
     if(box.top<0||box.top>innerHeight||!box.width)continue
     const left=box.left*scale,top=box.top*scale
     const span=Math.min(box.width*scale,6*r)
     const high=box.height>60
     shelves.push([left,top+(high?box.height*.14*scale:0),left+span,1])
     if(high&&box.width*scale>span*1.4)shelves.push([left+span*1.4,top+box.height*.24*scale,left+span*2,1])
   }
 }
 function step(){
   time+=dt
   carry+=dt*(138+15*Math.sin(time*3))
   while(carry>=1){
     carry--
     if(n===max)continue
     x[n]=r*(1.12+Math.random()*1.8)
     y[n]=-r
     vx[n]=W*(.155+.067*Math.sin(time*1.7))+(Math.random()-.5)*46
     vy[n]=140+Math.random()*75
     life[n++]=0
   }
   grid.fill(-1)
   for(let i=0;i<n;i++){
     const bin=(Math.floor(y[i]/cell)+3)*stride+Math.floor(x[i]/cell)+1
     // Symmetric pressure, short-range cohesion and velocity diffusion.
     for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
       for(let j=grid[bin+row*stride+col];j>=0;j=next[j]){
         const dx=x[j]-x[i],dy=y[j]-y[i],d2=dx*dx+dy*dy
         if(d2>=cell*cell||d2<.00001)continue
         const d=Math.sqrt(d2),q=1-d/cell
         const pressure=(q-.56)*q*(q>.56?70:6)/d,viscosity=.24*q
         const ax=dx*pressure+(vx[i]-vx[j])*viscosity
         const ay=dy*pressure+(vy[i]-vy[j])*viscosity
         vx[i]-=ax;vy[i]-=ay;vx[j]+=ax;vy[j]+=ay
       }
     }
     next[i]=grid[bin];grid[bin]=i
   }
   for(let i=n-1;i>=0;i--){
     const low=clamp((y[i]/H-.61)*4,0,1)*bend
     vx[i]+=dt*(low*(W*2.25+250)-vx[i]*(1.1+low*1.9)+30*Math.sin(time*4+y[i]*.013))
     vy[i]+=dt*(760-vy[i]*1.55)
     const old=y[i]
     x[i]+=vx[i]*dt;y[i]+=vy[i]*dt
     if(x[i]<r*.7){x[i]=r*.7;vx[i]=Math.abs(vx[i])*.3}
     for(const [a,b,c,sign] of shelves){
       if(old>b||y[i]<b||x[i]<a||x[i]>c||low>.55)continue
       impact+=Math.abs(vy[i])*.0005
       y[i]=b-.3
       vx[i]=sign*(98+Math.abs(vy[i])*.2)+vx[i]*.42
       vy[i]*=-.16
     }
     const lip=H*(.93+.04*x[i]/W)
     if(bend>.74&&y[i]>lip){
       impact+=Math.max(0,vy[i])*.00038
       y[i]=lip;vy[i]=-Math.abs(vy[i])*.19
     }
     life[i]+=dt
     if(y[i]>H+2*r||x[i]>W+r||life[i]>6){
       n--;x[i]=x[n];y[i]=y[n];vx[i]=vx[n];vy[i]=vy[n];life[i]=life[n]
     }
   }
   impact*=.9
 }
 let previousRight=0
 function paint(){
   let right=0
   for(let k=0;k<used;k++){const i=list[k];field[i]=pixels[i]=0}
   used=0
   const rr=r*1.78,inv=1/(rr*rr)
   for(let i=0;i<n;i++){
     const a=Math.max(1,Math.floor(x[i]-rr)),b=Math.min(W-2,x[i]+rr)
     right=Math.max(right,Math.ceil(b)+2)
     for(let j=Math.max(1,Math.floor(y[i]-rr));j<=Math.min(H-2,y[i]+rr);j++){
       const base=1-(j-y[i])**2*inv
       for(let l=a;l<=b;l++){
         const q=base-(l-x[i])**2*inv
         if(q<=0)continue
         const k=j*W+l
         if(!field[k])list[used++]=k
         field[k]+=q*q*q
       }
     }
   }
   for(let l=0;l<used;l++){
     const i=list[l],v=field[i]
     if(v<.265)continue
     const strength=r*27/(.5+v)
     const u=clamp(128+(field[i-1]-field[i+1])*strength,0,255)|0
     const w=clamp(128+(field[i+W]-field[i-W])*strength,0,255)|0
     const metal=palette[w*256+u]
     pixels[i]=v<.45?(metal&0xffffff)|((v-.265)*1370)<<24:metal
   }
   ctx.putImageData(frame,0,0,0,0,Math.max(right,previousRight),H)
   previousRight=right
 }
 let id,last=0,bank=0
 function tick(now){
   id=requestAnimationFrame(tick)
   if(now-last<32)return
   if(dirty&&now-lastRead>80){measure();lastRead=now}
   bank+=Math.min(.067,(now-last)/1000);last=now
   while(bank>=dt){step();bank-=dt}
   paint()
   if(window.flowAudio)window.flowAudio(Math.min(1,impact),bend)
 }
 function sync(){
   cancelAnimationFrame(id)
   layer.hidden=paused||document.hidden
   if(!layer.hidden){last=performance.now();id=requestAnimationFrame(tick)}
   else window.flowAudio?.(0,0,true)
 }
 addEventListener('resize',resize)
 addEventListener('scroll',()=>dirty=true,{passive:true})
 addEventListener('chapter',()=>setTimeout(()=>dirty=true,640))
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()})
 new MutationObserver(sync).observe(document.documentElement,{attributeFilter:['class']})
 if(!document.querySelector('#motion')){
   const toggle=document.createElement('button')
   toggle.className='flowToggle'
   toggle.textContent='Pause flow'
   toggle.onclick=()=>{
     paused=!paused
     toggle.textContent=paused?'Resume flow':'Pause flow'
     sync()
   }
   toggle.hidden=reduced.matches
   reduced.addEventListener('change',()=>{toggle.hidden=reduced.matches;toggle.textContent='Pause flow'})
   footer.append(toggle)
 }
 resize();sync()
 document.fonts.ready.then(()=>dirty=true)
 setTimeout(()=>dirty=true,1400)
})()
