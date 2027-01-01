// 배틀 입력/플로우 컨트롤러 (three 렌더): 클릭/액션/적 턴/승패 처리. main.js에서 추출.
import { createBattleView } from './battleView.js';
import { createHover } from './hover.js';
import { runEnemyPhase } from './enemyRunner.js';
import { getMoveTiles, getAttackTargets, moveUnit, attackUnit, waitUnit, previewAttack, comboMult } from '../combat/actions.js';
import { createTapConfirm } from './tapConfirm.js';
import { showForecast, hideForecast } from '../ui/forecast.js';
import { getSkill } from '../entities/skills.js';
import { getSkillTargets, useSkill } from '../combat/skills.js';
import { endPhase, isPhaseOver } from './turnManager.js';
import { battleResult } from './objectives.js';
import { doCamp } from './camp.js';
import { burnMemory } from './memory.js';
import { checkEvents } from './battleEvents.js';
import { threatTiles } from './threat.js';
import { pickCampTalk } from '../entities/campTalks.js';
import { showDialogue, isDialogueOpen } from '../ui/dialogue.js';
import { isSceneTalkOpen } from '../ui/sceneTalk.js';
import { unitAt, aliveUnits } from './state.js';
import { BATTLE_EVENTS } from '../story/battleEvents.js';
import { showBanner } from '../ui/banner.js';
import { getSettings } from '../ui/settings.js';
import { playSfx } from './audio.js';
import { awardScars } from '../entities/scars.js';
import { rateBattle } from './rating.js';
import { grantExp } from './growth.js';
import { awardBattleJp } from './abilities.js';

