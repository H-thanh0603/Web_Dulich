import * as THREE from 'three'

/** Shape of the land and the helpers that place things on it. */

export const STATION_GAP = 130
export const WATER = 1.5
export const stationZ = (i: number) => -i * STATION_GAP
const { lerp, smoothstep } = THREE.MathUtils

// deterministic value noise, so the world looks the same on every visit
export const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
export function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
export function fbm(x: number, y: number) {
  let sum = 0, amp = 0.5
  for (let i = 0; i < 5; i++) {
    sum += amp * noise(x, y)
    x = x * 2.03 + 17
    y = y * 2.03 + 5
    amp *= 0.5
  }
  return sum
}

/** 1 at the station, fading to 0 halfway to its neighbours */
export const zone = (z: number, i: number) => smoothstep(1 - Math.abs(z - stationZ(i)) / STATION_GAP, 0.15, 0.75)

export const roadX = (z: number) => 3 + Math.sin(z * 0.055) * 7 + Math.sin(z * 0.017) * 3
export const riverX = (z: number) => -13 + Math.sin(z * 0.043 + 2) * 5
export const spineX = (z: number) => 19 + Math.sin(z * 0.11) * 4
export const roadHeight = (z: number) => 3 + noise(z * 0.03, 4) * 1.6

export function height(x: number, z: number) {
  // Tà Xùa opens up to the right so the spine ridge stands against the sky
  const open = x > 0 ? 1 - 0.8 * zone(z, 0) : 1
  const valley = smoothstep(Math.abs(x - 2), 10, 48) * open
  let h = 0.6 + fbm(x * 0.05 + 3, z * 0.05) * 10 + valley * (5 + fbm(x * 0.028, z * 0.028 + 9) * 34)
  // gullies running down the flanks
  h -= valley * Math.abs(noise(x * 0.16, z * 0.11) - 0.5) * 7

  // Tà Xùa: the winding "dinosaur spine" ridge
  const spine = zone(z, 0)
  if (spine > 0) {
    const dx = x - spineX(z)
    h += spine * Math.exp(-dx * dx / 9) * (9 + noise(z * 0.3, 1) * 5 + noise(z * 1.1, 2) * 1.5)
  }
  // Mù Cang Chải: a rounded hill for the rice terraces
  h += zone(z, 2) * 10 * Math.exp(-((x - 17) ** 2 + (z - stationZ(2)) ** 2) / 300)
  // Hà Giang: sharp limestone peaks
  const karst = zone(z, 3)
  if (karst > 0) {
    const n = Math.max(0, noise(x * 0.12, z * 0.12) - 0.44)
    h += karst * n * (44 + noise(x * 0.5, z * 0.5) * 12) * smoothstep(Math.abs(x - roadX(z)), 6, 14)
  }

  // carve the road bench and the river bed
  h = lerp(h, roadHeight(z), 1 - smoothstep(Math.abs(x - roadX(z)), 1.3, 5))
  return lerp(h, 0.2, 1 - smoothstep(Math.abs(x - riverX(z)), 1.6, 7))
}

/** terraces are drawn where this is high; keep in sync with the shader below */
export const onTerrace = (x: number, z: number) => Math.abs(z - stationZ(2)) < 50 && Math.abs(x - 17) < 24

export interface Place { x: number; z: number; y?: number; size?: number; turn?: number; color?: string }

/** Many copies of one model in a single draw call */
export function instances(geometry: THREE.BufferGeometry, material: THREE.Material, places: Place[], shadows = true) {
  const mesh = new THREE.InstancedMesh(geometry, material, places.length)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  places.forEach((p, i) => {
    dummy.position.set(p.x, p.y ?? height(p.x, p.z), p.z)
    dummy.scale.setScalar(p.size ?? 1)
    dummy.rotation.y = p.turn ?? 0
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    if (p.color) mesh.setColorAt(i, color.set(p.color))
  })
  mesh.castShadow = mesh.receiveShadow = shadows
  return mesh
}

/** splits far-reaching scatter into blocks the camera can skip */
export function chunked(geometry: THREE.BufferGeometry, material: THREE.Material, places: Place[], shadows = true) {
  const blocks = new Map<number, Place[]>()
  for (const place of places) {
    const key = Math.floor(place.z / 70)
    blocks.set(key, [...(blocks.get(key) ?? []), place])
  }
  return new THREE.Group().add(...[...blocks.values()].map((block) => instances(geometry, material, block, shadows)))
}

/** random spots across the world that pass `keep` */
export function sow(count: number, seed: number, keep: (x: number, z: number, y: number) => boolean) {
  const places: Place[] = []
  for (let i = 0; i < count * 6 && places.length < count; i++) {
    // denser near the flight path, where detail is visible
    const u = hash(i, seed) * 2 - 1
    const x = Math.sign(u) * Math.abs(u) ** 1.4 * 75
    const z = 90 - hash(i, seed + 1) * 540
    if (Math.abs(x - roadX(z)) < 2.4 || Math.abs(x - riverX(z)) < 4) continue
    const y = height(x, z)
    if (!keep(x, z, y)) continue
    places.push({ x, z, y: y - 0.05, size: 0.55 + hash(i, seed + 2) * 0.75, turn: hash(i, seed + 3) * 6.28 })
  }
  return places
}

export const pick = <T,>(list: T[], n: number) => list[Math.floor(hash(n, 7) * list.length)]

export function softTexture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
export function puff(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${color},${alpha})`)
  g.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}
/** a lumpy cloud built from many small puffs */
export const cloudTexture = () =>
  softTexture((ctx) => {
    for (let i = 0; i < 90; i++) {
      const dx = (hash(i, 1) - 0.5) * 170, dy = (hash(i, 2) - 0.5) * 60
      puff(ctx, 128 + dx, 128 + dy, 20 + hash(i, 3) * 26 * (1 - Math.abs(dx) / 120), '255,255,255', 0.2)
    }
  })

