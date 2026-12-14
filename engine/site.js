const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches
function entrances(){
 if(paused)return
 if(window.gsap){
   gsap.from('header>*',{opacity:0,y:-22,duration:.68,stagger:.07,ease:'power3.out'})
   gsap.from('.role,.name h1 span,.intro,.inside h1,.detail .copy p,.detail .links',{y:50,opacity:0,duration:.85,ease:'power4.out',stagger:.09})
   if($('.model'))gsap.from('.model',{scale:.4,rotation:-55,duration:1.65,ease:'expo.out'})
 }
 if(window.anime){
   anime({targets:'.meter i',scaleY:[0,3,1],delay:anime.stagger(13,{from:'center'}),duration:900,easing:'easeOutExpo'})
   anime({targets:'.index .row',translateY:[45,0],opacity:[0,1],duration:740,delay:anime.stagger(75),easing:'easeOutQuart'})
 }
}
function mount(signal){
const header=$('header')
const hero=$('#journey')||$('.screen')
function updateHeader(){
 header.classList.toggle('solid',scrollY>50 && (!hero||hero.getBoundingClientRect().bottom<innerHeight-50))
}
addEventListener('scroll',updateHeader,{passive:true,signal})
updateHeader()
if($('.player'))import('/print/sound.mjs').then(m=>!signal.aborted&&m.setup($('.player'),signal))
const legacy={research:'/writing/',art:'/art/',education:'/about/',experience:'/work/saturday/'}
if(document.body.classList.contains('home') && Object.hasOwn(legacy,location.hash.slice(1))) location.replace(legacy[location.hash.slice(1)])
if($('#language')){
 const source=$('pre'),original=source.textContent
 const button=$('#language')
 button.hidden=false
 button.onclick=()=>{
   const english=source.textContent===original
   source.textContent=english?'var x = 10\nwrite(x)\n\n$ ceylonicus run hello.cyl\n10':original
   button.textContent=english?'Show Sinhala syntax':'Show English syntax'
 }
}
if($('#try')){
 const input=$('#try input')
 $('#try').hidden=false
 input.oninput=()=>{
   const x=Number(input.value)
   $('#try output').value=x
   $('#try strong').textContent=x===1?'Undefined at x = 1':'Result = '+(x*x-1)/(x-1)
 }
}
if('IntersectionObserver' in window && window.gsap){
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     observer.unobserve(entry.target)
     if(!paused)gsap.from(entry.target,{autoAlpha:0,y:55,rotationX:-12,duration:.78,ease:'power3.out',clearProps:'transform,opacity,visibility'})
   }
 })
 signal.addEventListener('abort',()=>observer.disconnect())
 document.querySelectorAll('.story>*,.home .row').forEach(node=>observer.observe(node))
}

if(document.body.classList.contains('home')){
 $('.logo').addEventListener('click',e=>{
   if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   history.replaceState(null,'',location.pathname+location.search)
   scrollTo({top:0,behavior:paused||scrollY>innerHeight*2?'instant':'smooth'})
 },{signal})
}

 const btn=$('.thermal')
 btn.hidden=!!$('.model')
 function sync(){
   document.documentElement.classList.toggle('still',paused)
   btn.textContent=paused?'Play motion':'Pause motion'
 }
 btn.onclick=()=>{paused=!paused;sync()}
 reduced.addEventListener('change',e=>{paused=e.matches;sync()},{signal})
 sync()
 window.gallery=$('.model')?mountField(signal):null
 if($('.sculpt'))mountSculpt(signal)
}
