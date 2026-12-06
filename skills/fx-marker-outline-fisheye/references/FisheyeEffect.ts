import * as THREE from 'three';
import { BlendFunction, Effect } from 'postprocessing';

/**
 * 桶形鱼眼：uv_sample = c + p·f(r)/f(r_corner)
 * - 除以角点系数 → 画面始终铺满，不会采样到画外（k 越大中心越被"推近"）
 * - 中心跟随 hover 物体，hover 时 k 用欠阻尼弹簧推高 → 鼓起 + 推近的冲击感
 * mainUv 作用于整个 EffectPass，所以描边也一起被扭曲。
 */
const shader = /* glsl */ `
uniform float uK;
uniform float uK2;
uniform float uFill;
uniform float uAspect;
uniform float uCA;
uniform vec2 uCenter;

float lensF(float r2) { return 1.0 + uK * r2 + uK2 * r2 * r2; }

void mainUv(inout vec2 uv) {
  vec2 p = uv - uCenter;
  p.x *= uAspect;
  vec2 corner = vec2(0.5 * uAspect, 0.5);
  float fc = mix(1.0, lensF(dot(corner, corner)), uFill);
  p *= lensF(dot(p, p)) / fc;
  p.x /= uAspect;
  uv = uCenter + p;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 q = (uv - 0.5) * vec2(uAspect, 1.0);
  float edge = smoothstep(0.35, 1.0, length(q));
  vec3 c = inputColor.rgb;
  c.r *= 1.0 + uCA * edge * 6.0;
  c.b *= 1.0 + uCA * edge * 9.0;
  outputColor = vec4(c, inputColor.a);
}`;

export class FisheyeEffect extends Effect {
  constructor() {
    super('FisheyeEffect', shader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ['uK', new THREE.Uniform(.3)],
        ['uK2', new THREE.Uniform(.05)],
        ['uFill', new THREE.Uniform(1)],
        ['uAspect', new THREE.Uniform(1)],
        ['uCA', new THREE.Uniform(.002)],
        ['uCenter', new THREE.Uniform(new THREE.Vector2(.5, .5))],
      ]),
    });
  }

  setUniform(name: string, value: number | THREE.Vector2) {
    const uniform = this.uniforms.get(name);
    if (uniform) uniform.value = value;
  }
}
