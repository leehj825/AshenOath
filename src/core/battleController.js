// 배틀 입력/플로우 컨트롤러 (three 렌더): 클릭/액션/적 턴/승패 처리. main.js에서 추출.
import { createBattleView } from './battleView.js';
import { runEnemyPhase } from './enemyRunner.js';
import { getMoveTiles, getAttackTargets, moveUnit, attackUnit, waitUnit } from '../combat/actions.js';
import { getSkill, getUnlockedSkills } from '../entities/skills.js';
import { showActionMenu, hideActionMenu, isActionMenuOpen } from '../ui/actionMenu.js';
import { getSkillTargets, useSkill, canUseSkill } from '../combat/skills.js';
import { endPhase, isPhaseOver, checkWinner } from './turnManager.js';
import { checkObjective } from './objectives.js';
import { doCamp } from './camp.js';
import { checkEvents } from './battleEvents.js';
import { threatTiles } from './threat.js';
import { pickCampTalk } from '../entities/campTalks.js';
import { showDialogue, isDialogueOpen } from '../ui/dialogue.js';
import { unitAt, aliveUnits } from './state.js';
import { BATTLE_EVENTS } from '../story/battleEvents.js';
import { showBanner } from '../ui/banner.js';
import { playSfx } from './audio.js';

export function createBattle({ scene, camera, canvas, state, hudRoot, onEnd, zoneIndex = -1 }) {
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

  function playEvents() {
    if (!events) return;
    const hit = checkEvents(state, events, fired);
    for (const ev of hit) showDialogue(ev.lines, () => {});
  }

  playEvents();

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
    state.winner = state.objective ? checkObjective(state.objective, state) : checkWinner(state);
    if (state.winner) {
      view.render();
    }
    view.refresh(null);
    if (state.phase === 'player' && isPhaseOver(state)) {
      endPhase(state);
      showEvents();
      playEvents();
      runEnemies();
    }
    maybeEnd();
  }

  function runEnemies() {
    runner = runEnemyPhase(state, {
      onStep: (u, info) => {
        if (info.damage && info.attack) {
          view.fx.floatText(info.attack.x, info.attack.y, '-' + info.damage, '#ffffff');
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
    if (state.winner && !ended && onEnd) {
      ended = true;
      endTimer = setTimeout(() => onEnd(state.winner), 1200);
    }
  }

  function selectUnit(unit) {
    selected = unit;
    skillMode = null;
    const moveTiles = getMoveTiles(state, unit), targets = getAttackTargets(state, unit);
    if (moveTiles.length) view.hi.show(moveTiles, 'move');
    else if (targets.length) view.hi.show(targets, 'attack');
    else view.hi.clear();
    view.hud.update(state, selected);
  }

  function onClick(e) {
    if (isDialogueOpen() || isActionMenuOpen()) return;
    if (state.phase !== 'player' || state.winner) return;
    const t = view.pick(e.clientX, e.clientY);
    if (!t) return;
    playSfx('click');
    if (skillMode) {
      const sk = getSkillTargets(state, selected, skillMode);
      if (sk.some((s) => s.x === t.x && s.y === t.y)) {
        const r = useSkill(state, selected, skillMode, t.x, t.y);
        if (r && r.ok) {
          const lv = selected.level;
          if (r.chanting) {
            view.fx.floatText(t.x, t.y, '영창!', '#c090ff');
            playSfx('chant');
          } else if (r.damage) {
            view.fx.floatText(t.x, t.y, '-' + r.damage, '#ff8080');
            view.refresh(null);
            playSfx('hit');
          } else if (r.amount) {
            view.fx.floatText(t.x, t.y, '+' + r.amount, '#7CFC7C');
            playSfx('heal');
          }
          if (selected.level > lv) playSfx('levelup');
          skillMode = null; selected = null; view.hi.clear(); afterAction(); return;
        }
      } else { skillMode = null; }
    }
    const clicked = unitAt(state, t.x, t.y);
    if (clicked && clicked.team === 'player' && !clicked.acted) { selectUnit(clicked); return; }
    if (!selected) return;
    if (getMoveTiles(state, selected).some((m) => m.x === t.x && m.y === t.y)) {
      lastMoved = { unit: selected, x: selected.x, y: selected.y };
      moveUnit(state, selected, t.x, t.y);
      view.refresh(null);
      afterAction();
      showMoveMenu(e, selected);
      return;
    }

    function showMoveMenu(e, unit) {
      const skills = getUnlockedSkills(unit).filter((sid) => canUseSkill(unit, sid));
      const items = [
        { id: 'attack', label: '공격', enabled: getAttackTargets(state, unit).length > 0 },
        { id: 'skill', label: '스킬', enabled: skills.length > 0 },
        { id: 'wait', label: '대기' },
      ];
      showActionMenu({
        x: e.clientX, y: e.clientY,
        items,
        onPick(id) {
          if (id === 'wait') { waitUnit(unit); selected = null; view.hi.clear(); afterAction(); return; }
          if (id === 'attack') {
            const targets = getAttackTargets(state, unit);
            targets.length ? view.hi.show(targets, 'attack') : view.hi.clear();
            return;
          }
          showActionMenu({
            x: e.clientX, y: e.clientY,
            items: skills.map((sid) => ({ id: sid, label: getSkill(sid).name, enabled: true })),
            onPick(sid) {
              const targets = getSkillTargets(state, unit, sid);
              if (targets.length === 0) { view.hi.clear(); return; }
              skillMode = sid;
              view.hi.show(targets, 'attack');
            },
            onCancel() { view.hi.clear(); },
          });
        },
        onCancel() { view.hi.clear(); },
      });
    }
    if (clicked && clicked.team === 'enemy' && getAttackTargets(state, selected).includes(clicked)) {
      const lv = selected.level;
      const r = attackUnit(state, selected, clicked);
      if (r && r.ok) {
        view.fx.floatText(clicked.x, clicked.y, '-' + r.damage, '#ffffff');
        playSfx(r.killed ? 'ko' : 'hit');
        if (selected.level > lv) playSfx('levelup');
      }
      selected = null; view.hi.clear(); afterAction();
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
    if (!lastMoved || lastMoved.unit.acted) return;
    const u = lastMoved.unit; u.x = lastMoved.x; u.y = lastMoved.y; u.moved = false;
    lastMoved = null; skillMode = null; view.hi.clear(); selectUnit(u); view.refresh(null);
  }

  function onContextMenu(e) {
    if (state.phase !== 'player' || state.winner) return;
    e.preventDefault(); cancelMove();
  }
  canvas.addEventListener('contextmenu', onContextMenu);

  function onEscape(e) {
    if (e.key !== 'Escape') return;
    if (state.phase !== 'player' || state.winner) return;
    cancelMove();
  }
  window.addEventListener('keydown', onEscape);

  view.hud.onAction((action) => {
    if (state.phase !== 'player' || state.winner) return;
    if (action === 'wait') {
      if (selected) waitUnit(selected);
      selected = null; view.hi.clear(); afterAction();
    } else if (action === 'end') {
      for (const u of aliveUnits(state, 'player')) u.acted = true;
      selected = null; view.hi.clear(); endPhase(state); showEvents(); runEnemies();
      maybeEnd();
    } else if (action === 'camp') {
      const r = doCamp(state);
      if (r.ok) {
        selected = null; view.hi.clear(); view.refresh(null);
        if (r.reinforcement) view.fx.floatText(r.reinforcement.x, r.reinforcement.y, '증원!', '#ff9040');
        showDialogue(pickCampTalk(state.rng).lines, () => {});
      } else {
        console.warn(r.reason);
      }
    } else if (action.startsWith('skill:')) {
      if (!selected) return;
      skillMode = action.slice(6);
      view.hi.show(getSkillTargets(state, selected, skillMode), 'attack');
    }
  });

  function update(dt) {
    view.update(dt);
  }

  function dispose() {
    hideActionMenu();
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onThreatKey);
    canvas.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onEscape);
    if (endTimer) { clearTimeout(endTimer); endTimer = null; }
    if (runner) runner.cancel();
    view.dispose();
  }

  return { update, dispose };
}

export default createBattle;
