import * as THREE from 'three'
import * as model from './models'
import {
  WATER, hash, height, instances, onTerrace, puff, riverX, roadX, softTexture, sow, stationZ, chunked, type Place,
} from './world'

/** Everything that makes a stop worth a closer look: crops, camps, bridges, boats, gliders, falls. */
export function addDetails(scene: THREE.Scene, solid: THREE.Material) {
  const pick = <T,>(list: T[], n: number) => list[Math.floor(hash(n, 7) * list.length)]
  const clear = (x: number, z: number) => Math.abs(x - roadX(z)) > 2.2 && Math.abs(x - riverX(z)) > 4.5
  const around = (station: number, cx: number, cz: number, w: number, d: number, count: number, seed: number) => {
    const places: Place[] = []
    for (let i = 0; i < count * 5 && places.length < count; i++) {
      const x = cx + (hash(i, seed) - 0.5) * w
      const z = stationZ(station) + cz + (hash(i, seed + 1) - 0.5) * d
      if (clear(x, z)) places.push({ x, z, size: 0.75 + hash(i, seed + 2) * 0.5, turn: hash(i, seed + 3) * 6.28 })
    }
    return places
  }

  scene.add(
    chunked(model.bamboo(), solid, sow(420, 131, (x, z, y) => y > 2.2 && y < 9 && !onTerrace(x, z) && x < riverX(z) && x > riverX(z) - 10)),
    instances(model.banana(), solid, [...around(1, 8, 4, 26, 34, 45, 137), ...around(3, 9, 0, 22, 30, 25, 139)]),
    instances(model.haystack(), solid, around(2, 4, 2, 24, 34, 22, 149)),
    instances(model.fence(), solid, [0, 1, 2, 3].flatMap((i) => around(i, 8, 0, 22, 34, 18, 151 + i * 7))),
  )

  // Shan Tuyết tea planted in contour rows (Tà Xùa)
  const tea: Place[] = []
  for (let row = 0; row < 9; row++) {
    for (let k = 0; k < 26; k++) {
      const x = 9 + row * 0.95 + Math.sin(k * 0.3) * 0.5
      const z = stationZ(0) - 20 + k * 0.68
      if (clear(x, z)) tea.push({ x, z, size: 0.8 + hash(row, k) * 0.3, turn: k })
    }
  }
  scene.add(instances(model.teaBush(), solid, tea, false))

  // camp with a fire, and a hill market
  scene.add(
    instances(model.tent(), solid, around(0, -2, 14, 10, 9, 6, 161).map((p, i) => ({ ...p, color: pick(['#e8743a', '#3f8fb5', '#d9b94a'], i) }))),
    instances(model.stall(), solid, around(1, 9, 12, 14, 7, 9, 163).map((p, i) => ({ ...p, color: pick(['#c8443c', '#2f6db0', '#e0902f'], i) }))),
  )

  const flameMap = softTexture((ctx) => {
    puff(ctx, 128, 128, 128, '255,120,30', 0.8)
    puff(ctx, 128, 128, 48, '255,230,150', 1)
  })
  const additive = { map: flameMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
  const flame = new THREE.Sprite(new THREE.SpriteMaterial(additive))
  flame.position.set(-1, height(-1, stationZ(0) + 16) + 0.6, stationZ(0) + 16)
  scene.add(flame)

  // suspension bridges over the river
  const bridges = [0, 1, 2, 3].map((i) => {
    const z = stationZ(i) + [-12, -6, 6, 2][i]
    const mesh = new THREE.Mesh(model.bridge(11), solid)
    mesh.position.set(riverX(z), WATER + 2.2, z)
    mesh.castShadow = true
    scene.add(mesh)
    return mesh
  })

  // boats drifting on the river
  const boats = [0, 1, 1, 2, 3, 3, 3].map((station, i) => {
    const mesh = new THREE.Mesh(model.boat(), solid)
    mesh.castShadow = true
    scene.add(mesh)
    return { mesh, station, offset: i * 11.3 }
  })

  // paragliders off Khau Phạ
  const gliders = Array.from({ length: 6 }, (_, i) => {
    const mesh = new THREE.Mesh(model.paraglider(), solid)
    mesh.castShadow = true
    scene.add(mesh)
    return { mesh, phase: i * 1.05 }
  })

  // waterfalls: a ribbon laid down the western flank into the river
  const fallTime = { value: 0 }
  const fallMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: fallTime },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
      void main() {
        float streak = n(vec2(vUv.y * 9.0, vUv.x * 40.0 - uTime * 6.0));
        float edge = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
        gl_FragColor = vec4(mix(vec3(0.55, 0.78, 0.82), vec3(1.0), streak), edge * (0.55 + 0.45 * streak));
        #include <colorspace_fragment>
      }`,
  })
  const mist = new THREE.SpriteMaterial({
    map: softTexture((ctx) => puff(ctx, 128, 128, 128, '255,255,255', 0.7)),
    transparent: true,
    depthWrite: false,
  })
  for (const [station, offset] of [[1, -4], [3, -16]]) {
    const z = stationZ(station) + offset
    const end = riverX(z)
    const geometry = new THREE.PlaneGeometry(1, 1, 60, 1)
    const position = geometry.attributes.position
    const uv = geometry.attributes.uv
    for (let i = 0; i < position.count; i++) {
      const along = uv.getX(i), across = uv.getY(i)
      const x = end - 24 * (1 - along)
      const wide = 0.7 + along * 1.4
      const pz = z + (across - 0.5) * wide * 2 + Math.sin(along * 9) * 0.8
      position.setXYZ(i, x, Math.max(height(x, pz), WATER) + 0.3, pz)
    }
    scene.add(new THREE.Mesh(geometry, fallMaterial))
    for (let k = 0; k < 5; k++) {
      const spray = new THREE.Sprite(mist)
      spray.position.set(end - 2 + hash(k, station) * 2, WATER + 0.7, z + (hash(k, 9) - 0.5) * 3)
      spray.scale.setScalar(2 + hash(k, 3) * 2)
      scene.add(spray)
    }
  }

  // petals by day, fireflies by night
  const swarm = (count: number, seed: number, size: number, color: string, stations: number[]) => {
    const home = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      home.set([
        (hash(i, seed) - 0.4) * 46,
        3 + hash(i, seed + 1) * 16,
        stationZ(stations[i % stations.length]) + (hash(i, seed + 2) - 0.5) * 60,
      ], i * 3)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(home.slice(), 3))
    // without a round sprite, points render as squares
    const map = softTexture((ctx) => puff(ctx, 128, 128, 128, '255,255,255', 1))
    const material = new THREE.PointsMaterial({ color, map, size: size * 1.8, transparent: true, depthWrite: false })
    scene.add(new THREE.Points(geometry, material))
    return { home, geometry, material }
  }
  const petals = swarm(700, 171, 0.22, '#ffc2d4', [0, 3])
  const fireflies = swarm(260, 181, 0.3, '#e9ff8a', [3])
  fireflies.material.blending = THREE.AdditiveBlending

  return (time: number, night: number) => {
    fallTime.value = time
    flame.scale.setScalar(2 + Math.sin(time * 13) * 0.25 + Math.sin(time * 7) * 0.2)
    bridges.forEach((mesh, i) => { mesh.rotation.x = Math.sin(time * 1.3 + i) * 0.015 })
    for (const { mesh, station, offset } of boats) {
      const z = stationZ(station) + 30 - ((time * 1.4 + offset * 3) % 62)
      mesh.position.set(riverX(z) + Math.sin(offset) * 1.6, WATER + 0.05 + Math.sin(time * 2 + offset) * 0.05, z)
      mesh.rotation.y = Math.atan2(riverX(z - 1) - riverX(z + 1), -2)
    }
    for (const { mesh, phase } of gliders) {
      const angle = time * 0.14 + phase
      mesh.position.set(8 + Math.cos(angle) * 13, 17 + Math.sin(angle * 2 + phase) * 3, stationZ(2) + Math.sin(angle) * 16)
      mesh.rotation.set(0, -angle, Math.sin(time + phase) * 0.08)
    }
    for (const [group, speed, sway] of [[petals, 0.7, 1.4], [fireflies, 0.08, 0.8]] as const) {
      const position = group.geometry.attributes.position
      for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [group.home[i * 3], group.home[i * 3 + 1], group.home[i * 3 + 2]]
        position.setXYZ(
          i,
          x + Math.sin(time * 0.9 + i) * sway,
          3 + ((((y - 3 - time * speed) % 16) + 16) % 16),
          z + Math.cos(time * 0.7 + i * 1.7) * sway,
        )
      }
      position.needsUpdate = true
    }
    petals.material.opacity = 1 - night
    fireflies.material.opacity = night * (0.7 + Math.sin(time * 3) * 0.3)
  }
}
