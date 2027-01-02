/* =========================================================================
 * KAEL.RENDER_PIXI — PixiJS v8 WebGL2 World Renderer
 * Hor+ Camera, Y-Sort, Dual-Spec (legacy/hd8) Sprites, 12-Point Dynamic
 * Night Lighting, Wet Cobblestone Reflection, 4-Layer Rain & A+C Flipbooks
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  let app = null;
  let worldView = null;
  let worldRoot = null;
  let bgLayer = null;
  let floorVfxGfx = null;
  let entityLayer = null;
  let frontVfxLayer = null;
  let particleGfx = null;
  let rainBackGfx = null;
  let rainFrontGfx = null;
  let atmFilter = null;

  const TEX = {
    bg: null,
    bgs: {},       // arben, iron, forest, harbor
    sprites: {},   // key -> { nativeFacing, frames: [{ tex, meta }] }
    vfx: {},       // sheetKey -> [tex0, tex1, tex2, tex3]
    props: {},     // crate, barrel, oil, herb_cart
    hd8: {}        // on-demand future 512x512 horizontal strip cache
  };

  const bgTiles = [];
  const fighterNodes = new Map();
  const propNodes = new Map();
  const spritePool = [];
  let spritePoolCursor = 0;
  const rainDrops = [];
  const rainSplashes = [];

  function hexToNum(hex) {
    if (typeof hex === 'number') return hex;
    return parseInt(String(hex || '#ffffff').replace('#', ''), 16) || 0xffffff;
  }

  function hexToRgb01(hex) {
    const n = hexToNum(hex);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  // Bake procedural dark-fantasy props matching Arben wet cobblestone palette (NO emojis!)
  function bakePropTextures() {
    const PIXI = root.PIXI;
    function makeTex(w, h, drawFn) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      drawFn(c.getContext('2d'));
      const t = PIXI.Texture.from(c);
      t.source.scaleMode = 'nearest';
      return t;
    }

    TEX.props.crate = makeTex(64, 60, function (g) {
      g.fillStyle = '#18110b'; g.fillRect(3, 4, 58, 54);
      const bg = g.createLinearGradient(0, 6, 0, 56);
      bg.addColorStop(0, '#5a412a'); bg.addColorStop(0.55, '#46311f'); bg.addColorStop(1, '#2b1d12');
      g.fillStyle = bg; g.fillRect(6, 7, 52, 48);
      g.fillStyle = '#1c120a';
      [19, 31, 43].forEach((py) => g.fillRect(7, py, 50, 2));
      g.strokeStyle = '#533b25'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(11, 12); g.lineTo(53, 50); g.stroke();
      g.fillStyle = '#674b31'; g.fillRect(5, 6, 54, 6); g.fillRect(5, 50, 54, 6);
      g.fillRect(5, 6, 6, 50); g.fillRect(53, 6, 6, 50);
      g.fillStyle = 'rgba(175, 208, 235, 0.28)'; g.fillRect(6, 6, 52, 2);
      g.fillStyle = '#262930';
      [[5, 6], [49, 6], [5, 48], [49, 48]].forEach(([bx, by]) => g.fillRect(bx, by, 10, 8));
      g.strokeStyle = '#120c08'; g.lineWidth = 2; g.strokeRect(4, 5, 56, 52);
    });

    TEX.props.barrel = makeTex(56, 64, function (g) {
      g.save();
      g.beginPath();
      g.moveTo(12, 8); g.quadraticCurveTo(3, 33, 12, 58);
      g.lineTo(44, 58); g.quadraticCurveTo(53, 33, 44, 8); g.closePath();
      g.clip();
      const gr = g.createLinearGradient(5, 0, 51, 0);
      gr.addColorStop(0, '#2a1c11'); gr.addColorStop(0.28, '#67482d'); gr.addColorStop(0.75, '#392616'); gr.addColorStop(1, '#1e130b');
      g.fillStyle = gr; g.fillRect(0, 0, 56, 64);
      g.strokeStyle = 'rgba(18, 11, 6, 0.72)'; g.lineWidth = 1.6;
      [16, 23, 31, 39].forEach((sx) => { g.beginPath(); g.moveTo(sx, 7); g.quadraticCurveTo(sx + (sx - 28) * 0.25, 33, sx, 59); g.stroke(); });
      [14, 44].forEach((hy) => {
        g.fillStyle = '#383e48'; g.fillRect(3, hy, 50, 7);
        g.fillStyle = 'rgba(195,220,245,0.24)'; g.fillRect(5, hy + 1, 46, 1.5);
      });
      g.restore();
      g.strokeStyle = '#120b07'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(12, 8); g.quadraticCurveTo(3, 33, 12, 58); g.lineTo(44, 58); g.quadraticCurveTo(53, 33, 44, 8); g.closePath(); g.stroke();
    });

    TEX.props.oil = makeTex(58, 66, function (g) {
      g.save();
      g.beginPath();
      g.moveTo(12, 8); g.quadraticCurveTo(3, 34, 12, 60);
      g.lineTo(46, 60); g.quadraticCurveTo(55, 34, 46, 8); g.closePath();
      g.clip();
      const gr = g.createLinearGradient(5, 0, 53, 0);
      gr.addColorStop(0, '#210c0b'); gr.addColorStop(0.28, '#73251f'); gr.addColorStop(0.78, '#36110e'); gr.addColorStop(1, '#1a0807');
      g.fillStyle = gr; g.fillRect(0, 0, 58, 66);
      g.fillStyle = 'rgba(210, 148, 56, 0.30)'; g.fillRect(6, 26, 46, 15);
      g.fillStyle = '#c88332';
      g.beginPath(); g.moveTo(29, 25); g.lineTo(37, 33.5); g.lineTo(29, 42); g.lineTo(21, 33.5); g.closePath(); g.fill();
      g.fillStyle = '#240b09';
      g.beginPath(); g.moveTo(29, 28); g.lineTo(34, 33.5); g.lineTo(29, 39); g.lineTo(24, 33.5); g.closePath(); g.fill();
      g.fillStyle = '#ff9c42'; g.beginPath(); g.arc(29, 33.5, 3.0, 0, Math.PI * 2); g.fill();
      [14, 46].forEach((hy) => {
        g.fillStyle = '#363c46'; g.fillRect(3, hy, 52, 7);
        g.fillStyle = 'rgba(215,190,165,0.25)'; g.fillRect(5, hy + 1, 48, 1.5);
      });
      g.restore();
      g.strokeStyle = '#140706'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(12, 8); g.quadraticCurveTo(3, 34, 12, 60); g.lineTo(46, 60); g.quadraticCurveTo(55, 34, 46, 8); g.closePath(); g.stroke();
    });
  }

  function initRain(count) {
    rainDrops.length = 0;
    rainSplashes.length = 0;
    for (let i = 0; i < count; i++) {
      const layer = i % 3; // 0: far mist/rain, 1: mid, 2: near heavy
      rainDrops.push({
        layer,
        x: Math.random() * 1760,
        y: Math.random() * 760,
        len: layer === 2 ? (24 + Math.random() * 18) : (layer === 1 ? (14 + Math.random() * 12) : (8 + Math.random() * 7)),
        spd: layer === 2 ? (1120 + Math.random() * 280) : (layer === 1 ? (820 + Math.random() * 220) : (560 + Math.random() * 160)),
        alpha: layer === 2 ? 0.34 : (layer === 1 ? 0.22 : 0.13)
      });
    }
    for (let i = 0; i < 28; i++) {
      rainSplashes.push({
        x: Math.random() * 2400,
        y: 452 + Math.random() * 200,
        t: Math.random(),
        spd: 1.8 + Math.random() * 1.4
      });
    }
  }

  async function init() {
    const PIXI = root.PIXI;
    const canvas = document.getElementById('gameCanvas');
    app = new PIXI.Application();
    await app.init({
      canvas,
      width: 1280,
      height: 720,
      preference: 'webgl',
      antialias: false,
      backgroundColor: 0x0b0907,
      resolution: 1
    });

    // Load all .webp textures (4 stage backgrounds, sprites, 7 A+C flipbook VFX)
    const A = KAEL.DATA_ANIM;
    const bgMap = Object.assign({
      arben: 'assets/bg/arben.webp',
      iron: 'assets/bg/stage2_iron.webp',
      forest: 'assets/bg/stage3_forest.webp',
      harbor: 'assets/bg/stage4_harbor.webp'
    }, A.BG_ASSETS || {});
    const urls = Object.values(bgMap);
    for (const def of Object.values(A.PIXEL_SPRITES_DEF)) {
      for (const fr of def.frames) urls.push(fr.src);
    }
    for (const src of Object.values(A.VFX_ASSETS)) urls.push(src);

    // Optional HD8 512x512 Horizontal Strip Preload (Only loads sheets listed in hd8_manifest.js => Zero 404!)
    const hd8Man = KAEL.HD8_MANIFEST || { enabled: false, sheets: {} };
    const hd8Urls = [];
    if (hd8Man.enabled && hd8Man.sheets) {
      for (const [sName, sInfo] of Object.entries(hd8Man.sheets)) {
        if (sInfo && sInfo.src && sInfo.frames > 0) hd8Urls.push({ sName, src: sInfo.src, frames: sInfo.frames });
      }
      for (const item of hd8Urls) urls.push(item.src);
    }

    await PIXI.Assets.load(urls);

    for (const [bk, bsrc] of Object.entries(bgMap)) {
      const bt = PIXI.Assets.get(bsrc);
      if (bt && bt.source) bt.source.scaleMode = 'linear';
      TEX.bgs[bk] = bt;
    }
    TEX.bg = TEX.bgs.arben || Object.values(TEX.bgs)[0];

    for (const [k, def] of Object.entries(A.PIXEL_SPRITES_DEF)) {
      TEX.sprites[k] = {
        nativeFacing: def.nativeFacing,
        frames: def.frames.map((fr) => {
          const t = PIXI.Assets.get(fr.src);
          t.source.scaleMode = 'nearest';
          return { tex: t, meta: fr };
        })
      };
    }

    for (const [k, src] of Object.entries(A.VFX_ASSETS)) {
      const sheetTex = PIXI.Assets.get(src);
      sheetTex.source.scaleMode = 'linear';
      const cells = [];
      for (let i = 0; i < 4; i++) {
        const sx = (i % 2) * A.VFX_CELL;
        const sy = Math.floor(i / 2) * A.VFX_CELL;
        cells.push(new PIXI.Texture({
          source: sheetTex.source,
          frame: new PIXI.Rectangle(sx, sy, A.VFX_CELL, A.VFX_CELL)
        }));
      }
      TEX.vfx[k] = cells;
    }

    // Slice Ready HD8 512x512 Horizontal Strips (Foot Anchor X=50%, Y=88%)
    if (hd8Urls.length > 0) {
      const cellSz = hd8Man.cellSize || A.HD8_CFG.cellSize || 512;
      TEX.hd8.kael = {
        nativeFacing: 1,
        anchorX: hd8Man.anchorX !== undefined ? hd8Man.anchorX : 0.50,
        anchorY: hd8Man.anchorY !== undefined ? hd8Man.anchorY : 0.88,
        visualScale: hd8Man.visualScale || 0.48,
        sheets: {}
      };
      for (const item of hd8Urls) {
        const stex = PIXI.Assets.get(item.src);
        if (!stex || !stex.source) continue;
        stex.source.scaleMode = hd8Man.scaleMode === 'nearest' ? 'nearest' : 'linear';
        const avail = Math.max(1, Math.min(item.frames, Math.floor(stex.width / cellSz)));
        const list = [];
        for (let i = 0; i < avail; i++) {
          list.push(new PIXI.Texture({
            source: stex.source,
            frame: new PIXI.Rectangle(i * cellSz, 0, cellSz, cellSz)
          }));
        }
        TEX.hd8.kael.sheets[item.sName] = list;
      }
    }

    bakePropTextures();

    // Scene Graph Hierarchy (worldView stays unscaled/untranslated at 0,0 so atmFilter filterArea never clips!)
    worldView = new PIXI.Container();
    worldRoot = new PIXI.Container();
    bgLayer = new PIXI.Container();
    rainBackGfx = new PIXI.Graphics();
    floorVfxGfx = new PIXI.Graphics();
    entityLayer = new PIXI.Container();
    entityLayer.sortableChildren = true;
    frontVfxLayer = new PIXI.Container();
    particleGfx = new PIXI.Graphics();
    rainFrontGfx = new PIXI.Graphics();

    for (let i = 0; i < 4; i++) {
      const sp = new PIXI.Sprite(TEX.bg);
      bgLayer.addChild(sp);
      bgTiles.push(sp);
    }

    worldRoot.addChild(bgLayer, rainBackGfx, floorVfxGfx, entityLayer, frontVfxLayer, particleGfx);
    worldView.addChild(worldRoot);
    app.stage.addChild(worldView, rainFrontGfx);

    atmFilter = KAEL.SHADERS.createAtmosphereFilter();
    worldView.filters = [atmFilter];

    initRain(180);
    resize();
  }

  function resize() {
    const G = KAEL.SIM.state;
    const wrap = document.getElementById('stageWrap');
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    wrap.classList.remove('aspect-1x1', 'aspect-4x3', 'aspect-3x2', 'aspect-16x9', 'aspect-21x9');
    if (cfg.aspectMode !== 'auto') wrap.classList.add('aspect-' + cfg.aspectMode);

    const r = wrap.getBoundingClientRect();
    const aspect = Math.max(0.95, Math.min(2.42, (r.width || 1280) / Math.max(1, r.height || 720)));
    const H = 720;
    const W = Math.max(684, Math.min(1740, Math.round(H * aspect)));
    G.viewW = W; G.viewH = H;
    G.vh = KAEL.DATA_STAGE1.WORLD.BASE_VH / cfg.zoom;
    G.worldScale = H / G.vh;
    G.vw = W / G.worldScale;

    if (app && app.renderer) {
      app.renderer.resize(W, H);
      if (worldView) worldView.filterArea = new root.PIXI.Rectangle(0, 0, app.screen.width, app.screen.height);
    }
    if (KAEL.RENDER_HUD) KAEL.RENDER_HUD.resize(W, H);
    KAEL.DATA_VFX.saveViewCfg();
  }

  function acquireTempSprite(parent) {
    let sp = spritePool[spritePoolCursor++];
    if (!sp) {
      sp = new root.PIXI.Sprite();
      spritePool.push(sp);
    }
    sp.visible = true;
    sp.filters = null;
    sp.tint = 0xffffff;
    sp.alpha = 1;
    sp.rotation = 0;
    sp.blendMode = 'normal'; // Strict A+C: NEVER additive neon!
    if (sp.parent !== parent) parent.addChild(sp);
    return sp;
  }

  function getOrCreateFighterNode(id) {
    let node = fighterNodes.get(id);
    if (!node) {
      const PIXI = root.PIXI;
      const rootC = new PIXI.Container();
      const shadow = new PIXI.Graphics();
      const sprite = new PIXI.Sprite();
      const fxFilter = KAEL.SHADERS.createFighterFxFilter();
      sprite.filters = [fxFilter];
      const uiGfx = new PIXI.Graphics();
      rootC.addChild(shadow, sprite, uiGfx);
      entityLayer.addChild(rootC);
      node = { root: rootC, shadow, sprite, fxFilter, uiGfx, seen: true };
      fighterNodes.set(id, node);
    }
    node.seen = true;
    return node;
  }

  function getOrCreatePropNode(id) {
    let node = propNodes.get(id);
    if (!node) {
      const PIXI = root.PIXI;
      const rootC = new PIXI.Container();
      const shadow = new PIXI.Graphics();
      const sprite = new PIXI.Sprite();
      sprite.anchor.set(0.5, 1.0);
      const fxFilter = KAEL.SHADERS.createFighterFxFilter();
      sprite.filters = [fxFilter];
      rootC.addChild(shadow, sprite);
      entityLayer.addChild(rootC);
      node = { root: rootC, shadow, sprite, fxFilter, seen: true };
      propNodes.set(id, node);
    }
    node.seen = true;
    return node;
  }

  // Convert world (x, y) to screen normalized UV (0..1, 0..1) for WebGL2 lights & shockwaves
  function worldToScreenUv(wx, wy, G) {
    const camZ = G.camZoom;
    const sc = G.worldScale;
    const sx = (wx - G.camX - G.vw * 0.5) * camZ * sc + G.viewW * 0.5 + G.shakeX;
    const sy = (wy - KAEL.DATA_STAGE1.WORLD.CAM_CENTER_Y) * camZ * sc + G.viewH * 0.5 + G.shakeY;
    return [sx / G.viewW, sy / G.viewH];
  }

  function updateAtmosphereUniforms(G, activeLightsWorld) {
    const q = KAEL.DATA_VFX.getActiveQuality();
    const T = KAEL.DATA_VFX.LIGHTING_TUNING;
    const u = atmFilter.resources.atmUniforms.uniforms;

    if (!q.dynamicLighting && !q.wetFloor && !q.shockDistort && !q.impactCut) {
      worldView.filters = null;
      return;
    }
    if (!worldView.filters) worldView.filters = [atmFilter];

    u.uTime = G.time;
    u.uResolution[0] = G.viewW;
    u.uResolution[1] = G.viewH;

    const stTheme = (T.stageThemes && T.stageThemes[G.bgKey]) || (T.stageThemes && T.stageThemes.arben) || null;
    const amb = G.eclipseAlpha > 0.05
      ? T.ambientEclipse
      : (stTheme ? stTheme.ambient : (G.training ? T.ambientTraining : T.ambientAlley));
    u.uAmbient[0] = amb[0]; u.uAmbient[1] = amb[1]; u.uAmbient[2] = amb[2];
    u.uFlags[0] = q.dynamicLighting ? 1 : 0;
    u.uFlags[1] = q.wetFloor ? 1 : 0;
    u.uFlags[2] = q.shockDistort ? 1 : 0;
    u.uFlags[3] = q.impactCut ? 1 : 0;

    // Exact screen UV of road horizon (y = 442)
    const horUv = worldToScreenUv(G.camX + G.vw * 0.5, KAEL.DATA_STAGE1.WORLD.Z_MIN, G)[1];
    u.uWetParams[0] = Math.max(0.35, Math.min(0.85, horUv));
    u.uWetParams[1] = stTheme ? stTheme.wetStrength : T.wetReflectionStrength;
    u.uWetParams[2] = T.wetRippleSpeed;
    u.uWetParams[3] = T.wetRippleScale;

    u.uCamParams[0] = G.camX;
    u.uCamParams[1] = T.vignetteStrength;
    u.uCamParams[2] = G.impactInvert > 0 ? Math.min(1, G.impactInvert / 0.08) : 0;
    u.uCamParams[3] = G.eclipseAlpha;

    const fRgb = hexToRgb01(G.impactColor);
    u.uFlashColor[0] = fRgb[0]; u.uFlashColor[1] = fRgb[1]; u.uFlashColor[2] = fRgb[2];
    u.uFlashColor[3] = G.impactFlash > 0 ? G.impactAlpha * Math.min(1, G.impactFlash / 0.06) : 0;

    // Pack up to 12 Dynamic Point Lights
    const posArr = u.uLightPos;
    const colArr = u.uLightCol;
    let count = 0;
    const pxToNorm = (G.worldScale * G.camZoom) / G.viewH;

    function pushLight(wx, wy, radWorld, inten, rgb, kind) {
      if (count >= 12) return;
      const uv = worldToScreenUv(wx, wy, G);
      if (uv[0] < -0.35 || uv[0] > 1.35) return;
      const o = count * 4;
      posArr[o] = uv[0];
      posArr[o + 1] = uv[1];
      posArr[o + 2] = radWorld * pxToNorm;
      posArr[o + 3] = inten;
      colArr[o] = rgb[0];
      colArr[o + 1] = rgb[1];
      colArr[o + 2] = rgb[2];
      colArr[o + 3] = kind;
      activeLightsWorld.push({ x: wx, y: wy, rad: radWorld, inten, rgb });
      count++;
    }

    // 1) Priority: Transient Combat Lights (Explosions, Parries, Heavy Slashes, Awakening!)
    for (let i = G.combatLights.length - 1; i >= 0 && count < 6; i--) {
      const cl = G.combatLights[i];
      const prog = Math.max(0, cl.life / Math.max(0.01, cl.maxLife));
      const ease = Math.pow(prog, 0.72);
      pushLight(cl.x, cl.y, cl.radius * (0.85 + 0.35 * (1 - prog)), cl.intensity * ease, cl.rgb, 1.0);
    }

    // 2) Oil Barrel Ember Pulse Lights
    for (const pr of G.props) {
      if (pr.broken || pr.kind !== 'oil' || count >= 8) continue;
      const pulse = 0.78 + Math.sin(G.time * 7.2 + pr.x * 0.05) * 0.22;
      pushLight(pr.x, pr.y - 28, T.oilEmberRadius, T.oilEmberIntensity * pulse, T.oilEmberColor, 1.0);
    }

    // 3) Stage-Themed Hanging Lanterns / Braziers / Gate Torches (Parallax-locked)
    const lampCol = stTheme ? stTheme.lanternColor : T.lanternColor;
    const lampInt = stTheme ? stTheme.lanternIntensity : T.lanternIntensity;
    const paraBase = G.camX * 0.32;
    const firstLamp = Math.floor((G.camX * 0.68 - 220) / T.lanternSpacing);
    for (let k = firstLamp; k <= firstLamp + 5 && count < 12; k++) {
      const lampWorldX = k * T.lanternSpacing + T.lanternOffset + paraBase;
      const flick = 0.86 + Math.sin(G.time * 8.4 + k * 2.13) * 0.09 + Math.sin(G.time * 19.7 + k * 4.7) * 0.05;
      pushLight(lampWorldX, T.lanternY, T.lanternRadius * (0.96 + flick * 0.05), lampInt * flick, lampCol, 0.0);
    }

    u.uLightCount = count;

    // Pack up to 3 Air-Pressure Shockwave Refractors
    const sPos = u.uShockPos;
    const sMeta = u.uShockMeta;
    for (let i = 0; i < 3; i++) {
      const o = i * 4;
      const sd = G.shockDistorts[i];
      if (!sd) {
        sPos[o + 3] = 0;
        continue;
      }
      const prog = Math.max(0, Math.min(1, 1 - sd.life / Math.max(0.01, sd.maxLife)));
      const ease = 1 - Math.pow(1 - prog, 2.2);
      const uv = worldToScreenUv(sd.x, sd.y, G);
      sPos[o] = uv[0];
      sPos[o + 1] = uv[1];
      sPos[o + 2] = 0.015 + sd.maxRadius * ease;
      sPos[o + 3] = sd.strength * (1 - prog);
      sMeta[o] = sd.band * (0.7 + 0.5 * prog);
    }
  }

  function renderFighter(f, isPlayer, G, activeLightsWorld) {
    const id = isPlayer ? '__player__' : f.id;
    const node = getOrCreateFighterNode(id);
    const sKey = KAEL.SIM.getFighterSpriteKey(f, isPlayer);
    const sPack = TEX.sprites[sKey] || TEX.sprites.scout;
    const fIdx = KAEL.DATA_ANIM.resolveLegacyFrameIndex(f, isPlayer);
    f.lastFrameIdx = fIdx;
    const fr = sPack.frames[fIdx] || sPack.frames[0];

    const vib = f.hitShake > 0 ? Math.sin(G.time * 105) * 6.0 : 0;
    const sx = f.x + vib;
    const sy = f.y;
    const z = f.z || 0;

    node.root.x = sx;
    node.root.y = sy;
    node.root.zIndex = sy;

    // Ground Ambient Occlusion Shadow
    const shScale = Math.max(0.42, 1 - z / 440);
    node.shadow.clear();
    node.shadow.ellipse(0, 4, (f.isBoss ? 44 : 34) * shScale, 10 * shScale).fill({ color: 0x000000, alpha: 0.62 });

    // Squash / Tilt Expressiveness
    const baseScale = KAEL.SIM.getFighterBaseScale(f, isPlayer);
    let sqX = 1.0, sqY = 1.0, bobY = 0, tilt = 0;
    if (isPlayer) {
      const skProg = Math.min(0.999, Math.max(0, 1 - f.stateTimer / Math.max(0.05, f.stateTotal)));
      if (f.shoulderPoseTimer > 0) { sqX = 1.06; sqY = 0.96; bobY = 2; tilt = f.facing * 0.09; }
      else if (f.state === 'dash') { sqX = 1.04; sqY = 0.97; bobY = 1; tilt = f.facing * 0.08; }
      else if (f.state === 'heavy') { sqX = 1.04; sqY = 0.97; tilt = f.facing * 0.03; }
      else if (f.state === 'skill_guillotine' && !f.guillotineReleased) { sqX = 0.96; sqY = 1.04; tilt = -f.facing * 0.05; }
      else if (f.state === 'skill_wolf_dash' || f.state === 'skill_flurry') { sqX = 1.10; sqY = 0.94; tilt = f.facing * 0.12; }
      else if (f.state === 'hurt') { tilt = -f.facing * 0.06; }
      else if (f.state === 'air') { tilt = -f.facing * 0.18; }
      else if (f.state === 'down' || f.state === 'dead') { bobY = -12; tilt = -f.facing * Math.PI * 0.45; }
    } else {
      if (f.state === 'idle') { sqY = 1 + Math.sin(f.animT * 4.2) * 0.015; sqX = 1 / sqY; }
      else if (f.state === 'move') { bobY = -Math.abs(Math.sin(f.animT * 13)) * 6; tilt = f.facing * 0.04; }
      else if (f.state === 'windup') { sqX = 0.95; sqY = 1.04; tilt = -f.facing * 0.10; }
      else if (f.state === 'atk') { sqX = 1.06; tilt = f.facing * 0.12; }
      else if (f.state === 'hurt' || f.state === 'air') { tilt = -f.facing * 0.22; }
      else if (f.state === 'down' || f.state === 'dead') { bobY = -12; tilt = -f.facing * Math.PI * 0.46; }
    }

    // Dual-Spec Resolution: Use 8-Head HD8 512x512 Horizontal Strip when ready, else legacy 30f fallback
    let useHd8 = null;
    if (isPlayer && KAEL.DATA_ANIM.HD8_CFG.mode !== 'legacy' && TEX.hd8.kael) {
      const m = KAEL.DATA_ANIM.resolveHd8Motion(f);
      const sheetFrames = TEX.hd8.kael.sheets[m.sheet] || (m.fallback ? TEX.hd8.kael.sheets[m.fallback] : null) || TEX.hd8.kael.sheets.idle;
      if (sheetFrames && sheetFrames.length > 0) {
        useHd8 = {
          tex: sheetFrames[Math.min(sheetFrames.length - 1, Math.max(0, m.idx))],
          nativeFacing: TEX.hd8.kael.nativeFacing,
          anchorX: TEX.hd8.kael.anchorX,
          anchorY: TEX.hd8.kael.anchorY,
          visualScale: TEX.hd8.kael.visualScale
        };
      }
    }

    if (useHd8) {
      f.renderSpec = 'hd8';
      f._lastHd8 = useHd8;
      const flipDir = f.facing === useHd8.nativeFacing ? 1 : -1;
      node.sprite.texture = useHd8.tex;
      node.sprite.anchor.set(useHd8.anchorX, useHd8.anchorY);
      node.sprite.x = 0;
      node.sprite.y = -z + bobY;
      node.sprite.scale.set(flipDir * baseScale * useHd8.visualScale * sqX, baseScale * useHd8.visualScale * sqY);
    } else {
      f.renderSpec = 'legacy';
      f._lastHd8 = null;
      const flipDir = f.facing === sPack.nativeFacing ? 1 : -1;
      node.sprite.texture = fr.tex;
      node.sprite.anchor.set(fr.meta.anchorX / fr.meta.w, 1.0);
      node.sprite.x = 0;
      node.sprite.y = -z + bobY;
      node.sprite.scale.set(flipDir * baseScale * sqX, baseScale * sqY);
    }
    node.sprite.rotation = tilt;
    const bossInvulnFlicker = (!isPlayer && f.isBoss && (f.invuln || 0) > 0);
    node.sprite.alpha = bossInvulnFlicker
      ? (0.52 + 0.44 * Math.abs(Math.sin(G.time * 24)))
      : ((isPlayer && f.invuln > 0 && Math.floor(G.time * 28) % 2 === 0) ? 0.58 : 1.0);

    // 1-Pass GPU Shader Uniforms: Hit-flash, Poison, and Dynamic Proximity Warm Rim-Light!
    const fu = node.fxFilter.resources.fxUniforms.uniforms;
    fu.uFx[0] = f.flash > 0 ? Math.min(1, f.flash * 7.5) : 0;
    fu.uFx[1] = (!isPlayer && f.poisonTimer > 0) ? 0.34 : 0;
    fu.uFx[3] = 0;

    let bestRim = 0, rR = 1.0, rG = 0.72, rB = 0.38;
    for (let i = 0; i < activeLightsWorld.length; i++) {
      const L = activeLightsWorld[i];
      const d = Math.hypot(f.x - L.x, (f.y - 75) - L.y);
      if (d < L.rad * 1.1) {
        const w = (1 - d / (L.rad * 1.1)) * Math.min(1.2, L.inten);
        if (w > bestRim) { bestRim = w; rR = L.rgb[0]; rG = L.rgb[1]; rB = L.rgb[2]; }
      }
    }
    if (isPlayer && f.counterBuff > 0) { bestRim = Math.max(bestRim, 0.85); rR = 1.0; rG = 0.86; rB = 0.45; }
    const bossCombatOn = !isPlayer && f.isBoss && f.state !== 'dead' && !(G.training && G.trainDummyStop);
    const bossIsInvuln = bossCombatOn && (f.invuln || 0) > 0;
    const bossIsSA = bossCombatOn && !bossIsInvuln && f.shieldBroken <= 0 && (
      (f.wakeupArmor || 0) > 0 || f.state === 'windup' || f.state === 'atk'
    );
    const bossIsBroken = bossCombatOn && f.shieldBroken > 0;

    // True Silhouette Outline Aura (DNF-style crisp sprite contour — zero crude ellipses/brackets!)
    let outR = 1.0, outG = 0.68, outB = 0.22, outA = 0.0;
    if (isPlayer) {
      if (f.superArmorTimer > 0) {
        outR = 1.0; outG = 0.74; outB = 0.28; outA = 0.78;
      } else if (f.counterBuff > 0) {
        outR = 1.0; outG = 0.88; outB = 0.48; outA = 0.55;
      }
    } else if (f.state !== 'dead') {
      if (bossIsInvuln) {
        bestRim = Math.max(bestRim, 1.05); rR = 0.92; rG = 0.96; rB = 1.0;
        outR = 0.92; outG = 0.96; outB = 1.0;
        outA = 0.75 + 0.20 * Math.sin(G.time * 22);
      } else if (bossIsSA) {
        const isWind = f.state === 'windup';
        bestRim = Math.max(bestRim, 0.92); rR = 1.0; rG = isWind ? 0.36 : 0.62; rB = isWind ? 0.22 : 0.18;
        outR = 1.0; outG = isWind ? 0.34 : 0.64; outB = isWind ? 0.18 : 0.16;
        outA = 0.76 + 0.18 * Math.sin(G.time * 14);
      } else if (bossIsBroken) {
        bestRim = Math.max(bestRim, 0.72); rR = 0.95; rG = 0.28; rB = 0.24;
        fu.uFx[1] = Math.max(fu.uFx[1], 0.18);
        fu.uTintColor[0] = 0.88; fu.uTintColor[1] = 0.24; fu.uTintColor[2] = 0.20;
      } else if (f.state === 'windup') {
        outR = 0.96; outG = 0.26; outB = 0.22;
        outA = 0.68 + 0.22 * Math.sin(G.time * 20);
      } else if (f.hasShield && f.shieldBroken <= 0) {
        outR = 0.48; outG = 0.76; outB = 0.98;
        outA = 0.42;
      } else if (f.poisonTimer > 0) {
        fu.uTintColor[0] = 0.66; fu.uTintColor[1] = 0.33; fu.uTintColor[2] = 0.97;
      }
    }
    if (isPlayer && f.state === 'skill_guillotine' && !f.guillotineReleased) {
      const pulse = 0.65 + Math.sin(G.time * 24) * 0.20;
      if (pulse > bestRim) { bestRim = pulse; rR = 1.0; rG = f.chargeCountered ? 0.90 : 0.64; rB = f.chargeCountered ? 0.42 : 0.26; }
    } else if (isPlayer && f.state === 'skill_counter' && !f.counterTriggered) {
      const pulse = 0.68 + Math.sin(G.time * 18) * 0.14;
      if (pulse > bestRim) { bestRim = pulse; rR = 0.72; rG = 0.90; rB = 1.0; }
      outR = 0.70; outG = 0.90; outB = 1.0; outA = 0.72;
    }
    fu.uFx[2] = Math.min(1.0, bestRim * 0.75);
    fu.uRimColor[0] = rR; fu.uRimColor[1] = rG; fu.uRimColor[2] = rB;
    fu.uOutline[0] = outR; fu.uOutline[1] = outG; fu.uOutline[2] = outB; fu.uOutline[3] = outA;

    // Guard / Parry A+C Flipbook Shield (Bright gold flash during active 0.36s Just Parry window!)
    node.uiGfx.clear();
    if (isPlayer && (f.state === 'guard' || f.state === 'parryWin')) {
      const isFreshParry = f.state === 'parryWin' || (G.time - (f.guardPressTime || -9) <= 0.36);
      const gsp = acquireTempSprite(frontVfxLayer);
      gsp.texture = TEX.vfx.guard[isFreshParry ? 1 : 0];
      gsp.anchor.set(0.5, 0.5);
      const pulse = 1 + Math.sin(G.time * 18) * 0.04;
      const sz = (f.state === 'parryWin' ? 215 : (isFreshParry ? 186 : 168)) * pulse;
      gsp.x = sx + f.facing * 28;
      gsp.y = sy - z - 98;
      gsp.scale.set((sz / 320) * f.facing, sz / 320);
      gsp.alpha = f.state === 'parryWin' ? 0.98 : (isFreshParry ? 0.95 : 0.84);
    }

    if (!isPlayer && f.state !== 'dead') {
      // Zero crude ellipses/brackets/diamonds! Only clean crossbow aim line + compact overhead HP & Fissure pips
      if (f.state === 'windup' && f.type === 'crossbow') {
        node.uiGfx.moveTo(f.facing * 42, -96).lineTo(f.facing * 460, -96)
          .stroke({ width: 1.5, color: 0xff4b5c, alpha: 0.48 });
      }
      const bw = f.isBoss ? 86 : 74, bh = 8;
      node.uiGfx.rect(-bw / 2, -z - 166, bw, bh).fill({ color: 0x0b0807, alpha: 0.86 });
      const hpCol = f.poisonTimer > 0 ? 0xb97aff : (f.hasShield && f.shieldBroken <= 0 ? 0x7cb8ff : 0xe64c4c);
      node.uiGfx.rect(-bw / 2 + 1.5, -z - 164.5, (bw - 3) * Math.max(0, f.hp / f.maxHp), bh - 3).fill(hpCol);

      // Clean micro poise strip directly beneath boss overhead HP bar
      if (bossCombatOn) {
        const py = -z - 156;
        node.uiGfx.rect(-bw / 2, py, bw, 4).fill({ color: 0x0b0807, alpha: 0.82 });
        if (bossIsInvuln) {
          node.uiGfx.rect(-bw / 2 + 1, py + 1, (bw - 2) * Math.min(1, f.invuln / 0.78), 2).fill(0xeef8ff);
        } else if (bossIsBroken) {
          node.uiGfx.rect(-bw / 2 + 1, py + 1, (bw - 2) * Math.min(1, f.shieldBroken / 5.5), 2).fill(0xff5a48);
        } else if ((f.wakeupArmor || 0) > 0) {
          node.uiGfx.rect(-bw / 2 + 1, py + 1, (bw - 2) * Math.min(1, f.wakeupArmor / (f.wakeupArmorMax || 2.6)), 2).fill(0xffa834);
        } else {
          const hitR = (f.comboHits || 0) / Math.max(1, f.wakeupHitCap || 9);
          const dmgR = (f.comboDmg || 0) / Math.max(1, f.wakeupDmgCap || f.maxHp * 0.16);
          const resistR = Math.max(0, Math.min(1, Math.max(hitR, dmgR)));
          if (resistR > 0.02) {
            node.uiGfx.rect(-bw / 2 + 1, py + 1, (bw - 2) * resistR, 2).fill(resistR >= 0.72 ? 0xff7838 : 0xe0b65c);
          }
        }
      }
      // Scale Fissure 3-Stack Pip Indicator above HP bar (Clean micro-HUD, zero bulky shapes)
      const fis = f.fissure || 0;
      if (fis > 0) {
        const pipY = -z - 175;
        const pipCol = fis >= 3 ? 0xffe075 : 0x6fd6c4;
        for (let k = 0; k < 3; k++) {
          const px = -14 + k * 14;
          node.uiGfx.rect(px - 4.5, pipY, 9, 4.5)
            .fill({ color: k < fis ? pipCol : 0x1a1c22, alpha: k < fis ? 0.96 : 0.65 })
            .stroke({ width: 1, color: 0x0b0807 });
        }
      }
    }
  }

  function renderFloorInkShockRings(G) {
    floorVfxGfx.clear();

    // Floor Hazards (Enemy Poison Cloud — gameplay telegraph only, minimal muted mist)
    for (const h of G.hazards) {
      if (h.kind === 'poison') {
        floorVfxGfx.ellipse(h.x, h.y, h.r, h.r * 0.34).fill({ color: 0x5c3090, alpha: Math.min(0.22, h.life * 0.12) });
      }
    }
    // Simple geometric castRings / aura rings / inkShockRing triangles & ellipses removed cleanly!
  }

  function renderParticlesAndRain(G, rawDt) {
    particleGfx.clear();
    const q = KAEL.DATA_VFX.getActiveQuality();

    // Pickups (Silver Coins & Floor Healing Supplies)
    for (const pk of G.pickups) {
      const px = pk.x, py = pk.y - pk.z - 12;
      if (pk.kind === 'silver') {
        particleGfx.circle(px, py, 9.5)
          .fill(0xffe066)
          .stroke({ width: 2, color: 0x1b140c });
      } else {
        // Distinct Emerald-Ivory Combat Supply Satchel (+35 HP on walkover)
        particleGfx.roundRect(px - 11, py - 10, 22, 20, 4)
          .fill(0x28997e)
          .stroke({ width: 2.2, color: 0x0e1814 });
        particleGfx.rect(px - 2.5, py - 6.5, 5, 13).fill(0xf2fff8);
        particleGfx.rect(px - 6.5, py - 2.5, 13, 5).fill(0xf2fff8);
      }
    }

    // Simple geometric shapes removed: delayedSlashes X-cross, sheathGlint +-cross,
    // circle smoke puffs, circle/ellipse shockwaves, diamond glass shards, arc-stroke wave projectiles.

    // Angular Stone Debris Chips
    for (const db of G.debris) {
      const p = Math.max(0, Math.min(1, db.life / Math.max(0.01, db.maxLife)));
      const al = p < 0.34 ? p / 0.34 : 1.0;
      const cosR = Math.cos(db.rot), sinR = Math.sin(db.rot);
      const flat = [];
      for (const pt of db.pts) {
        flat.push(db.x + pt.x * cosR - pt.y * sinR, (db.y - db.z) + pt.x * sinR + pt.y * cosR);
      }
      particleGfx.poly(flat).fill({ color: hexToNum(db.fill), alpha: al }).stroke({ width: 1.5, color: 0x0e1014, alpha: al });
    }

    // Physical Projectiles (Crossbow Bolts & Thrown Daggers — Crescent Waves rendered via drawn artwork flipbook)
    for (const pr of G.projectiles) {
      if (pr.kind === 'crescentWave' || pr.kind === 'giantWheel') continue;
      const px = pr.x, py = pr.y - pr.z, dir = Math.sign(pr.vx) || 1;
      const col = pr.owner === 'player' ? 0xffe582 : 0xe6d8c5;
      particleGfx.poly([px + dir * 18, py, px - dir * 8, py - 4, px - dir * 26, py, px - dir * 8, py + 4])
        .fill(col).stroke({ width: 1.2, color: 0x16100c });
    }

    // Vector tipTrails removed: all sword arcs unified onto hand-drawn A+C brush flipbooks (vfx_slash_*)!

    // Tapered Steel Spark Shards
    for (const pt of G.particles) {
      const prog = Math.max(0, pt.life / pt.maxLife);
      const px = pt.x, py = pt.y - pt.z;
      const tx = -pt.vx * 0.032, ty = pt.vz * 0.024;
      const len = Math.max(7, Math.hypot(tx, ty));
      const nx = tx / len, ny = ty / len;
      const w = Math.max(1.8, pt.size * 0.65 * prog);
      particleGfx.poly([
        px - nx * 4 * prog, py - ny * 4 * prog,
        px + nx * len * 0.28 - ny * w, py + ny * len * 0.28 + nx * w,
        px + nx * len, py + ny * len,
        px + nx * len * 0.28 + ny * w, py + ny * len * 0.28 - nx * w
      ]).fill({ color: hexToNum(pt.color), alpha: prog });
    }

    // Per-Stage Atmospheric Weather (S1 Rain / S2 Snow+Embers / S3 Forest Mist+Leaves / S4 Storm+Lightning)
    const freezeRain = G.cutinTimer > 0 || (G.player && G.player.state === 'awakening');
    const weather = G.weather || 'rain';
    rainBackGfx.clear();
    rainFrontGfx.clear();

    if (weather === 'snow') {
      // Stage 2: Winter Quarry — Cold Mist Band + Drifting Snowflakes + Rising Warm Furnace Embers
      if (q.rainLayers >= 3) {
        const mistShift = Math.sin(G.time * 0.35) * 48;
        rainBackGfx.rect(G.camX - 80, 325, G.vw + 160, 145)
          .fill({ color: 0x8eaac8, alpha: 0.065 + Math.sin(G.time * 0.8) * 0.014 });
        rainBackGfx.ellipse(G.camX + G.vw * 0.5 + mistShift, 438, G.vw * 0.65, 48)
          .fill({ color: 0xaec4dc, alpha: 0.05 });
      }
      const maxDrops = Math.min(rainDrops.length, q.rainCount);
      for (let i = 0; i < maxDrops; i++) {
        const r = rainDrops[i];
        const isEmber = (i % 7 === 0);
        if (!freezeRain) {
          if (isEmber) {
            r.y -= r.spd * 0.14 * rawDt;
            r.x += Math.sin(G.time * 2.8 + i) * 32 * rawDt;
            if (r.y < -20) { r.y = G.viewH + 10; r.x = Math.random() * (G.viewW + 120); }
          } else {
            r.y += r.spd * 0.16 * rawDt;
            r.x += (Math.sin(G.time * 1.6 + i * 0.7) * 38 - 28) * rawDt;
            if (r.y > G.viewH + 20) { r.y = -20; r.x = Math.random() * (G.viewW + 180); }
          }
        }
        if (isEmber) {
          rainFrontGfx.circle(r.x, r.y, 1.8 + (r.layer === 2 ? 1.2 : 0)).fill({ color: 0xff9a3c, alpha: 0.68 });
        } else {
          rainFrontGfx.circle(r.x, r.y, r.layer === 2 ? 2.5 : (r.layer === 1 ? 1.8 : 1.2))
            .fill({ color: 0xdceeff, alpha: r.layer === 2 ? 0.52 : 0.30 });
        }
      }
    } else if (weather === 'mist') {
      // Stage 3: Bellmun Forest — Drifting Silver-Teal Forest Mist + Floating Leaves & Pale Dust Motes
      if (q.rainLayers >= 3) {
        const m1 = Math.sin(G.time * 0.42) * 70;
        const m2 = Math.cos(G.time * 0.28) * 90;
        rainBackGfx.rect(G.camX - 80, 300, G.vw + 160, 175)
          .fill({ color: 0x5aa6a0, alpha: 0.08 + Math.sin(G.time * 0.9) * 0.015 });
        rainBackGfx.ellipse(G.camX + G.vw * 0.35 + m1, 435, G.vw * 0.52, 62)
          .fill({ color: 0x86d2c8, alpha: 0.065 });
        rainBackGfx.ellipse(G.camX + G.vw * 0.72 + m2, 465, G.vw * 0.48, 54)
          .fill({ color: 0x72bab4, alpha: 0.055 });
      }
      const maxDrops = Math.min(rainDrops.length, Math.round(q.rainCount * 0.65));
      for (let i = 0; i < maxDrops; i++) {
        const r = rainDrops[i];
        const isMote = (i % 3 === 0);
        if (!freezeRain) {
          r.y += r.spd * (isMote ? 0.05 : 0.11) * rawDt;
          r.x += Math.sin(G.time * 1.4 + i) * (isMote ? 22 : 44) * rawDt - 14 * rawDt;
          if (r.y > G.viewH + 20) { r.y = -20; r.x = Math.random() * (G.viewW + 180); }
        }
        if (isMote) {
          rainFrontGfx.circle(r.x, r.y, r.layer === 2 ? 2.2 : 1.4)
            .fill({ color: 0xb6f2e8, alpha: 0.36 + 0.18 * Math.sin(G.time * 3 + i) });
        } else {
          const ang = G.time * 2.2 + i;
          const dx = Math.cos(ang) * 5, dy = Math.sin(ang) * 2.5;
          rainFrontGfx.moveTo(r.x - dx, r.y - dy).lineTo(r.x + dx, r.y + dy)
            .stroke({ width: 2.2, color: 0x4b5e46, alpha: 0.55 });
        }
      }
    } else {
      // Stage 1 (Arben Rain) & Stage 4 (Harbor Heavy Storm + Distant Lightning Flicker)
      const isStorm = weather === 'storm';
      if (isStorm && !freezeRain) {
        const flashPhase = (G.time * 0.37) % 1;
        if (flashPhase > 0.965 && flashPhase < 0.985) {
          rainFrontGfx.rect(0, 0, G.viewW, G.viewH * 0.55).fill({ color: 0xc8dcff, alpha: 0.09 });
        }
      }
      if (q.rainLayers >= 3) {
        const mistShift = Math.sin(G.time * 0.45) * 40;
        rainBackGfx.rect(G.camX - 80, 315, G.vw + 160, 155)
          .fill({ color: isStorm ? 0x627c9e : 0x7b98b8, alpha: (isStorm ? 0.075 : 0.055) + Math.sin(G.time * 0.9) * 0.012 });
        rainBackGfx.ellipse(G.camX + G.vw * 0.5 + mistShift, 435, G.vw * 0.65, 52)
          .fill({ color: 0x90aec8, alpha: 0.045 });
      }
      if (q.rainLayers >= 4) {
        for (const sp of rainSplashes) {
          if (!freezeRain) sp.t = (sp.t + rawDt * sp.spd * (isStorm ? 1.35 : 1.0)) % 1;
          const sx = ((sp.x - G.camX) % (G.vw + 240) + (G.vw + 240)) % (G.vw + 240) + G.camX - 120;
          const al = (1 - sp.t) * (isStorm ? 0.34 : 0.28);
          rainBackGfx.ellipse(sx, sp.y, 4 + sp.t * 20, 1.4 + sp.t * 5.2)
            .stroke({ width: 1.2, color: 0xcde4ff, alpha: al });
        }
      }
      const slant = isStorm ? 0.26 : 0.17;
      const spdMult = isStorm ? 1.28 : 1.0;
      const maxDrops = Math.min(rainDrops.length, q.rainCount);
      for (let i = 0; i < maxDrops; i++) {
        const r = rainDrops[i];
        if (!freezeRain) {
          r.y += r.spd * spdMult * rawDt;
          r.x -= r.spd * spdMult * slant * rawDt;
          if (r.y > G.viewH + 20) { r.y = -24; r.x = Math.random() * (G.viewW + 280); }
        }
        if (r.layer === 2) {
          rainFrontGfx.moveTo(r.x, r.y).lineTo(r.x - r.len * (slant + 0.02), r.y + r.len * (isStorm ? 1.2 : 1.0));
        }
      }
      rainFrontGfx.stroke({ width: isStorm ? 1.8 : 1.5, color: 0xd0e4f8, alpha: isStorm ? 0.38 : 0.30 });
      for (let i = 0; i < maxDrops; i++) {
        const r = rainDrops[i];
        if (r.layer !== 2) {
          rainFrontGfx.moveTo(r.x, r.y).lineTo(r.x - r.len * slant, r.y + r.len * (isStorm ? 1.15 : 1.0));
        }
      }
      rainFrontGfx.stroke({ width: 1.0, color: 0xa8c6e4, alpha: isStorm ? 0.24 : 0.18 });
    }
  }

  function render(rawDt) {
    if (!app || !worldRoot) return;
    const G = KAEL.SIM.state;
    const W_CFG = KAEL.DATA_STAGE1.WORLD;

    // Hor+ Camera Transform on worldRoot
    const sc = G.worldScale * G.camZoom;
    worldRoot.scale.set(sc, sc);
    worldRoot.x = G.viewW * 0.5 + G.shakeX - (G.camX + G.vw * 0.5) * sc;
    worldRoot.y = G.viewH * 0.5 + G.shakeY - W_CFG.CAM_CENTER_Y * sc;

    // 1) Background Hor+ Mirrored Parallax Tiling (0.68x) — dynamically switches per stage!
    const activeBg = (TEX.bgs && TEX.bgs[G.bgKey]) || TEX.bg;
    const tw = W_CFG.BG_TILE_W;
    const texW = (activeBg && activeBg.width) ? activeBg.width : tw;
    const sxTile = tw / texW;
    const paraX = G.camX * 0.68;
    const shiftX = G.camX - paraX;
    const viewPad = 200;
    const firstIdx = Math.floor((paraX - viewPad) / tw);
    const lastIdx = Math.ceil((paraX + G.vw + viewPad) / tw);
    const needed = Math.max(4, lastIdx - firstIdx + 1);
    while (bgTiles.length < needed) {
      const sp = new root.PIXI.Sprite(activeBg);
      bgLayer.addChild(sp);
      bgTiles.push(sp);
    }
    for (let i = 0; i < bgTiles.length; i++) {
      const sp = bgTiles[i];
      if (i >= needed) {
        sp.visible = false;
        continue;
      }
      if (sp.texture !== activeBg) sp.texture = activeBg;
      sp.visible = true;
      const idx = firstIdx + i;
      const worldX = idx * tw + shiftX;
      if (Math.abs(idx) % 2 === 1) {
        sp.scale.set(-sxTile, 1);
        sp.x = worldX + tw;
      } else {
        sp.scale.set(sxTile, 1);
        sp.x = worldX;
      }
      sp.y = 0;
    }

    // Keep filterArea strictly matched to full screen on unscaled worldView so moving right never clips
    if (app && app.screen && worldView) {
      const sw = app.screen.width, sh = app.screen.height;
      if (!worldView.filterArea || worldView.filterArea.width !== sw || worldView.filterArea.height !== sh) {
        worldView.filterArea = new root.PIXI.Rectangle(0, 0, sw, sh);
      }
    }

    // 2) Update WebGL2 Dynamic Lighting, Wet Cobblestone & Shockwave Refraction Uniforms
    const activeLightsWorld = [];
    updateAtmosphereUniforms(G, activeLightsWorld);

    // 3) Floor Ink Shock Rings & Hazards
    renderFloorInkShockRings(G);

    // 4) Reset Temp Sprite Pool (Afterimages, A+C Flipbook Slashes, VFX Anims, Rifts)
    spritePoolCursor = 0;

    // Afterimages (1-Pass GPU Tinted Silhouettes — Auto-synced to HD8/Pixel or Legacy!)
    const kaelFrames = TEX.sprites.kael.frames;
    const hd8Active = G.player && G.player._lastHd8;
    for (const af of G.afterimages) {
      const sp = acquireTempSprite(entityLayer);
      if (hd8Active && !af.hd8Tex) af.hd8Tex = hd8Active.tex;
      if (af.hd8Tex && TEX.hd8.kael) {
        sp.texture = af.hd8Tex;
        sp.anchor.set(TEX.hd8.kael.anchorX, TEX.hd8.kael.anchorY);
        sp.scale.set((af.facing === 1 ? 1 : -1) * 1.14 * TEX.hd8.kael.visualScale, 1.14 * TEX.hd8.kael.visualScale);
      } else {
        const fr = kaelFrames[af.frame || 8] || kaelFrames[0];
        sp.texture = fr.tex;
        sp.anchor.set(fr.meta.anchorX / fr.meta.w, 1.0);
        sp.scale.set((af.facing === 1 ? 1 : -1) * 1.14, 1.14);
      }
      sp.x = af.x; sp.y = af.y - (af.z || 0);
      sp.tint = hexToNum(af.color || '#6b8aa8');
      sp.alpha = Math.min(0.45, af.life * 2.1);
      sp.zIndex = af.y - 2;
    }

    // Props (Crates, Barrels, Oil Kegs)
    for (const n of propNodes.values()) n.seen = false;
    for (const pr of G.props) {
      if (pr.broken) continue;
      const node = getOrCreatePropNode(pr.id);
      const b = KAEL.SIM.getPropBounds(pr);
      node.root.x = pr.x; node.root.y = pr.y; node.root.zIndex = pr.y;
      node.shadow.clear();
      node.shadow.ellipse(0, 4, b.halfW + 7, 10).fill({ color: 0x000000, alpha: 0.62 });
      node.sprite.texture = TEX.props[pr.kind] || TEX.props.crate;
      node.sprite.y = 4;
      const fu = node.fxFilter.resources.fxUniforms.uniforms;
      fu.uFx[0] = pr.flash > 0 ? 1.0 : 0.0;
      fu.uFx[1] = 0; fu.uFx[2] = pr.kind === 'oil' ? 0.35 : 0.15; fu.uFx[3] = 0;
    }
    for (const [id, n] of propNodes.entries()) {
      if (!n.seen) { entityLayer.removeChild(n.root); n.root.destroy({ children: true }); propNodes.delete(id); }
    }

    // Fighters (Player & Enemies)
    for (const n of fighterNodes.values()) n.seen = false;
    for (const e of G.enemies) renderFighter(e, false, G, activeLightsWorld);
    if (G.player) renderFighter(G.player, true, G, activeLightsWorld);
    for (const [id, n] of fighterNodes.entries()) {
      if (!n.seen) { entityLayer.removeChild(n.root); n.root.destroy({ children: true }); fighterNodes.delete(id); }
    }

    // Awakening Dimensional Rifts (A+C Moon Flipbook)
    for (const rf of G.rifts) {
      const sp = acquireTempSprite(frontVfxLayer);
      sp.texture = TEX.vfx.moon[rf.detonated ? 2 : 1];
      sp.anchor.set(0.5, 0.5);
      const w = rf.len * (rf.detonated ? 1.55 : 1.18);
      sp.x = rf.x; sp.y = rf.y; sp.rotation = rf.angle;
      sp.scale.set(w / 320, (w * 0.85) / 320);
      sp.alpha = Math.min(0.96, (rf.life / rf.maxLife) * 1.5);
    }

    // A+C 2x2 Flipbook Crescent Slashes (Unified hand-drawn brush VFX for ALL 1H/2H/Skill swings, palette-synced!)
    const pal = KAEL.DATA_VFX.getActivePalette();
    for (const sl of G.slashes) {
      const prog = Math.max(0, Math.min(1, 1 - sl.life / sl.maxLife));
      const opts = sl.opts || null;
      const seq = (opts && opts.frames) ? opts.frames : [0, 1, 1, 2, 3];
      const fIdx = seq[Math.min(seq.length - 1, Math.floor(prog * seq.length))];
      const cells = TEX.vfx[(opts && opts.sheetKey) || sl.sheetKey || pal.slashKey] || TEX.vfx.slash_arben;
      const sp = acquireTempSprite(frontVfxLayer);
      sp.texture = cells[fIdx];
      sp.anchor.set(0.5, 0.5);
      const midAng = (sl.angleStart + sl.angleEnd) * 0.5;
      const flipY = sl.angleEnd < sl.angleStart ? -1 : 1;
      const isHeavyArc = (sl.thick || 20) >= 28;
      const mult = (isHeavyArc ? 1.56 : 1.24) * ((opts && opts.sizeMult) || 1.0);
      const sz = Math.max(110, sl.radius * mult + sl.thick * 0.85);
      const squashY = (opts && opts.squashY != null) ? opts.squashY : 0.88;
      const followX = (opts && opts.followPlayer && G.player) ? (G.player.x - (sl.basePx || sl.x)) * 0.72 : 0;
      const followY = (opts && opts.followPlayer && G.player) ? (G.player.y - (sl.basePy || sl.y)) * 0.72 : 0;
      sp.x = sl.x + followX + (opts && opts.exactPos ? 0 : sl.facing * (sl.radius * 0.14));
      sp.y = sl.y + followY - sl.z;
      const rotBase = (opts && opts.rot != null) ? opts.rot : (midAng * 0.55);
      sp.rotation = sl.facing * rotBase;
      sp.scale.set((sz / 320) * sl.facing, ((sz * squashY) / 320) * flipY);
      const baseA = Math.min(0.92, (isHeavyArc ? 0.62 : 0.44) * ((opts && opts.alphaScale != null) ? opts.alphaScale : 1.0));
      sp.alpha = prog > 0.68 ? Math.max(0, (1 - prog) / 0.32) * baseA : baseA;
    }

    // Drawn Artwork Flipbook Projectiles (Crescent Wave & Giant Wheel — replaces geometric arc stroke)
    for (const pr of G.projectiles) {
      if (pr.kind !== 'crescentWave' && pr.kind !== 'giantWheel') continue;
      const cells = TEX.vfx[pal.slashKey] || TEX.vfx.slash_arben;
      const sp = acquireTempSprite(frontVfxLayer);
      sp.texture = cells[1];
      sp.anchor.set(0.5, 0.5);
      const dir = Math.sign(pr.vx) || 1;
      const sz = pr.kind === 'giantWheel' ? 210 : 155;
      sp.x = pr.x; sp.y = pr.y - pr.z;
      sp.rotation = pr.kind === 'giantWheel' ? G.time * 16 * dir : 0;
      sp.scale.set((sz / 320) * dir, sz / 320);
      sp.alpha = 0.88;
    }

    // Unified A+C Flipbook VFX Animations (Guard/Parry, Explode, Moon)
    for (const va of G.vfxAnims) {
      if (va.delay > 0) continue;
      const prog = Math.max(0, Math.min(0.999, 1 - va.life / va.maxLife));
      const fIdx = va.frames[Math.min(va.frames.length - 1, Math.floor(prog * va.frames.length))];
      const cells = TEX.vfx[va.sheet];
      if (!cells) continue;
      const sp = acquireTempSprite(frontVfxLayer);
      sp.texture = cells[fIdx];
      sp.anchor.set(0.5, va.anchorY);
      sp.x = va.x; sp.y = va.y - va.z;
      sp.rotation = va.rot;
      sp.scale.set(((va.size * va.scaleX) / 320) * va.facing, ((va.size * va.scaleY) / 320) * va.flipY);
      const fade = prog > 0.75 ? Math.max(0, (1 - prog) / 0.25) : 1.0;
      sp.alpha = va.alpha * fade * 0.76;
    }

    for (let i = spritePoolCursor; i < spritePool.length; i++) spritePool[i].visible = false;

    // 5) Particles & 4-Layer Atmospheric Rain
    renderParticlesAndRain(G, rawDt);

    // 6) Crisp Local-Font HUD & World Callouts Overlay
    if (KAEL.RENDER_HUD) KAEL.RENDER_HUD.render(G);
  }

  KAEL.RENDER_PIXI = {
    init,
    resize,
    render
  };
})(window);
