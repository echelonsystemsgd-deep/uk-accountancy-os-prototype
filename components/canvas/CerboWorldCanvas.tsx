"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { buildShapeAtlas, SHAPE_NAMES, ShapeName } from "./cerboShapes";

// GLSL 3D Simplex Noise
const NOISE_GLSL = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 snoiseVec3(vec3 x) {
  return vec3(
    snoise(x),
    snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2)),
    snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4))
  );
}

vec3 curlNoise(vec3 p) {
  const float e = 0.1;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);
  vec3 px0 = snoiseVec3(p - dx); vec3 px1 = snoiseVec3(p + dx);
  vec3 py0 = snoiseVec3(p - dy); vec3 py1 = snoiseVec3(p + dy);
  vec3 pz0 = snoiseVec3(p - dz); vec3 pz1 = snoiseVec3(p + dz);
  float x = py1.z - py0.z - pz1.y + pz0.y;
  float y = pz1.x - pz0.x - px1.z + px0.z;
  float z = px1.y - px0.y - py1.x + py0.x;
  return normalize(vec3(x, y, z) / (2.0 * e));
}
`;

const FBM_GLSL = `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = r * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
`;

// GPGPU Simulation Shaders
const VELOCITY_SIM_SHADER = `
precision highp float;
precision highp sampler2D;
uniform sampler2D uShapes;
uniform sampler2D uRand;
uniform float uH;
uniform float uFrom;
uniform float uTo;
uniform float uMix;
uniform float uSwirl;
uniform float uTime;
uniform float uDt;
uniform float uEnergy;
uniform float uIntro;
uniform float uMotion;
uniform vec3 uMouse;
uniform vec3 uMouseVel;
uniform float uMouseForce;
uniform vec2 uGearA;
uniform vec2 uGearB;
uniform float uGearRatio;
uniform float uGearAngle;
uniform float uSpin;
uniform vec3 uShapeOffset;

${NOISE_GLSL}
${FBM_GLSL}

vec2 rot(vec2 p, vec2 c, float a) {
  float s = sin(a), co = cos(a);
  p -= c;
  return vec2(p.x * co - p.y * s, p.x * s + p.y * co) + c;
}

vec3 animateShape(vec4 t) {
  float g = floor(t.w * 0.5 + 0.001);
  vec3 p = t.xyz;
  if (g > 0.5 && g < 1.5) p.xy = rot(p.xy, uGearA, uGearAngle);
  else if (g > 1.5 && g < 2.5) p.xy = rot(p.xy, uGearB, -uGearAngle * uGearRatio);
  else if (g > 2.5 && g < 3.5) p *= 1.0 + 0.05 * sin(uTime * 1.8 + length(p.xy) * 1.6) * uMotion;
  else if (g > 3.5) p.y += 0.07 * sin(uTime * 1.3) * uMotion;
  return p;
}

