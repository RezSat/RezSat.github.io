// Render just a small patch around the pointer. The surrounding print stays in the DOM.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x, -position.y) * .5 + .5;
  gl_Position = vec4(position,0.,1.);
}`
const fragment = `
precision mediump float;
uniform sampler2D plate;
uniform vec2 center;
uniform float scale, power;
varying vec2 uv;
float hash(vec2 p) {
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
void main() {
  vec2 p=uv-.5;
  float radius=length(p);
  float lens=(1.-smoothstep(.12,.5,radius))*power;
  float line=hash(vec2(floor(uv.y*80.),1.));
  vec2 offset=vec2((line-.5)*.085,0.);
  vec2 q=center+scale*(p*(1.-.4*lens)+offset*lens);
  vec2 split=vec2(.012*scale*lens,0.);
  vec3 color=texture2D(plate,q).rgb;
  color.r=texture2D(plate,q+split).r;
  color.b=texture2D(plate,q-split).b;
  vec2 grid=(p*(1.-.36*power)+.5)*26.;
  float particle=step(.935,hash(floor(grid)))*step(length(fract(grid)-.5),.19);
  color=mix(color,vec3(1.,.29,.05),particle);
  gl_FragColor=vec4(color, lens);
}`

export function createLens(canvas, plate) {
  canvas.width = canvas.height = 240
  const gl = canvas.getContext('webgl', {
    antialias:false, depth:false, premultipliedAlpha:false,
    powerPreference:'low-power', failIfMajorPerformanceCaveat:true
  })
  if (!gl) return false
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return false
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
  const attr = gl.getAttribLocation(program,'position')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
  const location = name => gl.getUniformLocation(program,name)
  const center = location('center'), power = location('power'), scale = location('scale')
  const tex = gl.TEXTURE_2D
  gl.bindTexture(tex,gl.createTexture())
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)

  let image, frame, last = 0, start, end, x, y, slow = 0, interval = 33
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    canvas.hidden = true
  }
  canvas.addEventListener('webglcontextlost', stop)
  function draw(now) {
    if (now >= end || gl.isContextLost()) return stop()
    frame = requestAnimationFrame(draw)
    if (now-last < interval) return
    if (last >= start && now-last > 60 && ++slow >= 3) interval = 65
    last = now
    canvas.style.transform = 'translate('+x+'px,'+y+'px) translate(-50%,-50%)'
    gl.uniform1f(power, Math.min(1,Math.max(0,(now-start)/135),(end-now)/420))
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function move([u,v]) {
    if (gl.isContextLost()) return
    if (image !== plate.currentSrc) {
      gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plate)
      image = plate.currentSrc
    }
    const w = plate.clientWidth
    x = u*w
    y = v*w
    gl.uniform2f(center,u,v)
    gl.uniform1f(scale,Math.min(.35,240/w))
    const now = performance.now()
    end = now + 560
    if (!frame) {
      canvas.hidden = false
      start = now
      frame = requestAnimationFrame(draw)
    }
  }
  return {move,stop}
}
