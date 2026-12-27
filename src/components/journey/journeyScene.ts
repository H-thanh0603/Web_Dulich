import * as THREE from 'three'
import * as model from './models'
import { SPOTS } from './spots'
import { addDetails } from './details'
import { createEffects } from './effects'
import {
  STATION_GAP, WATER, chunked, cloudTexture, hash, height, instances, noise, onTerrace, pick, puff, riverX, roadHeight,
  roadX, softTexture, sow, spineX, stationZ, type Place,
} from './world'

const { clamp, lerp, smoothstep } = THREE.MathUtils

/**
 * Miniature highland world flown through by scrolling.
 * progress 0 = high above the cloud sea, 1..4 = the four destinations.
 */

const STRIPS = 10
const STRIP_LENGTH = 700 / STRIPS

/** ground geometry for one slice of the world; normals come from the height field, so slices join cleanly */
function createStrip(index: number, material: THREE.Material) {
  const geometry = new THREE.PlaneGeometry(240, STRIP_LENGTH, 260, 68)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0, 150 - STRIP_LENGTH * (index + 0.5))
  const position = geometry.attributes.position as THREE.BufferAttribute
  const normal = geometry.attributes.normal as THREE.BufferAttribute
  const up = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    position.setY(i, height(x, z))
    up.set(height(x - 0.5, z) - height(x + 0.5, z), 1, height(x, z - 0.5) - height(x, z + 0.5)).normalize()
    normal.setXYZ(i, up.x, up.y, up.z)
  }

  const colors = new Float32Array(position.count * 3)
  const color = new THREE.Color()
  const rockColor = new THREE.Color('#77706a')
  const shore = new THREE.Color('#a8976e')
  const palette = [
    ['#2c5138', '#6d8a42', '#c0aa6c'], // Tà Xùa: pine slopes and dry grass
    ['#2b5c40', '#5f9c56', '#a9c183'], // Y Tý: wet green
    ['#5f7a2a', '#d99a1f', '#f4d055'], // Mù Cang Chải: ripe rice
    ['#3c5238', '#76805c', '#b4ae98'], // Hà Giang: grey-green karst
  ].map((stops) => stops.map((hex) => new THREE.Color(hex)))
  const mix = [new THREE.Color(), new THREE.Color(), new THREE.Color()]

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const nearest = clamp(-z / STATION_GAP, 0, 3)
    const a = Math.floor(nearest), b = Math.min(a + 1, 3)
    const t = smoothstep(nearest - a, 0.25, 0.75)
    mix.forEach((c, k) => c.copy(palette[a][k]).lerp(palette[b][k], t))
    const level = clamp((y - 3) / 24 + (noise(x * 0.3, z * 0.3) - 0.5) * 0.7, 0, 1)
    color.copy(mix[0]).lerp(mix[1], Math.min(level * 2, 1))
    if (level > 0.5) color.lerp(mix[2], (level - 0.5) * 2)
    // steep faces show bare rock, banks show sand
    color.lerp(rockColor, smoothstep(1 - normal.getY(i), 0.3, 0.6))
    if (y < WATER + 0.7) color.lerp(shore, 0.8)
    color.multiplyScalar(0.82 + noise(x * 0.9, z * 0.9) * 0.36)
    colors.set([color.r, color.g, color.b], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}

