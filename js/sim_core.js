/* =========================================================================
 * KAEL.SIM — 2.5D Fixed-60Hz Combat World Core (X/Y Lane + Z Altitude)
 * 1:1 Graphic-Synced 3D AABB, VFX/Dynamic-Light Spawners, Enemy AI & ZONE 1
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const W_CFG = KAEL.DATA_STAGE1.WORLD;
  const Z_MIN = W_CFG.Z_MIN;
  const Z_MAX = W_CFG.Z_MAX;
  const GRAVITY = W_CFG.GRAVITY;

  const G = {
    mode: 'title', // title | chronicle | dialogue | play | ring | pause | result | skilltree | keybind | save | settings | camp | transition
    prevMode: 'title',
    training: false,
    trainNoCd: true,
    trainDummyStop: true,
    trainPreset: 'mobs',
    bgKey: 'arben',
    weather: 'rain',
    chapterTransition: null,
    campNextStage: 2,
    comboTrial: { active: false, idx: 0, step: 0, clears: 0, clearBanner: 0, stepTimer: 0 },
    stage: 1,
    totalWaves: 3,
    stageBranch: 'A',
    stageClearing: false,
    zone: 0,
    zoneTitle: KAEL.DATA_STAGE1.ZONE1_CONFIG.title,
    zoneBannerTimer: 0,
    viewW: 1280,
    viewH: 720,
    vw: 871,
    vh: W_CFG.BASE_VH,
    worldScale: 720 / W_CFG.BASE_VH,
    camX: 0,
    camLook: 0,
    camZoom: 1,
    camZoomTarget: 1,
    worldW: 2400,
    lockMinX: 0,
    lockMaxX: 1280,
    wave: 0,
    waveCleared: false,
    waveReinforced: false,
    goArrowTimer: 0,
    time: 0,
    hitstop: 0,
    slowMoTimer: 0,
    impactFlash: 0,
    impactColor: 0xfff5d7,
    impactAlpha: 0,
    impactInvert: 0,
    arenaDim: 0,
    speedlinesTimer: 0,
    speedlinesCol: 0xffe58a,
    eclipseAlpha: 0,
    sheathGlint: null,
    lightPillars: [],
    showHitboxes: false,
    debugBoxes: [],
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    alignment: 0,
    silver: 20,
    atkBonus: 1.0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    parries: 0,
    guardBreaks: 0,
    dmgTaken: 0,
    kills: 0,
    ringIdx: 0,
    ringAnim: 0,
    cutinTimer: 0,
    cutinName: '',
    cutinQuote: '',
    cutinPortrait: 'kael',
    cutinColor: '#7c2020',
    scars: 0,
    scarLogs: [],
    cartProtected: true,
    banter: null,
    banterQueue: [],
    skillCallout: null,
    player: null,
    enemies: [],
    projectiles: [],
    hazards: [],
    pickups: [],
    props: [],
    particles: [],
    floats: [],
    slashes: [],
    tipTrails: [],
    shockwaves: [],
    cracks: [],
    delayedSlashes: [],
    afterimages: [],
    castRings: [],
    rifts: [],
    shards: [],
    bolts: [],
    debris: [],
    puffs: [],
    vfxAnims: [],
    skySword: null,
    // WebGL2 Dynamic Combat Lights & Air-Refraction Shockwaves
    combatLights: [],
    shockDistorts: []
  };

  function makePlayer() {
    return {
      x: 220, y: 555, z: 0, vx: 0, vy: 0, vz: 0, facing: 1,
      hp: 135, maxHp: 135,
      guardHp: 100, maxGuardHp: 100,
      awake: 10,
      state: 'idle',
      stateTimer: 0, stateTotal: 0.2,
      comboStep: 0,
      heavyStep: 0, heavyKind: '', hurtHeavy: false,
      hitIds: new Set(),
      invuln: 0, superArmorTimer: 0, guardPressTime: -1, counterBuff: 0,
      cdDodge: 0, slotCds: [0, 0, 0, 0], slotFlash: [0, 0, 0, 0, 0, 0],
      skillDmgMult: 1.0,
      whirlTick: 0, guillotineReleased: false, guillotineReleaseDur: 0.34, chargeCountered: false,
      counterWindow: 0, counterTriggered: false, counterReleaseDur: 0.32,
      ripperFinished: false,
      awakeType: 'awake_moon', skySwordSpawned: false, skySwordDropped: false, awakeMoonSpawned: false,
      activeSkill: null, activePerk: 'A', activeSlotIdx: -1,
      skillStep: 0, skillDir: 1, skillCenterX: 0, skillCenterY: 555, skillApexPause: 0, skillPending: [],
      awakePhase: 0, awakeSheathed: false, awakeDetonated: false,
      pendingHit: null, lastFrameIdx: 0, runDustStep: -1,
      walkDist: 0, dashTime: 0, dashBrakeTimer: 0, dashTrailTimer: 0,
      shoulderPoseTimer: 0, dashCancelCd: 0, prevMoveState: 'idle',
      animT: 0, hitShake: 0, flash: 0, renderSpec: 'legacy'
    };
  }

  function spawnEnemy(type, x, y, hpOverride) {
    const d = KAEL.DATA_STAGE1.ENEMY_DEFS[type] || KAEL.DATA_STAGE1.ENEMY_DEFS.scout;
    const diff = KAEL.DATA_STAGE1.getActiveDifficulty ? KAEL.DATA_STAGE1.getActiveDifficulty() : { hpMult: 1, dmgMult: 1, cdMult: 1 };
    const sCfg = (!G.training && KAEL.DATA_STAGE1.CAMPAIGN_STAGES) ? KAEL.DATA_STAGE1.CAMPAIGN_STAGES[G.stage || 1] : null;
    const stHp = sCfg ? (sCfg.stageHpMult || 1.0) : 1.0;
    const stDmg = sCfg ? (sCfg.stageDmgMult || 1.0) : 1.0;
    const baseHp = hpOverride || d.hp;
    const hp = Math.max(40, Math.round(baseHp * (diff.hpMult || 1) * stHp));
    const dmg = Math.max(5, Math.round(d.dmg * (diff.dmgMult || 1) * stDmg));
    const atkCd = Math.max(0.55, d.atkCd * (diff.cdMult || 1));
    return Object.assign({
      id: Math.random().toString(36).slice(2),
      type,
      x,
      y: Math.max(Z_MIN, Math.min(Z_MAX, y)),
      z: 0, vx: 0, vy: 0, vz: 0, facing: -1,
      state: 'idle', stateTimer: 0, stateTotal: 0.3,
      atkCooldown: (0.65 + Math.random() * 0.7) * (diff.cdMult || 1),
      atkVariant: 0, hasHitPlayer: false,
      poisonTimer: 0, poisonTick: 0, flash: 0, hitShake: 0,
      fissure: 0, fissureTimer: 0,
      juggleHits: 0, comboHits: 0, comboDmg: 0, comboCalmTimer: 0,
      wakeupHitCap: 9, wakeupDmgCap: Math.round(hp * 0.16),
      invuln: 0, wakeupArmor: 0, wakeupArmorMax: 2.6, forcedWakePending: false,
      saFloatCd: 0, invFloatCd: 0,
      tackleCd: 0, wallBounceArmed: false, wallBounceDir: 1,
      lastFrameIdx: 0, animT: Math.random() * 6
    }, d, { hp, maxHp: hp, dmg, atkCd });
  }

  function makeProp(kind, x, y, loot) {
    const maxHp = kind === 'herb_cart' ? 100 : (kind === 'oil' ? 14 : 22);
    return {
      id: Math.random().toString(36).slice(2),
      kind, x, y, vx: 0, hp: maxHp, maxHp,
      broken: false, sliding: false, loot: loot || 'silver',
      flash: 0, friendly: kind === 'herb_cart'
    };
  }

  // --- VFX & Dynamic WebGL2 Lighting Spawners ---
  function getSlashColor(alt) {
    const pal = KAEL.DATA_VFX.getActivePalette();
    return alt ? pal.heavy : pal.spark;
  }

  function spawnCombatLight(x, y, z, presetName, customRgb) {
    const preset = KAEL.DATA_VFX.LIGHTING_TUNING.combatLights[presetName];
    if (!preset) return;
    const pal = KAEL.DATA_VFX.getActivePalette();
    const rgb = customRgb || preset.rgb || (presetName === 'slashHeavy' ? pal.heavyLightRgb : pal.lightRgb);
    if (G.combatLights.length >= 10) G.combatLights.shift();
    G.combatLights.push({
      x, y: y - (z || 0) * 0.75,
      radius: preset.radius,
      intensity: preset.intensity,
      rgb: [rgb[0], rgb[1], rgb[2]],
      life: preset.life,
      maxLife: preset.life
    });
  }

  function spawnShockDistort(x, y, z, presetName) {
    const preset = KAEL.DATA_VFX.LIGHTING_TUNING.shockDistort[presetName];
    if (!preset) return;
    if (G.shockDistorts.length >= 3) G.shockDistorts.shift();
    G.shockDistorts.push({
      x, y: y - (z || 0),
      maxRadius: preset.maxRadius,
      strength: preset.strength,
      band: preset.band,
      life: preset.dur,
      maxLife: preset.dur
    });
  }

  function addAwake(amount, opts) {
    const p = G.player;
    if (!p || amount <= 0) return 0;
    const o = opts || {};
    const BUILD = KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD;
    const ngMult = (!o.ignoreNg && BUILD && BUILD.getRunAwakeMult) ? BUILD.getRunAwakeMult() : 1.0;
    const gain = amount * ngMult;
    p.awake = Math.min(100, p.awake + gain);
    return gain;
  }

  function initComboTrial(idx) {
    const list = KAEL.DATA_STAGE1.COMBO_TRIALS || [];
    if (!list.length) return null;
    const safeIdx = ((idx || 0) % list.length + list.length) % list.length;
    const tr = list[safeIdx];
    G.comboTrial.idx = safeIdx;
    G.comboTrial.step = 0;
    G.comboTrial.clearBanner = 0;
    G.comboTrial.stepTimer = 0;
    if (G.training && G.comboTrial.active) {
      G.trainDummyStop = !!tr.dummyStop;
      if (tr.preset) spawnTrainingDummies(tr.preset);
      if (G.player) {
        G.player.x = 420; G.player.y = 555; G.player.facing = 1;
        G.player.hp = G.player.maxHp; G.player.guardHp = G.player.maxGuardHp;
        if (tr.maxAwake) G.player.awake = 100;
      }
      // Ensure required skills are equipped on the 4 slots during combo dojo
      if (tr.reqSkills && tr.reqSkills.length && KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD) {
        const BUILD = KAEL.DATA_SKILLS.BUILD;
        let changed = false;
        for (const sid of tr.reqSkills) {
          if (!BUILD.slots.includes(sid)) {
            const swapIdx = BUILD.slots.findIndex((s) => !tr.reqSkills.includes(s));
            if (swapIdx >= 0) { BUILD.slots[swapIdx] = sid; changed = true; }
          }
        }
        if (changed) { BUILD.save(); if (KAEL.UI) KAEL.UI.syncControls(); }
      }
      if (KAEL.UI && KAEL.UI.syncTrainingButtons) KAEL.UI.syncTrainingButtons();
    }
    return tr;
  }

  function setComboTrialActive(on) {
    G.comboTrial.active = !!on;
    G.comboTrial.step = 0;
    G.comboTrial.clearBanner = 0;
    G.comboTrial.stepTimer = 0;
    if (G.comboTrial.active) initComboTrial(G.comboTrial.idx || 0);
    if (KAEL.UI && KAEL.UI.syncTrainingButtons) KAEL.UI.syncTrainingButtons();
  }

  function recordComboEvent(kind, detail) {
    if (!G.training || !G.comboTrial || !G.comboTrial.active) return;
    if (G.comboTrial.clearBanner > 0.35) return;
    const list = KAEL.DATA_STAGE1.COMBO_TRIALS || [];
    const tr = list[G.comboTrial.idx];
    if (!tr || !tr.steps || !tr.steps.length) return;
    const curStep = tr.steps[G.comboTrial.step];
    if (!curStep) return;

    const match = (curStep.type === kind) && (kind !== 'skill' || curStep.skillId === detail);
    if (match) {
      G.comboTrial.step++;
      G.comboTrial.stepTimer = 3.5;
      KAEL.AUDIO.ui();
      if (G.comboTrial.step >= tr.steps.length) {
        G.comboTrial.clears = (G.comboTrial.clears || 0) + 1;
        G.comboTrial.clearBanner = 1.45;
        G.comboTrial.stepTimer = 0;
        KAEL.AUDIO.parry();
        if (G.player) {
          spawnShockwave(G.player.x, G.player.y, 16, 145, '#ffe582', true);
          addFloat(G.player.x, G.player.y, 164, 'COMBO CLEAR!', '#ffe582', true, 'callout');
        }
      }
    }
  }

  function addCombo(n) {
    G.combo += (n || 1);
    if (G.combo > G.maxCombo) G.maxCombo = G.combo;
    G.comboTimer = 3.4;
  }

  function getComboRank(c) {
    if (c >= 40) return { r: 'SSS', col: '#ffdf6b' };
    if (c >= 28) return { r: 'SS',  col: '#ff9a5c' };
    if (c >= 20) return { r: 'S',   col: '#ff6e6e' };
    if (c >= 12) return { r: 'A',   col: '#6ce8ce' };
    if (c >= 7)  return { r: 'B',   col: '#7cc4ff' };
    if (c >= 3)  return { r: 'C',   col: '#d9c6a8' };
    return { r: 'D', col: '#9e8f7d' };
  }

  function spawnDirectionalSparks(x, y, z, dirX, color, count, speed) {
    const spd = speed || 340;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.4;
      const ang = (dirX >= 0 ? 0 : Math.PI) + spread;
      const sp = spd * (0.4 + Math.random() * 0.9);
      G.particles.push({
        x, y, z,
        vx: Math.cos(ang) * sp,
        vy: (Math.random() - 0.5) * 90,
        vz: 140 + Math.random() * 340,
        size: 2.5 + Math.random() * 4.2,
        color,
        life: 0.22 + Math.random() * 0.26,
        maxLife: 0.48
      });
    }
    if (G.particles.length > 160) G.particles.splice(0, G.particles.length - 160);
  }

  function spawnSmokePuff(x, y, z, count, color, size, speed, rise, dirX) {
    const cnt = count || 4, sz0 = size || 18, spd = speed || 85, rs = rise || 60, dx = dirX || 0;
    for (let i = 0; i < cnt; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * (dx === 0 ? 2 : 0.9);
      const base = dx === 0 ? ang : (dx > 0 ? ang * 0.6 : Math.PI + ang * 0.6);
      const sp = spd * (0.45 + Math.random() * 0.75);
      const sz = sz0 * (0.65 + Math.random() * 0.75);
      const life = 0.28 + Math.random() * 0.28;
      G.puffs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 10,
        z: z + Math.random() * 10,
        vx: Math.cos(base) * sp,
        vy: (Math.random() - 0.5) * 18,
        vz: rs * (0.5 + Math.random() * 0.8),
        sz, grow: sz * (0.9 + Math.random() * 0.7),
        color: color || '#b9c6d4',
        life, maxLife: life
      });
    }
    if (G.puffs.length > 64) G.puffs.splice(0, G.puffs.length - 64);
  }

  function spawnVfxAnim(sheet, x, y, z, opts) {
    const o = opts || {};
    const dur = o.dur || 0.36;
    G.vfxAnims.push({
      sheet,
      frames: o.frames || [0, 1, 2, 3],
      x, y, z: z || 0,
      size: o.size || 220,
      scaleX: o.scaleX || 1,
      scaleY: o.scaleY || 1,
      facing: o.facing || 1,
      flipY: o.flipY || 1,
      rot: o.rot || 0,
      anchorY: o.anchorY !== undefined ? o.anchorY : 0.5,
      alpha: o.alpha !== undefined ? o.alpha : 1.0,
      delay: o.delay || 0,
      life: dur,
      maxLife: dur
    });
  }

  function spawnImpactBurst(x, y, z, color, size) {
    // No longer reuses vfx.guard shield sprite on normal hits! Crisp steel sparks only.
    const isHeavy = (size || 36) >= 44;
    spawnDirectionalSparks(x, y, z, Math.random() < 0.5 ? 1 : -1, color || (isHeavy ? '#ffe588' : '#e8eef5'), isHeavy ? 6 : 3, isHeavy ? 250 : 175);
  }

  function spawnShockwave(x, y, z, maxR, color, flat) {
    G.shockwaves.push({ kind: flat !== false ? 'ringFlat' : 'ring', x, y, z, r: 12, maxR, color, life: 0.28, maxLife: 0.28 });
  }

  function spawnStoneDebris(x, y, count, opts) {
    const o = opts || {};
    const lifeMin = o.lifeMin !== undefined ? o.lifeMin : 0.22;
    const lifeMax = o.lifeMax !== undefined ? o.lifeMax : 0.36;
    const spreadX = o.spreadX !== undefined ? o.spreadX : 64;
    const speedMult = o.speedMult || 1.0;
    const vzMult = o.vzMult || 1.0;
    const sizeMult = o.sizeMult || 1.0;
    const accentCol = o.accentCol || null;

    for (let i = 0; i < (count || 10); i++) {
      const dir = (Math.random() < 0.5 ? -1 : 1) * (0.42 + Math.random() * 0.92);
      const sz = (5 + Math.random() * 8.5) * sizeMult;
      const sides = 4 + (Math.random() < 0.55 ? 1 : 0);
      const pts = [];
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const rad = sz * (0.48 + Math.random() * 0.34);
        pts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad * (0.72 + Math.random() * 0.32) });
      }
      const life = lifeMin + Math.random() * Math.max(0.01, lifeMax - lifeMin);
      const isDark = o.scorch ? Math.random() < 0.55 : Math.random() < 0.25;
      const hasRim = !!accentCol && Math.random() < 0.34;
      G.debris.push({
        x: x + (Math.random() - 0.5) * spreadX,
        y: y + (Math.random() - 0.5) * 24,
        z: 6 + Math.random() * 18,
        vx: dir * (115 + Math.random() * 235) * speedMult,
        vz: (240 + Math.random() * 340) * vzMult,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 18,
        sz, pts,
        fill: isDark ? '#32353b' : '#5e6268',
        hi: hasRim ? accentCol : (isDark ? '#636b74' : '#96a2ad'),
        edge: '#0e1014',
        life, maxLife: life
      });
    }
    if (G.debris.length > 72) G.debris.splice(0, G.debris.length - 72);
  }

  // Short-lived A+C ink shock ring (0.20~0.34s; zero persistent floor cracks!)
  function spawnGroundCrack(x, y, scale, glowCol, scorch, opts) {
    const pal = KAEL.DATA_VFX.getActivePalette();
    const o = opts || {};
    const s = Math.max(0.75, Math.min(2.4, scale || 1.0));
    const dur = Math.min(0.34, Math.max(0.20, 0.21 + (s - 1.0) * 0.11));
    const maxR = (scorch ? 88 : 74) * s;
    const arcCount = s >= 1.55 ? 6 : 5;
    const arcs = [];
    for (let i = 0; i < arcCount; i++) {
      const baseAng = (i / arcCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const span = (Math.PI * 2 / arcCount) * (0.46 + Math.random() * 0.24);
      arcs.push({ start: baseAng, end: baseAng + span, rMult: 0.90 + Math.random() * 0.20, wMult: 0.78 + Math.random() * 0.48 });
    }
    const spikeCount = s >= 1.6 ? 8 : (s >= 1.3 ? 6 : 5);
    const spikes = [];
    for (let i = 0; i < spikeCount; i++) {
      const ang = (i / spikeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      spikes.push({ ang, lenMult: 0.75 + Math.random() * 0.42, w: (4.2 + Math.random() * 3.0) * Math.min(1.45, s) });
    }
    const cap = o.maxRings || 10;
    if (G.cracks.length >= cap) G.cracks.splice(0, G.cracks.length - cap + 1);
    G.cracks.push({
      kind: 'inkShockRing', x, y, scale: s, maxR, arcs, spikes,
      explicitCol: glowCol || null, hasSecondary: s >= 1.50 || !!scorch,
      scorch: !!scorch, life: dur, maxLife: dur
    });
    if (s >= 1.25) G.shake = Math.max(G.shake, Math.round(4 + s * 3.2));
    const chipCount = o.debrisCount !== undefined ? o.debrisCount : Math.min(18, Math.max(6, Math.round(7 + s * 5)));
    if (chipCount > 0) {
      spawnStoneDebris(x, y, chipCount, {
        lifeMin: 0.20, lifeMax: 0.34, spreadX: 44 * s,
        speedMult: 0.92 + (s - 1.0) * 0.24, vzMult: 0.85 + (s - 1.0) * 0.16,
        sizeMult: Math.min(1.38, 0.88 + s * 0.20),
        accentCol: glowCol || (scorch ? pal.heavy : pal.accent),
        scorch: !!scorch
      });
    }
  }

  function spawnCastRing(x, y, color, radius) {
    G.castRings.push({ x, y, color, radius: radius || 64, life: 0.34, maxLife: 0.34 });
  }

  function spawnDimRift(x, y, angle, len, col) {
    G.rifts.push({ x, y, angle, len, col: col || '#ff4d36', life: 1.55, maxLife: 1.55, detonated: false });
  }

  function spawnGlassShards(x, y, z, count, col) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 240;
      G.shards.push({
        x: x + (Math.random() - 0.5) * 80, y: y + (Math.random() - 0.5) * 26, z: z + Math.random() * 90,
        vx: Math.cos(a) * sp * 0.45, vy: Math.sin(a) * 16, vz: 60 + Math.random() * 190,
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 12,
        sz: 6 + Math.random() * 10, col: col || '#ffd8c2', life: 0.7 + Math.random() * 0.6, maxLife: 1.3
      });
    }
  }

  function addFloat(x, y, z, text, color, big, kind) {
    const k = kind || 'dmg';
    G.floats.push({
      x, y, z: z + 58, text: String(text),
      color: color || '#fff2c2', big: !!big, kind: k,
      life: k === 'callout' ? 1.0 : 0.85,
      vy: k === 'callout' ? 46 : 62
    });
  }

  function triggerSkillCallout(name, en, color) {
    G.skillCallout = { name, en: en || '', color: color || '#e6c278', life: 1.05, maxLife: 1.05 };
  }

  function queueBanter(data, duration) {
    if (!data) return;
    const dur = duration || 4.4;
    const item = {
      speaker: data.speaker || '카엘 델',
      portrait: data.portrait || 'kael',
      text: data.text || '',
      accent: data.accent || '#e6b25c',
      life: dur, maxLife: dur
    };
    if (!G.banter) G.banter = item;
    else G.banterQueue.push(item);
  }

  function addCrescentSlash(x, y, z, facing, radius, angleStart, angleEnd, color, thick, dur, opts) {
    G.slashes.push({
      x, y, z, facing, radius, angleStart, angleEnd,
      color, thick: thick || 26, life: dur || 0.18, maxLife: dur || 0.18,
      opts: opts || null,
      basePx: G.player ? G.player.x : x,
      basePy: G.player ? G.player.y : y
    });
    spawnCombatLight(x + facing * (opts && opts.exactPos ? 8 : 30), y, z, (thick || 26) >= 28 ? 'slashHeavy' : 'slashLight');
  }

  // Disabled vector tipTrail (replaced by unified hand-drawn brush flipbook slashes vfx_slash_*)
  function addTipTrail() {}

  // --- 1:1 Graphic-Synced 3D Hurtbox & Hitbox Geometry (Frozen v0.6.0 Metrics) ---
  function getFighterSpriteKey(f, isPlayer) {
    if (isPlayer) return 'kael';
    if (f.type === 'silas') return 'silas';
    if (KAEL.DATA_ANIM.PIXEL_SPRITES_DEF[f.type]) return f.type;
    return 'scout';
  }

  function getFighterBaseScale(f, isPlayer) {
    return isPlayer ? 1.14 : (f.isBoss ? 1.22 : 1.10);
  }

  function getPropBounds(pr) {
    const halfW = pr.kind === 'herb_cart' ? 52 : (pr.kind === 'crate' ? 28 : 24);
    const h = pr.kind === 'herb_cart' ? 76 : (pr.kind === 'oil' ? 58 : (pr.kind === 'barrel' ? 54 : 52));
    const depthY = 22;
    return {
      minX: pr.x - halfW, maxX: pr.x + halfW,
      y: pr.y, minY: pr.y - depthY, maxY: pr.y + depthY,
      minZ: 0, maxZ: h, w: halfW * 2, h, halfW, depthY
    };
  }

  function getFighterHurtbox(f, isPlayer) {
    const sKey = getFighterSpriteKey(f, isPlayer);
    const sData = KAEL.DATA_ANIM.PIXEL_SPRITES_DEF[sKey] || KAEL.DATA_ANIM.PIXEL_SPRITES_DEF.scout;
    const fIdx = Math.min(sData.frames.length - 1, Math.max(0, f.lastFrameIdx || 0));
    const fr = sData.frames[fIdx] || sData.frames[0];
    const sc = getFighterBaseScale(f, isPlayer);
    const hL = Math.max(30, (fr.hurtL || 28) * sc);
    const hR = Math.max(30, (fr.hurtR || 28) * sc);
    const hH = Math.max(110, (fr.hurtH || fr.h || 155) * sc);
    const depthY = f.isBoss ? 48 : 38;
    const z0 = Math.max(0, f.z || 0);
    const facingSame = f.facing === sData.nativeFacing;
    const leftExt = facingSame ? hL : hR;
    const rightExt = facingSame ? hR : hL;
    return {
      minX: f.x - leftExt, maxX: f.x + rightExt,
      y: f.y, minY: f.y - depthY, maxY: f.y + depthY,
      minZ: z0, maxZ: z0 + hH, w: leftExt + rightExt, h: hH, depthY
    };
  }

  function boxesOverlap3D(a, b) {
    const xHit = a.minX <= b.maxX && a.maxX >= b.minX;
    const yHit = a.minY <= b.maxY && a.maxY >= b.minY;
    const bGrounded = (b.minZ || 0) <= 14;
    const aGroundSlash = (a.minZ || 0) <= 65;
    const zHit = (bGrounded && aGroundSlash) || ((a.minZ - 32) <= b.maxZ && (a.maxZ + 32) >= b.minZ);
    return xHit && yHit && zHit;
  }

  function buildDirectionalHitbox(ox, oy, oz, facing, fMin, fMax, depthY, minZ, maxZ) {
    const xA = ox + facing * fMin;
    const xB = ox + facing * fMax;
    return {
      minX: Math.min(xA, xB), maxX: Math.max(xA, xB),
      y: oy, minY: oy - depthY, maxY: oy + depthY,
      minZ: oz + minZ, maxZ: oz + maxZ, depthY
    };
  }

  function triggerBarrelExplosion(bx, by) {
    KAEL.AUDIO.explode();
    KAEL.AUDIO.Haptics.play('explode');
    G.hitstop = 7; G.shake = 18; G.camZoom = 1.09;
    G.impactFlash = 0.10; G.impactColor = 0xff9b4b; G.impactAlpha = 0.36;
    G.impactInvert = 0.06;
    spawnCombatLight(bx, by, 40, 'explosion');
    spawnShockDistort(bx, by, 35, 'explosion');
    spawnGroundCrack(bx, by, 1.6, '#ff7b29', true, { debrisCount: 16 });
    spawnShockwave(bx, by, 14, 195, '#ff9a42', true);
    spawnVfxAnim('explode', bx, by, 0, { frames: [0, 1, 1, 2, 2, 3], size: 335, dur: 0.58, anchorY: 0.80, facing: 1 });
    spawnVfxAnim('explode', bx + 26, by + 4, 0, { frames: [1, 2, 3], size: 225, dur: 0.44, delay: 0.08, anchorY: 0.80, facing: -1 });
    spawnSmokePuff(bx, by, 22, 12, '#3a3430', 30, 145, 115, 0);
    spawnSmokePuff(bx, by, 18, 7, '#ff9c42', 22, 120, 95, 0);
    spawnImpactBurst(bx, by, 44, '#ffae42', 78);
    spawnDirectionalSparks(bx, by, 34, 1, '#ffcf66', 20, 440);
    spawnDirectionalSparks(bx, by, 34, -1, '#ff6a33', 20, 440);
    addFloat(bx, by, 72, '화약 폭발', '#f0a650', true, 'callout');

    for (const e of G.enemies) {
      if (e.state === 'dead') continue;
      if (Math.hypot(e.x - bx, (e.y - by) * 1.45) < 195) {
        const dmg = Math.round(58 * G.atkBonus);
        e.hp -= dmg; e.flash = 0.22; e.hitShake = 0.20;
        e.vz = 620; e.vx = (e.x >= bx ? 1 : -1) * 260; e.state = 'air';
        if (e.hasShield) e.shieldBroken = 4.5;
        addCombo(1);
        addFloat(e.x, e.y, e.z + 45, '폭발 ' + dmg, '#ff944d', true);
        checkEnemyDeath(e, e.x >= bx ? 1 : -1);
      }
    }
  }

  function checkEnemyDeath(e, dir) {
    if (e.hp > 0 || e.state === 'dead') return;
    if (G.training) {
      e.hp = e.maxHp;
      if (e.isBoss) {
        e.phase = 1;
        e.phase2Done = false;
        if (e.type === 'rohan') e.hasShield = true;
      }
      addFloat(e.x, e.y, 90, '체력 복구', '#7ed4c4', false, 'status');
      return;
    }
    e.hp = 0; e.state = 'dead'; e.stateTimer = 0.95; e.vz = 360; e.vx = dir * 270;
    G.kills++;
    if (G.kills % 4 === 0) {
      KAEL.DATA_SKILLS.BUILD.sp += 1;
      KAEL.DATA_SKILLS.BUILD.save();
      addFloat(e.x, e.y, 130, 'SP +1', '#7adcc8', true, 'status');
    }
    G.pickups.push({ x: e.x, y: e.y, z: 20, vz: 310, kind: 'silver', amount: e.silver, life: 24 });
  }

  function hitEnemiesInBox(opts) {
    const p = G.player;
    const fMin = opts.frontMax !== undefined ? (opts.frontMin || 6) : Math.max(-8, (opts.offsetX || 0) - 10);
    const fMax = opts.frontMax !== undefined ? opts.frontMax : ((opts.offsetX || 0) + (opts.rangeX || 120));
    const atkBox = buildDirectionalHitbox(p.x, p.y, p.z, p.facing, fMin, fMax, opts.rangeZ || 54, opts.minZ || 0, opts.maxZ || 210);
    G.debugBoxes.push(Object.assign({}, atkBox, { color: '#ff425b', label: opts.tag || 'ATK', life: 0.18, maxLife: 0.18 }));

    const buffMult = (p.counterBuff > 0 ? 1.6 : 1.0) * (p.skillDmgMult || 1.0) * G.atkBonus;
    let landed = 0;

    // 1) Props
    for (const pr of G.props) {
      if (pr.broken || pr.friendly) continue;
      const pBox = getPropBounds(pr);
      const propHitBox = Object.assign({}, atkBox, { minZ: Math.min(atkBox.minZ, 12) });
      if (boxesOverlap3D(propHitBox, pBox)) {
        pr.flash = 0.14;
        if (pr.kind === 'oil' && !pr.sliding) {
          pr.sliding = true;
          pr.vx = p.facing * 640;
          KAEL.AUDIO.shoulderBash();
          KAEL.AUDIO.Haptics.play('shoulder');
          spawnCombatLight(pr.x, pr.y, 34, 'shoulder');
          spawnDirectionalSparks(pr.x, pr.y, 34, p.facing, '#ffba52', 12, 260);
          addFloat(pr.x, pr.y, 64, '화약통 강타', '#f0b258', true, 'status');
        } else if (!pr.sliding) {
          pr.hp -= opts.dmg;
          KAEL.AUDIO.hit(false, false);
          KAEL.AUDIO.Haptics.play('light');
          spawnDirectionalSparks(pr.x, pr.y, 30, p.facing, '#c89b62', 8, 220);
          if (pr.hp <= 0) {
            pr.broken = true;
            spawnStoneDebris(pr.x, pr.y, 8, { lifeMin: 0.24, lifeMax: 0.40 });
            G.pickups.push({ x: pr.x, y: pr.y, z: 24, vz: 280, kind: pr.loot, amount: 12, life: 22 });
          }
        }
      }
    }

    // 2) Enemies
    let detonateHealed = false;
    let swingAwakeTotal = 0;
    const swingAwakeCap = opts.heavy ? 3.6 : 2.2;
    const liveBossCount = G.enemies.filter((en) => en.isBoss && en.state !== 'dead').length;
    for (const e of G.enemies) {
      if (e.state === 'dead') continue;
      if (!opts.multiHit && p.hitIds.has(e.id)) continue;
      const eBox = getFighterHurtbox(e, false);
      if (boxesOverlap3D(atkBox, eBox)) {
        if (e.isBoss && (e.invuln || 0) > 0) {
          if (!opts.multiHit) p.hitIds.add(e.id);
          if ((e.invFloatCd || 0) <= 0) {
            e.invFloatCd = 0.36;
            KAEL.AUDIO.guard();
            spawnDirectionalSparks(e.x, e.y, 92, -p.facing, '#eef8ff', 7, 260);
            addFloat(e.x, e.y, e.z + 158, '기상 무적!', '#eaf6ff', true, 'callout');
          }
          continue;
        }
        if (!opts.multiHit) p.hitIds.add(e.id);
        const isFront = (p.x < e.x && e.facing === -1) || (p.x > e.x && e.facing === 1);
        const shieldActive = !opts.ignoreShield && e.hasShield && e.shieldBroken <= 0 && isFront && e.z <= 4 && (e.state === 'idle' || e.state === 'move');

        if (shieldActive && !opts.guardBreaker) {
          const chip = Math.max(2, Math.round(opts.dmg * 0.25));
          e.hp -= chip; e.vx = p.facing * 50; e.hitShake = 0.10;
          G.hitstop = Math.max(G.hitstop, 3);
          KAEL.AUDIO.guard(); KAEL.AUDIO.Haptics.play('guard');
          spawnImpactBurst(e.x - e.facing * 24, e.y, 96, '#9cd2ff', 32);
          addFloat(e.x, e.y, 128, '방패 방어 -' + chip, '#9ec4e6', false, 'status');
          checkEnemyDeath(e, p.facing);
          continue;
        }

        // Scale Balance System: Fissure (1H Stack 0..3) <-> Shatter (2H Detonate)
        let detStacks = 0;
        let detMult = 1.0;
        if (opts.detonateFissure && (e.fissure || 0) > 0) {
          detStacks = e.fissure;
          e.fissure = 0;
          e.fissureTimer = 0;
          detMult = (1 + detStacks * 0.20) * (opts.detonateMult || 1.0);
          let healed = 0;
          if (!detonateHealed && p.hp < p.maxHp) {
            healed = detStacks >= 3 ? 6 : (detStacks === 2 ? 4 : 2);
            p.hp = Math.min(p.maxHp, p.hp + healed);
            detonateHealed = true;
            KAEL.AUDIO.heal();
          }
          if (detStacks >= 3) {
            if (e.hasShield || e.superArmor || e.isBoss) {
              e.shieldBroken = Math.max(e.shieldBroken || 0, 5.5);
              e.wakeupArmor = 0;
            }
            addAwake(3.0);
            e.wallBounceArmed = true; e.wallBounceDir = p.facing;
            G.hitstop = Math.max(G.hitstop, 7);
          }
          addFloat(
            e.x, e.y, e.z + 150,
            '균열 파쇄 ×' + detStacks + (healed > 0 ? ' · +' + healed + ' HP' : ''),
            '#ffe075', detStacks >= 2, detStacks >= 3 ? 'callout' : 'status'
          );
          if (opts.onDetonate) opts.onDetonate(e, detStacks);
        }

        const armorBreakHit = opts.armorBreak && (e.hasShield || e.superArmor || (e.isBoss && ((e.wakeupArmor || 0) > 0 || e.state === 'windup' || e.state === 'atk'))) && e.shieldBroken <= 0;
        if ((shieldActive && opts.guardBreaker) || armorBreakHit) {
          e.shieldBroken = 5.5; e.wakeupArmor = 0; G.guardBreaks++;
          G.hitstop = Math.max(G.hitstop, 6);
          G.impactFlash = 0.05; G.impactColor = 0xffe06e; G.impactAlpha = 0.20;
          G.camZoom = Math.max(G.camZoom, 1.045);
          KAEL.AUDIO.guardBreak(); KAEL.AUDIO.Haptics.play('guardBreak');
          spawnCombatLight(e.x, e.y, 96, 'parry');
          spawnShockDistort(e.x, e.y, 96, 'heavy');
          spawnVfxAnim('guard', e.x, e.y, 96, { frames: [1, 1, 2, 3], size: 220, dur: 0.32, facing: p.facing });
          spawnDirectionalSparks(e.x, e.y, 96, p.facing, '#ffe375', 12, 340);
          const breakLbl = shieldActive ? 'GUARD BREAK' : 'ARMOR BREAK';
          if (!detonateHealed && p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + 5);
            detonateHealed = true;
            KAEL.AUDIO.heal();
            addFloat(e.x, e.y, 145, breakLbl + ' · +5 HP', '#f5d478', true, 'callout');
          } else {
            addFloat(e.x, e.y, 145, breakLbl, '#f5d478', true, 'callout');
          }
        }

        if ((opts.addFissure || 0) > 0) {
          const prevF = e.fissure || 0;
          e.fissure = Math.min(3, prevF + opts.addFissure);
          e.fissureTimer = 6.5;
          if (prevF < 3 && e.fissure === 3) {
            addFloat(e.x, e.y, e.z + 144, '균열 3중첩', '#8ef5e4', false, 'status');
          }
        }

        const bMult = (e.isBoss || e.hasShield) ? (opts.bossMult || 1.0) : 1.0;
        const finalDmg = Math.round(opts.dmg * buffMult * bMult * detMult * (e.shieldBroken > 0 ? 1.25 : 1.0));
        e.hp -= finalDmg; e.flash = 0.14; e.hitShake = 0.14;

        // Boss Hyper-Armor / Poise Check (Does NOT trigger in Training Dummy Stop mode)
        const bossCombatActive = e.isBoss && !(G.training && G.trainDummyStop);
        const bossHyperArmor = bossCombatActive && e.z <= 4 && e.shieldBroken <= 0 && !armorBreakHit && detStacks < 3 && p.state !== 'awakening' && (
          e.state === 'windup' || e.state === 'atk' || (e.wakeupArmor || 0) > 0 || (e.superArmor && !opts.heavy)
        );

        if (bossHyperArmor) {
          // Boss resists flinch/launch while attacking or in wakeup super-armor — unmistakable metallic clang + badge!
          e.vx += p.facing * Math.min(32, (opts.kbX || 30) * 0.16);
          e.hitShake = 0.08;
          if ((e.saFloatCd || 0) <= 0) {
            e.saFloatCd = 0.42;
            KAEL.AUDIO.guard();
            spawnDirectionalSparks(e.x, e.y, 96, -p.facing, '#ffbe4f', 9, 300);
            addFloat(e.x, e.y, e.z + 158, '슈퍼아머! (경직 면역)', '#ffbc54', true, 'status');
          }
        } else {
          if (opts.pullToX !== undefined && opts.pullToX !== null) {
            const cx = Math.max(G.lockMinX + 46, Math.min(G.lockMaxX - 46, opts.pullToX));
            const str = e.isBoss ? (opts.pullStrength || 0.55) * 0.55 : (opts.pullStrength || 0.55);
            e.x += (cx - e.x) * str;
            e.vx = Math.max(-180, Math.min(180, (cx - e.x) * 2.2));
          } else {
            e.vx = p.facing * (e.isBoss ? (opts.kbX || 120) * 0.45 : (opts.kbX || 120));
          }
          if (opts.pullToY !== undefined && opts.pullToY !== null) {
            const cy = Math.max(Z_MIN + 8, Math.min(Z_MAX - 8, opts.pullToY));
            e.y += (cy - e.y) * (opts.pullStrength || 0.55);
          }

          if (opts.wallBounce) { e.wallBounceArmed = true; e.wallBounceDir = p.facing; }
          if (opts.heavy) spawnSmokePuff(e.x, e.y, 12, 2, '#c8c0b4', 12, 65, 36, p.facing);

          // Boss-Only Juggle Gravity Scaling & Diminishing Launch (Prevents Infinite Air Juggle)
          if (e.isBoss) {
            e.comboHits = (e.comboHits || 0) + 1;
            e.comboDmg = (e.comboDmg || 0) + finalDmg;
            e.comboCalmTimer = 1.35;
          }
          if ((opts.launchZ || 0) > 0) {
            if (e.isBoss) {
              const jDim = Math.max(0.12, 1.0 - (e.juggleHits || 0) * 0.19);
              e.juggleHits = (e.juggleHits || 0) + 1;
              e.vz = opts.launchZ * 0.52 * jDim;
              if (e.vz > 105) { e.z = Math.max(e.z, 2); e.state = 'air'; }
              else { e.state = 'hurt'; e.stateTimer = 0.28; }
            } else {
              e.vz = opts.launchZ;
              if (e.vz > 90) { e.z = Math.max(e.z, 2); e.state = 'air'; }
            }
          } else if (e.z > 4) {
            if (e.isBoss) {
              e.juggleHits = (e.juggleHits || 0) + 1;
              const airLift = Math.max(0, 210 * (1.0 - e.juggleHits * 0.18));
              if (airLift > 30) e.vz = Math.max(e.vz, airLift);
            } else {
              e.vz = Math.max(e.vz, 220);
            }
          } else {
            e.state = 'hurt';
            e.stateTimer = e.isBoss ? (opts.heavy ? 0.44 : 0.30) : (opts.heavy ? 0.62 : 0.42);
            e.atkCooldown = Math.max(e.atkCooldown || 0, e.isBoss ? 0.28 : 0.50);
          }

          // Boss Forced Wakeup / Combo Breaker Check (Threshold adjusted slightly for 2+ Boss Fights)
          if (bossCombatActive && e.hp > 0) {
            const isAgile = (e.type === 'silas' || e.type === 'darius');
            const hitCap = (isAgile ? 7 : 9) + (liveBossCount >= 2 ? 2 : 0);
            const dmgCap = e.maxHp * (liveBossCount >= 2 ? 0.20 : 0.16);
            e.wakeupHitCap = hitCap;
            e.wakeupDmgCap = dmgCap;
            if ((e.comboHits >= hitCap || e.comboDmg >= dmgCap) && p.state !== 'awakening') {
              if (e.z <= 80) {
                triggerBossForcedWakeup(e);
              } else {
                e.forcedWakePending = true;
              }
            }
          }
        }

        if (opts.delayedOpts) {
          const dOpt = opts.delayedOpts;
          G.delayedSlashes.push({
            enemyId: e.id, timer: dOpt.timer || 0.24,
            dmg: Math.round((dOpt.dmg || 24) * G.atkBonus),
            mode: dOpt.mode || 'frontPop', color: dOpt.color || '#4ef2ce',
            label: dOpt.label || '발도 파열'
          });
        }

        landed++;
        addCombo(1);
        const baseAw = (opts.heavy ? 1.8 : 1.0) + (opts.bonusAwake ? opts.bonusAwake * 0.35 : 0);
        const targetMult = landed === 1 ? 1.0 : 0.4;
        const remainCap = Math.max(0, swingAwakeCap - swingAwakeTotal);
        const addAw = Math.min(remainCap, baseAw * targetMult);
        if (addAw > 0) {
          swingAwakeTotal += addAw;
          addAwake(addAw);
        }
        const impZ = Math.min(eBox.maxZ - 20, Math.max(eBox.minZ + 30, (atkBox.minZ + atkBox.maxZ) * 0.5));
        spawnDirectionalSparks(e.x, e.y, impZ, p.facing, p.counterBuff > 0 ? '#ffe566' : getSlashColor(opts.heavy), opts.heavy ? 7 : 4, opts.heavy ? 290 : 210);
        spawnImpactBurst(e.x, e.y, impZ, opts.heavy ? '#ffe885' : '#ffffff', opts.heavy ? 30 : 20);
        spawnCombatLight(e.x, e.y, impZ, opts.heavy ? 'slashHeavy' : 'slashLight');
        if (opts.heavy && landed === 1) spawnShockDistort(e.x, e.y, impZ, 'heavy');
        addFloat(e.x + (Math.random() * 18 - 9), e.y, e.z + 118, finalDmg, p.counterBuff > 0 ? '#f5d878' : (opts.heavy ? '#f0bc72' : '#f5f0e6'), opts.heavy || p.counterBuff > 0, p.counterBuff > 0 ? 'crit' : 'dmg');
        if (opts.onHit) opts.onHit(e, finalDmg);
        checkEnemyDeath(e, p.facing);
      }
    }

    if (landed > 0) {
      G.hitstop = Math.max(G.hitstop, opts.hitstop || 3);
      G.shake = Math.max(G.shake, Math.round((opts.shake || 5) * 0.65));
      if (opts.zoom) G.camZoom = Math.max(G.camZoom, 1 + (opts.zoom - 1) * 0.55);
      if (opts.heavy) { G.impactFlash = Math.max(G.impactFlash, 0.03); G.impactColor = 0xfff5d7; G.impactAlpha = 0.10; }
      KAEL.AUDIO.hit(!!opts.heavy, p.counterBuff > 0);
      KAEL.AUDIO.Haptics.play(opts.heavy ? 'heavy' : 'light');
      // Report connected hit to Training Combo Trial tracker
      if (G.training && G.comboTrial && G.comboTrial.active) {
        if (p.state === 'atk') recordComboEvent('atk' + p.comboStep);
        else if (p.state === 'heavy') recordComboEvent('heavy');
        else if (p.activeSkill) recordComboEvent('skill', p.activeSkill);
      }
    }
    return landed;
  }

  function damagePlayer(dmg, fromX, isProjectile) {
    const p = G.player;
    const Input = KAEL.INPUT.Input;
    if (p.invuln > 0 || p.state === 'awakening' || p.state === 'dodge' || p.state === 'quickstand' || p.state === 'down') return false;

    const facingAttacker = (fromX >= p.x && p.facing === 1) || (fromX <= p.x && p.facing === -1);
    // Iron Riposte (철벽 역타) active counter stance intercepts incoming strike!
    if (p.state === 'skill_counter' && !p.counterTriggered && p.counterWindow > 0 && KAEL.ACTIONS && KAEL.ACTIONS.triggerIronRiposte) {
      KAEL.ACTIONS.triggerIronRiposte(fromX, true);
      return 'riposte';
    }

    // Generous Just Parry (0.36s arcade window — works on quick tap OR fresh hold, 360-degree auto-face!)
    const inGuardStance = p.state === 'guard' || Input.holdGuard || (p.guardMinTimer || 0) > 0;
    if (inGuardStance && (G.time - p.guardPressTime <= 0.36)) {
      p.facing = fromX >= p.x ? 1 : -1;
      p.state = 'parryWin'; p.stateTimer = 0.24; p.stateTotal = 0.24;
      p.guardMinTimer = 0;
      p.invuln = 0.58;
      p.guardHp = Math.min(p.maxGuardHp, p.guardHp + 50);
      p.hp = Math.min(p.maxHp, p.hp + 12);
      addAwake(11);
      p.counterBuff = 4.5;
      G.parries++;
      recordComboEvent('parry');
      G.hitstop = 8; G.slowMoTimer = 0.38; G.shake = 12; G.camZoom = 1.09;
      G.impactFlash = 0.07; G.impactColor = 0xffee96; G.impactAlpha = 0.36;
      G.impactInvert = 0.065;
      KAEL.AUDIO.parry(); KAEL.AUDIO.Haptics.play('parry');
      spawnCombatLight(p.x + p.facing * 32, p.y, 94, 'parry');
      spawnShockDistort(p.x + p.facing * 32, p.y, 94, 'parry');
      spawnVfxAnim('guard', p.x + p.facing * 32, p.y, 94, { frames: [1, 1, 2, 2, 3], size: 265, dur: 0.38, facing: p.facing });
      spawnDirectionalSparks(p.x + p.facing * 26, p.y, 64, p.facing, '#ffe57a', 26, 440);
      addFloat(p.x, p.y, 88, 'JUST PARRY · +12 HP', '#f7dd80', true, 'callout');

      if (!isProjectile) {
        for (const e of G.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 195 && Math.abs(e.y - p.y) < 74) {
            e.state = 'hurt'; e.stateTimer = e.isBoss ? 1.25 : 1.15;
            e.vx = -e.facing * (e.isBoss ? 175 : 220); e.flash = 0.28; e.hitShake = 0.22;
            e.wakeupArmor = 0;
            if (e.hasShield || e.superArmor || e.isBoss) e.shieldBroken = Math.max(e.shieldBroken || 0, 5.5);
          }
        }
      }
      return 'parry';
    }

    // Solid 360-degree Normal Guard (Auto-turns on flank, low guard drain, tiny 5% chip, +5 Awakening!)
    if (inGuardStance && p.guardHp > 0) {
      if (!facingAttacker) p.facing = fromX >= p.x ? 1 : -1;
      const drainMult = facingAttacker ? 0.72 : 1.05;
      p.guardHp = Math.max(0, p.guardHp - dmg * drainMult);
      const chip = Math.max(1, Math.round(dmg * 0.05));
      p.hp = Math.max(1, p.hp - chip);
      addAwake(2.0);
      p.vx = (fromX >= p.x ? -1 : 1) * 95;
      G.hitstop = 3; G.shake = 4;
      KAEL.AUDIO.guard(); KAEL.AUDIO.Haptics.play('guard');
      spawnImpactBurst(p.x + p.facing * 24, p.y, 60, '#a8d8ff', 28);
      addFloat(p.x, p.y, 58, 'GUARD -' + chip, '#accce8', false, 'status');
      return 'guard';
    }

    const hasSA = p.superArmorTimer > 0;
    const effDmg = hasSA ? Math.max(1, Math.round(dmg * 0.50)) : dmg;
    if (!G.training) p.hp = Math.max(0, p.hp - effDmg);
    if (hasSA) {
      G.dmgTaken += effDmg; p.hitShake = 0.08; KAEL.AUDIO.guard();
      if (p.state === 'skill_guillotine' && !p.guillotineReleased) {
        p.chargeCountered = true;
        G.hitstop = Math.max(G.hitstop, 4);
        spawnImpactBurst(p.x + p.facing * 24, p.y, 82, '#ffe075', 38);
        addFloat(p.x, p.y, 138, '격앙 장전! -' + effDmg, '#ffe075', true, 'callout');
      } else {
        addFloat(p.x, p.y, 110, '강인도 유지 -' + effDmg, '#f0a678', false, 'status');
      }
      return 'armor';
    }
    G.dmgTaken += dmg; G.combo = 0;
    addAwake(4.0);
    p.hurtHeavy = dmg >= 12;
    p.hitShake = 0.16; p.flash = 0.14;
    G.hitstop = 5; G.shake = 10;
    KAEL.AUDIO.hurt(); KAEL.AUDIO.Haptics.play('hurt');
    spawnDirectionalSparks(p.x, p.y, p.z + 46, fromX >= p.x ? -1 : 1, '#ff5959', 14, 280);
    addFloat(p.x, p.y, p.z + 58, '-' + dmg, '#ff6b6b', true);

    if (p.hp <= 0 && !G.training) {
      p.state = 'down'; p.stateTimer = 1.6; p.vz = 330; p.vx = (fromX >= p.x ? -1 : 1) * 230;
      setTimeout(function () { if (G.mode === 'play' && G.player.hp <= 0 && KAEL.UI) KAEL.UI.showSettlement(false); }, 1100);
      return 'hit';
    }
    if (dmg >= 16 || p.z > 10) {
      p.state = 'down'; p.stateTimer = 0.62; p.vz = 300; p.vx = (fromX >= p.x ? -1 : 1) * 235;
      p.invuln = Math.max(p.invuln, 1.05);
    } else {
      p.state = 'hurt'; p.stateTimer = 0.26; p.vx = (fromX >= p.x ? -1 : 1) * 145;
      p.invuln = Math.max(p.invuln, 0.48);
    }
    return 'hit';
  }

  // --- Stage & Wave Management (Training + Stage 1 ZONE 1 Vertical Slice) ---
  function resetWorldArrays() {
    G.enemies = []; G.projectiles = []; G.hazards = []; G.pickups = []; G.props = [];
    G.particles = []; G.floats = []; G.slashes = []; G.tipTrails = []; G.shockwaves = []; G.cracks = [];
    G.delayedSlashes = []; G.afterimages = []; G.castRings = []; G.rifts = [];
    G.shards = []; G.bolts = []; G.debris = []; G.puffs = []; G.vfxAnims = [];
    G.lightPillars = []; G.debugBoxes = []; G.combatLights = []; G.shockDistorts = [];
    G.skySword = null; G.sheathGlint = null; G.skillCallout = null;
    G.banter = null; G.banterQueue = [];
  }

  function spawnTrainingDummies(preset) {
    const cfg = KAEL.DATA_STAGE1.TRAINING_CONFIG;
    if (preset) G.trainPreset = preset;
    const key = G.trainPreset || 'mobs';
    G.projectiles = [];
    G.hazards = [];
    if (key === 'mobs') {
      G.enemies = cfg.dummies.map((d) => spawnEnemy(d.type, d.x, d.y, d.hp));
    } else if (key === 'duo_s3') {
      G.enemies = [spawnEnemy('darius', 820, 515), spawnEnemy('silas', 1020, 605)];
    } else if (key === 'duo_s4') {
      G.enemies = [spawnEnemy('rohan', 820, 520), spawnEnemy('corbin', 1040, 605)];
    } else {
      G.enemies = [spawnEnemy(key, 860, 555)];
    }
    G.props = cfg.props.map((pr) => makeProp(pr.kind, pr.x, pr.y, pr.loot));
  }

  function spawnStageWave(waveNum, branchOverride) {
    const sCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[G.stage] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[1];
    const wCfg = sCfg.waves[waveNum];
    if (!wCfg) return;

    if (wCfg.forkBefore && !branchOverride && KAEL.UI && KAEL.UI.openRouteChoice) {
      KAEL.UI.openRouteChoice(G.stage, function (branch) {
        const stData = KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB && KAEL.DATA_STORY.STORY_DB.stages[G.stage];
        const rObj = stData && stData.routes ? stData.routes[branch] : null;
        G.stageBranch = branch;
        if (rObj) {
          G.alignment += (rObj.alignment || 0);
          G.silver += (rObj.silver || 0);
          if (rObj.scarRisk) G.scars += rObj.scarRisk;
        }
        const launchWave = function () { spawnStageWave(waveNum, branch); };
        if (wCfg.bossIntroKey && stData && stData.bossDialogues && stData.bossDialogues[wCfg.bossIntroKey]) {
          KAEL.UI.startDialogue(stData.bossDialogues[wCfg.bossIntroKey], launchWave);
        } else if (wCfg.finalBoss && KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB.derivedRoutes) {
          const finDlg = KAEL.DATA_STORY.STORY_DB.derivedRoutes.reform.zones[2].dialogue;
          KAEL.UI.startDialogue(finDlg, launchWave);
        } else {
          launchWave();
        }
      });
      return;
    }

    G.mode = 'play';
    G.wave = waveNum;
    G.waveCleared = false;
    G.waveReinforced = false;
    G.goArrowTimer = 0;
    G.lockMinX = wCfg.lockMinX;
    G.lockMaxX = wCfg.lockMaxX;
    const list = (branchOverride === 'B' && wCfg.spawnsB) ? wCfg.spawnsB : (wCfg.spawnsA || wCfg.spawns || []);
    for (const sp of list) G.enemies.push(spawnEnemy(sp.type, sp.x, sp.y));
    if (KAEL.UI) KAEL.UI.toast(wCfg.toast);
  }

  function enterStage(stageNum, opts) {
    const o = opts || {};
    const num = Math.max(1, Math.min(4, stageNum || 1));
    const sCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[num] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[1];
    G.training = false;
    document.body.classList.remove('training-on');
    document.body.classList.remove('dialogue-on');
    G.stage = sCfg.stage;
    G.bgKey = sCfg.bgKey || 'arben';
    G.weather = sCfg.weather || 'rain';
    G.totalWaves = sCfg.totalWaves;
    G.stageBranch = 'A';
    G.stageClearing = false;
    G.zone = num - 1;
    G.camX = 0; G.camZoom = 1; G.camZoomTarget = 1; G.camLook = 0;
    G.hitstop = 0; G.slowMoTimer = 0; G.impactFlash = 0; G.impactInvert = 0; G.arenaDim = 0;
    G.speedlinesTimer = 0; G.eclipseAlpha = 0; G.shake = 0; G.cutinTimer = 0;
    G.worldW = sCfg.worldW;
    G.lockMinX = 0;
    G.lockMaxX = sCfg.waves[1].lockMaxX;
    G.zoneTitle = sCfg.title;
    G.zoneBannerTimer = 3.4;

    // Stage-Tiered Skill Progression Unlock (Unlock Tier 1..num skills automatically on entering Stage num)
    if (KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD && KAEL.DATA_SKILLS.BUILD.unlockUpToStage) {
      const newlyUnlocked = KAEL.DATA_SKILLS.BUILD.unlockUpToStage(num);
      if (newlyUnlocked.length > 0 && KAEL.UI) {
        KAEL.UI.toast('Stage ' + num + ' 스킬 해방: ' + newlyUnlocked.join(' · ') + ' (스킬트리에서 장착 가능)');
      }
    }

    // Chapter-Only Auto-Save on Stage Entry (Skipped when restoring a save slot)
    if (!o.fromSaveLoad && KAEL.SAVE && KAEL.SAVE.autoSaveChapter) {
      KAEL.SAVE.autoSaveChapter(num, '챕터 ' + num + ' 자동저장');
      if (KAEL.UI && KAEL.UI.syncSaveUI) KAEL.UI.syncSaveUI();
    }

    if (!G.player || o.freshRun) {
      G.player = makePlayer();
      if (o.freshRun) {
        G.alignment = 0; G.silver = 20;
        G.atkBonus = (KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD && KAEL.DATA_SKILLS.BUILD.getRunAtkMult)
          ? KAEL.DATA_SKILLS.BUILD.getRunAtkMult() : 1.0;
        G.combo = 0; G.maxCombo = 0; G.comboTimer = 0;
        G.parries = 0; G.guardBreaks = 0; G.dmgTaken = 0; G.kills = 0;
        G.scars = 0; G.scarLogs = [];
      }
    }
    G.player.x = sCfg.playerX; G.player.y = sCfg.playerY; G.player.z = 0;
    G.player.vx = 0; G.player.vy = 0; G.player.vz = 0; G.player.facing = 1;
    G.player.hp = G.player.maxHp; G.player.guardHp = G.player.maxGuardHp;
    G.player.state = 'idle'; G.player.activeSkill = null; G.player.pendingHit = null;
    resetWorldArrays();
    G.props = sCfg.props.map((pr) => makeProp(pr.kind, pr.x, pr.y, pr.loot));

    if (KAEL.DATA_VFX && KAEL.DATA_VFX.VIEW_CFG && sCfg.palette) {
      KAEL.DATA_VFX.VIEW_CFG.vfxPalette = sCfg.palette;
      if (KAEL.UI) KAEL.UI.syncVisualLabels();
    }
    if (KAEL.UI) KAEL.UI.closeAllOverlays();

    const sdb = KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB;
    let introDlg = null;
    if (!o.skipIntro && sdb) {
      if (num === 1) introDlg = sdb.stage1_intro;
      else if (num === 2 && sdb.stages[2]) introDlg = sdb.stages[2].intro;
      else if (num === 3 && sdb.stages[3]) introDlg = sdb.stages[3].intro;
      else if (num === 4 && sdb.stages[4]) introDlg = sdb.stages[4].corbin_intro;
    }

    const beginStageFlow = function () {
      if (introDlg && KAEL.UI && KAEL.UI.startDialogue) {
        KAEL.UI.startDialogue(introDlg, function () { spawnStageWave(1); });
      } else {
        spawnStageWave(1);
      }
    };

    if (!o.skipTransition) {
      G.mode = 'transition';
      G.chapterTransition = {
        timer: 2.05,
        maxTime: 2.05,
        roman: sCfg.chapterRoman || ('CHAPTER ' + num),
        title: sCfg.title,
        subtitle: sCfg.subtitle || '',
        weatherLabel: sCfg.weatherLabel || '',
        onDone: beginStageFlow
      };
      KAEL.AUDIO.chronicle();
      KAEL.INPUT.Input.clearBuffer();
    } else {
      G.chapterTransition = null;
      beginStageFlow();
    }
  }

  function stepChapterTransition(rawDt) {
    G.time += rawDt;
    const ct = G.chapterTransition;
    if (!ct) { G.mode = 'play'; return; }
    ct.timer -= rawDt;
    const elapsed = ct.maxTime - ct.timer;
    const Input = KAEL.INPUT.Input;
    if (elapsed > 0.45 && (Input.consume('skillA') || Input.consume('attack') || Input.consume('pause'))) {
      ct.timer = 0;
    }
    if (ct.timer <= 0) {
      const done = ct.onDone;
      G.chapterTransition = null;
      Input.clearBuffer();
      if (done) done();
    }
  }

  function enterZone1() {
    enterStage(1, { freshRun: false });
  }

  function startGame(training, stageNum, opts) {
    const o = opts || {};
    G.training = !!training;
    document.body.classList.toggle('training-on', G.training);
    document.body.classList.remove('dialogue-on');
    G.zone = 0; G.camX = 0; G.camZoom = 1; G.camZoomTarget = 1; G.camLook = 0;
    G.hitstop = 0; G.slowMoTimer = 0; G.impactFlash = 0; G.impactInvert = 0; G.arenaDim = 0;
    G.speedlinesTimer = 0; G.eclipseAlpha = 0; G.shake = 0;
    G.alignment = 0; G.silver = 20;
    G.atkBonus = (KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD && KAEL.DATA_SKILLS.BUILD.getRunAtkMult)
      ? KAEL.DATA_SKILLS.BUILD.getRunAtkMult() : 1.0;
    G.combo = 0; G.maxCombo = 0; G.comboTimer = 0;
    G.parries = 0; G.guardBreaks = 0; G.dmgTaken = 0; G.kills = 0;
    G.ringIdx = 0; G.cutinTimer = 0; G.scars = 0; G.scarLogs = [];
    G.stageClearing = false;
    G.chapterTransition = null;
    G.player = makePlayer();
    resetWorldArrays();
    if (KAEL.UI) KAEL.UI.closeAllOverlays();

    if (G.training) {
      const tCfg = KAEL.DATA_STAGE1.TRAINING_CONFIG;
      G.bgKey = 'arben'; G.weather = 'rain';
      G.worldW = tCfg.worldW; G.lockMinX = tCfg.lockMinX; G.lockMaxX = tCfg.lockMaxX;
      G.zoneTitle = o.comboDojo ? '콤보 수련장 · 추천 연계 트라이얼' : tCfg.title;
      G.zoneBannerTimer = 2.6;
      G.player.x = tCfg.playerX; G.player.y = tCfg.playerY; G.player.awake = 100;
      G.comboTrial.active = !!o.comboDojo;
      G.comboTrial.idx = 0;
      G.comboTrial.step = 0;
      G.comboTrial.clears = 0;
      G.comboTrial.clearBanner = 0;
      G.comboTrial.stepTimer = 0;
      if (o.comboDojo) {
        initComboTrial(0);
      } else {
        spawnTrainingDummies();
        if (KAEL.UI && KAEL.UI.syncTrainingButtons) KAEL.UI.syncTrainingButtons();
      }
      G.mode = 'play';
      if (KAEL.UI) KAEL.UI.toast(o.comboDojo ? '콤보 수련장 입장 · 상단 순서대로 입력해 콤보를 완성하세요!' : '자유 연습장 시작 · 우상단에서 콤보 수련, 허수아비, 5대 보스, 배경 전환 가능');
      return;
    }
    G.comboTrial.active = false;

    if (stageNum && stageNum >= 1 && stageNum <= 4) {
      enterStage(stageNum, { freshRun: true });
      return;
    }

    KAEL.UI.openChronicle(KAEL.DATA_STORY.STORY_DB.prologue, function () {
      enterStage(1, { freshRun: false });
    });
  }

  // Boss-Only Forced Wakeup / Combo Breaker Burst (Invuln Escape + Super-Armor Counter Stance)
  function triggerBossForcedWakeup(e) {
    const p = G.player;
    e.state = 'wakeup';
    e.stateTimer = 0.42;
    e.stateTotal = 0.42;
    e.z = 0; e.vz = 0; e.vx = 0; e.vy = 0;
    e.wallBounceArmed = false;
    e.forcedWakePending = false;
    e.juggleHits = 0;
    e.comboHits = 0;
    e.comboDmg = 0;
    e.invuln = 0.78;
    e.wakeupArmor = 2.6;
    e.wakeupArmorMax = 2.6;
    e.shieldBroken = 0;
    e.atkCooldown = 0.28;
    e.flash = 0.26;
    KAEL.AUDIO.slam();
    KAEL.AUDIO.guardBreak();
    G.shake = Math.max(G.shake, 11);
    G.slowMoTimer = Math.max(G.slowMoTimer, 0.15);
    G.impactFlash = Math.max(G.impactFlash, 0.05);
    G.impactColor = 0xffd878; G.impactAlpha = 0.16;
    spawnShockDistort(e.x, e.y, 72, 'awakening');
    spawnCombatLight(e.x, e.y, 72, 'explosion');
    spawnStoneDebris(e.x, e.y, 12, { sizeMult: 1.15, speedMult: 1.2 });
    spawnVfxAnim('explode', e.x, e.y, 0, { frames: [0, 1, 2, 3], size: 235, dur: 0.38, anchorY: 0.82, alpha: 0.72, facing: e.facing });
    spawnDirectionalSparks(e.x, e.y, 72, 1, '#ffd978', 10, 340);
    spawnDirectionalSparks(e.x, e.y, 72, -1, '#ffd978', 10, 340);
    addFloat(e.x, e.y, 168, '강제 기상! 무적 · 반격 태세', '#ffe388', true, 'callout');
    // Non-lethal radial pushback so player must reset neutral / evade / parry
    if (p && p.state !== 'awakening') {
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      if (Math.abs(dx) < 185 && Math.abs(dy) < 76) {
        const pushDir = dx >= 0 ? 1 : -1;
        p.vx = pushDir * 330;
        if (p.state === 'atk' || p.state === 'heavy') { p.pendingHit = null; }
      }
    }
  }

  // --- Enemy AI, World Dynamics & Multi-Boss Coordination ---
  function updateEnemies(dt) {
    const p = G.player;
    const liveBosses = G.enemies.filter((en) => en.isBoss && en.state !== 'dead');
    const multiBoss = liveBosses.length >= 2;
    if ((G.bossAtkGapTimer || 0) > 0) G.bossAtkGapTimer = Math.max(0, G.bossAtkGapTimer - dt);

    for (let i = G.enemies.length - 1; i >= 0; i--) {
      const e = G.enemies[i];
      e.animT += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.hitShake = Math.max(0, e.hitShake - dt);
      if (e.shieldBroken > 0) e.shieldBroken = Math.max(0, e.shieldBroken - dt);
      if (e.invuln > 0) e.invuln = Math.max(0, e.invuln - dt);
      if (e.wakeupArmor > 0) e.wakeupArmor = Math.max(0, e.wakeupArmor - dt);
      if (e.saFloatCd > 0) e.saFloatCd = Math.max(0, e.saFloatCd - dt);
      if (e.invFloatCd > 0) e.invFloatCd = Math.max(0, e.invFloatCd - dt);
      if (e.tackleCd > 0) e.tackleCd = Math.max(0, e.tackleCd - dt);
      if (e.fissureTimer > 0) {
        e.fissureTimer = Math.max(0, e.fissureTimer - dt);
        if (e.fissureTimer <= 0) e.fissure = 0;
      }
      if (e.isBoss && (e.comboCalmTimer || 0) > 0 && (e.state === 'idle' || e.state === 'move' || e.state === 'windup' || e.state === 'atk')) {
        e.comboCalmTimer -= dt;
        if (e.comboCalmTimer <= 0) { e.comboHits = 0; e.comboDmg = 0; e.juggleHits = 0; }
      }

      if (e.poisonTimer > 0 && e.state !== 'dead') {
        e.poisonTimer -= dt; e.poisonTick -= dt;
        if (e.poisonTick <= 0) {
          e.poisonTick = 0.6; e.hp -= 7;
          addFloat(e.x, e.y, e.z + 42, '독 -7', '#c58fff', false);
          checkEnemyDeath(e, -e.facing);
        }
      }

      if (e.z > 0 || e.vz !== 0) {
        // Boss-Only Juggle Gravity Scaling (Progressively heavier after repeated air hits!)
        const jHits = e.isBoss ? (e.juggleHits || 0) : 0;
        const bossGrav = e.isBoss ? Math.min(4.8, 1.0 + jHits * 0.42 + (jHits >= 5 ? (jHits - 4) * 0.55 : 0)) : 1.0;
        e.z += e.vz * dt; e.vz -= GRAVITY * 0.88 * bossGrav * dt;
        e.x += e.vx * dt; e.vx *= Math.pow(0.22, dt);
        if (e.z <= 0) {
          e.z = 0;
          if (Math.abs(e.vz) > 360 && e.state !== 'dead' && (!e.isBoss || jHits < 4)) {
            e.vz = e.isBoss ? 140 : 195;
            spawnShockwave(e.x, e.y, 4, 46, '#c7b8a0', true);
            spawnSmokePuff(e.x, e.y, 4, 4, '#c7bdb0', 14, 70, 34, 0);
          } else {
            e.vz = 0;
            if (e.state === 'air') {
              if (e.isBoss && !(G.training && G.trainDummyStop) && (e.forcedWakePending || jHits >= 4)) {
                triggerBossForcedWakeup(e);
              } else {
                e.state = 'down'; e.stateTimer = e.isBoss ? 0.32 : 0.52;
              }
            }
          }
        }
      }

      if (e.state === 'dead') { e.stateTimer -= dt; if (e.stateTimer <= 0) G.enemies.splice(i, 1); continue; }
      if (e.state === 'wakeup') {
        e.stateTimer -= dt;
        e.facing = p.x >= e.x ? 1 : -1;
        if (e.stateTimer <= 0) { e.state = 'idle'; }
        continue;
      }
      if (e.state === 'hurt' || e.state === 'down') {
        e.x += e.vx * dt; e.vx *= Math.pow(0.012, dt); e.stateTimer -= dt;
        if (e.wallBounceArmed && Math.abs(e.vx) > 95 && (e.x <= G.lockMinX + 46 || e.x >= G.lockMaxX - 46)) {
          const hitR = e.x >= G.lockMaxX - 46;
          const bDir = hitR ? -1 : 1;
          e.wallBounceArmed = false;
          e.x = hitR ? G.lockMaxX - 48 : G.lockMinX + 48;
          e.vx = bDir * 245; e.vz = e.isBoss ? 290 : 420; e.z = Math.max(e.z, 6); e.state = 'air';
          KAEL.AUDIO.slam(); G.shake = Math.max(G.shake, 9);
          spawnShockDistort(e.x, e.y, 82, 'heavy');
          spawnImpactBurst(e.x, e.y, 82, '#ffe075', 46);
          spawnStoneDebris(e.x, e.y, 7);
          addFloat(e.x, e.y, 136, '벽면 충격', '#f0d478', true, 'callout');
        }
        if (e.stateTimer <= 0 && e.z <= 0) {
          const wasDown = (e.state === 'down');
          e.wallBounceArmed = false;
          e.juggleHits = 0;
          if (e.isBoss && wasDown && !(G.training && G.trainDummyStop)) {
            triggerBossForcedWakeup(e);
          } else {
            e.state = 'idle';
          }
        }
        e.x = Math.max(G.lockMinX + 40, Math.min(G.lockMaxX - 40, e.x));
        continue;
      }
      if (e.state === 'air') {
        if (e.wallBounceArmed && Math.abs(e.vx) > 85 && (e.x <= G.lockMinX + 46 || e.x >= G.lockMaxX - 46)) {
          const hitR = e.x >= G.lockMaxX - 46;
          const bDir = hitR ? -1 : 1;
          e.wallBounceArmed = false;
          e.x = hitR ? G.lockMaxX - 48 : G.lockMinX + 48;
          e.vx = bDir * 240; e.vz = Math.max(e.vz, 380);
          KAEL.AUDIO.slam(); G.shake = Math.max(G.shake, 9);
          spawnImpactBurst(e.x, e.y, Math.max(55, e.z + 45), '#ffe075', 48);
          addFloat(e.x, e.y, e.z + 136, '공중 벽면 충격', '#f0d478', true, 'callout');
        }
        e.x = Math.max(G.lockMinX + 40, Math.min(G.lockMaxX - 40, e.x));
        continue;
      }

      // Training Dummy (Attack Stop) Mode: Keep standing still so player can test combos & motions freely
      if (G.training && G.trainDummyStop) {
        e.facing = p.x >= e.x ? 1 : -1;
        e.state = 'idle';
        e.vx = 0; e.vy = 0;
        e.x = Math.max(G.lockMinX + 40, Math.min(G.lockMaxX - 40, e.x));
        e.y = Math.max(Z_MIN, Math.min(Z_MAX, e.y));
        continue;
      }

      // Boss Phase 2 Transition at <= 50% HP
      if (e.isBoss && !e.phase2Done && e.hp <= e.maxHp * 0.50) {
        e.phase = 2;
        e.phase2Done = true;
        e.spd = Math.round(e.spd * 1.16);
        e.atkCd = Math.max(0.75, e.atkCd * 0.80);
        e.flash = 0.25;
        if (e.type === 'rohan') { e.hasShield = false; e.shieldBroken = 0; }
        KAEL.AUDIO.slam();
        G.shake = Math.max(G.shake, 10);
        spawnShockDistort(e.x, e.y, 72, 'awakening');
        spawnCombatLight(e.x, e.y, 80, 'explosion');
        spawnStoneDebris(e.x, e.y, 12, { sizeMult: 1.15 });
        spawnVfxAnim('explode', e.x, e.y, 0, { frames: [0, 1, 2, 3], size: 260, dur: 0.44, anchorY: 0.82, alpha: 0.78, facing: e.facing });
        addFloat(e.x, e.y, 165, e.phase2Title || '2페이즈 각성', '#ffb866', true, 'callout');
        if (e.type === 'markus' && KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB.stages[2]) {
          queueBanter(KAEL.DATA_STORY.STORY_DB.stages[2].bossDialogues.markus_phase2, 4.0);
        }
      }

      const slowMult = e.poisonTimer > 0 ? 0.56 : 1.0;
      const dx = p.x - e.x, dy = p.y - e.y;
      const absX = Math.abs(dx), absY = Math.abs(dy);
      e.atkCooldown = Math.max(0, e.atkCooldown - dt * slowMult);

      if (e.state === 'windup') {
        e.stateTimer -= dt * slowMult;
        if (e.stateTimer <= 0) {
          e.state = 'atk'; e.stateTimer = e.isBoss ? 0.34 : 0.28; e.stateTotal = e.stateTimer; e.hasHitPlayer = false;
          if (e.type === 'crossbow') {
            KAEL.AUDIO.crossbow();
            G.projectiles.push({ owner: 'enemy', kind: 'bolt', x: e.x + e.facing * 42, y: e.y, z: 96, vx: e.facing * 560, dmg: e.dmg, life: 2.2 });
          } else if (e.type === 'silas') {
            if (e.atkVariant === 0 || e.atkVariant === 2) {
              KAEL.AUDIO.crossbow();
              const shots = (e.phase || 1) >= 2 ? 2 : 1;
              for (let s = 0; s < shots; s++) {
                G.projectiles.push({ owner: 'enemy', kind: 'bolt', x: e.x + e.facing * 44, y: e.y + (s === 1 ? 16 : 0), z: 96, vx: e.facing * (590 + s * 60), dmg: e.dmg, life: 2.1 });
              }
              if (e.atkVariant === 2) { e.vx = -e.facing * 260; e.vz = 260; e.z = Math.max(e.z, 2); }
            } else {
              KAEL.AUDIO.swing(1.12, e.atkVariant === 3);
              e.vx = e.facing * (e.atkVariant === 3 ? 420 : 320);
              addCrescentSlash(e.x + e.facing * 72, e.y, 106, e.facing, 105, -0.7, 0.7, null, 24, 0.18, {
                exactPos: true, sheetKey: 'slash_arben', frames: [0, 1, 3], rot: -0.15, squashY: 0.62, alphaScale: 1.15
              });
            }
          } else if (e.type === 'rohan') {
            KAEL.AUDIO.swing(0.76, true);
            e.vx = e.facing * (e.atkVariant === 0 ? 310 : (e.atkVariant >= 3 ? 280 : 210));
            const rRad = e.atkVariant >= 3 ? 132 : 106;
            addCrescentSlash(e.x + e.facing * 88, e.y, 112, e.facing, rRad, 1.25, -1.25, null, 30, 0.22, {
              exactPos: true, sheetKey: 'slash_iron', frames: [0, 1, 2, 3], rot: 0.22, squashY: 0.82, alphaScale: 1.08
            });
            if (e.atkVariant >= 2) {
              spawnStoneDebris(e.x + e.facing * 84, e.y, 8);
              spawnShockDistort(e.x + e.facing * 84, e.y, 28, 'heavy');
            }
          } else if (e.type === 'markus') {
            KAEL.AUDIO.slam();
            if (e.atkVariant === 2) {
              G.shake = Math.max(G.shake, 9);
              spawnShockDistort(e.x, e.y, 24, 'explosion');
              spawnCombatLight(e.x, e.y, 40, 'explosion');
              spawnStoneDebris(e.x, e.y, 12);
              spawnVfxAnim('explode', e.x, e.y, 0, { frames: [0, 1, 2, 3], size: 280, dur: 0.44, anchorY: 0.82, alpha: 0.82, facing: e.facing });
            } else {
              e.vx = e.facing * 230;
              const hitX = e.x + e.facing * 86;
              addCrescentSlash(hitX, e.y, 102, e.facing, 126, 1.35, -1.35, null, 30, 0.22, {
                exactPos: true, sheetKey: 'slash_iron', frames: [0, 1, 2, 3], rot: 0.25, squashY: 0.84, alphaScale: 1.05
              });
              spawnStoneDebris(hitX, e.y, 9);
              spawnVfxAnim('explode', hitX, e.y, 0, { frames: [0, 2, 3], size: 215, dur: 0.34, anchorY: 0.82, alpha: 0.78, facing: e.facing });
            }
          } else if (e.type === 'darius') {
            if (e.atkVariant === 0) {
              KAEL.AUDIO.bottle();
              G.projectiles.push({ owner: 'enemy', kind: 'bolt', x: e.x + e.facing * 40, y: e.y, z: 92, vx: e.facing * 460, dmg: e.dmg, life: 1.9 });
              G.hazards.push({ kind: 'poison', x: p.x, y: p.y, r: 85, life: 4.5, tick: 0.2 });
            } else if (e.atkVariant === 2) {
              KAEL.AUDIO.dodge();
              e.vx = -e.facing * 340; e.vz = 320; e.z = Math.max(e.z, 2);
            } else {
              KAEL.AUDIO.swing(1.22, false);
              e.vx = e.facing * 360;
              addCrescentSlash(e.x + e.facing * 72, e.y, 100, e.facing, 102, -0.75, 0.75, null, 24, 0.18, {
                exactPos: true, sheetKey: 'slash_forest', frames: [0, 1, 3], rot: -0.18, squashY: 0.65, alphaScale: 1.18
              });
            }
          } else if (e.type === 'corbin') {
            if (e.atkVariant === 0) {
              KAEL.AUDIO.crossbow();
              spawnCombatLight(e.x + e.facing * 52, e.y, 98, 'slashHeavy');
              spawnDirectionalSparks(e.x + e.facing * 52, e.y, 98, e.facing, '#ffd884', 8, 320);
              G.projectiles.push({ owner: 'enemy', kind: 'bolt', x: e.x + e.facing * 46, y: e.y, z: 98, vx: e.facing * 640, dmg: e.dmg, life: 2.0 });
            } else {
              KAEL.AUDIO.swing(0.92, true);
              e.vx = e.facing * 290;
              addCrescentSlash(e.x + e.facing * 82, e.y, 108, e.facing, 118, -0.95, 0.95, null, 26, 0.20, {
                exactPos: true, sheetKey: 'slash_forest', frames: [0, 1, 2, 3], rot: 0.12, squashY: 0.72, alphaScale: 1.12
              });
            }
          } else {
            KAEL.AUDIO.swing(0.84, e.type === 'trapper');
            e.vx = e.facing * (e.type === 'trapper' ? 230 : 190);
            addCrescentSlash(e.x + e.facing * 58, e.y, 98, e.facing, 86, -0.8, 0.8, null, 22, 0.16, {
              exactPos: true, sheetKey: 'slash_arben', frames: [0, 3], rot: 0.1, squashY: 0.65, alphaScale: 0.95
            });
          }
        }
        continue;
      }

      if (e.state === 'atk') {
        e.x += e.vx * dt; e.vx *= Math.pow(0.03, dt); e.stateTimer -= dt;
        const isRangedOnly = e.type === 'crossbow'
          || (e.type === 'silas' && (e.atkVariant === 0 || e.atkVariant === 2))
          || (e.type === 'darius' && (e.atkVariant === 0 || e.atkVariant === 2))
          || (e.type === 'corbin' && e.atkVariant === 0);
        if (!isRangedOnly && !e.hasHitPlayer && e.stateTimer > 0.04) {
          const isRadial = (e.type === 'markus' && e.atkVariant === 2);
          const reach = isRadial ? 155 : (e.isBoss ? 128 : (e.type === 'trapper' ? 98 : 84));
          const minFront = isRadial ? -145 : 8;
          const eAtkBox = buildDirectionalHitbox(e.x, e.y, e.z || 0, e.facing, minFront, reach, e.isBoss ? 46 : 30, 10, 160);
          if (G.showHitboxes && Math.random() < 0.35) G.debugBoxes.push(Object.assign({}, eAtkBox, { color: '#ff8a3d', label: 'ENEMY_ATK', life: 0.08, maxLife: 0.08 }));
          if (boxesOverlap3D(eAtkBox, getFighterHurtbox(p, true))) {
            e.hasHitPlayer = true;
            damagePlayer(e.dmg + ((e.phase || 1) >= 2 ? 4 : 0), e.x, false);
          }
        }
        if (e.stateTimer <= 0) { e.state = 'idle'; e.atkCooldown = e.atkCd * (0.78 + Math.random() * 0.42); }
        e.x = Math.max(G.lockMinX + 40, Math.min(G.lockMaxX - 40, e.x));
        continue;
      }

      e.facing = dx >= 0 ? 1 : -1;
      const isRanged = (e.type === 'crossbow' || e.type === 'silas' || e.type === 'darius' || e.type === 'corbin');
      const bossSlotIdx = e.isBoss ? liveBosses.indexOf(e) : -1;
      const isFlankBoss = multiBoss && bossSlotIdx > 0;
      const effRange = isRanged ? Math.min(e.atkRange, G.vw * 0.78) : e.atkRange;
      const desired = e.type === 'crossbow'
        ? Math.min(340, G.vw * 0.54)
        : (isFlankBoss ? (isRanged ? 300 : 185) : (e.isBoss && isRanged ? 220 : (e.atkRange - 18)));
      const attackers = G.enemies.filter((en) => en.state !== 'dead' && (en.state === 'windup' || en.state === 'atk')).length;
      const bossAttackers = liveBosses.filter((en) => en.state === 'windup' || en.state === 'atk').length;

      // Multi-Boss Coordination: 1 Primary Attacker + staggered 0.70s rhythm for 2nd+ Boss (prevents unfair simultaneous overlap!)
      const canBossAttack = !multiBoss || (bossAttackers === 0) || (bossAttackers === 1 && (G.bossAtkGapTimer || 0) <= 0 && isRanged);
      const canStartAtk = e.isBoss ? canBossAttack : (attackers < 2);

      if (canStartAtk && e.atkCooldown <= 0 && absX <= effRange && absY < (e.isBoss ? 54 : 38)) {
        if (e.type === 'silas') {
          e.atkVariant = absX > 185 ? 0 : ((e.phase || 1) >= 2 && Math.random() < 0.55 ? 3 : (Math.random() < 0.45 ? 1 : 2));
        } else if (e.type === 'rohan') {
          e.atkVariant = (e.phase || 1) >= 2 ? 3 : Math.floor(Math.random() * 3);
        } else if (e.type === 'markus') {
          e.atkVariant = (e.phase || 1) >= 2 && Math.random() < 0.38 ? 2 : Math.floor(Math.random() * 2);
        } else if (e.type === 'darius') {
          e.atkVariant = absX > 195 ? 0 : (Math.random() < 0.30 ? 2 : 1);
        } else if (e.type === 'corbin') {
          e.atkVariant = absX > 190 ? 0 : (Math.random() < 0.50 ? 1 : 2);
        } else {
          e.atkVariant = 0;
        }
        e.state = 'windup';
        e.stateTimer = e.atkWindup * ((e.phase || 1) >= 2 ? 0.84 : 1.0);
        if (e.isBoss && multiBoss) {
          G.bossAtkGapTimer = 0.70;
          if (isFlankBoss) e.atkCooldown = e.atkCd * 1.35;
        }
        continue;
      }

      // Flanking spread for 2nd+ Boss so two bosses surround instead of stacking on identical coordinates
      let moveTargetX = p.x;
      let moveTargetY = p.y;
      if (isFlankBoss && liveBosses[0]) {
        const leadSide = liveBosses[0].x >= p.x ? 1 : -1;
        moveTargetX = p.x - leadSide * desired;
        moveTargetY = p.y + (bossSlotIdx % 2 === 1 ? 48 : -48);
      }
      const mdx = moveTargetX - e.x;
      const mdy = moveTargetY - e.y;
      if (isFlankBoss) {
        if (Math.abs(mdx) > 26) e.x += Math.sign(mdx) * e.spd * 0.92 * dt * slowMult;
        if (Math.abs(mdy) > 16) e.y += Math.sign(mdy) * e.spd * 0.68 * dt * slowMult;
      } else {
        if (absX > desired) e.x += Math.sign(dx) * e.spd * dt * slowMult;
        else if ((e.type === 'crossbow' || (e.isBoss && isRanged && absX < 130)) && absX < 195) e.x -= Math.sign(dx) * e.spd * 0.85 * dt * slowMult;
        if (absY > 14) e.y += Math.sign(dy) * e.spd * 0.64 * dt * slowMult;
      }
      e.state = 'move';
      e.x = Math.max(G.lockMinX + 40, Math.min(G.lockMaxX - 40, e.x));
      e.y = Math.max(Z_MIN, Math.min(Z_MAX, e.y));
    }
  }

  function updateWorldDynamics(dt) {
    const p = G.player;
    for (const pr of G.props) {
      if (pr.broken) continue;
      pr.flash = Math.max(0, pr.flash - dt);
      if (pr.sliding) {
        pr.x += pr.vx * dt;
        spawnDirectionalSparks(pr.x, pr.y, 16, -Math.sign(pr.vx), '#ff9a3c', 2, 120);
        let boom = pr.x <= G.lockMinX + 45 || pr.x >= G.lockMaxX - 45;
        const bBox = getPropBounds(pr);
        for (const e of G.enemies) {
          if (e.state !== 'dead' && boxesOverlap3D(bBox, getFighterHurtbox(e, false))) { boom = true; break; }
        }
        if (boom) { pr.broken = true; triggerBarrelExplosion(pr.x, pr.y); }
      }
    }

    for (let i = G.delayedSlashes.length - 1; i >= 0; i--) {
      const ds = G.delayedSlashes[i];
      ds.timer -= dt;
      if (ds.timer <= 0) {
        const e = G.enemies.find((en) => en.id === ds.enemyId && en.state !== 'dead');
        if (e) {
          e.hp -= ds.dmg; e.flash = 0.16; e.hitShake = 0.16;
          const targetX = Math.max(G.lockMinX + 48, Math.min(G.lockMaxX - 48, p.x + p.facing * 86));
          if (ds.mode === 'frontPop') { e.x += (targetX - e.x) * 0.45; e.vx = 0; e.vz = 340; e.state = 'air'; }
          else if (ds.mode === 'turnPull') { e.vx = Math.max(-220, Math.min(220, (targetX - e.x) * 2.1)); e.vz = 360; e.state = 'air'; }
          else { e.vx = 0; e.vz = 350; e.state = 'air'; }
          const col = ds.color || '#4ef2ce';
          addCombo(2); KAEL.AUDIO.hit(true, true); KAEL.AUDIO.Haptics.play('skill1Burst');
          addCrescentSlash(e.x, e.y, 54, 1, 96, -1.25, 1.25, col, 28, 0.22);
          spawnShockDistort(e.x, e.y, 54, 'heavy');
          spawnShockwave(e.x, e.y, 48, 125, col, false);
          spawnImpactBurst(e.x, e.y, 54, '#d8fff8', 58);
          spawnDirectionalSparks(e.x, e.y, 54, 1, col, 14, 380);
          G.lightPillars.push({ x: e.x, y: e.y, w: 54, col, life: 0.24, maxLife: 0.24 });
          addFloat(e.x, e.y, 76, (ds.label || '파열') + ' · ' + ds.dmg, col, true, 'status');
          G.shake = Math.max(G.shake, 10); G.hitstop = Math.max(G.hitstop, 4);
          checkEnemyDeath(e, p.facing);
        }
        G.delayedSlashes.splice(i, 1);
      }
    }

    for (let i = G.projectiles.length - 1; i >= 0; i--) {
      const pr = G.projectiles[i];
      pr.x += pr.vx * dt;
      if (pr.vy) pr.y = Math.max(Z_MIN, Math.min(Z_MAX, pr.y + pr.vy * dt));
      pr.life -= dt;
      if (pr.life <= 0 || pr.x < G.lockMinX - 120 || pr.x > G.lockMaxX + 120) { G.projectiles.splice(i, 1); continue; }
      const rx = pr.rX || 16, ry = pr.rY || 16;
      const prBox = { minX: pr.x - rx, maxX: pr.x + rx, minY: pr.y - ry, maxY: pr.y + ry, minZ: pr.z - 55, maxZ: pr.z + 55 };
      if (pr.owner === 'enemy') {
        if (boxesOverlap3D(prBox, getFighterHurtbox(p, true))) {
          const res = damagePlayer(pr.dmg, pr.x, true);
          if (res === 'parry') { pr.owner = 'player'; pr.vx = -pr.vx * 1.45; pr.dmg = 42; pr.life = 1.6; }
          else G.projectiles.splice(i, 1);
        }
      } else {
        let removePr = false;
        for (const prop of G.props) {
          if (!prop.broken && !prop.friendly && boxesOverlap3D(prBox, getPropBounds(prop))) {
            prop.flash = 0.14;
            if (prop.kind === 'oil' && !prop.sliding) { prop.sliding = true; prop.vx = Math.sign(pr.vx) * 640; KAEL.AUDIO.shoulderBash(); }
            else if (!prop.sliding) { prop.hp -= pr.dmg; KAEL.AUDIO.hit(false, false); if (prop.hp <= 0) { prop.broken = true; G.pickups.push({ x: prop.x, y: prop.y, z: 24, vz: 280, kind: prop.loot, amount: 12, life: 22 }); } }
            if (!pr.pierce) { removePr = true; break; }
          }
        }
        if (removePr) { G.projectiles.splice(i, 1); continue; }
        for (const e of G.enemies) {
          if (e.state === 'dead') continue;
          if (e.isBoss && (e.invuln || 0) > 0) continue;
          if (pr.hitTimers) {
            if ((pr.hitTimers[e.id] || 0) > 0) { pr.hitTimers[e.id] -= dt; continue; }
          } else if (pr.hitIds && pr.hitIds.has(e.id)) continue;
          if (boxesOverlap3D(prBox, getFighterHurtbox(e, false))) {
            if (pr.hitTimers) pr.hitTimers[e.id] = pr.multiTick || 0.16;
            else if (pr.hitIds) pr.hitIds.add(e.id);
            if (pr.guardBreaker && e.hasShield && e.shieldBroken <= 0) {
              e.shieldBroken = 5.0; G.guardBreaks++; KAEL.AUDIO.guardBreak();
              addFloat(e.x, e.y, 145, 'GUARD BREAK', '#f5d478', true, 'callout');
            }
            e.hp -= pr.dmg; e.flash = 0.14; e.hitShake = 0.14;
            if ((pr.addFissure || 0) > 0) {
              const prevF = e.fissure || 0;
              e.fissure = Math.min(3, prevF + pr.addFissure);
              e.fissureTimer = 6.5;
              if (prevF < 3 && e.fissure === 3) addFloat(e.x, e.y, e.z + 144, '균열 3중첩', '#8ef5e4', false, 'status');
            }
            const prBossArmor = e.isBoss && !(G.training && G.trainDummyStop) && e.shieldBroken <= 0
              && ((e.wakeupArmor || 0) > 0 || e.state === 'windup' || e.state === 'atk' || e.superArmor);
            if (!prBossArmor) {
              e.vx = Math.sign(pr.vx) * (pr.kind === 'giantWheel' ? 18 : (e.isBoss ? 48 : 95));
              e.state = 'hurt'; e.stateTimer = e.isBoss ? 0.24 : 0.44;
            }
            addCombo(1); addAwake(0.7);
            KAEL.AUDIO.hit(!!pr.pierce, false);
            spawnCombatLight(e.x, e.y, 76, 'slashLight');
            spawnImpactBurst(e.x, e.y, 76, pr.col || '#ffe375', pr.pierce ? 38 : 28);
            addFloat(e.x, e.y, 92, pr.dmg, pr.col || '#ffe59c', !!pr.pierce);
            checkEnemyDeath(e, Math.sign(pr.vx));
            if (!pr.pierce) { removePr = true; break; }
          }
        }
        if (removePr) G.projectiles.splice(i, 1);
      }
    }

    for (let i = G.hazards.length - 1; i >= 0; i--) {
      const h = G.hazards[i];
      h.life -= dt;
      if (h.kind === 'poison') {
        h.tick -= dt;
        if (h.tick <= 0) {
          h.tick = 0.25;
          for (const e of G.enemies) if (e.state !== 'dead' && Math.hypot(e.x - h.x, (e.y - h.y) * 1.4) < h.r) e.poisonTimer = 3.2;
        }
      }
      if (h.life <= 0) G.hazards.splice(i, 1);
    }

    for (let i = G.pickups.length - 1; i >= 0; i--) {
      const pk = G.pickups[i];
      pk.life -= dt;
      if (pk.z > 0 || pk.vz !== 0) {
        pk.z += pk.vz * dt; pk.vz -= GRAVITY * 0.72 * dt;
        if (pk.z <= 0) { pk.z = 0; pk.vz = 0; }
      }
      if (Math.abs(pk.x - p.x) < 56 && Math.abs(pk.y - p.y) < 44) {
        if (pk.kind === 'silver') {
          const amt = pk.amount || 10; G.silver += amt; KAEL.AUDIO.coin();
          addFloat(pk.x, pk.y, 34, '+' + amt + ' 은화', '#ffe680', false);
        } else {
          const heal = 35;
          p.hp = Math.min(p.maxHp, p.hp + heal);
          const awGain = Math.round(addAwake(18));
          KAEL.AUDIO.heal();
          spawnShockwave(p.x, p.y, 10, 82, '#7ef5d8', true);
          spawnCombatLight(p.x, p.y, 55, 'parry');
          addFloat(pk.x, pk.y, 48, '+' + heal + ' HP · 각성 +' + awGain + '%', '#88f5d8', true, 'callout');
        }
        G.pickups.splice(i, 1); continue;
      }
      if (pk.life <= 0) G.pickups.splice(i, 1);
    }
  }

  function updateProgression(dt) {
    const aspect = G.viewW / Math.max(1, G.viewH);
    const wantLook = G.player.facing * (aspect < 1.62 ? Math.round((1.68 - aspect) * 95) : 26);
    G.camLook += (wantLook - G.camLook) * Math.min(1, dt * 5.2);
    const maxCam = Math.max(G.lockMinX, G.lockMaxX - G.vw);
    const targetCam = Math.max(G.lockMinX, Math.min(maxCam, G.player.x - G.vw * 0.44 + G.camLook));
    G.camX += (targetCam - G.camX) * Math.min(1, dt * 8.5);
    G.camZoom += (G.camZoomTarget - G.camZoom) * Math.min(1, dt * 10);
    if (G.zoneBannerTimer > 0) G.zoneBannerTimer = Math.max(0, G.zoneBannerTimer - dt);
    if (G.comboTimer > 0) { G.comboTimer -= dt; if (G.comboTimer <= 0) G.combo = 0; }
    if (G.training) return;

    const sCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[G.stage] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[1];
    const wCfg = sCfg.waves[G.wave];
    if (wCfg && wCfg.reinforcements && !G.waveReinforced && !G.waveCleared) {
      const alive = G.enemies.filter((e) => e.state !== 'dead').length;
      if (alive <= wCfg.reinforceAtAlive) {
        G.waveReinforced = true;
        for (const sp of wCfg.reinforcements) G.enemies.push(spawnEnemy(sp.type, sp.x, sp.y));
        if (KAEL.UI) KAEL.UI.toast(wCfg.reinforceToast);
      }
    }

    if (G.enemies.length === 0 && !G.waveCleared) {
      G.waveCleared = true;
      const nextWave = sCfg.waves[G.wave + 1];
      if (nextWave) {
        if (nextWave.triggerX) {
          G.goArrowTimer = 99;
          G.lockMaxX = sCfg.worldW;
          if (G.stage === 1 && G.wave === 1) queueBanter(KAEL.DATA_STORY.STORY_DB.banters.z1_w1_clear, 4.4);
          if (KAEL.UI) KAEL.UI.toast('오른쪽 구역으로 전진하세요.');
        } else {
          G.goArrowTimer = 0;
          if (G.stage === 1 && G.wave === 2) queueBanter(KAEL.DATA_STORY.STORY_DB.banters.z1_w2_clear, 3.8);
          setTimeout(function () {
            if (G.mode === 'play' && G.wave === 2) spawnStageWave(3);
          }, 1100);
        }
      } else if (!G.stageClearing) {
        G.stageClearing = true;
        G.goArrowTimer = 0;
        setTimeout(function () {
          if (G.mode !== 'play' || !KAEL.UI) return;
          const finishStage = function () {
            const reward = (KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD && KAEL.DATA_SKILLS.BUILD.awardStageClear)
              ? KAEL.DATA_SKILLS.BUILD.awardStageClear(G.stage)
              : { bonusSp: 2, clearCount: 0 };
            G.lastStageReward = reward;
            if (KAEL.SAVE && KAEL.SAVE.autoSaveChapter) {
              const nextSaveStage = G.stage >= 4 ? 1 : (G.stage + 1);
              KAEL.SAVE.autoSaveChapter(nextSaveStage, G.stage >= 4 ? '회차 클리어 자동저장' : ('챕터 ' + nextSaveStage + ' 개방 자동저장'));
            }
            if (G.stage >= 4 && KAEL.DATA_STORY && KAEL.DATA_STORY.resolveCanonicalEnding) {
              const endObj = KAEL.DATA_STORY.resolveCanonicalEnding(G.stageBranch, G.scars, G.silver, G.alignment, { fullCampaign: true });
              if (KAEL.SAVE && KAEL.SAVE.recordEnding && endObj && endObj.code) KAEL.SAVE.recordEnding(endObj.code);
              KAEL.UI.playEndingSequence(endObj, function () {
                KAEL.UI.showSettlement(true, endObj);
              });
            } else {
              KAEL.UI.showSettlement(true);
            }
          };
          const stData = KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB && KAEL.DATA_STORY.STORY_DB.stages[G.stage];
          if (wCfg && wCfg.bossClearKey && stData && stData.bossDialogues && stData.bossDialogues[wCfg.bossClearKey]) {
            KAEL.UI.startDialogue(stData.bossDialogues[wCfg.bossClearKey], finishStage);
          } else {
            finishStage();
          }
        }, 1250);
      }
    }

    const nextW = sCfg.waves[G.wave + 1];
    if (G.waveCleared && nextW && nextW.triggerX && G.player.x > nextW.triggerX) {
      spawnStageWave(G.wave + 1);
    }
  }

  function decayVfx(dt, rawDt) {
    if (G.banter) {
      G.banter.life -= rawDt;
      if (G.banter.life <= 0) G.banter = G.banterQueue.length > 0 ? G.banterQueue.shift() : null;
    }
    if (G.impactFlash > 0) G.impactFlash = Math.max(0, G.impactFlash - rawDt);
    if (G.impactInvert > 0) G.impactInvert = Math.max(0, G.impactInvert - rawDt);
    if (G.speedlinesTimer > 0) G.speedlinesTimer = Math.max(0, G.speedlinesTimer - rawDt);
    if (G.sheathGlint) { G.sheathGlint.life -= rawDt; if (G.sheathGlint.life <= 0) G.sheathGlint = null; }
    if (G.skillCallout) { G.skillCallout.life -= rawDt; if (G.skillCallout.life <= 0) G.skillCallout = null; }

    for (let i = G.combatLights.length - 1; i >= 0; i--) { G.combatLights[i].life -= rawDt; if (G.combatLights[i].life <= 0) G.combatLights.splice(i, 1); }
    for (let i = G.shockDistorts.length - 1; i >= 0; i--) { G.shockDistorts[i].life -= rawDt; if (G.shockDistorts[i].life <= 0) G.shockDistorts.splice(i, 1); }
    for (let i = G.lightPillars.length - 1; i >= 0; i--) { G.lightPillars[i].life -= rawDt; if (G.lightPillars[i].life <= 0) G.lightPillars.splice(i, 1); }
    for (let i = G.debugBoxes.length - 1; i >= 0; i--) { G.debugBoxes[i].life -= rawDt; if (G.debugBoxes[i].life <= 0) G.debugBoxes.splice(i, 1); }

    if (dt <= 0) return;
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const pt = G.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.z = Math.max(0, pt.z + pt.vz * dt);
      pt.vz -= 980 * dt; pt.life -= dt; if (pt.life <= 0) G.particles.splice(i, 1);
    }
    for (let i = G.floats.length - 1; i >= 0; i--) { G.floats[i].z += G.floats[i].vy * dt; G.floats[i].life -= dt; if (G.floats[i].life <= 0) G.floats.splice(i, 1); }
    for (let i = G.slashes.length - 1; i >= 0; i--) { G.slashes[i].life -= dt; if (G.slashes[i].life <= 0) G.slashes.splice(i, 1); }
    for (let i = G.tipTrails.length - 1; i >= 0; i--) { G.tipTrails[i].life -= dt; if (G.tipTrails[i].life <= 0) G.tipTrails.splice(i, 1); }
    for (let i = G.shockwaves.length - 1; i >= 0; i--) { G.shockwaves[i].life -= dt; if (G.shockwaves[i].life <= 0) G.shockwaves.splice(i, 1); }
    for (let i = G.cracks.length - 1; i >= 0; i--) { G.cracks[i].life -= dt; if (G.cracks[i].life <= 0) G.cracks.splice(i, 1); }
    for (let i = G.afterimages.length - 1; i >= 0; i--) { G.afterimages[i].life -= dt; if (G.afterimages[i].life <= 0) G.afterimages.splice(i, 1); }
    for (let i = G.castRings.length - 1; i >= 0; i--) { G.castRings[i].life -= dt; if (G.castRings[i].life <= 0) G.castRings.splice(i, 1); }
    for (let i = G.rifts.length - 1; i >= 0; i--) { G.rifts[i].life -= dt; if (G.rifts[i].life <= 0) G.rifts.splice(i, 1); }
    for (let i = G.bolts.length - 1; i >= 0; i--) { G.bolts[i].life -= dt; if (G.bolts[i].life <= 0) G.bolts.splice(i, 1); }
    for (let i = G.shards.length - 1; i >= 0; i--) {
      const sh = G.shards[i]; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.z = Math.max(0, sh.z + sh.vz * dt);
      sh.vz -= 260 * dt; sh.rot += sh.vr * dt; sh.life -= dt; if (sh.life <= 0) G.shards.splice(i, 1);
    }
    for (let i = G.debris.length - 1; i >= 0; i--) {
      const db = G.debris[i]; db.x += db.vx * dt; db.z = Math.max(0, db.z + db.vz * dt);
      db.vz -= 1200 * dt; db.rot += db.vr * dt; db.life -= dt; if (db.life <= 0) G.debris.splice(i, 1);
    }
    for (let i = G.puffs.length - 1; i >= 0; i--) {
      const pf = G.puffs[i]; pf.x += pf.vx * dt; pf.y += pf.vy * dt; pf.z += pf.vz * dt;
      pf.vx *= Math.pow(0.25, dt); pf.vz *= Math.pow(0.35, dt);
      pf.life -= dt; if (pf.life <= 0) G.puffs.splice(i, 1);
    }
    for (let i = G.vfxAnims.length - 1; i >= 0; i--) {
      const va = G.vfxAnims[i];
      if (va.delay > 0) { va.delay -= dt; continue; }
      va.life -= dt; if (va.life <= 0) G.vfxAnims.splice(i, 1);
    }
  }

  function stepPlay(rawDt) {
    G.time += rawDt;
    if (G.shake > 0) {
      G.shakeX = (Math.random() * 2 - 1) * G.shake;
      G.shakeY = (Math.random() * 2 - 1) * G.shake;
      G.shake *= Math.pow(0.0008, rawDt);
      if (G.shake < 0.25) { G.shake = 0; G.shakeX = 0; G.shakeY = 0; }
    }
    if (G.hitstop > 0) {
      G.hitstop -= rawDt * 60;
      decayVfx(0, rawDt);
      return;
    }
    const dt = G.slowMoTimer > 0 ? rawDt * 0.30 : rawDt;
    if (G.slowMoTimer > 0) G.slowMoTimer -= rawDt;
    if (G.cutinTimer > 0) {
      G.cutinTimer = Math.max(0, G.cutinTimer - rawDt);
      if (G.cutinTimer === 0 && G.player.state !== 'awakening') G.eclipseAlpha = 0;
    }
    KAEL.ACTIONS.updatePlayer(dt);
    // Subtle natural awakening trickle during active combat (stops when no enemies alive)
    if (!G.training && G.player && G.player.state !== 'awakening' && G.enemies.some((e) => e.state !== 'dead')) {
      addAwake(0.40 * dt);
    }
    // Combo Trial Timer & Clear Banner tick
    if (G.training && G.comboTrial && G.comboTrial.active) {
      if (G.comboTrial.clearBanner > 0) {
        G.comboTrial.clearBanner = Math.max(0, G.comboTrial.clearBanner - rawDt);
        if (G.comboTrial.clearBanner === 0) G.comboTrial.step = 0;
      } else if (G.comboTrial.step > 0 && G.comboTrial.stepTimer > 0) {
        G.comboTrial.stepTimer -= dt;
        if (G.comboTrial.stepTimer <= 0) G.comboTrial.step = 0;
      }
    }
    if (G.cutinTimer <= 0) {
      updateEnemies(dt);
      updateWorldDynamics(dt);
      updateProgression(dt);
    }
    decayVfx(dt, rawDt);
  }

  KAEL.SIM = {
    state: G,
    Z_MIN, Z_MAX, GRAVITY,
    makePlayer, spawnEnemy, makeProp,
    addAwake, initComboTrial, setComboTrialActive, recordComboEvent, stepChapterTransition,
    spawnTrainingDummies, startGame, enterZone1, enterStage, spawnStageWave,
    getFighterSpriteKey, getFighterBaseScale, getPropBounds, getFighterHurtbox,
    boxesOverlap3D, buildDirectionalHitbox,
    hitEnemiesInBox, damagePlayer, triggerBarrelExplosion, checkEnemyDeath,
    addCombo, getComboRank, getSlashColor,
    spawnCombatLight, spawnShockDistort,
    spawnDirectionalSparks, spawnSmokePuff, spawnVfxAnim, spawnImpactBurst,
    spawnShockwave, spawnGroundCrack, spawnStoneDebris, spawnCastRing,
    spawnDimRift, spawnGlassShards, addFloat, triggerSkillCallout, queueBanter, addCrescentSlash, addTipTrail,
    stepPlay
  };
})(window);
