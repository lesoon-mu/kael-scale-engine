/* =========================================================================
 * KAEL.DATA_VFX — Lighting, Wet Cobblestone, Shock Refraction & A+C Palettes
 * ★ 채팅앱에서 광원·반사·굴절·팔레트 분위기 수치만 간편하게 튜닝하는 전용 파일
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const LS_VIEW_KEY = 'kael_view_v045';

  // A+C Hybrid 3-Palette Sword Slash & Ink Shock Ring Presets (NO ADD Neon!)
  const VFX_PALETTES = {
    arben: {
      id: 'arben',
      label: '아르벤 적흑',
      slashKey: 'slash_arben',
      spark: '#e8d8be',
      heavy: '#e8b664',
      accent: '#c94c44',
      lightRgb: [0.95, 0.42, 0.28],
      heavyLightRgb: [1.0, 0.72, 0.36]
    },
    iron: {
      id: 'iron',
      label: '철등 황동',
      slashKey: 'slash_iron',
      spark: '#f0d89e',
      heavy: '#e89d42',
      accent: '#c97634',
      lightRgb: [0.96, 0.72, 0.34],
      heavyLightRgb: [1.0, 0.82, 0.48]
    },
    forest: {
      id: 'forest',
      label: '벨문 심청',
      slashKey: 'slash_forest',
      spark: '#d0ebf0',
      heavy: '#7fd4de',
      accent: '#489ea8',
      lightRgb: [0.46, 0.82, 0.90],
      heavyLightRgb: [0.68, 0.92, 0.96]
    }
  };
  const VFX_PAL_CYCLE = ['arben', 'iron', 'forest'];

  // WebGL2 Lighting & VFX Quality Presets (Handheld 60fps Safe!)
  const GFX_QUALITY = {
    high: {
      id: 'high',
      label: '상 (동적광원+수면반사+충격굴절)',
      dynamicLighting: true,
      wetFloor: true,
      shockDistort: true,
      impactCut: true,
      rainLayers: 4,
      rainCount: 180
    },
    medium: {
      id: 'medium',
      label: '중 (동적광원+4단비)',
      dynamicLighting: true,
      wetFloor: false,
      shockDistort: false,
      impactCut: true,
      rainLayers: 3,
      rainCount: 115
    },
    low: {
      id: 'low',
      label: '경량 (기본 렌더링)',
      dynamicLighting: false,
      wetFloor: false,
      shockDistort: false,
      impactCut: false,
      rainLayers: 2,
      rainCount: 65
    }
  };
  const GFX_QUALITY_CYCLE = ['high', 'medium', 'low'];

  // Atmospheric Rainy-Night Lighting Tuning (Multiply Ambient + Warm Point Lights)
  const LIGHTING_TUNING = {
    // Deep cold rainy alley ambient RGB (lower = moodier contrast around warm lanterns)
    ambientAlley: [0.44, 0.48, 0.58],
    ambientTraining: [0.48, 0.52, 0.62],
    ambientEclipse: [0.22, 0.14, 0.18],
    // Per-Stage Atmospheric Lighting & Reflection Themes
    stageThemes: {
      arben:  { ambient: [0.44, 0.48, 0.58], lanternColor: [1.0, 0.68, 0.34], lanternIntensity: 1.08, wetStrength: 0.54 },
      iron:   { ambient: [0.48, 0.54, 0.68], lanternColor: [1.0, 0.56, 0.24], lanternIntensity: 1.18, wetStrength: 0.28 },
      forest: { ambient: [0.36, 0.52, 0.54], lanternColor: [0.58, 0.88, 0.84], lanternIntensity: 0.96, wetStrength: 0.34 },
      harbor: { ambient: [0.38, 0.44, 0.58], lanternColor: [1.0, 0.58, 0.26], lanternIntensity: 1.26, wetStrength: 0.62 }
    },
    // Subtle vignette framing around screen edges
    vignetteStrength: 0.40,
    // Alley hanging lantern layout (world parallax x = i * 320 + 180)
    lanternSpacing: 320,
    lanternOffset: 180,
    lanternY: 312,
    lanternRadius: 315,
    lanternIntensity: 1.08,
    lanternColor: [1.0, 0.68, 0.34],
    // Warm bounce pool cast down onto the wet cobblestone road beneath each lantern
    floorPoolY: 515,
    floorPoolRadius: 235,
    floorPoolIntensity: 0.52,
    // Oil barrel ember glow
    oilEmberRadius: 120,
    oilEmberIntensity: 0.48,
    oilEmberColor: [0.98, 0.45, 0.16],
    // Wet cobblestone floor reflection shader params
    wetHorizonNorm: 0.60,
    wetReflectionStrength: 0.54,
    wetRippleSpeed: 2.35,
    wetRippleScale: 18.0,
    // Transient Combat Light Presets (spawned at hit/explosion/parry coordinates)
    combatLights: {
      slashLight:  { radius: 190, intensity: 0.72, life: 0.14 },
      slashHeavy:  { radius: 270, intensity: 1.05, life: 0.22 },
      parry:       { radius: 340, intensity: 1.35, life: 0.32, rgb: [1.0, 0.86, 0.48] },
      shoulder:    { radius: 240, intensity: 0.96, life: 0.20, rgb: [1.0, 0.74, 0.36] },
      explosion:   { radius: 460, intensity: 1.65, life: 0.46, rgb: [1.0, 0.54, 0.20] },
      awakening:   { radius: 520, intensity: 1.55, life: 0.44, rgb: [0.96, 0.26, 0.22] }
    },
    // Air-Pressure Shockwave UV Refraction Presets (No Neon!)
    shockDistort: {
      heavy:      { maxRadius: 0.22, strength: 0.022, band: 0.048, dur: 0.18 },
      shoulder:   { maxRadius: 0.24, strength: 0.026, band: 0.052, dur: 0.19 },
      parry:      { maxRadius: 0.34, strength: 0.036, band: 0.058, dur: 0.24 },
      explosion:  { maxRadius: 0.42, strength: 0.044, band: 0.068, dur: 0.28 },
      awakening:  { maxRadius: 0.52, strength: 0.052, band: 0.075, dur: 0.32 }
    }
  };

  // Persistent View Settings (Compatible with v0.6.0 localStorage key kael_view_v045)
  const VIEW_CFG = {
    aspectMode: 'auto',
    zoom: 1.0,
    vfxPalette: 'arben',
    gfxQuality: 'high'
  };

  function loadViewCfg() {
    try {
      const raw = localStorage.getItem(LS_VIEW_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (['auto', '1x1', '4x3', '3x2', '16x9', '21x9'].includes(d.aspectMode)) VIEW_CFG.aspectMode = d.aspectMode;
        if ([0.9, 1.0, 1.1].includes(d.zoom)) VIEW_CFG.zoom = d.zoom;
        if (VFX_PALETTES[d.vfxPalette]) VIEW_CFG.vfxPalette = d.vfxPalette;
        if (GFX_QUALITY[d.gfxQuality]) VIEW_CFG.gfxQuality = d.gfxQuality;
      }
    } catch (e) {}
  }

  function saveViewCfg() {
    try {
      localStorage.setItem(LS_VIEW_KEY, JSON.stringify(VIEW_CFG));
    } catch (e) {}
  }

  function getActivePalette() {
    return VFX_PALETTES[VIEW_CFG.vfxPalette] || VFX_PALETTES.arben;
  }

  function getActiveQuality() {
    return GFX_QUALITY[VIEW_CFG.gfxQuality] || GFX_QUALITY.high;
  }

  loadViewCfg();

  KAEL.DATA_VFX = {
    LS_VIEW_KEY,
    VFX_PALETTES,
    VFX_PAL_CYCLE,
    GFX_QUALITY,
    GFX_QUALITY_CYCLE,
    LIGHTING_TUNING,
    VIEW_CFG,
    loadViewCfg,
    saveViewCfg,
    getActivePalette,
    getActiveQuality
  };
})(window);
