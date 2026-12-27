import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Hand-built miniatures: each model is one merged, vertex-coloured geometry. */

type V = [number, number, number]

function part(geometry: THREE.BufferGeometry, color: string, at: V = [0, 0, 0], turn: V = [0, 0, 0]) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  g.deleteAttribute('uv')
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),
      new THREE.Vector3(1, 1, 1),
    ),
  )
  const c = new THREE.Color(color)
  const count = g.attributes.position.count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return g
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
const cylinder = (top: number, bottom: number, h: number, sides = 6) =>
  new THREE.CylinderGeometry(top, bottom, h, sides)
const cone = (r: number, h: number, sides = 7) => new THREE.ConeGeometry(r, h, sides)
const ball = (r: number, detail = 0) => new THREE.IcosahedronGeometry(r, detail)
const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts)!

/** triangular prism: a pitched roof running along x */
function gable(width: number, height: number, depth: number) {
  const shape = new THREE.Shape()
  shape.moveTo(-depth / 2, 0)
  shape.lineTo(depth / 2, 0)
  shape.lineTo(0, height)
  return new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false })
    .translate(0, 0, -width / 2)
    .rotateY(Math.PI / 2)
}

export const pine = () =>
  merge([
    part(cylinder(0.09, 0.14, 0.8), '#4a3524', [0, 0.4, 0]),
    part(cone(0.72, 1.2), '#163a29', [0, 1.1, 0]),
    part(cone(0.56, 1.05), '#1e4a33', [0, 1.65, 0]),
    part(cone(0.38, 0.9), '#2a5c3d', [0, 2.2, 0]),
  ])

export const broadleaf = () =>
  merge([
    part(cylinder(0.08, 0.14, 1), '#5a4030', [0, 0.5, 0]),
    part(ball(0.62, 1), '#ffffff', [0, 1.35, 0]),
    part(ball(0.45, 1), '#e8e8d8', [0.45, 1.1, 0.15]),
    part(ball(0.4, 1), '#f4f4e4', [-0.4, 1.15, -0.2]),
  ])

export const tuft = () =>
  merge(
    [0, 1, 2, 3, 4].map((i) =>
      part(cone(0.07, 0.55, 3), '#ffffff', [Math.cos(i * 1.26) * 0.18, 0.24, Math.sin(i * 1.26) * 0.18], [
        Math.sin(i * 1.26) * 0.35,
        0,
        -Math.cos(i * 1.26) * 0.35,
      ]),
    ),
  )

export const rock = () => merge([part(new THREE.DodecahedronGeometry(0.5), '#ffffff', [0, 0.15, 0], [0.4, 0.3, 0.2])])

/** wooden stilt house with porch, ladder and chimney */
export const stiltHouse = () =>
  merge([
    ...([[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6], [0, 0.6], [0, -0.6]] as const).map(([x, z]) =>
      part(cylinder(0.07, 0.07, 1.4), '#4a3424', [x, 0.2, z]),
    ),
    part(box(2.4, 0.12, 1.9), '#8a6440', [0, 0.9, 0.15]),
    part(box(2.1, 1, 1.3), '#b98a58', [0, 1.45, -0.1]),
    part(gable(2.6, 0.95, 2), '#5d3a2a', [0, 1.95, -0.05]),
    part(box(0.4, 0.7, 0.04), '#3d281a', [-0.45, 1.3, 0.57]),
    ...[-1.15, -0.55, 0.05, 0.65, 1.15].map((x) => part(box(0.06, 0.45, 0.06), '#5a3f28', [x, 1.18, 1.05])),
    part(box(2.4, 0.06, 0.06), '#5a3f28', [0, 1.42, 1.05]),
    part(box(0.5, 0.08, 1.2), '#6d4c30', [0.85, 0.45, 1.45], [0.75, 0, 0]),
    part(box(0.22, 0.6, 0.22), '#6b625a', [0.65, 2.75, -0.3]),
  ])

