/* Water: a WebGL layer that refracts the Coco canvas underneath the wave line.
   Falls back to a flat 2D wave when WebGL is unavailable. */
(function (root) {
  const VERTEX = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'
  const FRAGMENT = `
precision highp float;
uniform vec2 uSize; uniform float uPx, uT, uLevel, uSlosh, uFrom; uniform sampler2D uPip;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return noise(p)*.55 + noise(p*2.03+7.1)*.3 + noise(p*4.1+3.7)*.15; }
float veins(vec2 p){ vec2 w = vec2(fbm(p+uT*.10), fbm(p*1.1-uT*.08+4.)); 
  float n = fbm(p*vec2(1.,1.5) + w*2.1 + uT*.05); return pow(1.-abs(2.*n-1.), 6.); }
float surface(float x){
  float calm = 1.9*sin(x*.021+uT*1.2) + 1.5*sin(x*.041-uT*1.7+1.) + .8*sin(x*.083+uT*2.4);
  float d = x - uFrom;
  float ring = sin(abs(d)*.036 - uT*7.5)*.65 + sin(x*.057+uT*6.)*.35;
  return uLevel + calm + uSlosh*ring*(.45+.55*exp(-d*d*.00003));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y*uPx - gl_FragCoord.y)/uPx;
  float d = p.y - surface(p.x);
  float cover = smoothstep(-.7, .7, d);
  if(cover <= 0.){ gl_FragColor = vec4(0.); return; }
  vec3 c = mix(vec3(.80,.985,1.), vec3(.70,.92,.99), smoothstep(0., 60., d));
  c = mix(c, vec3(.55,.835,.985), smoothstep(40., 190., d));
  c = mix(c, vec3(.44,.75,.985), smoothstep(170., 390., d));
  float fade = 1. - .6*smoothstep(60., 380., d);
  float v = veins(p*vec2(.0042,.0092));
  float shaft = pow(fbm(vec2(p.x*.011 + p.y*.0032 - uT*.05, p.y*.0012 + uT*.04)), 2.6);
  c += vec3(.55,.62,.30)*(v*.13 + shaft*.40)*fade*smoothstep(0., 30., d);
  vec2 bend = vec2(noise(p*.028+uT*.5)-.5, noise(p*.03-uT*.42+9.)-.5) * vec2(11.,6.) * smoothstep(0., 26., d);
  vec2 uv = (p + bend)/uSize;
  vec4 pip = texture2D(uPip, vec2(uv.x, 1.-uv.y));
  vec3 wet = pip.rgb*.80 + pip.a*(c*.17 + vec3(.25,.34,.36)*(v*.26+shaft*.40)*fade);
  c = c*(1.-pip.a) + wet;
  float shade = smoothstep(1.2, 3., d)*(1.-smoothstep(3., 8.5, d));
  c = mix(c, vec3(.42,.63,.68), shade*.42*(1.-pip.a*.8));
  c = mix(c, vec3(.93,1.,1.), (1.-smoothstep(.6, 2.6, d))*.95);
  gl_FragColor = vec4(c, 1.)*cover;
}`

  function compile(gl, type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`물 셰이더 컴파일 실패: ${gl.getShaderInfoLog(shader)}`)
    }
    return shader
  }

  function buildPainter(gl, canvas, source) {
    const program = gl.createProgram()
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('물 셰이더 링크 실패')
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    ;[[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v))
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    const at = (name) => gl.getUniformLocation(program, name)
    const u = Object.fromEntries(['uSize', 'uPx', 'uT', 'uLevel', 'uSlosh', 'uFrom'].map((n) => [n, at(n)]))
    return (w) => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (w.level > w.height + 20) return
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.uniform2f(u.uSize, w.width, w.height)
      gl.uniform1f(u.uPx, w.px)
      gl.uniform1f(u.uT, w.time)
      gl.uniform1f(u.uLevel, w.level)
      gl.uniform1f(u.uSlosh, w.slosh)
      gl.uniform1f(u.uFrom, w.from)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
  }

  function createFlat(canvas) {
    const ctx = canvas.getContext('2d')
    return (w) => {
      ctx.setTransform(w.px, 0, 0, w.px, 0, 0)
      ctx.clearRect(0, 0, w.width, w.height)
      if (w.level > w.height + 20) return
      ctx.beginPath()
      ctx.moveTo(0, w.height)
      for (let x = 0; x <= w.width; x += 6) {
        ctx.lineTo(x, w.level + Math.sin(x * 0.03 + w.time * 1.6) * (3 + w.slosh * 0.6))
      }
      ctx.lineTo(w.width, w.height)
      const fill = ctx.createLinearGradient(0, w.level, 0, w.height)
      fill.addColorStop(0, 'rgba(190,244,255,.62)')
      fill.addColorStop(1, 'rgba(110,190,250,.72)')
      ctx.fillStyle = fill
      ctx.fill()
      ctx.strokeStyle = '#effdff'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }

  /* Phones may drop the GPU context in the background, so the painter can be rebuilt. */
  function createWebGL(canvas, source) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true })
    if (!gl) return null
    let paint = buildPainter(gl, canvas, source)
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      paint = () => {}
    })
    canvas.addEventListener('webglcontextrestored', () => { paint = buildPainter(gl, canvas, source) })
    return (view) => paint(view)
  }

  /* Returns the canvas actually in use: a failed WebGL canvas cannot switch to 2D. */
  function create(canvas, source) {
    try {
      const paint = createWebGL(canvas, source)
      if (paint) return { canvas, paint }
    } catch (error) {
      console.error('WebGL 물 효과를 만들지 못해 기본 물결로 대체합니다:', error)
    }
    const flat = canvas.cloneNode(false)
    canvas.replaceWith(flat)
    return { canvas: flat, paint: createFlat(flat) }
  }

  root.Coco = { ...root.Coco, water: { create } }
})(window)
