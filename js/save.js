/* =========================================================================
 * KAEL.SAVE — Chapter-Only Auto-Save (1 Slot) + Manual Save (3 Slots)
 * Persists Stage, Alignment, Silver, Scars, Difficulty, Build/SP & NG+ Run
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const LS_SAVE_KEY = 'kael_saves_v070';

  function emptyStore() {
    return { auto: null, slots: [null, null, null], endingsSeen: [] };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(LS_SAVE_KEY);
      if (!raw) return emptyStore();
      const d = JSON.parse(raw);
      return {
        auto: d && d.auto ? d.auto : null,
        slots: Array.isArray(d && d.slots) ? [d.slots[0] || null, d.slots[1] || null, d.slots[2] || null] : [null, null, null],
        endingsSeen: Array.isArray(d && d.endingsSeen) ? d.endingsSeen : []
      };
    } catch (e) {
      return emptyStore();
    }
  }

  function writeStore(store) {
    try {
      localStorage.setItem(LS_SAVE_KEY, JSON.stringify(store));
      return true;
    } catch (e) {
      return false;
    }
  }

  function formatTime(ts) {
    const d = new Date(ts || Date.now());
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function captureSnapshot(stageOverride, note) {
    const G = KAEL.SIM ? KAEL.SIM.state : null;
    const BUILD = KAEL.DATA_SKILLS ? KAEL.DATA_SKILLS.BUILD : null;
    const diff = KAEL.DATA_STAGE1 && KAEL.DATA_STAGE1.getActiveDifficulty
      ? KAEL.DATA_STAGE1.getActiveDifficulty()
      : { id: 'veteran', name: '베테랑 용병' };
    const stNum = Math.max(1, Math.min(4, stageOverride || (G ? G.stage : 1) || 1));
    const sCfg = KAEL.DATA_STAGE1 && KAEL.DATA_STAGE1.CAMPAIGN_STAGES
      ? KAEL.DATA_STAGE1.CAMPAIGN_STAGES[stNum]
      : null;

    return {
      savedAt: Date.now(),
      savedStr: formatTime(Date.now()),
      note: note || ('Stage ' + stNum),
      stage: stNum,
      stageName: sCfg ? sCfg.shortName : ('Stage ' + stNum),
      difficultyId: diff.id,
      difficultyName: diff.name,
      alignment: G ? (G.alignment || 0) : 0,
      silver: G ? (G.silver || 20) : 20,
      scars: G ? (G.scars || 0) : 0,
      kills: G ? (G.kills || 0) : 0,
      maxCombo: G ? (G.maxCombo || 0) : 0,
      parries: G ? (G.parries || 0) : 0,
      guardBreaks: G ? (G.guardBreaks || 0) : 0,
      dmgTaken: G ? (G.dmgTaken || 0) : 0,
      stageBranch: G ? (G.stageBranch || 'A') : 'A',
      build: BUILD ? {
        unlocked: BUILD.unlocked.slice(),
        perks: Object.assign({}, BUILD.perks),
        slots: BUILD.slots.slice(),
        awakeId: BUILD.awakeId,
        sp: BUILD.sp,
        maxStageReached: BUILD.maxStageReached || 1,
        clearCount: BUILD.clearCount || 0,
        freeUnlock: !!BUILD.freeUnlock
      } : null
    };
  }

  function applySnapshot(snap) {
    if (!snap || !KAEL.SIM) return false;
    const G = KAEL.SIM.state;
    const BUILD = KAEL.DATA_SKILLS && KAEL.DATA_SKILLS.BUILD;

    if (snap.difficultyId && KAEL.DATA_STAGE1 && KAEL.DATA_STAGE1.setDifficulty) {
      KAEL.DATA_STAGE1.setDifficulty(snap.difficultyId);
    }
    if (snap.build && BUILD) {
      BUILD.unlocked = Array.isArray(snap.build.unlocked) ? snap.build.unlocked.slice() : BUILD.unlocked;
      BUILD.perks = Object.assign({}, BUILD.perks, snap.build.perks || {});
      BUILD.slots = Array.isArray(snap.build.slots) ? snap.build.slots.slice() : BUILD.slots;
      if (snap.build.awakeId && KAEL.DATA_SKILLS.AWAKE_DB[snap.build.awakeId]) BUILD.awakeId = snap.build.awakeId;
      if (typeof snap.build.sp === 'number') BUILD.sp = Math.max(0, snap.build.sp);
      if (typeof snap.build.maxStageReached === 'number') BUILD.maxStageReached = Math.max(1, Math.min(4, snap.build.maxStageReached));
      if (typeof snap.build.clearCount === 'number') BUILD.clearCount = Math.max(0, snap.build.clearCount);
      BUILD.save();
    }

    G.alignment = snap.alignment || 0;
    G.silver = snap.silver != null ? snap.silver : 20;
    G.scars = snap.scars || 0;
    G.kills = snap.kills || 0;
    G.maxCombo = snap.maxCombo || 0;
    G.parries = snap.parries || 0;
    G.guardBreaks = snap.guardBreaks || 0;
    G.dmgTaken = snap.dmgTaken || 0;
    G.stageBranch = snap.stageBranch || 'A';
    G.atkBonus = (BUILD && BUILD.getRunAtkMult) ? BUILD.getRunAtkMult() : 1.0;

    if (KAEL.UI && KAEL.UI.syncControls) KAEL.UI.syncControls();
    if (KAEL.UI && KAEL.UI.syncDifficultyUI) KAEL.UI.syncDifficultyUI();

    KAEL.SIM.enterStage(snap.stage || 1, { freshRun: false, fromSaveLoad: true });
    return true;
  }

  function autoSaveChapter(stageNum, note) {
    const G = KAEL.SIM ? KAEL.SIM.state : null;
    if (G && G.training) return false;
    const store = loadStore();
    store.auto = captureSnapshot(stageNum, note || '챕터 자동저장');
    return writeStore(store);
  }

  function saveManual(slotIdx) {
    if (slotIdx < 0 || slotIdx > 2) return false;
    const G = KAEL.SIM ? KAEL.SIM.state : null;
    if (!G || G.training || !G.player) return false;
    const store = loadStore();
    const saveStage = (G.mode === 'camp' || G.prevMode === 'camp') ? (G.campNextStage || (G.stage || 1)) : (G.stage || 1);
    store.slots[slotIdx] = captureSnapshot(saveStage, '수동 저장 슬롯 ' + (slotIdx + 1));
    return writeStore(store);
  }

  function loadSlot(kind, slotIdx) {
    const store = loadStore();
    const snap = kind === 'auto' ? store.auto : store.slots[slotIdx];
    if (!snap) return false;
    return applySnapshot(snap);
  }

  function deleteManual(slotIdx) {
    if (slotIdx < 0 || slotIdx > 2) return false;
    const store = loadStore();
    store.slots[slotIdx] = null;
    return writeStore(store);
  }

  function recordEnding(code) {
    if (!code) return;
    const store = loadStore();
    if (!store.endingsSeen.includes(code)) {
      store.endingsSeen.push(code);
      writeStore(store);
    }
  }

  KAEL.SAVE = {
    LS_SAVE_KEY,
    loadStore,
    autoSaveChapter,
    saveManual,
    loadSlot,
    deleteManual,
    recordEnding
  };
})(window);