/** Hà Nhì rammed-earth house under a thick mossy thatch roof (Y Tý) */
export const earthHouse = () =>
  merge([
    part(box(2.5, 0.3, 2.1), '#7d7468', [0, 0.05, 0]),
    part(box(2.1, 1.15, 1.7), '#c59258', [0, 0.75, 0]),
    part(cone(2.05, 1.35, 4), '#7c6a38', [0, 1.95, 0], [0, Math.PI / 4, 0]),
    part(cone(1.15, 0.75, 4), '#66803f', [0, 2.38, 0], [0, Math.PI / 4, 0]),
    part(box(0.45, 0.75, 0.06), '#4a2f1c', [0, 0.57, 0.86]),
    part(box(0.5, 0.05, 0.08), '#8d5f36', [0, 0.98, 0.87]),
  ])

/** Hmong stone-walled house with a tiled roof (Hà Giang) */
export const stoneHouse = () =>
  merge([
    part(box(2.3, 1.1, 1.5), '#b8905e', [0, 0.55, 0]),
    part(gable(2.7, 0.8, 2), '#4c4f55', [0, 1.1, 0]),
    part(box(2.8, 0.1, 0.1), '#6a6d74', [0, 1.9, 0]),
    part(box(0.42, 0.72, 0.05), '#3a2416', [0, 0.36, 0.76]),
    ...Array.from({ length: 11 }, (_, i) =>
      part(new THREE.DodecahedronGeometry(0.22), i % 2 ? '#77766f' : '#8c8a80', [-1.7 + i * 0.34, 0.14, 1.35]),
    ),
  ])

/** lit windows, drawn with an unlit material so they glow */
export const windows = (z: number, y: number) =>
  merge([part(box(0.34, 0.3, 0.05), '#ffd27a', [0.5, y, z]), part(box(0.34, 0.3, 0.05), '#ffc25a', [-0.7, y, z])])

export const person = () =>
  merge([
    part(box(0.09, 0.34, 0.1), '#22242c', [-0.08, 0.17, 0]),
    part(box(0.09, 0.34, 0.1), '#22242c', [0.08, 0.17, 0]),
    part(cylinder(0.12, 0.19, 0.46), '#ffffff', [0, 0.57, 0]),
    part(ball(0.12, 1), '#d9a27a', [0, 0.93, 0]),
    part(cone(0.3, 0.19, 10), '#e8d29a', [0, 1.09, 0]),
  ])

export const buffalo = () =>
  merge([
    part(box(1.15, 0.6, 0.58), '#3f3a39', [0, 0.72, 0]),
    part(box(0.46, 0.4, 0.4), '#37322f', [0.75, 0.9, 0]),
    ...([[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]] as const).map(([x, z]) =>
      part(box(0.14, 0.45, 0.14), '#2d2928', [x, 0.22, z]),
    ),
    part(new THREE.TorusGeometry(0.32, 0.045, 5, 10, Math.PI), '#d8ceb4', [0.82, 1.06, 0], [0, Math.PI / 2, 0]),
  ])

/** the night sleeper bus, facing +z */
export const bus = () =>
  merge([
    part(box(1.3, 1.25, 3.6), '#e9782f', [0, 1.05, 0]),
    part(box(1.34, 0.42, 3.2), '#23384a', [0, 1.3, -0.1]),
    part(box(1.1, 0.55, 0.05), '#2c4a60', [0, 1.3, 1.81]),
    part(box(1.36, 0.12, 3.62), '#fff3dc', [0, 0.82, 0]),
    part(box(1.1, 0.16, 2.6), '#f4e9d2', [0, 1.76, -0.2]),
    ...([[-0.66, 1.15], [0.66, 1.15], [-0.66, -1.15], [0.66, -1.15]] as const).map(([x, z]) =>
      part(cylinder(0.33, 0.33, 0.2, 12), '#171719', [x, 0.36, z], [0, 0, Math.PI / 2]),
    ),
  ])

