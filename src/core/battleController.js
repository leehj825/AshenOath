// 배틀 입력/흐름 컨트롤러: main.js에서 클릭·턴·승패 흐름을 분리 (three/DOM 있음)
import { createBattleView } from './battleView.js';
import { runEnemyPhase } from './enemyRunner.js';
import { getMoveTiles, moveUnit, getAttackTargets, attackUnit, waitUnit } from '../combat/actions.js';
import { useSkill, getSkillTargets } from '../combat/skills.js';
import { endPhase, isPhaseOver, checkWinner } from './turnManager.js';
import { doCamp } from './camp.js';
import { pickCampTalk } from '../entities/campTalks.js';
import { showDialogue, isDialogueOpen } from '../ui/dialogue.js';
import { unitAt, aliveUnits } from './state.js';

export function createBattle({ scene, camera, canvas, state, hudRoot, onEnd }) {
  const view = createBattleView({ scene, state, hudRoot });
  view.refresh(null);

  let selected = null;
  let skillMode = null;
  let endTimer = null;
  let runner = null;

  function scheduleEnd() {
    if (state.winner && !endTimer) {
      endTimer = setTimeout(() => {
        endTimer = null;
        onEnd?.(state.winner);
      }, 1200);
    }
  }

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

  function runEnemies() {
    const before = state.reinforced;
    runner = runEnemyPhase(state, {
      onStep: (u, info) => {
        if (info.damage && info.attack) {
          view.fx.floatText(info.attack.x, info.attack.y, '-' + info.damage, '#ffffff');
        }
        view.refresh(null);
        scheduleEnd();
      },
      onDone: () => {
        showEvents();
        view.refresh(null);
        if (state.reinforced > before) {
          const added = state.units[state.units.length - 1];
          view.fx.floatText(added.x, added.y, '증원!', '#ff9040');
        }
        scheduleEnd();
      },
    });
  }

  function afterAction() {
    checkWinner(state);
    view.refresh(null);
    if (state.phase === 'player' && isPhaseOver(state)) {
      endPhase(state);
      showEvents();
      runEnemies();
    }
    scheduleEnd();
  }

  function selectUnit(unit) {
    selected = unit;
    skillMode = null;
    const moveTiles = getMoveTiles(state, unit), targets = getAttackTargets(state, unit);
    if (moveTiles.length) view.hi.show(moveTiles, 'move');
    else if (targets.length) view.hi.show(targets, 'attack');
    else view.hi.clear();
    view.refresh(null);
  }

  function onClick(e) {
    if (isDialogueOpen()) return;
    if (state.phase !== 'player' || state.winner) return;
    const t = view.pick(e.clientX, e.clientY);
    if (!t) return;

    if (skillMode) {
      const sk = getSkillTargets(state, selected, skillMode);
      if (sk.some((s) => s.x === t.x && s.y === t.y)) {
        const r = useSkill(state, selected, skillMode, t.x, t.y);
        if (r) {
          view.fx.floatText(t.x, t.y, r.amount ? '+' + r.amount : '영창!', r.amount ? '#7CFC7C' : '#c090ff');
          skillMode = null; selected = null; view.hi.clear(); afterAction(); return;
        }
      } else {
        skillMode = null;
      }
    }

    const clicked = unitAt(state, t.x, t.y);
    if (clicked && clicked.team === 'player' && !clicked.acted) {
      selectUnit(clicked);
      return;
    }
    if (!selected) return;

    if (getMoveTiles(state, selected).some((m) => m.x === t.x && m.y === t.y)) {
      moveUnit(state, selected, t.x, t.y);
      const targets = getAttackTargets(state, selected);
      targets.length ? view.hi.show(targets, 'attack') : view.hi.clear();
      afterAction();
      return;
    }
    if (clicked && clicked.team === 'enemy' && getAttackTargets(state, selected).includes(clicked)) {
      const r = attackUnit(state, selected, clicked);
      if (r && r.ok) view.fx.floatText(clicked.x, clicked.y, '-' + r.damage, '#ffffff');
      selected = null; view.hi.clear(); afterAction();
    }
  }

  canvas.addEventListener('click', onClick);

  view.hud.onAction((action) => {
    if (state.phase !== 'player' || state.winner) return;
    if (action === 'wait') {
      if (selected) waitUnit(selected);
      selected = null; view.hi.clear(); afterAction();
    } else if (action === 'end') {
      for (const u of aliveUnits(state, 'player')) u.acted = true;
      selected = null; view.hi.clear(); endPhase(state); showEvents(); runEnemies();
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
    canvas.removeEventListener('click', onClick);
    if (endTimer) { clearTimeout(endTimer); endTimer = null; }
    if (runner) { runner.cancel(); runner = null; }
    view.dispose();
  }

  return { update, dispose };
}

export default createBattle;
