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
entrances()
const header=$('header')
const hero=$('#journey')||$('.screen')
function updateHeader(){
 header.classList.toggle('solid',scrollY>50 && (!hero||hero.getBoundingClientRect().bottom<innerHeight-50))
}
addEventListener('scroll',updateHeader,{passive:true})
updateHeader()
if($('.player'))import('/print/sound.mjs').then(m=>m.setup($('.player')))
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
 document.querySelectorAll('.story>*,footer .mail,.home .row').forEach(node=>observer.observe(node))
}

// Start warming the next document before the metal slats close.
const root=document.documentElement
const warmed=new Set()
function destination(e){
 const a=e.target.closest('a[href]')
 if(!a||a.target||a.download||a.origin!==location.origin||a.pathname===location.pathname||!a.pathname.endsWith('/'))return
 return a
}
function warm(a){
 if(!a||warmed.has(a.href)||navigator.connection?.saveData)return
 const link=document.createElement('link')
 link.rel='prefetch';link.as='document';link.href=a.href
 document.head.append(link)
 warmed.add(a.href)
}
for(const name of ['pointerdown','focusin'])document.addEventListener(name,e=>warm(destination(e)))
let leaving=false
function openShutter(){
 root.classList.remove('outgoing')
 leaving=false
 if(paused)return
 root.classList.add('incoming')
 setTimeout(()=>root.classList.remove('incoming'),610)
}
document.addEventListener('click',e=>{
 const a=destination(e)
 if(!a||paused||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(leaving)return
 leaving=true
 warm(a)
 root.classList.remove('incoming')
 root.classList.add('outgoing')
 setTimeout(()=>location.assign(a.href),360)
 setTimeout(()=>{if(leaving)openShutter()},6000)
})
addEventListener('pageshow',e=>{if(e.persisted)openShutter()})
openShutter()

if(document.body.classList.contains('home')){
 $('.logo').addEventListener('click',e=>{
   if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   history.replaceState(null,'',location.pathname+location.search)
   scrollTo({top:0,behavior:paused||scrollY>innerHeight*2?'instant':'smooth'})
 })
}
if(!paused && 'IntersectionObserver' in window){
 const revealPlate=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     revealPlate.unobserve(entry.target)
     if(!paused)entry.target.animate([
       {clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}
     ],{duration:880,easing:'cubic-bezier(.17,.74,.16,1)'})
   }
 })
 document.querySelectorAll('footer img, .portrait').forEach(el=>revealPlate.observe(el))
}
