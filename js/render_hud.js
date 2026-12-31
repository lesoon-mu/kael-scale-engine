/* =========================================================================
 * KAEL.RENDER_HUD — Crisp Local SIL OFL Typography HUD, Skill Bar, Callouts,
 * Field Banter, Ring Quick-Slot, Awakening Cut-in & 1:1 Hitbox Debug Overlay
 * Zero Casual Emojis | Handheld High-Readability Dark-Fantasy UI
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  const FONT_SERIF = '"Gowun Batang", "Batang", Georgia, serif';
  const FONT_DISPLAY = '"Cinzel", "Gowun Batang", Georgia, serif';
  const FONT_SANS = '"Pretendard", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif';

  let hudCanvas = null;
  let ctx = null;
  const PIMG = {};
  const ICON_IMG = {};

  function init() {
    hudCanvas = document.getElementById('hudCanvas');
    ctx = hudCanvas.getContext('2d');
    for (const [k, src] of Object.entries(KAEL.DATA_ANIM.PORTRAITS)) {
      const im = new Image(); im.src = src; PIMG[k] = im;
    }
    for (const [k, src] of Object.entries(KAEL.DATA_ANIM.SKL_ICONS)) {
      const im = new Image(); im.src = src; ICON_IMG[k] = im;
    }
  }

  function resize(w, h) {
    if (!hudCanvas) return;
    if (hudCanvas.width !== w || hudCanvas.height !== h) {
      hudCanvas.width = w;
      hudCanvas.height = h;
    }
  }

  function drawHudText(txt, x, y, fill, strokeW) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
    ctx.lineWidth = strokeW || 3.5;
    ctx.strokeText(txt, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(txt, x, y);
  }

  function worldToHud(wx, wy, wz, G) {
    const sc = G.worldScale * G.camZoom;
    const x = G.viewW * 0.5 + G.shakeX + (wx - (G.camX + G.vw * 0.5)) * sc;
    const y = G.viewH * 0.5 + G.shakeY + ((wy - (wz || 0)) - KAEL.DATA_STAGE1.WORLD.CAM_CENTER_Y) * sc;
    return [x, y];
  }

  function drawFloatingDamageAndDebug(G) {
    // Hitbox Debug Overlay
    if (G.showHitboxes) {
      const drawBox = function (b, col, lbl, alpha) {
        const tl = worldToHud(b.minX, b.y, b.maxZ, G);
        const br = worldToHud(b.maxX, b.y, b.minZ, G);
        const fMin = worldToHud(b.minX, b.minY, 0, G);
        const fMax = worldToHud(b.maxX, b.maxY, 0, G);
        ctx.save();
        ctx.globalAlpha = alpha || 0.9;
        ctx.strokeStyle = 'rgba(255, 224, 102, 0.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
        ctx.strokeRect(fMin[0], fMin[1], fMax[0] - fMin[0], fMax[1] - fMin[1]);
        ctx.setLineDash([]);
        ctx.fillStyle = col; ctx.globalAlpha = (alpha || 0.9) * 0.16;
        ctx.fillRect(tl[0], tl[1], br[0] - tl[0], br[1] - tl[1]);
        ctx.globalAlpha = alpha || 0.9;
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.strokeRect(tl[0], tl[1], br[0] - tl[0], br[1] - tl[1]);
        if (lbl) {
          ctx.fillStyle = col; ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
          ctx.fillText(lbl, tl[0] + 3, tl[1] - 4);
        }
        ctx.restore();
      };
      for (const pr of G.props) if (!pr.broken) drawBox(KAEL.SIM.getPropBounds(pr), '#4ef2ce', 'PROP:' + pr.kind, 0.85);
      for (const e of G.enemies) if (e.state !== 'dead') drawBox(KAEL.SIM.getFighterHurtbox(e, false), '#52ff8a', e.type, 0.88);
      if (G.player) {
        const specTag = G.player.renderSpec === 'hd8' ? 'HD8' : '2D';
        const totalF = KAEL.DATA_ANIM.PIXEL_SPRITES_DEF.kael.frames.length;
        drawBox(KAEL.SIM.getFighterHurtbox(G.player, true), '#69d2ff', 'KAEL [' + specTag + '] #' + ((G.player.lastFrameIdx || 0) + 1) + '/' + totalF, 0.92);
      }
      for (const db of G.debugBoxes) drawBox(db, db.color, db.label, Math.min(1, (db.life / db.maxLife) * 1.4));
    }

    // Floating Damage Numbers & Combat Callouts
    for (const fl of G.floats) {
      const pos = worldToHud(fl.x, fl.y, fl.z, G);
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl.life * 2.1);
      const isAscii = /^[A-Z0-9 .·+%-]+$/.test(fl.text);
      if (fl.kind === 'callout') ctx.font = isAscii ? ('800 24px ' + FONT_DISPLAY) : ('700 24px ' + FONT_SERIF);
      else if (fl.kind === 'crit') ctx.font = '800 30px ' + FONT_DISPLAY;
      else if (fl.kind === 'status') ctx.font = isAscii ? ('700 17px ' + FONT_DISPLAY) : ('700 17px ' + FONT_SANS);
      else ctx.font = fl.big ? ('800 26px ' + FONT_DISPLAY) : ('700 20px ' + FONT_SANS);
      ctx.textAlign = 'center';
      drawHudText(fl.text, pos[0], pos[1], fl.color, (fl.kind === 'callout' || fl.big) ? 5.2 : 3.6);
      ctx.restore();
    }
  }

  function drawMainHUD(G) {
    const p = G.player;
    const W = G.viewW, H = G.viewH;
    const compact = W < 940;
    const KB = KAEL.INPUT.KEYBIND;
    const BUILD = KAEL.DATA_SKILLS.BUILD;

    // 1) Compact Top-Left Status Panel (Flush Top-Left, Height Strictly Matched to Portrait)
    const leftX = 12;
    const topY = 10;
    const avW = compact ? 54 : 64;
    const avH = compact ? 64 : 74;
    const pad = 6;
    const stH = avH + pad * 2; // 76px compact / 86px desktop
    const stW = compact ? Math.min(266, Math.max(220, Math.floor(W * 0.36))) : 316;

    ctx.save();
    ctx.fillStyle = 'rgba(13, 9, 7, 0.92)';
    ctx.strokeStyle = p.counterBuff > 0 ? '#ffe575' : '#c99b56';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(leftX, topY, stW, stH, 9); ctx.fill(); ctx.stroke();

    if (PIMG.kael && PIMG.kael.complete) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(leftX + pad, topY + pad, avW, avH, 7); ctx.clip();
      ctx.drawImage(PIMG.kael, leftX + pad, topY + pad, avW, avH);
      ctx.restore();
      ctx.strokeStyle = p.counterBuff > 0 ? '#ffe575' : '#e6b25c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(leftX + pad, topY + pad, avW, avH, 7); ctx.stroke();
    }

    const bx = leftX + pad + avW + 9;
    const bw = stW - (bx - leftX) - 9;
    ctx.font = compact ? ('700 14.5px ' + FONT_SERIF) : ('700 16px ' + FONT_SERIF);
    ctx.textAlign = 'left';
    drawHudText('카엘 델', bx, topY + (compact ? 19 : 21), '#f5e4be', 2.8);
    ctx.font = compact ? ('700 12px ' + FONT_SANS) : ('700 13.5px ' + FONT_SANS);
    ctx.textAlign = 'right';
    drawHudText('은화 ' + G.silver, leftX + stW - 9, topY + (compact ? 19 : 21), '#ffe382', 2.6);

    // HP Bar
    ctx.textAlign = 'left';
    const hpY = topY + (compact ? 24 : 27);
    const hpH = compact ? 16 : 18;
    ctx.fillStyle = '#140e0b'; ctx.fillRect(bx, hpY, bw, hpH);
    const hpR = Math.max(0, p.hp / p.maxHp);
    ctx.fillStyle = hpR > 0.35 ? '#c8343c' : '#e83030';
    ctx.fillRect(bx + 1.5, hpY + 1.5, (bw - 3) * hpR, hpH - 3);
    ctx.font = compact ? ('700 11.5px ' + FONT_SANS) : ('700 12.5px ' + FONT_SANS);
    drawHudText('HP ' + Math.ceil(p.hp) + ' / ' + p.maxHp, bx + 6, hpY + hpH - 4, '#ffffff', 2.6);

    // Guard Bar
    const gdY = hpY + hpH + 4;
    const gdH = compact ? 7 : 8;
    ctx.fillStyle = '#140e0b'; ctx.fillRect(bx, gdY, bw, gdH);
    ctx.fillStyle = '#6ec8ff';
    ctx.fillRect(bx + 1, gdY + 1, (bw - 2) * (p.guardHp / p.maxGuardHp), gdH - 2);

    // Awakening Bar
    const awY = gdY + gdH + 4;
    const awH = topY + stH - pad - awY;
    ctx.fillStyle = '#140e0b'; ctx.fillRect(bx, awY, bw, awH);
    const awR = p.awake >= 100;
    ctx.fillStyle = awR ? (Math.floor(G.time * 10) % 2 ? '#ffe675' : '#e68c2e') : '#c7852c';
    ctx.fillRect(bx + 1.5, awY + 1.5, (bw - 3) * (p.awake / 100), awH - 3);
    ctx.font = compact ? ('700 11px ' + FONT_SANS) : ('700 12px ' + FONT_SANS);
    if (awR) {
      ctx.fillStyle = '#140b03';
      ctx.fillText('각성 준비 [' + KB.shortCombo('awakening') + ']', bx + 6, awY + awH - 3.5);
    } else {
      drawHudText('각성 ' + Math.floor(p.awake) + '% · SP ' + (G.training || BUILD.freeUnlock ? '∞' : BUILD.sp), bx + 6, awY + awH - 3.5, '#fff5da', 2.5);
    }

    // 1B) Top-Center Stage / Wave / Basic Combo Box (Responsive 2~3 Lines, Height Strictly <= Portrait Box)
    const pal = KAEL.DATA_VFX.getActivePalette();
    const menuReserve = 100; // top-right menu button space
    const availLeft = leftX + stW + 10;
    const availRight = W - menuReserve;
    const availW = availRight - availLeft;
    if (availW >= 150) {
      const boxW = Math.min(440, availW);
      const boxX = availLeft + (availW - boxW) * 0.5;
      const diff = KAEL.DATA_STAGE1.getActiveDifficulty ? KAEL.DATA_STAGE1.getActiveDifficulty() : { name: '베테랑 용병' };
      const line1 = G.training
        ? ('연습장 · ' + diff.name + ' · ' + (G.trainDummyStop ? '허수아비(정지)' : '전투') + ' · ' + pal.label)
        : ('STAGE ' + (G.stage || 1) + ' · WAVE ' + G.wave + '/' + (G.totalWaves || 2) + ' · ' + diff.name + ' · 저울 ' + (G.alignment >= 0 ? '+' : '') + G.alignment);
      const comboFull = '균열(한손) ' + KB.kbLabel(KB.kb.attack) + ' → 기폭(양손) ' + KB.kbLabel(KB.kb.heavy) + ' · 패링 ' + KB.kbLabel(KB.kb.guard);
      const comboPartA = '균열(한손) ' + KB.kbLabel(KB.kb.attack) + ' → 기폭(양손) ' + KB.kbLabel(KB.kb.heavy);
      const comboPartB = '가드·패링 ' + KB.kbLabel(KB.kb.guard) + ' · 회피 ' + KB.kbLabel(KB.kb.dodge);

      const fontSize = compact ? 11 : 12;
      ctx.font = '700 ' + fontSize + 'px ' + FONT_SANS;
      const innerMax = boxW - 20;
      const infoLines = [];
      if (ctx.measureText(line1).width <= innerMax) {
        infoLines.push({ txt: line1, col: '#f5dfb0' });
      } else {
        infoLines.push({
          txt: G.training ? ('연습장 · ' + (G.trainDummyStop ? '허수아비' : '실전') + ' · ' + pal.label) : ('S' + (G.stage || 1) + ' · W' + G.wave + '/' + (G.totalWaves || 2) + ' · 저울 ' + (G.alignment >= 0 ? '+' : '') + G.alignment),
          col: '#f5dfb0'
        });
      }
      if (ctx.measureText(comboFull).width <= innerMax) {
        infoLines.push({ txt: comboFull, col: '#e8d8be' });
      } else {
        infoLines.push({ txt: comboPartA, col: '#e8d8be' });
        infoLines.push({ txt: comboPartB, col: '#d4c4ac' });
      }

      const lineH = infoLines.length >= 3 ? (compact ? 16 : 18) : (compact ? 19 : 21);
      const boxH = Math.min(stH, Math.max(46, infoLines.length * lineH + 16));
      ctx.fillStyle = 'rgba(13, 9, 7, 0.88)';
      ctx.strokeStyle = p.counterBuff > 0 ? '#ffe575' : 'rgba(201, 155, 86, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(boxX, topY, boxW, boxH, 8); ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      const startY = topY + (boxH - infoLines.length * lineH) * 0.5 + lineH * 0.74;
      for (let li = 0; li < infoLines.length; li++) {
        ctx.font = (li === 0 ? '700 ' : '600 ') + fontSize + 'px ' + FONT_SANS;
        ctx.fillStyle = infoLines[li].col;
        ctx.fillText(infoLines[li].txt, boxX + boxW * 0.5, startY + li * lineH);
      }
    }

    // 1C) Boss HP Bar (Cleanly below Top-Center Info Box or Top-Right Menu, Never Overlapping)
    const liveBoss = G.enemies.find((e) => e.isBoss && e.state !== 'dead');
    if (liveBoss) {
      const bbW = compact ? Math.min(310, W - 28) : 410;
      const bbH = 48;
      const bbX = G.training ? (W - bbW) * 0.5 : (W - bbW - 12);
      const bbY = G.training ? (topY + stH + 10) : 54;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 9, 8, 0.92)';
      ctx.strokeStyle = (liveBoss.phase || 1) >= 2 ? '#ff8b4a' : '#c99b56';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.roundRect(bbX, bbY, bbW, bbH, 8); ctx.fill(); ctx.stroke();

      const pIm = PIMG[liveBoss.portrait || liveBoss.type];
      const pOff = pIm && pIm.complete ? 40 : 0;
      if (pIm && pIm.complete) {
        ctx.save();
        ctx.beginPath(); ctx.roundRect(bbX + 5, bbY + 5, 34, 38, 5); ctx.clip();
        ctx.drawImage(pIm, bbX + 5, bbY + 5, 34, 38);
        ctx.restore();
      }
      const tx = bbX + 9 + pOff;
      const barW = bbW - pOff - 18;
      ctx.textAlign = 'left';
      ctx.font = '700 13px ' + FONT_SERIF;
      drawHudText(liveBoss.name + ((liveBoss.phase || 1) >= 2 ? ' [2P]' : ''), tx, bbY + 19, '#f7e1b5', 2.8);
      ctx.textAlign = 'right';
      ctx.font = '700 12px ' + FONT_SANS;
      drawHudText(Math.max(0, Math.ceil(liveBoss.hp)) + ' / ' + liveBoss.maxHp, bbX + bbW - 9, bbY + 19, '#ffd8a8', 2.6);

      ctx.fillStyle = '#180d0b'; ctx.fillRect(tx, bbY + 26, barW, 13);
      const br = Math.max(0, liveBoss.hp / Math.max(1, liveBoss.maxHp));
      ctx.fillStyle = (liveBoss.phase || 1) >= 2 ? '#e04828' : '#b82a34';
      ctx.fillRect(tx + 1.5, bbY + 27.5, (barW - 3) * br, 10);
      ctx.restore();
    }

    // 2) Combo Counter (Right Side)
    if (G.combo >= 2) {
      const rk = KAEL.SIM.getComboRank(G.combo);
      ctx.textAlign = 'right';
      ctx.font = '800 44px ' + FONT_DISPLAY;
      drawHudText(rk.r, W - 26, 118, rk.col, 6);
      ctx.font = '800 28px ' + FONT_DISPLAY;
      drawHudText(G.combo + ' HIT', W - 26, 150, '#fff4d4', 5);
    }

    // 3) Advance Arrow ("GO") when Wave Cleared
    if (G.waveCleared && G.goArrowTimer > 0 && !G.training) {
      const pulse = 0.55 + Math.sin(G.time * 7) * 0.45;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.textAlign = 'right';
      ctx.font = '800 26px ' + FONT_SERIF;
      drawHudText('전진  >>', W - 32, H * 0.42, '#ffe596', 5);
      ctx.restore();
    }

    // 4) Zone Entry Banner
    if (G.zoneBannerTimer > 0) {
      const al = Math.min(1, G.zoneBannerTimer * 1.4);
      ctx.save();
      ctx.globalAlpha = al;
      ctx.fillStyle = 'rgba(10, 8, 6, 0.78)';
      ctx.fillRect(W * 0.5 - 260, H * 0.22 - 26, 520, 48);
      ctx.strokeStyle = 'rgba(230, 178, 92, 0.65)'; ctx.lineWidth = 1.6;
      ctx.strokeRect(W * 0.5 - 260, H * 0.22 - 26, 520, 48);
      ctx.textAlign = 'center';
      ctx.font = '700 21px ' + FONT_SERIF;
      drawHudText(G.zoneTitle, W * 0.5, H * 0.22 + 6, '#f6e4bd', 4);
      ctx.restore();
    }

    // 5) Bottom 4-Slot Skill Bar + Awakening + Item Quick Slot
    const slotSz = compact ? 54 : 62;
    const gap = compact ? 8 : 10;
    const totalW = slotSz * 6 + gap * 5;
    const sx0 = (W - totalW) * 0.5;
    const sy0 = H - slotSz - 16;

    for (let i = 0; i < 4; i++) {
      const sid = BUILD.slots[i];
      const def = KAEL.DATA_SKILLS.SKILL_DB[sid];
      const x = sx0 + i * (slotSz + gap);
      const cd = p.slotCds[i] || 0;
      const ready = cd <= 0;
      ctx.fillStyle = 'rgba(12, 9, 7, 0.92)';
      ctx.strokeStyle = p.slotFlash[i] > 0 ? '#ffffff' : (ready ? def.color : '#4d3e30');
      ctx.lineWidth = ready ? 2.4 : 1.6;
      ctx.beginPath(); ctx.roundRect(x, sy0, slotSz, slotSz, 8); ctx.fill(); ctx.stroke();

      const ic = ICON_IMG[sid];
      if (ic && ic.complete) {
        ctx.save();
        ctx.globalAlpha = ready ? 0.96 : 0.36;
        ctx.drawImage(ic, x + 5, sy0 + 5, slotSz - 10, slotSz - 10);
        ctx.restore();
      }
      if (!ready) {
        ctx.fillStyle = 'rgba(0,0,0,0.58)';
        ctx.fillRect(x + 2, sy0 + 2, slotSz - 4, slotSz - 4);
        ctx.textAlign = 'center';
        ctx.font = '700 18px ' + FONT_SANS;
        drawHudText(cd.toFixed(1), x + slotSz * 0.5, sy0 + slotSz * 0.58, '#fff2d2', 3.2);
      }
      ctx.textAlign = 'left';
      ctx.font = '700 11px ' + FONT_SANS;
      drawHudText(KB.kbLabel(KB.kb[KAEL.INPUT.SLOT_ACTIONS[i]]), x + 5, sy0 + 14, '#ffe59e', 2.6);
      ctx.textAlign = 'center';
      ctx.font = '700 11.5px ' + FONT_SANS;
      drawHudText(def.short, x + slotSz * 0.5, sy0 + slotSz + 13, '#efe0c6', 3.0);
    }

    // Slot 5: Awakening (Select / Q — Dynamic Crimson Eclipse or Skyward Cleaver)
    {
      const aId = BUILD.awakeId && KAEL.DATA_SKILLS.AWAKE_DB[BUILD.awakeId] ? BUILD.awakeId : 'awake_moon';
      const aDef = KAEL.DATA_SKILLS.AWAKE_DB[aId];
      const x = sx0 + 4 * (slotSz + gap);
      const ready = p.awake >= 100;
      ctx.fillStyle = 'rgba(18, 9, 8, 0.94)';
      ctx.strokeStyle = ready ? aDef.color : '#5e3b30';
      ctx.lineWidth = ready ? 2.8 : 1.6;
      ctx.beginPath(); ctx.roundRect(x, sy0, slotSz, slotSz, 8); ctx.fill(); ctx.stroke();
      const ic = ICON_IMG[aId] || ICON_IMG.awake_moon;
      if (ic && ic.complete) {
        ctx.save(); ctx.globalAlpha = ready ? 1.0 : 0.35;
        ctx.drawImage(ic, x + 5, sy0 + 5, slotSz - 10, slotSz - 10);
        ctx.restore();
      }
      ctx.textAlign = 'left'; ctx.font = '700 10.5px ' + FONT_SANS;
      drawHudText(KB.kbLabel(KB.kb.awakening), x + 5, sy0 + 14, '#ffb8a4', 2.6);
      ctx.textAlign = 'right'; ctx.font = '700 9.5px ' + FONT_SANS;
      drawHudText(KB.padLabel(KB.pad.awakening), x + slotSz - 4, sy0 + 13, '#ffd2a8', 2.2);
      ctx.textAlign = 'center'; ctx.font = '700 11.5px ' + FONT_SANS;
      drawHudText(aDef.short, x + slotSz * 0.5, sy0 + slotSz + 13, ready ? '#ffe596' : '#baa894', 3.0);
    }

    // Slot 6: 2H Heavy / Derivative Finisher Indicator (Key: D / Pad: Y)
    {
      const x = sx0 + 5 * (slotSz + gap);
      const derivReady = p.state === 'atk';
      const activeH = p.state === 'heavy' || p.slotFlash[5] > 0;
      ctx.fillStyle = derivReady ? 'rgba(42, 28, 10, 0.96)' : 'rgba(18, 14, 10, 0.94)';
      ctx.strokeStyle = activeH ? '#ffffff' : (derivReady ? '#ffe075' : '#e6b25c');
      ctx.lineWidth = (derivReady || activeH) ? 2.8 : 1.8;
      ctx.beginPath(); ctx.roundRect(x, sy0, slotSz, slotSz, 8); ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 16px ' + FONT_SANS;
      drawHudText(derivReady ? '파생' : '강공', x + slotSz * 0.5, sy0 + slotSz * 0.56, derivReady ? '#ffe588' : '#e6b25c', 3.2);
      ctx.font = '700 9.5px ' + FONT_DISPLAY;
      drawHudText('2H', x + slotSz * 0.5, sy0 + slotSz * 0.81, '#f2e6cf', 2.4);

      ctx.textAlign = 'left'; ctx.font = '700 10.5px ' + FONT_SANS;
      drawHudText(KB.kbLabel(KB.kb.heavy), x + 5, sy0 + 14, '#ffe088', 2.6);
      ctx.textAlign = 'right'; ctx.font = '700 9.5px ' + FONT_SANS;
      drawHudText(KB.padLabel(KB.pad.heavy), x + slotSz - 4, sy0 + 13, '#fff0cc', 2.2);
      ctx.textAlign = 'center'; ctx.font = '700 11.5px ' + FONT_SANS;
      drawHudText('양손강공', x + slotSz * 0.5, sy0 + slotSz + 13, '#e6b25c', 3.0);
    }

    ctx.restore();
  }

  function drawCalloutBanterRingCutin(G) {
    const W = G.viewW, H = G.viewH;

    // Skill Callout Ribbon
    if (G.skillCallout && G.skillCallout.life > 0) {
      const sc = G.skillCallout;
      const al = Math.min(1, sc.life * 2.2);
      ctx.save();
      ctx.globalAlpha = al;
      ctx.textAlign = 'center';
      ctx.font = '700 22px ' + FONT_SERIF;
      drawHudText(sc.name, W * 0.5, 58, sc.color, 4.4);
      if (sc.en) {
        ctx.font = '700 11.5px ' + FONT_DISPLAY;
        drawHudText(sc.en, W * 0.5, 75, '#e8dbc4', 2.8);
      }
      ctx.restore();
    }

    // DNF-Style Real-Time Field Banter Banner
    if (G.banter && G.banter.life > 0) {
      const bn = G.banter;
      const bw = Math.min(640, W - 40), bh = 74;
      const bx = (W - bw) * 0.5, by = 148;
      ctx.save();
      ctx.globalAlpha = Math.min(1, bn.life * 2.2);
      ctx.fillStyle = 'rgba(13, 10, 8, 0.92)';
      ctx.strokeStyle = bn.accent || '#e6b25c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
      const im = PIMG[bn.portrait];
      if (im && im.complete) ctx.drawImage(im, bx + 8, by + 7, 52, 60);
      ctx.textAlign = 'left';
      ctx.font = '700 15px ' + FONT_SERIF;
      drawHudText(bn.speaker, bx + 72, by + 26, bn.accent || '#ffe59e', 3);
      ctx.font = '600 14.5px ' + FONT_SERIF;
      drawHudText(bn.text, bx + 72, by + 51, '#f7efe0', 2.8);
      ctx.restore();
    }

    // Awakening Dramatic Cut-In Band
    if (G.cutinTimer > 0) {
      const cy = H * 0.44, bh = 158;
      ctx.save();
      ctx.fillStyle = 'rgba(8, 5, 5, 0.88)';
      ctx.fillRect(0, cy - bh * 0.5, W, bh);
      ctx.strokeStyle = '#e6b25c'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, cy - bh * 0.5); ctx.lineTo(W, cy - bh * 0.5);
      ctx.moveTo(0, cy + bh * 0.5); ctx.lineTo(W, cy + bh * 0.5);
      ctx.stroke();
      const im = PIMG[G.cutinPortrait] || PIMG.kael_cutin;
      if (im && im.complete) ctx.drawImage(im, W * 0.14, cy - bh * 0.5 - 32, 178, 212);
      ctx.textAlign = 'left';
      ctx.font = '700 36px ' + FONT_SERIF;
      drawHudText(G.cutinName, W * 0.14 + 206, cy - 6, '#ffe596', 5.5);
      ctx.font = '600 19px ' + FONT_SERIF;
      drawHudText(G.cutinQuote, W * 0.14 + 206, cy + 32, '#f7ece0', 4.0);
      ctx.restore();
    }
  }

  function render(G) {
    if (!ctx || !hudCanvas) return;
    ctx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    if (!G.player) return;
    if (G.mode === 'play') {
      drawFloatingDamageAndDebug(G);
      drawMainHUD(G);
      drawCalloutBanterRingCutin(G);
    }
  }

  KAEL.RENDER_HUD = {
    init,
    resize,
    render
  };
})(window);
