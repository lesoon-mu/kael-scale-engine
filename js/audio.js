/* =========================================================================
 * KAEL.AUDIO — Howler.js CC0 Sample Bus + Rain Ambience + WebAudio BGM + Haptics
 * Compatible with v0.6.0 localStorage key: ardel_v03_vib
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const LS_VIB_KEY = 'ardel_v03_vib';
  let vibEnabled = true;
  try { if (localStorage.getItem(LS_VIB_KEY) === '0') vibEnabled = false; } catch (e) {}

  function rumblePad(dur, weak, strong) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      try {
        if (gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
          gp.vibrationActuator.playEffect('dual-rumble', {
            startDelay: 0,
            duration: dur,
            weakMagnitude: Math.min(1, Math.max(0, weak)),
            strongMagnitude: Math.min(1, Math.max(0, strong))
          }).catch(function () {});
        } else if (gp.hapticActuators && gp.hapticActuators[0] && typeof gp.hapticActuators[0].pulse === 'function') {
          gp.hapticActuators[0].pulse(Math.min(1, strong), dur);
        }
      } catch (e) {}
    }
  }

  function vibMobile(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
    } catch (e) {}
  }

  const HAPTIC_PRESETS = {
    light:         () => { rumblePad(35,  0.32, 0.14); vibMobile(16); },
    heavy:         () => { rumblePad(95,  0.55, 0.72); vibMobile(42); },
    shoulder:      () => { rumblePad(115, 0.45, 0.86); vibMobile(52); },
    guard:         () => { rumblePad(55,  0.40, 0.35); vibMobile(22); },
    guardBreak:    () => { rumblePad(170, 0.90, 0.95); vibMobile([40, 22, 85]); },
    parry:         () => { rumblePad(145, 0.95, 0.65); vibMobile([35, 28, 70]); },
    skill1Prep:    () => { rumblePad(75,  0.50, 0.30); vibMobile(28); },
    skill1Dash:    () => { rumblePad(140, 0.80, 0.65); vibMobile([30, 18, 55]); },
    skill1Burst:   () => { rumblePad(185, 0.90, 0.95); vibMobile([35, 20, 95]); },
    skill2Tick:    () => { rumblePad(42,  0.68, 0.48); vibMobile(20); },
    skill2Slam:    () => { rumblePad(280, 0.90, 1.00); vibMobile([55, 25, 160]); },
    awakeCutin:    () => { rumblePad(240, 0.65, 0.85); vibMobile([45, 30, 110]); },
    awakeSlash:    () => { rumblePad(58,  0.88, 0.58); vibMobile(24); },
    awakeSheath:   () => { rumblePad(45,  0.95, 0.25); vibMobile(18); },
    awakeDetonate: () => { rumblePad(420, 1.00, 1.00); vibMobile([65, 35, 240]); },
    explode:       () => { rumblePad(230, 0.85, 0.95); vibMobile([45, 22, 120]); },
    hurt:          () => { rumblePad(140, 0.55, 0.78); vibMobile([50, 25, 45]); }
  };

  const Haptics = {
    get enabled() { return vibEnabled; },
    toggle() {
      vibEnabled = !vibEnabled;
      try { localStorage.setItem(LS_VIB_KEY, vibEnabled ? '1' : '0'); } catch (e) {}
      if (vibEnabled) this.play('parry');
      return vibEnabled;
    },
    play(name) {
      if (!vibEnabled) return;
      const fn = HAPTIC_PRESETS[name];
      if (fn) fn();
    },
    test() {
      const prev = vibEnabled;
      vibEnabled = true;
      HAPTIC_PRESETS.awakeDetonate();
      vibEnabled = prev;
    }
  };

  // --- Howler.js CC0 WAV Sample Pool ---
  const SAMPLE_SPECS = {
    swing_light: { src: 'assets/audio/swing_light.wav', vol: 0.48 },
    swing_heavy: { src: 'assets/audio/swing_heavy.wav', vol: 0.62 },
    hit_light:   { src: 'assets/audio/hit_light.wav',   vol: 0.58 },
    hit_heavy:   { src: 'assets/audio/hit_heavy.wav',   vol: 0.74 },
    hit_crit:    { src: 'assets/audio/hit_crit.wav',    vol: 0.78 },
    parry:       { src: 'assets/audio/parry.wav',       vol: 0.80 },
    guard:       { src: 'assets/audio/guard.wav',       vol: 0.56 },
    guard_break: { src: 'assets/audio/guard_break.wav', vol: 0.76 },
    shoulder:    { src: 'assets/audio/shoulder.wav',    vol: 0.72 },
    slam:        { src: 'assets/audio/slam.wav',        vol: 0.78 },
    explode:     { src: 'assets/audio/explode.wav',     vol: 0.84 },
    dodge:       { src: 'assets/audio/dodge.wav',       vol: 0.48 },
    sheath:      { src: 'assets/audio/sheath.wav',      vol: 0.65 },
    crossbow:    { src: 'assets/audio/crossbow.wav',    vol: 0.48 }
  };

  const howls = {};
  let rainHowl = null;
  let rainPlaying = false;
  let rainOn = true;
  let samplesInit = false;

  function initHowlerSamples() {
    if (samplesInit || typeof root.Howl !== 'function') return;
    samplesInit = true;
    for (const [k, sp] of Object.entries(SAMPLE_SPECS)) {
      howls[k] = new root.Howl({
        src: [sp.src],
        volume: sp.vol,
        preload: true
      });
    }
    rainHowl = new root.Howl({
      src: ['assets/audio/rain_loop.wav'],
      volume: 0.22,
      loop: true,
      preload: true
    });
  }

  function playSample(key, rate, volMult) {
    if (!sfxOn) return false;
    const h = howls[key];
    if (!h || h.state() !== 'loaded') return false;
    const id = h.play();
    if (rate && rate !== 1) h.rate(Math.max(0.6, Math.min(1.8, rate)), id);
    if (volMult && volMult !== 1) h.volume(Math.min(1, SAMPLE_SPECS[key].vol * volMult), id);
    return true;
  }

  // --- Web Audio Tone & D-Minor Dark Orchestral Combat BGM (Click-Free Soft Envelope) ---
  let actx = null;
  let masterBus = null;
  let sfxOn = true;
  let bgmOn = true;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensureAC() {
    if (!actx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) {
        actx = new AC();
        const lp = actx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5200;
        const comp = actx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.006;
        comp.release.value = 0.14;
        lp.connect(comp);
        comp.connect(actx.destination);
        masterBus = lp;
      }
    }
    if (actx && actx.state === 'suspended') actx.resume().catch(function () {});
    return actx;
  }

  function tone(f1, f2, dur, type, vol, delay) {
    if (!sfxOn) return;
    const c = ensureAC();
    if (!c || !masterBus) return;
    const t0 = c.currentTime + (delay || 0);
    const atk = Math.min(0.008, dur * 0.25);
    const osc = c.createOscillator();
    const g = c.createGain();
    const safeType = (type === 'square' || type === 'sawtooth') ? 'triangle' : (type || 'triangle');
    osc.type = safeType;
    osc.frequency.setValueAtTime(Math.max(24, f1), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.11, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(masterBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.015);
  }

  const BASS_SEQ = [73.42, 73.42, 110.0, 116.54, 110.0, 87.31, 82.41, 110.0];
  const LEAD_SEQ = [293.66, 0, 440.0, 466.16, 440.0, 0, 349.23, 329.63, 293.66, 0, 440.0, 523.25, 466.16, 440.0, 392.0, 329.63];

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (!bgmOn || !actx || !masterBus || actx.state !== 'running') return;
      const mode = KAEL.SIM ? KAEL.SIM.state.mode : 'title';
      if (mode !== 'play' && mode !== 'ring') return;
      const c = actx;
      const t = c.currentTime + 0.015;
      const isBoss = KAEL.SIM.state.enemies.some((e) => e.isBoss && e.state !== 'dead');
      const idx = bgmStep++;
      if (idx % 2 === 0 || (isBoss && idx % 4 === 3)) {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isBoss ? 104 : 88, t);
        osc.frequency.exponentialRampToValueAtTime(36, t + 0.14);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.062, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.155);
        osc.connect(g); g.connect(masterBus);
        osc.start(t); osc.stop(t + 0.17);
      }
      const bf = BASS_SEQ[idx % BASS_SEQ.length];
      {
        const osc = c.createOscillator();
        const flt = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bf, t);
        flt.type = 'lowpass';
        flt.frequency.value = isBoss ? 340 : 250;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.048, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
        osc.connect(flt); flt.connect(g); g.connect(masterBus);
        osc.start(t); osc.stop(t + 0.225);
      }
      const lf = LEAD_SEQ[idx % LEAD_SEQ.length];
      if (lf > 0 && (isBoss || idx % 2 === 0)) {
        const osc = c.createOscillator();
        const flt = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(lf, t);
        flt.type = 'lowpass';
        flt.frequency.value = isBoss ? 1600 : 1200;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(isBoss ? 0.024 : 0.018, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.215);
        osc.connect(flt); flt.connect(g); g.connect(masterBus);
        osc.start(t); osc.stop(t + 0.23);
      }
    }, 220);
  }

  function syncRainAmbience() {
    if (!rainHowl) return;
    if (rainOn && !rainPlaying) {
      rainHowl.play();
      rainPlaying = true;
    } else if (!rainOn && rainPlaying) {
      rainHowl.pause();
      rainPlaying = false;
    }
  }

  const AUDIO = {
    Haptics,
    get sfxOn() { return sfxOn; },
    get bgmOn() { return bgmOn; },
    get rainOn() { return rainOn; },
    init() { initHowlerSamples(); },
    unlock() {
      initHowlerSamples();
      ensureAC();
      startBgmLoop();
      syncRainAmbience();
    },
    toggleSfx() { sfxOn = !sfxOn; return sfxOn; },
    toggleBgm() {
      bgmOn = !bgmOn;
      ensureAC();
      startBgmLoop();
      return bgmOn;
    },
    toggleRain() {
      rainOn = !rainOn;
      initHowlerSamples();
      syncRainAmbience();
      return rainOn;
    },
    swing(pitch, heavy) {
      const p = (pitch || 1) * (0.95 + Math.random() * 0.10);
      if (!playSample(heavy ? 'swing_heavy' : 'swing_light', p, 1)) {
        tone((heavy ? 220 : 340) * p, 95 * p, heavy ? 0.14 : 0.09, 'triangle', 0.12);
      }
    },
    hit(heavy, crit) {
      const k = crit ? 'hit_crit' : (heavy ? 'hit_heavy' : 'hit_light');
      const r = 0.94 + Math.random() * 0.12;
      if (!playSample(k, r, 1)) {
        tone(heavy ? 135 : 185, 38, heavy ? 0.18 : 0.10, 'sawtooth', heavy ? 0.24 : 0.16);
      }
    },
    shoulderBash() {
      if (!playSample('shoulder', 0.96 + Math.random() * 0.08, 1)) {
        tone(140, 42, 0.19, 'square', 0.22);
      }
    },
    guardBreak() {
      if (!playSample('guard_break', 1.0, 1)) {
        tone(680, 180, 0.26, 'sawtooth', 0.24);
      }
    },
    upper() {
      playSample('swing_heavy', 1.22, 0.92);
      tone(240, 560, 0.14, 'sine', 0.07);
    },
    slam() {
      if (!playSample('slam', 0.95 + Math.random() * 0.08, 1)) {
        tone(110, 28, 0.32, 'sawtooth', 0.28);
      }
    },
    guard() {
      if (!playSample('guard', 0.96 + Math.random() * 0.08, 1)) {
        tone(840, 440, 0.12, 'square', 0.15);
      }
    },
    parry() {
      if (!playSample('parry', 0.98 + Math.random() * 0.05, 1)) {
        tone(1320, 1980, 0.34, 'sine', 0.24);
      }
    },
    sheath() {
      if (!playSample('sheath', 1.0, 1)) {
        tone(1920, 2640, 0.12, 'sine', 0.20);
      }
    },
    explode() {
      if (!playSample('explode', 0.94 + Math.random() * 0.10, 1)) {
        tone(98, 26, 0.42, 'sawtooth', 0.30);
      }
    },
    dodge() {
      if (!playSample('dodge', 0.96 + Math.random() * 0.10, 1)) {
        tone(420, 160, 0.11, 'triangle', 0.10);
      }
    },
    crossbow() {
      if (!playSample('crossbow', 0.95 + Math.random() * 0.10, 1)) {
        tone(560, 190, 0.08, 'square', 0.12);
      }
    },
    skillCast(branch) {
      playSample('swing_heavy', branch === 'breaker' ? 0.84 : 1.12, 0.85);
      if (branch === 'rush') tone(480, 780, 0.13, 'sine', 0.06);
      else if (branch === 'breaker') tone(118, 48, 0.20, 'sine', 0.09);
      else tone(580, 920, 0.13, 'sine', 0.06);
    },
    awakening() {
      playSample('explode', 0.82, 0.72);
      tone(110, 44, 0.48, 'sine', 0.14);
      tone(392, 660, 0.36, 'triangle', 0.08);
    },
    thunder() {
      playSample('explode', 0.88, 0.86);
      tone(720, 180, 0.20, 'triangle', 0.07);
    },
    bottle() { tone(980, 240, 0.18, 'sine', 0.12); },
    heal() { tone(440, 660, 0.14, 'sine', 0.12); tone(660, 880, 0.22, 'sine', 0.12, 0.09); },
    coin() { tone(1320, 2040, 0.12, 'sine', 0.10); },
    ui() { tone(640, 820, 0.06, 'triangle', 0.07); },
    hurt() {
      playSample('hit_heavy', 0.82, 0.85);
      tone(145, 58, 0.14, 'sine', 0.10);
    },
    chronicle() {
      tone(293.66, 440, 0.28, 'sine', 0.11);
      setTimeout(function () { tone(440, 587.33, 0.34, 'triangle', 0.08); }, 85);
    },
    typeTick() {
      tone(580 + Math.random() * 140, 460, 0.016, 'triangle', 0.022);
    }
  };

  KAEL.AUDIO = AUDIO;
})(window);
