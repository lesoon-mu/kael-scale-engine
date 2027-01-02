/* =========================================================================
 * KAEL.DATA_SKILLS — Scale Balance System: Fissure (1H Stack) <-> Shatter (2H Detonate)
 * 10-Skill Free-Build Dual Tree (Swift 1H 5 + Breaker 2H 5) — All 4 Slots Free!
 * Every Skill features Branch A (Scale Synergy) vs Branch B (Tactical Variant)
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const LS_BUILD_KEY = 'kael_build_v055';
  const FIXED_SLOT_IDX = -1;
  const FIXED_SKILL_ID = null;

  const SKILL_BRANCHES = [
    { id: 'swift',   name: '저울 좌측 · 신속 검술 (한손 5종 · 균열 축적)', color: '#6fd6c4', awakeId: 'awake_moon' },
    { id: 'breaker', name: '저울 우측 · 파쇄 검술 (양손 5종 · 균열 기폭)', color: '#e6b25c', awakeId: 'awake_guillotine' }
  ];

  // 10-Skill Dual-Tree Pool: 5 Swift (1H) + 5 Breaker (2H) — Tiered Stage 1~4 Progression + Role Tags!
  const SKILL_DB = {
    // === SWIFT (1H · Fissure Builders / Mobility / Cancels) ===
    wolf_rush: {
      id: 'wolf_rush', branch: 'swift', unlockStage: 1,
      name: '질풍 발도', en: 'GALE LUNGE', short: '질풍발도', color: '#6fd6c4',
      cd: 4.5, spCost: 0,
      tags: ['돌진 진입', '균열 +2', '적 몰이'],
      usage: '멀어진 적에게 단숨에 파고들어 콤보 시작',
      desc: '[한손 · 진입] 380px을 직선 찌르기로 관통하며 경로 적에게 균열 +2와 지연 파열을 새긴다.',
      perks: {
        A: { name: '전선 집결', desc: '경로 적을 정면 한 점으로 모아 멈춰 세워 즉시 양손 기폭(D) 연결' },
        B: { name: '배후 일섬', desc: '적 등 뒤로 관통 후 자동 뒤돌기 (정면 방패 무시 · 피해 +30%)' }
      }
    },
    cross_draw: {
      id: 'cross_draw', branch: 'swift', unlockStage: 1,
      name: '교차 일섬', en: 'CROSS SLASH', short: '교차일섬', color: '#86e8c8',
      cd: 3.0, spCost: 0,
      tags: ['후딜 캔슬', '균열 +2', '쿨감'],
      usage: '양손 강공·스킬 직후 빈틈 없이 콤보 이어붙이기',
      desc: '[한손 · 후딜 캔슬] 평타와 양손 스킬 후딜을 즉시 끊고 십자 2연참으로 파고든다. (균열 +2)',
      perks: {
        A: { name: '신속 순환', desc: '균열 3중첩 적에게 적중 시 장착된 다른 모든 스킬 쿨타임 1.5초 단축' },
        B: { name: '저공 띄움', desc: '2타 적중 시 적을 저공에 띄워(파열 각인) D 파생·추격 연계' }
      }
    },
    shadow_step: {
      id: 'shadow_step', branch: 'swift', unlockStage: 2,
      name: '사각 침투', en: 'BLINDSTEP', short: '사각침투', color: '#8ad4e8',
      cd: 4.2, spCost: 1,
      tags: ['배후 이동', '방패 무시', '기폭 증폭'],
      usage: '중갑 방패병·보스 정면 가드를 뚫고 등 뒤 기습',
      desc: '[한손 · 배후 기습] 전방(420px) 적의 등 뒤로 파고들어 방패를 무시하고 벤다. (균열 +2)',
      perks: {
        A: { name: '급소 절개', desc: '배후 피해 +40% + 적중 시 2.2초간 다음 기폭 피해 1.5배 치명 태세' },
        B: { name: '재도약', desc: '균열 2중첩 이상 적 타격 시 재사용 대기시간 45% 반환 (연속 핑퐁)' }
      }
    },
    crescent_wave: {
      id: 'crescent_wave', branch: 'swift', unlockStage: 3,
      name: '초승 검파', en: 'CRESCENT WAVE', short: '초승검파', color: '#7ecfe0',
      cd: 3.4, spCost: 2,
      tags: ['원거리 견제', '균열 +2~3', '안전 거리'],
      usage: '보스 강제 기상·독장판 밖에서 안전하게 균열 유지',
      desc: '[한손 · 중원거리] 600px을 관통하는 검기를 날려 멀어진 적에게 균열을 쌓고 콤보를 유지한다.',
      perks: {
        A: { name: '삼갈래 파종', desc: '상·중·하 3갈래 부채꼴 검기로 전 레인 적에게 균열 일괄 부여' },
        B: { name: '월륜 구속', desc: '느리게 회전하는 대형 월륜이 적을 제자리에 묶으며 3연타 (단숨에 3중첩)' }
      }
    },
    scar_flurry: {
      id: 'scar_flurry', branch: 'swift', unlockStage: 4,
      name: '철혈 연무', en: 'IRON TEMPEST', short: '철혈연무', color: '#78e0d0',
      cd: 8.5, spCost: 2,
      tags: ['고속 연타', '즉시 3중첩', '보스 극딜'],
      usage: '보스 파훼(그로기) 딜타임에 순식간에 균열 채우고 폭딜',
      desc: '[한손 · 고속 연타] 적에게 돌입해 한손 고속 7연참으로 단숨에 균열 3중첩을 채우고 내려찍는다.',
      perks: {
        A: { name: '전선 소탕', desc: '흡인 범위 +25% 확대 + 마지막 내려찍기가 쌓인 균열을 자체 기폭' },
        B: { name: '연무 캔슬', desc: '9연참 보스 피해 +35% + 막타 직전 D 강공·양손 스킬로 즉시 캔슬 가능' }
      }
    },

    // === BREAKER (2H · Fissure Detonators / Heavy Control / Counter) ===
    guillotine_cleave: {
      id: 'guillotine_cleave', branch: 'breaker', unlockStage: 1,
      name: '단두 강참', en: 'GUILLOTINE', short: '단두강참', color: '#f0a652',
      cd: 4.8, spCost: 0,
      tags: ['슈퍼아머', '아머 브레이크', '고배율 기폭'],
      usage: '보스 공격을 버티며 정면 아머 파쇄 & 강력한 기폭 한 방',
      desc: '[양손 · 유일 차징] 슈퍼아머(피해 -50%)로 0.36초 힘을 모아 초중량 내려찍기로 균열을 고배율 기폭한다.',
      perks: {
        A: { name: '격앙 처단', desc: '차징 중 피격 버팀 or 3중첩 기폭 시 보스·방패 1.4배 + +6 HP 회복' },
        B: { name: '속공 단두', desc: '차징 시간 40% 단축(0.21초) + 전방 360px 직선 절단파 추가 (콤보 직결)' }
      }
    },
    ground_ripper: {
      id: 'ground_ripper', branch: 'breaker', unlockStage: 1,
      name: '쇄도 긁기', en: 'GROUND RIPPER', short: '쇄도긁기', color: '#f0c86e',
      cd: 3.8, spCost: 0,
      tags: ['벽몰이', '화약통 밀기', '공중 띄움'],
      usage: '적·화약통을 한쪽으로 몰아 벽면 충격·에어본 연계',
      desc: '[양손 · 전진 벽몰이] 대검을 낮게 깔고 슈퍼아머로 전진해 적·화약통을 밀고 끝에서 대각선 퍼올린다.',
      perks: {
        A: { name: '벽면 폭발', desc: '벽 충돌 시 강력한 월바운스 + 쌓인 균열을 즉시 기폭하며 추가 폭발' },
        B: { name: '연계 퍼올림', desc: '끝에서 적을 높이 띄워 즉시 X·D·다른 스킬로 공중 콤보 연장' }
      }
    },
    whirl_cleave: {
      id: 'whirl_cleave', branch: 'breaker', unlockStage: 2,
      name: '파쇄 횡참', en: 'GREAT SWEEP', short: '파쇄횡참', color: '#f0b25c',
      cd: 4.2, spCost: 1,
      tags: ['광역 기폭', '주변 흡인', '다수전'],
      usage: '잡졸 무리·듀오 보스가 몰렸을 때 균열 일괄 폭발',
      desc: '[양손 · 광역 기폭] 1타로 적을 모아들이고 2타 거대 수평 대횡베기로 주변 모든 균열을 일괄 기폭한다.',
      perks: {
        A: { name: '연쇄 기폭', desc: '기폭된 적 1명당 주변 적에게 연쇄 충격 피해 + 추가 +4 HP 회복' },
        B: { name: '강참 마감', desc: '2타 직후 양손 하단 강내려찍기 추가 (방패 완전 파쇄 · 월바운스)' }
      }
    },
    earth_shatter: {
      id: 'earth_shatter', branch: 'breaker', unlockStage: 3,
      name: '지축 파쇄', en: 'EARTHBREAKER', short: '지축파쇄', color: '#edd074',
      cd: 5.8, spCost: 2,
      tags: ['고공 도약 회피', '아머 브레이크', '광역 기폭'],
      usage: '하단 공격·독장판을 뛰어넘어 착지 충격파로 아머 파쇄',
      desc: '[양손 · 고공 낙하] 즉발 고공 도약(z=155)으로 공격을 넘고 수직 꽂기로 착지 범위 균열을 일괄 기폭한다.',
      perks: {
        A: { name: '이중 여진', desc: '착지 0.24초 뒤 2차 여진으로 바운스된 적을 중앙으로 재집결 (콤보 연장)' },
        B: { name: '삼단 지각파', desc: '착지 지점에서 전방 380px 직선 3단 지각 파동 전개' }
      }
    },
    iron_counter: {
      id: 'iron_counter', branch: 'breaker', unlockStage: 4,
      name: '철벽 역타', en: 'IRON RIPOSTE', short: '철벽역타', color: '#e8c468',
      cd: 4.5, spCost: 2,
      tags: ['무적 반격', '확정 스턴', 'HP +8'],
      usage: '보스 슈퍼아머 강공·강제 기상 반격을 받아쳐 역전',
      desc: '[양손 · 반격 시동] 0.42초 대검 방어 태세 → 피격 시 무적 역타(+1.1s 스턴·균열+2·+8 HP). 미피격 시 전방 밀어치기.',
      perks: {
        A: { name: '역습 순환', desc: '역타 성공 시 쿨타임 50% 반환 + 2.5초간 다음 기폭 1.6배 치명 태세' },
        B: { name: '파쇄 추격', desc: '역타 직후 양손 강내려찍기 자동 연계로 쌓은 균열을 원스톱 기폭' }
      }
    }
  };

  const AWAKE_DB = {
    awake_moon: {
      id: 'awake_moon', unlockStage: 1, name: '적월 일섬', en: 'CRIMSON ECLIPSE', short: '적월일섬', color: '#e86850',
      role: '광역 연섬 · 전범위 제압 · 납도 기폭',
      desc: '하늘에 붉은 개기일식을 띄우고 한손 8연섬으로 전장을 가른 뒤, 납도하는 순간 모든 균열을 일괄 기폭한다.'
    },
    awake_guillotine: {
      id: 'awake_guillotine', unlockStage: 4, name: '천강 양단', en: 'SKYWARD CLEAVER', short: '천강양단', color: '#6fd8ea',
      role: '보스 극딜 · 방패/아머 파쇄 · 뇌전 균열 (Stage 4 해방)',
      desc: '도약 후 창공에서 거대한 영체 대검을 수직 강림시켜 대지를 가른다. 보스·방패 피해 1.35배 및 아머 7초 완전 파쇄.'
    }
  };

  // One-Click Recommended Build Presets (Beginner / Intermediate / Advanced — Stage-Aware!)
  const BUILD_PRESETS = [
    {
      id: 'balanced', tier: '초보 추천', name: '초보용 · 균형 입문', tag: '안정 · 전천후',
      desc: '진입(질풍) → 후딜 캔슬(교차) → 파쇄(단두) → 벽몰이(쇄도) — 조작이 직관적이고 어떤 상황에도 안정적',
      slots: ['cross_draw', 'guillotine_cleave', 'wolf_rush', 'ground_ripper'],
      fallbackSlots: ['cross_draw', 'guillotine_cleave', 'wolf_rush', 'ground_ripper'],
      perks: { cross_draw: 'A', guillotine_cleave: 'A', wolf_rush: 'A', ground_ripper: 'A' },
      awakeId: 'awake_moon'
    },
    {
      id: 'boss', tier: '중급 추천', name: '보스 결전 · 아머 파훼', tag: '슈퍼아머·반격',
      desc: '배후 침투 + 정면 단두 강참 + 광역/원거리 견제 + 철벽 역타 — 보스 슈퍼아머·강제기상 파훼 특화',
      slots: ['shadow_step', 'guillotine_cleave', 'crescent_wave', 'iron_counter'],
      fallbackSlots: ['cross_draw', 'guillotine_cleave', 'whirl_cleave', 'ground_ripper'],
      perks: { shadow_step: 'A', guillotine_cleave: 'B', crescent_wave: 'B', iron_counter: 'A', whirl_cleave: 'B', cross_draw: 'A', ground_ripper: 'A' },
      awakeId: 'awake_guillotine'
    },
    {
      id: 'aoe', tier: '고수 추천', name: '고수용 · 고속 연계 폭딜', tag: '후딜캔슬·폭딜',
      desc: '후딜 캔슬(교차) + 고속 3중첩(철혈) + 광역 기폭(횡참) + 도약 파쇄(지축) — 웨이브·듀오 보스 고속 섬멸',
      slots: ['cross_draw', 'whirl_cleave', 'scar_flurry', 'earth_shatter'],
      fallbackSlots: ['cross_draw', 'whirl_cleave', 'shadow_step', 'ground_ripper'],
      perks: { cross_draw: 'A', whirl_cleave: 'A', scar_flurry: 'B', earth_shatter: 'A', shadow_step: 'B', ground_ripper: 'B' },
      awakeId: 'awake_moon'
    }
  ];

  // Balanced default build (Stage 1 starts with 4 core skills + 0 SP -> unlocks Tier 2/3/4 by clearing stages!)
  const DEFAULT_BUILD = {
    unlocked: ['cross_draw', 'guillotine_cleave', 'wolf_rush', 'ground_ripper'],
    perks: {
      wolf_rush: 'A', cross_draw: 'A', shadow_step: 'A', crescent_wave: 'A', scar_flurry: 'A',
      guillotine_cleave: 'A', ground_ripper: 'A', whirl_cleave: 'A', earth_shatter: 'A', iron_counter: 'A'
    },
    slots: ['cross_draw', 'guillotine_cleave', 'wolf_rush', 'ground_ripper'],
    awakeId: 'awake_moon',
    sp: 1,
    maxStageReached: 1,
    clearCount: 0,
    freeUnlock: false
  };

  function sanitizeSlots(rawSlots) {
    const out = [];
    const used = new Set();
    const pool = (Array.isArray(rawSlots) ? rawSlots : []).concat(DEFAULT_BUILD.slots).concat(Object.keys(SKILL_DB));
    for (const sid of pool) {
      if (out.length >= 4) break;
      if (sid && SKILL_DB[sid] && !used.has(sid)) {
        out.push(sid);
        used.add(sid);
      }
    }
    return out;
  }

  const BUILD = {
    unlocked: DEFAULT_BUILD.unlocked.slice(),
    perks: Object.assign({}, DEFAULT_BUILD.perks),
    slots: DEFAULT_BUILD.slots.slice(),
    awakeId: DEFAULT_BUILD.awakeId,
    sp: DEFAULT_BUILD.sp,
    maxStageReached: DEFAULT_BUILD.maxStageReached,
    clearCount: DEFAULT_BUILD.clearCount,
    freeUnlock: false,

    getRunAtkMult() {
      // +8% veteran mastery per completed campaign run (capped at +24% for 4th run+)
      return 1 + Math.min(3, this.clearCount || 0) * 0.08;
    },

    getRunAwakeMult() {
      // +10% awakening gain mastery per completed campaign run (capped at +30% for 4th run+)
      return 1 + Math.min(3, this.clearCount || 0) * 0.10;
    },

    awardStageClear(stageNum) {
      const bonusSp = stageNum >= 4 ? 4 : 2;
      this.sp = (this.sp || 0) + bonusSp;
      let newly = [];
      if (stageNum >= 4) {
        this.clearCount = (this.clearCount || 0) + 1;
        newly = this.unlockUpToStage(4);
      } else {
        newly = this.unlockUpToStage(stageNum + 1);
      }
      this.save();
      return { bonusSp, clearCount: this.clearCount, newlyUnlocked: newly };
    },

    load() {
      try {
        const raw = localStorage.getItem(LS_BUILD_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          if (Array.isArray(d.unlocked)) this.unlocked = d.unlocked.filter((id) => !!SKILL_DB[id]);
          for (const id of DEFAULT_BUILD.unlocked) {
            if (!this.unlocked.includes(id)) this.unlocked.push(id);
          }
          if (d.perks) this.perks = Object.assign({}, DEFAULT_BUILD.perks, d.perks);
          this.slots = sanitizeSlots(d.slots);
          if (typeof d.sp === 'number') this.sp = Math.max(0, d.sp);
          if (typeof d.maxStageReached === 'number') this.maxStageReached = Math.max(1, Math.min(4, d.maxStageReached));
          if (typeof d.clearCount === 'number') this.clearCount = Math.max(0, d.clearCount);
          if (typeof d.freeUnlock === 'boolean') this.freeUnlock = d.freeUnlock;
          if (d.awakeId && AWAKE_DB[d.awakeId]) this.awakeId = d.awakeId;
        } else {
          this.slots = DEFAULT_BUILD.slots.slice();
        }
      } catch (e) {
        this.slots = DEFAULT_BUILD.slots.slice();
      }
    },

    save() {
      this.slots = sanitizeSlots(this.slots);
      try {
        localStorage.setItem(LS_BUILD_KEY, JSON.stringify({
          unlocked: this.unlocked,
          perks: this.perks,
          slots: this.slots,
          awakeId: this.awakeId,
          sp: this.sp,
          maxStageReached: this.maxStageReached,
          clearCount: this.clearCount,
          freeUnlock: this.freeUnlock
        }));
      } catch (e) {}
    },

    unlockUpToStage(stageNum) {
      const n = Math.max(1, Math.min(4, stageNum || 1));
      const newly = [];
      if (n > this.maxStageReached) this.maxStageReached = n;
      for (const sk of Object.values(SKILL_DB)) {
        if ((sk.unlockStage || 1) <= n && !this.unlocked.includes(sk.id)) {
          this.unlocked.push(sk.id);
          newly.push(sk.name);
        }
      }
      if (newly.length > 0 || n > 1) this.save();
      return newly;
    },

    isUnlocked(id) {
      const training = KAEL.SIM && KAEL.SIM.state ? KAEL.SIM.state.training : false;
      const sk = SKILL_DB[id];
      const byStage = sk && (sk.unlockStage || 1) <= (this.maxStageReached || 1);
      return !!(training || this.freeUnlock || this.unlocked.includes(id) || byStage);
    },

    isAwakeUnlocked(awakeId) {
      const training = KAEL.SIM && KAEL.SIM.state ? KAEL.SIM.state.training : false;
      const aw = AWAKE_DB[awakeId];
      if (!aw) return false;
      return !!(training || this.freeUnlock || (aw.unlockStage || 1) <= (this.maxStageReached || 1));
    },

    applyPreset(presetId, opts) {
      const o = opts || {};
      const pr = BUILD_PRESETS.find((p) => p.id === presetId);
      if (!pr) return { ok: false, missing: [], substituted: [] };
      const chosen = [];
      const used = new Set();
      const missing = [];
      const substituted = [];
      const fb = pr.fallbackSlots || DEFAULT_BUILD.slots;

      for (let i = 0; i < 4; i++) {
        const want = pr.slots[i];
        if (this.isUnlocked(want) && !used.has(want)) {
          chosen.push(want); used.add(want);
        } else if (o.allowSubstitute) {
          missing.push(want);
          const subCandidates = [fb[i]].concat(fb).concat(DEFAULT_BUILD.slots).concat(Object.keys(SKILL_DB));
          const sub = subCandidates.find((id) => id && SKILL_DB[id] && this.isUnlocked(id) && !used.has(id));
          if (sub) {
            chosen.push(sub); used.add(sub);
            substituted.push({ want, got: sub });
          }
        } else {
          missing.push(want);
        }
      }
      if (!o.allowSubstitute && missing.length > 0) return { ok: false, missing, substituted };
      this.slots = sanitizeSlots(chosen);
      for (const [k, v] of Object.entries(pr.perks || {})) this.perks[k] = v;
      if (pr.awakeId && this.isAwakeUnlocked(pr.awakeId)) this.awakeId = pr.awakeId;
      else if (!this.isAwakeUnlocked(this.awakeId)) this.awakeId = 'awake_moon';
      this.save();
      if (KAEL.UI) KAEL.UI.syncControls();
      return { ok: true, preset: pr, missing, substituted };
    },

    getPerk(id) {
      return this.perks[id] || 'A';
    },

    isSlotFixed() {
      return false;
    },

    equipToSlot(slotIdx, skillId) {
      if (slotIdx < 0 || slotIdx > 3 || !SKILL_DB[skillId]) return false;
      const curIdx = this.slots.indexOf(skillId);
      if (curIdx >= 0 && curIdx !== slotIdx) {
        const tmp = this.slots[slotIdx];
        this.slots[slotIdx] = skillId;
        this.slots[curIdx] = tmp;
      } else {
        this.slots[slotIdx] = skillId;
      }
      this.save();
      if (KAEL.UI) KAEL.UI.syncControls();
      return true;
    },

    reset() {
      this.unlocked = DEFAULT_BUILD.unlocked.slice();
      this.perks = Object.assign({}, DEFAULT_BUILD.perks);
      this.slots = DEFAULT_BUILD.slots.slice();
      this.awakeId = DEFAULT_BUILD.awakeId;
      this.sp = DEFAULT_BUILD.sp;
      this.maxStageReached = 1;
      this.clearCount = 0;
      this.freeUnlock = false;
      this.save();
    }
  };
  BUILD.load();

  KAEL.DATA_SKILLS = {
    LS_BUILD_KEY,
    FIXED_SLOT_IDX,
    FIXED_SKILL_ID,
    SKILL_BRANCHES,
    SKILL_DB,
    AWAKE_DB,
    BUILD_PRESETS,
    DEFAULT_BUILD,
    BUILD
  };
})(window);
