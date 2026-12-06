import * as THREE from 'three';
import { BlendFunction, Effect } from 'postprocessing';

/**
 * 马克笔涂鸦描边：
 * - fieldTexture 是 hover 物体 mask 的高斯模糊场；取一条低于 0.5 的等值线 → 圆润、略松弛地包在轮廓外侧
 * - 线宽用屏幕导数归一化 → 恒定像素宽、实心、圆头，像一笔马克笔
 * - 低频平滑噪声位移 + 阶跃时间 → 整条线逐帧"抖"（不是高频毛刺）
 * - 低频噪声控制笔压粗细，偶发断笔
 */
const fragmentShader = /* glsl */ `
uniform sampler2D fieldTexture;
uniform vec3 outlineColor;
uniform float uWidth;
uniform float uFreq;
uniform float uAmp;
uniform float uBreak;
uniform float uStep;
uniform float uOpacity;
uniform float uSecondOpacity;
uniform float uIso;
uniform float uIso2;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float stroke(vec2 uv, float iso, float seed, float width) {
  vec2 q = uv * uFreq;
  vec2 wob = vec2(vnoise(q + vec2(uStep * 1.37, seed)), vnoise(q + vec2(seed * 3.1, uStep * 2.11))) - 0.5;
  float f = texture2D(fieldTexture, uv + wob * uAmp).r;
  float g = length(vec2(dFdx(f), dFdy(f))) + 1e-5;
  float d = abs(f - iso) / g;                                   // 到等值线的像素距离
  float pressure = 0.8 + 0.4 * vnoise(uv * 3.0 + vec2(seed, uStep * 0.5));
  float w = width * pressure * 0.5;
  float line = 1.0 - smoothstep(w - 0.75, w + 0.75, d);
  float gapN = vnoise(uv * 7.0 + vec2(seed * 5.0, uStep * 0.29));
  return line * smoothstep(uBreak - 0.04, uBreak + 0.04, gapN);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float a = stroke(uv, uIso, 1.7, uWidth);
  float b = uSecondOpacity > 0.001 ? stroke(uv, uIso2, 9.3, uWidth * 0.75) * uSecondOpacity : 0.0;
  float alpha = clamp(max(a, b) * uOpacity, 0.0, 1.0);
  outputColor = vec4(mix(inputColor.rgb, outlineColor, alpha), inputColor.a);
}`;

export class MarkerOutlineEffect extends Effect {
  constructor(fieldTexture: THREE.Texture, color: THREE.Color) {
    super('MarkerOutlineEffect', fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ['fieldTexture', new THREE.Uniform(fieldTexture)],
        ['outlineColor', new THREE.Uniform(color)],
        ['uWidth', new THREE.Uniform(7)],
        ['uFreq', new THREE.Uniform(2.5)],
        ['uAmp', new THREE.Uniform(0.004)],
        ['uBreak', new THREE.Uniform(0.1)],
        ['uStep', new THREE.Uniform(0)],
        ['uOpacity', new THREE.Uniform(0)],
        ['uSecondOpacity', new THREE.Uniform(0)],
        ['uIso', new THREE.Uniform(0.2)],
        ['uIso2', new THREE.Uniform(0.08)],
      ]),
    });
  }

  setUniform(name: string, value: number | THREE.Vector2 | THREE.Color) {
    const uniform = this.uniforms.get(name);
    if (uniform) uniform.value = value;
  }
}
