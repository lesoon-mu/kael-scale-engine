/* =========================================================================
 * KAEL.INPUT — PC DNF-Style Keybind + Android Anti-Dummy Multi-Gamepad
 * + 0.145s Input Buffer + 0.5s Hold Skip + Virtual Touch Pad
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const LS_SWAP_KEY = 'ardel_v09_swapab';
  const LS_KEYBIND_KEY = 'kael_keybind_v050';

  const ACTION_META = [
    { id: 'attack',    name: '한손 약공격 (균열 축적)', sub: '신속 4연타 (매 타격 균열 +1) · 질주 관통' },
    { id: 'heavy',     name: '양손 강공격 (균열 기폭)', sub: '단독 2연 강참 · 약공 중 X-X-D / X-X-X-D 파생 기폭' },
    { id: 'dodge',     name: '긴급회피 · 기상',         sub: '무적 회피 / 다운 시 퀵스탠딩' },
    { id: 'skillA',    name: '스킬 슬롯 1 (자유)',      sub: '신속/파쇄 자유 장착 스킬 1 발동' },
    { id: 'skillY',    name: '스킬 슬롯 2 (자유)',      sub: '신속/파쇄 자유 장착 스킬 2 발동' },
    { id: 'skillR1',   name: '스킬 슬롯 3 (자유)',      sub: '신속/파쇄 자유 장착 스킬 3 발동' },
    { id: 'skillR2',   name: '스킬 슬롯 4 (자유)',      sub: '신속/파쇄 자유 장착 스킬 4 발동' },
    { id: 'guard',     name: '가드 · 저스트 패링',       sub: '홀드 가드 / 직전 패링 반사 (+10 HP)' },
    { id: 'awakening', name: '각성 오의 (R / SEL)',      sub: '게이지 100% 시 선택 각성(적월 일섬/천강 양단) 발동' },
    { id: 'pause',     name: '일시정지 / 옵션',          sub: '메뉴 열기 · 컷신 0.5초 홀드 스킵' }
  ];
  const SLOT_ACTIONS = ['skillA', 'skillY', 'skillR1', 'skillR2'];

  const KB_PRESET_DEFAULT = {
    moveMode: 'arrows',
    kb: {
      attack: 'KeyX', heavy: 'KeyD', dodge: 'KeyA', skillA: 'KeyS',
      skillY: 'KeyQ', skillR1: 'KeyW', skillR2: 'KeyE',
      guard: 'Space', awakening: 'KeyR', pause: 'Escape'
    }
  };

  const KB_PRESET_ARCADE = {
    moveMode: 'both',
    kb: {
      attack: 'KeyJ', heavy: 'KeyK', dodge: 'KeyL', skillA: 'KeyU',
      skillY: 'KeyI', skillR1: 'KeyO', skillR2: 'KeyP',
      guard: 'Space', awakening: 'KeyH', pause: 'Escape'
    }
  };

  const PAD_PRESET_XBOX = {
    attack: 2, heavy: 3, dodge: 1, skillA: 0,
    guard: 4, skillY: 6, skillR1: 5, skillR2: 7, awakening: 8, pause: 9
  };

  const PAD_PRESET_NINTENDO = {
    attack: 3, heavy: 2, dodge: 0, skillA: 1,
    guard: 4, skillY: 6, skillR1: 5, skillR2: 7, awakening: 8, pause: 9
  };

  let swapAB = false;
  try { swapAB = localStorage.getItem(LS_SWAP_KEY) === '1'; } catch (e) {}

  let touchMode = 'auto';

  const KEYBIND = {
    moveMode: KB_PRESET_DEFAULT.moveMode,
    kb: Object.assign({}, KB_PRESET_DEFAULT.kb),
    pad: Object.assign({}, swapAB ? PAD_PRESET_NINTENDO : PAD_PRESET_XBOX),
    listening: null,

    get swapAB() { return swapAB; },
    setSwapAB(val) {
      swapAB = !!val;
      try { localStorage.setItem(LS_SWAP_KEY, swapAB ? '1' : '0'); } catch (e) {}
      this.pad = Object.assign({}, swapAB ? PAD_PRESET_NINTENDO : PAD_PRESET_XBOX);
      this.save();
    },

    hasWasdBinding() {
      const vals = Object.values(this.kb);
      return ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => vals.includes(k));
    },

    applyKbPreset(preset) {
      this.moveMode = preset.moveMode;
      this.kb = Object.assign({}, preset.kb);
      if (this.moveMode === 'both' && this.hasWasdBinding()) this.moveMode = 'arrows';
      this.listening = null;
      this.save();
      if (KAEL.UI) KAEL.UI.syncControls();
    },

    load() {
      try {
        const raw = localStorage.getItem(LS_KEYBIND_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          if (d.moveMode === 'arrows' || d.moveMode === 'both') this.moveMode = d.moveMode;
          if (d.kb) {
            delete d.kb.ring; delete d.kb.resolve; delete d.kb.stance;
            this.kb = Object.assign({}, KB_PRESET_DEFAULT.kb, d.kb);
          }
          if (d.pad) {
            delete d.pad.ring; delete d.pad.resolve; delete d.pad.stance;
            this.pad = Object.assign({}, PAD_PRESET_XBOX, d.pad);
          }
        }
        if (this.moveMode === 'both' && this.hasWasdBinding()) this.moveMode = 'arrows';
      } catch (e) {}
    },

    save() {
      try {
        localStorage.setItem(LS_KEYBIND_KEY, JSON.stringify({
          moveMode: this.moveMode,
          kb: this.kb,
          pad: this.pad
        }));
      } catch (e) {}
    },

    kbLabel(code) {
      if (!code) return '-';
      if (code.startsWith('Key')) return code.slice(3);
      if (code.startsWith('Digit')) return code.slice(5);
      const map = {
        Space: 'SPC', ShiftLeft: 'LSHF', ShiftRight: 'RSHF', ControlLeft: 'LCTL', ControlRight: 'RCTL',
        AltLeft: 'LALT', AltRight: 'RALT', Tab: 'TAB', Escape: 'ESC', Enter: 'ENT', Backspace: 'BSP',
        Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', BracketLeft: '[', BracketRight: ']'
      };
      return map[code] || code.slice(0, 4).toUpperCase();
    },

    padLabel(idx) {
      if (idx === undefined || idx === null) return '-';
      const names = swapAB
        ? ['B', 'A', 'Y', 'X', 'L1', 'R1', 'L2', 'R2', 'SEL', 'STR', 'L3', 'R3', '↑', '↓', '←', '→']
        : ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'SEL', 'STR', 'L3', 'R3', '↑', '↓', '←', '→'];
      return names[idx] || ('B' + idx);
    },

    shortCombo(act) {
      return this.padLabel(this.pad[act]) + '/' + this.kbLabel(this.kb[act]);
    },

    assign(act, type, val) {
      const dict = type === 'kb' ? this.kb : this.pad;
      const prev = dict[act];
      for (const k of Object.keys(dict)) {
        if (k !== act && dict[k] === val) dict[k] = prev;
      }
      dict[act] = val;
      this.listening = null;
      this.save();
      if (KAEL.UI) KAEL.UI.syncControls();
    }
  };
  KEYBIND.load();

  const Input = {
    keys: {},
    touchHold: {},
    touchStick: { x: 0, y: 0 },
    prevPadBtnsByIdx: {},
    padAxisBaseline: {},
    activePadIdx: -1,
    activePadId: '',
    padDiag: '',
    prevAxisDir: { x: 0, y: 0, rx: 0 },
    padConnected: false,
    moveX: 0,
    moveY: 0,
    holdGuard: false,
    holdPause: false,
    justPressed: {},
    buffer: [],
    lastTapDir: 0,
    lastTapTime: 0,
    dashHeld: false,
    analogDash: false,

    // Exclude Android fingerprint sensor / virtual dummy pads occupying pads[0]
    isDummyGamepad(gp) {
      if (!gp || !gp.connected) return true;
      const btnLen = gp.buttons ? gp.buttons.length : 0;
      if (btnLen < 8) return true;
      const id = String(gp.id || '').toLowerCase();
      return /fingerprint|\bfpc\b|uinput-fpc|goodix|silead|egistec|focaltech|qpnp_pon|gpio-keys|headset|sensor|touchscreen|accelerometer|gyroscope|lid\s*switch/.test(id);
    },

    scoreGamepad(gp) {
      if (!gp || !gp.connected) return -999;
      let s = 0;
      if (gp.mapping === 'standard') s += 100;
      const id = String(gp.id || '').toLowerCase();
      if (/xbox|xinput|ayaneo|ayn|odin|retroid|anbernic|playstation|dualsense|dualshock|nintendo|pro controller|gamepad|controller|8bitdo|gamesir|backbone|kishi|flydigi/.test(id)) {
        s += 50;
      }
      s += Math.min(20, gp.buttons ? gp.buttons.length : 0);
      s += Math.min(8, gp.axes ? gp.axes.length : 0);
      return s;
    },

    press(act) {
      if (KAEL.AUDIO) KAEL.AUDIO.unlock();
      this.justPressed[act] = true;
      this.buffer = this.buffer.filter((b) => b.act !== act);
      this.buffer.push({ act, ttl: 0.145 });
    },

    consume(act) {
      const idx = this.buffer.findIndex((b) => b.act === act);
      if (idx >= 0) {
        this.buffer.splice(idx, 1);
        return true;
      }
      return false;
    },

    clearBuffer() {
      this.buffer.length = 0;
    },

    checkDoubleTap(dir) {
      const now = performance.now();
      if (dir === this.lastTapDir && now - this.lastTapTime < 300) this.dashHeld = true;
      this.lastTapDir = dir;
      this.lastTapTime = now;
    },

    update(dt) {
      for (let i = this.buffer.length - 1; i >= 0; i--) {
        this.buffer[i].ttl -= dt;
        if (this.buffer[i].ttl <= 0) this.buffer.splice(i, 1);
      }

      let kx = 0, ky = 0;
      const useWASD = KEYBIND.moveMode === 'both';
      if (this.keys['ArrowLeft'] || (useWASD && this.keys['KeyA'])) kx -= 1;
      if (this.keys['ArrowRight'] || (useWASD && this.keys['KeyD'])) kx += 1;
      if (this.keys['ArrowUp'] || (useWASD && this.keys['KeyW'])) ky -= 1;
      if (this.keys['ArrowDown'] || (useWASD && this.keys['KeyS'])) ky += 1;

      let gx = 0, gy = 0, padGuard = false, padPause = false;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const btnDownOf = (pad, idx) => {
        const b = pad && pad.buttons && pad.buttons[idx];
        return !!(b && (b.pressed || b.value > 0.35));
      };

      const allConnected = [];
      const candidates = [];
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        if (!p || !p.connected) {
          delete this.prevPadBtnsByIdx[i];
          delete this.padAxisBaseline[i];
          continue;
        }
        const dummy = this.isDummyGamepad(p);
        allConnected.push({ idx: i, gp: p, dummy });
        if (!dummy) candidates.push({ idx: i, gp: p });
      }
      const pool = candidates.length > 0
        ? candidates
        : allConnected.filter((c) => (c.gp.buttons ? c.gp.buttons.length : 0) >= 4);

      const slotStates = [];
      let listeningBound = false;
      let activeSwitchIdx = -1;
      let activeSwitchHasBtn = false;

      for (const item of pool) {
        const idx = item.idx;
        const p = item.gp;
        const prev = this.prevPadBtnsByIdx[idx] || [];
        const curLen = p.buttons ? p.buttons.length : 0;
        const cur = new Array(curLen);
        let firstEdgeBtn = -1;
        for (let b = 0; b < curLen; b++) {
          const down = btnDownOf(p, b);
          cur[b] = down;
          if (down && !prev[b] && firstEdgeBtn < 0) firstEdgeBtn = b;
        }

        if (!this.padAxisBaseline[idx]) {
          this.padAxisBaseline[idx] = p.axes ? Array.from(p.axes) : [];
        } else if (p.axes) {
          const base = this.padAxisBaseline[idx];
          for (let a = 0; a < p.axes.length; a++) {
            if (Math.abs(p.axes[a]) < 0.25) base[a] = 0;
          }
        }

        const ax0r = p.axes && p.axes[0] ? p.axes[0] : 0;
        const ax1r = p.axes && p.axes[1] ? p.axes[1] : 0;
        const stickActive = Math.hypot(ax0r, ax1r) > 0.35;
        const dpadBtnActive = !!(cur[12] || cur[13] || cur[14] || cur[15]);
        let hatX = 0, hatY = 0;
        if (p.mapping !== 'standard' && p.axes && p.axes.length >= 8) {
          const base = this.padAxisBaseline[idx];
          const a6 = Math.abs(base[6] || 0) > 0.5 ? 0 : (p.axes[6] || 0);
          const a7 = Math.abs(base[7] || 0) > 0.5 ? 0 : (p.axes[7] || 0);
          if (Math.abs(a6) > 0.5) hatX = a6 < 0 ? -1 : 1;
          if (Math.abs(a7) > 0.5) hatY = a7 < 0 ? -1 : 1;
        }
        const hasActivity = firstEdgeBtn >= 0 || stickActive || dpadBtnActive || hatX !== 0 || hatY !== 0;

        if (!listeningBound && KEYBIND.listening && KEYBIND.listening.type === 'pad') {
          for (let bIdx = 0; bIdx < Math.min(20, curLen); bIdx++) {
            if (cur[bIdx] && !prev[bIdx]) {
              this.activePadIdx = idx;
              this.activePadId = p.id || ('Gamepad #' + idx);
              KEYBIND.assign(KEYBIND.listening.act, 'pad', bIdx);
              if (KAEL.AUDIO) KAEL.AUDIO.parry();
              if (KAEL.UI) {
                KAEL.UI.renderKeybind();
                KAEL.UI.toast('패드 #' + idx + ' 버튼 할당 완료: ' + KEYBIND.padLabel(bIdx));
              }
              listeningBound = true;
              break;
            }
          }
        }

        if (hasActivity) {
          if (firstEdgeBtn >= 0 && (!activeSwitchHasBtn || idx === this.activePadIdx)) {
            activeSwitchIdx = idx;
            activeSwitchHasBtn = true;
          } else if (!activeSwitchHasBtn && activeSwitchIdx < 0) {
            activeSwitchIdx = idx;
          }
        }
        slotStates.push({ idx, gp: p, prev, cur, hatX, hatY });
      }

      let activeSlot = null;
      if (activeSwitchIdx >= 0) activeSlot = slotStates.find((s) => s.idx === activeSwitchIdx) || null;
      if (!activeSlot && this.activePadIdx >= 0) activeSlot = slotStates.find((s) => s.idx === this.activePadIdx) || null;
      if (!activeSlot && slotStates.length > 0) {
        activeSlot = slotStates.slice().sort((a, b) => this.scoreGamepad(b.gp) - this.scoreGamepad(a.gp))[0];
      }

      this.padDiag = allConnected.length > 0
        ? allConnected.map((c) => {
            const nm = String(c.gp.id || 'Pad').slice(0, 22);
            const tag = c.dummy ? '제외' : (activeSlot && activeSlot.idx === c.idx ? '활성' : '대기');
            return '#' + c.idx + '[' + tag + '] ' + nm + '(' + (c.gp.buttons ? c.gp.buttons.length : 0) + 'B)';
          }).join(' · ')
        : '';

      const gp = activeSlot ? activeSlot.gp : null;
      if (gp) {
        const switched = this.activePadIdx !== activeSlot.idx;
        this.activePadIdx = activeSlot.idx;
        this.activePadId = gp.id || ('Gamepad #' + activeSlot.idx);
        if (!this.padConnected) {
          this.padConnected = true;
          if (touchMode === 'auto') document.body.classList.remove('touch-on');
          if (KAEL.UI) KAEL.UI.toast('게임패드 감지됨 (#' + activeSlot.idx + ') · 키 설정에서 자유 커스텀 가능');
        } else if (switched && KAEL.SIM && KAEL.SIM.state.mode === 'keybind' && KAEL.UI) {
          KAEL.UI.renderKeybind();
        }

        const rawAx0 = gp.axes[0] || 0;
        const rawAx1 = gp.axes[1] || 0;
        const axMag = Math.hypot(rawAx0, rawAx1);
        const ax0 = axMag > 0.20 ? rawAx0 : 0;
        const ax1 = axMag > 0.20 ? rawAx1 : 0;
        const dpadX = ((activeSlot.cur[14] ? -1 : 0) + (activeSlot.cur[15] ? 1 : 0)) || activeSlot.hatX;
        const dpadY = ((activeSlot.cur[12] ? -1 : 0) + (activeSlot.cur[13] ? 1 : 0)) || activeSlot.hatY;
        const usingDpad = dpadX !== 0 || dpadY !== 0;
        gx = usingDpad ? dpadX : ax0;
        gy = usingDpad ? dpadY : ax1;

        if (!usingDpad && axMag > 0.20) {
          const wantDash = Math.abs(rawAx0) >= 0.82 || (axMag >= 0.86 && Math.abs(rawAx0) >= 0.62);
          if (wantDash) { this.analogDash = true; this.dashHeld = true; }
          else if (this.analogDash && Math.abs(rawAx0) < 0.72) { this.analogDash = false; this.dashHeld = false; }
        } else if (!usingDpad && this.analogDash) {
          this.analogDash = false;
          this.dashHeld = false;
        }

        const dirX = gx < -0.5 ? -1 : (gx > 0.5 ? 1 : 0);
        const dirY = gy < -0.5 ? -1 : (gy > 0.5 ? 1 : 0);
        if (dirX !== 0 && dirX !== this.prevAxisDir.x) {
          this.justPressed[dirX < 0 ? 'uiLeft' : 'uiRight'] = true;
          this.checkDoubleTap(dirX);
        }
        if (dirY !== 0 && dirY !== this.prevAxisDir.y) this.justPressed[dirY < 0 ? 'uiUp' : 'uiDown'] = true;
        this.prevAxisDir.x = dirX;
        this.prevAxisDir.y = dirY;

        const rx = (gp.axes[2] || 0) < -0.55 ? -1 : ((gp.axes[2] || 0) > 0.55 ? 1 : 0);
        if (rx !== 0 && rx !== this.prevAxisDir.rx) this.justPressed[rx < 0 ? 'ringPrev' : 'ringNext'] = true;
        this.prevAxisDir.rx = rx;

        const btnDown = (i) => !!activeSlot.cur[i];
        const edge = (i) => !!activeSlot.cur[i] && !activeSlot.prev[i];
        if (!listeningBound && !(KEYBIND.listening && KEYBIND.listening.type === 'pad')) {
          for (const meta of ACTION_META) {
            const bIdx = KEYBIND.pad[meta.id];
            if (bIdx !== undefined && edge(bIdx)) this.press(meta.id);
          }
        }
        padGuard = btnDown(KEYBIND.pad.guard);
        padPause = btnDown(KEYBIND.pad.pause);
      } else {
        this.activePadIdx = -1;
        this.activePadId = '';
      }

      for (const s of slotStates) this.prevPadBtnsByIdx[s.idx] = s.cur;

      const tx = this.touchStick.x, ty = this.touchStick.y;
      let mx = Math.abs(gx) > 0.1 ? gx : (Math.abs(tx) > 0.1 ? tx : kx);
      let my = Math.abs(gy) > 0.1 ? gy : (Math.abs(ty) > 0.1 ? ty : ky);
      const mag = Math.hypot(mx, my);
      if (mag > 1) { mx /= mag; my /= mag; }
      this.moveX = mx;
      this.moveY = my;
      if (Math.abs(mx) < 0.15) this.dashHeld = false;
      this.holdGuard = !!(this.keys[KEYBIND.kb.guard] || this.touchHold.guard || padGuard);
      this.holdPause = !!(this.keys[KEYBIND.kb.pause] || this.touchHold.pause || padPause);
    },

    endFrame() {
      this.justPressed = {};
    },

    initListeners() {
      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Enter'].includes(e.code)) e.preventDefault();
        const mode = KAEL.SIM ? KAEL.SIM.state.mode : 'title';
        if (e.code === 'Escape' && !KEYBIND.listening && (mode === 'skilltree' || mode === 'keybind' || mode === 'save' || mode === 'settings')) {
          e.preventDefault();
          if (KAEL.UI) KAEL.UI.closeCustomModal();
          return;
        }
        if (KEYBIND.listening && KEYBIND.listening.type === 'kb') {
          e.preventDefault();
          if (e.code === 'Escape') {
            KEYBIND.listening = null;
            if (KAEL.UI) KAEL.UI.renderKeybind();
            if (KAEL.AUDIO) KAEL.AUDIO.ui();
            return;
          }
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
            if (KAEL.UI) KAEL.UI.toast('방향키는 이동 전용입니다. 다른 키를 눌러 주세요.');
            return;
          }
          if (KEYBIND.moveMode === 'both' && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
            KEYBIND.moveMode = 'arrows';
            if (KAEL.UI) KAEL.UI.toast('WASD 키 할당으로 이동 모드가 [방향키 전용]으로 전환되었습니다.');
          }
          KEYBIND.assign(KEYBIND.listening.act, 'kb', e.code);
          if (KAEL.AUDIO) KAEL.AUDIO.parry();
          if (KAEL.UI) {
            KAEL.UI.renderKeybind();
            KAEL.UI.toast('키보드 할당 완료: ' + KEYBIND.kbLabel(e.code));
          }
          return;
        }

        if (!this.keys[e.code]) {
          this.keys[e.code] = true;
          const useWASD = KEYBIND.moveMode === 'both';
          if (e.code === 'ArrowLeft' || (useWASD && e.code === 'KeyA')) { this.justPressed.uiLeft = true; this.checkDoubleTap(-1); }
          if (e.code === 'ArrowRight' || (useWASD && e.code === 'KeyD')) { this.justPressed.uiRight = true; this.checkDoubleTap(1); }
          if (e.code === 'ArrowUp' || (useWASD && e.code === 'KeyW')) this.justPressed.uiUp = true;
          if (e.code === 'ArrowDown' || (useWASD && e.code === 'KeyS')) this.justPressed.uiDown = true;
          if (e.code === 'Digit1') this.justPressed.digit1 = true;
          if (e.code === 'Digit2') this.justPressed.digit2 = true;

          let matched = false;
          if (e.code === 'Space' && mode !== 'play' && KEYBIND.kb.pause !== 'Space') {
            this.press('skillA');
            matched = true;
          } else {
            for (const meta of ACTION_META) {
              if (KEYBIND.kb[meta.id] === e.code) {
                this.press(meta.id);
                matched = true;
              }
            }
          }
          if (!matched) {
            if (e.code === 'Enter') this.press(mode === 'play' ? 'pause' : 'skillA');
          }
        }
      });

      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      window.addEventListener('gamepadconnected', () => {
        if (KAEL.SIM && KAEL.SIM.state.mode === 'keybind' && KAEL.UI) KAEL.UI.renderKeybind();
      });

      window.addEventListener('gamepaddisconnected', (e) => {
        if (e && e.gamepad) {
          delete this.prevPadBtnsByIdx[e.gamepad.index];
          delete this.padAxisBaseline[e.gamepad.index];
          if (this.activePadIdx === e.gamepad.index) { this.activePadIdx = -1; this.activePadId = ''; }
        }
        if (KAEL.SIM && KAEL.SIM.state.mode === 'keybind' && KAEL.UI) KAEL.UI.renderKeybind();
      });

      window.addEventListener('touchstart', () => {
        if (touchMode === 'auto' && !this.padConnected) document.body.classList.add('touch-on');
      }, { passive: true });

      this.initTouchPad();
    },

    initTouchPad() {
      const zone = document.getElementById('tpadStickZone');
      const knob = document.getElementById('tpadKnob');
      if (!zone || !knob) return;
      let stickId = null;
      const maxR = 45;
      const upd = (cx0, cy0) => {
        const r = zone.getBoundingClientRect();
        let dx = cx0 - (r.left + r.width / 2);
        let dy = cy0 - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
        this.touchStick.x = dx / maxR;
        this.touchStick.y = dy / maxR;
        if (Math.abs(this.touchStick.x) >= 0.78) { this.analogDash = true; this.dashHeld = true; }
        else if (this.analogDash && Math.abs(this.touchStick.x) < 0.68) { this.analogDash = false; this.dashHeld = false; }
      };
      zone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        stickId = e.changedTouches[0].identifier;
        upd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }, { passive: false });
      zone.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) if (t.identifier === stickId) upd(t.clientX, t.clientY);
      }, { passive: false });
      const endS = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === stickId) {
            stickId = null;
            this.touchStick.x = 0;
            this.touchStick.y = 0;
            this.dashHeld = false;
            knob.style.transform = 'translate(-50%,-50%)';
          }
        }
      };
      zone.addEventListener('touchend', endS);
      zone.addEventListener('touchcancel', endS);

      document.querySelectorAll('[data-tact]').forEach((btn) => {
        const act = btn.dataset.tact;
        btn.addEventListener('touchstart', (e) => { e.preventDefault(); this.touchHold[act] = true; this.press(act); }, { passive: false });
        btn.addEventListener('touchend', (e) => { e.preventDefault(); this.touchHold[act] = false; }, { passive: false });
        btn.addEventListener('touchcancel', () => { this.touchHold[act] = false; });
      });
    },

    getTouchMode() { return touchMode; },
    toggleTouchMode() {
      touchMode = touchMode === 'on' ? 'off' : 'on';
      document.body.classList.toggle('touch-on', touchMode === 'on');
      return touchMode;
    }
  };

  KAEL.INPUT = {
    ACTION_META,
    SLOT_ACTIONS,
    KB_PRESET_DEFAULT,
    KB_PRESET_ARCADE,
    PAD_PRESET_XBOX,
    PAD_PRESET_NINTENDO,
    KEYBIND,
    Input
  };
})(window);
