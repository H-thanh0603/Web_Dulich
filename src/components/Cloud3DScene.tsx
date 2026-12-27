import { useEffect, useRef } from 'react'

/**
 * Real-time 3D scene: mountains rising out of a volumetric sea of clouds,
 * ray-marched in one fragment shader (no 3D library, no model files).
 */

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;
uniform vec2 res;
uniform float time;
uniform vec2 look;
uniform float seed;
uniform sampler2D noiseTex;
uniform sampler2D groundTex;

// each texel carries its cell's four corners: interpolating here, not in the
// sampler, keeps slopes smooth instead of terraced
float ground(vec2 x) {
  vec2 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  vec4 c = texture2D(groundTex, (i + 0.5) / 256.0);
  return mix(mix(c.r, c.g, f.x), mix(c.b, c.a, f.x), f.y);
}

float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  vec2 uv = i.xy + vec2(37.0, 17.0) * i.z + f.xy;
  vec2 rg = texture2D(noiseTex, (uv + 0.5) / 256.0).rg;
  return mix(rg.r, rg.g, f.z);
}

float terrain(vec2 p) {
  vec2 q = p * 0.3 + seed;
  float h = 0.0, a = 1.0;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(ground(q) * 2.0 - 1.0);
    h += a * n * n;
    q = mat2(1.6, 1.2, -1.2, 1.6) * q;
    a *= 0.46;
  }
  // a valley along the flight path keeps the camera clear of the ridges
  // narrow screens see only the middle, so keep the valley shallow there
  return h * 2.15 - 1.2 - 1.1 * clamp(res.x / res.y - 0.6, 0.0, 1.0) * exp(-p.x * p.x * 0.18);
}

// finer octaves for shading only, too costly for every march step
float detail(vec2 p) {
  return 0.07 * ground(p * 5.0) + 0.028 * ground(p * 13.0) + 0.01 * ground(p * 31.0);
}

