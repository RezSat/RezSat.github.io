const $ = selector => document.querySelector(selector)
const plate = $('#plate')
const stage = $('.stage')
const canvas = $('canvas')
const loupe = document.createElement('div')
loupe.className = 'loupe'
stage.append(loupe)
const motion = $('#motion')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const lean = navigator.connection?.saveData || navigator.deviceMemory <= 4 ||
  navigator.hardwareConcurrency <= 4 || matchMedia('(pointer: coarse)').matches
let enabled, visible = true, effect, loadEffect
const prints = [
  ['imago', plate.alt],
  ['echo', 'A folded loop woven from cobalt filaments'],
  ['bloom', $('#art img').alt]
]
let current = 0
const mobile = matchMedia('(pointer: coarse), (max-width: 760px)')
const entrances = new Set()
function enter(node, frames, duration, delay = 0) {
  const animation = node.animate(frames, {
    duration, delay, fill:'backwards', easing:'cubic-bezier(.2,.7,.25,1)'
  })
  entrances.add(animation)
  animation.onfinish = animation.oncancel = () => entrances.delete(animation)
}
function introduce() {
  if (!enabled || !mobile.matches || !visible || document.hidden) return
  enter($('.orbit'), [{transform:'rotate(-68deg) scale(.72)'}, {transform:'rotate(-7deg)'}], 2400)
  enter(plate, [
    {transform:'translateY(9%) rotate(14deg) scale(.65)', opacity:.25},
    {transform:'translateY(-2%) rotate(-3deg) scale(1.04)', opacity:1, offset:.64},
    {transform:'none'}
  ], 1500)
  enter($('h1'), [{transform:'translateY(26px)',opacity:.25}, {transform:'none',opacity:1}], 720)
  enter($('.intro'), [{transform:'translateY(16px)',opacity:.25}, {transform:'none',opacity:1}], 650, 160)
}
function reset(all = false) {
  for (const animation of entrances) {
    if (all || stage.contains(animation.effect.target)) animation.cancel()
  }
  if (effect) effect.stop()
  loupe.getAnimations().forEach(animation => animation.cancel())
  plate.getAnimations().forEach(animation => animation.cancel())
}
function setMotion(value) {
  enabled = value && !reduce.matches
  motion.hidden = reduce.matches
  motion.setAttribute('aria-pressed', enabled)
  motion.querySelector('span').textContent = enabled ? 'on' : 'off'
  document.documentElement.classList.toggle('still', !enabled)
  if (!enabled) reset(true)
  else if (plate.complete && plate.naturalWidth) introduce()
}
if (!plate.complete) plate.addEventListener('load', introduce, {once:true})
setMotion(true)
motion.onclick = () => setMotion(!enabled)
reduce.addEventListener('change', () => setMotion(true))

const controls = $('.switch')
controls.hidden = false
controls.querySelectorAll('button').forEach((button, index) => {
  button.onclick = () => {
    reset()
    current = (current + (index ? 1 : -1) + prints.length) % prints.length
    const [name, alt] = prints[current]
    loupe.style.backgroundImage = ''
    plate.alt = alt
    $('picture source').srcset = '/print/'+name+'-720.webp'
    plate.srcset = lean ? '' : '/print/'+name+'-1440.webp 1440w, /print/'+name+'-720.webp 720w'
    plate.src = '/print/'+name+'-720.webp'
    $('.figure span').innerHTML = '<em>Fig. 0'+(current+1)+'</em> / '+name
    plate.decode().then(() => {
      if (enabled && visible) plate.animate([
        {opacity:.35, transform:'translateX(3%) scale(.96)'}, {opacity:1, transform:'none'}
      ], {duration:440, easing:'cubic-bezier(.2,.7,.25,1)'})
    }).catch(() => {}) // Superseded image request
  }
})

if ('IntersectionObserver' in window) {
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !enabled || !mobile.matches || document.hidden) continue
      sections.unobserve(entry.target)
      enter(entry.target, [
        {opacity:.35, transform:'translateY(24px)'}, {opacity:1, transform:'none'}
      ], 580)
    }
  }, {rootMargin:'0px 0px -6% 0px'})
  document.querySelectorAll('.rule, .split > *, details, #research > a, .email').forEach(node => sections.observe(node))
  new IntersectionObserver(([entry]) => {
    const returning = !visible && entry.isIntersecting
    visible = entry.isIntersecting
    if (!visible) reset()
    else if (returning) introduce()
  }).observe(stage)
}
document.addEventListener('visibilitychange', () => { if (document.hidden) reset(true) })

// Only allocate a graphics context on deliberate interaction.
let point
function magnify() {
  // Reuse the decoded print. Only transform a small clipped layer on touch.
  const size = stage.clientWidth
  const [x,y] = point.map(v => v*size)
  loupe.style.left = x+'px'
  loupe.style.top = y+'px'
  loupe.style.backgroundImage = 'url("'+plate.currentSrc+'")'
  loupe.style.backgroundSize = size*2+'px'
  loupe.style.backgroundPosition = (56-2*x)+'px '+(56-2*y)+'px'
  loupe.getAnimations().forEach(a => a.cancel())
  loupe.animate([
    {opacity:0,transform:'scale(.5)'},
    {opacity:1,transform:'scale(1)',offset:.17},
    {opacity:1,transform:'scale(1)',offset:.7},
    {opacity:0,transform:'scale(.9)'}
  ], 1050)
}
async function touch(e) {
  if (!enabled || !visible || !plate.naturalWidth || !plate.complete) return
  const rect = stage.getBoundingClientRect()
  point = [(e.clientX-rect.x)/rect.width, (e.clientY-rect.y)/rect.height]
  if (lean || effect === false) {
    if (e.type === 'pointerdown') {
      // Align the magnifier with the untransformed print.
      plate.getAnimations().forEach(animation => animation.cancel())
      magnify()
    }
    return
  }
  if (!effect) {
    if (loadEffect) return
    loadEffect = import('./lens.mjs')
    try { effect = (await loadEffect).createLens(canvas, plate) }
    catch { effect = false }
  }
  if (!enabled || !visible || document.hidden || !plate.complete || !plate.naturalWidth) return
  if (effect) effect.move(point)
  else if (e.type === 'pointerdown') magnify()
}
stage.onpointerdown = touch
if (!lean) stage.onpointermove = touch

const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit'})
function tick() { $('time').textContent = clock.format(new Date())+' GMT+5:30' }
tick()
setInterval(tick, 60000)

function reveal() {
  const target = document.getElementById(location.hash.slice(1))
  if (target?.tagName === 'DETAILS') target.open = true
}
reveal()
addEventListener('hashchange', reveal)

function near(element, callback) {
  if (!('IntersectionObserver' in window)) return callback()
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    callback()
  }, {rootMargin:'0px'}).observe(element)
}

near($('#art'), () => {
  const flower = $('#art img')
  flower.src = flower.dataset.src
  flower.hidden = false
})
if (window.AudioContext) {
  near($('#project-5'), () => import('./sound.mjs').then(m => m.setup($('.player'))))
}
