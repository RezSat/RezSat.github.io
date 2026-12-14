// Original generative score. One clock drives both the bell attacks and the meter.
;(()=>{
 const button=$('.sound')
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!button||!Audio)return
 const bars=Array.from(button.querySelectorAll('i'))
 const modes=[
   [0,7,12,15,19],[0,7,14,17,22],[-4,3,8,15,20],[-2,5,10,14,17],
   [-5,2,7,12,19],[-4,3,10,15,20],[0,7,12,14,19]
 ]
 let chapter=document.body.classList.contains('home')?0:Number(document.body.dataset.scene)+1
 let ctx,master,echo,timer,step=0,last=-1,enabled=false
 button.hidden=false
 function setup(){
   ctx=new Audio()
   master=ctx.createGain()
   master.gain.value=0
   const limiter=ctx.createDynamicsCompressor()
   master.connect(limiter).connect(ctx.destination)
   echo=ctx.createDelay(1)
   echo.delayTime.value=.47
   const damping=ctx.createBiquadFilter()
   damping.frequency.value=1550
   const feedback=ctx.createGain()
   feedback.gain.value=.36
   echo.connect(damping).connect(feedback)
   feedback.connect(master)
   feedback.connect(echo)
   // Filtered noise follows the flow's aggregate impact energy and outlet.
   const hiss=ctx.createBufferSource(),buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
   const samples=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   hiss.buffer=buffer
   hiss.loop=true
   const rumble=ctx.createBiquadFilter(),wash=ctx.createGain()
   const pan=ctx.createStereoPanner()
   rumble.type='lowpass'
   rumble.frequency.value=360
   wash.gain.value=0
   hiss.connect(rumble).connect(wash).connect(pan).connect(master)
   hiss.start()
   window.flowAudio=(energy,outlet,still)=>{
     if(!enabled)return
     const t=ctx.currentTime
     rumble.frequency.setTargetAtTime(380+energy*940,t,.14)
     wash.gain.setTargetAtTime(still?0:.105+.085*energy,t,.13)
     pan.pan.setTargetAtTime(-.48+.93*outlet,t,.3)
   }
 }
 function tone(frequency,at,attack,tail,level){
   const osc=ctx.createOscillator(),env=ctx.createGain()
   osc.frequency.value=frequency
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(level,at+attack)
   env.gain.exponentialRampToValueAtTime(.00001,at+attack+tail)
   osc.connect(env);env.connect(master);env.connect(echo)
   osc.start(at);osc.stop(at+attack+tail+.01)
 }
 function hz(note){return 73.416*2**(note/12)}
 function pulse(reverse=false){
   if(!enabled||document.hidden||ctx.currentTime-last<.32)return
   last=ctx.currentTime
   const chord=modes[chapter]
   const pitch=hz(chord[[2,4,3,1,3,2,4,3][step++%8]]+12)
   for(const [ratio,level] of [[1,.105],[2.007,.032],[2.98,.012],[4.14,.005]]){
     tone(pitch*ratio,last+.02,.034,4.8/Math.sqrt(ratio),level)
   }
   tone(hz(chord[reverse?2:1]+12),last+.37,.19,3.6,.047)
   if(!paused)bars.forEach((bar,i)=>{
     bar.getAnimations().forEach(anim=>anim.cancel())
     bar.animate([{scale:'1 1'},{scale:'1 '+(1.35+Math.sin(i*.67)**2*1.7),background:'#fff',offset:.22},{scale:'1 1'}],
       {duration:670,delay:(reverse?42-i:i)*14,easing:'ease-out'})
   })
 }
 function phrase(){
   if(!enabled||document.hidden)return
   const notes=modes[chapter],at=ctx.currentTime
   for(const i of [0,1,2]){
     const f=hz(notes[i])
     tone(f,at+i*.15,1.4,8,.105/(i+1))
     tone(f*1.004,at+i*.15,1.9,7,.076/(i+1))
   }
   pulse()
 }
 function display(){
   button.setAttribute('aria-pressed',enabled)
   button.setAttribute('aria-label',enabled?'Mute music':'Play music')
   button.querySelector('.caption').textContent=enabled?'Sound on':'Sound off'
 }
 button.onclick=async()=>{
   try{
     if(!ctx)setup()
     enabled=!enabled
     clearInterval(timer)
     display()
     if(enabled){
       await ctx.resume()
       if(!enabled)return
       master.gain.setTargetAtTime(.55,ctx.currentTime,.055)
       phrase();timer=setInterval(phrase,4400)
     }else{
       master.gain.setTargetAtTime(0,ctx.currentTime,.045)
       setTimeout(()=>{if(!enabled)ctx.suspend()},350)
     }
   }catch{
     enabled=false;display()
     button.querySelector('.caption').textContent='Retry audio'
   }
 }
 addEventListener('chapter',e=>{
   const reverse=e.detail<chapter
   chapter=e.detail
   pulse(reverse)
 })
 document.addEventListener('visibilitychange',()=>{
   if(enabled)document.hidden?ctx.suspend():ctx.resume()
 })
 addEventListener('pagehide',()=>ctx?.suspend())
 addEventListener('pageshow',()=>{if(enabled)ctx.resume()})
})()
