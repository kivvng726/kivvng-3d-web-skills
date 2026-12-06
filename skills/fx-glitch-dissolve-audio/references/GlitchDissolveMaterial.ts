import * as THREE from 'three';
import { config } from '../config';

const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */`
  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform vec2 uFromSize;
  uniform vec2 uToSize;
  uniform float uPlaneAspect;
  uniform float uProgress;
  uniform float uDirection;
  uniform float uTime;
  uniform float uSliceStrength;
  uniform float uRgbSplit;
  uniform float uBrightness;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 size) {
    float sourceAspect = size.x / max(size.y, 1.0);
    vec2 scale = vec2(1.0);
    if (sourceAspect > uPlaneAspect) scale.x = uPlaneAspect / sourceAspect;
    else scale.y = sourceAspect / uPlaneAspect;
    return (uv - 0.5) * scale + 0.5;
  }
  vec3 sampleSplit(sampler2D tex, vec2 uv, vec2 size, float amount) {
    vec2 mapped = coverUv(uv, size);
    float r = texture2D(tex, mapped + vec2(amount, 0.0)).r;
    float g = texture2D(tex, mapped).g;
    float b = texture2D(tex, mapped - vec2(amount, 0.0)).b;
    return vec3(r, g, b);
  }
  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float energy = smoothstep(0.08, 0.28, p) * (1.0 - smoothstep(0.78, 1.0, p));
    float band = floor(vUv.y * 16.0);
    float bandWave = sin(band * 2.73 + floor(uTime * 10.0) * 1.71);
    float slice = bandWave * uSliceStrength * energy * uDirection;

    vec2 fromUv = vUv + vec2(slice + uDirection * p * 0.035 * energy, 0.0);
    vec2 toUv = vUv + vec2(-slice * 0.35 - uDirection * (1.0-p) * 0.02 * energy, 0.0);
    float split = uRgbSplit * energy;
    vec3 fromColor = sampleSplit(uFrom, fromUv, uFromSize, split);
    vec3 toColor = sampleSplit(uTo, toUv, uToSize, -split * 0.72);

    float bandOffset = sin(band * 1.91) * 0.045 * energy;
    float directionalX = uDirection > 0.0 ? vUv.x : 1.0 - vUv.x;
    float blend = smoothstep(p - 0.10, p + 0.10, directionalX + bandOffset);
    blend = uDirection > 0.0 ? 1.0 - blend : blend;
    blend = mix(0.0, blend, smoothstep(0.0, 0.12, p));
    blend = mix(blend, 1.0, smoothstep(0.88, 1.0, p));

    vec3 color = mix(fromColor, toColor, blend) * uBrightness;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export class GlitchDissolveMaterial extends THREE.ShaderMaterial {
  constructor(fallback: THREE.Texture, planeAspect: number) {
    super({
      name: 'works-glitch-dissolve',
      uniforms: {
        uFrom: { value: fallback },
        uTo: { value: fallback },
        uFromSize: { value: new THREE.Vector2(1600, 900) },
        uToSize: { value: new THREE.Vector2(1600, 900) },
        uPlaneAspect: { value: planeAspect },
        uProgress: { value: 0 },
        uDirection: { value: 1 },
        uTime: { value: 0 },
        uSliceStrength: { value: config.worksTransition.horizontalSliceStrength },
        uRgbSplit: { value: config.worksTransition.rgbSplitAmount },
        uBrightness: { value: config.worksTransition.brightness },
      },
      vertexShader,
      fragmentShader,
      toneMapped: false,
      depthWrite: true,
      depthTest: true,
    });
  }

  setTextures(from: THREE.Texture, to: THREE.Texture) {
    this.uniforms.uFrom.value = from;
    this.uniforms.uTo.value = to;
    this.uniforms.uFromSize.value.copy(textureSize(from));
    this.uniforms.uToSize.value.copy(textureSize(to));
  }

  settle(texture: THREE.Texture) {
    this.setTextures(texture, texture);
    this.uniforms.uProgress.value = 0;
  }

  syncConfig() {
    const c = config.worksTransition;
    this.uniforms.uSliceStrength.value = c.horizontalSliceStrength;
    this.uniforms.uRgbSplit.value = c.rgbSplitAmount;
    this.uniforms.uBrightness.value = c.brightness;
  }
}

function textureSize(texture: THREE.Texture) {
  const image = texture.image as { videoWidth?: number; videoHeight?: number; width?: number; height?: number } | undefined;
  return new THREE.Vector2(image?.videoWidth ?? image?.width ?? 1600, image?.videoHeight ?? image?.height ?? 900);
}
