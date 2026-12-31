/* =========================================================================
 * KAEL.DATA_STAGE1 — World Bounds, Enemy Archetypes, Training & Stage 1 ZONE 1
 * Chat-App Friendly No-Build Module | window.KAEL namespace
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const WORLD = {
    BG_TILE_W: 1280,
    BG_TILE_H: 720,
    CAM_CENTER_Y: 468,
    BASE_VH: 490,
    Z_MIN: 442,
    Z_MAX: 656,
    GRAVITY: 2150
  };

  const ENEMY_DEFS = {
    scout: {
      name: '사냥꾼 추적수', hp: 82, spd: 195, dmg: 11, silver: 7,
      isBoss: false, isMini: false, atkRange: 92, atkWindup: 0.38, atkCd: 1.35, hasShield: false
    },
    crossbow: {
      name: '길드 석궁수', hp: 66, spd: 145, dmg: 13, silver: 9,
      isBoss: false, isMini: false, atkRange: 530, atkWindup: 0.65, atkCd: 2.3, hasShield: false
    },
    trapper: {
      name: '포획조 도끼수', hp: 118, spd: 155, dmg: 16, silver: 12,
      isBoss: false, isMini: false, atkRange: 106, atkWindup: 0.50, atkCd: 1.75, hasShield: false, superArmor: true
    },
    shield: {
      name: '단속대 중갑 방패병', hp: 135, spd: 125, dmg: 16, silver: 14,
      isBoss: false, isMini: false, atkRange: 104, atkWindup: 0.52, atkCd: 1.85, hasShield: true, shieldBroken: 0, superArmor: true
    },
    silas: {
      name: '실라스 밀 · 사냥꾼 길드 대장', hp: 440, spd: 245, dmg: 16, silver: 45,
      isBoss: true, isMini: false, portrait: 'silas', atkRange: 460, atkWindup: 0.45, atkCd: 1.35, hasShield: false, phase: 1
    }
  };

  const TRAINING_CONFIG = {
    title: '연습장 · 검술 연계 & 광원·이펙트 테스트',
    worldW: 1480,
    lockMinX: 0,
    lockMaxX: 1480,
    playerX: 300,
    playerY: 555,
    props: [
      { kind: 'oil', x: 740, y: 505, loot: 'silver' },
      { kind: 'crate', x: 1120, y: 470, loot: 'supply' },
      { kind: 'barrel', x: 1220, y: 615, loot: 'silver' }
    ],
    dummies: [
      { type: 'scout', x: 710, y: 545, hp: 280 },
      { type: 'trapper', x: 840, y: 608, hp: 280 },
      { type: 'shield', x: 980, y: 515, hp: 280 },
      { type: 'crossbow', x: 1165, y: 575, hp: 260 }
    ]
  };

  const ZONE1_CONFIG = {
    title: 'ZONE 1 · 아르벤 객잔 앞 빗속 골목',
    worldW: 2400,
    playerX: 210,
    playerY: 555,
    props: [
      { kind: 'crate', x: 600, y: 466, loot: 'supply' },
      { kind: 'barrel', x: 1150, y: 622, loot: 'silver' },
      { kind: 'oil', x: 1520, y: 535, loot: 'silver' },
      { kind: 'crate', x: 2140, y: 468, loot: 'supply' }
    ],
    waves: {
      1: {
        lockMinX: 0,
        lockMaxX: 1280,
        toast: 'WAVE 1 — 질주 충돌(강행 돌파)과 질주 관통으로 적 전열을 돌파하세요.',
        spawns: [
          { type: 'scout', x: 880, y: 485 },
          { type: 'scout', x: 990, y: 560 },
          { type: 'scout', x: 1100, y: 625 },
          { type: 'crossbow', x: 1210, y: 520 }
        ],
        reinforceAtAlive: 2,
        reinforceToast: '사냥꾼 길드 증원 합류 (+2)',
        reinforcements: [
          { type: 'scout', x: 1230, y: 505 },
          { type: 'trapper', x: 1240, y: 605 }
        ]
      },
      2: {
        lockMinX: 960,
        lockMaxX: 2400,
        triggerX: 1360,
        toast: 'WAVE 2 — 화약통을 강행 돌파나 검기로 밀어 적 무리를 제압하세요.',
        spawns: [
          { type: 'scout', x: 2080, y: 478 },
          { type: 'trapper', x: 2180, y: 545 },
          { type: 'scout', x: 2250, y: 618 },
          { type: 'crossbow', x: 2330, y: 510 },
          { type: 'scout', x: 1050, y: 585 }
        ],
        reinforceAtAlive: 2,
        reinforceToast: '골목 포획조 증원 출현 (+3)',
        reinforcements: [
          { type: 'trapper', x: 2350, y: 520 },
          { type: 'scout', x: 1010, y: 495 },
          { type: 'crossbow', x: 2360, y: 615 }
        ]
      }
    }
  };

  KAEL.DATA_STAGE1 = {
    WORLD,
    ENEMY_DEFS,
    TRAINING_CONFIG,
    ZONE1_CONFIG
  };
})(window);
