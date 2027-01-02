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
      name: '사냥꾼 추적수', hp: 210, spd: 195, dmg: 11, silver: 7,
      isBoss: false, isMini: false, atkRange: 92, atkWindup: 0.38, atkCd: 1.35, hasShield: false
    },
    crossbow: {
      name: '길드 석궁수', hp: 170, spd: 145, dmg: 13, silver: 9,
      isBoss: false, isMini: false, atkRange: 530, atkWindup: 0.65, atkCd: 2.3, hasShield: false
    },
    trapper: {
      name: '포획조 도끼수', hp: 300, spd: 155, dmg: 16, silver: 12,
      isBoss: false, isMini: false, atkRange: 106, atkWindup: 0.50, atkCd: 1.75, hasShield: false, superArmor: true
    },
    shield: {
      name: '단속대 중갑 방패병', hp: 350, spd: 125, dmg: 16, silver: 14,
      isBoss: false, isMini: false, atkRange: 104, atkWindup: 0.52, atkCd: 1.85, hasShield: true, shieldBroken: 0, superArmor: true
    },
    silas: {
      name: '실라스 밀 · 사냥꾼 길드 대장', hp: 1200, spd: 245, dmg: 15, silver: 45,
      isBoss: true, isMini: false, portrait: 'silas', atkRange: 440, atkWindup: 0.44, atkCd: 1.30,
      hasShield: false, phase: 1, phase2Title: '2페이즈 · 잿빛 밤의 사냥'
    },
    rohan: {
      name: '로한 오르 · 은폐파 수장', hp: 1600, spd: 175, dmg: 18, silver: 60,
      isBoss: true, isMini: false, portrait: 'rohan', atkRange: 135, atkWindup: 0.50, atkCd: 1.48,
      hasShield: true, shieldBroken: 0, superArmor: true, phase: 1, phase2Title: '2페이즈 · 백 년의 철권 (양손 대검)'
    },
    markus: {
      name: '마르쿠스 라르 · 강경파 감독관', hp: 1450, spd: 155, dmg: 20, silver: 55,
      isBoss: true, isMini: false, portrait: 'markus', atkRange: 145, atkWindup: 0.56, atkCd: 1.62,
      hasShield: false, superArmor: true, phase: 1, phase2Title: '2페이즈 · 용광로 과열'
    },
    darius: {
      name: '다리우스 파르 · 독성 공작원', hp: 1150, spd: 260, dmg: 14, silver: 50,
      isBoss: true, isMini: false, portrait: 'darius', atkRange: 380, atkWindup: 0.42, atkCd: 1.25,
      hasShield: false, phase: 1, phase2Title: '2페이즈 · 독안개 침투'
    },
    corbin: {
      name: '코르빈 넬 · 남부 봉쇄 함대장', hp: 1350, spd: 195, dmg: 17, silver: 55,
      isBoss: true, isMini: false, portrait: 'corbin', atkRange: 360, atkWindup: 0.46, atkCd: 1.38,
      hasShield: false, superArmor: true, phase: 1, phase2Title: '2페이즈 · 봉쇄 함대 결전'
    }
  };

  const TRAINING_CONFIG = {
    title: '연습장 · 허수아비 / 5대 보스 전투 테스트',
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
      { type: 'scout', x: 710, y: 545, hp: 800 },
      { type: 'trapper', x: 840, y: 608, hp: 800 },
      { type: 'shield', x: 980, y: 515, hp: 800 },
      { type: 'crossbow', x: 1165, y: 575, hp: 800 }
    ]
  };

  const ZONE1_CONFIG = {
    title: 'STAGE 1 · 아르벤 객잔 앞 빗속 골목',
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
        toast: 'WAVE 1 — 한손 약공(X)으로 균열을 쌓고 양손 강공(D)으로 기폭하세요.',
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
      },
      3: {
        lockMinX: 1120,
        lockMaxX: 2400,
        isBossWave: true,
        forkBefore: true,
        toast: 'STAGE 1 BOSS — 갈림길 결전! 패링과 균열 기폭으로 보스를 제압하세요.',
        spawnsA: [
          { type: 'silas', x: 2160, y: 550 },
          { type: 'scout', x: 2040, y: 485 },
          { type: 'crossbow', x: 2280, y: 615 }
        ],
        spawnsB: [
          { type: 'rohan', x: 2160, y: 550 },
          { type: 'shield', x: 2020, y: 490 },
          { type: 'trapper', x: 2240, y: 615 }
        ]
      }
    }
  };

  const CAMPAIGN_STAGES = {
    1: {
      stage: 1,
      chapterRoman: 'CHAPTER I',
      title: ZONE1_CONFIG.title,
      subtitle: '찬 가을비 내리는 변경 도시 · 구십칠 년 전 봉인 기록 사본의 추적',
      shortName: 'Stage 1 · 아르벤의 밤',
      bgKey: 'arben',
      weather: 'rain',
      weatherLabel: '가을비 · 아르벤 뒷골목',
      palette: 'arben',
      stageHpMult: 0.90,
      stageDmgMult: 0.90,
      unlockTierNote: '기본 4스킬 · 적월 일섬',
      campTip: '철등 산맥에서는 중갑 방패병과 슈퍼아머 보스 마르쿠스가 등장합니다. [단두 강참]·[사각 침투] 편성을 권장합니다.',
      worldW: ZONE1_CONFIG.worldW,
      playerX: ZONE1_CONFIG.playerX,
      playerY: ZONE1_CONFIG.playerY,
      props: ZONE1_CONFIG.props,
      totalWaves: 3,
      waves: ZONE1_CONFIG.waves
    },
    2: {
      stage: 2,
      chapterRoman: 'CHAPTER II',
      title: 'STAGE 2 · 철등 산맥 겨울 우회로',
      subtitle: '눈보라와 용광로 불티가 뒤섞인 채석장 · 강경파 감독관의 저지선',
      shortName: 'Stage 2 · 철등 산맥',
      bgKey: 'iron',
      weather: 'snow',
      weatherLabel: '눈발 · 용광로 불티',
      palette: 'iron',
      stageHpMult: 1.15,
      stageDmgMult: 1.08,
      unlockTierNote: 'Tier 2 해방: 사각 침투 · 파쇄 횡참',
      campTip: '벨문 숲에서는 다리우스·실라스 듀오 보스가 협공합니다. [파쇄 횡참]·[초승 검파]·[지축 파쇄] 광역·견제 조합이 유효합니다.',
      worldW: 2200,
      playerX: 210,
      playerY: 555,
      props: [
        { kind: 'oil', x: 760, y: 515, loot: 'silver' },
        { kind: 'crate', x: 1140, y: 468, loot: 'supply' },
        { kind: 'oil', x: 1640, y: 600, loot: 'silver' }
      ],
      totalWaves: 2,
      waves: {
        1: {
          lockMinX: 0,
          lockMaxX: 1320,
          toast: 'STAGE 2 WAVE 1 — 철등산 강경파 폭파조를 저지하세요.',
          spawns: [
            { type: 'trapper', x: 920, y: 510 },
            { type: 'shield', x: 1050, y: 590 },
            { type: 'crossbow', x: 1210, y: 500 },
            { type: 'scout', x: 1120, y: 630 }
          ],
          reinforceAtAlive: 2,
          reinforceToast: '광산 경비대 증원 (+2)',
          reinforcements: [
            { type: 'trapper', x: 1260, y: 530 },
            { type: 'shield', x: 1270, y: 615 }
          ]
        },
        2: {
          lockMinX: 880,
          lockMaxX: 2200,
          triggerX: 1240,
          isBossWave: true,
          forkBefore: true,
          bossIntroKey: 'markus_start',
          bossClearKey: 'markus_clear',
          toast: 'STAGE 2 BOSS — 강경파 감독관 마르쿠스 라르 출현!',
          spawns: [
            { type: 'markus', x: 1980, y: 555 },
            { type: 'trapper', x: 1850, y: 485 },
            { type: 'crossbow', x: 2080, y: 620 }
          ]
        }
      }
    },
    3: {
      stage: 3,
      chapterRoman: 'CHAPTER III',
      title: 'STAGE 3 · 마르 지하문 & 벨문 숲',
      subtitle: '은빛 달빛과 독안개가 깔린 고목 숲 · 두 그림자의 매복',
      shortName: 'Stage 3 · 벨문 숲',
      bgKey: 'forest',
      weather: 'mist',
      weatherLabel: '숲 안개 · 달빛 낙엽',
      palette: 'forest',
      stageHpMult: 1.38,
      stageDmgMult: 1.18,
      unlockTierNote: 'Tier 3 해방: 초승 검파 · 지축 파쇄 (듀오 보스전 대응)',
      campTip: '최종 결전은 코르빈과 로한 2페이즈 연속 보스전입니다. [철벽 역타]·[철혈 연무]·[천강 양단] 해방 스킬을 반드시 확인하세요.',
      worldW: 2200,
      playerX: 210,
      playerY: 555,
      props: [
        { kind: 'crate', x: 640, y: 472, loot: 'supply' },
        { kind: 'oil', x: 1080, y: 590, loot: 'silver' },
        { kind: 'crate', x: 1580, y: 470, loot: 'supply' }
      ],
      totalWaves: 2,
      waves: {
        1: {
          lockMinX: 0,
          lockMaxX: 1320,
          toast: 'STAGE 3 WAVE 1 — 벨문 숲 방화조와 매복 정찰대를 돌파하세요.',
          spawns: [
            { type: 'scout', x: 880, y: 495 },
            { type: 'crossbow', x: 1060, y: 525 },
            { type: 'trapper', x: 1010, y: 620 },
            { type: 'crossbow', x: 1220, y: 595 }
          ],
          reinforceAtAlive: 2,
          reinforceToast: '지하문 매복조 추가 투입 (+2)',
          reinforcements: [
            { type: 'scout', x: 1250, y: 490 },
            { type: 'trapper', x: 1260, y: 615 }
          ]
        },
        2: {
          lockMinX: 880,
          lockMaxX: 2200,
          triggerX: 1240,
          isBossWave: true,
          forkBefore: true,
          bossIntroKey: 'duo_start',
          bossClearKey: 'duo_clear',
          toast: 'STAGE 3 BOSS — 다리우스 파르 & 실라스 밀 협공!',
          spawns: [
            { type: 'darius', x: 1920, y: 515 },
            { type: 'silas', x: 2050, y: 605 }
          ]
        }
      }
    },
    4: {
      stage: 4,
      chapterRoman: 'FINAL CHAPTER',
      title: 'STAGE 4 · 남부 항구 & 중앙 의회 대광장',
      subtitle: '폭풍우 치는 봉쇄 항구와 백 년의 심판대 · 저울의 최종 결단',
      shortName: 'Stage 4 · 왕도 결전',
      bgKey: 'harbor',
      weather: 'storm',
      weatherLabel: '폭풍우 · 원거리 번개',
      palette: 'arben',
      stageHpMult: 1.62,
      stageDmgMult: 1.28,
      unlockTierNote: 'Tier 4 완전 해방: 철혈 연무 · 철벽 역타 · 천강 양단',
      campTip: '',
      worldW: 2300,
      playerX: 210,
      playerY: 555,
      props: [
        { kind: 'oil', x: 840, y: 585, loot: 'silver' },
        { kind: 'crate', x: 1220, y: 470, loot: 'supply' },
        { kind: 'crate', x: 1740, y: 470, loot: 'supply' }
      ],
      totalWaves: 2,
      waves: {
        1: {
          lockMinX: 0,
          lockMaxX: 1360,
          isBossWave: true,
          toast: 'STAGE 4 WAVE 1 — 남부 항구 봉쇄 함대장 코르빈 넬 돌파!',
          spawns: [
            { type: 'corbin', x: 1120, y: 555 },
            { type: 'shield', x: 980, y: 490 },
            { type: 'crossbow', x: 1250, y: 615 }
          ]
        },
        2: {
          lockMinX: 940,
          lockMaxX: 2300,
          triggerX: 1320,
          isBossWave: true,
          forkBefore: true,
          finalBoss: true,
          toast: 'FINAL BOSS — 은폐파 수장 로한 오르 최후 결전!',
          spawns: [
            { type: 'rohan', x: 2060, y: 555 },
            { type: 'shield', x: 1910, y: 485 }
          ]
        }
      }
    }
  };

  const LS_DIFF_KEY = 'kael_diff_v070';
  const DIFFICULTY_ORDER = ['novice', 'veteran', 'captain', 'lonewolf'];
  const DIFFICULTY_DEFS = {
    novice: {
      id: 'novice', name: '초보 용병', tag: '입문',
      hpMult: 1.0, dmgMult: 0.85, cdMult: 1.12,
      desc: '적 체력 1.0배 · 적 피해 0.85배 — 가볍게 스토리·콤보 체험'
    },
    veteran: {
      id: 'veteran', name: '베테랑 용병', tag: '표준',
      hpMult: 1.8, dmgMult: 1.00, cdMult: 0.95,
      desc: '적 체력 1.8배 · 적 피해 1.0배 — 균열·기폭 콤보 표준 밸런스'
    },
    captain: {
      id: 'captain', name: '용병 대장', tag: '숙련',
      hpMult: 2.8, dmgMult: 1.25, cdMult: 0.85,
      desc: '적 체력 2.8배 · 적 피해 1.25배 — 스킬 연계·패링 필수 난이도'
    },
    lonewolf: {
      id: 'lonewolf', name: '고독한 늑대', tag: '극한',
      hpMult: 4.2, dmgMult: 1.55, cdMult: 0.76,
      desc: '적 체력 4.2배 · 적 피해 1.55배 · 고속 공세 — 장기전·보스전 극한 도전'
    }
  };

  let activeDiffId = 'veteran';
  try {
    const savedDiff = localStorage.getItem(LS_DIFF_KEY);
    if (savedDiff && DIFFICULTY_DEFS[savedDiff]) activeDiffId = savedDiff;
  } catch (e) {}

  function getActiveDifficulty() {
    return DIFFICULTY_DEFS[activeDiffId] || DIFFICULTY_DEFS.veteran;
  }
  function setDifficulty(id) {
    if (!DIFFICULTY_DEFS[id]) return getActiveDifficulty();
    activeDiffId = id;
    try { localStorage.setItem(LS_DIFF_KEY, id); } catch (e) {}
    return DIFFICULTY_DEFS[id];
  }
  // Recommended Combo Trials for Training Dojo (Beginner / Intermediate / Expert)
  const COMBO_TRIALS = [
    {
      id: 'basic_fissure', tier: '초보', name: '기본 균열 3중첩 → 양손 기폭',
      desc: '한손 약공 3연타로 균열 3중첩을 쌓은 뒤 양손 파생 강공(D)으로 폭발시키세요.',
      preset: 'mobs', dummyStop: true, maxAwake: false,
      steps: [
        { type: 'atk1', label: '약공 1타' },
        { type: 'atk2', label: '약공 2타' },
        { type: 'atk3', label: '약공 3타' },
        { type: 'heavy', label: '양손 기폭' }
      ]
    },
    {
      id: 'parry_counter', tier: '초보', name: '저스트 패링 → 양손 반격',
      desc: '적 AI가 공격하는 직전에 가드(Space)로 저스트 패링 후 양손 강공으로 응징하세요.',
      preset: 'silas', dummyStop: false, maxAwake: false,
      steps: [
        { type: 'parry', label: '저스트 패링' },
        { type: 'heavy', label: '양손 반격' }
      ]
    },
    {
      id: 'cross_cancel', tier: '중급', name: '양손 파생 → 교차 일섬 후딜 캔슬',
      desc: '한손 2타 → 양손 파생(D) 직후 [교차 일섬]으로 후딜을 끊고 약공으로 추격하세요.',
      preset: 'mobs', dummyStop: true, maxAwake: false, reqSkills: ['cross_draw'],
      steps: [
        { type: 'atk1', label: '약공 1타' },
        { type: 'atk2', label: '약공 2타' },
        { type: 'heavy', label: '양손 파생' },
        { type: 'skill', skillId: 'cross_draw', label: '교차 일섬' },
        { type: 'atk1', label: '약공 추격' }
      ]
    },
    {
      id: 'boss_break', tier: '중급', name: '보스 접근 → 단두 강참 아머 파훼',
      desc: '[질풍 발도]로 거리를 좁힌 뒤 슈퍼아머 [단두 강참]으로 보스를 파훼하고 양손 강공 마무리.',
      preset: 'markus', dummyStop: true, maxAwake: false, reqSkills: ['wolf_rush', 'guillotine_cleave'],
      steps: [
        { type: 'skill', skillId: 'wolf_rush', label: '질풍 발도' },
        { type: 'skill', skillId: 'guillotine_cleave', label: '단두 강참' },
        { type: 'heavy', label: '양손 마무리' }
      ]
    },
    {
      id: 'full_awakening', tier: '고수', name: '균열 3중첩 → 벽몰이 → 각성 풀버스트',
      desc: '한손 3연타 → [쇄도 긁기] 벽몰이 → 양손 기폭 → 각성 오의로 풀콤보를 완성하세요.',
      preset: 'rohan', dummyStop: true, maxAwake: true, reqSkills: ['ground_ripper'],
      steps: [
        { type: 'atk1', label: '약공 1타' },
        { type: 'atk2', label: '약공 2타' },
        { type: 'atk3', label: '약공 3타' },
        { type: 'skill', skillId: 'ground_ripper', label: '쇄도 긁기' },
        { type: 'heavy', label: '양손 기폭' },
        { type: 'awakening', label: '각성 오의' }
      ]
    }
  ];

  function cycleDifficulty(dir) {
    const step = dir === -1 ? -1 : 1;
    const idx = DIFFICULTY_ORDER.indexOf(activeDiffId);
    return setDifficulty(DIFFICULTY_ORDER[(idx + step + DIFFICULTY_ORDER.length) % DIFFICULTY_ORDER.length]);
  }

  KAEL.DATA_STAGE1 = {
    WORLD,
    ENEMY_DEFS,
    TRAINING_CONFIG,
    ZONE1_CONFIG,
    CAMPAIGN_STAGES,
    COMBO_TRIALS,
    DIFFICULTY_ORDER,
    DIFFICULTY_DEFS,
    getActiveDifficulty,
    setDifficulty,
    cycleDifficulty
  };
})(window);
