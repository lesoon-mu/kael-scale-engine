/* =========================================================================
 * KAEL.DATA_ANIM — Dual-Spec (legacy 30f / hd8 512x512 strip) Asset & Anim Data
 * Chat-App Friendly No-Build Module | window.KAEL namespace
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const PORTRAITS = {
    kael: 'assets/portraits/kael.webp',
    silas: 'assets/portraits/silas.webp',
    servan: 'assets/portraits/servan.webp',
    theo: 'assets/portraits/theo.webp',
    rohan: 'assets/portraits/rohan.webp',
    corbin: 'assets/portraits/corbin.webp',
    isolde: 'assets/portraits/isolde.webp',
    elio: 'assets/portraits/elio.webp',
    garen: 'assets/portraits/garen.webp',
    dorhan: 'assets/portraits/dorhan.webp',
    bran: 'assets/portraits/bran.webp',
    markus: 'assets/portraits/markus.webp',
    darius: 'assets/portraits/darius.webp',
    mira: 'assets/portraits/mira.webp',
    kael_cutin: 'assets/portraits/kael_cutin.webp'
  };

  const SKL_ICONS = {
    wolf_rush: 'assets/icons/wolf_rush.webp',
    earth_shatter: 'assets/icons/earth_shatter.webp',
    cross_draw: 'assets/icons/cross_draw.webp',
    whirl_cleave: 'assets/icons/heavy_cleave.webp',
    guillotine_cleave: 'assets/icons/heavy_cleave.webp',
    iron_counter: 'assets/icons/parry.webp',
    ground_ripper: 'assets/icons/uppercut.webp',
    impale_charge: 'assets/icons/parry.webp',
    crescent_wave: 'assets/icons/crescent_wave.webp',
    uppercut: 'assets/icons/uppercut.webp',
    shadow_step: 'assets/icons/shadow_step.webp',
    scar_flurry: 'assets/icons/scar_flurry.webp',
    awake_moon: 'assets/icons/awake_moon.webp',
    parry: 'assets/icons/parry.webp',
    buff_aura: 'assets/icons/buff_aura.webp',
    resolve: 'assets/icons/buff_aura.webp',
    blade_pull: 'assets/icons/blade_pull.webp',
    awake_guillotine: 'assets/icons/awake_guillotine.webp'
  };

  // A+C Transparent RGBA 2x2 Flipbooks (640x640 sheet, 320x320 cells)
  const VFX_CELL = 320;
  const VFX_ASSETS = {
    slash_arben: 'assets/vfx/vfx_slash_arben.webp',
    slash_iron: 'assets/vfx/vfx_slash_iron.webp',
    slash_forest: 'assets/vfx/vfx_slash_forest.webp',
    guard: 'assets/vfx/vfx_guard.webp',
    explode: 'assets/vfx/vfx_explode.webp',
    moon: 'assets/vfx/vfx_moon.webp',
    sky: 'assets/vfx/vfx_sky.webp'
  };

  const BG_ASSETS = {
    arben: 'assets/bg/arben.webp',
    iron: 'assets/bg/stage2_iron.webp',
    forest: 'assets/bg/stage3_forest.webp',
    harbor: 'assets/bg/stage4_harbor.webp'
  };

  // Frozen v0.6.0 Legacy Sprite & Hurtbox Metrics (1:1 Combat Ground Truth)
  const PIXEL_SPRITES_DEF = {
    kael: {
      nativeFacing: 1,
      frames: [
        { w: 100, h: 177, anchorX: 42.0, hurtL: 24.0, hurtR: 21.0, hurtH: 168.0, swMinX: -39.0, swMaxX: 55.0, swZ: 60.0, src: 'assets/sprites/kael_00.webp' },
        { w: 101, h: 174, anchorX: 42.0, hurtL: 24.0, hurtR: 22.0, hurtH: 166.0, swMinX: -38.0, swMaxX: 56.0, swZ: 59.0, src: 'assets/sprites/kael_01.webp' },
        { w: 127, h: 161, anchorX: 77.0, hurtL: 27.0, hurtR: 24.0, hurtH: 155.0, swMinX: -61.0, swMaxX: 34.0, swZ: 70.0, src: 'assets/sprites/kael_02.webp' },
        { w: 120, h: 148, anchorX: 80.0, hurtL: 29.0, hurtR: 18.0, hurtH: 142.0, swMinX: -59.0, swMaxX: 37.0, swZ: 60.5, src: 'assets/sprites/kael_03.webp' },
        { w: 121, h: 159, anchorX: 79.0, hurtL: 28.0, hurtR: 19.0, hurtH: 153.0, swMinX: -61.0, swMaxX: 34.0, swZ: 68.0, src: 'assets/sprites/kael_04.webp' },
        { w: 127, h: 161, anchorX: 77.0, hurtL: 27.0, hurtR: 24.0, hurtH: 155.0, swMinX: -61.0, swMaxX: 34.0, swZ: 71.0, src: 'assets/sprites/kael_05.webp' },
        { w: 121, h: 148, anchorX: 78.5, hurtL: 28.5, hurtR: 19.5, hurtH: 142.0, swMinX: -58.5, swMaxX: 39.5, swZ: 60.0, src: 'assets/sprites/kael_06.webp' },
        { w: 132, h: 154, anchorX: 79.0, hurtL: 27.0, hurtR: 20.0, hurtH: 148.0, swMinX: -60.0, swMaxX: 35.0, swZ: 68.0, src: 'assets/sprites/kael_07.webp' },
        { w: 121, h: 160, anchorX: 71.0, hurtL: 28.0, hurtR: 25.0, hurtH: 154.0, swMinX: -56.0, swMaxX: 35.0, swZ: 70.0, src: 'assets/sprites/kael_08.webp' },
        { w: 92,  h: 215, anchorX: 45.0, hurtL: 26.0, hurtR: 26.0, hurtH: 168.0, swMinX: -22.0, swMaxX: -1.0, swZ: 182.0, src: 'assets/sprites/kael_09.webp' },
        { w: 92,  h: 215, anchorX: 39.0, hurtL: 22.0, hurtR: 28.0, hurtH: 168.0, swMinX: -16.0, swMaxX: -10.0, swZ: 185.0, src: 'assets/sprites/kael_10.webp' },
        { w: 149, h: 195, anchorX: 85.0, hurtL: 27.0, hurtR: 23.0, hurtH: 155.0, swMinX: -84.0, swMaxX: -15.0, swZ: 163.0, src: 'assets/sprites/kael_11.webp' },
        { w: 246, h: 195, anchorX: 96.0, hurtL: 27.0, hurtR: 23.0, hurtH: 153.0, swMinX: -95.0, swMaxX: 149.0, swZ: 121.0, src: 'assets/sprites/kael_12.webp' },
        { w: 224, h: 158, anchorX: 82.0, hurtL: 26.0, hurtR: 26.0, hurtH: 151.0, swMinX: 11.0,  swMaxX: 139.0, swZ: 125.0, src: 'assets/sprites/kael_13.webp' },
        { w: 168, h: 160, anchorX: 119.0, hurtL: 26.0, hurtR: 27.0, hurtH: 153.0, swMinX: -116.0, swMaxX: -29.0, swZ: 80.0, src: 'assets/sprites/kael_14.webp' },
        { w: 164, h: 151, anchorX: 108.0, hurtL: 25.3, hurtR: 26.0, hurtH: 144.0, swMinX: -105.0, swMaxX: -1.0,  swZ: 48.0, src: 'assets/sprites/kael_15.webp' },
        { w: 200, h: 172, anchorX: 98.5,  hurtL: 28.5, hurtR: 23.5, hurtH: 151.0, swMinX: -95.5,  swMaxX: 100.5, swZ: 85.0, src: 'assets/sprites/kael_16.webp' },
        { w: 182, h: 172, anchorX: 81.0,  hurtL: 26.0, hurtR: 24.0, hurtH: 151.0, swMinX: 31.0,   swMaxX: 98.0,  swZ: 141.5, src: 'assets/sprites/kael_17.webp' },
        { w: 142, h: 201, anchorX: 78.0,  hurtL: 27.0, hurtR: 26.0, hurtH: 170.0, swMinX: -49.0,  swMaxX: 60.0,  swZ: 180.0, src: 'assets/sprites/kael_18.webp' },
        { w: 158, h: 133, anchorX: 112.0, hurtL: 26.0, hurtR: 27.0, hurtH: 128.0, swMinX: -109.0, swMaxX: 13.0,  swZ: 92.0, src: 'assets/sprites/kael_19.webp' },
        { w: 187, h: 134, anchorX: 138.5, hurtL: 28.5, hurtR: 20.5, hurtH: 126.0, swMinX: -135.5, swMaxX: -57.5, swZ: 61.0, src: 'assets/sprites/kael_20.webp' },
        { w: 140, h: 188, anchorX: 94.0,  hurtL: 26.0, hurtR: 21.0, hurtH: 178.0, swMinX: -92.0,  swMaxX: 18.0,  swZ: 151.0, src: 'assets/sprites/kael_21.webp' },
        { w: 141, h: 191, anchorX: 96.0,  hurtL: 25.0, hurtR: 21.0, hurtH: 181.0, swMinX: -94.0,  swMaxX: 18.0,  swZ: 157.0, src: 'assets/sprites/kael_22.webp' },
        { w: 187, h: 191, anchorX: 129.0, hurtL: 30.0, hurtR: 16.0, hurtH: 185.0, swMinX: -127.0, swMaxX: 49.0,  swZ: 143.0, src: 'assets/sprites/kael_23.webp' },
        { w: 173, h: 159, anchorX: 85.0,  hurtL: 26.0, hurtR: 17.0, hurtH: 151.0, swMinX: 24.0,   swMaxX: 85.0,  swZ: 32.0, src: 'assets/sprites/kael_24.webp' },
        { w: 146, h: 121, anchorX: 88.0,  hurtL: 28.0, hurtR: 22.0, hurtH: 113.0, swMinX: 28.0,   swMaxX: 46.0,  swZ: 40.0, src: 'assets/sprites/kael_25.webp' },
        { w: 146, h: 158, anchorX: 62.0,  hurtL: 27.0, hurtR: 23.0, hurtH: 152.0, swMinX: -32.0,  swMaxX: 81.0,  swZ: 128.0, src: 'assets/sprites/kael_26.webp' },
        { w: 160, h: 216, anchorX: 70.0,  hurtL: 27.0, hurtR: 22.0, hurtH: 172.0, swMinX: 36.0,   swMaxX: 87.0,  swZ: 178.0, src: 'assets/sprites/kael_27.webp' },
        { w: 211, h: 162, anchorX: 74.0,  hurtL: 27.0, hurtR: 20.0, hurtH: 154.0, swMinX: 13.0,   swMaxX: 134.0, swZ: 145.0, src: 'assets/sprites/kael_28.webp' },
        { w: 149, h: 197, anchorX: 102.0, hurtL: 30.0, hurtR: 16.0, hurtH: 179.0, swMinX: 5.0,    swMaxX: 45.0,  swZ: 40.0, src: 'assets/sprites/kael_29.webp' },
        { w: 156, h: 161, anchorX: 94.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 155.0, swMinX: -90.9,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_01.webp' },
        { w: 156, h: 160, anchorX: 94.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 154.0, swMinX: -90.9,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_02.webp' },
        { w: 156, h: 160, anchorX: 94.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 154.0, swMinX: -90.9,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_03.webp' },
        { w: 156, h: 153, anchorX: 95.1,  hurtL: 27.0, hurtR: 24.0, hurtH: 147.0, swMinX: -91.1,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_04.webp' },
        { w: 156, h: 160, anchorX: 94.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 154.0, swMinX: -90.9,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_05.webp' },
        { w: 156, h: 161, anchorX: 94.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 155.0, swMinX: -90.9,  swMaxX: 18.0,  swZ: 62.0, src: 'assets/sprites/kael_run_06.webp' },
        { w: 163, h: 172, anchorX: 89.2,  hurtL: 27.0, hurtR: 24.0, hurtH: 166.0, swMinX: -81.2,  swMaxX: 73.8,  swZ: 96.0, src: 'assets/sprites/kael_1h_01.webp' },
        { w: 184, h: 163, anchorX: 103.6, hurtL: 27.0, hurtR: 24.0, hurtH: 157.0, swMinX: -95.6,  swMaxX: 80.4,  swZ: 96.0, src: 'assets/sprites/kael_1h_02.webp' },
        { w: 247, h: 164, anchorX: 84.2,  hurtL: 27.0, hurtR: 24.0, hurtH: 158.0, swMinX: -76.2,  swMaxX: 162.8, swZ: 96.0, src: 'assets/sprites/kael_1h_03.webp' },
        { w: 229, h: 150, anchorX: 74.6,  hurtL: 27.0, hurtR: 24.0, hurtH: 144.0, swMinX: -66.6,  swMaxX: 154.4, swZ: 96.0, src: 'assets/sprites/kael_1h_04.webp' },
        { w: 189, h: 185, anchorX: 77.6,  hurtL: 27.0, hurtR: 24.0, hurtH: 172.0, swMinX: -69.6,  swMaxX: 111.4, swZ: 96.0, src: 'assets/sprites/kael_1h_05.webp' },
        { w: 168, h: 165, anchorX: 86.7,  hurtL: 27.0, hurtR: 24.0, hurtH: 159.0, swMinX: -78.7,  swMaxX: 81.3,  swZ: 96.0, src: 'assets/sprites/kael_2h_01.webp' },
        { w: 181, h: 164, anchorX: 74.7,  hurtL: 27.0, hurtR: 24.0, hurtH: 158.0, swMinX: -66.7,  swMaxX: 106.3, swZ: 96.0, src: 'assets/sprites/kael_2h_02.webp' },
        { w: 189, h: 164, anchorX: 81.9,  hurtL: 27.0, hurtR: 24.0, hurtH: 158.0, swMinX: -73.9,  swMaxX: 107.1, swZ: 96.0, src: 'assets/sprites/kael_2h_03.webp' },
        { w: 159, h: 177, anchorX: 79.5,  hurtL: 27.0, hurtR: 24.0, hurtH: 171.0, swMinX: -71.5,  swMaxX: 79.5,  swZ: 96.0, src: 'assets/sprites/kael_hurt_01.webp' },
        { w: 160, h: 168, anchorX: 80.1,  hurtL: 27.0, hurtR: 24.0, hurtH: 162.0, swMinX: -72.1,  swMaxX: 79.9,  swZ: 96.0, src: 'assets/sprites/kael_hurt_02.webp' },
        { w: 147, h: 175, anchorX: 86.6,  hurtL: 27.0, hurtR: 24.0, hurtH: 168.0, swMinX: -78.6,  swMaxX: 60.4,  swZ: 150.0, src: 'assets/sprites/kael_2h_04.webp' },
        { w: 181, h: 158, anchorX: 82.5,  hurtL: 27.0, hurtR: 24.0, hurtH: 152.0, swMinX: -74.5,  swMaxX: 98.5,  swZ: 54.0, src: 'assets/sprites/kael_2h_05.webp' },
        { w: 227, h: 178, anchorX: 86.6,  hurtL: 27.0, hurtR: 24.0, hurtH: 168.0, swMinX: -78.6,  swMaxX: 140.4, swZ: 150.0, src: 'assets/sprites/kael_2h_06.webp' }
      ]
    },
    silas: {
      nativeFacing: 1,
      frames: [
        { w: 129, h: 166, anchorX: 58.1, hurtL: 25.0, hurtR: 25.0, hurtH: 157.7, swMinX: -50.1, swMaxX: 66.9,  swZ: 156.0, src: 'assets/sprites/silas_00.webp' },
        { w: 170, h: 160, anchorX: 95.2, hurtL: 25.0, hurtR: 25.0, hurtH: 152.0, swMinX: -87.2, swMaxX: 70.8,  swZ: 150.4, src: 'assets/sprites/silas_01.webp' },
        { w: 154, h: 160, anchorX: 83.2, hurtL: 25.0, hurtR: 25.0, hurtH: 152.0, swMinX: -75.2, swMaxX: 66.8,  swZ: 150.4, src: 'assets/sprites/silas_02.webp' },
        { w: 161, h: 156, anchorX: 77.3, hurtL: 25.0, hurtR: 25.0, hurtH: 148.2, swMinX: -69.3, swMaxX: 79.7,  swZ: 146.6, src: 'assets/sprites/silas_03.webp' },
        { w: 142, h: 160, anchorX: 62.5, hurtL: 25.0, hurtR: 25.0, hurtH: 152.0, swMinX: -54.5, swMaxX: 75.5,  swZ: 150.4, src: 'assets/sprites/silas_04.webp' },
        { w: 210, h: 150, anchorX: 98.7, hurtL: 25.0, hurtR: 25.0, hurtH: 142.5, swMinX: -90.7, swMaxX: 107.3, swZ: 141.0, src: 'assets/sprites/silas_05.webp' },
        { w: 152, h: 164, anchorX: 76.0, hurtL: 25.0, hurtR: 25.0, hurtH: 155.8, swMinX: -68.0, swMaxX: 72.0,  swZ: 154.2, src: 'assets/sprites/silas_06.webp' },
        { w: 219, h: 138, anchorX: 113.9, hurtL: 25.0, hurtR: 25.0, hurtH: 131.1, swMinX: -105.9, swMaxX: 101.1, swZ: 129.7, src: 'assets/sprites/silas_07.webp' },
        { w: 149, h: 162, anchorX: 74.5, hurtL: 25.0, hurtR: 25.0, hurtH: 153.9, swMinX: -66.5, swMaxX: 70.5,  swZ: 152.3, src: 'assets/sprites/silas_08.webp' }
      ]
    },
    rohan: {
      nativeFacing: 1,
      frames: [
        { w: 124, h: 170, anchorX: 60.8,  hurtL: 26.0, hurtR: 26.0, hurtH: 159.8, swMinX: -52.8,  swMaxX: 59.2,  swZ: 159.8, src: 'assets/sprites/rohan_00.webp' },
        { w: 138, h: 170, anchorX: 67.6,  hurtL: 26.0, hurtR: 26.0, hurtH: 159.8, swMinX: -59.6,  swMaxX: 66.4,  swZ: 159.8, src: 'assets/sprites/rohan_01.webp' },
        { w: 133, h: 184, anchorX: 66.5,  hurtL: 26.0, hurtR: 26.0, hurtH: 164.0, swMinX: -58.5,  swMaxX: 62.5,  swZ: 173.0, src: 'assets/sprites/rohan_02.webp' },
        { w: 203, h: 160, anchorX: 113.7, hurtL: 26.0, hurtR: 26.0, hurtH: 150.4, swMinX: -105.7, swMaxX: 85.3,  swZ: 150.4, src: 'assets/sprites/rohan_03.webp' },
        { w: 234, h: 166, anchorX: 85.4,  hurtL: 26.0, hurtR: 26.0, hurtH: 156.0, swMinX: -77.4,  swMaxX: 144.6, swZ: 156.0, src: 'assets/sprites/rohan_04.webp' },
        { w: 224, h: 164, anchorX: 116.5, hurtL: 26.0, hurtR: 26.0, hurtH: 154.2, swMinX: -108.5, swMaxX: 103.5, swZ: 154.2, src: 'assets/sprites/rohan_05.webp' },
        { w: 222, h: 160, anchorX: 84.4,  hurtL: 26.0, hurtR: 26.0, hurtH: 150.4, swMinX: -76.4,  swMaxX: 133.6, swZ: 150.4, src: 'assets/sprites/rohan_06.webp' },
        { w: 152, h: 204, anchorX: 83.6,  hurtL: 26.0, hurtR: 26.0, hurtH: 164.0, swMinX: -75.6,  swMaxX: 64.4,  swZ: 191.8, src: 'assets/sprites/rohan_07.webp' },
        { w: 151, h: 168, anchorX: 75.5,  hurtL: 26.0, hurtR: 26.0, hurtH: 157.9, swMinX: -67.5,  swMaxX: 71.5,  swZ: 157.9, src: 'assets/sprites/rohan_08.webp' }
      ]
    },
    markus: {
      nativeFacing: 1,
      frames: [
        { w: 143, h: 140, anchorX: 62.9,  hurtL: 30.0, hurtR: 30.0, hurtH: 131.6, swMinX: -54.9, swMaxX: 76.1,  swZ: 131.6, src: 'assets/sprites/markus_00.webp' },
        { w: 161, h: 138, anchorX: 74.1,  hurtL: 30.0, hurtR: 30.0, hurtH: 129.7, swMinX: -66.1, swMaxX: 82.9,  swZ: 129.7, src: 'assets/sprites/markus_01.webp' },
        { w: 145, h: 186, anchorX: 72.5,  hurtL: 30.0, hurtR: 30.0, hurtH: 140.0, swMinX: -64.5, swMaxX: 68.5,  swZ: 174.8, src: 'assets/sprites/markus_02.webp' },
        { w: 200, h: 134, anchorX: 88.0,  hurtL: 30.0, hurtR: 30.0, hurtH: 126.0, swMinX: -80.0, swMaxX: 108.0, swZ: 126.0, src: 'assets/sprites/markus_03.webp' },
        { w: 195, h: 136, anchorX: 74.1,  hurtL: 30.0, hurtR: 30.0, hurtH: 127.8, swMinX: -66.1, swMaxX: 116.9, swZ: 127.8, src: 'assets/sprites/markus_04.webp' },
        { w: 145, h: 142, anchorX: 63.8,  hurtL: 30.0, hurtR: 30.0, hurtH: 133.5, swMinX: -55.8, swMaxX: 77.2,  swZ: 133.5, src: 'assets/sprites/markus_05.webp' },
        { w: 169, h: 152, anchorX: 103.1, hurtL: 30.0, hurtR: 30.0, hurtH: 142.9, swMinX: -95.1, swMaxX: 61.9,  swZ: 142.9, src: 'assets/sprites/markus_06.webp' }
      ]
    },
    darius: {
      nativeFacing: 1,
      frames: [
        { w: 115, h: 168, anchorX: 58.6, hurtL: 24.0, hurtR: 24.0, hurtH: 157.9, swMinX: -50.6, swMaxX: 52.4, swZ: 157.9, src: 'assets/sprites/darius_00.webp' },
        { w: 160, h: 152, anchorX: 84.8, hurtL: 24.0, hurtR: 24.0, hurtH: 142.9, swMinX: -76.8, swMaxX: 71.2, swZ: 142.9, src: 'assets/sprites/darius_01.webp' },
        { w: 167, h: 166, anchorX: 80.2, hurtL: 24.0, hurtR: 24.0, hurtH: 156.0, swMinX: -72.2, swMaxX: 82.8, swZ: 156.0, src: 'assets/sprites/darius_02.webp' },
        { w: 199, h: 156, anchorX: 99.5, hurtL: 24.0, hurtR: 24.0, hurtH: 146.6, swMinX: -91.5, swMaxX: 95.5, swZ: 146.6, src: 'assets/sprites/darius_03.webp' },
        { w: 145, h: 164, anchorX: 75.4, hurtL: 24.0, hurtR: 24.0, hurtH: 154.2, swMinX: -67.4, swMaxX: 65.6, swZ: 154.2, src: 'assets/sprites/darius_04.webp' },
        { w: 150, h: 164, anchorX: 76.5, hurtL: 24.0, hurtR: 24.0, hurtH: 154.2, swMinX: -68.5, swMaxX: 69.5, swZ: 154.2, src: 'assets/sprites/darius_05.webp' }
      ]
    },
    corbin: {
      nativeFacing: 1,
      frames: [
        { w: 122, h: 168, anchorX: 58.6,  hurtL: 26.0, hurtR: 26.0, hurtH: 157.9, swMinX: -50.6,  swMaxX: 59.4,  swZ: 157.9, src: 'assets/sprites/corbin_00.webp' },
        { w: 154, h: 164, anchorX: 77.0,  hurtL: 26.0, hurtR: 26.0, hurtH: 154.2, swMinX: -69.0,  swMaxX: 73.0,  swZ: 154.2, src: 'assets/sprites/corbin_01.webp' },
        { w: 215, h: 168, anchorX: 101.0, hurtL: 26.0, hurtR: 26.0, hurtH: 157.9, swMinX: -93.0,  swMaxX: 110.0, swZ: 157.9, src: 'assets/sprites/corbin_02.webp' },
        { w: 253, h: 152, anchorX: 124.0, hurtL: 26.0, hurtR: 26.0, hurtH: 142.9, swMinX: -116.0, swMaxX: 125.0, swZ: 142.9, src: 'assets/sprites/corbin_03.webp' },
        { w: 205, h: 204, anchorX: 82.0,  hurtL: 26.0, hurtR: 26.0, hurtH: 164.0, swMinX: -74.0,  swMaxX: 119.0, swZ: 191.8, src: 'assets/sprites/corbin_04.webp' },
        { w: 153, h: 164, anchorX: 70.4,  hurtL: 26.0, hurtR: 26.0, hurtH: 154.2, swMinX: -62.4,  swMaxX: 78.6,  swZ: 154.2, src: 'assets/sprites/corbin_05.webp' }
      ]
    },
    scout: {
      nativeFacing: 1,
      frames: [
        { w: 127, h: 170, anchorX: 68.6,  hurtL: 26.0, hurtR: 26.0, hurtH: 159.8, swMinX: -60.6,  swMaxX: 54.4,  swZ: 159.8, src: 'assets/sprites/scout_00.webp' },
        { w: 251, h: 152, anchorX: 140.6, hurtL: 26.0, hurtR: 26.0, hurtH: 142.9, swMinX: -132.6, swMaxX: 106.4, swZ: 142.9, src: 'assets/sprites/scout_01.webp' }
      ]
    },
    crossbow: {
      nativeFacing: 1,
      frames: [
        { w: 107, h: 182, anchorX: 47.1,  hurtL: 25.0, hurtR: 25.0, hurtH: 171.1, swMinX: -39.1,  swMaxX: 55.9,  swZ: 171.1, src: 'assets/sprites/crossbow_00.webp' },
        { w: 155, h: 176, anchorX: 58.9,  hurtL: 25.0, hurtR: 25.0, hurtH: 165.4, swMinX: -50.9,  swMaxX: 92.1,  swZ: 165.4, src: 'assets/sprites/crossbow_01.webp' }
      ]
    },
    trapper: {
      nativeFacing: 1,
      frames: [
        { w: 166, h: 195, anchorX: 74.7,  hurtL: 30.0, hurtR: 30.0, hurtH: 175.0, swMinX: -66.7,  swMaxX: 87.3,  swZ: 183.3, src: 'assets/sprites/trapper_00.webp' },
        { w: 252, h: 172, anchorX: 115.9, hurtL: 30.0, hurtR: 30.0, hurtH: 161.7, swMinX: -107.9, swMaxX: 132.1, swZ: 161.7, src: 'assets/sprites/trapper_01.webp' }
      ]
    },
    shield: {
      nativeFacing: 1,
      frames: [
        { w: 146, h: 228, anchorX: 73.0,  hurtL: 28.0, hurtR: 28.0, hurtH: 175.0, swMinX: -65.0,  swMaxX: 69.0,  swZ: 214.3, src: 'assets/sprites/shield_00.webp' },
        { w: 295, h: 156, anchorX: 118.0, hurtL: 28.0, hurtR: 28.0, hurtH: 146.6, swMinX: -110.0, swMaxX: 173.0, swZ: 146.6, src: 'assets/sprites/shield_01.webp' }
      ]
    }
  };

  // Future-Ready 8-Head-Tall HD 2D Horizontal Strip Spec (512x512, Foot Anchor X=50% Y=88%)
  // enabled: false by default => zero 404 requests until hd8 .webp sheets are placed in assets/sprites/hd8/
  const HD8_CFG = {
    mode: 'auto', // 'auto' | 'legacy'
    cellSize: 512,
    anchorX: 0.50,
    anchorY: 0.88,
    visualScale: 0.48
  };

  const HD8_SPRITES_DEF = {
    kael: {
      enabled: false,
      nativeFacing: 1,
      cellSize: 512,
      anchorX: 0.50,
      anchorY: 0.88,
      visualScale: 0.48,
      sheets: {
        idle:       { src: 'assets/sprites/hd8/kael_idle.webp',       frames: 4, enabled: false },
        walk:       { src: 'assets/sprites/hd8/kael_walk.webp',       frames: 6, enabled: false },
        dash:       { src: 'assets/sprites/hd8/kael_dash.webp',       frames: 6, enabled: false },
        guard:      { src: 'assets/sprites/hd8/kael_guard.webp',      frames: 4, enabled: false },
        atk_combo:  { src: 'assets/sprites/hd8/kael_atk_combo.webp',  frames: 6, enabled: false },
        atk_heavy:  { src: 'assets/sprites/hd8/kael_atk_heavy.webp',  frames: 6, enabled: false },
        skill_rush: { src: 'assets/sprites/hd8/kael_skill_rush.webp', frames: 4, enabled: false },
        skill_slam: { src: 'assets/sprites/hd8/kael_skill_slam.webp', frames: 4, enabled: false },
        hurt_down:  { src: 'assets/sprites/hd8/kael_hurt_down.webp',  frames: 4, enabled: false },
        awake:      { src: 'assets/sprites/hd8/kael_awake.webp',      frames: 4, enabled: false }
      }
    }
  };

  // Data-Driven Frame Timelines (Smear frames 12/16/23 strictly excluded!)
  // New sprites: 30..35=run, 36..40=1H(prep/down/horiz/lunge/up), 41..43=2H(sweep/slam/mid), 44..45=hurt, 46..48=2H(overhead/drag/scoop)
  const KAEL_TIMELINES = {
    legacy: {
      combo1: [36, 38, 38, 38, 38],
      combo2: [37, 40, 40, 40, 40],
      combo3: [36, 39, 39, 39, 39, 39],
      combo4: [40, 38, 38, 38, 38, 38],
      combo5: [20, 39, 39, 39, 39, 38],
      heavy1: [11, 11, 11, 41, 41, 41, 41],
      heavy2: [46, 46, 46, 42, 42, 42, 24],
      heavy_fin_slam: [46, 46, 46, 42, 42, 42, 25],
      heavy_fin_sweep: [11, 11, 43, 41, 41, 41, 41],
      skill_ripper_A: [47, 47, 47, 47, 48, 48],
      skill_ripper_B: [47, 47, 47, 48, 48, 48],
      skill_whirl: [26, 11, 41, 41, 48, 48, 42],
      skill_guillotine_release: [46, 42, 42, 42, 25, 25],
      skill_counter_riposte: [10, 48, 48, 42, 42],
      skill_shadow: [36, 38, 38, 37, 37],
      skill_shatter: [46, 46, 29, 42, 42, 25, 25],
      skill_wave: [36, 38, 38, 40, 40],
      skill_cross: [37, 37, 40, 40, 38],
      skill_wolf_dash: [36, 39, 39, 39, 38],
      flurryCycle: [37, 38, 40, 39, 37, 38, 40, 39, 40],
      awakeMoonCycle: [37, 38, 39, 40, 37, 38, 39, 40],
      awakeSkyPrep: [46, 46, 46],
      awakeSkyDrop: [29, 42, 25, 25, 25]
    },
    hd8: {
      combo1: { sheet: 'atk_combo', seq: [0, 1, 2] },
      combo2: { sheet: 'atk_combo', seq: [3, 4, 5] },
      combo3: { sheet: 'atk_heavy', seq: [1, 2, 3, 4] },
      combo4: { sheet: 'skill_slam', seq: [0, 1, 2, 3] },
      combo5: { sheet: 'skill_rush', seq: [0, 1, 2, 3] },
      combo1_1h: { sheet: 'atk_1h', fallback: 'atk_combo', seq: [0, 1, 2] },
      combo2_1h: { sheet: 'atk_1h', fallback: 'atk_combo', seq: [3, 4, 5] },
      combo3_1h: { sheet: 'rush_1h', fallback: 'atk_combo', seq: [0, 1, 2, 3] },
      combo4_1h: { sheet: 'rush_1h', fallback: 'skill_rush', seq: [1, 2, 3, 3] },
      combo5_1h: { sheet: 'rush_1h', fallback: 'skill_rush', seq: [0, 1, 2, 3] },
      skill_upper_A: { sheet: 'atk_heavy', seq: [0, 1, 2, 3] },
      skill_whirl: { sheet: 'atk_heavy', seq: [0, 1, 2, 3, 4, 5] },
      skill_impale: { sheet: 'skill_rush', seq: [0, 1, 2, 3] },
      skill_pull: { sheet: 'atk_heavy', seq: [0, 2, 3, 4] },
      skill_shadow: { sheet: 'rush_1h', fallback: 'skill_rush', seq: [0, 1, 2, 3] },
      skill_shatter: { sheet: 'skill_slam', seq: [0, 1, 2, 3] },
      skill_wave: { sheet: 'atk_1h', fallback: 'atk_combo', seq: [0, 1, 2, 3] },
      skill_cross: { sheet: 'atk_1h', fallback: 'atk_combo', seq: [1, 2, 4, 5] },
      skill_wolf_dash: { sheet: 'rush_1h', fallback: 'skill_rush', seq: [1, 2, 3, 2] },
      stance_swap: { sheet: 'guard_front', fallback: 'guard', seq: [0, 1] },
      awakeSky: { sheet: 'awake', seq: [0, 1, 2, 3] }
    }
  };

  function pickFrame(seq, prog) {
    const idx = Math.min(seq.length - 1, Math.max(0, Math.floor(prog * seq.length)));
    return seq[idx];
  }

  function resolveLegacyFrameIndex(f, isPlayer) {
    if (!isPlayer) {
      if (f.type === 'silas') {
        if (f.state === 'hurt' || f.state === 'air' || f.state === 'down' || f.state === 'dead') return 8;
        if (f.state === 'move') return (Math.floor((f.animT || 0) * 8.5) % 2 === 0) ? 1 : 2;
        if (f.state === 'windup') return f.atkVariant === 1 ? 0 : (f.atkVariant === 2 ? 6 : 3);
        if (f.state === 'atk') {
          if (f.atkVariant === 1) return 5;
          if (f.atkVariant === 2) return 6;
          if (f.atkVariant === 3) return 7;
          return 4;
        }
      }
      if (f.type === 'rohan') {
        if (f.state === 'hurt' || f.state === 'air' || f.state === 'down' || f.state === 'dead') return 8;
        if (f.state === 'guard') return 2;
        if (f.state === 'move') return (Math.floor((f.animT || 0) * 5.2) % 2 === 0) ? 1 : 0;
        if (f.state === 'windup') {
          if ((f.phase || 1) >= 2 || f.atkVariant >= 3) return 7;
          return f.atkVariant === 0 ? 2 : 0;
        }
        if (f.state === 'atk') {
          if (f.atkVariant === 0) return 3;
          if (f.atkVariant === 1) return 4;
          if (f.atkVariant === 2) return 5;
          return 6;
        }
      }
      if (f.type === 'markus') {
        if (f.state === 'hurt' || f.state === 'air' || f.state === 'down' || f.state === 'dead') return 6;
        if (f.state === 'move') return (Math.floor((f.animT || 0) * 5.0) % 2 === 0) ? 1 : 0;
        if (f.state === 'windup') return f.atkVariant === 2 ? 5 : 2;
        if (f.state === 'atk') {
          if (f.atkVariant === 1) return 4;
          if (f.atkVariant === 2) return 5;
          return 3;
        }
      }
      if (f.type === 'darius') {
        if (f.state === 'hurt' || f.state === 'down' || f.state === 'dead') return 5;
        if (f.state === 'air' || f.state === 'dodge') return 4;
        if (f.state === 'move') return (Math.floor((f.animT || 0) * 6.5) % 2 === 0) ? 1 : 0;
        if (f.state === 'windup') return f.atkVariant === 1 ? 1 : 0;
        if (f.state === 'atk') {
          if (f.atkVariant === 1) return 3;
          if (f.atkVariant === 2) return 4;
          return 2;
        }
      }
      if (f.type === 'corbin') {
        if (f.state === 'hurt' || f.state === 'air' || f.state === 'down' || f.state === 'dead') return 5;
        if (f.state === 'move') return (Math.floor((f.animT || 0) * 6.0) % 2 === 0) ? 1 : 0;
        if (f.state === 'windup') return f.atkVariant === 0 ? 2 : 1;
        if (f.state === 'atk') {
          if (f.atkVariant === 0) return 2;
          if (f.atkVariant === 2) return 4;
          return 3;
        }
      }
      if (f.type === 'crossbow') {
        return (f.state === 'windup' || f.state === 'atk') ? 1 : 0;
      }
      if (f.type === 'scout' || f.type === 'trapper' || f.type === 'shield') {
        return f.state === 'atk' ? 1 : 0;
      }
      return 0;
    }
    const tl = KAEL_TIMELINES.legacy;
    if (f.state === 'idle') return (Math.floor(f.animT * 3.2) % 2 === 0) ? 0 : 1;
    if (f.shoulderPoseTimer > 0) return 20;
    if (f.dashBrakeTimer > 0 && f.state === 'idle') return 8;
    if (f.state === 'move') return 30 + (Math.floor((f.walkDist || 0) / 32) % 6);
    if (f.state === 'dash') return 30 + (Math.floor((f.dashTime || 0) * 13.5) % 6);
    if (f.state === 'dodge' || f.state === 'quickstand') return 8;
    if (f.state === 'guard') return 9;
    if (f.state === 'parryWin') return 10;
    if (f.state === 'hurt') return f.hurtHeavy ? 45 : 44;
    if (f.state === 'down' || f.state === 'air') return 45;

    const prog = Math.min(0.999, Math.max(0, 1 - (f.stateTimer / Math.max(0.05, f.stateTotal))));
    if (f.state === 'atk') {
      const seq = tl['combo' + f.comboStep] || tl.combo1;
      return pickFrame(seq, prog);
    }
    if (f.state === 'heavy') {
      const key = f.heavyKind || (f.heavyStep === 2 ? 'heavy2' : 'heavy1');
      const seq = tl[key] || tl.heavy1;
      return pickFrame(seq, prog);
    }
    if (f.state === 'skill_ripper') return f.ripperFinished ? 48 : 47;
    if (f.state === 'skill_whirl') {
      if (f.whirlTick === 3) return prog < 0.78 ? 46 : 42;
      return f.whirlTick <= 1 ? (prog < 0.20 ? 11 : 41) : (prog < 0.45 ? 43 : 48);
    }
    if (f.state === 'skill_guillotine') {
      if (!f.guillotineReleased) return 46;
      const rProg = Math.min(0.999, Math.max(0, 1 - (f.stateTimer / Math.max(0.05, f.guillotineReleaseDur || 0.34))));
      return pickFrame(tl.skill_guillotine_release, rProg);
    }
    if (f.state === 'skill_counter') {
      if (!f.counterTriggered) return 9;
      const cProg = Math.min(0.999, Math.max(0, 1 - (f.stateTimer / Math.max(0.05, f.counterReleaseDur || 0.32))));
      return pickFrame(tl.skill_counter_riposte, cProg);
    }
    if (f.state === 'skill_wolf_prep') return 36;
    if (f.state === 'skill_wolf_dash') return pickFrame(tl.skill_wolf_dash, prog);
    if (f.state === 'skill_flurry') {
      const maxH = f.activePerk === 'B' ? 9 : 7;
      if (f.skillStep <= maxH) return tl.flurryCycle[(Math.max(1, f.skillStep) - 1) % tl.flurryCycle.length];
      if (f.skillStep === maxH + 1) return f.skillApexPause > 0 ? 46 : 29;
      return 25;
    }
    if (f.state === 'awakening') {
      if (f.awakeType === 'awake_guillotine') {
        if (!f.skySwordDropped) return pickFrame(tl.awakeSkyPrep, Math.min(0.999, prog * 2.5));
        const dProg = Math.min(0.999, Math.max(0, (prog - 0.30) / 0.70));
        return pickFrame(tl.awakeSkyDrop, dProg);
      }
      if (f.awakeSheathed) return f.awakeDetonated ? 0 : 9;
      return tl.awakeMoonCycle[(Math.max(1, f.awakePhase || 1) - 1) % tl.awakeMoonCycle.length];
    }
    if (tl[f.state]) return pickFrame(tl[f.state], prog);
    return 0;
  }

  function resolveHd8Motion(f) {
    const tl = KAEL_TIMELINES.hd8;
    const is1h = f.stance !== '2h';
    if (f.shoulderPoseTimer > 0) return { sheet: 'guard_front', fallback: 'guard', idx: 1 };
    if (f.dashBrakeTimer > 0 && f.state === 'idle') return { sheet: is1h ? 'dash_1h' : 'dash', fallback: 'dash', idx: 5 };
    if (f.state === 'idle') return { sheet: is1h ? 'idle_1h' : 'idle', fallback: 'idle', idx: Math.floor(f.animT * 6.0) % 4 };
    if (f.state === 'move') return { sheet: is1h ? 'walk_1h' : 'walk', fallback: 'walk', idx: Math.floor((f.walkDist || 0) / 28) % 6 };
    if (f.state === 'dash') return { sheet: is1h ? 'dash_1h' : 'dash', fallback: 'dash', idx: Math.floor((f.dashTime || 0) * 12.5) % 5 };
    if (f.state === 'dodge' || f.state === 'quickstand') return { sheet: is1h ? 'dash_1h' : 'dash', fallback: 'dash', idx: 5 };
    if (f.state === 'guard') return { sheet: 'guard_front', fallback: 'guard', idx: 0 };
    if (f.state === 'parryWin') return { sheet: 'guard_front', fallback: 'guard', idx: 1 };
    if (f.state === 'hurt') return { sheet: 'hurt_down', idx: 0 };
    if (f.state === 'air') return { sheet: 'hurt_down', idx: 1 };
    if (f.state === 'down') return { sheet: 'hurt_down', idx: 2 };
    if (f.state === 'dead') return { sheet: 'hurt_down', idx: 3 };

    const prog = Math.min(0.999, Math.max(0, 1 - (f.stateTimer / Math.max(0.05, f.stateTotal))));
    if (f.state === 'stance_swap') return { sheet: 'guard_front', fallback: 'guard', idx: pickFrame([0, 1], prog) };
    if (f.state === 'stance_slash') {
      return is1h
        ? { sheet: 'rush_1h', fallback: 'skill_rush', idx: pickFrame([0, 1, 2, 3], prog) }
        : { sheet: 'atk_heavy', fallback: 'atk_combo', idx: pickFrame([0, 1, 2, 3], prog) };
    }
    if (f.state === 'atk') {
      const key = is1h ? ('combo' + f.comboStep + '_1h') : ('combo' + f.comboStep);
      const m = tl[key] || (is1h ? tl.combo1_1h : tl.combo1);
      return { sheet: m.sheet, fallback: m.fallback || 'atk_combo', idx: pickFrame(m.seq, prog) };
    }
    if (f.state === 'skill_upper') {
      if (f.activePerk === 'B') {
        return prog < 0.55
          ? { sheet: 'atk_heavy', idx: pickFrame([0, 1, 2], prog / 0.55) }
          : { sheet: 'skill_slam', idx: pickFrame([1, 2, 3], (prog - 0.55) / 0.45) };
      }
      return { sheet: 'atk_heavy', idx: pickFrame(tl.skill_upper_A.seq, prog) };
    }
    if (f.state === 'skill_whirl') return { sheet: 'atk_heavy', idx: Math.floor(f.animT * 16) % 6 };
    if (f.state === 'skill_impale') return { sheet: 'skill_rush', idx: pickFrame([0, 1, 2, 3], prog) };
    if (f.state === 'skill_wolf_prep') return { sheet: 'rush_1h', fallback: 'skill_rush', idx: 0 };
    if (f.state === 'skill_flurry') {
      const maxH = f.activePerk === 'B' ? 9 : 7;
      if (f.skillStep <= maxH) return { sheet: 'atk_1h', fallback: 'atk_combo', idx: (Math.max(1, f.skillStep) - 1) % 6 };
      if (f.skillStep === maxH + 1) return { sheet: 'skill_slam', idx: f.skillApexPause > 0 ? 0 : (f.z > 65 ? 1 : 2) };
      return { sheet: 'skill_slam', idx: 3 };
    }
    if (f.state === 'awakening') {
      if (f.awakeType === 'awake_guillotine') return { sheet: 'awake', idx: pickFrame(tl.awakeSky.seq, prog) };
      if (f.awakeSheathed) return { sheet: 'awake', idx: f.awakeDetonated ? 3 : 2 };
      return { sheet: 'atk_1h', fallback: 'awake', idx: (f.awakePhase || 0) % 4 };
    }
    if (tl[f.state]) return { sheet: tl[f.state].sheet, fallback: tl[f.state].fallback || 'idle', idx: pickFrame(tl[f.state].seq, prog) };
    return { sheet: is1h ? 'idle_1h' : 'idle', fallback: 'idle', idx: 0 };
  }

  KAEL.DATA_ANIM = {
    PORTRAITS,
    SKL_ICONS,
    VFX_CELL,
    VFX_ASSETS,
    BG_ASSETS,
    PIXEL_SPRITES_DEF,
    HD8_CFG,
    HD8_SPRITES_DEF,
    KAEL_TIMELINES,
    resolveLegacyFrameIndex,
    resolveHd8Motion
  };
})(window);
