/* =========================================================================
 * KAEL.SHADERS — PixiJS v8 WebGL2 GLSL 300 es Dark-Fantasy Lighting & VFX
 * 1) AtmosphereFilter: 12-Point Dynamic Night Lighting + Wet Cobblestone
 *    Reflection + Air-Pressure Shockwave Refraction + Sumi-e Impact Cut
 * 2) FighterFxFilter: 1-Pass GPU Hit-Flash / Poison / Silhouette / Warm Rim
 * Zero Additive Neon Glow | Strict A+C Dark-Fantasy Aesthetic
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  // Custom Filter Vertex Shader (PixiJS v8 compatible + exact normalized vScreenUv & vMaxUv)
  const SCREEN_VERT = `in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vScreenUv;
out vec2 vMaxUv;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

void main(void) {
  vec2 pos = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  pos.x = pos.x * (2.0 / uOutputTexture.x) - 1.0;
  pos.y = pos.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(pos, 0.0, 1.0);

  vScreenUv = aPosition;
  vMaxUv = uOutputFrame.zw * uInputSize.zw;
  vTextureCoord = aPosition * vMaxUv;
}`;

  const ATMOSPHERE_FRAG = `in vec2 vTextureCoord;
in vec2 vScreenUv;
in vec2 vMaxUv;

out vec4 finalColor;

uniform sampler2D uTexture;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uAmbient;
uniform vec4 uFlags;        // x: lighting, y: wetFloor, z: shockDistort, w: impactCut
uniform vec4 uWetParams;    // x: horizonNorm, y: reflStrength, z: rippleSpeed, w: rippleScale
uniform vec4 uCamParams;    // x: camX, y: vignetteStrength, z: impactCutAmt, w: eclipseAmt
uniform vec4 uFlashColor;   // rgb: flashColor, a: flashAlpha

// Up to 12 Dynamic Point Lights: pos=(screenUvX, screenUvY, radiusNorm, intensity), col=(r, g, b, kind)
uniform vec4 uLightPos[12];
uniform vec4 uLightCol[12];
uniform float uLightCount;

// Up to 3 Air-Pressure Shockwave Refractors: pos=(uvX, uvY, curRadius, strength), meta=(band, 0, 0, 0)
uniform vec4 uShockPos[3];
uniform vec4 uShockMeta[3];

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 clampTex(vec2 uv) {
  vec2 pad = vec2(0.0006);
  return clamp(uv, pad, max(pad, vMaxUv - pad));
}

void main(void) {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 uv = vScreenUv;
  vec2 sampleUv = vTextureCoord;

  // --- STAGE A: Air-Pressure Radial Shockwave UV Refraction (Zero Neon!) ---
  float shockEdgeHighlight = 0.0;
  if (uFlags.z > 0.5) {
    vec2 totalDisp = vec2(0.0);
    for (int i = 0; i < 3; i++) {
      float strength = uShockPos[i].w;
      if (strength <= 0.0001) continue;
      vec2 delta = uv - uShockPos[i].xy;
      vec2 corr = vec2(delta.x * aspect, delta.y);
      float dist = length(corr);
      float curR = uShockPos[i].z;
      float band = max(0.012, uShockMeta[i].x);
      float diff = (dist - curR) / band;
      float wave = exp(-diff * diff);
      if (dist > 0.002 && wave > 0.01) {
        vec2 dir = corr / dist;
        float push = sin(diff * 2.4) * wave * strength;
        totalDisp += vec2(dir.x / aspect, dir.y) * push;
        shockEdgeHighlight += wave * strength * 3.2;
      }
    }
    sampleUv = clampTex((uv + totalDisp) * vMaxUv);
  }

  vec4 baseCol = texture(uTexture, sampleUv);
  vec3 col = baseCol.rgb;

  // --- STAGE B: Wet Cobblestone Puddle Reflection & Rain-Ripple Specular ---
  float wetMask = 0.0;
  float rippleNormal = 0.0;
  if (uFlags.y > 0.5 && uv.y > uWetParams.x) {
    float roadT = smoothstep(uWetParams.x, min(0.98, uWetParams.x + 0.16), uv.y);
    vec2 worldFloor = vec2(uv.x * aspect * 7.5 + uCamParams.x * 0.0055, (uv.y - uWetParams.x) * 14.0);
    float puddle = smoothstep(0.32, 0.72, valueNoise(worldFloor * 0.85));
    float stoneGrain = valueNoise(worldFloor * 4.5);

    // Subtle animated raindrop concentric ripple interference on puddles
    float r1 = sin(length(fract(worldFloor * 1.15) - 0.5) * uWetParams.w - uTime * uWetParams.z * 3.6);
    float r2 = sin(length(fract(worldFloor * 1.7 + 0.37) - 0.5) * (uWetParams.w * 0.85) - uTime * uWetParams.z * 4.4);
    rippleNormal = (r1 * 0.5 + r2 * 0.5) * puddle;
    wetMask = roadT * (0.28 + 0.72 * puddle);

    // Vertically mirrored scene reflection distorted by cobblestone ripple
    float mirrorY = max(0.02, uWetParams.x - (uv.y - uWetParams.x) * 0.78);
    vec2 reflUv = clampTex(vec2(uv.x + rippleNormal * 0.0038, mirrorY + rippleNormal * 0.0022) * vMaxUv);
    vec3 reflCol = texture(uTexture, reflUv).rgb;
    float reflLuma = dot(reflCol, vec3(0.299, 0.587, 0.114));
    float reflMix = wetMask * uWetParams.y * smoothstep(0.14, 0.68, reflLuma) * (0.62 + 0.38 * stoneGrain);
    col = mix(col, reflCol * 0.92, clamp(reflMix, 0.0, 0.42));

    // Cold slate rain sheen on cobblestone ridges
    col += vec3(0.055, 0.072, 0.095) * wetMask * smoothstep(0.45, 0.9, rippleNormal) * 0.45;
  }

  // --- STAGE C: Multi-Point Dynamic Rainy-Night Lighting (No ADD Washout) ---
  if (uFlags.x > 0.5) {
    vec3 lightAccum = uAmbient;
    vec3 warmSpec = vec3(0.0);

    for (int i = 0; i < 12; i++) {
      if (float(i) >= uLightCount) break;
      vec4 lp = uLightPos[i];
      vec4 lc = uLightCol[i];
      float rad = max(0.02, lp.z);
      float inten = lp.w;
      if (inten <= 0.001) continue;

      vec2 d = (uv - lp.xy) * vec2(aspect, 1.0);
      // Slight vertical stretch for hanging alley lanterns so pools reach cobblestones
      if (lc.w < 0.5) d.y *= 0.86;
      float dist = length(d);
      float falloff = clamp(1.0 - dist / rad, 0.0, 1.0);
      float atten = falloff * falloff * (1.85 - 0.85 * falloff);
      lightAccum += lc.rgb * (atten * inten);

      // Wet cobblestone specular catch directly under lanterns & explosions
      if (wetMask > 0.02) {
        vec2 sd = vec2((uv.x - lp.x) * aspect, (uv.y - max(uWetParams.x, lp.y + 0.18)) * 2.1);
        float sFall = clamp(1.0 - length(sd) / (rad * 1.15), 0.0, 1.0);
        float shimmer = 0.65 + 0.35 * max(0.0, rippleNormal + 0.4);
        warmSpec += lc.rgb * (sFall * sFall * inten * wetMask * shimmer * 0.28);
      }
    }

    // Soft filmic compression so bright lantern/explosion overlap never clips to flat neon white
    vec3 lit = col * lightAccum + warmSpec;
    lit = lit / (vec3(1.0) + max(vec3(0.0), lit - vec3(0.88)) * 0.45);
    col = lit;

    // Crimson eclipse mood grading during Awakening
    if (uCamParams.w > 0.01) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 eclipseTone = vec3(lum * 1.15, lum * 0.42, lum * 0.46);
      col = mix(col, eclipseTone, uCamParams.w * 0.52);
    }

    // Dark-fantasy alley edge vignette
    vec2 vDist = (uv - 0.5) * vec2(1.12, 1.25);
    float vig = smoothstep(0.36, 0.96, length(vDist));
    col *= (1.0 - vig * uCamParams.y);
  }

  // Subtle ink-slate pressure edge cue on shockwave ring (non-neon!)
  if (shockEdgeHighlight > 0.001) {
    col = mix(col, col * 1.16 + vec3(0.04, 0.045, 0.05), clamp(shockEdgeHighlight, 0.0, 0.35));
  }

  // --- STAGE D: Sumi-e High-Contrast Ink Impact Cut (Parry / Explosion / Awakening) ---
  if (uFlags.w > 0.5 && uCamParams.z > 0.01) {
    float cut = clamp(uCamParams.z, 0.0, 1.0);
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    float ink = smoothstep(0.24, 0.58, lum);
    // Inverted sumi-e flash: dark shadows become pale parchment ivory, midtones become crisp sumi ink
    vec3 sumi = mix(vec3(0.95, 0.90, 0.78), vec3(0.05, 0.04, 0.05), ink);
    col = mix(col, sumi, cut * 0.86);
  }

  // Subtle impact tint flash
  if (uFlashColor.a > 0.001) {
    col = mix(col, uFlashColor.rgb, clamp(uFlashColor.a, 0.0, 0.65));
  }

  finalColor = vec4(clamp(col, 0.0, 1.0), baseCol.a);
}
`;

  // 1-Pass GPU Fighter Filter with True 2D Sprite Silhouette Outline & Inner Rim
  const FIGHTER_VERT = `in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vTexelSize;
out vec2 vMaxUv;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

void main(void) {
  vec2 pos = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  pos.x = pos.x * (2.0 / uOutputTexture.x) - 1.0;
  pos.y = pos.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(pos, 0.0, 1.0);

  vMaxUv = uOutputFrame.zw * uInputSize.zw;
  vTextureCoord = aPosition * vMaxUv;
  vTexelSize = uInputSize.zw;
}`;

  const FIGHTER_FRAG = `in vec2 vTextureCoord;
in vec2 vTexelSize;
in vec2 vMaxUv;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uFx;        // x: flash (0..1), y: tintAmt (0..1), z: rimAmt (0..1), w: silhouetteMode (0/1)
uniform vec3 uTintColor;
uniform vec3 uRimColor;
uniform vec4 uOutline;   // rgb: silhouette aura color, a: outline strength (0..1)

float sampleA(vec2 uv) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > vMaxUv.x || uv.y > vMaxUv.y) return 0.0;
  return texture(uTexture, uv).a;
}

void main(void) {
  vec4 c = texture(uTexture, vTextureCoord);

  // True 2D Sprite Silhouette Contour Aura (DNF/Painterly style — follows exact cloak/armor/blade edges!)
  if (uOutline.a > 0.01 && uFx.w <= 0.5) {
    vec2 px1 = vTexelSize * 2.2;
    vec2 px2 = vTexelSize * 4.4;
    float a1 = 0.0;
    a1 = max(a1, sampleA(vTextureCoord + vec2( px1.x, 0.0)));
    a1 = max(a1, sampleA(vTextureCoord + vec2(-px1.x, 0.0)));
    a1 = max(a1, sampleA(vTextureCoord + vec2(0.0,  px1.y)));
    a1 = max(a1, sampleA(vTextureCoord + vec2(0.0, -px1.y)));
    a1 = max(a1, sampleA(vTextureCoord + vec2( px1.x * 0.72,  px1.y * 0.72)));
    a1 = max(a1, sampleA(vTextureCoord + vec2(-px1.x * 0.72,  px1.y * 0.72)));
    a1 = max(a1, sampleA(vTextureCoord + vec2( px1.x * 0.72, -px1.y * 0.72)));
    a1 = max(a1, sampleA(vTextureCoord + vec2(-px1.x * 0.72, -px1.y * 0.72)));

    float a2 = 0.0;
    a2 = max(a2, sampleA(vTextureCoord + vec2( px2.x, 0.0)));
    a2 = max(a2, sampleA(vTextureCoord + vec2(-px2.x, 0.0)));
    a2 = max(a2, sampleA(vTextureCoord + vec2(0.0,  px2.y)));
    a2 = max(a2, sampleA(vTextureCoord + vec2(0.0, -px2.y)));

    if (c.a <= 0.08) {
      float coreEdge = smoothstep(0.18, 0.75, a1) * 0.92;
      float softHalo = smoothstep(0.20, 0.85, a2) * 0.36;
      float outA = max(coreEdge, softHalo) * uOutline.a;
      if (outA <= 0.01) {
        finalColor = vec4(0.0);
        return;
      }
      vec3 outCol = mix(uOutline.rgb * 0.75, uOutline.rgb * 1.12, coreEdge);
      finalColor = vec4(clamp(outCol, 0.0, 1.0) * outA, outA);
      return;
    }

    // Subtle inner edge rim wrap so contour merges organically with painterly sprite
    float minN = 1.0;
    minN = min(minN, sampleA(vTextureCoord + vec2( px1.x, 0.0)));
    minN = min(minN, sampleA(vTextureCoord + vec2(-px1.x, 0.0)));
    minN = min(minN, sampleA(vTextureCoord + vec2(0.0,  px1.y)));
    minN = min(minN, sampleA(vTextureCoord + vec2(0.0, -px1.y)));
    float innerRim = (1.0 - smoothstep(0.25, 0.90, minN)) * uOutline.a * 0.52;

    vec3 rgb = c.rgb / c.a;
    if (uFx.z > 0.005) {
      float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
      rgb = mix(rgb, rgb + uRimColor * 0.38, smoothstep(0.18, 0.82, luma) * uFx.z);
    }
    rgb = mix(rgb, uOutline.rgb, innerRim);
    if (uFx.y > 0.005) rgb = mix(rgb, uTintColor, uFx.y);
    if (uFx.x > 0.005) rgb = mix(rgb, vec3(0.98, 0.95, 0.88), uFx.x);
    finalColor = vec4(clamp(rgb, 0.0, 1.0) * c.a, c.a);
    return;
  }

  if (c.a <= 0.01) {
    finalColor = vec4(0.0);
    return;
  }
  vec3 rgb = c.rgb / c.a;

  // Clean translucent silhouette mode for dash/skill afterimages
  if (uFx.w > 0.5) {
    finalColor = vec4(uTintColor * c.a, c.a);
    return;
  }

  // Subtle dynamic warm lantern / combat light proximity rim lift
  if (uFx.z > 0.005) {
    float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
    float edgeLift = smoothstep(0.18, 0.82, luma) * uFx.z;
    rgb = mix(rgb, rgb + uRimColor * 0.42, edgeLift);
  }

  // Poison or status tint
  if (uFx.y > 0.005) {
    rgb = mix(rgb, uTintColor, uFx.y);
  }

  // Crisp 2-frame ivory hit-flash
  if (uFx.x > 0.005) {
    rgb = mix(rgb, vec3(0.98, 0.95, 0.88), uFx.x);
  }

  finalColor = vec4(clamp(rgb, 0.0, 1.0) * c.a, c.a);
}
`;

  function createAtmosphereFilter() {
    const PIXI = root.PIXI;
    const uGroup = new PIXI.UniformGroup({
      uTime:       { value: 0, type: 'f32' },
      uResolution: { value: new Float32Array([1280, 720]), type: 'vec2<f32>' },
      uAmbient:    { value: new Float32Array([0.44, 0.48, 0.58]), type: 'vec3<f32>' },
      uFlags:      { value: new Float32Array([1, 1, 1, 1]), type: 'vec4<f32>' },
      uWetParams:  { value: new Float32Array([0.60, 0.54, 2.35, 18.0]), type: 'vec4<f32>' },
      uCamParams:  { value: new Float32Array([0, 0.40, 0, 0]), type: 'vec4<f32>' },
      uFlashColor: { value: new Float32Array([1, 0.96, 0.84, 0]), type: 'vec4<f32>' },
      uLightPos:   { value: new Float32Array(12 * 4), type: 'vec4<f32>', size: 12 },
      uLightCol:   { value: new Float32Array(12 * 4), type: 'vec4<f32>', size: 12 },
      uLightCount: { value: 0, type: 'f32' },
      uShockPos:   { value: new Float32Array(3 * 4), type: 'vec4<f32>', size: 3 },
      uShockMeta:  { value: new Float32Array(3 * 4), type: 'vec4<f32>', size: 3 }
    });
    const glProgram = PIXI.GlProgram.from({
      vertex: SCREEN_VERT,
      fragment: ATMOSPHERE_FRAG,
      name: 'kael-atmosphere-lighting'
    });
    const filter = new PIXI.Filter({
      glProgram,
      resources: { atmUniforms: uGroup }
    });
    filter.padding = 0;
    return filter;
  }

  function createFighterFxFilter() {
    const PIXI = root.PIXI;
    const uGroup = new PIXI.UniformGroup({
      uFx:        { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
      uTintColor: { value: new Float32Array([0.66, 0.33, 0.97]), type: 'vec3<f32>' },
      uRimColor:  { value: new Float32Array([1.0, 0.72, 0.38]), type: 'vec3<f32>' },
      uOutline:   { value: new Float32Array([1.0, 0.65, 0.18, 0.0]), type: 'vec4<f32>' }
    });
    const glProgram = PIXI.GlProgram.from({
      vertex: FIGHTER_VERT,
      fragment: FIGHTER_FRAG,
      name: 'kael-fighter-fx'
    });
    const filter = new PIXI.Filter({
      glProgram,
      resources: { fxUniforms: uGroup }
    });
    filter.padding = 7;
    return filter;
  }

  KAEL.SHADERS = {
    createAtmosphereFilter,
    createFighterFxFilter
  };
})(window);