export const motorbike = () =>
  merge([
    ...[-0.48, 0.48].map((z) => part(new THREE.TorusGeometry(0.25, 0.08, 6, 12), '#141416', [0, 0.32, z], [0, Math.PI / 2, 0])),
    part(box(0.22, 0.26, 0.9), '#c9362c', [0, 0.58, 0]),
    part(box(0.6, 0.06, 0.06), '#222222', [0, 0.95, 0.42]),
    part(cylinder(0.14, 0.18, 0.55), '#2f5d8a', [0, 1.02, -0.08], [0.3, 0, 0]),
    part(ball(0.17, 1), '#f0c14b', [0, 1.45, 0.05]),
  ])

export const bird = () =>
  merge([
    part(box(0.75, 0.04, 0.22), '#2b2f36', [-0.36, 0.1, 0], [0, 0.25, -0.28]),
    part(box(0.75, 0.04, 0.22), '#2b2f36', [0.36, 0.1, 0], [0, -0.25, 0.28]),
  ])

/** the lone ancient tree of Tà Xùa */
export const loneTree = () =>
  merge([
    part(cylinder(0.25, 0.55, 3.2, 8), '#4b382a', [0, 1.6, 0], [0, 0, 0.08]),
    part(cylinder(0.1, 0.2, 2.2), '#4b382a', [0.8, 3.2, 0], [0, 0, -0.9]),
    part(cylinder(0.1, 0.2, 2), '#4b382a', [-0.8, 3.1, 0.2], [0.2, 0, 0.85]),
    ...([[0, 4.4, 0, 1.3], [1.7, 3.9, 0, 0.9], [-1.6, 3.8, 0.3, 0.95], [0.7, 4.7, -0.5, 0.8], [-0.7, 4.6, 0.5, 0.75]] as const).map(
      ([x, y, z, r], i) => part(ball(r, 1), i % 2 ? '#3f6b34' : '#4f7f3c', [x, y, z]),
    ),
  ])

/** wooden cloud-viewing deck */
export const deck = () =>
  merge([
    part(box(5, 0.2, 3.2), '#9a7248', [0, 0, 0]),
    ...[-2.3, -0.8, 0.8, 2.3].map((x) => part(cylinder(0.09, 0.09, 3.6), '#5a3f28', [x, -1.8, -1.3])),
    ...[-2.4, -1.2, 0, 1.2, 2.4].map((x) => part(box(0.09, 0.8, 0.09), '#6b4b2e', [x, 0.5, -1.5])),
    part(box(5, 0.09, 0.09), '#6b4b2e', [0, 0.9, -1.5]),
  ])

/** Lũng Cú style flag tower (the flag itself is animated separately) */
export const flagTower = () =>
  merge([
    part(cylinder(1.5, 1.8, 1, 8), '#8d877c', [0, 0.5, 0]),
    part(cylinder(0.9, 1.15, 3.2, 8), '#b0a795', [0, 2.6, 0]),
    part(cylinder(1.25, 1.25, 0.35, 8), '#7a7468', [0, 4.35, 0]),
    part(cylinder(0.07, 0.09, 3.4), '#d8d8d8', [0, 6.2, 0]),
  ])

export const bamboo = () =>
  merge(
    Array.from({ length: 7 }, (_, i) => {
      const x = Math.cos(i * 2.4) * 0.35, z = Math.sin(i * 2.4) * 0.35, h = 2.4 + (i % 3) * 0.5
      return [
        part(cylinder(0.035, 0.05, h, 5), i % 2 ? '#8aa048' : '#6f8c3a', [x, h / 2, z], [z * 0.3, 0, -x * 0.3]),
        part(ball(0.3), '#6f9a3c', [x * 1.8, h, z * 1.8]),
        part(ball(0.2), '#83ab46', [x * 2.3, h - 0.35, z * 2.3]),
      ]
    }).flat(),
  )

export const banana = () =>
  merge([
    part(cylinder(0.09, 0.14, 1.1), '#7d8f4a', [0, 0.55, 0]),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * 1.05
      return part(box(1.1, 0.03, 0.34), i % 2 ? '#4f9a3d' : '#67b04a', [Math.cos(a) * 0.5, 1.3, -Math.sin(a) * 0.5], [0, a, -0.45])
    }),
  ])

export const teaBush = () => merge([part(ball(0.42, 1), '#2f6b38', [0, 0.22, 0]), part(ball(0.26, 1), '#5b9a45', [0.1, 0.45, 0.05])])

