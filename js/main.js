/* =========================================================================
 * KAEL.MAIN — Bootstrap, Fixed-60Hz Accumulator Loop & Mode State Router
 * Chat-App Friendly No-Build Entry Module | window.KAEL namespace
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const FIXED_DT = 1 / 60;
  let accumulator = 0;
  let lastTime = performance.now();

  function tickMode(rawDt) {
    const G = KAEL.SIM.state;
    const Input = KAEL.INPUT.Input;
    const UI = KAEL.UI;

    Input.update(rawDt);
    if (G.mode !== 'dialogue' && G.mode !== 'chronicle') UI.resetSkipHold();

    if (G.mode === 'title') {
      G.time += rawDt;
      UI.stepOverlayNav('titleOverlay');
    } else if (G.mode === 'chronicle') {
      G.time += rawDt;
      if (!UI.stepSkipHold(rawDt, 'btnChronSkip', UI.skipChronicle)) {
        if (Input.consume('skillA') || Input.consume('attack')) UI.advanceChronicle();
      }
    } else if (G.mode === 'dialogue') {
      G.time += rawDt;
      UI.stepDialogue(rawDt);
    } else if (G.mode === 'skilltree') {
      if (Input.consume('pause') || Input.consume('dodge')) UI.closeCustomModal();
      else UI.stepOverlayNav('skillTreeOverlay');
    } else if (G.mode === 'save') {
      if (Input.consume('pause') || Input.consume('dodge')) UI.closeCustomModal();
      else UI.stepOverlayNav('saveOverlay');
    } else if (G.mode === 'settings') {
      if (Input.consume('pause') || Input.consume('dodge')) UI.closeCustomModal();
      else UI.stepOverlayNav('settingsOverlay');
    } else if (G.mode === 'keybind') {
      const pSt = document.getElementById('kbPadStatus');
      if (pSt) {
        const txt = Input.padDiag
          ? ('감지된 패드: ' + Input.padDiag)
          : '감지된 패드 없음 (물리 버튼을 누르면 자동 인식 · 안드로이드 지문센서 더미 슬롯 자동 제외)';
        if (pSt.textContent !== txt) pSt.textContent = txt;
      }
      if (!KAEL.INPUT.KEYBIND.listening) {
        if (Input.consume('pause') || Input.consume('dodge')) UI.closeCustomModal();
        else UI.stepOverlayNav('keybindOverlay');
      }
    } else if (G.mode === 'pause') {
      if (Input.consume('pause') || Input.consume('dodge')) {
        KAEL.AUDIO.ui(); UI.closeAllOverlays(); G.mode = 'play';
      } else {
        UI.stepOverlayNav('pauseOverlay');
      }
    } else if (G.mode === 'choice') {
      G.time += rawDt;
      UI.stepOverlayNav('choiceOverlay');
    } else if (G.mode === 'camp') {
      G.time += rawDt;
      UI.stepOverlayNav('campOverlay');
    } else if (G.mode === 'transition') {
      KAEL.SIM.stepChapterTransition(rawDt);
    } else if (G.mode === 'result') {
      UI.stepOverlayNav('resultOverlay');
    } else if (G.mode === 'play') {
      if (Input.consume('pause')) {
        KAEL.AUDIO.ui(); G.mode = 'pause';
        document.getElementById('pauseOverlay').classList.add('open');
      } else {
        accumulator = Math.min(0.1, accumulator + rawDt);
        while (accumulator >= FIXED_DT) {
          KAEL.SIM.stepPlay(FIXED_DT);
          accumulator -= FIXED_DT;
        }
      }
    }

    document.body.classList.toggle('hud-active', G.mode === 'play');
    KAEL.RENDER_PIXI.render(rawDt);
    Input.endFrame();
  }

  function loop(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    tickMode(rawDt);
    requestAnimationFrame(loop);
  }

  async function boot() {
    KAEL.AUDIO.init();
    KAEL.RENDER_HUD.init();
    KAEL.INPUT.Input.initListeners();
    KAEL.UI.bindEvents();
    await KAEL.RENDER_PIXI.init();
    window.addEventListener('resize', function () { KAEL.RENDER_PIXI.resize(); });
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  boot().catch(function (err) {
    console.error('[KAEL BOOT ERROR]', err);
  });
})(window);
