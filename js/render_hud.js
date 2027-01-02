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

      const lineH = infoLines.length >= 3 ? (compact ? 15 : 16) : (compact ? 17 : 19);
      const boxH = Math.min(54, Math.max(42, infoLines.length * lineH + 12));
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

    // 1C) Stacked Multi-Boss HP Bars + High-Readability Status Pills + Poise/Forced-Wakeup Gauge
    const liveBosses = G.enemies.filter((e) => e.isBoss && e.state !== 'dead');
    if (liveBosses.length > 0) {
      const multi = liveBosses.length >= 2;
      const bbW = compact ? Math.min(316, W - 28) : (multi ? 380 : 420);
      const bbH = multi ? 54 : 64;
      const bbGap = 7;
      const bbX = G.training ? (W - bbW) * 0.5 : (W - bbW - 12);
      const baseBbY = G.training ? (G.comboTrial && G.comboTrial.active ? (topY + stH + 86) : (topY + stH + 10)) : 70;
      for (let bi = 0; bi < Math.min(3, liveBosses.length); bi++) {
        const liveBoss = liveBosses[bi];
        const bbY = baseBbY + bi * (bbH + bbGap);
        const bossActive = !(G.training && G.trainDummyStop);
        const isInvuln = bossActive && (liveBoss.invuln || 0) > 0;
        const isBroken = bossActive && liveBoss.shieldBroken > 0;
        const isWakeSA = bossActive && !isInvuln && !isBroken && (liveBoss.wakeupArmor || 0) > 0;
        const isAtkSA = bossActive && !isInvuln && !isBroken && (liveBoss.state === 'windup' || liveBoss.state === 'atk');
        const isSA = isWakeSA || isAtkSA;

        ctx.save();
        ctx.fillStyle = 'rgba(15, 9, 8, 0.94)';
        ctx.strokeStyle = isInvuln ? '#eef8ff' : (isBroken ? '#ff5c48' : (isSA ? '#ffa834' : ((liveBoss.phase || 1) >= 2 ? '#e85d38' : '#c99b56')));
        ctx.lineWidth = (isSA || isInvuln || isBroken) ? 2.6 : 2.0;
        ctx.beginPath(); ctx.roundRect(bbX, bbY, bbW, bbH, 8); ctx.fill(); ctx.stroke();

        const pIm = PIMG[liveBoss.portrait || liveBoss.type];
        const pW = multi ? 34 : 42, pH = multi ? 42 : 50;
        const pOff = pIm && pIm.complete ? (pW + 7) : 0;
        if (pIm && pIm.complete) {
          ctx.save();
          ctx.beginPath(); ctx.roundRect(bbX + 6, bbY + 6, pW, pH, 5); ctx.clip();
          ctx.drawImage(pIm, bbX + 6, bbY + 6, pW, pH);
          ctx.restore();
          ctx.strokeStyle = isSA ? '#ffa834' : 'rgba(217,167,86,0.55)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(bbX + 6, bbY + 6, pW, pH, 5); ctx.stroke();
        }
        const tx = bbX + 10 + pOff;
        const barW = bbW - pOff - 19;

        // Top Row: Boss Name + Colored Status Pill + HP Text
        ctx.textAlign = 'left';
        ctx.font = (multi ? '700 12px ' : '700 13.5px ') + FONT_SERIF;
        const nameTxt = liveBoss.name.split(' · ')[0] + ((liveBoss.phase || 1) >= 2 ? ' [2P]' : '');
        drawHudText(nameTxt, tx, bbY + (multi ? 16 : 19), '#f7e1b5', 2.6);

        // Distinct High-Contrast Status Pill right next to Boss Name
        let pillTxt = '', pillBg = '', pillFg = '#120a04';
        if (isInvuln) { pillTxt = '기상 무적'; pillBg = '#eaf6ff'; pillFg = '#101824'; }
        else if (isBroken) { pillTxt = '방어 파훼 ' + liveBoss.shieldBroken.toFixed(1) + 's'; pillBg = '#ff5442'; pillFg = '#fff8f2'; }
        else if (isWakeSA) { pillTxt = '반격 슈퍼아머 ' + liveBoss.wakeupArmor.toFixed(1) + 's'; pillBg = '#ffa834'; pillFg = '#180c02'; }
        else if (isAtkSA) { pillTxt = '슈퍼아머'; pillBg = '#f09b2c'; pillFg = '#180c02'; }
        else if (liveBoss.hasShield && liveBoss.shieldBroken <= 0) { pillTxt = '정면 방패'; pillBg = '#5c9de0'; pillFg = '#f4faff'; }
        if (pillTxt) {
          const nw = ctx.measureText(nameTxt).width;
          ctx.font = '800 10.5px ' + FONT_SANS;
          const pw = ctx.measureText(pillTxt).width + 12;
          const px = tx + nw + 7, py = bbY + (multi ? 5 : 7);
          ctx.fillStyle = pillBg;
          ctx.beginPath(); ctx.roundRect(px, py, pw, 15, 4); ctx.fill();
          ctx.fillStyle = pillFg;
          ctx.fillText(pillTxt, px + 6, py + 11.5);
        }

        ctx.textAlign = 'right';
        ctx.font = (multi ? '700 11px ' : '700 12px ') + FONT_SANS;
        drawHudText(Math.max(0, Math.ceil(liveBoss.hp)) + ' / ' + liveBoss.maxHp, bbX + bbW - 9, bbY + (multi ? 16 : 19), '#ffd8a8', 2.5);

        // Middle Row: Boss HP Bar
        const barY = bbY + (multi ? 22 : 25);
        const barH = multi ? 12 : 14;
        ctx.fillStyle = '#180d0b'; ctx.fillRect(tx, barY, barW, barH);
        const br = Math.max(0, liveBoss.hp / Math.max(1, liveBoss.maxHp));
        ctx.fillStyle = (liveBoss.phase || 1) >= 2 ? '#e04828' : '#b82a34';
        ctx.fillRect(tx + 1.5, barY + 1.5, (barW - 3) * br, barH - 3);

        // Bottom Row: Boss Forced-Wakeup Resistance / Armor State Bar
        const subY = barY + barH + 4;
        const subH = multi ? 11 : 13;
        ctx.fillStyle = '#120b09'; ctx.fillRect(tx, subY, barW, subH);
        let subR = 0, subCol = '#d8a84e', subLbl = '기상 저항 0%';
        if (!bossActive) {
          subR = 0; subCol = '#5c7c76'; subLbl = '허수아비 정지 중 (AI 전투 ON 시 보스 기믹 활성)';
        } else if (isInvuln) {
          subR = Math.min(1, liveBoss.invuln / 0.78); subCol = '#e6f5ff'; subLbl = '강제 기상 무적 — 회피/패링 대비';
        } else if (isBroken) {
          subR = Math.min(1, liveBoss.shieldBroken / 5.5); subCol = '#ff5844'; subLbl = '방어 파훼 · 피해 +25% (' + liveBoss.shieldBroken.toFixed(1) + 's)';
        } else if (isWakeSA) {
          subR = Math.min(1, liveBoss.wakeupArmor / (liveBoss.wakeupArmorMax || 2.6)); subCol = '#ffa834'; subLbl = '반격 슈퍼아머 (패링·3중첩 기폭으로 파훼)';
        } else {
          const hR = (liveBoss.comboHits || 0) / Math.max(1, liveBoss.wakeupHitCap || 9);
          const dR = (liveBoss.comboDmg || 0) / Math.max(1, liveBoss.wakeupDmgCap || liveBoss.maxHp * 0.16);
          subR = Math.max(0, Math.min(1, Math.max(hR, dR)));
          subCol = subR >= 0.72 ? (Math.floor(G.time * 12) % 2 ? '#ff6c38' : '#ffb844') : '#d4a64a';
          subLbl = subR >= 0.72 ? ('강제 기상 임박! ' + Math.round(subR * 100) + '%') : ('강제 기상 저항 ' + Math.round(subR * 100) + '%');
        }
        ctx.fillStyle = subCol;
        ctx.fillRect(tx + 1, subY + 1, (barW - 2) * subR, subH - 2);
        ctx.textAlign = 'left';
        ctx.font = '700 9.5px ' + FONT_SANS;
        drawHudText(subLbl, tx + 5, subY + subH - 2.5, '#fff6e4', 2.2);
        ctx.restore();
      }
    }

    // 1D) Training Combo Trial Live Step Tracker
    if (G.training && G.comboTrial && G.comboTrial.active) {
      drawComboTrialHUD(G, W, topY + stH + 8);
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

  function getComboStepKeyLabel(step) {
    const KB = KAEL.INPUT.KEYBIND;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    if (step.type === 'atk1' || step.type === 'atk2' || step.type === 'atk3') return KB.kbLabel(KB.kb.attack);
    if (step.type === 'heavy') return KB.kbLabel(KB.kb.heavy);
    if (step.type === 'parry') return KB.kbLabel(KB.kb.guard);
    if (step.type === 'awakening') return KB.kbLabel(KB.kb.awakening);
    if (step.type === 'skill' && step.skillId) {
      const idx = BUILD.slots.indexOf(step.skillId);
      if (idx >= 0) return KB.kbLabel(KB.kb[KAEL.INPUT.SLOT_ACTIONS[idx]]);
    }
    return '?';
  }

  function drawComboTrialHUD(G, W, baseY) {
    const list = KAEL.DATA_STAGE1.COMBO_TRIALS || [];
    const tr = list[G.comboTrial.idx];
    if (!tr) return;
    const cleared = G.comboTrial.clearBanner > 0;
    const boxW = Math.min(720, W - 28);
    const boxH = 72;
    const bx = (W - boxW) * 0.5;
    const by = baseY;

    ctx.save();
    ctx.fillStyle = cleared ? 'rgba(34, 24, 10, 0.94)' : 'rgba(12, 10, 8, 0.90)';
    ctx.strokeStyle = cleared ? '#ffe582' : 'rgba(111, 214, 196, 0.78)';
    ctx.lineWidth = cleared ? 2.6 : 1.8;
    ctx.beginPath(); ctx.roundRect(bx, by, boxW, boxH, 9); ctx.fill(); ctx.stroke();

    // Header row: Tier pill + Trial Name + Clear Count
    const tierCol = tr.tier === '초보' ? '#58c9a8' : (tr.tier === '중급' ? '#e6b25c' : '#e66858');
    ctx.fillStyle = tierCol;
    ctx.beginPath(); ctx.roundRect(bx + 10, by + 7, 38, 17, 4); ctx.fill();
    ctx.fillStyle = '#100c08';
    ctx.font = '800 11px ' + FONT_SANS;
    ctx.textAlign = 'center';
    ctx.fillText(tr.tier, bx + 29, by + 19.5);

    ctx.textAlign = 'left';
    ctx.font = '700 13px ' + FONT_SERIF;
    drawHudText('트라이얼 ' + (G.comboTrial.idx + 1) + '/' + list.length + ' · ' + tr.name, bx + 56, by + 20, '#f7e5be', 2.4);

    ctx.textAlign = 'right';
    ctx.font = '700 12px ' + FONT_SANS;
    drawHudText(cleared ? '★ COMBO CLEAR! ★' : ('완료 ' + (G.comboTrial.clears || 0) + '회'), bx + boxW - 12, by + 20, cleared ? '#ffe878' : '#8ef2de', 2.4);

    // Step pills row
    const steps = tr.steps || [];
    const pillGap = 16;
    ctx.font = '700 11.5px ' + FONT_SANS;
    const items = steps.map((st) => {
      const txt = '[' + getComboStepKeyLabel(st) + '] ' + st.label;
      return { txt, w: Math.max(76, ctx.measureText(txt).width + 18) };
    });
    const totalW = items.reduce((acc, it) => acc + it.w, 0) + Math.max(0, items.length - 1) * pillGap;
    const scaleX = totalW > (boxW - 24) ? ((boxW - 24) / totalW) : 1;
    let curX = bx + (boxW - totalW * scaleX) * 0.5;
    const pillY = by + 31;
    const pillH = 26;

    for (let i = 0; i < items.length; i++) {
      const pw = items[i].w * scaleX;
      const done = cleared || i < G.comboTrial.step;
      const active = !cleared && i === G.comboTrial.step;
      ctx.fillStyle = done ? 'rgba(217, 167, 86, 0.34)' : (active ? 'rgba(72, 184, 160, 0.30)' : 'rgba(24, 19, 15, 0.90)');
      ctx.strokeStyle = done ? '#ffe285' : (active ? '#8af5e2' : '#4a3c2e');
      ctx.lineWidth = active ? 2.2 : 1.4;
      ctx.beginPath(); ctx.roundRect(curX, pillY, pw, pillH, 6); ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = (scaleX < 0.85 ? '700 10px ' : '700 11.5px ') + FONT_SANS;
      ctx.fillStyle = done ? '#fff2b8' : (active ? '#ffffff' : '#b8a894');
      ctx.fillText((done ? '✓ ' : '') + items[i].txt, curX + pw * 0.5, pillY + 17);

      if (i < items.length - 1) {
        ctx.fillStyle = done ? '#f0c86e' : '#7a6a58';
        ctx.font = '700 12px ' + FONT_SANS;
        ctx.fillText('→', curX + pw + (pillGap * scaleX) * 0.5, pillY + 17);
      }
      curX += pw + pillGap * scaleX;
    }

    // Subtle 1-line guide at bottom
    ctx.textAlign = 'center';
    ctx.font = '600 10.5px ' + FONT_SANS;
    ctx.fillStyle = '#c8b69e';
    ctx.fillText(tr.desc, bx + boxW * 0.5, by + boxH - 4.5);
    ctx.restore();
  }

  function drawChapterTransition(G) {
    const ct = G.chapterTransition;
    if (!ct) return;
    const W = G.viewW, H = G.viewH;
    const elapsed = ct.maxTime - ct.timer;
    let alpha = 1;
    if (elapsed < 0.25) alpha = elapsed / 0.25;
    else if (ct.timer < 0.48) alpha = Math.max(0, ct.timer / 0.48);

    ctx.save();
    ctx.fillStyle = 'rgba(5, 4, 3, ' + (0.94 * alpha).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = alpha;
    const cy = H * 0.48;

    // Gold framing rules
    const lineW = Math.min(460, W * 0.62);
    ctx.strokeStyle = 'rgba(217, 167, 86, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - lineW * 0.5, cy - 58);
    ctx.lineTo(W * 0.5 + lineW * 0.5, cy - 58);
    ctx.moveTo(W * 0.5 - lineW * 0.42, cy + 54);
    ctx.lineTo(W * 0.5 + lineW * 0.42, cy + 54);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '700 15px ' + FONT_DISPLAY;
    drawHudText(ct.roman || 'CHAPTER', W * 0.5, cy - 30, '#d9a756', 3.5);

    ctx.font = '700 34px ' + FONT_SERIF;
    drawHudText(ct.title || '', W * 0.5, cy + 12, '#fff2cf', 5.0);

    if (ct.subtitle) {
      ctx.font = '600 15.5px ' + FONT_SERIF;
      drawHudText(ct.subtitle, W * 0.5, cy + 42, '#d8c8b0', 3.0);
    }
    if (ct.weatherLabel) {
      ctx.font = '700 12px ' + FONT_SANS;
      drawHudText('환경 · ' + ct.weatherLabel, W * 0.5, cy + 82, '#8de6d4', 2.6);
    }
    if (elapsed > 0.45) {
      ctx.font = '600 12px ' + FONT_SANS;
      ctx.fillStyle = 'rgba(214, 198, 174, 0.75)';
      ctx.fillText('Enter / Space 로 바로 진행', W * 0.5, H - 32);
    }
    ctx.restore();
  }

  function render(G) {
    if (!ctx || !hudCanvas) return;
    ctx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    if (G.mode === 'transition' && G.chapterTransition) {
      drawChapterTransition(G);
      return;
    }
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