export const haystack = () =>
  merge([
    part(cone(0.75, 1.3, 10), '#d9b253', [0, 0.65, 0]),
    part(cylinder(0.04, 0.04, 0.6), '#6b4b2e', [0, 1.45, 0]),
  ])

export const fence = () =>
  merge([
    ...[-1.2, -0.6, 0, 0.6, 1.2].map((x) => part(box(0.08, 0.6, 0.08), '#6d4c30', [x, 0.3, 0])),
    part(box(2.5, 0.06, 0.05), '#8a6440', [0, 0.45, 0]),
    part(box(2.5, 0.06, 0.05), '#8a6440', [0, 0.22, 0]),
  ])

export const tent = () =>
  merge([
    part(cone(1.1, 1.1, 4), '#ffffff', [0, 0.55, 0], [0, Math.PI / 4, 0]),
    part(box(0.5, 0.6, 0.06), '#33261c', [0, 0.3, 0.7], [-0.6, 0, 0]),
  ])

export const stall = () =>
  merge([
    part(box(1.4, 0.5, 0.8), '#8a6440', [0, 0.25, 0]),
    ...[-0.4, 0, 0.4].map((x, i) => part(ball(0.16), ['#e0902f', '#b8342c', '#6f9a3c'][i], [x, 0.62, 0.1])),
    part(cylinder(0.04, 0.04, 1.7), '#5a3f28', [0, 0.85, -0.35]),
    part(cone(1.1, 0.45, 10), '#ffffff', [0, 1.85, -0.35]),
  ])

/** a plank suspension bridge running along x, `span` units long */
export function bridge(span: number) {
  const parts: THREE.BufferGeometry[] = []
  const sag = (x: number) => -0.5 * (1 - (2 * x / span) ** 2)
  for (let x = -span / 2; x <= span / 2; x += 0.34) {
    parts.push(part(box(0.26, 0.08, 1.3), '#a57a4c', [x, sag(x), 0]))
    for (const z of [-0.68, 0.68]) {
      const rail = sag(x) * 0.6 + 0.75
      parts.push(part(box(0.36, 0.05, 0.05), '#4a3424', [x, rail, z]), part(box(0.035, rail - sag(x), 0.035), '#4a3424', [x, (rail + sag(x)) / 2, z]))
    }
  }
  for (const x of [-span / 2, span / 2]) {
    for (const z of [-0.75, 0.75]) parts.push(part(cylinder(0.14, 0.18, 2.6), '#6b625a', [x, -0.2, z]))
  }
  return merge(parts)
}

export const boat = () =>
  merge([
    part(box(0.9, 0.3, 2.3), '#7a4f2e', [0, 0.1, 0]),
    part(cone(0.45, 0.8, 4), '#7a4f2e', [0, 0.1, 1.5], [Math.PI / 2, Math.PI / 4, 0]),
    part(box(0.95, 0.08, 1), '#d9b253', [0, 0.95, -0.3]),
    ...[-0.4, 0.4].map((x) => part(box(0.05, 0.7, 0.05), '#4a3424', [x, 0.6, -0.3])),
    part(cylinder(0.13, 0.18, 0.5), '#2f6db0', [0, 0.55, 0.6]),
    part(cone(0.28, 0.16, 10), '#e8d29a', [0, 0.95, 0.6]),
  ])

export const paraglider = () =>
  merge([
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i - 4) * 0.19
      return part(box(0.5, 0.08, 1), i % 2 ? '#ffffff' : '#e8432f', [Math.sin(a) * 2.4, Math.cos(a) * 1.1 + 0.9, 0], [0, 0, -a * 0.8])
    }),
    ...[-1, 1].map((s) => part(box(0.02, 2, 0.02), '#3a3a3a', [s * 0.75, 0.7, 0], [0, 0, s * 0.75])),
    part(box(0.3, 0.5, 0.3), '#23384a', [0, -0.2, 0]),
    part(ball(0.18, 1), '#f0c14b', [0, 0.18, 0]),
  ])