function createTerrain() {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGround;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vGround;
        float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float gNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + 1.0), f.x), f.y);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // per-pixel grain: soil patches, grass clumps and rock strata
        float grain = 0.5 * gNoise(vGround.xz * 1.7) + 0.3 * gNoise(vGround.xz * 5.3) + 0.2 * gNoise(vGround.xz * 15.0);
        float strata = gNoise(vec2(vGround.y * 3.4, (vGround.x + vGround.z) * 0.12));
        diffuseColor.rgb *= 0.62 + 0.62 * grain + 0.18 * strata;
        // rice terraces: bright paddies, shaded retaining walls, rows of plants
        float terrace = (1.0 - smoothstep(32.0, 52.0, abs(vGround.z - (${stationZ(2).toFixed(1)}))))
          * (1.0 - smoothstep(18.0, 26.0, abs(vGround.x - 17.0)));
        float level = (vGround.y + gNoise(vGround.xz * 0.35) * 0.5) / 0.85;
        float wall = 1.0 - smoothstep(0.2, 0.2 + fwidth(level), fract(level));
        float kind = gHash(vec2(floor(level), 3.0));
        vec3 paddy = mix(vec3(0.85, 0.52, 0.04), vec3(0.42, 0.5, 0.06), step(0.72, kind)) * (0.7 + 0.6 * grain);
        float rows = 0.86 + 0.28 * step(0.5, fract(level * 4.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(paddy * rows, vec3(0.16, 0.09, 0.03), wall), terrace);`)
  }
  return new THREE.Group().add(...Array.from({ length: STRIPS }, (_, i) => createStrip(i, material)))
}

// one mood per stop: start, then the four destinations
const MOODS = [
  { top: '#6f86b8', low: '#f5bda0', sun: '#ffc08a', power: 2.4, ambient: 0.9 }, // dawn
  { top: '#7ea6cc', low: '#f8d3a0', sun: '#ffd49a', power: 2.9, ambient: 0.95 }, // sunrise
  { top: '#4f93cf', low: '#cfe6ee', sun: '#fff8ec', power: 2.6, ambient: 1.25 }, // clear morning
  { top: '#7d86ae', low: '#f6b867', sun: '#ffa640', power: 3.3, ambient: 0.85 }, // golden hour
  { top: '#070d24', low: '#27345e', sun: '#93a8ff', power: 1.3, ambient: 0.9 }, // night
]

function createSky() {
  const uniforms = {
    top: { value: new THREE.Color() },
    low: { value: new THREE.Color() },
    sun: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0.22, 0.12, -1).normalize() },
    night: { value: 0 },
  }
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(500, 32, 24),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `varying vec3 vDir;
        void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 top, low, sun, sunDir; uniform float night; varying vec3 vDir;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
        void main() {
          vec3 d = normalize(vDir);
          vec3 col = mix(low, top, smoothstep(0.0, 0.32, d.y));
          // high streaked clouds
          vec2 uv = d.xz / max(d.y + 0.12, 0.05);
          float wisp = n(uv * vec2(1.2, 4.0)) * 0.6 + n(uv * vec2(3.0, 11.0)) * 0.3 + n(uv * 23.0) * 0.1;
          col = mix(col, mix(vec3(1.0), sun, 0.55), smoothstep(0.55, 0.85, wisp) * smoothstep(0.02, 0.2, d.y) * (0.7 - night * 0.55));
          float facing = max(dot(d, sunDir), 0.0);
          col += sun * (pow(facing, 14.0) * 0.28 + smoothstep(0.9993, 0.9996, facing)) * (1.0 - night * 0.45);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.renderOrder = -1
  mesh.frustumCulled = false
  return { mesh, uniforms }
}

export function createJourney(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  // draw at least at the screen's own pixels, up to 2x on dense displays
  let ratio = clamp(window.devicePixelRatio, 1, 2)
  let quality = 2 // 2: everything, 1: no bloom, 0: plain render
  renderer.setPixelRatio(ratio)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false // redrawn every other frame
  let frames = 0

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#ffffff', 55, 250)
  const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 900)
  const sky = createSky()
  const sun = new THREE.DirectionalLight()
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.5
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 })
  const ambient = new THREE.HemisphereLight('#cfe0ff', '#4a4632')
  scene.add(sky.mesh, sun, sun.target, ambient, createTerrain())

  const solid = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const glowing = new THREE.MeshBasicMaterial({ vertexColors: true })

  // ---- vegetation ----
  const dry = (x: number, z: number, y: number) => y > 2.2 && !onTerrace(x, z)
  scene.add(
    chunked(model.pine(), solid, sow(3800, 11, (x, z, y) => dry(x, z, y) && noise(x * 0.09, z * 0.09) > 0.47 && y < 34)),
    instances(
      model.broadleaf(),
      solid,
      sow(1700, 23, (x, z, y) => dry(x, z, y) && noise(x * 0.12 + 40, z * 0.12) > 0.55 && y < 22).map((p, i) => ({
        ...p,
        // Tà Xùa blossom pinks among the greens
        color: p.z > -60 && i % 6 === 0 ? '#e9a1b4' : pick(['#3f7037', '#57883c', '#356047', '#7c9440'], i),
      })),
    ),
    chunked(model.rock(), solid, sow(1500, 31, (_x, _z, y) => y > 2).map((p, i) => ({
      ...p, size: p.size! * (i % 9 === 0 ? 2.6 : 1), color: pick(['#8a857c', '#6f6c66', '#a29b8c'], i),
    }))),
    chunked(model.tuft(), solid, sow(9000, 47, (x, z, y) => y > 1.8 && y < 18 && !onTerrace(x, z)).map((p, i) => ({
      ...p, color: pick(p.z < -325 ? ['#6f8a4a', '#8d9a60'] : ['#6f9b3f', '#9aae4c', '#c2b45c', '#57843a'], i),
    })), false),
    // ripe rice standing in the paddies
    chunked(model.tuft(), solid, sow(5000, 53, (x, z, y) => onTerrace(x, z) && y > 2).map((p, i) => ({
      ...p, size: p.size! * 0.8, color: pick(['#e8b32c', '#f3cf55', '#c99a1e'], i),
    })), false),
  )
  // Hà Giang buckwheat fields
  const flowers: Place[] = []
  for (let i = 0; i < 2600; i++) {
    const cx = [12, -4, 16][i % 3], cz = stationZ(3) + [8, -10, -24][i % 3]
    const x = cx + (hash(i, 61) - 0.5) * 11, z = cz + (hash(i, 62) - 0.5) * 13
    if (Math.abs(x - roadX(z)) < 2) continue
    flowers.push({ x, z, size: 0.5 + hash(i, 63) * 0.5, turn: i, color: pick(['#f0a6c0', '#ffd9e6', '#d9729c'], i) })
  }
  scene.add(instances(model.tuft(), solid, flowers, false))

  // ---- villages ----
  const village = (
    geometry: THREE.BufferGeometry, station: number, centre: number, count: number, seed: number,
    window: [number, number],
  ) => {
    const places: Place[] = []
    for (let i = 0; i < count * 8 && places.length < count; i++) {
      const x = centre + (hash(i, seed) - 0.5) * 24
      const z = stationZ(station) + (hash(i, seed + 1) - 0.5) * 36
      if (Math.abs(x - roadX(z)) < 3 || Math.abs(x - riverX(z)) < 5) continue
      if (places.some((p) => Math.hypot(p.x - x, p.z - z) < 3.6)) continue
      places.push({ x, z, size: 0.85 + hash(i, seed + 2) * 0.35, turn: (hash(i, seed + 3) - 0.5) * 1.4 })
    }
    scene.add(instances(geometry, solid, places), instances(model.windows(...window), glowing, places, false))
    return places
  }
  const chimneys = [
    ...village(model.stiltHouse(), 0, 8, 9, 71, [0.58, 1.55]),
    ...village(model.earthHouse(), 1, 11, 30, 73, [0.89, 0.85]),
    ...village(model.stiltHouse(), 2, -3, 11, 79, [0.58, 1.55]),
    ...village(model.stoneHouse(), 3, 11, 16, 83, [0.78, 0.65]),
  ]

  // ---- people and animals ----
  const around = (station: number, cx: number, spread: number, count: number, seed: number) =>
    Array.from({ length: count }, (_, i) => ({
      x: cx + (hash(i, seed) - 0.5) * spread,
      z: stationZ(station) + (hash(i, seed + 1) - 0.5) * 26,
      turn: hash(i, seed + 2) * 6.28,
    }))
  const clothes = ['#c8443c', '#2f6db0', '#7b3f8c', '#e0902f', '#2e8a6a']
  scene.add(
    instances(model.person(), solid, [...around(1, 8, 18, 16, 91), ...around(2, 14, 20, 26, 93), ...around(3, 9, 18, 12, 95)]
      .map((p, i) => ({ ...p, color: pick(clothes, i) }))),
    instances(model.buffalo(), solid, [...around(1, -2, 8, 5, 97), ...around(2, 2, 10, 6, 99)]),
  )

  // ---- landmarks ----
  const landmark = (geometry: THREE.BufferGeometry, x: number, z: number, size = 1, lift = 0) => {
    const mesh = new THREE.Mesh(geometry, solid)
    mesh.position.set(x, height(x, z) + lift, z)
    mesh.scale.setScalar(size)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  landmark(model.loneTree(), SPOTS.taxua[1].x, stationZ(0) + SPOTS.taxua[1].dz, 1.25)
  const deck = landmark(model.deck(), SPOTS.taxua[2].x, stationZ(0) + SPOTS.taxua[2].dz, 1, 2.4)
  scene.add(instances(model.person(), solid, [-1.4, -0.2, 1.3].map((dx, i) => ({
    x: deck.position.x + dx, z: deck.position.z - 0.8, y: deck.position.y + 0.1, color: clothes[i],
  }))))
  const towerAt = { x: SPOTS.hagiang[0].x, z: stationZ(3) + SPOTS.hagiang[0].dz }
  const tower = landmark(model.flagTower(), towerAt.x, towerAt.z)
  const flagGeometry = new THREE.PlaneGeometry(2.6, 1.6, 16, 6).translate(1.3, 0, 0)
  const flag = new THREE.Mesh(flagGeometry, new THREE.MeshLambertMaterial({
    side: THREE.DoubleSide,
    map: softTexture((ctx) => {
      ctx.fillStyle = '#d32018'
      ctx.fillRect(0, 0, 256, 256)
      ctx.fillStyle = '#ffdf2b'
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 26 : 66, a = (i * Math.PI) / 5
        ctx.lineTo(128 + Math.sin(a) * r * 0.66, 128 - Math.cos(a) * r)
      }
      ctx.fill()
    }),
  }))
  flag.position.set(towerAt.x, tower.position.y + 7.1, towerAt.z)
  scene.add(flag)

  // ---- river, road, traffic ----
  const ribbon = (centre: (z: number) => number, halfWidth: number, y: (z: number) => number) => {
    const g = new THREE.PlaneGeometry(1, 700, 1, 1400).rotateX(-Math.PI / 2).translate(0, 0, -200)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i), side = Math.sign(p.getX(i))
      p.setXYZ(i, centre(z) + side * halfWidth, y(z), z)
    }
    g.computeVertexNormals()
    return g
  }
  const water = new THREE.MeshPhongMaterial({ color: '#2f8a92', specular: '#ffe2b0', shininess: 90, transparent: true, opacity: 0.9 })
  const waterTime = { value: 0 }
  water.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterTime
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWater;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWater = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWater;\nuniform float uTime;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ripple = sin(vWater.z * 3.1 + uTime * 2.4 + sin(vWater.x * 2.7)) * sin(vWater.x * 4.3 - uTime + vWater.z);
        diffuseColor.rgb += smoothstep(0.55, 1.0, ripple) * 0.35;`)
  }
  const asphalt = new THREE.MeshLambertMaterial({ color: '#57524c' })
  const paint = new THREE.MeshBasicMaterial({ color: '#d9bd76' })
  const roadMesh = new THREE.Mesh(ribbon(roadX, 1.25, (z) => roadHeight(z) + 0.12), asphalt)
  roadMesh.receiveShadow = true
  scene.add(
    new THREE.Mesh(ribbon(riverX, 3.6, () => WATER), water),
    roadMesh,
    new THREE.Mesh(ribbon(roadX, 0.07, (z) => roadHeight(z) + 0.15), paint),
  )

  const vehicle = (geometry: THREE.BufferGeometry, speed: number, offset: number, lane: number) => {
    const mesh = new THREE.Mesh(geometry, solid)
    mesh.castShadow = true
    scene.add(mesh)
    return { mesh, speed, offset, lane }
  }
  const traffic = [
    vehicle(model.bus(), 5.5, 0, 1),
    vehicle(model.motorbike(), 8, 27, -1),
    vehicle(model.motorbike(), 6.5, 52, 1),
  ]

  // ---- sky life ----
  const birds = instances(model.bird(), solid, Array.from({ length: 24 }, () => ({ x: 0, z: 0, y: 0 })), false)
  birds.frustumCulled = false
  scene.add(birds)
  const bird = new THREE.Object3D()

  const sprite = (map: THREE.Texture, options: THREE.SpriteMaterialParameters = {}) =>
    new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, ...options })
  const glowMap = softTexture((ctx) => {
    puff(ctx, 128, 128, 128, '255,150,50', 0.7)
    puff(ctx, 128, 128, 40, '255,236,170', 1)
  })
  const lanternMaterial = sprite(glowMap, { blending: THREE.AdditiveBlending })
  const lanterns = Array.from({ length: 70 }, (_, i) => {
    const s = new THREE.Sprite(lanternMaterial)
    s.position.set((hash(i, 100) - 0.5) * 56, 8, stationZ(3) + (hash(i, 101) - 0.5) * 70)
    s.scale.setScalar(0.6 + hash(i, 102) * 0.9)
    scene.add(s)
    return s
  })
  const headlight = new THREE.Sprite(lanternMaterial)
  headlight.scale.setScalar(2.4)
  scene.add(headlight)

  const starGeometry = new THREE.BufferGeometry()
  const stars = new Float32Array(1600 * 3)
  for (let i = 0; i < 1600; i++) {
    stars.set([(hash(i, 110) - 0.5) * 520, 18 + hash(i, 111) * 170, stationZ(3) - 80 - hash(i, 112) * 160], i * 3)
  }
  starGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3))
  const starMaterial = new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, transparent: true, fog: false })
  scene.add(new THREE.Points(starGeometry, starMaterial))

  // chimney smoke
  const smokeMap = cloudTexture()
  const smokeMaterial = sprite(smokeMap, { opacity: 0.4 })
  const smoke = chimneys.filter((_, i) => i % 3 === 0).flatMap((home, n) =>
    [0, 1, 2].map((k) => {
      const s = new THREE.Sprite(smokeMaterial)
      scene.add(s)
      return { s, home, y: height(home.x, home.z) + 2.9, phase: k / 3 + n * 0.17 }
    }),
  )

  // the cloud sea settles in the low ground, leaving the villages clear
  const cloudMaterial = sprite(cloudTexture(), { opacity: 0.62 })
  const clouds: { s: THREE.Sprite; x: number; speed: number }[] = []
  for (let i = 0; i < 2600 && clouds.length < 460; i++) {
    const x = (hash(i, 90) - 0.5) * 190
    const z = 110 - hash(i, 91) * 610
    const nearStop = [0, 1, 2, 3].some((k) => Math.abs(z - stationZ(k) - 8) < 30 && Math.abs(x - 7) < 20)
    if (nearStop || height(x, z) > 7) continue
    const s = new THREE.Sprite(cloudMaterial)
    s.position.set(x, 3.6 + hash(i, 92) * 3, z)
    const size = 10 + hash(i, 93) * 17
    s.scale.set(size, size * 0.5, 1)
    scene.add(s)
    clouds.push({ s, x, speed: 0.4 + hash(i, 94) })
  }

  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 66, 105),
    ...[0, 1, 2, 3].map((i) => new THREE.Vector3([-6, -5, -7, -4][i], [22, 19, 22, 20][i], stationZ(i) + 36)),
  ])
  const aim = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 26, 0),
    ...[0, 1, 2, 3].map((i) => new THREE.Vector3([4, 5, 6, 4][i], [8, 6, 8, 7][i], stationZ(i) - 2)),
  ])

  const spots = Object.values(SPOTS).flatMap((list, station) =>
    list.map((spot, order) => {
      const z = stationZ(station) + spot.dz
      const x = spot.name === 'Sống lưng khủng long' ? spineX(z) : spot.x
      return { station, order, at: new THREE.Vector3(x, height(x, z) + spot.lift, z) }
    }),
  )

  // layered silhouettes on the horizon give the world its depth
  const ranges = [0, 1, 2].map((layer) => {
    const material = new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide })
    const reach = 122 + layer * 34
    const crest = (t: number) => 20 + layer * 12 + noise(t * 0.035, layer * 9) * 30 + noise(t * 0.13, layer) * 9
    const curtain = (length: number, place: (t: number) => [number, number]) => {
      const geometry = new THREE.PlaneGeometry(1, 1, 220, 1)
      const position = geometry.attributes.position
      for (let i = 0; i < position.count; i++) {
        const t = (position.getX(i) + 0.5) * length
        const [x, z] = place(t)
        position.setXYZ(i, x, position.getY(i) > 0 ? crest(t + x) : -10, z)
      }
      scene.add(new THREE.Mesh(geometry, material))
    }
    curtain(800, (t) => [-reach, 150 - t])
    curtain(800, (t) => [reach, 150 - t])
    curtain(440, (t) => [t - 220, -555 - layer * 34])
    return material
  })

  const animateDetails = addDetails(scene, solid)
  const effects = createEffects(renderer, scene, camera)
  const size = new THREE.Vector2(1, 1)
  let focusAmount = 0
  const focusPoint = new THREE.Vector3()
  const view = new THREE.Vector3()

  const target = new THREE.Vector3()
  const projected = new THREE.Vector3()
  const a = new THREE.Color(), b = new THREE.Color()
  let slowFrames = 0

  return {
    resize(width: number, height_: number) {
      size.set(width, height_)
      renderer.setSize(width, height_, false)
      effects.setSize(width, height_, ratio)
      camera.aspect = width / height_
      // tall screens need a wider lens to keep the landmarks in frame
      camera.fov = camera.aspect < 1 ? 74 : 52
      camera.updateProjectionMatrix()
    },
    /**
     * progress in station units (0..4), time and delta in seconds.
     * `focus` is the index of a named spot to fly up to, or -1.
     * Returns where each named spot sits on screen (fractions of the canvas), or null.
     */
    render(progress: number, time: number, pointerX: number, delta: number, focus: number) {
      // step down gradually on GPUs that cannot keep up
      slowFrames = delta > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 2)
      if (slowFrames > 40) {
        slowFrames = 0
        if (quality === 2) quality = 1
        else if (ratio > 1) ratio = Math.max(1, ratio - 0.35)
        else if (quality === 1) quality = 0
        else ratio = Math.max(0.75, ratio - 0.15)
        effects.bloom.enabled = quality === 2
        renderer.setPixelRatio(ratio)
        renderer.setSize(size.x, size.y, false)
        effects.setSize(size.x, size.y, ratio)
      }

      const t = clamp(progress / 4, 0, 1)
      path.getPoint(t, camera.position)
      aim.getPoint(t, target)
      camera.position.x += pointerX * 4
      // ease towards a chosen spot, and back out again
      const chosen = spots[focus]
      focusAmount += ((chosen ? 1 : 0) - focusAmount) * (1 - Math.exp(-delta * 3.5))
      if (chosen) focusPoint.lerp(chosen.at, focusPoint.lengthSq() ? 1 - Math.exp(-delta * 5) : 1)
      view.copy(target)
      if (focusAmount > 0.001) {
        camera.position.lerp(projected.set(focusPoint.x - 7, focusPoint.y + 6, focusPoint.z + 15), focusAmount)
        // aim left of the spot so it sits clear of the story card
        view.lerp(projected.set(focusPoint.x - (camera.aspect > 1 ? 5 : 0), focusPoint.y - 1, focusPoint.z), focusAmount)
      }
      camera.lookAt(view)
      sky.mesh.position.copy(camera.position)
      sun.target.position.copy(target)
      sun.position.copy(target).add(projected.set(-50, 48, 22))

      const i = Math.min(Math.floor(progress), 3)
      const k = smoothstep(progress - i, 0, 1)
      const from = MOODS[i], to = MOODS[i + 1]
      const blend = (out: THREE.Color, x: string, y: string) => out.copy(a.set(x)).lerp(b.set(y), k)
      blend(sky.uniforms.top.value, from.top, to.top)
      blend(sky.uniforms.low.value, from.low, to.low)
      blend(sky.uniforms.sun.value, from.sun, to.sun)
      scene.fog!.color.copy(sky.uniforms.low.value)
      sun.color.copy(sky.uniforms.sun.value)
      sun.intensity = lerp(from.power, to.power, k)
      ambient.intensity = lerp(from.ambient, to.ambient, k)
      const night = clamp(progress - 3, 0, 1)
      sky.uniforms.night.value = night
      starMaterial.opacity = night
      lanternMaterial.opacity = night
      cloudMaterial.color.set('#ffffff').lerp(sky.uniforms.low.value, 0.22 + night * 0.4)
      waterTime.value = time
      animateDetails(time, night)
      ranges.forEach((material, layer) => {
        material.color.copy(sky.uniforms.top.value).multiplyScalar(0.55).lerp(sky.uniforms.low.value, 0.35 + layer * 0.24)
      })
      effects.bloom.strength = 0.22 + night * 0.45

      for (const c of clouds) c.s.position.x = c.x + Math.sin(time * 0.05 * c.speed + c.x) * 6
      for (const { s, home, y, phase } of smoke) {
        const life = (time * 0.12 + phase) % 1
        s.position.set(home.x + 0.6 + life * 1.6, y + life * 4, home.z)
        s.scale.setScalar(0.8 + life * 3)
      }
      lanterns.forEach((l, n) => { l.position.y = 15 + ((hash(n, 103) * 24 + time * 0.9) % 26) })

      // traffic keeps passing through whichever stretch the camera is watching
      for (const v of traffic) {
        const travelled = (time * v.speed + v.offset) % 90
        const z = target.z + (v.lane > 0 ? travelled - 55 : 35 - travelled)
        const x = roadX(z) + v.lane * 0.55
        v.mesh.position.set(x, roadHeight(z) + 0.12, z)
        v.mesh.rotation.y = Math.atan2((roadX(z + 1) - roadX(z - 1)) * v.lane, 2 * v.lane)
      }
      const lead = traffic[0].mesh
      headlight.position.set(lead.position.x, lead.position.y + 0.9, lead.position.z + 2.1)

      for (let n = 0; n < 24; n++) {
        const wing = Math.sin(time * 6 + n)
        bird.position.set(
          target.x - 30 + ((time * 2.2 + n * 1.7 + (n % 5) * 3) % 60),
          target.y + 10 + (n % 6) * 0.9 + Math.sin(time + n) * 0.7,
          target.z - 8 - (n % 7) * 2.2,
        )
        bird.scale.set(0.9, 1 + wing * 2.2, 0.9)
        bird.rotation.y = Math.PI / 2
        bird.updateMatrix()
        birds.setMatrixAt(n, bird.matrix)
      }
      birds.instanceMatrix.needsUpdate = true
      birds.visible = night < 0.5

      const flagPosition = flagGeometry.attributes.position
      for (let n = 0; n < flagPosition.count; n++) {
        const x = flagPosition.getX(n)
        flagPosition.setZ(n, Math.sin(x * 2.6 - time * 5) * 0.14 * x)
      }
      flagPosition.needsUpdate = true
      flagGeometry.computeVertexNormals()

      renderer.shadowMap.needsUpdate = frames++ % 3 === 0
      if (quality > 0) effects.render()
      else renderer.render(scene, camera)

      return spots.map(({ station, order, at }) => {
        const since = progress - (station + 1)
        // names appear one after another on approach, then clear before the next stop
        if (since < -0.3 + order * 0.08 || since > 0.4) return null
        projected.copy(at).project(camera)
        if (projected.z > 1 || Math.abs(projected.x) > 0.96 || Math.abs(projected.y) > 0.9) return null
        return { x: (projected.x + 1) / 2, y: (1 - projected.y) / 2 }
      })
    },
    dispose() {
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        mesh.geometry?.dispose()
        const material = mesh.material as THREE.SpriteMaterial | undefined
        material?.map?.dispose()
        material?.dispose()
        if (object instanceof THREE.InstancedMesh) object.dispose()
      })
      sun.dispose()
      effects.dispose()
      renderer.dispose()
    },
  }
}
