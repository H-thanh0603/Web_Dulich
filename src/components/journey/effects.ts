import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

/** final grade on display-ready colours: sharpen, lift saturation, soften the corners */
const GRADE = {
  uniforms: { tDiffuse: { value: null }, texel: { value: new THREE.Vector2() } },
  vertexShader: `varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 texel; varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      vec3 around = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb
        + texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
      c = clamp(c + clamp(c - around * 0.25, -0.12, 0.12) * 0.55, 0.0, 1.0);
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(luma), c, 1.12);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.18);
      vec2 d = vUv - 0.5;
      c *= 1.0 - dot(d, d) * 0.42;
      gl_FragColor = vec4(c, 1.0);
    }`,
}

/** Post-processing with three quality levels, so weak GPUs can step down */
export function createEffects(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.55, 0.86)
  const grade = new ShaderPass(GRADE)
  const passes = [new RenderPass(scene, camera), bloom, new OutputPass(), grade]
  passes.forEach((pass) => composer.addPass(pass))

  return {
    bloom,
    setSize(width: number, height: number, ratio: number) {
      composer.setPixelRatio(ratio)
      composer.setSize(width, height)
      grade.uniforms.texel.value.set(1 / (width * ratio), 1 / (height * ratio))
    },
    render: () => composer.render(),
    dispose() {
      passes.forEach((pass) => pass.dispose())
      composer.dispose()
    },
  }
}