void main() {
  ivec2 ij = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 p = texture2D(texturePosition, uv).xyz;
  vec3 v = texture2D(textureVelocity, uv).xyz;
  vec4 r = texelFetch(uRand, ij, 0);

  vec4 A = texelFetch(uShapes, ivec2(ij.x, ij.y + int(uFrom * uH + 0.5)), 0);
  vec4 B = texelFetch(uShapes, ivec2(ij.x, ij.y + int(uTo * uH + 0.5)), 0);
  float m = clamp((uMix - r.y * 0.4) / 0.6, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 target = mix(animateShape(A), animateShape(B), m);

  float cs = cos(uSpin), sn = sin(uSpin);
  target.xz = vec2(target.x * cs + target.z * sn, -target.x * sn + target.z * cs);
  target += uShapeOffset;
  float bA = A.w - floor(A.w * 0.5 + 0.001) * 2.0;
  float bB = B.w - floor(B.w * 0.5 + 0.001) * 2.0;
  float bright = mix(bA, bB, m);

  // Under-damped spring attraction towards target shape
  float k = mix(6.0, 22.0, r.x * r.x) * mix(0.3, 1.0, uIntro);
  vec3 acc = (target - p) * k - v * (1.5 * sqrt(k));

  // Ambient curl turbulence + transition swell
  float trans = sin(m * 3.14159) * uSwirl;
  float turb = 0.35 * uMotion + trans * (5.5 + r.z * 5.0) + uEnergy * (2.0 + r.w * 3.0);
  acc += curlNoise(p * 0.55 + vec3(0.0, uTime * 0.09, r.z * 5.0)) * turb;
  acc += normalize(p + vec3(0.0001)) * trans * 2.8;

  // Pointer interaction
  vec3 toMouse = p - uMouse;
  float dist2 = dot(toMouse.xy, toMouse.xy);
  if (dist2 < 4.5) {
    float force = exp(-dist2 / 0.7) * uMouseForce * 18.0;
    acc += normalize(toMouse + vec3(0.001)) * force;
    acc += uMouseVel * force * 0.8;
  }

  v += acc * uDt;
  v *= exp(-1.2 * uDt);
  gl_FragColor = vec4(v, bright);
}
`;

const POSITION_SIM_SHADER = `
precision highp float;
uniform float uDt;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 p = texture2D(texturePosition, uv);
  vec3 v = texture2D(textureVelocity, uv).xyz;
  gl_FragColor = vec4(p.xyz + v * uDt, p.w);
}
`;

// Particle Rendering Shaders
const PARTICLE_VERT = `
precision highp float;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform float uSize;
uniform float uPixelRatio;
uniform float uFocus;
uniform float uBlurK;
uniform float uIntro;
attribute vec2 aRef;
attribute vec4 aRand;
varying float vBright;
varying float vTone;
varying float vHeat;
varying float vBlur;

