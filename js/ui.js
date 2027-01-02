/* =========================================================================
 * KAEL.UI — Chronicle, Dual-Bust Cutscene (0.5s Hold Skip), Skill Tree,
 * Keybind, Aspect/Palette/Lighting-Quality Toggles & Settlement Overlay
 * Zero Casual Emojis | Chat-App Friendly Module
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const ASPECT_LABELS = {
    auto: '자동 Hor+', '1x1': '1:1 정사각', '4x3': '4:3 레트로',
    '3x2': '3:2 휴대용', '16x9': '16:9 와이드', '21x9': '21:9 모바일'
  };
  const ASPECT_CYCLE = ['auto', '1x1', '4x3', '3x2', '16x9', '21x9'];
  const ZOOM_CYCLE = [0.9, 1.0, 1.1];

  const SKIP_HOLD_SEC = 0.5;
  let skipHoldTimer = 0;
  let skipHoldLocked = false;
  let stSelectedSlot = 1;
  let stLastCustomSlot = 1;
  let toastTimer = null;

  let chronicleState = null;
  let dialogueState = { queue: [], idx: 0, scene: '', charProg: 0, cb: null, partner: null, partnerName: '' };

  function el(id) { return document.getElementById(id); }

  function toast(msg) {
    const t = el('padToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function closeAllOverlays() {
    document.querySelectorAll('.overlay').forEach(function (o) { o.classList.remove('open'); });
  }

  // --- 0.5s Hold Skip Controller (Prevents Accidental Single-Tap Skip) ---
  function skipDefaultLabel() {
    return '스킵 (' + KAEL.INPUT.KEYBIND.shortCombo('pause') + ' 0.5초)';
  }
  function updateSkipLabel(btnId, ratio) {
    const b = el(btnId);
    if (!b) return;
    b.textContent = ratio > 0 ? ('스킵 중... ' + Math.min(100, Math.round(ratio * 100)) + '%') : skipDefaultLabel();
  }
  function resetSkipHold() {
    if (skipHoldTimer > 0) {
      skipHoldTimer = 0;
      updateSkipLabel('btnDialogueSkip', 0);
      updateSkipLabel('btnChronSkip', 0);
    }
    skipHoldLocked = KAEL.INPUT.Input.holdPause;
  }
  function stepSkipHold(rawDt, btnId, onSkip) {
    const Input = KAEL.INPUT.Input;
    Input.consume('pause');
    if (Input.holdPause) {
      if (!skipHoldLocked) {
        skipHoldTimer += rawDt;
        updateSkipLabel(btnId, skipHoldTimer / SKIP_HOLD_SEC);
        if (skipHoldTimer >= SKIP_HOLD_SEC) {
          skipHoldLocked = true; skipHoldTimer = 0;
          updateSkipLabel(btnId, 0);
          Input.clearBuffer();
          onSkip();
          return true;
        }
      }
    } else {
      if (skipHoldTimer > 0) { skipHoldTimer = 0; updateSkipLabel(btnId, 0); }
      skipHoldLocked = false;
    }
    return false;
  }

  // --- Parchment Chronicle Prologue ---
  function openChronicle(cfg, onDone) {
    closeAllOverlays();
    KAEL.SIM.state.mode = 'chronicle';
    chronicleState = { cfg, shown: 1, onDone };
    document.body.classList.remove('dialogue-on');
    KAEL.INPUT.Input.clearBuffer();
    KAEL.AUDIO.chronicle();
    renderChronicle();
    el('chronicleOverlay').classList.add('open');
  }

  function renderChronicle() {
    if (!chronicleState) return;
    const c = chronicleState.cfg;
    el('chronKicker').textContent = c.kicker || 'ARDEL CHRONICLE';
    el('chronTitle').textContent = c.title || '';
    el('chronSub').textContent = c.sub || '';
    const badgesEl = el('chronBadges');
    badgesEl.innerHTML = '';
    (c.badges || []).forEach(function (b) {
      const sp = document.createElement('span');
      sp.className = 'chron-badge';
      sp.textContent = b;
      badgesEl.appendChild(sp);
    });
    const body = el('chronBody');
    body.innerHTML = '';
    const total = c.paragraphs.length + (c.quote ? 1 : 0);
    const paraShown = Math.min(c.paragraphs.length, chronicleState.shown);
    for (let i = 0; i < paraShown; i++) {
      const p = document.createElement('p');
      p.className = 'chron-para';
      p.textContent = c.paragraphs[i];
      body.appendChild(p);
    }
    if (c.quote && chronicleState.shown > c.paragraphs.length) {
      const qb = document.createElement('div');
      qb.className = 'chron-quote-box';
      const src = KAEL.DATA_ANIM.PORTRAITS[c.quote.portrait] || KAEL.DATA_ANIM.PORTRAITS.kael;
      qb.innerHTML = '<img src="' + src + '" alt="' + c.quote.speaker + '" /><div><div class="chron-quote-spk">' + c.quote.speaker + '</div><div class="chron-quote-txt">' + c.quote.text + '</div></div>';
      body.appendChild(qb);
    }
    body.scrollTop = body.scrollHeight;
    const done = chronicleState.shown >= total;
    el('chronProg').textContent = '연대기 ' + Math.min(chronicleState.shown, total) + ' / ' + total + ' · 확인(Space/Enter/X) 계속 · ESC/STR 0.5초 스킵';
    el('btnChronNext').textContent = done ? '계속 진행' : '다음 문단';
  }

  function advanceChronicle() {
    if (!chronicleState) return;
    const total = chronicleState.cfg.paragraphs.length + (chronicleState.cfg.quote ? 1 : 0);
    KAEL.AUDIO.ui();
    if (chronicleState.shown < total) { chronicleState.shown++; renderChronicle(); }
    else skipChronicle();
  }

  function skipChronicle() {
    if (!chronicleState) return;
    const cb = chronicleState.onDone;
    chronicleState = null;
    el('chronicleOverlay').classList.remove('open');
    KAEL.INPUT.Input.clearBuffer();
    if (cb) cb();
  }

  // --- Dual-Bust Visual-Novel Cutscene ---
  function startDialogue(sceneObj, cb) {
    closeAllOverlays();
    KAEL.SIM.state.mode = 'dialogue';
    KAEL.SIM.state.zoneBannerTimer = 0;
    const lines = sceneObj.lines || [];
    const partnerLine = lines.find((l) => l.portrait && l.portrait !== 'kael' && l.portrait !== 'kael_cutin');
    dialogueState = {
      queue: lines, idx: 0, scene: sceneObj.scene || '아르델 연대기 컷신',
      charProg: 0, cb,
      partner: partnerLine ? partnerLine.portrait : null,
      partnerName: partnerLine ? partnerLine.speaker : ''
    };
    document.body.classList.add('dialogue-on');
    el('dialogueOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
    renderDialogue();
  }

  function renderDialogue() {
    const line = dialogueState.queue[dialogueState.idx];
    if (!line) return;
    const isKael = (line.portrait === 'kael' || line.portrait === 'kael_cutin')
      || (!line.portrait && (line.speaker || '').indexOf('카엘') >= 0);
    if (!isKael) {
      if (line.portrait && KAEL.DATA_ANIM.PORTRAITS[line.portrait]) {
        dialogueState.partner = line.portrait;
        dialogueState.partnerName = line.speaker || '';
      } else if (!line.portrait) {
        dialogueState.partner = null;
        dialogueState.partnerName = line.speaker || '';
      }
    }
    el('dlgScene').textContent = dialogueState.scene;
    el('dlgCounter').textContent = 'SCENE ' + (dialogueState.idx + 1) + ' / ' + dialogueState.queue.length;
    el('dlgImgLeft').src = KAEL.DATA_ANIM.PORTRAITS.kael_cutin;
    const leftBox = el('dlgBustLeft'), rightBox = el('dlgBustRight');
    if (dialogueState.partner && KAEL.DATA_ANIM.PORTRAITS[dialogueState.partner]) {
      el('dlgImgRight').src = KAEL.DATA_ANIM.PORTRAITS[dialogueState.partner];
      leftBox.className = 'dlg-bust left ' + (isKael ? 'active' : 'dim');
      rightBox.className = 'dlg-bust right ' + (isKael ? 'dim' : 'active');
    } else {
      leftBox.className = 'dlg-bust left ' + (isKael ? 'active' : 'dim');
      rightBox.className = 'dlg-bust right hidden';
    }
    el('dlgSpeaker').textContent = line.speaker || '';
    const roleEl = el('dlgRole');
    roleEl.textContent = line.role || '';
    roleEl.style.display = line.role ? 'inline-block' : 'none';
    el('dlgDir').textContent = line.dir || '';
    updateDialogueTypewriter();
  }

  function updateDialogueTypewriter() {
    const line = dialogueState.queue[dialogueState.idx];
    if (!line) return;
    const full = line.text || '';
    el('dlgText').textContent = full.slice(0, Math.floor(dialogueState.charProg));
    el('dlgHint').textContent = dialogueState.charProg >= full.length
      ? '클릭 / 확인(Space·Enter·X / A) 계속 · ESC/STR 0.5초 홀드 스킵'
      : '진행 중 · 확인을 누르면 전체 대사 표시';
  }

  function stepDialogue(rawDt) {
    const line = dialogueState.queue[dialogueState.idx];
    if (line && dialogueState.charProg < (line.text || '').length) {
      const prev = Math.floor(dialogueState.charProg);
      dialogueState.charProg = Math.min(line.text.length, dialogueState.charProg + rawDt * 52);
      const next = Math.floor(dialogueState.charProg);
      if (next > prev) {
        updateDialogueTypewriter();
        if (next % 3 === 0) KAEL.AUDIO.typeTick();
      }
    }
    if (!stepSkipHold(rawDt, 'btnDialogueSkip', skipDialogue)) {
      const Input = KAEL.INPUT.Input;
      if (Input.consume('skillA') || Input.consume('attack')) advanceDialogue();
    }
  }

  function advanceDialogue() {
    if (KAEL.SIM.state.mode !== 'dialogue') return;
    const line = dialogueState.queue[dialogueState.idx];
    if (!line) { skipDialogue(); return; }
    if (dialogueState.charProg < (line.text || '').length) {
      dialogueState.charProg = line.text.length;
      updateDialogueTypewriter();
      KAEL.AUDIO.ui();
      return;
    }
    KAEL.AUDIO.ui();
    dialogueState.idx++;
    dialogueState.charProg = 0;
    if (dialogueState.idx >= dialogueState.queue.length) skipDialogue(true);
    else renderDialogue();
  }

  function skipDialogue(silent) {
    if (KAEL.SIM.state.mode !== 'dialogue') return;
    if (!silent) KAEL.AUDIO.ui();
    document.body.classList.remove('dialogue-on');
    el('dialogueOverlay').classList.remove('open');
    const cb = dialogueState.cb;
    dialogueState.cb = null;
    KAEL.INPUT.Input.clearBuffer();
    if (cb) cb();
  }

  // --- Skill Tree, Keybind & Settings Sync ---
  function syncControls() {
    const KB = KAEL.INPUT.KEYBIND;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const SDB = KAEL.DATA_SKILLS.SKILL_DB;
    const swapTxt = KB.swapAB ? '배열: Nintendo' : '배열: Xbox';
    el('btnTitleSwapAB').textContent = swapTxt;
    el('btnPauseSwapAB').textContent = swapTxt;

    for (let i = 0; i < 4; i++) {
      const b = el('tpadSlot' + i);
      const def = SDB[BUILD.slots[i]];
      if (b && def) b.innerHTML = KB.padLabel(KB.pad[KAEL.INPUT.SLOT_ACTIONS[i]]) + '<br>' + def.short.slice(0, 3);
    }

    const s = BUILD.slots.map((id) => SDB[id]);
    const aDef = KAEL.DATA_SKILLS.AWAKE_DB[BUILD.awakeId] || KAEL.DATA_SKILLS.AWAKE_DB.awake_moon;
    el('titleCtrlGrid').innerHTML =
      '<div><b>' + KB.shortCombo('attack') + '</b> : 한손 약공 4연타 (<b>균열 축적</b>) · 질주 관통</div>' +
      '<div><b>' + KB.shortCombo('heavy') + '</b> : <b>양손 강공·파생</b> (<b>균열 기폭</b> · 피해 최대 +60% · +HP)</div>' +
      '<div><b>' + KB.shortCombo('skillA') + '</b> : 스킬 1 「' + s[0].name + '」 (' + BUILD.getPerk(s[0].id) + ')</div>' +
      '<div><b>' + KB.shortCombo('skillY') + '</b> : 스킬 2 「' + s[1].name + '」 (' + BUILD.getPerk(s[1].id) + ')</div>' +
      '<div><b>' + KB.shortCombo('skillR1') + '</b> : 스킬 3 「' + s[2].name + '」 (' + BUILD.getPerk(s[2].id) + ')</div>' +
      '<div><b>' + KB.shortCombo('skillR2') + '</b> : 스킬 4 「' + s[3].name + '」 (' + BUILD.getPerk(s[3].id) + ')</div>' +
      '<div><b>' + KB.shortCombo('dodge') + '</b> : 긴급회피 · 다운 시 퀵스탠딩</div>' +
      '<div><b>' + KB.shortCombo('guard') + '</b> : 가드 · <b>저스트 패링 (+10 HP)</b></div>' +
      '<div style="grid-column:1 / 3; color:#ffe09c;"><b>' + KB.shortCombo('awakening') + '</b> : 각성 「' + aDef.name + '」 · <b>이동</b>: ' + (KB.moveMode === 'both' ? 'WASD / 방향키 / 스틱' : '방향키 전용 / 스틱') + '</div>';

    el('pauseCtrlTbody').innerHTML =
      '<tr><th>이동 · 강행 돌파</th><td>' + (KB.moveMode === 'both' ? 'WASD · 방향키' : '방향키 전용') + ' · 좌우 2연타 = 질주(강행 돌파 / 공격 질주 관통)</td></tr>' +
      '<tr><th>균열(한손) ↔ 파쇄(양손)</th><td>한손 약공 <b>' + KB.shortCombo('attack') + '</b>으로 균열 3중첩 → 양손 강공·파생 <b>' + KB.shortCombo('heavy') + '</b>으로 기폭(+60% · +HP)</td></tr>' +
      '<tr><th>회피 / 가드·패링</th><td>긴급회피 <b>' + KB.shortCombo('dodge') + '</b> · 가드·저스트 패링(+10 HP) <b>' + KB.shortCombo('guard') + '</b> (상자 보급 +35 HP)</td></tr>' +
      '<tr><th>스킬 1 · 2 (자유)</th><td><b>' + KB.shortCombo('skillA') + '</b> ' + s[0].name + ' · <b>' + KB.shortCombo('skillY') + '</b> ' + s[1].name + '</td></tr>' +
      '<tr><th>스킬 3 · 4 / 각성</th><td><b>' + KB.shortCombo('skillR1') + '</b> ' + s[2].name + ' · <b>' + KB.shortCombo('skillR2') + '</b> ' + s[3].name + ' · 각성 <b>' + KB.shortCombo('awakening') + '</b> ' + aDef.name + '</td></tr>';

    if (el('titleMiniHint')) {
      el('titleMiniHint').textContent = '↑↓ 메뉴 · ←→ 난이도 · Enter 선택 · 전투: ' + KB.shortCombo('attack') + ' 약공 / ' + KB.shortCombo('heavy') + ' 강공 / ' + KB.shortCombo('guard') + ' 패링 / ' + KB.shortCombo('dodge') + ' 회피';
    }

    if (skipHoldTimer <= 0) { updateSkipLabel('btnDialogueSkip', 0); updateSkipLabel('btnChronSkip', 0); }
  }

  function syncDifficultyUI() {
    const diff = KAEL.DATA_STAGE1.getActiveDifficulty();
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const runNum = (BUILD.clearCount || 0) + 1;
    const atkPct = Math.round(((BUILD.getRunAtkMult ? BUILD.getRunAtkMult() : 1) - 1) * 100);
    const awPct = Math.round(((BUILD.getRunAwakeMult ? BUILD.getRunAwakeMult() : 1) - 1) * 100);
    if (el('titleDiffName')) {
      el('titleDiffName').textContent = diff.name;
      el('titleDiffName').classList.toggle('hard', diff.id === 'captain' || diff.id === 'lonewolf');
    }
    if (el('titleDiffDesc')) {
      const ngTxt = runNum > 1 ? ('  |  ' + runNum + '회차 (공격 +' + atkPct + '% · 각성수급 +' + awPct + '%)') : '';
      el('titleDiffDesc').textContent = diff.desc + ngTxt;
    }
    if (el('titleVerText')) {
      el('titleVerText').textContent = 'v0.8 · ARDEL CHRONICLE · ' + runNum + '회차 · SP ' + BUILD.sp;
    }
    if (el('titleSkillSub')) {
      el('titleSkillSub').textContent = 'SP ' + BUILD.sp + ' · 신속(한손) / 파쇄(양손)';
    }
    if (el('btnPauseDiff')) el('btnPauseDiff').textContent = '난이도: ' + diff.name;
  }

  function syncVisualLabels() {
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    const pal = KAEL.DATA_VFX.getActivePalette();
    const qual = KAEL.DATA_VFX.getActiveQuality();
    const aLbl = ASPECT_LABELS[cfg.aspectMode] || '자동 Hor+';
    el('btnTitleAspect').textContent = '화면비: ' + aLbl;
    el('btnPauseAspect').textContent = '화면비: ' + aLbl;
    el('btnPauseZoom').textContent = '줌: ' + Math.round(cfg.zoom * 100) + '%';
    el('btnTitleVfxPal').textContent = '검기 톤: ' + pal.label;
    el('btnPauseVfxPal').textContent = '검기 톤: ' + pal.label;
    el('btnTrainVfxPal').textContent = '검기: ' + pal.label;
    const qShort = qual.id === 'high' ? '상' : (qual.id === 'medium' ? '중' : '경량');
    el('btnTitleGfxQ').textContent = '광원 품질: ' + qShort;
    el('btnPauseGfxQ').textContent = '광원 품질: ' + qual.label;
    el('btnTrainGfxQ').textContent = '광원: ' + qShort;
    el('btnTrainGfxQ').classList.toggle('on', qual.id !== 'low');
  }

  let modalStack = [];

  function isSubModal(mode) {
    return mode === 'skilltree' || mode === 'keybind' || mode === 'save' || mode === 'settings';
  }

  function pushModal(nextMode) {
    const G = KAEL.SIM.state;
    if (!isSubModal(G.mode)) {
      G.prevMode = G.mode;
      modalStack = [];
    } else if (G.mode !== nextMode) {
      modalStack.push(G.mode);
    }
  }

  function openSkillTree() {
    const G = KAEL.SIM.state;
    if (G.mode === 'skilltree') { closeCustomModal(); return; }
    pushModal('skilltree');
    KAEL.INPUT.KEYBIND.listening = null;
    closeAllOverlays();
    G.mode = 'skilltree';
    renderSkillTree();
    el('skillTreeOverlay').classList.add('open');
    KAEL.AUDIO.ui();
  }

  function openKeybind() {
    const G = KAEL.SIM.state;
    if (G.mode === 'keybind') { closeCustomModal(); return; }
    pushModal('keybind');
    KAEL.INPUT.KEYBIND.listening = null;
    closeAllOverlays();
    G.mode = 'keybind';
    renderKeybind();
    el('keybindOverlay').classList.add('open');
    KAEL.AUDIO.ui();
  }

  function syncSaveUI() {
    if (!KAEL.SAVE) return;
    const store = KAEL.SAVE.loadStore();
    const contBtn = el('btnTitleContinue');
    if (contBtn) {
      document.querySelectorAll('.title-vmenu .tmenu-item').forEach(function (b) { b.classList.remove('sel'); });
      if (store.auto) {
        contBtn.style.display = '';
        if (el('titleContinueSub')) {
          el('titleContinueSub').textContent = store.auto.stageName + ' · ' + store.auto.difficultyName;
        }
        contBtn.classList.add('sel');
      } else {
        contBtn.style.display = 'none';
        if (el('btnStartGame')) el('btnStartGame').classList.add('sel');
      }
    }
    if (el('saveEndingCount')) {
      el('saveEndingCount').textContent = '발견 엔딩: ' + (store.endingsSeen ? store.endingsSeen.length : 0) + ' / 5';
    }
  }

  function openSaveModal() {
    const G = KAEL.SIM.state;
    if (G.mode === 'save') { closeCustomModal(); return; }
    pushModal('save');
    KAEL.INPUT.KEYBIND.listening = null;
    closeAllOverlays();
    G.mode = 'save';
    renderSaveSlots();
    el('saveOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
    KAEL.AUDIO.ui();
  }

  function renderSaveSlots() {
    if (!KAEL.SAVE) return;
    const G = KAEL.SIM.state;
    const store = KAEL.SAVE.loadStore();
    syncSaveUI();
    const canManualSave = !!(G.player && !G.training && G.prevMode !== 'title');
    if (el('saveGuideText')) {
      el('saveGuideText').innerHTML = canManualSave
        ? '자동저장은 <b>챕터 진입·클리어 시</b> 자동 갱신됩니다. 아래 수동 슬롯 1~3에 현재 챕터 진행(저울·은화·스킬·회차)을 저장하거나 불러올 수 있습니다.'
        : '타이틀 또는 연습장에서는 <b>불러오기</b>만 가능합니다. 수동 저장은 캠페인 진행 중 일시정지/정산 메뉴에서 사용할 수 있습니다.';
    }

    const wrap = el('saveList');
    if (!wrap) return;
    wrap.innerHTML = '';

    const entries = [
      { kind: 'auto', idx: -1, label: '자동저장 · 챕터 체크포인트', snap: store.auto },
      { kind: 'manual', idx: 0, label: '수동 저장 슬롯 1', snap: store.slots[0] },
      { kind: 'manual', idx: 1, label: '수동 저장 슬롯 2', snap: store.slots[1] },
      { kind: 'manual', idx: 2, label: '수동 저장 슬롯 3', snap: store.slots[2] }
    ];

    for (const ent of entries) {
      const row = document.createElement('div');
      row.className = 'save-row' + (ent.kind === 'auto' ? ' auto-slot' : '');
      const s = ent.snap;
      const runNum = s && s.build ? ((s.build.clearCount || 0) + 1) : 1;
      const infoTxt = s
        ? (s.stageName + ' · ' + s.difficultyName + ' · ' + runNum + '회차')
        : '비어 있는 슬롯';
      const subTxt = s
        ? ('저울 ' + (s.alignment >= 0 ? '+' : '') + s.alignment + ' · 은화 ' + s.silver + ' · 흉터 ' + s.scars + ' · SP ' + (s.build ? s.build.sp : 0) + ' · ' + s.savedStr)
        : (ent.kind === 'auto' ? '캠페인 챕터에 진입하면 자동으로 기록됩니다.' : '캠페인 중 [저장] 버튼으로 기록할 수 있습니다.');

      let btnsHtml = '';
      if (ent.kind === 'manual' && canManualSave) {
        btnsHtml += '<button type="button" class="gbtn pri" data-sact="save">저장</button>';
      }
      if (s) {
        btnsHtml += '<button type="button" class="gbtn cyan" data-sact="load">불러오기</button>';
        if (ent.kind === 'manual') {
          btnsHtml += '<button type="button" class="gbtn close-red" data-sact="del">삭제</button>';
        }
      }
      row.innerHTML = '<div class="save-meta"><div class="save-title">' + ent.label + '</div><div class="save-info">' + infoTxt + '</div><div class="save-sub">' + subTxt + '</div></div><div class="save-actions">' + btnsHtml + '</div>';

      row.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const act = btn.dataset.sact;
          if (act === 'save') {
            if (KAEL.SAVE.saveManual(ent.idx)) {
              KAEL.AUDIO.parry();
              renderSaveSlots();
              toast('수동 저장 슬롯 ' + (ent.idx + 1) + '에 저장 완료');
            }
          } else if (act === 'load') {
            KAEL.AUDIO.unlock();
            KAEL.AUDIO.parry();
            if (KAEL.SAVE.loadSlot(ent.kind, ent.idx)) {
              toast((ent.kind === 'auto' ? '자동저장' : ('슬롯 ' + (ent.idx + 1))) + ' 불러오기 완료');
            }
          } else if (act === 'del') {
            KAEL.SAVE.deleteManual(ent.idx);
            KAEL.AUDIO.ui();
            renderSaveSlots();
            toast('수동 저장 슬롯 ' + (ent.idx + 1) + ' 삭제 완료');
          }
        });
      });
      wrap.appendChild(row);
    }
  }

  function openSettingsModal() {
    const G = KAEL.SIM.state;
    if (G.mode === 'settings') { closeCustomModal(); return; }
    pushModal('settings');
    KAEL.INPUT.KEYBIND.listening = null;
    closeAllOverlays();
    G.mode = 'settings';
    syncControls();
    syncVisualLabels();
    if (el('btnTitleSfx')) el('btnTitleSfx').textContent = '효과음: ' + (KAEL.AUDIO.sfxOn ? 'ON' : 'OFF');
    if (el('btnTitleBgm')) el('btnTitleBgm').textContent = '전투 BGM: ' + (KAEL.AUDIO.bgmOn ? 'ON' : 'OFF');
    if (el('btnTitleRain')) el('btnTitleRain').textContent = '빗소리: ' + (KAEL.AUDIO.rainOn ? 'ON' : 'OFF');
    el('settingsOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
    KAEL.AUDIO.ui();
  }

  function closeCustomModal() {
    const G = KAEL.SIM.state;
    KAEL.INPUT.KEYBIND.listening = null;
    closeAllOverlays();
    if (modalStack.length > 0) {
      const parentModal = modalStack.pop();
      G.mode = parentModal;
      if (parentModal === 'settings') { syncControls(); syncVisualLabels(); el('settingsOverlay').classList.add('open'); }
      else if (parentModal === 'skilltree') { renderSkillTree(); el('skillTreeOverlay').classList.add('open'); }
      else if (parentModal === 'save') { renderSaveSlots(); el('saveOverlay').classList.add('open'); }
      else if (parentModal === 'keybind') { renderKeybind(); el('keybindOverlay').classList.add('open'); }
      KAEL.INPUT.Input.clearBuffer();
      KAEL.AUDIO.ui();
      return;
    }
    const back = (G.prevMode && !isSubModal(G.prevMode)) ? G.prevMode : (G.player ? 'play' : 'title');
    G.mode = back;
    if (back === 'title') { syncSaveUI(); syncDifficultyUI(); el('titleOverlay').classList.add('open'); }
    else if (back === 'pause') el('pauseOverlay').classList.add('open');
    else if (back === 'result') el('resultOverlay').classList.add('open');
    else if (back === 'camp') { renderCamp(); el('campOverlay').classList.add('open'); }
    KAEL.INPUT.Input.clearBuffer();
    syncControls();
    KAEL.AUDIO.ui();
  }

  function openCampModal(nextStageNum) {
    const G = KAEL.SIM.state;
    const nxt = Math.max(2, Math.min(4, nextStageNum || ((G.stage || 1) + 1)));
    G.campNextStage = nxt;
    modalStack = [];
    closeAllOverlays();
    G.mode = 'camp';
    renderCamp();
    el('campOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
    KAEL.AUDIO.chronicle();
  }

  function renderCamp() {
    const G = KAEL.SIM.state;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const SDB = KAEL.DATA_SKILLS.SKILL_DB;
    const KB = KAEL.INPUT.KEYBIND;
    const nxtNum = Math.max(2, Math.min(4, G.campNextStage || 2));
    const prevCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[nxtNum - 1] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[1];
    const nextCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[nxtNum] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[2];
    const bgSrc = (KAEL.DATA_ANIM.BG_ASSETS && KAEL.DATA_ANIM.BG_ASSETS[nextCfg.bgKey]) || KAEL.DATA_ANIM.BG_ASSETS.arben;

    if (el('imgCampNextBg')) el('imgCampNextBg').src = bgSrc;
    if (el('campNextRoman')) el('campNextRoman').textContent = 'CAMP INTERMISSION · ' + (nextCfg.chapterRoman || ('CHAPTER ' + nxtNum)) + ' 출정 준비';
    if (el('campNextTitle')) el('campNextTitle').textContent = nextCfg.title;
    if (el('campNextSub')) el('campNextSub').textContent = (nextCfg.subtitle || '') + '  ·  환경: ' + (nextCfg.weatherLabel || '');
    if (el('campSpBadge')) el('campSpBadge').textContent = '보유 SP: ' + BUILD.sp + ' · Stage ' + (BUILD.maxStageReached || nxtNum) + ' 해방';

    const rew = G.lastStageReward;
    const newList = (rew && rew.newlyUnlocked && rew.newlyUnlocked.length) ? rew.newlyUnlocked.join(' · ') : nextCfg.unlockTierNote;
    if (el('campUnlockBar')) {
      el('campUnlockBar').textContent = '신규 해방 및 보상: ' + newList + ' (보유 SP ' + BUILD.sp + ' — 아래 추천 편성 선택 또는 [스킬트리 직접 조정])';
    }
    if (el('campTipBox')) {
      el('campTipBox').textContent = '전술 브리핑: ' + (prevCfg.campTip || nextCfg.unlockTierNote || '장착 스킬과 A/B 특성을 정비하고 다음 챕터로 출정하세요.');
    }

    const pGrid = el('campPresetGrid');
    if (pGrid) {
      pGrid.innerHTML = '';
      for (const pr of (KAEL.DATA_SKILLS.BUILD_PRESETS || [])) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'camp-preset-card';
        const previewNames = pr.slots.map(function (sid, i) {
          if (BUILD.isUnlocked(sid)) return SDB[sid] ? SDB[sid].name : sid;
          const fb = (pr.fallbackSlots && pr.fallbackSlots[i]) || sid;
          return (SDB[fb] ? SDB[fb].name : fb) + '(대체)';
        }).join(' · ');
        card.innerHTML = '<span class="camp-preset-tier">' + (pr.tier || pr.tag) + '</span>' +
          '<span class="camp-preset-name">' + pr.name + '</span>' +
          '<span class="camp-preset-desc">' + pr.desc + '</span>' +
          '<span class="camp-preset-skills">' + previewNames + '</span>';
        card.addEventListener('click', function () {
          const res = BUILD.applyPreset(pr.id, { allowSubstitute: true });
          if (res.ok) {
            KAEL.AUDIO.parry();
            renderCamp();
            const subNote = res.substituted.length > 0 ? ' (미해금 슬롯은 현재 해금 스킬로 자동 보완)' : '';
            toast(pr.name + ' 적용 완료' + subNote);
          }
        });
        pGrid.appendChild(card);
      }
    }

    if (el('campCurSlots')) {
      const slotTxt = BUILD.slots.map(function (sid, i) {
        const def = SDB[sid];
        const key = KB.kbLabel(KB.kb[KAEL.INPUT.SLOT_ACTIONS[i]]);
        return '[' + key + '] ' + (def ? def.name : sid) + '(' + BUILD.getPerk(sid) + ')';
      }).join('  ·  ');
      const aDef = KAEL.DATA_SKILLS.AWAKE_DB[BUILD.awakeId] || KAEL.DATA_SKILLS.AWAKE_DB.awake_moon;
      el('campCurSlots').innerHTML = '<b>현재 편성:</b> ' + slotTxt + '  |  <b>각성:</b> ' + aDef.name;
    }

    if (el('btnCampDepart')) {
      el('btnCampDepart').textContent = (nextCfg.chapterRoman || ('STAGE ' + nxtNum)) + ' · ' + nextCfg.shortName + ' 출정 →';
    }
  }

  function renderSkillTree() {
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const SDB = KAEL.DATA_SKILLS.SKILL_DB;
    const KB = KAEL.INPUT.KEYBIND;
    const allOpen = KAEL.SIM.state.training || BUILD.freeUnlock;
    const runNum = (BUILD.clearCount || 0) + 1;
    el('stSpBadge').textContent = allOpen
      ? ('전체 해금 (' + runNum + '회차 자유 편성)')
      : ('SP: ' + BUILD.sp + ' · ' + runNum + '회차 · Stage ' + (BUILD.maxStageReached || 1));
    el('btnStFreeUnlock').textContent = BUILD.freeUnlock ? '자유 테스트: ON' : '전체 해금';

    const sBar = el('stSlotsBar');
    sBar.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const sid = BUILD.slots[i], def = SDB[sid], pk = BUILD.getPerk(sid);
      const isFix = BUILD.isSlotFixed(i);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-slot-pill' + (isFix ? ' fixed-slot' : '') + (stSelectedSlot === i ? ' active' : '');
      btn.innerHTML = '<img class="st-slot-icon" src="' + KAEL.DATA_ANIM.SKL_ICONS[sid] + '" alt="' + def.name + '" />' +
        '<div class="st-slot-meta"><span class="sl-k">슬롯' + (i + 1) + (isFix ? ' [고정 · ' : ' [') + KB.shortCombo(KAEL.INPUT.SLOT_ACTIONS[i]) + ']</span>' +
        '<span class="sl-n" style="color:' + def.color + '">' + def.name + '</span>' +
        '<span class="sl-p">특성 ' + pk + ': ' + def.perks[pk].name + '</span></div>';
      btn.addEventListener('click', function () {
        stSelectedSlot = i;
        if (!isFix) stLastCustomSlot = i;
        KAEL.AUDIO.ui(); renderSkillTree();
      });
      sBar.appendChild(btn);
    }

    const curSid = BUILD.slots[stSelectedSlot], curDef = SDB[curSid], curPk = BUILD.getPerk(curSid);
    const curFixed = BUILD.isSlotFixed(stSelectedSlot);
    const insp = el('stInspector');
    insp.innerHTML =
      '<div class="st-ins-left"><img src="' + KAEL.DATA_ANIM.SKL_ICONS[curSid] + '" alt="' + curDef.name + '" />' +
      '<div><div style="font-weight:700; color:' + curDef.color + '">슬롯 ' + (stSelectedSlot + 1) + (curFixed ? ' [고정] ' : ': ') + curDef.name + ' (CD ' + curDef.cd.toFixed(1) + 's)</div>' +
      '<div style="font-size:12px; color:#d8c8b4; margin-top:2px;">' + curDef.desc + '</div></div></div>' +
      '<div class="st-ins-perks">' +
      '<button type="button" class="pk-big ' + (curPk === 'A' ? 'on' : '') + '" data-pk="A"><b>특성 A · ' + curDef.perks.A.name + '</b>' + curDef.perks.A.desc + '</button>' +
      '<button type="button" class="pk-big ' + (curPk === 'B' ? 'on' : '') + '" data-pk="B"><b>특성 B · ' + curDef.perks.B.name + '</b>' + curDef.perks.B.desc + '</button>' +
      '</div>';
    insp.querySelectorAll('.pk-big').forEach(function (pb) {
      pb.addEventListener('click', function () {
        BUILD.perks[curSid] = pb.dataset.pk; BUILD.save();
        KAEL.AUDIO.ui(); syncControls(); renderSkillTree();
        toast(curDef.name + ' 특성 ' + pb.dataset.pk + ' 적용');
      });
    });

    const equipTarget = stSelectedSlot;
    const listWrap = el('stMainList');
    const presets = KAEL.DATA_SKILLS.BUILD_PRESETS || [];
    let presetHtml = '<div class="st-presets"><span class="st-pre-lbl">원클릭 추천 조합:</span>';
    for (const pr of presets) {
      presetHtml += '<button type="button" class="st-pre-btn" data-preset="' + pr.id + '" title="' + pr.desc + '"><b>' + pr.name + '</b> <span>' + pr.tag + '</span></button>';
    }
    presetHtml += '</div>';
    listWrap.innerHTML = presetHtml + '<div class="st-branches" id="stBranches"></div>';
    listWrap.querySelectorAll('.st-pre-btn').forEach(function (pb) {
      pb.addEventListener('click', function () {
        const res = BUILD.applyPreset(pb.dataset.preset, { allowSubstitute: true });
        if (!res.ok) {
          KAEL.AUDIO.hurt();
          toast('프리셋 적용 실패');
          return;
        }
        KAEL.AUDIO.parry();
        renderSkillTree();
        const subNote = res.substituted && res.substituted.length > 0 ? ' (상위 미해금 슬롯은 해금 스킬로 보완)' : '';
        toast(res.preset.name + ' 적용 완료' + subNote);
      });
    });

    const wrap = el('stBranches');
    for (const br of KAEL.DATA_SKILLS.SKILL_BRANCHES) {
      const col = document.createElement('div');
      col.className = 'st-col';
      col.innerHTML = '<div class="st-col-hd" style="color:' + br.color + '">' + br.name + '</div>';
      Object.values(SDB).filter((s) => s.branch === br.id).forEach(function (sk) {
        const unlocked = BUILD.isUnlocked(sk.id);
        const eqIdx = BUILD.slots.indexOf(sk.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'sk-card' + (unlocked ? '' : ' locked') + (eqIdx >= 0 ? ' equipped' : '') + (eqIdx === stSelectedSlot ? ' in-target' : '');
        const stageTag = (sk.unlockStage || 1) > 1 ? ('S' + sk.unlockStage + ' 해방 / SP ' + sk.spCost) : ('SP ' + sk.spCost + ' 해금');
        const bTxt = !unlocked
          ? stageTag
          : (eqIdx === equipTarget ? ('슬롯' + (equipTarget + 1) + ' 장착 중') : (eqIdx >= 0 ? ('슬롯' + (eqIdx + 1) + '↔' + (equipTarget + 1) + ' 교환') : ('슬롯' + (equipTarget + 1) + ' 장착')));
        const bCls = unlocked ? '' : 'lock';
        const tagsHtml = (sk.tags || []).map((tg) => '<span class="sk-tag ' + br.id + '">' + tg + '</span>').join('');
        const usageHtml = sk.usage ? ('<div class="sk-usage">▶ ' + sk.usage + '</div>') : '';
        card.innerHTML = '<img class="sk-card-icon" src="' + KAEL.DATA_ANIM.SKL_ICONS[sk.id] + '" alt="' + sk.name + '" />' +
          '<div class="sk-card-body"><div class="sk-top"><span class="sk-name" style="color:' + sk.color + '">' + sk.name + '<span class="sk-en">' + sk.en + '</span></span>' +
          '<span class="sk-badge ' + bCls + '">' + bTxt + '</span></div>' +
          (tagsHtml ? ('<div class="sk-tags">' + tagsHtml + '</div>') : '') +
          usageHtml +
          '<div class="sk-desc">' + sk.desc + '</div></div>';
        card.addEventListener('click', function () {
          if (!unlocked) {
            if (BUILD.sp < sk.spCost) { KAEL.AUDIO.hurt(); toast('Stage ' + (sk.unlockStage || 2) + ' 도달 시 자동 해방 · 또는 SP ' + sk.spCost + ' / [전체 해금]으로 즉시 사용'); return; }
            BUILD.sp -= sk.spCost; BUILD.unlocked.push(sk.id);
          }
          stSelectedSlot = equipTarget;
          stLastCustomSlot = equipTarget;
          BUILD.equipToSlot(equipTarget, sk.id);
          KAEL.AUDIO.parry(); renderSkillTree();
          toast('슬롯 ' + (equipTarget + 1) + '에 ' + sk.name + ' 장착 완료');
        });
        col.appendChild(card);
      });
      // Selectable Awakening Card at bottom of each Dual Tree (Swift -> 적월 일섬, Breaker -> 천강 양단)
      if (br.awakeId && KAEL.DATA_SKILLS.AWAKE_DB[br.awakeId]) {
        const aw = KAEL.DATA_SKILLS.AWAKE_DB[br.awakeId];
        const awUnlocked = BUILD.isAwakeUnlocked ? BUILD.isAwakeUnlocked(aw.id) : true;
        const isEqAw = BUILD.awakeId === aw.id;
        const awCard = document.createElement('button');
        awCard.type = 'button';
        awCard.className = 'sk-card' + (awUnlocked ? '' : ' locked') + (isEqAw ? ' equipped in-target' : '');
        const awBadge = !awUnlocked ? ('Stage ' + (aw.unlockStage || 4) + ' 해방') : (isEqAw ? '장착 중' : '각성 선택');
        awCard.innerHTML = '<img class="sk-card-icon" src="' + KAEL.DATA_ANIM.SKL_ICONS[aw.id] + '" alt="' + aw.name + '" />' +
          '<div class="sk-card-body"><div class="sk-top"><span class="sk-name" style="color:' + aw.color + '">[각성] ' + aw.name + '<span class="sk-en">' + aw.en + '</span></span>' +
          '<span class="sk-badge ' + (!awUnlocked ? 'lock' : (isEqAw ? 'fixed' : '')) + '">' + awBadge + '</span></div>' +
          '<div class="sk-usage">▶ ' + aw.role + '</div>' +
          '<div class="sk-desc">' + aw.desc + '</div></div>';
        awCard.addEventListener('click', function () {
          if (!awUnlocked) {
            KAEL.AUDIO.hurt();
            toast(aw.name + '은 Stage ' + (aw.unlockStage || 4) + ' 도달 또는 [전체 해금] 시 선택할 수 있습니다.');
            return;
          }
          BUILD.awakeId = aw.id; BUILD.save();
          KAEL.AUDIO.parry(); syncControls(); renderSkillTree();
          toast('각성 오의 변경: ' + aw.name);
        });
        col.appendChild(awCard);
      }
      wrap.appendChild(col);
    }
  }

  function renderKeybind() {
    const KB = KAEL.INPUT.KEYBIND;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    el('btnKbMoveMode').textContent = KB.moveMode === 'both' ? '이동: WASD+방향키' : '이동: 방향키 전용 (WASD 자유)';
    el('kbPadStatus').textContent = KAEL.INPUT.Input.padDiag
      ? ('감지된 패드: ' + KAEL.INPUT.Input.padDiag)
      : '감지된 패드 없음 (물리 버튼을 누르면 자동 인식 · 안드로이드 지문센서 더미 슬롯 자동 제외)';
    const grid = el('kbGrid');
    grid.innerHTML = '';
    for (const meta of KAEL.INPUT.ACTION_META) {
      const slotIdx = KAEL.INPUT.SLOT_ACTIONS.indexOf(meta.id);
      const subTxt = slotIdx >= 0 ? ('현재 장착: ' + KAEL.DATA_SKILLS.SKILL_DB[BUILD.slots[slotIdx]].name) : meta.sub;
      const isWaitKb = KB.listening && KB.listening.act === meta.id && KB.listening.type === 'kb';
      const isWaitPad = KB.listening && KB.listening.act === meta.id && KB.listening.type === 'pad';
      const row = document.createElement('div');
      row.className = 'kb-row';
      row.innerHTML = '<div><span class="kb-act">' + meta.name + '</span><span class="kb-sub">' + subTxt + '</span></div>' +
        '<button type="button" class="kb-btn ' + (isWaitKb ? 'wait' : '') + '" data-ktype="kb">' + (isWaitKb ? '키 입력...' : 'KB ' + KB.kbLabel(KB.kb[meta.id])) + '</button>' +
        '<button type="button" class="kb-btn ' + (isWaitPad ? 'wait' : '') + '" data-ktype="pad">' + (isWaitPad ? '버튼 입력...' : 'PAD ' + KB.padLabel(KB.pad[meta.id])) + '</button>';
      row.querySelectorAll('.kb-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          KB.listening = { act: meta.id, type: btn.dataset.ktype };
          KAEL.AUDIO.ui(); renderKeybind();
        });
      });
      grid.appendChild(row);
    }
  }

  const TRAIN_PRESETS = ['mobs', 'silas', 'rohan', 'markus', 'darius', 'corbin', 'duo_s3', 'duo_s4'];
  const TRAIN_PRESET_LABELS = {
    mobs: '잡졸 4종', silas: '보스: 실라스', rohan: '보스: 로한',
    markus: '보스: 마르쿠스', darius: '보스: 다리우스', corbin: '보스: 코르빈',
    duo_s3: '듀오: 다리우스+실라스', duo_s4: '듀오: 로한+코르빈'
  };
  let choiceCallback = null;

  function openRouteChoice(stageNum, onPick) {
    const G = KAEL.SIM.state;
    const st = KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB && KAEL.DATA_STORY.STORY_DB.stages[stageNum];
    if (!st || !st.routes) { if (onPick) onPick('A'); return; }
    closeAllOverlays();
    G.mode = 'choice';
    choiceCallback = onPick;
    el('choiceKicker').textContent = 'STAGE ' + stageNum + ' SCALE DECISION · 갈림길 선택';
    el('choiceTitle').textContent = st.title + ' — 어느 길로 돌파할 것인가';
    el('choiceSub').textContent = '현재 저울 성향: ' + (G.alignment >= 0 ? '+' : '') + G.alignment + ' · 보유 은화: ' + G.silver + ' · 대륙 흉터: ' + G.scars;
    el('choiceTagA').textContent = st.routes.A.label;
    el('choiceNameA').textContent = st.routes.A.title;
    el('choiceTagB').textContent = st.routes.B.label;
    el('choiceNameB').textContent = st.routes.B.title;
    el('btnChoiceA').classList.add('sel');
    el('btnChoiceB').classList.remove('sel');
    el('choiceOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
    KAEL.AUDIO.chronicle();
  }

  const TRAIN_BG_CYCLE = [
    { key: 'arben', weather: 'rain', label: '아르벤(비)' },
    { key: 'iron', weather: 'snow', label: '철등산(눈)' },
    { key: 'forest', weather: 'mist', label: '벨문숲(안개)' },
    { key: 'harbor', weather: 'storm', label: '왕도항구(폭풍)' }
  ];

  function syncTrainingButtons() {
    const G = KAEL.SIM.state;
    const trOn = !!(G.comboTrial && G.comboTrial.active);
    if (el('btnTrainComboMode')) {
      el('btnTrainComboMode').classList.toggle('on', trOn);
      el('btnTrainComboMode').textContent = trOn ? '콤보 수련: ON' : '콤보 수련: OFF';
    }
    if (el('btnTrainComboNext')) el('btnTrainComboNext').style.display = trOn ? '' : 'none';
    if (el('btnTrainComboReset')) el('btnTrainComboReset').style.display = trOn ? '' : 'none';
    if (el('btnTrainAiStop')) {
      el('btnTrainAiStop').classList.toggle('on', G.trainDummyStop);
      el('btnTrainAiStop').textContent = G.trainDummyStop ? '허수아비(공격중지): ON' : '적 AI 전투: ON';
    }
    if (el('btnTrainPreset')) {
      el('btnTrainPreset').textContent = '대상: ' + (TRAIN_PRESET_LABELS[G.trainPreset || 'mobs'] || G.trainPreset);
    }
    if (el('btnTrainBg')) {
      const bgInf = TRAIN_BG_CYCLE.find((b) => b.key === G.bgKey) || TRAIN_BG_CYCLE[0];
      el('btnTrainBg').textContent = '배경: ' + bgInf.label;
    }
  }

  function stepOverlayNav(overlayId) {
    const ov = el(overlayId);
    if (!ov || !ov.classList.contains('open')) return;
    const Input = KAEL.INPUT.Input;

    // Classic Arcade Title Navigation: Up/Down moves vertical menu, Left/Right directly cycles Difficulty!
    if (overlayId === 'titleOverlay') {
      if (Input.justPressed.uiLeft) {
        const d = KAEL.DATA_STAGE1.cycleDifficulty(-1);
        syncDifficultyUI(); KAEL.AUDIO.ui();
        toast('난이도: ' + d.name);
        return;
      }
      if (Input.justPressed.uiRight) {
        const d = KAEL.DATA_STAGE1.cycleDifficulty(1);
        syncDifficultyUI(); KAEL.AUDIO.ui();
        toast('난이도: ' + d.name);
        return;
      }
    }

    const selector = overlayId === 'titleOverlay' ? '.title-vmenu button' : 'button';
    const btns = Array.from(ov.querySelectorAll(selector)).filter(function (b) {
      return !b.disabled && b.offsetParent !== null && b.style.display !== 'none';
    });
    if (!btns.length) return;
    let idx = btns.findIndex(function (b) { return b.classList.contains('sel'); });
    if (idx < 0) {
      idx = 0;
      btns[0].classList.add('sel');
    }
    if (overlayId === 'choiceOverlay') {
      if (Input.justPressed.digit1 && btns[0]) { btns[0].click(); return; }
      if (Input.justPressed.digit2 && btns[1]) { btns[1].click(); return; }
    }
    let delta = 0;
    if (overlayId === 'titleOverlay') {
      if (Input.justPressed.uiUp) delta = -1;
      else if (Input.justPressed.uiDown) delta = 1;
    } else {
      if (Input.justPressed.uiLeft || Input.justPressed.uiUp) delta = -1;
      else if (Input.justPressed.uiRight || Input.justPressed.uiDown) delta = 1;
    }
    if (delta !== 0) {
      btns[idx].classList.remove('sel');
      idx = (idx + delta + btns.length) % btns.length;
      btns[idx].classList.add('sel');
      try { btns[idx].scrollIntoView({ block: 'nearest' }); } catch (e) {}
      KAEL.AUDIO.ui();
    }
    if (Input.consume('skillA') || Input.consume('attack')) {
      Input.clearBuffer();
      btns[idx].click();
    }
  }

  function pickRouteChoice(branch) {
    const cb = choiceCallback;
    choiceCallback = null;
    closeAllOverlays();
    KAEL.AUDIO.parry();
    if (cb) cb(branch);
  }

  function showSettlement(victory, endingObj) {
    const G = KAEL.SIM.state;
    G.mode = 'result';
    G.lastResultVictory = !!victory;
    closeAllOverlays();
    const sCfg = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[G.stage] || KAEL.DATA_STAGE1.CAMPAIGN_STAGES[1];
    const score = (victory ? 540 : 100) + G.maxCombo * 16 + G.parries * 85 + G.guardBreaks * 45 - G.dmgTaken * 1.5;
    const rank = !victory ? 'D' : (score >= 920 ? 'SSS' : score >= 760 ? 'SS' : score >= 620 ? 'S' : score >= 460 ? 'A' : 'B');
    el('resKicker').textContent = victory
      ? (endingObj ? ('CAMPAIGN COMPLETE · 정본 엔딩 ' + endingObj.code) : ('STAGE ' + G.stage + ' CLEAR · ARDEL CHRONICLE'))
      : ('DEFEATED · STAGE ' + G.stage + ' 전선 이탈');
    el('resTitle').textContent = victory
      ? (endingObj ? ('「' + endingObj.title + '」') : (sCfg.shortName + ' 돌파 완료'))
      : '쓰러진 용병 — 다시 검을 잡을 것인가';
    el('resRankBadge').textContent = rank;
    const diff = KAEL.DATA_STAGE1.getActiveDifficulty();
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const rew = G.lastStageReward;
    const rewardLine = (victory && rew)
      ? ('<div class="stat-line"><span>클리어 보상 / 회차 숙련</span><b>SP +' + rew.bonusSp + ' (보유 ' + BUILD.sp + ' SP) · ' + ((BUILD.clearCount || 0) + 1) + '회차 (+' + Math.round(((BUILD.getRunAtkMult ? BUILD.getRunAtkMult() : 1) - 1) * 100) + '% ATK)</b></div>')
      : '';
    el('resStats').innerHTML =
      rewardLine +
      '<div class="stat-line"><span>난이도 / 최대 콤보</span><b>' + diff.name + ' · ' + G.maxCombo + ' HIT</b></div>' +
      '<div class="stat-line"><span>저스트 패링 / 가드 브레이크</span><b>' + G.parries + '회 / ' + G.guardBreaks + '회</b></div>' +
      '<div class="stat-line"><span>처치한 적 / 받은 피해</span><b>' + G.kills + '명 / ' + Math.round(G.dmgTaken) + ' HP</b></div>' +
      '<div class="stat-line"><span>저울 성향 / 보유 은화 / 흉터</span><b>' + (G.alignment >= 0 ? '+' : '') + G.alignment + ' / ' + G.silver + ' 은화 / 흉터 ' + G.scars + '</b></div>';
    const nextBtn = el('btnResultNext');
    if (nextBtn) {
      if (victory && G.stage < 4) {
        const nxt = KAEL.DATA_STAGE1.CAMPAIGN_STAGES[G.stage + 1];
        nextBtn.style.display = '';
        nextBtn.dataset.mode = 'camp';
        nextBtn.textContent = '야영지 정비 · ' + (nxt ? nxt.shortName : ('Stage ' + (G.stage + 1))) + ' 준비 →';
        nextBtn.classList.add('sel');
        el('btnResultRetry').classList.remove('sel');
      } else if (victory && G.stage >= 4) {
        const order = KAEL.DATA_STAGE1.DIFFICULTY_ORDER;
        const nextDiffId = order[Math.min(order.length - 1, order.indexOf(diff.id) + 1)];
        const nextDiff = KAEL.DATA_STAGE1.DIFFICULTY_DEFS[nextDiffId];
        nextBtn.style.display = '';
        nextBtn.dataset.mode = 'ngPlus';
        nextBtn.dataset.nextDiff = nextDiffId;
        nextBtn.textContent = ((BUILD.clearCount || 0) + 1) + '회차 시작 (' + nextDiff.name + ' 승급)';
        nextBtn.classList.add('sel');
        el('btnResultRetry').classList.remove('sel');
      } else {
        nextBtn.style.display = 'none';
        nextBtn.classList.remove('sel');
        el('btnResultRetry').classList.add('sel');
      }
    }
    syncDifficultyUI();
    el('resultOverlay').classList.add('open');
    KAEL.INPUT.Input.clearBuffer();
  }

  function cyclePalette() {
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    const cyc = KAEL.DATA_VFX.VFX_PAL_CYCLE;
    cfg.vfxPalette = cyc[(cyc.indexOf(cfg.vfxPalette) + 1) % cyc.length];
    KAEL.DATA_VFX.saveViewCfg();
    syncVisualLabels();
    KAEL.AUDIO.ui();
    toast('검기 팔레트 전환: ' + KAEL.DATA_VFX.getActivePalette().label);
  }

  function cycleGfxQuality() {
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    const cyc = KAEL.DATA_VFX.GFX_QUALITY_CYCLE;
    cfg.gfxQuality = cyc[(cyc.indexOf(cfg.gfxQuality) + 1) % cyc.length];
    KAEL.DATA_VFX.saveViewCfg();
    syncVisualLabels();
    KAEL.AUDIO.ui();
    toast('광원·이펙트 품질: ' + KAEL.DATA_VFX.getActiveQuality().label);
  }

  function cycleAspect() {
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    cfg.aspectMode = ASPECT_CYCLE[(ASPECT_CYCLE.indexOf(cfg.aspectMode) + 1) % ASPECT_CYCLE.length];
    KAEL.RENDER_PIXI.resize();
    syncVisualLabels();
    KAEL.AUDIO.ui();
    toast('화면비 변경: ' + ASPECT_LABELS[cfg.aspectMode]);
  }

  function cycleZoom() {
    const cfg = KAEL.DATA_VFX.VIEW_CFG;
    cfg.zoom = ZOOM_CYCLE[(ZOOM_CYCLE.indexOf(cfg.zoom) + 1) % ZOOM_CYCLE.length];
    KAEL.RENDER_PIXI.resize();
    syncVisualLabels();
    KAEL.AUDIO.ui();
    toast('카메라 줌: ' + Math.round(cfg.zoom * 100) + '%');
  }

  function bindEvents() {
    const KB = KAEL.INPUT.KEYBIND;
    const G = KAEL.SIM.state;
    const BUILD = KAEL.DATA_SKILLS.BUILD;

    el('btnStartGame').addEventListener('click', function () { KAEL.AUDIO.unlock(); KAEL.AUDIO.ui(); KAEL.SIM.startGame(false); });
    if (el('btnTitleContinue')) el('btnTitleContinue').addEventListener('click', function () {
      KAEL.AUDIO.unlock(); KAEL.AUDIO.parry();
      if (KAEL.SAVE && KAEL.SAVE.loadSlot('auto')) toast('챕터 자동저장 이어하기');
    });
    if (el('btnTitleSaves')) el('btnTitleSaves').addEventListener('click', openSaveModal);
    if (el('btnTitleSettings')) el('btnTitleSettings').addEventListener('click', openSettingsModal);
    if (el('btnSettingsClose')) el('btnSettingsClose').addEventListener('click', closeCustomModal);
    if (el('btnPauseSaves')) el('btnPauseSaves').addEventListener('click', openSaveModal);
    if (el('btnResultSaves')) el('btnResultSaves').addEventListener('click', openSaveModal);
    if (el('btnSaveClose')) el('btnSaveClose').addEventListener('click', closeCustomModal);
    if (el('btnStartComboDojo')) el('btnStartComboDojo').addEventListener('click', function () {
      KAEL.AUDIO.unlock(); KAEL.AUDIO.parry(); KAEL.SIM.startGame(true, null, { comboDojo: true });
    });
    el('btnStartTraining').addEventListener('click', function () { KAEL.AUDIO.unlock(); KAEL.AUDIO.ui(); KAEL.SIM.startGame(true, null, { comboDojo: false }); });
    if (el('btnResultSkill')) el('btnResultSkill').addEventListener('click', openSkillTree);
    if (el('btnCampSkillTree')) el('btnCampSkillTree').addEventListener('click', openSkillTree);
    if (el('btnCampSave')) el('btnCampSave').addEventListener('click', openSaveModal);
    if (el('btnCampDepart')) el('btnCampDepart').addEventListener('click', function () {
      KAEL.AUDIO.unlock(); KAEL.AUDIO.parry();
      KAEL.SIM.enterStage(G.campNextStage || ((G.stage || 1) + 1));
    });
    if (el('btnDiffPrev')) el('btnDiffPrev').addEventListener('click', function () {
      const d = KAEL.DATA_STAGE1.cycleDifficulty(-1);
      syncDifficultyUI(); KAEL.AUDIO.ui();
      toast('난이도: ' + d.name + ' (적 체력 ' + d.hpMult + '배)');
    });
    if (el('btnDiffNext')) el('btnDiffNext').addEventListener('click', function () {
      const d = KAEL.DATA_STAGE1.cycleDifficulty(1);
      syncDifficultyUI(); KAEL.AUDIO.ui();
      toast('난이도: ' + d.name + ' (적 체력 ' + d.hpMult + '배)');
    });
    [1, 2, 3, 4].forEach(function (n) {
      const tb = el('btnJumpS' + n);
      if (tb) tb.addEventListener('click', function () { KAEL.AUDIO.unlock(); KAEL.AUDIO.ui(); KAEL.SIM.startGame(false, n); });
      const pb = el('btnPauseS' + n);
      if (pb) pb.addEventListener('click', function () { KAEL.AUDIO.unlock(); KAEL.AUDIO.ui(); KAEL.SIM.enterStage(n, { freshRun: false }); });
    });
    if (el('btnChoiceA')) el('btnChoiceA').addEventListener('click', function () { pickRouteChoice('A'); });
    if (el('btnChoiceB')) el('btnChoiceB').addEventListener('click', function () { pickRouteChoice('B'); });
    el('btnTitleSkill').addEventListener('click', openSkillTree);
    el('btnPauseSkill').addEventListener('click', openSkillTree);
    el('btnTitleKeybind').addEventListener('click', openKeybind);
    el('btnPauseKeybind').addEventListener('click', openKeybind);
    el('btnTitleVfxPal').addEventListener('click', cyclePalette);
    el('btnPauseVfxPal').addEventListener('click', cyclePalette);
    el('btnTrainVfxPal').addEventListener('click', cyclePalette);
    document.querySelectorAll('.diff-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const d = KAEL.DATA_STAGE1.setDifficulty(btn.dataset.diff);
        syncDifficultyUI();
        KAEL.AUDIO.ui();
        toast('난이도 설정: ' + d.name + ' (적 체력 ' + d.hpMult + '배)');
      });
    });
    if (el('btnPauseDiff')) el('btnPauseDiff').addEventListener('click', function () {
      const d = KAEL.DATA_STAGE1.cycleDifficulty();
      syncDifficultyUI();
      if (G.training) KAEL.SIM.spawnTrainingDummies();
      KAEL.AUDIO.ui();
      toast('난이도 변경: ' + d.name + ' (적 체력 ' + d.hpMult + '배' + (G.training ? ' · 즉시 적용' : ' · 다음 웨이브/재시작 반영') + ')');
    });
    el('btnTitleGfxQ').addEventListener('click', cycleGfxQuality);
    el('btnPauseGfxQ').addEventListener('click', cycleGfxQuality);
    el('btnTrainGfxQ').addEventListener('click', cycleGfxQuality);
    el('btnTitleAspect').addEventListener('click', cycleAspect);
    el('btnPauseAspect').addEventListener('click', cycleAspect);
    el('btnPauseZoom').addEventListener('click', cycleZoom);

    const toggleSwap = function () {
      KB.setSwapAB(!KB.swapAB); syncControls(); KAEL.AUDIO.ui();
      toast(KB.swapAB ? '패드 배열: Nintendo 적용' : '패드 배열: Xbox 적용');
    };
    el('btnTitleSwapAB').addEventListener('click', toggleSwap);
    el('btnPauseSwapAB').addEventListener('click', toggleSwap);

    const toggleTouch = function () {
      const m = KAEL.INPUT.Input.toggleTouchMode();
      const lbl = '터치 패드: ' + (m === 'on' ? 'ON' : 'OFF');
      el('btnTitleTouch').textContent = lbl; el('btnPauseTouch').textContent = lbl; KAEL.AUDIO.ui();
    };
    el('btnTitleTouch').addEventListener('click', toggleTouch);
    el('btnPauseTouch').addEventListener('click', toggleTouch);

    const toggleFull = function () {
      KAEL.AUDIO.ui();
      if (!document.fullscreenElement) (document.documentElement.requestFullscreen || function () { return Promise.reject(); }).call(document.documentElement).catch(function () {});
      else (document.exitFullscreen || function () {}).call(document);
    };
    el('btnTitleFull').addEventListener('click', toggleFull);
    el('btnPauseFull').addEventListener('click', toggleFull);

    el('btnHudMenu').addEventListener('click', function () {
      if (G.mode === 'play') { G.mode = 'pause'; el('pauseOverlay').classList.add('open'); KAEL.AUDIO.ui(); }
    });
    el('btnResume').addEventListener('click', function () { closeAllOverlays(); G.mode = 'play'; KAEL.AUDIO.ui(); });
    const onToggleSfx = function () {
      const txt = '효과음: ' + (KAEL.AUDIO.toggleSfx() ? 'ON' : 'OFF');
      el('btnPauseSfx').textContent = txt; if (el('btnTitleSfx')) el('btnTitleSfx').textContent = txt;
    };
    const onToggleBgm = function () {
      const txt = '전투 BGM: ' + (KAEL.AUDIO.toggleBgm() ? 'ON' : 'OFF');
      el('btnPauseBgm').textContent = txt; if (el('btnTitleBgm')) el('btnTitleBgm').textContent = txt;
    };
    const onToggleRain = function () {
      const txt = '빗소리: ' + (KAEL.AUDIO.toggleRain() ? 'ON' : 'OFF');
      if (el('btnPauseRain')) el('btnPauseRain').textContent = txt;
      if (el('btnTitleRain')) el('btnTitleRain').textContent = txt;
    };
    el('btnPauseSfx').addEventListener('click', onToggleSfx);
    if (el('btnTitleSfx')) el('btnTitleSfx').addEventListener('click', onToggleSfx);
    el('btnPauseBgm').addEventListener('click', onToggleBgm);
    if (el('btnTitleBgm')) el('btnTitleBgm').addEventListener('click', onToggleBgm);
    if (el('btnPauseRain')) el('btnPauseRain').addEventListener('click', onToggleRain);
    if (el('btnTitleRain')) el('btnTitleRain').addEventListener('click', onToggleRain);
    el('btnPauseVib').addEventListener('click', function (e) { e.target.textContent = '진동: ' + (KAEL.AUDIO.Haptics.toggle() ? 'ON' : 'OFF'); });

    const toggleBox = function () {
      G.showHitboxes = !G.showHitboxes;
      const lbl = '판정선: ' + (G.showHitboxes ? 'ON' : 'OFF');
      el('btnPauseBox').textContent = lbl; el('btnTrainBox').textContent = lbl;
      el('btnTrainBox').classList.toggle('on', G.showHitboxes);
      KAEL.AUDIO.ui();
    };
    el('btnPauseBox').addEventListener('click', toggleBox);
    el('btnTrainBox').addEventListener('click', toggleBox);

    el('btnPauseTrain').addEventListener('click', function () { KAEL.AUDIO.ui(); KAEL.SIM.startGame(true); });
    el('btnPauseRestart').addEventListener('click', function () {
      KAEL.AUDIO.ui();
      if (G.training) KAEL.SIM.startGame(true);
      else KAEL.SIM.enterStage(G.stage || 1, { skipIntro: true });
    });
    const goTitle = function () {
      closeAllOverlays(); G.training = false; document.body.classList.remove('training-on');
      G.mode = 'title'; syncSaveUI(); syncDifficultyUI(); el('titleOverlay').classList.add('open'); KAEL.AUDIO.ui();
    };
    el('btnPauseTitle').addEventListener('click', goTitle);
    el('btnResultTitle').addEventListener('click', goTitle);
    if (el('btnResultNext')) el('btnResultNext').addEventListener('click', function (e) {
      KAEL.AUDIO.ui();
      if (e.currentTarget.dataset.mode === 'ngPlus') {
        const nd = e.currentTarget.dataset.nextDiff;
        if (nd) KAEL.DATA_STAGE1.setDifficulty(nd);
        syncDifficultyUI();
        KAEL.SIM.startGame(false, 1);
      } else if (e.currentTarget.dataset.mode === 'camp') {
        openCampModal((G.stage || 1) + 1);
      } else {
        KAEL.SIM.enterStage((G.stage || 1) + 1);
      }
    });
    el('btnResultRetry').addEventListener('click', function () {
      KAEL.AUDIO.ui(); KAEL.SIM.enterStage(G.stage || 1, { skipIntro: true });
    });
    el('btnResultTrain').addEventListener('click', function () { KAEL.AUDIO.ui(); KAEL.SIM.startGame(true, null, { comboDojo: true }); });

    if (el('btnTrainComboMode')) el('btnTrainComboMode').addEventListener('click', function () {
      const nextOn = !(G.comboTrial && G.comboTrial.active);
      KAEL.SIM.setComboTrialActive(nextOn);
      KAEL.AUDIO.ui();
      toast(nextOn ? '추천 콤보 수련 모드 ON' : '자유 연습 모드 전환');
    });
    if (el('btnTrainComboNext')) el('btnTrainComboNext').addEventListener('click', function () {
      const tr = KAEL.SIM.initComboTrial((G.comboTrial.idx || 0) + 1);
      KAEL.AUDIO.parry();
      if (tr) toast('트라이얼 변경: [' + tr.tier + '] ' + tr.name);
    });
    if (el('btnTrainComboReset')) el('btnTrainComboReset').addEventListener('click', function () {
      KAEL.SIM.initComboTrial(G.comboTrial.idx || 0);
      KAEL.AUDIO.ui();
      toast('현재 콤보 트라이얼 초기화');
    });
    if (el('btnTrainBg')) el('btnTrainBg').addEventListener('click', function () {
      const curIdx = TRAIN_BG_CYCLE.findIndex((b) => b.key === G.bgKey);
      const nxt = TRAIN_BG_CYCLE[(curIdx + 1) % TRAIN_BG_CYCLE.length];
      G.bgKey = nxt.key; G.weather = nxt.weather;
      syncTrainingButtons();
      KAEL.AUDIO.ui();
      toast('연습장 배경·날씨 전환: ' + nxt.label);
    });

    if (el('btnTrainAiStop')) el('btnTrainAiStop').addEventListener('click', function (e) {
      G.trainDummyStop = !G.trainDummyStop;
      e.target.classList.toggle('on', G.trainDummyStop);
      e.target.textContent = G.trainDummyStop ? '허수아비(공격중지): ON' : '적 AI 전투: ON';
      KAEL.AUDIO.ui();
      toast(G.trainDummyStop ? '허수아비 모드 ON (적이 공격하지 않습니다)' : '적 AI 전투 ON (패링·실전 테스트)');
    });
    if (el('btnTrainPreset')) el('btnTrainPreset').addEventListener('click', function (e) {
      const idx = TRAIN_PRESETS.indexOf(G.trainPreset || 'mobs');
      const next = TRAIN_PRESETS[(idx + 1) % TRAIN_PRESETS.length];
      KAEL.SIM.spawnTrainingDummies(next);
      e.target.textContent = '대상: ' + (TRAIN_PRESET_LABELS[next] || next);
      KAEL.AUDIO.parry();
      toast('연습장 대상 변경: ' + (TRAIN_PRESET_LABELS[next] || next));
    });

    el('btnTrainNoCd').addEventListener('click', function (e) {
      G.trainNoCd = !G.trainNoCd; e.target.classList.toggle('on', G.trainNoCd);
      e.target.textContent = '쿨타임 0: ' + (G.trainNoCd ? 'ON' : 'OFF'); KAEL.AUDIO.ui();
    });
    el('btnTrainMaxAwake').addEventListener('click', function () {
      if (G.player) { G.player.awake = 100; KAEL.AUDIO.parry(); toast('각성 게이지 100% 충전 완료'); }
    });
    el('btnTrainSpawn').addEventListener('click', function () {
      KAEL.SIM.spawnTrainingDummies(); KAEL.AUDIO.ui(); toast('연습장 적·화약통 리셋 완료');
    });

    el('btnStClose').addEventListener('click', closeCustomModal);
    el('btnKbClose').addEventListener('click', closeCustomModal);
    el('btnStFreeUnlock').addEventListener('click', function () { BUILD.freeUnlock = !BUILD.freeUnlock; BUILD.save(); renderSkillTree(); KAEL.AUDIO.ui(); });
    el('btnStReset').addEventListener('click', function () { BUILD.reset(); syncControls(); renderSkillTree(); KAEL.AUDIO.ui(); });
    el('btnKbMoveMode').addEventListener('click', function () {
      if (KB.moveMode === 'arrows' && KB.hasWasdBinding()) { KAEL.AUDIO.hurt(); toast('W/A/S/D 키가 스킬에 할당되어 방향키 전용이 유지됩니다.'); return; }
      KB.moveMode = KB.moveMode === 'both' ? 'arrows' : 'both'; KB.save(); syncControls(); renderKeybind(); KAEL.AUDIO.ui();
    });
    el('btnKbPresetDefault').addEventListener('click', function () { KB.applyKbPreset(KAEL.INPUT.KB_PRESET_DEFAULT); renderKeybind(); KAEL.AUDIO.parry(); toast('던파 기본 프리셋 적용'); });
    el('btnKbPresetArcade').addEventListener('click', function () { KB.applyKbPreset(KAEL.INPUT.KB_PRESET_ARCADE); renderKeybind(); KAEL.AUDIO.parry(); toast('양손 클래식 프리셋 적용'); });
    el('btnPadPresetXbox').addEventListener('click', function () { KB.setSwapAB(false); syncControls(); renderKeybind(); KAEL.AUDIO.parry(); toast('Xbox 패드 프리셋 적용'); });
    el('btnPadPresetNintendo').addEventListener('click', function () { KB.setSwapAB(true); syncControls(); renderKeybind(); KAEL.AUDIO.parry(); toast('Nintendo 패드 프리셋 적용'); });

    el('btnChronNext').addEventListener('click', advanceChronicle);
    el('btnChronSkip').addEventListener('click', skipChronicle);
    el('chronicleOverlay').addEventListener('click', function (e) { if (e.target === e.currentTarget || e.target.closest('.chron-body')) advanceChronicle(); });
    el('dialogueOverlay').addEventListener('click', function (e) { if (!e.target.closest('#btnDialogueSkip') && G.mode === 'dialogue') advanceDialogue(); });
    el('btnDialogueSkip').addEventListener('click', function (e) { e.stopPropagation(); skipDialogue(); });

    document.querySelectorAll('.title-vmenu .tmenu-item').forEach(function (btn) {
      btn.addEventListener('mouseenter', function () {
        document.querySelectorAll('.title-vmenu .tmenu-item').forEach(function (b) { b.classList.remove('sel'); });
        btn.classList.add('sel');
      });
    });

    el('btnPauseVib').textContent = '진동: ' + (KAEL.AUDIO.Haptics.enabled ? 'ON' : 'OFF');
    syncControls();
    syncVisualLabels();
    syncDifficultyUI();
    syncSaveUI();
  }

  function playEndingSequence(endingOrCode, onDone) {
    const endObj = typeof endingOrCode === 'string'
      ? (KAEL.DATA_STORY && KAEL.DATA_STORY.STORY_DB && KAEL.DATA_STORY.STORY_DB.endings[endingOrCode])
      : endingOrCode;
    if (!endObj) { if (onDone) onDone(); return; }
    if (endObj.closingScene && endObj.closingScene.lines && endObj.closingScene.lines.length) {
      startDialogue(endObj.closingScene, function () { openChronicle(endObj, onDone); });
    } else {
      openChronicle(endObj, onDone);
    }
  }

  KAEL.UI = {
    toast, closeAllOverlays, resetSkipHold, stepSkipHold,
    openChronicle, advanceChronicle, skipChronicle,
    startDialogue, stepDialogue, advanceDialogue, skipDialogue, playEndingSequence,
    openRouteChoice, stepOverlayNav, openSaveModal, openSettingsModal, openCampModal, syncTrainingButtons, syncSaveUI, syncDifficultyUI,
    syncControls, syncVisualLabels, renderKeybind, closeCustomModal, showSettlement,
    bindEvents
  };
})(window);