float cloudDensity(vec3 p) {
  vec3 q = p * 0.85 + vec3(time * 0.11, 0.0, time * 0.04);
  float n = 0.55 * noise3(q) + 0.28 * noise3(q * 2.3) + 0.12 * noise3(q * 5.1) + 0.05 * noise3(q * 11.0);
  float shape = smoothstep(0.0, 0.3, p.y) * (1.0 - smoothstep(0.55, 1.35, p.y));
  return clamp((n - 0.45) * 6.0, 0.0, 1.0) * shape;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * res) / res.y;
  vec3 ro = vec3(0.0, 3.05 - look.y * 0.35, time * 0.22);
  float yaw = look.x * 0.45;
  vec3 rd = normalize(vec3(uv.x, uv.y - 0.13 - look.y * 0.12, 1.25));
  rd.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * rd.xz;

  vec3 sun = normalize(vec3(0.42, 0.16, 0.9));
  float glow = max(dot(rd, sun), 0.0);
  vec3 haze = mix(vec3(0.62, 0.55, 0.55), vec3(1.0, 0.66, 0.34), pow(glow, 3.0));
  vec3 sky = mix(haze, vec3(0.12, 0.24, 0.38), smoothstep(0.0, 0.38, rd.y));
  sky += vec3(1.0, 0.72, 0.36) * (0.35 * pow(glow, 24.0) + 1.3 * pow(glow, 900.0));

  float t = 0.1, hit = -1.0;
  for (int i = 0; i < 130; i++) {
    vec3 p = ro + rd * t;
    float d = p.y - terrain(p.xz);
    if (d < 0.0015 * t) { hit = t; break; }
    t += max(d * 0.38, 0.006 * t);
    if (t > 34.0 || (p.y > 3.2 && rd.y > 0.0)) break;
  }

  vec3 col = sky;
  if (hit > 0.0) {
    vec3 p = ro + rd * hit;
    float e = 0.004 + 0.0012 * hit;
    float h = terrain(p.xz) + detail(p.xz);
    vec2 dx = p.xz + vec2(e, 0.0), dz = p.xz + vec2(0.0, e);
    vec3 n = normalize(vec3(h - terrain(dx) - detail(dx), e, h - terrain(dz) - detail(dz)));
    float lit = max(dot(n, sun), 0.0);
    vec3 rock = mix(vec3(0.055, 0.12, 0.09), vec3(0.17, 0.16, 0.11), ground(p.xz * 7.0));
    rock = mix(vec3(0.16, 0.13, 0.11), rock, smoothstep(0.35, 0.65, n.y));
    rock *= 0.7 + 0.6 * ground(p.xz * 23.0);
    col = rock * (vec3(0.55, 0.65, 0.8) * (0.55 + 0.45 * n.y) + vec3(2.6, 1.5, 0.7) * lit);
    col = mix(col, haze, 1.0 - exp(-0.0009 * hit * hit));
  }

  // march only through the slab that holds the cloud sea
  float maxT = hit > 0.0 ? hit : 30.0;
  float near = 0.0, far = maxT;
  if (abs(rd.y) > 0.001) {
    float a = (0.0 - ro.y) / rd.y, b = (1.35 - ro.y) / rd.y;
    near = max(min(a, b), 0.0);
    far = min(max(a, b), maxT);
  }
  if (far > near) {
    vec4 sum = vec4(0.0);
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float s = near + jitter * 0.09;
    for (int i = 0; i < 64; i++) {
      if (s > far || sum.a > 0.98) break;
      float step = max(0.075, s * 0.045);
      vec3 p = ro + rd * s;
      float d = cloudDensity(p);
      if (d > 0.01) {
        float light = clamp((d - cloudDensity(p + sun * 0.3)) * 1.8, 0.0, 1.0);
        vec3 c = mix(vec3(0.42, 0.45, 0.56), vec3(0.93, 0.89, 0.86), smoothstep(0.15, 1.0, p.y));
        c += vec3(1.0, 0.55, 0.22) * light * (0.55 + pow(glow, 4.0));
        c = mix(c, haze, 1.0 - exp(-0.0009 * s * s));
        float alpha = min(d * step * 3.2, 1.0);
        sum += vec4(c * alpha, alpha) * (1.0 - sum.a);
      }
      s += step;
    }
    col = col * (1.0 - sum.a) + sum.rgb;
  }

  gl_FragColor = vec4(pow(col, vec3(0.95)), 1.0);
}
`

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

function createNoiseTextures(gl: WebGLRenderingContext) {
  const size = 256
  const base = new Uint8Array(size * size)
  let state = 1
  for (let i = 0; i < base.length; i++) {
    state = (state * 48271) % 2147483647
    base[i] = state & 255
  }
  const at = (x: number, y: number) => base[(y % size) * size + (x % size)]
  const upload = (unit: number, filter: number, channels: (x: number, y: number) => number[]) => {
    const data = new Uint8Array(size * size * 4)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) data.set(channels(x, y), (y * size + x) * 4)
    }
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    return texture
  }
  return [
    // green holds the next z slice, so one lookup interpolates 3D noise
    upload(0, gl.LINEAR, (x, y) => [at(x, y), at(x + 37, y + 17), 0, 255]),
    upload(1, gl.NEAREST, (x, y) => [at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)]),
  ]
}

interface Cloud3DSceneProps {
  playing: boolean
  /** Picks a different mountain range per destination */
  seed: number
  /** Called when the device cannot render the scene, so the photo can stay */
  onUnavailable: () => void
}

export default function Cloud3DScene({ playing, seed, onUnavailable }: Cloud3DSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const live = useRef({ playing, seed, onUnavailable })
  useEffect(() => {
    live.current = { playing, seed, onUnavailable }
  })

  useEffect(() => {
    const canvas = canvasRef.current!
    const gl = canvas.getContext('webgl', { antialias: false, failIfMajorPerformanceCaveat: true })
    const program = gl && createProgram(gl)
    if (!gl || !program) {
      live.current.onUnavailable()
      return
    }

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const textures = createNoiseTextures(gl)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uRes = uniform('res')
    const uTime = uniform('time')
    const uLook = uniform('look')
    const uSeed = uniform('seed')
    gl.uniform1i(uniform('groundTex'), 1)

    const look = { x: 0, y: 0, tx: 0, ty: 0 }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      look.tx = (e.clientX / window.innerWidth - 0.5) * 2
      look.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', move, { passive: true })

    let visible = true
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    observer.observe(canvas)

    let frame = 0
    let last = 0
    let time = 14
    let quality = 1
    let slow = 0
    let drawn = ''

    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      const elapsed = now - last
      if (elapsed < 30 || !visible) return // ~30 fps is enough for slow clouds
      last = now

      // drop resolution on weaker GPUs
      slow = elapsed > 45 && elapsed < 500 ? slow + 1 : 0
      if (slow > 12 && quality > 0.7) {
        quality -= 0.1
        slow = 0
      }

      if (live.current.playing) time += Math.min(elapsed, 100) / 1000
      look.x += (look.tx - look.x) * 0.08
      look.y += (look.ty - look.y) * 0.08

      // match the screen's real pixels, up to 1920 across
      const scale = quality * Math.min(window.devicePixelRatio, 1920 / canvas.clientWidth)
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      const key = `${time}|${width}x${height}|${live.current.seed}|${look.x.toFixed(3)},${look.y.toFixed(3)}`
      if (key === drawn) return
      drawn = key

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(uRes, width, height)
      gl.uniform1f(uTime, time)
      gl.uniform2f(uLook, look.x, look.y)
      gl.uniform1f(uSeed, live.current.seed)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.style.opacity = '1'
    }
    frame = requestAnimationFrame(render)

    const lost = () => live.current.onUnavailable()
    canvas.addEventListener('webglcontextlost', lost)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      canvas.removeEventListener('webglcontextlost', lost)
      textures.forEach((texture) => gl.deleteTexture(texture))
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700"
    />
  )
}
