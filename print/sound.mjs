// A small, deterministic sonification, separate from the full Executable Animator.
export function setup(player,signal) {
  const bars = player.querySelector('#bars')
  const choice = player.querySelector('select')
  const listen = player.querySelector('button')
  const error = player.querySelector('#error')
  let audio, notes, request, timer, cursor
  function stop() {
    clearInterval(timer)
    audio?.close()
    audio = null
    cursor?.classList.remove('active')
    listen.textContent = '▶ Play'
  }
  async function update() {
    stop()
    request?.abort()
    request = new AbortController()
    listen.disabled = true
    bars.replaceChildren()
    error.textContent = ''
    try {
      const response = await fetch('/print/'+choice.value, {signal:request.signal})
      if (!response.ok) throw Error()
      notes = new Uint8Array(await response.arrayBuffer(),0,32)
      for (const value of notes) {
        const bar = document.createElement('i')
        bar.style.height = (3 + value*.33)+'%'
        bars.append(bar)
      }
      listen.disabled = false
    } catch (e) {
      if (e.name !== 'AbortError') error.textContent = 'Couldn’t load this file. Try another.'
    }
  }
  listen.onclick = async () => {
    if (audio) return stop()
    try {
      const ctx = audio = new AudioContext()
      listen.textContent = '■ Stop'
      await ctx.resume()
      if (ctx !== audio) return
      const start = ctx.currentTime+.04
      const step = .135
      const pentatonic = [0,2,4,7,9]
      notes.forEach((value,index) => {
        const time = start + index*step
        const note = Math.floor(value/12)
        const semitones = 12*Math.floor(note/5)+pentatonic[note%5]
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = 110*2**(semitones/12)
        gain.gain.setValueAtTime(0,time)
        gain.gain.linearRampToValueAtTime(.085,time+.009)
        gain.gain.exponentialRampToValueAtTime(.0001,time+.31)
        osc.connect(gain).connect(ctx.destination)
        osc.start(time)
        osc.stop(time+.32)
        if (index === notes.length-1) osc.onended = () => { if (audio === ctx) stop() }
      })
      timer = setInterval(() => {
        if (document.documentElement.classList.contains('still')) return
        const next = bars.children[Math.floor((ctx.currentTime-start)/step)]
        if (cursor !== next) {
          cursor?.classList.remove('active')
          cursor = next
          cursor?.classList.add('active')
        }
      }, 55)
    } catch {
      stop()
      error.textContent = 'Audio is unavailable in this browser.'
    }
  }
  choice.onchange = update
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() },{signal})
  window.addEventListener('pagehide', stop,{signal})
  signal?.addEventListener('abort',()=>{request?.abort();stop()})
  player.hidden = false
  update()
}