void main() {
  vec3 p = texture2D(uPos, aRef).xyz;
  vec4 vel = texture2D(uVel, aRef);
  float speed = length(vel.xyz);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float heat = smoothstep(0.8, 6.0, speed);
  float blur = clamp(abs(-mv.z - uFocus) * 0.15 * uBlurK, 0.0, 1.2);
  float size = uSize * (0.35 + aRand.x * 0.7) * (0.62 + vel.w * 0.55) * (1.0 + heat * 0.4) * (1.0 + blur * 0.4);
  gl_PointSize = clamp(size * uPixelRatio / -mv.z, 1.0, 32.0);

  vBright = vel.w;
  vTone = aRand.w;
  vHeat = heat;
  vBlur = blur;
}
`;

const PARTICLE_FRAG = `
precision highp float;
uniform vec3 uAmber;
uniform vec3 uLight;
uniform vec3 uDeep;
uniform vec3 uHot;
uniform float uIntensity;
uniform float uIntro;
varying float vBright;
varying float vTone;
varying float vHeat;
varying float vBlur;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float hard = mix(0.0, 0.32, 1.0 - min(vBlur, 1.0));
  float a = smoothstep(0.5, hard * 0.5, d);
  a *= a;

  vec3 col = vTone < 0.62 ? uAmber : (vTone < 0.86 ? uLight : uDeep);
  col = mix(col, uLight, smoothstep(0.75, 1.0, vBright) * 0.45);
  col = mix(col, uHot, vHeat * 0.85);

  float k = (0.32 + vBright * 0.95 + vHeat * 1.1) * uIntensity * smoothstep(0.0, 0.08, uIntro) / (1.0 + vBlur * 0.8);
  gl_FragColor = vec4(col * k, a);
  #include <colorspace_fragment>
}
`;

// Fog helper
const FOG_GLSL = `
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
vec3 applyFog(vec3 col, float dist) {
  float f = smoothstep(uFogNear, uFogFar, dist);
  return mix(col, uFogColor, f);
}
`;

// Sky Dome Shaders
const SKY_VERT = `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = `
uniform float uTime;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uCloud;
uniform vec3 uAmber;
uniform vec3 uGlowDir;
uniform float uGlow;
varying vec3 vDir;
${FBM_GLSL}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uZenith, clamp(h * 2.2, 0.0, 1.0));

  // Procedural drifting clouds
  float cloud = fbm(d.xz / (d.y + 0.15) * 1.2 + vec2(uTime * 0.015, 0.0));
  col = mix(col, uCloud, cloud * 0.28 * smoothstep(0.0, 0.4, h));

  // Starfield
  float star = hash12(floor(d.xy * 240.0));
  if (star > 0.985 && h > 0.15) {
    col += vec3(0.6, 0.8, 1.0) * (sin(uTime * 4.0 + star * 40.0) * 0.3 + 0.7) * (h - 0.15);
  }

  // Horizon emerald glow
  float glow = pow(max(dot(d, uGlowDir), 0.0), 16.0);
  col += uAmber * glow * 0.45 * uGlow;
  col += uAmber * 0.05 * (1.0 - smoothstep(0.0, 0.4, h));

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

// 1D Fractal Ridge Noise for Mountains
function fractalRidgeNoise(x: number, seed: number, ridge = true) {
  let val = 0, amp = 1, freq = 1, maxAmp = 0;
  for (let s = 0; s < 5; s++) {
    const c = x * freq + seed * 13.7 + s * 7.1;
    const l = Math.floor(c);
    const u = c - l;
    const hash = (n: number) => {
      const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const f = u * u * (3 - 2 * u);
    let p = hash(l) * (1 - f) + hash(l + 1) * f;
    if (ridge) p = 1 - Math.abs(p * 2 - 1);
    val += p * amp;
    maxAmp += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return val / maxAmp;
}

// Mercian Wealth Sovereign Monochrome Palette with Vibrant Emerald Accents
const RESEND_PALETTE = {
  zenith: new THREE.Color("#000000"),
  horizon: new THREE.Color("#060a08"),
  cloud: new THREE.Color("#0d1811"),
  amber: new THREE.Color("#10b981"), // Signature vibrant emerald green
  ground: new THREE.Color("#040605"),
  fog: new THREE.Color("#060a08"),
  // Particles: Crisp white core with radiant emerald green accents
  partAmber: new THREE.Color("#10b981"), // Electric emerald
  partLight: new THREE.Color("#ffffff"), // Crisp luminous diamond white
  partDeep: new THREE.Color("#047857"),  // Rich forest emerald
  partHot: new THREE.Color("#34d399"),   // Laser mint emerald
};

export default function CerboWorldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animId: number;
    const totalParticles = window.innerWidth < 768 ? 14336 : 28672;
    const W = 256;
    const H = Math.ceil(totalParticles / W);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = RESEND_PALETTE.zenith;

    const isMobile = window.innerWidth < 768;
    const aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.PerspectiveCamera(
      aspect < 1.0 ? 42 / Math.min(1.0, aspect / 0.68) : 42,
      aspect,
      0.1,
      600
    );
    camera.position.set(0, isMobile ? 1.4 : 1.9, isMobile ? 15.0 : 12.5);

    // Camera preset targets (Centered cinematic view, character offset handles column alignment)
    const cameraPresets = {
      hero: {
        pos: new THREE.Vector3(0, isMobile ? 1.4 : 1.8, isMobile ? 14.5 : 12.0),
        tgt: new THREE.Vector3(0, isMobile ? 2.5 : 2.0, -6),
      },
      approach: {
        pos: new THREE.Vector3(0, isMobile ? 1.3 : 1.7, isMobile ? 13.5 : 11.2),
        tgt: new THREE.Vector3(0, isMobile ? 2.6 : 2.0, -6),
      },
      spv: {
        pos: new THREE.Vector3(0, isMobile ? 1.3 : 1.7, isMobile ? 13.0 : 10.8),
        tgt: new THREE.Vector3(0, isMobile ? 2.5 : 2.0, -6),
      },
      automation: {
        pos: new THREE.Vector3(0, isMobile ? 1.3 : 1.7, isMobile ? 12.5 : 10.5),
        tgt: new THREE.Vector3(0, isMobile ? 2.6 : 2.0, -6),
      },
      ai: {
        pos: new THREE.Vector3(0, isMobile ? 1.3 : 1.8, isMobile ? 13.0 : 11.0),
        tgt: new THREE.Vector3(0, isMobile ? 2.7 : 2.1, -6),
      },
      gallery: {
        pos: new THREE.Vector3(0, isMobile ? 1.2 : 1.5, isMobile ? 13.5 : 11.5),
        tgt: new THREE.Vector3(0, isMobile ? 2.6 : 1.8, -6),
      },
      method: {
        pos: new THREE.Vector3(0, isMobile ? 1.3 : 1.5, isMobile ? 13.0 : 11.2),
        tgt: new THREE.Vector3(0, isMobile ? 2.5 : 1.8, -6),
      },
      cta: {
        pos: new THREE.Vector3(0, isMobile ? 1.4 : 1.8, isMobile ? 14.0 : 11.8),
        tgt: new THREE.Vector3(0, isMobile ? 2.6 : 2.0, -6),
      },
    };

    const currentCamPos = cameraPresets.hero.pos.clone();
    const currentCamTgt = cameraPresets.hero.tgt.clone();
    camera.position.copy(currentCamPos);
    camera.lookAt(currentCamTgt);

    // 1. Sky Dome
    const skyGeo = new THREE.SphereGeometry(350, 48, 24);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uZenith: { value: RESEND_PALETTE.zenith },
        uHorizon: { value: RESEND_PALETTE.horizon },
        uCloud: { value: RESEND_PALETTE.cloud },
        uAmber: { value: RESEND_PALETTE.amber },
        uGlowDir: { value: new THREE.Vector3(0, 0.12, -1).normalize() },
        uGlow: { value: 1.0 },
      },
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 2. Parallax Mountain Ridges
    const mountainConfigs = [
      { z: -30, base: 1.4, amp: 5.5, freq: 0.085, seed: 1, col: "#08080a", mist: 0.22 },
      { z: -48, base: 2.6, amp: 9.5, freq: 0.05, seed: 2, col: "#0f0f13", mist: 0.36 },
      { z: -75, base: 4.0, amp: 17.0, freq: 0.032, seed: 3, col: "#15151a", mist: 0.52 },
    ];
    mountainConfigs.forEach((n) => {
      const segs = 320;
      const posArr = new Float32Array((segs + 1) * 6);
      const topArr = new Float32Array((segs + 1) * 2);
      const idxArr: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const x = -160 + (320 * i) / segs;
        const o = fractalRidgeNoise(x * n.freq, n.seed, true);
        const falloff = 1 - 0.5 * Math.exp(-(x * x) / 750);
        const y = n.base + n.amp * Math.pow(o, 1.7) * falloff;
        posArr.set([x, -2, n.z, x, y, n.z], i * 6);
        topArr.set([0, 1], i * 2);
        if (i < segs) {
          const t = i * 2;
          idxArr.push(t, t + 2, t + 1, t + 1, t + 2, t + 3);
        }
      }
      const mGeo = new THREE.BufferGeometry();
      mGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      mGeo.setAttribute("aTop", new THREE.BufferAttribute(topArr, 1));
      mGeo.setIndex(idxArr);

      const mMat = new THREE.ShaderMaterial({
        vertexShader: `
          attribute float aTop;
          varying float vTop;
          varying vec3 vWorld;
          void main() {
            vTop = aTop;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: `
          uniform vec3 uCol;
          uniform float uMist;
          uniform vec3 uAmber;
          varying float vTop;
          varying vec3 vWorld;
          ${FOG_GLSL}
          void main() {
            float mist = (1.0 - smoothstep(-1.0, 4.0, vWorld.y)) * uMist;
            vec3 col = mix(uCol, uFogColor, mist);
            float centre = exp(-vWorld.x * vWorld.x / 900.0);
            col += uAmber * 0.045 * centre * smoothstep(0.0, 6.0, vWorld.y);
            col = mix(col, uFogColor, smoothstep(35.0, 110.0, -vWorld.z) * 0.4);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `,
        uniforms: {
          uCol: { value: new THREE.Color(n.col) },
          uMist: { value: n.mist },
          uAmber: { value: RESEND_PALETTE.amber },
          uFogColor: { value: RESEND_PALETTE.fog },
          uFogNear: { value: 10 },
          uFogFar: { value: 85 },
        },
      });
      const mountainMesh = new THREE.Mesh(mGeo, mMat);
      mountainMesh.renderOrder = -5;
      scene.add(mountainMesh);
    });

    // 3. Reflective Lake Water Plane
    const lakeGeo = new THREE.CircleGeometry(1, 128);
    const lakeReflector = new Reflector(lakeGeo, {
      clipBias: 0.003,
      textureWidth: Math.max(256, Math.round(window.innerWidth * 0.5)),
      textureHeight: Math.max(256, Math.round(window.innerHeight * 0.5)),
      color: 0x040405,
    });
    lakeReflector.scale.set(19, 7, 1);
    lakeReflector.rotation.x = -Math.PI / 2;
    lakeReflector.position.set(0, -0.05, 1.3);

    // Custom Lake Shading with Wave Ripples
    const lakeCustomMat = new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color("#040405") },
        tDiffuse: { value: (lakeReflector.material as any).uniforms.tDiffuse.value },
        textureMatrix: { value: (lakeReflector.material as any).uniforms.textureMatrix.value },
        uTime: { value: 0 },
        uShore: { value: RESEND_PALETTE.ground },
        uFogColor: { value: RESEND_PALETTE.fog },
        uFogNear: { value: 10 },
        uFogFar: { value: 85 },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 vUv;
        varying vec2 vLocal;
        varying vec3 vWorld;
        void main() {
          vUv = textureMatrix * vec4(position, 1.0);
          vLocal = position.xy;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform vec3 uShore;
        varying vec4 vUv;
        varying vec2 vLocal;
        varying vec3 vWorld;
        ${FOG_GLSL}
        void main() {
          vec2 w = vWorld.xz;
          float n = sin(w.x * 1.9 + uTime * 0.8) * sin(w.y * 2.7 - uTime * 0.6)
                  + 0.6 * sin(w.x * 0.7 - w.y * 3.4 + uTime * 1.1)
                  + 0.35 * sin(w.x * 4.3 + w.y * 1.3 - uTime * 1.7);
          vec4 uv = vUv;
          uv.x += n * 0.0035 * uv.w;
          uv.y += n * 0.0015 * uv.w;
          vec3 refl = texture2DProj(tDiffuse, uv).rgb;
          float far = smoothstep(1.5, 16.0, distance(cameraPosition.xz, w));
          vec3 col = color + refl * mix(0.35, 0.75, far);
          float r = length(vLocal);
          col = mix(col, uShore, smoothstep(0.84, 1.0, r));
          col = applyFog(col, distance(cameraPosition, vWorld));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    });
    lakeReflector.material = lakeCustomMat;
    scene.add(lakeReflector);

    // 4. Fireflies
    const fireflyCount = 180;
    const fireflyGeo = new THREE.BufferGeometry();
    const fireflyPos = new Float32Array(fireflyCount * 3);
    const fireflyRand = new Float32Array(fireflyCount * 4);
    for (let i = 0; i < fireflyCount; i++) {
      fireflyPos[i * 3] = (Math.random() - 0.5) * 18;
      fireflyPos[i * 3 + 1] = 0.2 + Math.random() * 4.5;
      fireflyPos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
      fireflyRand[i * 4] = Math.random();
      fireflyRand[i * 4 + 1] = Math.random();
      fireflyRand[i * 4 + 2] = Math.random();
      fireflyRand[i * 4 + 3] = Math.random();
    }
    fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPos, 3));
    fireflyGeo.setAttribute("aRand", new THREE.BufferAttribute(fireflyRand, 4));

    const fireflyMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uCol: { value: RESEND_PALETTE.amber },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        attribute vec4 aRand;
        varying float vBlink;
        ${NOISE_GLSL}
        void main() {
          vec3 p = position;
          float t = uTime * (0.08 + aRand.x * 0.12);
          p += vec3(snoise(vec3(aRand.xy * 9.0, t)), snoise(vec3(aRand.yz * 9.0, t + 3.0)) * 0.6, snoise(vec3(aRand.zw * 9.0, t + 7.0))) * 1.5;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vBlink = pow(sin(uTime * (1.5 + aRand.z * 2.5) + aRand.w * 6.28) * 0.5 + 0.5, 3.0);
          gl_PointSize = (12.0 + aRand.y * 22.0) * uPixelRatio / -mv.z;
        }
      `,
      fragmentShader: `
        uniform vec3 uCol;
        varying float vBlink;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = exp(-d * d * 22.0) + exp(-d * d * 110.0);
          gl_FragColor = vec4(mix(uCol, vec3(1.0), 0.3) * vBlink, a * 0.85);
          #include <colorspace_fragment>
        }
      `,
    });
    const fireflyMesh = new THREE.Points(fireflyGeo, fireflyMat);
    scene.add(fireflyMesh);

    // 5. GPGPU Particle System & Character Engine
    const atlas = buildShapeAtlas(totalParticles);
    const shapeTexture = new THREE.DataTexture(
      atlas.data,
      W,
      H * atlas.count,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    shapeTexture.needsUpdate = true;

    const randArr = new Float32Array(totalParticles * 4);
    for (let i = 0; i < randArr.length; i++) randArr[i] = Math.random();
    const randTexture = new THREE.DataTexture(randArr, W, H, THREE.RGBAFormat, THREE.FloatType);
    randTexture.needsUpdate = true;

    const gpuCompute = new GPUComputationRenderer(W, H, renderer);
    const dtPos = gpuCompute.createTexture();
    const dtVel = gpuCompute.createTexture();

    // Initialize particle field positions around hero
    const posData = dtPos.image.data;
    const velData = dtVel.image.data;
    if (posData && velData) {
      for (let i = 0; i < totalParticles; i++) {
        const idx = i * 4;
        const r = 2.4 + Math.random() * 5.0;
        const theta = Math.random() * Math.PI * 2;
        posData[idx] = Math.cos(theta) * r;
        posData[idx + 1] = Math.random() * 3.5 + 0.5;
        posData[idx + 2] = Math.sin(theta) * r - 2;
        posData[idx + 3] = 1;

        velData[idx] = 0;
        velData[idx + 1] = 0;
        velData[idx + 2] = 0;
        velData[idx + 3] = 0.5;
      }
    }

    const varVel = gpuCompute.addVariable("textureVelocity", VELOCITY_SIM_SHADER, dtVel);
    const varPos = gpuCompute.addVariable("texturePosition", POSITION_SIM_SHADER, dtPos);
    gpuCompute.setVariableDependencies(varVel, [varVel, varPos]);
    gpuCompute.setVariableDependencies(varPos, [varVel, varPos]);

    const simUniforms = varVel.material.uniforms;
    Object.assign(simUniforms, {
      uShapes: { value: shapeTexture },
      uRand: { value: randTexture },
      uH: { value: H },
      uFrom: { value: 0 },
      uTo: { value: 0 },
      uMix: { value: 0 },
      uSwirl: { value: 0 },
      uTime: { value: 0 },
      uDt: { value: 1 / 60 },
      uEnergy: { value: 0 },
      uIntro: { value: 0 },
      uMotion: { value: 1 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uMouseVel: { value: new THREE.Vector3() },
      uMouseForce: { value: 0 },
      uGearA: { value: new THREE.Vector2(-0.9, 0.2) },
      uGearB: { value: new THREE.Vector2(0.9, -0.2) },
      uGearRatio: { value: 1.5 },
      uGearAngle: { value: 0 },
      uSpin: { value: 0 },
      uShapeOffset: { value: new THREE.Vector3(isMobile ? 0 : 2.8, isMobile ? 2.1 : 1.95, 0) },
    });
    varPos.material.uniforms.uDt = { value: 1 / 60 };

    const error = gpuCompute.init();
    if (error) console.error("GPUComputationRenderer init error:", error);

    // Particle Render Geometry & Material
    const pGeo = new THREE.BufferGeometry();
    const pRef = new Float32Array(totalParticles * 2);
    const pRand = new Float32Array(totalParticles * 4);
    for (let i = 0; i < totalParticles; i++) {
      pRef[i * 2] = (i % W + 0.5) / W;
      pRef[i * 2 + 1] = (Math.floor(i / W) + 0.5) / H;
      pRand.set(randArr.subarray(i * 4, i * 4 + 4), i * 4);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(totalParticles * 3), 3));
    pGeo.setAttribute("aRef", new THREE.BufferAttribute(pRef, 2));
    pGeo.setAttribute("aRand", new THREE.BufferAttribute(pRand, 4));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPos: { value: null },
        uVel: { value: null },
        uSize: { value: isMobile ? 14 : 22 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uFocus: { value: 18 },
        uBlurK: { value: 1 },
        uIntro: { value: 0 },
        uAmber: { value: RESEND_PALETTE.partAmber },
        uLight: { value: RESEND_PALETTE.partLight },
        uDeep: { value: RESEND_PALETTE.partDeep },
        uHot: { value: RESEND_PALETTE.partHot },
        uIntensity: { value: isMobile ? 0.85 : 1.15 },
      },
    });

    const particlePoints = new THREE.Points(pGeo, pMat);
    particlePoints.frustumCulled = false;
    particlePoints.renderOrder = 5;
    scene.add(particlePoints);

    // Mouse Tracking
    const mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const mouseNorm = new THREE.Vector2(99, 99);
    const prevMousePos = new THREE.Vector3();

    const onPointerMove = (e: MouseEvent) => {
      mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouseNorm, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(mousePlane, hit)) {
        simUniforms.uMouse.value.copy(hit);
        simUniforms.uMouseVel.value.subVectors(hit, prevMousePos).multiplyScalar(15);
        prevMousePos.copy(hit);
        simUniforms.uMouseForce.value = 1.0;
      }
    };
    window.addEventListener("pointermove", onPointerMove);

    // Scroll & Stage Mapping
    // 8 Sections: 0 (Hero) -> 7 (CTA)
    const stageNames: ShapeName[] = [
      "knight",   // 0: Hero
      "knight",   // 1: Approach
      "browser",  // 2: SPV Property Console
      "gears",    // 3: Automation Agency
      "spark",    // 4: AI Machine Ledger
      "ring",     // 5: Systems / 3D Tilted Cards
      "board",    // 6: Method
      "knight",   // 7: CTA
    ];

    const camPresetsList = [
      cameraPresets.hero,
      cameraPresets.approach,
      cameraPresets.spv,
      cameraPresets.automation,
      cameraPresets.ai,
      cameraPresets.gallery,
      cameraPresets.method,
      cameraPresets.cta,
    ];

    let currentScrollPct = 0;
    let targetScrollPct = 0;
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollPct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const deltaY = Math.abs(window.scrollY - lastScrollY);
      simUniforms.uEnergy.value = Math.min(1.0, simUniforms.uEnergy.value + deltaY * 0.008);
      lastScrollY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Resize
    const onResize = () => {
      const aspect = window.innerWidth / window.innerHeight;
      camera.aspect = aspect;
      camera.fov = aspect < 1.0 ? 42 / Math.min(1.0, aspect / 0.68) : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      const mobileNow = window.innerWidth < 768;
      pMat.uniforms.uSize.value = mobileNow ? 12 : 22;
      pMat.uniforms.uIntensity.value = mobileNow ? 0.85 : 1.15;
      pMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
      fireflyMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
      if (varVel && (varVel.material as any).uniforms && (varVel.material as any).uniforms.uShapeOffset) {
        (varVel.material as any).uniforms.uShapeOffset.value.set(
          mobileNow ? 0 : 2.8,
          mobileNow ? 2.1 : 1.95,
          0
        );
      }
    };
    window.addEventListener("resize", onResize);

    // Animation Loop
    let clock = new THREE.Clock();
    let frameCount = 0;
    let fpsTime = 0;
    let currentFps = 60;
    let introProgress = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();

      // FPS Counter
      frameCount++;
      fpsTime += delta;
      if (fpsTime >= 0.5) {
        currentFps = Math.round((frameCount / fpsTime));
        frameCount = 0;
        fpsTime = 0;
      }

      // Smooth scroll lerp
      currentScrollPct += (targetScrollPct - currentScrollPct) * 0.08;

      // Map scroll progress to current stage
      const totalStages = stageNames.length - 1;
      const stageFloat = currentScrollPct * totalStages;
      const fromStageIdx = Math.min(totalStages, Math.floor(stageFloat));
      const toStageIdx = Math.min(totalStages, fromStageIdx + 1);
      const mixRatio = stageFloat - fromStageIdx;

      const fromShape = stageNames[fromStageIdx];
      const toShape = stageNames[toStageIdx];
      simUniforms.uFrom.value = atlas.shapeIndex(fromShape);
      simUniforms.uTo.value = atlas.shapeIndex(toShape);
      simUniforms.uMix.value = mixRatio;
      simUniforms.uSwirl.value = Math.sin(mixRatio * Math.PI) * 1.5;

      // Gear rotation in stage 3
      simUniforms.uGearAngle.value += delta * 1.8;

      // Intro fade in
      if (introProgress < 1.0) {
        introProgress = Math.min(1.0, introProgress + delta * 0.8);
        simUniforms.uIntro.value = introProgress;
        pMat.uniforms.uIntro.value = introProgress;
      }

      // Decay energy & mouse force
      simUniforms.uEnergy.value *= Math.pow(0.88, delta * 60);
      simUniforms.uMouseForce.value *= Math.pow(0.92, delta * 60);

      // Camera interpolation between stage presets
      const fromCam = camPresetsList[fromStageIdx];
      const toCam = camPresetsList[toStageIdx];
      const targetPos = new THREE.Vector3().lerpVectors(fromCam.pos, toCam.pos, mixRatio);
      const targetTgt = new THREE.Vector3().lerpVectors(fromCam.tgt, toCam.tgt, mixRatio);

      currentCamPos.lerp(targetPos, 0.05);
      currentCamTgt.lerp(targetTgt, 0.05);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentCamTgt);

      // Dynamically position character: on the right (x = 2.8) for 2-column sections, centered for wide sections
      const isWideStage = fromStageIdx === 5 || fromStageIdx === 6;
      const isMob = window.innerWidth < 1024;
      const targetOffX = isMob ? 0 : (isWideStage ? 0 : 2.8);
      const targetOffY = isMob ? (isWideStage ? 1.6 : 2.2) : 1.95;
      simUniforms.uShapeOffset.value.x += (targetOffX - simUniforms.uShapeOffset.value.x) * 0.08;
      simUniforms.uShapeOffset.value.y += (targetOffY - simUniforms.uShapeOffset.value.y) * 0.08;

      // Update uniforms
      simUniforms.uTime.value = time;
      simUniforms.uDt.value = delta;
      varPos.material.uniforms.uDt.value = delta;
      skyMat.uniforms.uTime.value = time;
      lakeCustomMat.uniforms.uTime.value = time;
      fireflyMat.uniforms.uTime.value = time;

      // Compute GPGPU physics
      gpuCompute.compute();
      pMat.uniforms.uPos.value = gpuCompute.getCurrentRenderTarget(varPos).texture;
      pMat.uniforms.uVel.value = gpuCompute.getCurrentRenderTarget(varVel).texture;

      // Render scene
      renderer.render(scene, camera);

      // Dispatch HUD updates to DOM
      const secIdx = Math.min(8, Math.max(1, Math.floor(currentScrollPct * 7.999) + 1));
      const pctInt = Math.round(currentScrollPct * 100);
      window.dispatchEvent(
        new CustomEvent("cerbo-hud", {
          detail: { sec: secIdx, pct: pctInt, fps: currentFps },
        })
      );
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      // Disposal
      renderer.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      lakeGeo.dispose();
      lakeCustomMat.dispose();
      fireflyGeo.dispose();
      fireflyMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      shapeTexture.dispose();
      randTexture.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="scene fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
