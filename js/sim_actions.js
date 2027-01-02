/* =========================================================================
 * KAEL.ACTIONS — Scale Balance System: Fissure (1H Stack) <-> Shatter (2H Detonate)
 * Integrated 1H Light (X) + 2H Heavy (D) Derivative Combos,
 * 10 Free-Build Skills (5 Swift + 5 Breaker, Ground Ripper, Guillotine, Iron Riposte,
 * Great Sweep, Earthbreaker, Cross-Slash Full-Cancel & Tempest D-Cancel)
 * & Verified Dual Awakenings (Crimson Eclipse / Skyward Cleaver)
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  function findBestTarget(maxDistX, maxDistY, dir) {
    const G = KAEL.SIM.state;
    const p = G.player;
    let best = null, bestScore = 99999;
    for (const e of G.enemies) {
      if (e.state === 'dead') continue;
      const dx = (e.x - p.x) * dir;
      const dy = Math.abs(e.y - p.y);
      if (dx >= -44 && dx <= maxDistX && dy <= maxDistY) {
        const score = Math.abs(dx - 120) + dy * 1.35;
        if (score < bestScore) { bestScore = score; best = e; }
      }
    }
    return best;
  }

  function reduceOtherSkillCds(exceptSlot, sec) {
    const p = KAEL.SIM.state.player;
    for (let i = 0; i < 4; i++) {
      if (i !== exceptSlot) p.slotCds[i] = Math.max(0, p.slotCds[i] - sec);
    }
  }

  // Allow Cross Slash (교차 일섬) to cancel recovery of heavy attacks and 2H skills for seamless BnB combos!
  function tryCrossDrawCancel() {
    const p = KAEL.SIM.state.player;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const SLOT_ACTIONS = KAEL.INPUT.SLOT_ACTIONS;
    const Input = KAEL.INPUT.Input;
    const cIdx = BUILD.slots.indexOf('cross_draw');
    if (cIdx >= 0 && p.slotCds[cIdx] <= 0 && p.activeSkill !== 'cross_draw' && Input.consume(SLOT_ACTIONS[cIdx])) {
      return startSkillSlot(cIdx);
    }
    return false;
  }

  function applyPlayerPhysics(dt) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.state === 'atk' || p.state === 'heavy') {
      p.vx *= Math.pow(0.11, dt); p.vy *= Math.pow(0.09, dt);
    } else if (p.state === 'hurt' || p.state === 'down') {
      p.vx *= Math.pow(0.035, dt); p.vy *= Math.pow(0.035, dt);
    } else if (['skill_cross', 'skill_guillotine', 'skill_counter', 'skill_wave', 'skill_shatter'].includes(p.state)) {
      p.vx *= Math.pow(0.14, dt); p.vy *= Math.pow(0.14, dt);
    }
    if (p.z > 0 || p.vz !== 0) {
      p.z += p.vz * dt; p.vz -= S.GRAVITY * dt;
      if (p.z <= 0) { p.z = 0; p.vz = 0; }
    }
    p.x = Math.max(G.lockMinX + 36, Math.min(G.lockMaxX - 36, p.x));
    p.y = Math.max(S.Z_MIN, Math.min(S.Z_MAX, p.y));
  }

  // 1H Swift Light Attack 4-Hit Combo (Key: X / Pad: X) — Every hit stacks Fissure (+1)!
  // 1: Wide Forward Slash (38) -> 2: Rising Diagonal Slash (40) -> 3: Forward Lunge Thrust (39, 3 stacks!) -> 4: High-to-Forward Finisher (40->38)
  function triggerGroundAttack(step) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    const Input = KAEL.INPUT.Input;
    if (Math.abs(Input.moveX) > 0.2) p.facing = Math.sign(Input.moveX);
    p.state = 'atk'; p.comboStep = step; p.heavyStep = 0; p.heavyKind = '';
    p.activeSkill = null;
    p.hitIds.clear();
    p.skillDmgMult = 1.0;

    const hasMoveX = Math.abs(Input.moveX) > 0.15;
    const hasMoveY = Math.abs(Input.moveY) > 0.15;
    if (step === 1) {
      // Wide Forward Horizontal 1H Slash (frame 36 -> 38; blade tip at +185, z=148; stationary unless directional input held!)
      p.stateTimer = 0.19; p.stateTotal = 0.19;
      p.vx = hasMoveX ? p.facing * 235 : 0;
      p.vy = hasMoveY ? Input.moveY * 105 : 0;
      p.pendingHit = {
        delay: 0.042, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 140, p.y, 140, p.facing, 122, -0.45, 0.45, null, 20, 0.12, {
            exactPos: true, followPlayer: true, frames: [0, 0, 3], rot: -0.14, squashY: 0.46, alphaScale: 1.52, sizeMult: 1.24
          });
          KAEL.AUDIO.swing(1.20, false);
          S.hitEnemiesInBox({
            frontMin: -20, frontMax: 194, rangeZ: 72, minZ: 0, maxZ: 205,
            dmg: 12, kbX: 16, addFissure: 1,
            pullToX: p.x + p.facing * 104, pullStrength: 0.26,
            hitstop: 3, shake: 4, zoom: 1.012, tag: '1H_HORIZ_1'
          });
        }
      };
    } else if (step === 2) {
      // Rising Diagonal 1H Slash (frame 37 -> 40; normal flipY=+1 sweeps bottom-front UP onto blade tip +132, z=212!)
      p.stateTimer = 0.20; p.stateTotal = 0.20;
      p.vx = hasMoveX ? p.facing * 250 : 0;
      p.vy = hasMoveY ? Input.moveY * 110 : 0;
      p.pendingHit = {
        delay: 0.044, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 104, p.y, 152, p.facing, 124, -0.85, 0.85, null, 20, 0.13, {
            exactPos: true, followPlayer: true, frames: [0, 0, 3], rot: -0.34, squashY: 0.90, alphaScale: 1.54, sizeMult: 1.24
          });
          KAEL.AUDIO.swing(1.30, false);
          S.hitEnemiesInBox({
            frontMin: -20, frontMax: 184, rangeZ: 74, minZ: 0, maxZ: 222,
            dmg: 14, kbX: 18, addFissure: 1,
            pullToX: p.x + p.facing * 104, pullStrength: 0.28,
            hitstop: 3, shake: 4, zoom: 1.015, tag: '1H_UP_2'
          });
        }
      };
    } else if (step === 3) {
      // Forward Lunge Thrust (frame 36 -> 39; blade tip dead horizontal at +214, z=133!)
      p.stateTimer = 0.23; p.stateTotal = 0.23;
      p.vx = hasMoveX ? p.facing * 310 : 0;
      p.vy = hasMoveY ? Input.moveY * 85 : 0;
      p.pendingHit = {
        delay: 0.042, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 164, p.y, 134, p.facing, 136, -0.15, 0.15, null, 20, 0.11, {
            exactPos: true, followPlayer: true, frames: [0, 3], rot: 0.0, squashY: 0.17, alphaScale: 1.62, sizeMult: 1.32
          });
          S.spawnDirectionalSparks(p.x + p.facing * 204, p.y, 134, p.facing, S.getSlashColor(false), 6, 350);
          KAEL.AUDIO.swing(1.22, false);
          S.hitEnemiesInBox({
            frontMin: -18, frontMax: 226, rangeZ: 74, minZ: 0, maxZ: 205,
            dmg: 18, kbX: 30, addFissure: 1,
            pullToX: p.x + p.facing * 112, pullToY: p.y, pullStrength: 0.36,
            hitstop: 4, shake: 5, zoom: 1.020, tag: '1H_LUNGE_3'
          });
        }
      };
    } else {
      // High-to-Forward Wide Finisher Slash (frame 40 -> 38; flipY=-1 sweeps DOWN-FORWARD onto blade tip +196!)
      p.stateTimer = 0.27; p.stateTotal = 0.27;
      p.vx = hasMoveX ? p.facing * 270 : 0;
      p.vy = hasMoveY ? Input.moveY * 80 : 0;
      p.pendingHit = {
        delay: 0.050, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 142, p.y, 146, p.facing, 132, 0.95, -0.95, null, 24, 0.16, {
            exactPos: true, followPlayer: true, frames: [0, 1, 3], rot: 0.14, squashY: 0.72, alphaScale: 1.44, sizeMult: 1.24
          });
          S.spawnDirectionalSparks(p.x + p.facing * 176, p.y, 144, p.facing, S.getSlashColor(true), 7, 290);
          KAEL.AUDIO.swing(1.04, true);
          S.hitEnemiesInBox({
            frontMin: -24, frontMax: 214, rangeZ: 84, minZ: 0, maxZ: 225,
            dmg: 22, kbX: 95, launchZ: 300, addFissure: 1,
            hitstop: 5, shake: 6, heavy: true, zoom: 1.028, tag: '1H_FIN_4'
          });
        }
      };
    }
  }

  // 2H Breaker Heavy Attack & Derivative Detonators (Key: D / Pad: Y) — Every 2H hit detonates Fissure!
  function triggerHeavyAttack(kind) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    const Input = KAEL.INPUT.Input;
    if (Math.abs(Input.moveX) > 0.2) p.facing = Math.sign(Input.moveX);
    p.state = 'heavy';
    p.heavyKind = kind || 'heavy1';
    p.heavyStep = kind === 'heavy2' ? 2 : (kind === 'heavy1' ? 1 : 2);
    p.comboStep = 0; p.activeSkill = null;
    p.hitIds.clear();
    p.skillDmgMult = 1.0;
    p.slotFlash[5] = 0.28;

    const col1 = '#f2dfc0';
    const colH = '#ffdc8a';
    const hasMoveX = Math.abs(Input.moveX) > 0.15;
    const hasMoveY = Math.abs(Input.moveY) > 0.15;
    if (p.heavyKind === 'heavy1') {
      p.stateTimer = 0.36; p.stateTotal = 0.36;
      p.vx = hasMoveX ? p.facing * 240 : 0;
      p.vy = hasMoveY ? Input.moveY * 70 : 0;
      p.pendingHit = {
        delay: 0.135, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 134, p.y, 108, p.facing, 150, -0.45, 0.45, col1, 30, 0.22, { exactPos: true, followPlayer: true, rot: 0.12, squashY: 0.72, alphaScale: 0.88 });
          KAEL.AUDIO.swing(0.78, true);
          S.spawnCombatLight(p.x + p.facing * 110, p.y, 104, 'slashHeavy');
          S.hitEnemiesInBox({
            frontMin: -36, frontMax: 234, rangeZ: 90, minZ: 0, maxZ: 210,
            dmg: 26, kbX: 50, detonateFissure: true,
            pullToX: p.x + p.facing * 120, pullStrength: 0.28,
            hitstop: 6, shake: 8, heavy: true, guardBreaker: true, zoom: 1.035, tag: '2H_HEAVY_1'
          });
        }
      };
    } else if (p.heavyKind === 'heavy2') {
      p.stateTimer = 0.38; p.stateTotal = 0.38;
      p.vx = hasMoveX ? p.facing * 230 : 0;
      p.vy = hasMoveY ? Input.moveY * 65 : 0;
      KAEL.AUDIO.swing(0.72, true);
      p.pendingHit = {
        delay: 0.125, fired: false,
        onActive: function () {
          const cx = p.x + p.facing * 94;
          S.addCrescentSlash(p.x + p.facing * 138, p.y, 102, p.facing, 158, 1.45, -1.45, colH, 30, 0.22, { exactPos: true, followPlayer: true, rot: 0.24, squashY: 0.88, alphaScale: 0.92 });
          KAEL.AUDIO.slam();
          S.spawnCombatLight(cx, p.y, 32, 'explosion');
          S.spawnStoneDebris(cx, p.y, 7);
          S.hitEnemiesInBox({
            frontMin: -34, frontMax: 244, rangeZ: 94, minZ: 0, maxZ: 220,
            dmg: 36, kbX: 210, launchZ: 380, detonateFissure: true,
            hitstop: 7, shake: 9, heavy: true,
            guardBreaker: true, armorBreak: true, wallBounce: true, zoom: 1.045, tag: '2H_HEAVY_2'
          });
        }
      };
    } else if (p.heavyKind === 'heavy_fin_slam') {
      // Derivative X-X-D: 1H -> 2H Overhead Fissure-Detonating Slam
      p.stateTimer = 0.37; p.stateTotal = 0.37;
      p.vx = hasMoveX ? p.facing * 240 : 0; p.vz = 220; p.z = Math.max(p.z, 2);
      KAEL.AUDIO.swing(0.70, true);
      S.addFloat(p.x, p.y, 140, '파생 · 양손 강참', '#f0c86e', false, 'status');
      p.pendingHit = {
        delay: 0.120, fired: false,
        onActive: function () {
          const cx = p.x + p.facing * 94;
          S.addCrescentSlash(p.x + p.facing * 140, p.y, 102, p.facing, 162, 1.50, -1.50, colH, 32, 0.22, { exactPos: true, followPlayer: true, rot: 0.24, squashY: 0.88, alphaScale: 0.94 });
          KAEL.AUDIO.slam();
          S.spawnCombatLight(cx, p.y, 30, 'explosion');
          S.spawnStoneDebris(cx, p.y, 7);
          S.spawnVfxAnim('explode', cx, p.y, 0, { frames: [0, 2, 3], size: 205, dur: 0.32, anchorY: 0.80, facing: p.facing });
          S.hitEnemiesInBox({
            frontMin: -38, frontMax: 250, rangeZ: 96, minZ: 0, maxZ: 225,
            dmg: 38, kbX: 215, launchZ: 410, detonateFissure: true,
            hitstop: 7, shake: 9, heavy: true,
            guardBreaker: true, armorBreak: true, wallBounce: true, zoom: 1.045, tag: 'DERIV_2H_SLAM'
          });
        }
      };
    } else {
      // Derivative X-X-X-D: 1H -> 2H Full-Swing Wide Detonation Sweep
      p.stateTimer = 0.38; p.stateTotal = 0.38;
      p.vx = hasMoveX ? p.facing * 260 : 0;
      p.vy = hasMoveY ? Input.moveY * 65 : 0;
      KAEL.AUDIO.swing(0.74, true);
      S.addFloat(p.x, p.y, 140, '파생 · 양손 대횡베기', '#f0c86e', false, 'status');
      p.pendingHit = {
        delay: 0.105, fired: false,
        onActive: function () {
          S.addCrescentSlash(p.x + p.facing * 140, p.y, 118, p.facing, 160, -1.42, 1.34, colH, 32, 0.22, { exactPos: true, followPlayer: true, rot: 0.10, squashY: 0.74, alphaScale: 0.94 });
          S.spawnCombatLight(p.x + p.facing * 124, p.y, 112, 'slashHeavy');
          S.spawnDirectionalSparks(p.x + p.facing * 128, p.y, 112, p.facing, S.getSlashColor(true), 9, 320);
          S.hitEnemiesInBox({
            frontMin: -125, frontMax: 252, rangeZ: 102, minZ: 0, maxZ: 220,
            dmg: 40, kbX: 235, launchZ: 340, detonateFissure: true,
            hitstop: 7, shake: 9, heavy: true,
            guardBreaker: true, armorBreak: true, wallBounce: true, zoom: 1.045, tag: 'DERIV_2H_SWEEP'
          });
        }
      };
    }
  }

  // Triggered when an enemy strikes Kael during Iron Riposte (철벽 역타) OR on timeout
  function triggerIronRiposte(fromX, isPerfectCounter) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    const perk = p.activePerk || 'A';
    p.counterTriggered = true;
    p.counterWindow = 0;
    p.counterReleaseDur = (isPerfectCounter && perk === 'B') ? 0.44 : 0.32;
    p.stateTimer = p.counterReleaseDur;
    p.stateTotal = p.counterReleaseDur;
    p.hitIds.clear();
    p.skillPending = [];

    if (fromX !== undefined && fromX !== null) p.facing = fromX >= p.x ? 1 : -1;

    if (isPerfectCounter) {
      p.invuln = Math.max(p.invuln, 0.52);
      p.vx = p.facing * 240; p.vy = 0;
      p.guardHp = Math.min(p.maxGuardHp, p.guardHp + 35);
      S.addAwake(10);
      if (p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + 8);
        KAEL.AUDIO.heal();
      }
      if (perk === 'A') {
        if (p.activeSlotIdx >= 0) p.slotCds[p.activeSlotIdx] *= 0.50;
        p.counterBuff = Math.max(p.counterBuff, 2.5);
      }
      G.hitstop = 7; G.slowMoTimer = 0.24; G.shake = 10; G.camZoom = 1.07;
      G.impactFlash = 0.06; G.impactColor = 0xffe896; G.impactAlpha = 0.22;
      KAEL.AUDIO.parry(); KAEL.AUDIO.swing(0.76, true); KAEL.AUDIO.Haptics.play('parry');
      S.spawnCombatLight(p.x + p.facing * 36, p.y, 94, 'parry');
      S.spawnVfxAnim('guard', p.x + p.facing * 34, p.y, 94, { frames: [1, 2, 3], size: 220, dur: 0.30, facing: p.facing });
      S.addTipTrail(p.x, p.y, p.facing, [110, 44], [234, 134], [162, 204], { width: 11.5, dur: 0.19, alpha: 0.48, outerCol: '#e8c468', coreCol: '#fff7de' });
      S.addCrescentSlash(p.x + p.facing * 158, p.y, 152, p.facing, 158, 1.25, -1.25, '#ffe075', 32, 0.22, { exactPos: true, rot: -0.34, squashY: 0.86, alphaScale: 0.92 });
      S.addFloat(p.x, p.y, 146, '철벽 역타 · +8 HP', '#f7dd80', true, 'callout');

      // Perfect counter grants +2 Fissure + 1.1s Stun so BnB #3 (Counter -> X -> Guillotine!) chains effortlessly!
      S.hitEnemiesInBox({
        frontMin: -42, frontMax: 238, rangeZ: 96, minZ: 0, maxZ: 220,
        dmg: 36, kbX: 88, launchZ: 0, addFissure: 2,
        hitstop: 7, shake: 10, heavy: true,
        guardBreaker: true, armorBreak: true, bossMult: 1.25, zoom: 1.05,
        onHit: function (e) {
          e.state = 'hurt'; e.stateTimer = Math.max(e.stateTimer || 0, 1.15);
          e.atkCooldown = Math.max(e.atkCooldown || 0, 1.20);
        },
        tag: 'IRON_RIPOSTE'
      });

      if (perk === 'B') {
        p.skillPending.push({
          delay: 0.16, fired: false,
          fn: function () {
            p.hitIds.clear();
            const cx = p.x + p.facing * 92;
            KAEL.AUDIO.slam(); KAEL.AUDIO.Haptics.play('heavy');
            S.spawnCombatLight(cx, p.y, 28, 'explosion');
            S.spawnStoneDebris(cx, p.y, 7);
            S.addTipTrail(p.x, p.y, p.facing, [32, 218], [218, 156], [124, 54], { width: 11.5, dur: 0.19, alpha: 0.46, outerCol: '#e8c468', coreCol: '#fff6de' });
            S.addCrescentSlash(p.x + p.facing * 132, p.y, 100, p.facing, 158, -1.58, 1.40, '#ffd978', 32, 0.21, { exactPos: true, rot: 0.30, squashY: 0.88, alphaScale: 0.90 });
            S.hitEnemiesInBox({
              frontMin: -52, frontMax: 248, rangeZ: 106, minZ: 0, maxZ: 225,
              dmg: 28, kbX: 180, launchZ: 380, detonateFissure: true,
              hitstop: 6, shake: 9, heavy: true,
              guardBreaker: true, armorBreak: true, multiHit: true, tag: 'RIPOSTE_SLAM'
            });
          }
        });
      }
    } else {
      // Unhit timeout fallback: Forward Guard-Crush Bash (also detonates if target already has stacks)
      p.vx = p.facing * 205; p.vy = 0;
      KAEL.AUDIO.swing(0.86, true);
      S.addTipTrail(p.x, p.y, p.facing, [52, 58], [164, 114], [134, 154], { width: 12.0, dur: 0.17, alpha: 0.46, outerCol: '#d8b878', coreCol: '#fff2d6' });
      S.addCrescentSlash(p.x + p.facing * 134, p.y, 128, p.facing, 148, 0.55, -0.55, '#e8c468', 28, 0.18, { exactPos: true, rot: -0.22, squashY: 0.76, alphaScale: 0.82 });
      S.hitEnemiesInBox({
        frontMin: -28, frontMax: 215, rangeZ: 88, minZ: 0, maxZ: 210,
        dmg: 22, kbX: 95, launchZ: 120, detonateFissure: true,
        hitstop: 5, shake: 7, heavy: true,
        guardBreaker: true, armorBreak: true, tag: 'IRON_BASH'
      });
    }
  }

  function startSkillSlot(slotIdx) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    const BUILD = KAEL.DATA_SKILLS.BUILD;
    const skillId = BUILD.slots[slotIdx];
    const def = KAEL.DATA_SKILLS.SKILL_DB[skillId];
    if (!def || p.slotCds[slotIdx] > 0) return false;

    const perk = BUILD.getPerk(skillId);
    if (Math.abs(KAEL.INPUT.Input.moveX) > 0.2) p.facing = Math.sign(KAEL.INPUT.Input.moveX);

    p.skillDmgMult = 1.0;
    p.slotCds[slotIdx] = def.cd;
    p.activeSkill = skillId; p.activePerk = perk; p.activeSlotIdx = slotIdx;
    p.skillStep = 0; p.skillDir = p.facing; p.skillApexPause = 0; p.skillPending = [];
    p.whirlTick = 0; p.guillotineReleased = false; p.chargeCountered = false;
    p.counterWindow = 0; p.counterTriggered = false; p.ripperFinished = false;
    p.pendingHit = null; p.hitIds.clear();
    p.slotFlash[slotIdx] = 0.30;
    KAEL.AUDIO.skillCast(def.branch === 'swift' ? 'rush' : 'breaker');
    S.triggerSkillCallout(def.name, def.en, def.color);
    G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: p.lastFrameIdx || 36, life: 0.22, color: def.color });

    // === BREAKER 1: 단두 강참 (guillotine_cleave — Super-Armor Charge -> High-Multiplier Detonator) ===
    if (skillId === 'guillotine_cleave') {
      const chargeDur = perk === 'B' ? 0.21 : 0.36;
      p.state = 'skill_guillotine';
      p.guillotineReleased = false;
      p.chargeCountered = false;
      p.guillotineReleaseDur = 0.34;
      p.stateTimer = chargeDur; p.stateTotal = chargeDur;
      p.superArmorTimer = Math.max(p.superArmorTimer, chargeDur + 0.14);
      p.vx = p.facing * 80; p.vy = 0;
      KAEL.AUDIO.sheath();
      S.spawnCombatLight(p.x + p.facing * 20, p.y, 118, 'parry');
      return true;
    }

    // === BREAKER 2: 쇄도 긁기 (ground_ripper — Super-Armor Forward Push -> Wall Explosion or Launch Chain) ===
    if (skillId === 'ground_ripper') {
      p.state = 'skill_ripper';
      p.ripperFinished = false;
      p.stateTimer = 0.44; p.stateTotal = 0.44;
      p.superArmorTimer = Math.max(p.superArmorTimer, 0.46);
      p.vx = p.facing * 640; p.vy = 0;
      KAEL.AUDIO.shoulderBash(); KAEL.AUDIO.swing(0.76, true);
      S.spawnStoneDebris(p.x + p.facing * 36, p.y, 4);
      return true;
    }

    // === BREAKER 3: 철벽 역타 (iron_counter — 0.42s Stance -> Invuln Riposte + Stun + Fissure+2 + 8 HP) ===
    if (skillId === 'iron_counter') {
      p.state = 'skill_counter';
      p.counterWindow = 0.42;
      p.counterTriggered = false;
      p.counterReleaseDur = 0.32;
      p.stateTimer = 0.42; p.stateTotal = 0.42;
      p.vx = 0; p.vy = 0;
      KAEL.AUDIO.guard();
      return true;
    }

    // === BREAKER 4: 파쇄 횡참 (whirl_cleave — 2-Hit Heavy Sweep + Chain Detonation) ===
    if (skillId === 'whirl_cleave') {
      const dur = perk === 'B' ? 0.68 : 0.48;
      p.state = 'skill_whirl'; p.stateTimer = dur; p.stateTotal = dur;
      p.superArmorTimer = Math.max(p.superArmorTimer, dur);
      p.whirlTick = 0; p.vx = p.facing * 170; p.vy = 0;
      KAEL.AUDIO.swing(0.76, true);
      return true;
    }

    // === BREAKER 5: 지축 파쇄 (earth_shatter — High Leap z=155 -> Vertical Ground Impale + AoE Detonate) ===
    if (skillId === 'earth_shatter') {
      p.state = 'skill_shatter'; p.stateTimer = perk === 'A' ? 0.72 : 0.62; p.stateTotal = p.stateTimer;
      p.vx = p.facing * 260; p.vz = 600; p.z = 8; p.invuln = 0.28;
      p.skillPending.push({
        delay: 0.24, fired: false,
        fn: function () {
          p.z = 0; p.vz = 0; p.vx = 0;
          const cx = p.x + p.facing * 56;
          KAEL.AUDIO.slam(); KAEL.AUDIO.explode(); KAEL.AUDIO.Haptics.play('skill2Slam');
          S.spawnCombatLight(cx, p.y, 30, 'explosion');
          S.spawnShockDistort(cx, p.y, 15, 'explosion');
          S.spawnStoneDebris(cx, p.y, 10);
          S.addTipTrail(p.x, p.y, p.facing, [-42, 236], [134, 212], [92, 20], { width: 15.5, dur: 0.20, alpha: 0.54, outerCol: '#e8c468', coreCol: '#fff6da' });
          S.spawnVfxAnim('explode', cx, p.y, 0, { frames: [0, 1, 2, 3], size: 280, dur: 0.44, anchorY: 0.80, facing: p.facing });
          S.hitEnemiesInBox({
            frontMin: -175, frontMax: 255, rangeZ: 126, minZ: 0, maxZ: 230,
            dmg: 40, kbX: 85, launchZ: 440, detonateFissure: true,
            hitstop: 7, shake: 11, heavy: true, guardBreaker: true, armorBreak: true, zoom: 1.07, tag: 'EARTH_SHATTER'
          });
          if (perk === 'B') {
            for (let k = 1; k <= 2; k++) {
              const wx = cx + p.facing * (k * 135);
              S.spawnStoneDebris(wx, p.y, 6);
              S.spawnVfxAnim('explode', wx, p.y, 0, { frames: [1, 2, 3], size: 205, dur: 0.34, delay: k * 0.08, anchorY: 0.80, facing: p.facing });
            }
            S.hitEnemiesInBox({
              frontMin: 120, frontMax: 395, rangeZ: 105, minZ: 0, maxZ: 210,
              dmg: 26, kbX: 130, launchZ: 360, detonateFissure: true,
              hitstop: 5, shake: 9, heavy: true, guardBreaker: true, multiHit: true, tag: 'EARTH_WAVE'
            });
          }
        }
      });
      if (perk === 'A') {
        p.skillPending.push({
          delay: 0.48, fired: false,
          fn: function () {
            p.hitIds.clear();
            const cx = p.x + p.facing * 56;
            KAEL.AUDIO.explode();
            S.spawnStoneDebris(cx, p.y, 8);
            S.hitEnemiesInBox({
              frontMin: -195, frontMax: 270, rangeZ: 136, minZ: 0, maxZ: 230,
              dmg: 26, kbX: 0, launchZ: 320, pullToX: cx, pullToY: p.y, pullStrength: 0.72,
              detonateFissure: true, hitstop: 6, shake: 9, heavy: true, guardBreaker: true, zoom: 1.05, tag: 'EARTH_AFTERSHOCK'
            });
          }
        });
      }
      return true;
    }

    // === SWIFT 1: 질풍 발도 (wolf_rush — 380px Lunge Pierce + Fissure+2) ===
    if (skillId === 'wolf_rush') {
      p.state = 'skill_wolf_prep'; p.stateTimer = 0.070; p.stateTotal = 0.070; p.vx = 0; p.vy = 0;
      G.speedlinesTimer = 0.14; G.speedlinesCol = 0x4ef2ce;
      KAEL.AUDIO.Haptics.play('skill1Prep'); KAEL.AUDIO.sheath();
      S.spawnImpactBurst(p.x - p.facing * 18, p.y, 48, '#aaffef', 42);
      return true;
    }

    // === SWIFT 2: 사각 침투 (shadow_step — Behind-Guard Slash + Fissure+2 + Crit/CD Variant) ===
    if (skillId === 'shadow_step') {
      p.state = 'skill_shadow'; p.stateTimer = 0.28; p.stateTotal = 0.28; p.invuln = 0.32; p.vx = 0; p.vy = 0;
      const tgt = findBestTarget(420, 145, p.facing);
      if (tgt) { p.x = Math.max(G.lockMinX + 52, Math.min(G.lockMaxX - 52, tgt.x + p.facing * 76)); p.y = tgt.y; p.facing = -p.facing; }
      else p.x = Math.max(G.lockMinX + 52, Math.min(G.lockMaxX - 52, p.x + p.facing * 240));
      KAEL.AUDIO.dodge();
      p.skillPending.push({
        delay: 0.045, fired: false,
        fn: function () {
          S.addTipTrail(p.x, p.y, p.facing, [72, 48], [188, 78], [188, 152], { width: 9.5, dur: 0.15, alpha: 0.46, outerCol: '#78d8e8', coreCol: '#efffff' });
          S.addCrescentSlash(p.x + p.facing * 176, p.y, 134, p.facing, 170, -0.55, 0.55, '#78e8ff', 26, 0.18, { exactPos: true, rot: -0.20, squashY: 0.62, alphaScale: 0.85 });
          let refunded = false;
          S.hitEnemiesInBox({
            frontMin: -36, frontMax: 210, rangeZ: 88, minZ: 0, maxZ: 210,
            dmg: perk === 'A' ? 34 : 24, kbX: 28, launchZ: 120, addFissure: 2,
            hitstop: 5, shake: 7, heavy: true, ignoreShield: true, guardBreaker: true,
            onHit: function (e) {
              if (perk === 'A') p.counterBuff = Math.max(p.counterBuff, 2.2);
              if (perk === 'B' && !refunded && (e.fissure || 0) >= 2) {
                refunded = true;
                p.slotCds[slotIdx] *= 0.55;
              }
            },
            tag: 'SHADOW_CUT'
          });
        }
      });
      return true;
    }

    // === SWIFT 3: 철혈 연무 (scar_flurry — 7~9 Rapid 1H Strikes -> Full 3-Stack + A Auto-Detonate / B D-Cancel) ===
    if (skillId === 'scar_flurry') {
      const dur = perk === 'B' ? 1.38 : 1.30;
      p.state = 'skill_flurry'; p.stateTimer = dur; p.stateTotal = dur;
      p.invuln = 0.48; p.vx = 0; p.vy = 0;
      const tgt = findBestTarget(390, 132, p.facing);
      if (tgt) {
        p.skillCenterX = Math.max(G.lockMinX + 95, Math.min(G.lockMaxX - 95, tgt.x));
        p.skillCenterY = Math.max(S.Z_MIN + 14, Math.min(S.Z_MAX - 14, tgt.y));
        p.y = p.skillCenterY;
      } else {
        p.skillCenterX = Math.max(G.lockMinX + 95, Math.min(G.lockMaxX - 95, p.x + p.facing * 155));
        p.skillCenterY = p.y;
      }
      return true;
    }

    // === SWIFT 4: 초승 검파 (crescent_wave — Ranged Fissure Seeding / Giant Wheel 3-Hit Bind) ===
    if (skillId === 'crescent_wave') {
      p.state = 'skill_wave'; p.stateTimer = 0.28; p.stateTotal = 0.28; p.vx = p.facing * 170;
      p.skillPending.push({
        delay: 0.055, fired: false,
        fn: function () {
          KAEL.AUDIO.swing(0.88, true);
          S.addTipTrail(p.x, p.y, p.facing, [68, 52], [186, 84], [186, 156], { width: 9.5, dur: 0.15, alpha: 0.46, outerCol: '#7ecfe0', coreCol: '#efffff' });
          S.addCrescentSlash(p.x + p.facing * 176, p.y, 136, p.facing, 166, -1.05, 1.05, '#7ecfe0', 24, 0.18, { exactPos: true, rot: -0.24, squashY: 0.72, alphaScale: 0.85 });
          const vys = perk === 'A' ? [-140, 0, 140] : [0];
          vys.forEach(function (vy) {
            G.projectiles.push({
              owner: 'player', kind: perk === 'B' ? 'giantWheel' : 'crescentWave',
              x: p.x + p.facing * 58, y: p.y, z: 96,
              vx: p.facing * (perk === 'B' ? 390 : 790), vy, dmg: Math.round((perk === 'B' ? 16 : 24) * G.atkBonus),
              addFissure: perk === 'B' ? 1 : 2,
              life: perk === 'B' ? 1.45 : 0.85, rX: perk === 'B' ? 76 : 48, rY: perk === 'B' ? 92 : 66,
              pierce: true, hitIds: new Set(), multiTick: perk === 'B' ? 0.18 : 0, hitTimers: perk === 'B' ? {} : null,
              guardBreaker: perk === 'B', col: '#7ecfe0'
            });
          });
        }
      });
      return true;
    }

    // === SWIFT 5: 교차 일섬 (cross_draw — Universal Recovery Cancel + Fissure+2 + CD Refund / Launch) ===
    if (skillId === 'cross_draw') {
      p.state = 'skill_cross'; p.stateTimer = 0.24; p.stateTotal = 0.24; p.vx = p.facing * 420;
      let reduced = false;
      p.skillPending.push({
        delay: 0.030, fired: false,
        fn: function () {
          S.addTipTrail(p.x, p.y, p.facing, [22, 210], [142, 132], [96, 20], { width: 9.5, dur: 0.14, alpha: 0.46, outerCol: '#82dfc8', coreCol: '#f2fffb' });
          S.addCrescentSlash(p.x + p.facing * 108, p.y, 88, p.facing, 146, -1.10, 1.00, '#86e8c8', 24, 0.17, { exactPos: true, rot: 0.30, squashY: 0.92, alphaScale: 0.82 });
          S.hitEnemiesInBox({
            frontMin: -28, frontMax: 214, rangeZ: 88, minZ: 0, maxZ: 210, dmg: 18, kbX: 24, addFissure: 1,
            hitstop: 3, shake: 5,
            onHit: function (e) {
              if (perk === 'A' && !reduced && (e.fissure || 0) >= 3) {
                reduced = true; reduceOtherSkillCds(slotIdx, 1.5);
                S.addFloat(p.x, p.y, 142, '신속 순환 · 쿨 -1.5s', '#86e8c8', false, 'status');
              }
            },
            tag: 'CROSS_1'
          });
        }
      });
      p.skillPending.push({
        delay: 0.115, fired: false,
        fn: function () {
          p.hitIds.clear();
          S.addTipTrail(p.x, p.y, p.facing, [66, 46], [176, 124], [132, 214], { width: 10.5, dur: 0.16, alpha: 0.50, outerCol: '#8ce6cc', coreCol: '#f6fffb' });
          S.addCrescentSlash(p.x + p.facing * 138, p.y, 152, p.facing, 162, 1.10, -1.00, '#ffe075', 26, 0.18, { exactPos: true, rot: -0.34, squashY: 0.90, alphaScale: 0.85 });
          S.hitEnemiesInBox({
            frontMin: -28, frontMax: 220, rangeZ: 90, minZ: 0, maxZ: 210,
            dmg: 20, kbX: 30, launchZ: perk === 'B' ? 290 : 120, addFissure: 1,
            hitstop: 4, shake: 6, guardBreaker: true,
            onHit: function (e) {
              if (perk === 'A' && !reduced && (e.fissure || 0) >= 3) {
                reduced = true; reduceOtherSkillCds(slotIdx, 1.5);
                S.addFloat(p.x, p.y, 142, '신속 순환 · 쿨 -1.5s', '#86e8c8', false, 'status');
              }
            },
            delayedOpts: perk === 'B' ? { timer: 0.28, dmg: 22, mode: 'rupture', color: '#86e8c8', label: '파열 각인' } : null,
            tag: 'CROSS_2'
          });
        }
      });
      return true;
    }
    return false;
  }

  // Verified & Visually Balanced Dual Awakenings (Crimson Eclipse & Skyward Cleaver)
  function updateAwakening(dt) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    if (G.cutinTimer > 0) {
      G.eclipseAlpha = Math.min(1, G.eclipseAlpha + dt * 2.4);
      return;
    }
    p.stateTimer -= dt;
    const elapsed = p.stateTotal - p.stateTimer;
    G.eclipseAlpha = Math.min(1, G.eclipseAlpha + dt * 3.0);
    G.arenaDim = 0.68;

    // 1) Breaker Awakening: 천강 양단 (Skyward Cleaver)
    if (p.awakeType === 'awake_guillotine') {
      const cx = Math.max(G.lockMinX + 70, Math.min(G.lockMaxX - 70, p.x + p.facing * 120));
      if (!p.skySwordSpawned) {
        p.skySwordSpawned = true;
        p.vz = 420; p.z = 8;
        KAEL.AUDIO.upper();
        S.spawnVfxAnim('sky', cx, p.y, 130, { frames: [0], size: 420, dur: 0.36, anchorY: 0.62, facing: p.facing, alpha: 1.0 });
        S.spawnCombatLight(cx, p.y, 180, 'awakening');
      }
      if (!p.skySwordDropped && p.z > 0) {
        p.z = Math.max(0, p.z + p.vz * dt);
        p.vz -= S.GRAVITY * 0.68 * dt;
      }
      if (elapsed >= 0.38 && !p.skySwordDropped) {
        p.skySwordDropped = true;
        p.z = 0; p.vz = 0;
        KAEL.AUDIO.slam(); KAEL.AUDIO.explode(); KAEL.AUDIO.Haptics.play('awakeDetonate');
        G.impactInvert = 0.08; G.impactFlash = 0.12; G.impactColor = 0xb8f2ff; G.impactAlpha = 0.32;
        G.shake = 18; G.camZoom = 1.11; G.hitstop = 8;
        G.speedlinesTimer = 0.34; G.speedlinesCol = 0x6fd8ea;
        S.spawnCombatLight(cx, p.y, 44, 'awakening');
        S.spawnShockDistort(cx, p.y, 30, 'awakening');
        S.spawnStoneDebris(cx, p.y, 12);
        S.spawnVfxAnim('sky', cx, p.y, 0, { frames: [1, 1, 2, 2, 3], size: 440, dur: 0.68, anchorY: 0.85, facing: p.facing, alpha: 1.0 });
        for (const e of G.enemies) {
          if (e.state === 'dead') continue;
          const fBonus = 1 + (e.fissure || 0) * 0.18;
          e.fissure = 0; e.fissureTimer = 0;
          const bMult = (e.isBoss || e.hasShield) ? 1.45 : 1.0;
          const pctBonus = Math.round((e.maxHp || 300) * (e.isBoss ? 0.16 : 0.35));
          const d = Math.round((280 * bMult * fBonus + pctBonus) * G.atkBonus);
          e.hp -= d; e.flash = 0.30; e.hitShake = 0.24; e.vz = e.isBoss ? 340 : 620; e.vx = (e.x >= p.x ? 1 : -1) * 220; e.state = 'air';
          e.invuln = 0; e.wakeupArmor = 0;
          if (e.hasShield || e.superArmor || e.isBoss) e.shieldBroken = 7.5;
          S.addCombo(5);
          S.spawnDirectionalSparks(e.x, e.y, 68, e.x >= p.x ? 1 : -1, '#9cf0ff', 14, 420);
          S.addFloat(e.x, e.y, 108, '천강 양단 · ' + d, '#88ecff', true, 'callout');
          S.checkEnemyDeath(e, p.facing);
        }
      }
      if (p.stateTimer <= 0) {
        p.state = 'idle'; p.z = 0; p.vz = 0; p.invuln = 0.65; G.rifts.length = 0; G.eclipseAlpha = 0; G.arenaDim = 0; G.cutinTimer = 0;
      }
      return;
    }

    // 2) Swift Awakening: 적월 일섬 (Crimson Eclipse)
    if (!p.awakeMoonSpawned) {
      p.awakeMoonSpawned = true;
      const moonX = G.camX + G.vw * 0.5;
      S.spawnVfxAnim('moon', moonX, 460, 175, { frames: [0], size: 370, dur: 1.85, anchorY: 0.5, alpha: 0.96 });
    }

    const step = Math.floor(elapsed / 0.125);
    if (step > p.awakePhase && step <= 8) {
      p.awakePhase = step;
      const fromLeft = step % 2 === 1;
      const alive = G.enemies.filter((e) => e.state !== 'dead');
      const focusE = alive.length > 0 ? alive[(step - 1) % alive.length] : null;
      const fx = focusE ? focusE.x : (G.camX + G.vw * (0.28 + ((step * 23) % 48) / 100));
      const fy = focusE ? focusE.y : (500 + ((step * 37) % 120));
      const slashCol = step >= 7 ? '#ffe875' : '#ff4d36';

      S.addCrescentSlash(fx, fy, 88, fromLeft ? 1 : -1, 148 + (step % 3) * 20, -1.35, 1.25, slashCol, 30, 0.30);
      S.spawnCombatLight(fx, fy, 80, 'awakening');
      S.spawnDimRift(fx + (Math.random() - 0.5) * 44, fy - 76 + (Math.random() - 0.5) * 34, (fromLeft ? -0.35 : 0.35) + (Math.random() - 0.5) * 0.5, 175 + Math.random() * 75, slashCol);

      G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 37 + ((step - 1) % 4), life: 0.36, color: '#ff4838' });
      p.x = Math.max(G.lockMinX + 64, Math.min(G.lockMaxX - 64, fx + (fromLeft ? 115 : -115)));
      p.y = Math.max(S.Z_MIN + 18, Math.min(S.Z_MAX - 18, fy));
      p.facing = fromLeft ? -1 : 1;
      KAEL.AUDIO.swing(0.86 + step * 0.08, true);
      KAEL.AUDIO.Haptics.play('awakeSlash');
      G.shake = 8; G.speedlinesTimer = 0.14; G.speedlinesCol = step >= 7 ? 0xffe875 : 0xff4d36;
      for (const e of G.enemies) {
        if (e.state === 'dead') continue;
        const d = Math.round(22 * G.atkBonus);
        e.hp -= d; e.flash = 0.14; e.hitShake = 0.14; e.vz = e.isBoss ? 85 : 140; e.state = 'air';
        e.invuln = 0; e.wakeupArmor = 0;
        e.fissure = 3; e.fissureTimer = 6.5;
        S.addCombo(1);
        S.spawnDirectionalSparks(e.x, e.y, e.z + 65, fromLeft ? 1 : -1, '#ffe89c', 5, 340);
        S.addFloat(e.x + (Math.random() * 34 - 17), e.y, e.z + 52, d, '#ffe89c', false);
      }
    }

    if (elapsed >= 1.16 && !p.awakeSheathed) {
      p.awakeSheathed = true;
      p.x = Math.max(G.lockMinX + 80, Math.min(G.lockMaxX - 80, G.camX + G.vw * 0.28));
      p.y = 560; p.z = 0; p.facing = 1;
      KAEL.AUDIO.sheath(); KAEL.AUDIO.Haptics.play('awakeSheath');
      S.spawnCombatLight(p.x + 22, p.y, 84, 'parry');
      G.camZoom = 1.07;
      S.addFloat(p.x, p.y, 148, '「…끝이다.」', '#fff3c4', true, 'callout');
    }

    if (elapsed >= 1.50 && !p.awakeDetonated) {
      p.awakeDetonated = true;
      KAEL.AUDIO.explode(); KAEL.AUDIO.Haptics.play('awakeDetonate');
      G.impactInvert = 0.08; G.impactFlash = 0.12; G.impactColor = 0xffdcaf; G.impactAlpha = 0.30;
      G.shake = 18; G.camZoom = 1.11; G.hitstop = 8;
      G.speedlinesTimer = 0.34; G.speedlinesCol = 0xff6b4a;
      S.spawnShockDistort(G.camX + G.vw * 0.5, 520, 40, 'awakening');
      S.spawnCombatLight(G.camX + G.vw * 0.5, 520, 40, 'awakening');
      for (const rf of G.rifts) rf.detonated = true;
      for (const e of G.enemies) {
        if (e.state === 'dead') continue;
        e.fissure = 0; e.fissureTimer = 0;
        const pctBonus = Math.round((e.maxHp || 300) * (e.isBoss ? 0.12 : 0.28));
        const d = Math.round((155 + pctBonus) * G.atkBonus);
        e.hp -= d; e.flash = 0.30; e.hitShake = 0.24; e.vz = e.isBoss ? 320 : 620; e.vx = (e.x >= p.x ? 1 : -1) * 240; e.state = 'air';
        e.invuln = 0; e.wakeupArmor = 0;
        if (e.hasShield || e.superArmor || e.isBoss) e.shieldBroken = 7.0;
        S.addCombo(4);
        S.spawnStoneDebris(e.x, e.y, 6);
        S.spawnVfxAnim('moon', e.x, e.y, 86, { frames: [2, 2, 3], size: 280, dur: 0.48, rot: (Math.random() - 0.5) * 0.4 });
        S.spawnDirectionalSparks(e.x, e.y, 64, e.x >= p.x ? 1 : -1, '#ffe57a', 14, 420);
        S.addFloat(e.x, e.y, 100, '적월 일섬 · ' + d, '#f2ca74', true, 'callout');
        S.checkEnemyDeath(e, p.facing);
      }
    }

    if (p.stateTimer <= 0) {
      p.state = 'idle'; p.invuln = 0.65; G.rifts.length = 0; G.eclipseAlpha = 0; G.arenaDim = 0; G.cutinTimer = 0;
    }
  }

  function updatePlayer(dt) {
    const S = KAEL.SIM;
    const G = S.state;
    const p = G.player;
    const Input = KAEL.INPUT.Input;
    const SLOT_ACTIONS = KAEL.INPUT.SLOT_ACTIONS;
    const BUILD = KAEL.DATA_SKILLS.BUILD;

    p.animT += dt;
    p.hitShake = Math.max(0, p.hitShake - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.superArmorTimer = Math.max(0, p.superArmorTimer - dt);
    if (p.shoulderPoseTimer > 0) p.shoulderPoseTimer = Math.max(0, p.shoulderPoseTimer - dt);
    if (p.dashBrakeTimer > 0) p.dashBrakeTimer = Math.max(0, p.dashBrakeTimer - dt);
    if (p.dashCancelCd > 0) p.dashCancelCd = Math.max(0, p.dashCancelCd - dt);
    for (let i = 0; i < p.slotFlash.length; i++) p.slotFlash[i] = Math.max(0, p.slotFlash[i] - dt);

    if (G.training && G.trainNoCd) { p.cdDodge = 0; p.slotCds = [0, 0, 0, 0]; }
    else {
      p.cdDodge = Math.max(0, p.cdDodge - dt);
      for (let i = 0; i < 4; i++) p.slotCds[i] = Math.max(0, p.slotCds[i] - dt);
    }
    p.invuln = Math.max(0, p.invuln - dt);
    p.counterBuff = Math.max(0, p.counterBuff - dt);
    if (p.state !== 'guard') p.guardHp = Math.min(p.maxGuardHp, p.guardHp + dt * 24);
    if (Input.justPressed.guard) p.guardPressTime = G.time;

    if (p.state === 'down') {
      if (p.hp > 0 && p.z <= 8) {
        const wantDodge = Input.consume('dodge');
        const wantAtk = !wantDodge && Input.consume('attack');
        const wantGuard = !wantDodge && !wantAtk && Input.consume('guard');
        if (wantDodge || wantAtk || wantGuard) {
          p.state = 'quickstand';
          p.stateTimer = wantDodge ? 0.24 : 0.18;
          p.stateTotal = p.stateTimer;
          p.invuln = Math.max(p.invuln, wantDodge ? 0.92 : 0.85);
          p.z = 0; p.vz = 0;
          const moveDir = Math.abs(Input.moveX) > 0.15 ? Math.sign(Input.moveX) : (wantDodge ? -p.facing : 0);
          p.vx = wantDodge ? moveDir * 360 : moveDir * 140;
          p.vy = Math.abs(Input.moveY) > 0.15 ? Input.moveY * 140 : 0;
          if (wantGuard) p.guardPressTime = G.time;
          KAEL.AUDIO.dodge();
          S.addFloat(p.x, p.y, 68, wantDodge ? '기상 회피' : '즉시 기상', '#f0d68a', true, 'callout');
          applyPlayerPhysics(dt);
          return;
        }
      }
      p.stateTimer -= dt;
      if (p.z <= 0 && p.stateTimer <= 0 && p.hp > 0) {
        p.state = 'idle';
        p.invuln = Math.max(p.invuln, 0.75);
      }
      applyPlayerPhysics(dt);
      return;
    }

    if (p.state === 'hurt' || p.state === 'parryWin' || p.state === 'quickstand') {
      p.stateTimer -= dt;
      if (p.stateTimer <= 0) p.state = 'idle';
      if (p.state !== 'parryWin') { applyPlayerPhysics(dt); return; }
    }

    if (p.state === 'awakening') { updateAwakening(dt); return; }

    // === BREAKER 1 UPDATE: 단두 강참 (skill_guillotine) ===
    if (p.state === 'skill_guillotine') {
      p.stateTimer -= dt;
      if (!p.guillotineReleased) {
        p.vx *= Math.pow(0.06, dt);
        if (Math.abs(Input.moveX) > 0.2) p.facing = Math.sign(Input.moveX);
        if (p.stateTimer <= 0) {
          p.guillotineReleased = true;
          p.stateTimer = p.guillotineReleaseDur;
          p.stateTotal = p.guillotineReleaseDur;
          p.vx = p.facing * 310;
          const isEmp = p.chargeCountered;
          const perk = p.activePerk;
          const mult = isEmp ? (perk === 'A' ? 1.50 : 1.35) : 1.0;
          const cx = p.x + p.facing * 98;
          KAEL.AUDIO.swing(0.68, true); KAEL.AUDIO.slam(); KAEL.AUDIO.Haptics.play('heavy');
          let extraHeal = isEmp;
          S.spawnCombatLight(cx, p.y, 40, 'explosion');
          S.spawnShockDistort(cx, p.y, 34, 'heavy');
          S.spawnStoneDebris(cx, p.y, isEmp ? 10 : 7);
          S.addTipTrail(p.x, p.y, p.facing, [28, 226], [230, 160], [128, 50], { width: 13.0, dur: 0.22, alpha: 0.50, outerCol: isEmp ? '#f5cf6e' : '#e0a85c', coreCol: '#fff7e0' });
          S.addCrescentSlash(p.x + p.facing * 138, p.y, 100, p.facing, 170, -1.60, 1.42, isEmp ? '#ffe075' : '#f0a652', 36, 0.24, { exactPos: true, rot: 0.30, squashY: 0.90, alphaScale: 1.0 });
          if (isEmp) S.addFloat(p.x, p.y, 148, '격앙 단두!', '#ffe075', true, 'callout');
          S.hitEnemiesInBox({
            frontMin: -36, frontMax: 258, rangeZ: 102, minZ: 0, maxZ: 230,
            dmg: Math.round(44 * mult), kbX: 230, launchZ: 420,
            detonateFissure: true, detonateMult: 1.25,
            onDetonate: function (_e, stacks) {
              if (perk === 'A' && stacks >= 3) extraHeal = true;
            },
            hitstop: isEmp ? 8 : 6, shake: isEmp ? 12 : 9, heavy: true,
            guardBreaker: true, armorBreak: true, bossMult: perk === 'A' ? 1.40 : 1.15,
            wallBounce: true, zoom: isEmp ? 1.07 : 1.045, tag: 'GUILLOTINE_CLEAVE'
          });
          if (extraHeal && p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + 6);
            KAEL.AUDIO.heal();
          }
          if (perk === 'B') {
            for (let k = 1; k <= 2; k++) S.spawnStoneDebris(cx + p.facing * (k * 125), p.y, 5);
            S.hitEnemiesInBox({
              frontMin: 120, frontMax: 375, rangeZ: 96, minZ: 0, maxZ: 210,
              dmg: Math.round(24 * mult), kbX: 130, launchZ: 310, detonateFissure: true,
              hitstop: 5, shake: 8, heavy: true, guardBreaker: true, multiHit: true, tag: 'GUILLOTINE_WAVE'
            });
          }
        }
      } else {
        if (p.stateTimer < 0.22 && tryCrossDrawCancel()) return;
        if (p.stateTimer <= 0) { p.state = 'idle'; p.vx = 0; p.vy = 0; }
      }
      applyPlayerPhysics(dt);
      return;
    }

    // === BREAKER 2 UPDATE: 쇄도 긁기 (skill_ripper — Super-Armor Push -> Wall Explosion or Launch Chain) ===
    if (p.state === 'skill_ripper') {
      p.stateTimer -= dt;
      const isWallPerk = p.activePerk === 'A';
      if (!p.ripperFinished) {
        p.vx = p.facing * 640;
        p.vy = Input.moveY * 140;
        if (Math.random() < 0.45) S.spawnStoneDebris(p.x - p.facing * 82, p.y, 2, { lifeMin: 0.16, lifeMax: 0.28 });
        if (Math.random() < 0.38) S.addTipTrail(p.x, p.y, p.facing, [-110, 8], [-80, 14], [-44, 26], { width: 4.5, dur: 0.11, alpha: 0.40, outerCol: '#e0a85c', coreCol: '#fff2cc' });
        // Push props (oil barrels!) cleanly ahead
        const pushBox = S.buildDirectionalHitbox(p.x, p.y, p.z, p.facing, -16, 118, 66, 0, 170);
        for (const pr of G.props) {
          if (pr.broken || pr.sliding || pr.friendly) continue;
          if (S.boxesOverlap3D(pushBox, S.getPropBounds(pr))) {
            if (pr.kind === 'oil') { pr.sliding = true; pr.vx = p.facing * 760; KAEL.AUDIO.shoulderBash(); }
            else { pr.broken = true; S.spawnStoneDebris(pr.x, pr.y, 6); G.pickups.push({ x: pr.x, y: pr.y, z: 24, vz: 280, kind: pr.loot, amount: 12, life: 22 }); }
          }
        }
        // Drag enemies along the blade cleanly
        S.hitEnemiesInBox({
          frontMin: -24, frontMax: 175, rangeZ: 88, minZ: 0, maxZ: 205,
          dmg: 14, kbX: 20, hitstop: 2, shake: 4, guardBreaker: true,
          pullToX: p.x + p.facing * 92, pullToY: p.y, pullStrength: 0.85, tag: 'RIPPER_DRAG'
        });
        for (const e of G.enemies) {
          if (e.state !== 'dead' && p.hitIds.has(e.id)) {
            const tx = Math.max(G.lockMinX + 46, Math.min(G.lockMaxX - 46, p.x + p.facing * 92));
            e.x += (tx - e.x) * 0.65;
            e.y += (p.y - e.y) * 0.35;
            e.state = 'hurt'; e.stateTimer = Math.max(e.stateTimer, 0.25);
          }
        }
        const nearWall = (p.facing > 0 && p.x >= G.lockMaxX - 68) || (p.facing < 0 && p.x <= G.lockMinX + 68);
        if (p.stateTimer <= 0.18 || nearWall) {
          p.ripperFinished = true;
          p.stateTimer = 0.20;
          p.vx = p.facing * 95; p.vy = 0; p.hitIds.clear();
          const cx = p.x + p.facing * 92;
          KAEL.AUDIO.upper(); KAEL.AUDIO.Haptics.play('heavy');
          S.spawnStoneDebris(cx, p.y, nearWall && isWallPerk ? 10 : 6);
          S.addTipTrail(p.x, p.y, p.facing, [110, 44], [236, 134], [162, 204], { width: 11.5, dur: 0.20, alpha: 0.48, outerCol: '#e8c468', coreCol: '#fff6de' });
          S.addCrescentSlash(p.x + p.facing * 158, p.y, 154, p.facing, 162, 1.40, -1.42, '#f0c86e', 32, 0.22, { exactPos: true, rot: -0.34, squashY: 0.88, alphaScale: 0.95 });
          if (nearWall && isWallPerk) {
            KAEL.AUDIO.explode();
            S.spawnVfxAnim('explode', cx, p.y, 0, { frames: [0, 1, 2, 3], size: 245, dur: 0.38, anchorY: 0.80, facing: p.facing });
          }
          S.hitEnemiesInBox({
            frontMin: -32, frontMax: 238, rangeZ: 98, minZ: 0, maxZ: 230,
            dmg: isWallPerk ? (nearWall ? 40 : 28) : 24,
            kbX: isWallPerk ? 260 : 48,
            launchZ: isWallPerk ? 375 : 460,
            detonateFissure: isWallPerk,
            hitstop: 6, shake: isWallPerk && nearWall ? 11 : 8, heavy: true,
            guardBreaker: true, armorBreak: isWallPerk, wallBounce: isWallPerk,
            multiHit: true, zoom: 1.045, tag: isWallPerk ? 'RIPPER_WALL' : 'RIPPER_LIFT'
          });
        }
      } else {
        p.vx *= Math.pow(0.08, dt);
        if (tryCrossDrawCancel()) return;
        // Perk B (연계 퍼올림): Immediate follow-up into X / D / any other skill!
        if (!isWallPerk && p.stateTimer < 0.16) {
          for (let s = 0; s < 4; s++) {
            if (BUILD.slots[s] !== 'ground_ripper' && p.slotCds[s] <= 0 && Input.consume(SLOT_ACTIONS[s])) {
              if (startSkillSlot(s)) return;
            }
          }
          if (Input.consume('attack')) { triggerGroundAttack(1); return; }
          if (Input.consume('heavy')) { triggerHeavyAttack('heavy1'); return; }
        }
        if (p.stateTimer <= 0) { p.state = 'idle'; p.vx = 0; p.vy = 0; }
      }
      applyPlayerPhysics(dt);
      return;
    }

    // === BREAKER 3 UPDATE: 철벽 역타 (skill_counter) ===
    if (p.state === 'skill_counter') {
      p.stateTimer -= dt;
      if (!p.counterTriggered) {
        p.counterWindow = Math.max(0, p.counterWindow - dt);
        if (p.stateTimer <= 0) triggerIronRiposte(null, false);
      } else {
        for (const ev of p.skillPending) {
          if (!ev.fired) {
            ev.delay -= dt;
            if (ev.delay <= 0 || p.stateTimer <= dt * 1.5) { ev.fired = true; ev.fn(); }
          }
        }
        if (p.stateTimer < 0.18) {
          if (tryCrossDrawCancel()) return;
          if (Input.consume('attack')) { triggerGroundAttack(1); return; }
          if (Input.consume('heavy')) { triggerHeavyAttack('heavy1'); return; }
        }
        if (p.stateTimer <= 0) { p.state = 'idle'; p.skillPending = []; p.vx = 0; p.vy = 0; }
      }
      applyPlayerPhysics(dt);
      return;
    }

    // === BREAKER 4 UPDATE: 파쇄 횡참 (skill_whirl — 2-Hit Heavy Sweep + Chain Detonation) ===
    if (p.state === 'skill_whirl') {
      p.stateTimer -= dt;
      const isChain = p.activePerk === 'A';
      const isSlam = p.activePerk === 'B';
      const elapsed = p.stateTotal - p.stateTimer;
      p.vx = Math.abs(Input.moveX) > 0.15 ? Input.moveX * 210 : p.facing * 120;
      p.vy = Input.moveY * 135;

      if (p.whirlTick === 0 && elapsed >= 0.06) {
        p.whirlTick = 1;
        p.facing = p.skillDir;
        S.addTipTrail(p.x, p.y, p.facing, [68, 160], [220, 118], [112, 72], { width: 11.5, dur: 0.19, alpha: 0.46, outerCol: '#e8b662', coreCol: '#fff5da' });
        S.addCrescentSlash(p.x + p.facing * 128, p.y, 108, p.facing, isChain ? 174 : 156, -1.40, 1.32, '#f0b25c', 32, 0.21, { exactPos: true, rot: 0.12, squashY: 0.74, alphaScale: 0.92 });
        KAEL.AUDIO.swing(0.80, true); KAEL.AUDIO.Haptics.play('heavy');
        G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 41, life: 0.22, color: '#f0b25c' });
        S.hitEnemiesInBox({
          frontMin: isChain ? -145 : -110, frontMax: isChain ? 245 : 210, rangeZ: isChain ? 124 : 104, minZ: 0, maxZ: 215,
          dmg: 20, kbX: 18, launchZ: 100,
          pullToX: p.x + p.skillDir * 102, pullToY: p.y, pullStrength: 0.56,
          hitstop: 5, shake: 7, heavy: true, guardBreaker: true, multiHit: true, tag: 'GREAT_SWEEP_1'
        });
      } else if (p.whirlTick === 1 && elapsed >= 0.26) {
        p.whirlTick = 2;
        p.facing = p.skillDir;
        S.addTipTrail(p.x, p.y, p.facing, [110, 46], [238, 136], [164, 204], { width: 12.0, dur: 0.20, alpha: 0.48, outerCol: '#f0cc72', coreCol: '#fff7de' });
        S.addCrescentSlash(p.x + p.facing * 158, p.y, 152, p.facing, isChain ? 182 : 164, 1.42, -1.36, '#ffe082', 34, 0.22, { exactPos: true, rot: -0.32, squashY: 0.86, alphaScale: 0.95 });
        KAEL.AUDIO.swing(0.72, true); KAEL.AUDIO.Haptics.play('heavy');
        G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 48, life: 0.22, color: '#ffe082' });
        S.hitEnemiesInBox({
          frontMin: isChain ? -175 : -140, frontMax: isChain ? 255 : 222, rangeZ: isChain ? 128 : 108, minZ: 0, maxZ: 220,
          dmg: 28, kbX: isSlam ? 35 : 195, launchZ: isSlam ? 175 : 350,
          pullToX: isSlam ? p.x + p.skillDir * 98 : null, pullStrength: 0.42,
          detonateFissure: true,
          onDetonate: isChain ? function (srcE, stacks) {
            if (p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 4); KAEL.AUDIO.heal(); }
            const splash = Math.round(14 + stacks * 6);
            for (const other of G.enemies) {
              if (other.id !== srcE.id && other.state !== 'dead' && Math.hypot(other.x - srcE.x, other.y - srcE.y) <= 185) {
                other.hp -= splash; other.flash = 0.14;
                S.addFloat(other.x, other.y, other.z + 112, '연쇄 ' + splash, '#ffe075', false, 'status');
                S.checkEnemyDeath(other, p.facing);
              }
            }
          } : null,
          hitstop: 6, shake: 8, heavy: true, guardBreaker: true, armorBreak: !isSlam,
          wallBounce: !isSlam, multiHit: true, zoom: 1.04, tag: 'GREAT_SWEEP_2'
        });
      } else if (isSlam && p.whirlTick === 2 && elapsed >= 0.48) {
        p.whirlTick = 3;
        p.facing = p.skillDir;
        const cx = p.x + p.facing * 86;
        KAEL.AUDIO.slam(); KAEL.AUDIO.Haptics.play('heavy');
        S.spawnCombatLight(cx, p.y, 26, 'explosion');
        S.spawnStoneDebris(cx, p.y, 7);
        S.addTipTrail(p.x, p.y, p.facing, [32, 218], [218, 156], [124, 54], { width: 12.0, dur: 0.20, alpha: 0.48, outerCol: '#f0cc72', coreCol: '#fff7de' });
        S.addCrescentSlash(p.x + p.facing * 132, p.y, 100, p.facing, 160, -1.58, 1.40, '#ffe075', 34, 0.22, { exactPos: true, rot: 0.30, squashY: 0.88, alphaScale: 0.95 });
        S.hitEnemiesInBox({
          frontMin: -120, frontMax: 242, rangeZ: 112, minZ: 0, maxZ: 225,
          dmg: 32, kbX: 200, launchZ: 405, detonateFissure: true,
          hitstop: 7, shake: 10, heavy: true,
          guardBreaker: true, armorBreak: true, wallBounce: true, multiHit: true, zoom: 1.05, tag: 'GREAT_SWEEP_SLAM'
        });
      }
      if (p.whirlTick >= 2 && p.stateTimer < 0.18 && tryCrossDrawCancel()) return;
      if (p.stateTimer <= 0) { p.state = 'idle'; p.facing = p.skillDir; p.vx *= 0.2; p.vy = 0; }
      applyPlayerPhysics(dt);
      return;
    }

    if (p.state === 'skill_wolf_prep') {
      p.stateTimer -= dt; G.arenaDim = 0.22;
      if (p.stateTimer <= 0) {
        p.state = 'skill_wolf_dash'; p.stateTimer = 0.28; p.stateTotal = 0.28; p.invuln = 0.34; p.hitIds.clear();
        const tgt = findBestTarget(430, 108, p.facing);
        p.vy = tgt ? Math.max(-240, Math.min(240, (tgt.y - p.y) * 3.5)) : 0;
        KAEL.AUDIO.swing(0.78, true); KAEL.AUDIO.Haptics.play('skill1Dash');
        G.camZoom = 1.045; G.speedlinesTimer = 0.22; G.speedlinesCol = 0x5be8ca;
        S.spawnShockDistort(p.x, p.y, 60, 'shoulder');
      }
      return;
    }

    if (p.state === 'skill_wolf_dash') {
      p.stateTimer -= dt; p.vx = p.facing * 1320; G.arenaDim = 0.18;
      G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 39, life: 0.22, color: '#4ef2ce' });
      S.spawnDirectionalSparks(p.x - p.facing * 20, p.y, 46, -p.facing, '#80ffea', 3, 240);
      if (Math.random() < 0.42) S.addTipTrail(p.x, p.y, p.facing, [42, 132], [140, 132], [226, 132], { width: 6.5, dur: 0.11, alpha: 0.44, outerCol: '#72e6d0', coreCol: '#f0fffc', followPlayer: true });
      const isDrag = p.activePerk === 'A';
      S.hitEnemiesInBox({
        frontMin: -36, frontMax: 218, rangeZ: 88, minZ: 0, maxZ: 205,
        dmg: isDrag ? 22 : 28, kbX: 16, addFissure: 2,
        hitstop: 2, shake: 5, ignoreShield: !isDrag, guardBreaker: true,
        pullToX: isDrag ? p.x + p.facing * 98 : null, pullToY: isDrag ? p.y : null, pullStrength: isDrag ? 0.76 : 0,
        delayedOpts: { timer: 0.22, dmg: isDrag ? 22 : 30, mode: isDrag ? 'frontPop' : 'turnPull', color: '#4ef2ce', label: isDrag ? '발도 파열' : '배후 파열' },
        tag: 'WOLF_RUSH'
      });
      if (p.stateTimer <= 0) {
        if (p.activePerk === 'B') { p.facing = -p.facing; S.addFloat(p.x, p.y, 130, '배후 포착', '#84dcd0', false, 'status'); }
        p.state = 'idle'; p.vx *= 0.12; p.vy = 0; G.arenaDim = 0;
      }
      applyPlayerPhysics(dt);
      return;
    }

    if (p.state === 'skill_flurry') {
      p.stateTimer -= dt; G.arenaDim = 0.38;
      const isExec = p.activePerk === 'B';
      const maxH = isExec ? 9 : 7, fDur = isExec ? 0.84 : 0.76;
      const elapsed = p.stateTotal - p.stateTimer;
      // Perk B (연무 캔슬): Cancel cleanly into D Heavy or any Breaker skill before slam!
      if (isExec && p.skillStep >= 5 && p.skillStep <= maxH) {
        if (Input.consume('heavy')) { G.arenaDim = 0; p.z = 0; p.vz = 0; triggerHeavyAttack('heavy_fin_slam'); return; }
        for (let s = 0; s < 4; s++) {
          const sid = BUILD.slots[s];
          const sDef = KAEL.DATA_SKILLS.SKILL_DB[sid];
          if (sDef && sDef.branch === 'breaker' && p.slotCds[s] <= 0 && Input.consume(SLOT_ACTIONS[s])) {
            G.arenaDim = 0; p.z = 0; p.vz = 0;
            if (startSkillSlot(s)) return;
          }
        }
      }
      if (elapsed < fDur) {
        const tgtHit = Math.min(maxH, Math.floor(elapsed / (fDur / maxH)) + 1);
        if (tgtHit > p.skillStep) {
          p.skillStep = tgtHit;
          const side = tgtHit % 2 === 1 ? p.skillDir : -p.skillDir;
          G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 37 + ((tgtHit - 1) % 4), life: 0.24, color: tgtHit >= maxH - 1 ? '#ffe066' : '#6fd6c4' });
          p.facing = side; p.z = (tgtHit === 4 || tgtHit === 5) ? 38 : 0;
          p.x = Math.max(G.lockMinX + 46, Math.min(G.lockMaxX - 46, p.skillCenterX - side * 86));
          p.y = p.skillCenterY;
          const angs = tgtHit % 2 === 1 ? [-1.30, 1.10] : [1.30, -1.10];
          if (tgtHit % 2 === 1) S.addTipTrail(p.x, p.y, p.facing, [24, 206 + p.z], [144, 130 + p.z], [96, 22 + p.z], { width: 8.5, dur: 0.13, alpha: 0.44, outerCol: '#7cdcc8', coreCol: '#f0fffb' });
          else S.addTipTrail(p.x, p.y, p.facing, [64, 48 + p.z], [174, 124 + p.z], [132, 208 + p.z], { width: 9.0, dur: 0.13, alpha: 0.46, outerCol: '#7cdcc8', coreCol: '#f0fffb' });
          S.addCrescentSlash(p.x + p.facing * 126, p.y, 128 + p.z, p.facing, 152, angs[0], angs[1], tgtHit >= maxH - 1 ? '#ffe066' : '#6fd6c4', 24, 0.16, { exactPos: true, rot: tgtHit % 2 === 1 ? 0.24 : -0.28, squashY: 0.78, alphaScale: 0.72 });
          KAEL.AUDIO.swing(0.94 + tgtHit * 0.06, tgtHit >= maxH - 1); KAEL.AUDIO.Haptics.play('skill2Tick');
          const wide = p.activePerk === 'A';
          S.hitEnemiesInBox({
            frontMin: wide ? -105 : -82, frontMax: wide ? 240 : 210, rangeZ: wide ? 118 : 98, minZ: 0, maxZ: 225,
            dmg: isExec ? 14 : 13, kbX: 0, launchZ: 165, addFissure: 1,
            hitstop: 2, shake: 4, multiHit: true, guardBreaker: tgtHit === 1,
            bossMult: isExec ? 1.35 : 1.0, pullToX: p.skillCenterX, pullToY: p.skillCenterY, pullStrength: 0.62, tag: 'FLURRY_TICK'
          });
        }
      } else if (p.skillStep < maxH + 1) {
        p.skillStep = maxH + 1; p.facing = p.skillDir;
        p.x = Math.max(G.lockMinX + 46, Math.min(G.lockMaxX - 46, p.skillCenterX - p.facing * 58));
        p.z = 128; p.vz = 60; p.vx = p.facing * 70; p.skillApexPause = 0.09;
        KAEL.AUDIO.upper(); G.camZoom = 1.07;
      } else if (p.skillStep === maxH + 1) {
        if (p.skillApexPause > 0) { p.skillApexPause -= dt; p.vz = 0; p.vx = 0; return; }
        p.vz = -1140; p.vx = p.facing * 110;
        if (p.z <= 12) {
          p.skillStep = maxH + 2; p.z = 0; p.vz = 0; p.vx = 0;
          KAEL.AUDIO.slam(); KAEL.AUDIO.explode(); KAEL.AUDIO.Haptics.play('skill2Slam');
          G.impactInvert = 0.06; G.impactFlash = 0.10; G.impactColor = 0xffe082; G.impactAlpha = 0.26;
          G.speedlinesTimer = 0.24; G.speedlinesCol = 0xffe375;
          const wide = p.activePerk === 'A', cx = p.skillCenterX;
          S.spawnCombatLight(cx, p.y, 24, 'explosion');
          S.spawnShockDistort(cx, p.y, 24, 'explosion');
          S.spawnStoneDebris(cx, p.y, 8);
          S.spawnVfxAnim('explode', cx, p.y, 0, { frames: [0, 1, 2, 3], size: wide ? 290 : 255, dur: 0.42, anchorY: 0.80, facing: p.facing });
          S.addTipTrail(p.x, p.y, p.facing, [32, 218], [218, 156], [124, 54], { width: 12.0, dur: 0.20, alpha: 0.48, outerCol: '#f0cc72', coreCol: '#fff7de' });
          S.addCrescentSlash(p.x + p.facing * 134, p.y, 100, p.facing, 164, -1.60, 1.25, '#ffe066', 34, 0.22, { exactPos: true, rot: 0.30, squashY: 0.88, alphaScale: 0.95 });
          S.hitEnemiesInBox({
            frontMin: wide ? -155 : -125, frontMax: wide ? 268 : 235, rangeZ: wide ? 138 : 116, minZ: 0, maxZ: 225,
            dmg: isExec ? 56 : 48, kbX: 175, launchZ: 450,
            detonateFissure: wide,
            hitstop: 8, shake: 12, heavy: true, multiHit: true,
            guardBreaker: true, armorBreak: true, zoom: 1.08, tag: 'FLURRY_SLAM'
          });
          if (isExec && p.activeSlotIdx >= 0) p.slotCds[p.activeSlotIdx] = Math.max(0, p.slotCds[p.activeSlotIdx] - 2.0);
        }
      }
      if (p.stateTimer <= 0) { p.state = 'idle'; p.z = 0; p.vz = 0; G.arenaDim = 0; }
      applyPlayerPhysics(dt);
      return;
    }

    if (['skill_shadow', 'skill_shatter', 'skill_wave', 'skill_cross'].includes(p.state)) {
      // Mid-air directional aim while leaping in Earthbreaker (지축 파쇄)!
      if (p.state === 'skill_shatter' && p.z > 8 && Math.abs(Input.moveX) > 0.15) {
        p.vx = Input.moveX * 290;
      }
      if (p.cdDodge <= 0 && Input.consume('dodge')) {
        p.state = 'dodge'; p.stateTimer = 0.24; p.stateTotal = 0.24; p.cdDodge = 1.20; p.invuln = 0.30; p.skillPending = [];
        p.vx = (Math.abs(Input.moveX) > 0.2 ? Math.sign(Input.moveX) : -p.facing) * 630; p.vy = Input.moveY * 240;
        KAEL.AUDIO.dodge(); return;
      }
      if (p.stateTimer < p.stateTotal * 0.55 && (Input.consume('guard') || Input.holdGuard)) {
        p.guardPressTime = G.time; p.guardMinTimer = 0.30;
        p.state = 'guard'; p.vx *= 0.45; p.vy = 0; p.skillPending = []; p.pendingHit = null;
        applyPlayerPhysics(dt);
        return;
      }
      if (p.stateTimer < p.stateTotal * 0.45) {
        if (tryCrossDrawCancel()) return;
        for (let s = 0; s < 4; s++) {
          if (BUILD.slots[s] !== p.activeSkill && p.slotCds[s] <= 0 && Input.consume(SLOT_ACTIONS[s])) {
            if (startSkillSlot(s)) return;
          }
        }
        if (Input.consume('attack')) { triggerGroundAttack(1); return; }
        if (Input.consume('heavy')) { triggerHeavyAttack('heavy1'); return; }
      }
      p.stateTimer -= dt;
      for (const ev of p.skillPending) {
        if (!ev.fired) {
          ev.delay -= dt;
          if (ev.delay <= 0 || p.stateTimer <= dt * 1.5) { ev.fired = true; ev.fn(); }
        }
      }
      if (p.stateTimer <= 0) { p.state = 'idle'; p.skillPending = []; p.z = 0; p.vz = 0; }
      applyPlayerPhysics(dt);
      return;
    }

    if (p.state === 'dodge') {
      p.stateTimer -= dt;
      if (Math.random() < 0.75) G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 30, life: 0.20, color: '#e6b25c' });
      if (p.stateTimer <= 0) { p.state = 'idle'; p.vx *= 0.22; }
      applyPlayerPhysics(dt);
      return;
    }

    // Awakening Trigger (Key: R / Pad: Select)
    if (p.awake >= 100 && Input.consume('awakening')) {
      const aId = BUILD.awakeId && KAEL.DATA_SKILLS.AWAKE_DB[BUILD.awakeId] ? BUILD.awakeId : 'awake_moon';
      const isSky = aId === 'awake_guillotine';
      p.awake = 0; p.state = 'awakening'; p.awakeType = aId;
      S.recordComboEvent('awakening');
      p.stateTimer = isSky ? 1.25 : 2.15; p.stateTotal = p.stateTimer;
      p.awakePhase = 0; p.awakeSheathed = false; p.awakeDetonated = false;
      p.skySwordSpawned = false; p.skySwordDropped = false; p.awakeMoonSpawned = false;
      p.invuln = 3.2; p.vx = 0; p.vy = 0; p.slotFlash[4] = 0.45;
      G.rifts.length = 0; G.eclipseAlpha = 0.25;
      G.cutinTimer = 0.85; G.cutinPortrait = 'kael_cutin';
      G.cutinName = isSky ? '천강 양단' : '적월 일섬';
      G.cutinColor = isSky ? '#1d4d60' : '#7c2020';
      G.cutinQuote = isSky ? '「무거운 저울의 심판 — 하늘째 갈라 주마!」' : '「25년 전의 붉은 달 — 전부 베어 넘긴다!」';
      KAEL.AUDIO.awakening(); KAEL.AUDIO.Haptics.play('awakeCutin');
      return;
    }

    const inNormalAtk = p.state === 'atk' || p.state === 'heavy';
    const canAct = p.state === 'idle' || p.state === 'move' || p.state === 'dash' || p.state === 'parryWin';

    if ((canAct || inNormalAtk || p.state === 'guard') && p.cdDodge <= 0 && Input.consume('dodge')) {
      p.state = 'dodge'; p.stateTimer = 0.24; p.stateTotal = 0.24; p.cdDodge = 1.20; p.invuln = 0.30;
      const dir = Math.abs(Input.moveX) > 0.2 ? Math.sign(Input.moveX) : -p.facing;
      p.vx = dir * 630; p.vy = Input.moveY * 240;
      KAEL.AUDIO.dodge(); S.spawnDirectionalSparks(p.x, p.y, 10, -dir, '#c8b8a0', 6, 150);
      return;
    }

    if (canAct || inNormalAtk) {
      for (let s = 0; s < 4; s++) {
        if (p.slotCds[s] <= 0 && Input.consume(SLOT_ACTIONS[s])) {
          if (startSkillSlot(s)) return;
        }
      }
    }

    const wantGuardTap = Input.consume('guard');
    if (p.guardMinTimer > 0) p.guardMinTimer = Math.max(0, p.guardMinTimer - dt);
    if ((wantGuardTap || Input.holdGuard || (p.state === 'guard' && p.guardMinTimer > 0)) && (canAct || inNormalAtk || p.state === 'guard')) {
      if (p.state !== 'guard' || wantGuardTap) {
        p.guardPressTime = G.time;
        p.guardMinTimer = 0.30;
      }
      p.state = 'guard'; p.vx *= 0.55; p.vy = 0; p.pendingHit = null;
      applyPlayerPhysics(dt);
      return;
    } else if (p.state === 'guard' && !Input.holdGuard && (p.guardMinTimer || 0) <= 0) {
      p.state = 'idle';
    }

    // Update 1H Light Combo State (X) -> Derivative Heavy (D) or Next Light (X)
    if (p.state === 'atk') {
      p.stateTimer -= dt;
      if (p.pendingHit && !p.pendingHit.fired) {
        p.pendingHit.delay -= dt;
        if (p.pendingHit.delay <= 0 || p.stateTimer <= dt * 1.5) { p.pendingHit.fired = true; p.pendingHit.onActive(); }
      }
      if (p.stateTimer < 0.17 && Input.consume('heavy')) {
        if (p.comboStep >= 3 && p.comboStep !== 5) triggerHeavyAttack('heavy_fin_sweep');
        else triggerHeavyAttack('heavy_fin_slam');
        return;
      }
      if (p.stateTimer < 0.20 && p.comboStep === 5 && Input.consume('attack')) { triggerGroundAttack(2); return; }
      if (p.stateTimer < 0.17 && p.comboStep < 4 && Input.consume('attack')) { triggerGroundAttack(p.comboStep + 1); return; }
      if (p.comboStep === 4 && p.pendingHit && p.pendingHit.fired) {
        if (p.stateTimer < 0.20 && p.dashCancelCd <= 0 && Input.dashHeld && Math.abs(Input.moveX) > 0.30) {
          p.dashCancelCd = 0.50; p.facing = Math.sign(Input.moveX);
          p.state = 'dash'; p.comboStep = 0; p.pendingHit = null; p.dashTime = 0.08;
          p.vx = p.facing * 555; p.vy = Input.moveY * 230;
          KAEL.AUDIO.dodge();
          applyPlayerPhysics(dt);
          return;
        }
        if (p.stateTimer < 0.11 && Input.consume('attack')) { triggerGroundAttack(1); return; }
      }
      if (p.stateTimer <= 0) { p.state = 'idle'; p.comboStep = 0; p.pendingHit = null; }
      applyPlayerPhysics(dt);
      return;
    }

    // Update 2H Heavy Attack State (D -> D chain, Cross-Slash recovery cancel, or D -> X nimble follow-up!)
    if (p.state === 'heavy') {
      p.stateTimer -= dt;
      if (p.pendingHit && !p.pendingHit.fired) {
        p.pendingHit.delay -= dt;
        if (p.pendingHit.delay <= 0 || p.stateTimer <= dt * 1.5) { p.pendingHit.fired = true; p.pendingHit.onActive(); }
      }
      if (p.pendingHit && p.pendingHit.fired && tryCrossDrawCancel()) return;
      if (p.heavyKind === 'heavy1' && p.stateTimer < 0.18 && Input.consume('heavy')) {
        triggerHeavyAttack('heavy2'); return;
      }
      if (p.stateTimer < 0.16 && p.pendingHit && p.pendingHit.fired && Input.consume('attack')) {
        triggerGroundAttack(1); return;
      }
      if (p.stateTimer <= 0) { p.state = 'idle'; p.heavyStep = 0; p.heavyKind = ''; p.pendingHit = null; }
      applyPlayerPhysics(dt);
      return;
    }

    if (Input.consume('heavy')) {
      triggerHeavyAttack('heavy1');
      return;
    }

    if (Input.consume('attack')) {
      const inDashCtx = p.state === 'dash' || p.shoulderPoseTimer > 0 || (Input.dashHeld && Math.abs(Input.moveX) > 0.35);
      if (inDashCtx) {
        if (Math.abs(Input.moveX) > 0.2) p.facing = Math.sign(Input.moveX);
        p.state = 'atk'; p.comboStep = 5; p.stateTimer = 0.30; p.stateTotal = 0.30;
        p.shoulderPoseTimer = 0; p.dashBrakeTimer = 0;
        p.vx = p.facing * 580; p.vy = Input.moveY * 130; p.hitIds.clear();
        G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 39, life: 0.22, color: '#9ec4e6' });
        p.pendingHit = {
          delay: 0.05, fired: false,
          onActive: function () {
            S.spawnDirectionalSparks(p.x + p.facing * 104, p.y, 96, p.facing, '#8ef5e4', 10, 380);
            KAEL.AUDIO.swing(0.96, true);
            S.hitEnemiesInBox({
              frontMin: -24, frontMax: 235, rangeZ: 84, minZ: 0, maxZ: 205,
              dmg: 26, kbX: 155, launchZ: 225, addFissure: 2,
              hitstop: 5, shake: 7, heavy: true,
              guardBreaker: true, wallBounce: true, zoom: 1.03, tag: 'DASH_THRUST'
            });
          }
        };
      } else {
        triggerGroundAttack(1);
      }
      return;
    }

    // Walk / Dash Movement
    const moving = Math.abs(Input.moveX) > 0.1 || Math.abs(Input.moveY) > 0.1;
    const isDash = Input.dashHeld && Math.abs(Input.moveX) > 0.30;
    const prevSt = p.prevMoveState || 'idle';
    if (moving) {
      if (Math.abs(Input.moveX) > 0.15) p.facing = Math.sign(Input.moveX);
      p.dashBrakeTimer = 0;
      if (isDash) {
        p.vx = Math.sign(Input.moveX) * Math.max(515, Math.abs(Input.moveX) * 575);
        p.vy = Input.moveY * 270; p.state = 'dash'; p.dashTime += dt;
        if (prevSt !== 'dash') {
          p.dashTime = 0.02; p.dashTrailTimer = 0;
          S.spawnDirectionalSparks(p.x - p.facing * 14, p.y, 4, -p.facing, '#b8d4ec', 6, 160);
          G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: 30, life: 0.18, color: '#6b8aa8' });
          KAEL.AUDIO.dodge();
        }
        p.dashTrailTimer -= dt;
        if (p.dashTrailTimer <= 0) {
          p.dashTrailTimer = 0.075;
          G.afterimages.push({ x: p.x, y: p.y, z: p.z, facing: p.facing, frame: p.lastFrameIdx || 30, life: 0.14, color: '#5c7c99' });
        }
      } else {
        p.vx = Input.moveX * 295; p.vy = Input.moveY * 195; p.state = 'move'; p.dashTime = 0;
        p.walkDist += Math.hypot(p.vx, p.vy) * dt;
        const wStep = Math.floor(p.walkDist / 32) % 6;
        if (p.z <= 2 && (wStep === 1 || wStep === 3) && p.runDustStep !== wStep) {
          p.runDustStep = wStep;
          S.spawnDirectionalSparks(p.x - p.facing * 6, p.y, 2, -p.facing, '#9ab6cf', 2, 68);
        }
      }
    } else {
      if (prevSt === 'dash' && p.dashTime > 0.15) {
        p.dashBrakeTimer = 0.15; p.vx = p.facing * 165; p.vy = 0;
        S.spawnDirectionalSparks(p.x + p.facing * 14, p.y, 4, p.facing, '#a8c6e0', 5, 130);
      } else if (p.dashBrakeTimer > 0) {
        p.vx *= Math.pow(0.015, dt); p.vy *= Math.pow(0.015, dt);
      } else {
        p.vx = 0; p.vy = 0;
      }
      p.dashTime = 0; p.state = 'idle';
    }
    p.prevMoveState = p.state;

    // 강행 돌파 (Forceful Breakthrough) on Dash Collision
    if (p.state === 'dash' && Math.abs(p.vx) > 250 && p.dashTime >= 0.035) {
      const tackleBox = S.buildDirectionalHitbox(p.x, p.y, p.z, p.facing, -14, 92, 56, 0, 180);
      for (const pr of G.props) {
        if (pr.broken || pr.sliding || pr.friendly) continue;
        if (S.boxesOverlap3D(tackleBox, S.getPropBounds(pr))) {
          pr.flash = 0.14;
          if (pr.kind === 'oil') {
            pr.sliding = true; pr.vx = p.facing * 740;
            KAEL.AUDIO.shoulderBash(); KAEL.AUDIO.Haptics.play('shoulder');
            S.spawnCombatLight(pr.x, pr.y, 34, 'shoulder');
            S.spawnShockDistort(pr.x, pr.y, 34, 'shoulder');
            S.addFloat(pr.x, pr.y, 68, '화약통 강행 투척', '#f0b258', true, 'status');
          } else {
            pr.broken = true; KAEL.AUDIO.hit(true, false);
            S.spawnStoneDebris(pr.x, pr.y, 7);
            G.pickups.push({ x: pr.x, y: pr.y, z: 24, vz: 280, kind: pr.loot, amount: 12, life: 24 });
          }
        }
      }
      for (const e of G.enemies) {
        if (e.state === 'dead' || (e.tackleCd || 0) > 0) continue;
        if (S.boxesOverlap3D(tackleBox, S.getFighterHurtbox(e, false))) {
          e.tackleCd = 1.20; p.shoulderPoseTimer = 0.20;
          const isJust = e.state === 'windup';
          const tDmg = Math.round((isJust ? 26 : 16) * (p.counterBuff > 0 ? 1.6 : 1.0) * G.atkBonus);
          e.hp -= tDmg; e.flash = 0.16; e.hitShake = 0.18;
          e.vx = p.facing * 410; e.wallBounceArmed = true; e.wallBounceDir = p.facing;
          if (e.z > 4) e.vz = Math.max(e.vz, 185);
          else { e.state = 'hurt'; e.stateTimer = isJust ? 0.68 : 0.44; e.atkCooldown = Math.max(e.atkCooldown || 0, isJust ? 1.0 : 0.55); }
          KAEL.AUDIO.shoulderBash(); KAEL.AUDIO.Haptics.play(isJust ? 'guardBreak' : 'shoulder');
          const midX = (p.x + e.x) * 0.5;
          S.spawnCombatLight(midX, p.y, 88, isJust ? 'parry' : 'shoulder');
          S.spawnShockDistort(midX, p.y, 88, 'shoulder');
          if (isJust) {
            p.superArmorTimer = Math.max(p.superArmorTimer, 0.44);
            p.invuln = Math.max(p.invuln, 0.26); S.addAwake(6.0);
            p.counterBuff = Math.max(p.counterBuff, 2.8);
            if (e.hasShield) e.shieldBroken = 4.5;
            G.hitstop = Math.max(G.hitstop, 6); G.shake = Math.max(G.shake, 9); G.camZoom = Math.max(G.camZoom, 1.05);
            G.impactInvert = 0.04;
            S.addFloat(e.x, e.y, 138, '쇄도 돌파 · ' + tDmg, '#f5dc78', true, 'callout');
          } else {
            if (e.hasShield && e.shieldBroken <= 0) e.shieldBroken = 1.6;
            S.addAwake(2.0);
            G.hitstop = Math.max(G.hitstop, 4); G.shake = Math.max(G.shake, 6);
            S.addFloat(e.x, e.y, 122, '강행 돌파 · ' + tDmg, '#e8c474', true, 'status');
          }
          S.addCombo(1); S.checkEnemyDeath(e, p.facing);
        }
      }
    }
    applyPlayerPhysics(dt);
  }

  KAEL.ACTIONS = {
    updatePlayer,
    triggerGroundAttack,
    triggerHeavyAttack,
    triggerIronRiposte,
    startSkillSlot
  };
})(window);
