// One document owns audio, the edge flow and navigation. Each scene gets
// an abort signal so its observers and rendering stop when it is replaced.
;(()=>{
 const sound=$('.sound')
 const legacy=/^\/(archive|lab|resume|art|engineering)\/$/
 let current=new AbortController(),busy=false,pending=null
 let route=location.pathname
 const cache=new Map()
 history.scrollRestoration='manual'
 function remember(){
   history.replaceState({top:scrollY},'',location.href)
 }
 function fetchPage(url){
   if(!cache.has(url.pathname)){
     const task=fetch(url.pathname,{signal:AbortSignal.timeout?.(12000)}).then(async r=>{
       if(!r.ok)throw Error(r.status)
       const html=await r.text()
       const page=new DOMParser().parseFromString(html,'text/html')
       if(!page.querySelector('main')||(!legacy.test(url.pathname)&&!page.querySelector('.sound')))throw Error('Invalid route')
       return page
     }).catch(error=>{cache.delete(url.pathname);throw error})
     cache.set(url.pathname,task)
   }
   return cache.get(url.pathname)
 }
 function dest(e){
   const a=e.target.closest('a[href]')
   if(!a||a.target||a.hasAttribute('download')||a.origin!==location.origin||!a.pathname.endsWith('/'))return
   if(a.pathname===route&&(a.hash||a.search!==location.search))return
   return new URL(a.href)
 }
 function warm(e){
   const url=dest(e)
   if(url&&url.pathname!==route&&!navigator.connection?.saveData)fetchPage(url).catch(()=>{})
 }
 for(const name of ['pointerdown','focusin'])document.addEventListener(name,warm)
 function install(page,url){
   current.abort()
   current=new AbortController()
   const main=page.querySelector('main').cloneNode(true)
   if(legacy.test(url.pathname)){
     const frame=document.createElement('iframe')
     frame.title=page.title
     frame.className='legacy-frame'
     frame.src=url.href
     frame.onload=()=>{
       const doc=frame.contentDocument
       if(!doc)return
       doc.addEventListener('click',click,{signal:current.signal})
     }
     main.replaceChildren(frame)
     main.id='main'
     document.body.className='inside'
     document.body.dataset.scene=''
     $('footer').prepend(sound)
   }else{
     document.body.className=page.body.className
     document.body.dataset.scene=page.body.dataset.scene
     const foot=page.querySelector('footer').cloneNode(true)
     ;(main.querySelector('.sound')||foot.querySelector('.sound')).replaceWith(sound)
     $('footer').replaceWith(foot)
     $('nav').replaceWith(page.querySelector('nav').cloneNode(true))
   }
   $('main').replaceWith(main)
   document.title=page.title
   for(const selector of ['meta[name=description]','link[rel=canonical]']){
     const node=page.querySelector(selector)
     if(node)$(selector)?.replaceWith(node.cloneNode(true))
   }
   route=url.pathname
   main.tabIndex=-1
   main.focus({preventScroll:true})
   mount(current.signal)
   dispatchEvent(new CustomEvent('chapter',{detail:document.body.dataset.scene===''||route==='/'?0:Number(document.body.dataset.scene)+1}))
 }
 async function navigate(url,restore=null){
   if(busy){pending={url,restore};return}
   busy=true
   if(restore===null)remember()
   try{
     const [page]=await Promise.all([fetchPage(url).catch(()=>null),lava.cover()])
     if(!page){location.assign(url.href);return}
     if(!pending){
       if(restore===null)history.pushState({top:0},'',url.href)
       scrollTo(0,0)
       install(page,url)
       if(restore!==null)scrollTo(0,restore)
       else if(url.hash)document.getElementById(url.hash.slice(1))?.scrollIntoView()
       await new Promise(requestAnimationFrame)
       entrances()
     }
   }finally{
     await lava.reveal()
     busy=false
     if(pending){
       const next=pending;pending=null
       navigate(next.url,next.restore)
     }
   }
 }
 function click(e){
   if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   const url=dest(e)
   if(!url)return
   e.preventDefault()
   if(url.pathname===route){window.scrollTo(0,0);return}
   navigate(url)
 }
 document.addEventListener('click',click)
 addEventListener('popstate',e=>{
   if(location.pathname!==route||busy)navigate(new URL(location.href),e.state?.top??0)
 })
 mount(current.signal)
 entrances()
})()