export function createBattle({ scene, camera, canvas, state, hudRoot, onEnd, zoneIndex = -1, onFocus = () => {}, deferEvents = false }) {
  const view = createBattleView({ scene, state, hudRoot });
  view.refresh(null);

  let selected = null;
  let skillMode = null;
  let threatOn = false;
  let runner = null;
  let endTimer = null;
  let ended = false;
  let lastMoved = null;
  const events = zoneIndex >= 0 ? BATTLE_EVENTS[zoneIndex] : null;
  const fired = new Set();

  const hover = createHover({ view, state, canvas, getSelected: () => selected });
  const tapConfirm = createTapConfirm();
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

  function tapPreview(attacker, target, e) {
    const preview = previewAttack(state, attacker, target);
    preview.combo = comboMult(state, attacker, target);
    preview.flank = !target.chant;
    showForecast(e.clientX, e.clientY, preview);
  }

  // 여러 이벤트가 한꺼번에 걸려도 대사창 하나에 이어서 보여준다 (나중 것이 앞 것을 덮지 않게)
  function playEvents() {
    if (!events) return;
    const lines = checkEvents(state, events, fired).flatMap((ev) => ev.lines);
    if (lines.length) showDialogue(lines, () => {});
  }

  // 전투 전 장면이 있으면 호출자가 장면이 끝난 뒤 playEvents를 부른다
  if (!deferEvents) playEvents();

  function showEvents() {
    for (const ev of state.events) {
      if (!ev.targetId) continue;
      const t = state.units.find((u) => u.id === ev.targetId);
      if (t) {
        view.fx.burst(t.x, t.y);
        view.fx.floatText(t.x, t.y, '-' + ev.damage, '#ff8080');
      }
    }
  }

  function afterAction() {
    state.winner = battleResult(state);
    view.refresh(null);
    if (!state.winner && state.phase === 'player' && isPhaseOver(state)) {
      endPhase(state);
      showEvents();
      playEvents();
      runEnemies();
    }
    maybeEnd();
  }

  function runEnemies() {
    runner = runEnemyPhase(state, {
      getDelay: () => getSettings().fastEnemyPhase ? view.motion.longest() * 500 : view.motion.longest() * 1000,
      onStep: (u, info) => {
        onFocus?.(u.x, u.y);
        if (info.attack) {
          view.strike(u.id, info.attack.x, info.attack.y);
          if (info.damage) view.fx.floatText(info.attack.x, info.attack.y, '-' + info.damage, '#ffffff');
        }
        view.refresh(null);
      },
      onDone: () => {
        showEvents();
        view.refresh(null);
        playEvents();
        maybeEnd();
      },
    });
  }

  function maybeEnd() {
    state.winner = battleResult(state);
    if (state.winner && !ended && onEnd) {
      ended = true;
      const playerTeam = state.units.filter((u) => u.team === 'player');
      const jpBefore = playerTeam.reduce((sum, u) => sum + Object.values(u.jp ?? {}).reduce((a, b) => a + b, 0), 0);
      if (state.winner === 'player') {
        awardScars(state);
        const r = rateBattle(state);
        for (const u of aliveUnits(state, 'player')) grantExp(u, r.bonusExp);
        if (r.bonusExp > 0) {
          const parts = [r.noLoss && '무손실', r.fast && '속전'].filter(Boolean).join('·');
          showBanner(`${parts} 보너스 +${r.bonusExp} EXP`);
        }
        awardBattleJp(aliveUnits(state, 'player'), { victory: true });
      } else {
        awardBattleJp(playerTeam, { victory: false });
      }
      const jpTotal = playerTeam.reduce((sum, u) => sum + Object.values(u.jp ?? {}).reduce((a, b) => a + b, 0), 0) - jpBefore;
      state.news ??= [];
      state.news.push(`JP +${jpTotal}`);
      endTimer = setTimeout(() => onEnd(state.winner), 1200 + view.motion.longest() * 1000);
    }
  }

  function selectUnit(unit) {
    tapConfirm.reset();
    hideForecast();
    selected = unit;
    skillMode = null;
    const moveTiles = getMoveTiles(state, unit), targets = getAttackTargets(state, unit);
    if (moveTiles.length) view.hi.show(moveTiles, 'move');
    else if (targets.length) view.hi.show(targets, 'attack');
    else view.hi.clear();
    view.hud.update(state, selected);
  }

  function selectNext() {
    if (state.winner || state.phase !== 'player') return;
    const next = aliveUnits(state, 'player').find((u) => !u.acted);
    if (next) selectUnit(next);
  }

  function onClick(e) {
    if (isDialogueOpen() || isSceneTalkOpen()) return;
    if (view.motion.longest() > 0.05) return;
    if (state.phase !== 'player' || state.winner) return;
    const t = view.pick(e.clientX, e.clientY);
    if (!t) return;
    playSfx('click');
    if (skillMode) {
      const sk = getSkillTargets(state, selected, skillMode);
      const skTarget = sk.find((s) => s.x === t.x && s.y === t.y);
      if (skTarget) {
        if (coarse && getSkill(skillMode).kind === 'damage' && tapConfirm.tap(skTarget.id) === 'preview') {
          tapPreview(selected, skTarget, e);
          return;
        }
        const r = useSkill(state, selected, skillMode, t.x, t.y);
        if (r && r.ok) {
          const lv = selected.level;
          if (r.chanting) {
            view.fx.floatText(t.x, t.y, '영창!', '#c090ff');
            playSfx('chant');
          } else if (r.damage) {
            view.strike(selected.id, t.x, t.y);
            view.fx.floatText(t.x, t.y, '-' + r.damage, '#ff8080');
            view.refresh(null);
            playSfx('hit');
          } else if (r.amount) {
            view.fx.floatText(t.x, t.y, '+' + r.amount, '#7CFC7C');
            playSfx('heal');
          }
          tapConfirm.reset();
          hideForecast();
          if (selected.level > lv) playSfx('levelup');
          skillMode = null; selected = null; view.hi.clear(); afterAction(); selectNext(); return;
        }
      } else {
        skillMode = null;
        const ally = unitAt(state, t.x, t.y);
        if (!ally || ally.team !== 'player' || ally.acted) {
          selectUnit(selected);
          return;
        }
      }
    }
    const clicked = unitAt(state, t.x, t.y);
    if (clicked && clicked.team === 'player' && !clicked.acted) { selectUnit(clicked); return; }
    if (!selected) return;
    if (getMoveTiles(state, selected).some((m) => m.x === t.x && m.y === t.y)) {
      lastMoved = { unit: selected, x: selected.x, y: selected.y };
      moveUnit(state, selected, t.x, t.y);
      view.refresh(null);
      afterAction();
      tapConfirm.reset();
      hideForecast();
      if (!state.winner) selectUnit(selected);
      return;
    }

    if (clicked && clicked.team === 'enemy' && getAttackTargets(state, selected).includes(clicked)) {
      if (coarse && tapConfirm.tap(clicked.id) === 'preview') {
        tapPreview(selected, clicked, e);
        return;
      }
      const lv = selected.level;
      const r = attackUnit(state, selected, clicked);
      if (r && r.ok) {
        view.strike(selected.id, clicked.x, clicked.y);
        view.fx.floatText(clicked.x, clicked.y, '-' + r.damage, '#ffffff');
        playSfx(r.killed ? 'ko' : 'hit');
        if (selected.level > lv) playSfx('levelup');
      }
      tapConfirm.reset();
      hideForecast();
      selected = null; view.hi.clear(); afterAction();
      selectNext();
    }
  }

  canvas.addEventListener('click', onClick);

  function onThreatKey(e) {
    if (e.key !== 't' && e.key !== 'T') return;
    threatOn = !threatOn;
    if (threatOn) {
      const tiles = [...threatTiles(state)].map((k) => {
        const [x, y] = k.split(',').map(Number);
        return { x, y };
      });
      view.hi.show(tiles, 'attack');
    } else {
      view.hi.clear();
    }
  }
  window.addEventListener('keydown', onThreatKey);

  function cancelMove() {
    if (!lastMoved || lastMoved.unit.acted || !lastMoved.unit.moved) return;
    if (unitAt(state, lastMoved.x, lastMoved.y) && unitAt(state, lastMoved.x, lastMoved.y) !== lastMoved.unit) return;
    const u = lastMoved.unit; u.x = lastMoved.x; u.y = lastMoved.y; u.moved = false;
    lastMoved = null; skillMode = null; view.hi.clear(); selectUnit(u); view.refresh(null);
  }

  function onContextMenu(e) {
    if (state.phase !== 'player' || state.winner) return;
    e.preventDefault();
    if (skillMode) { skillMode = null; selectUnit(selected); return; }
    cancelMove();
  }
  canvas.addEventListener('contextmenu', onContextMenu);

  function onEscape(e) {
    if (e.key !== 'Escape') return;
    if (state.phase !== 'player' || state.winner) return;
    if (skillMode) { skillMode = null; selectUnit(selected); return; }
    cancelMove();
  }
  window.addEventListener('keydown', onEscape);

  view.hud.onAction((action) => {
    if (state.phase !== 'player' || state.winner) return;
      if (action === 'wait') {
        if (selected) waitUnit(selected);
        selected = null; view.hi.clear(); afterAction(); selectNext();
      } else if (action === 'burn') {
        if (selected && window.confirm('기억을 태울까요? 최대 체력이 영구히 줄어듭니다.')) {
          burnMemory(state, selected);
          selected = null; view.hi.clear(); afterAction(); selectNext();
        }
      } else if (action === 'end') {
      for (const u of aliveUnits(state, 'player')) u.acted = true;
      selected = null; view.hi.clear(); endPhase(state); showEvents(); runEnemies();
      maybeEnd();
    } else if (action === 'camp') {
      const r = doCamp(state);
      if (r.ok) {
        selected = null; view.hi.clear(); view.refresh(null);
        if (r.reinforcement) view.fx.floatText(r.reinforcement.x, r.reinforcement.y, '증원!', '#ff9040');
        const partyIds = aliveUnits(state, 'player').map((u) => u.charId);
        showDialogue(pickCampTalk(zoneIndex, state.rng, partyIds).lines, () => {});
      } else {
        console.warn(r.reason);
      }
    } else if (action.startsWith('skill:')) {
      if (!selected) return;
      skillMode = action.slice(6);
      view.hi.show(getSkillTargets(state, selected, skillMode), 'attack');
    } else if (action === 'attack') {
      if (selected) {
        skillMode = null;
        view.hi.show(getAttackTargets(state, selected), 'attack');
      }
    } else if (action === 'cancel') {
      cancelMove();
    }
  });

  function update(dt) {
    view.update(dt);
  }

  function dispose() {
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onThreatKey);
    canvas.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onEscape);
    if (endTimer) { clearTimeout(endTimer); endTimer = null; }
    if (runner) runner.cancel();
    hover.dispose();
    view.dispose();
  }

  return { update, dispose, view, playEvents };
}

export default createBattle;
