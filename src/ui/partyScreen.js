// 파티 관리 화면 (DOM) — 6인 카드 + 3슬롯 장비 + 직업 선택 UI. dark theme
import { unequip, applyEquipmentStats, getTotalStats, takeItem, spareCount, holdersOf, SLOTS } from '../core/equipment.js';
import { canPromote, promote as legacy, PROMOTIONS } from '../entities/promotions.js';
import { getItem } from '../entities/items.js';
import { growthSection } from './growthPanel.js';
import { JOBS, JOB_TREE } from '../entities/jobs.js';
import { TRAITS } from '../entities/traits.js';
import { CHARACTERS } from '../entities/characters.js';
import { availableJobs, chooseJob, jobChoicePending, ownedJobs, fuseJobs } from '../core/jobs.js';
import { getPool } from '../core/jobPool.js';
import { switchJob, learnAbility, subSlots, equipSub, unequipSub } from '../core/abilities.js';
import { getSkill } from '../entities/skills.js';
import { getClass } from '../entities/classes.js';
const SLOT_NAME = { weapon: '무기', armor: '갑옷', charm: '부적' };
const STAT = [
  ['atk', '공'], ['def', '방'], ['mag', '마'], ['res', '내'],
  ['mov', '이동'], ['maxHp', '체력'], ['maxMp', '기력'],
];

export function showPartyScreen({ party, inventory, onChange, onClose, flags = {} }) {
  let selected = 0;
  let slot = null;
  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(8,8,12,.92);color:#eee;z-index:30;' +
    'font-family:sans-serif;display:flex;align-items:flex-start;justify-content:center;box-sizing:border-box;'+
    'padding:max(8px,env(safe-area-inset-top)) 0 max(8px,env(safe-area-inset-bottom)) 0;';
  document.body.appendChild(overlay);
  function close() { overlay.remove(); if (onClose) onClose(); }
  function changed() { slot = null; if (onChange) onChange(); render(); }
  function charName(u) { return CHARACTERS[u.charId]?.name ?? u.name; }

  const left = document.createElement('div');
  left.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;';
  const right = document.createElement('div');
  right.style.cssText = 'flex:1.3;display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;gap:20px;width:780px;max-width:94vw;padding:16px;height:92vh;max-height:92vh;height:100%;max-height:100%;box-sizing:border-box;overflow:hidden;';
  wrap.appendChild(left); wrap.appendChild(right); overlay.appendChild(wrap);

  function renderCards() {
    left.innerHTML = '';
    party.forEach((u, i) => {
      const s = getTotalStats(u);
      const card = btn(charName(u) + '  Lv.' + (u.level ?? 1), () => { selected = i; slot = null; render(); });
      card.style.cssText += 'text-align:left;font-size:13px;';
      card.innerHTML =
        '<b>' + charName(u) + '</b> Lv.' + (u.level ?? 1) +
        ' <span style="color:#999">' + (u.exp ?? 0) + 'exp</span><br>' +
        STAT.map(([k, l]) => l + s[k]).join(' ');
      left.appendChild(card);
    });
  }

  function render() {
    renderCards();
    right.innerHTML = '';
    const u = party[selected];
    const total = getTotalStats(u);
    const head = document.createElement('div');
    head.style.cssText = 'fontSize:22px;color:#ffd84a;';
    head.textContent = charName(u) + ' (' + (u.level ?? 1) + 'Lv)';
    right.appendChild(head);
    const stats = document.createElement('div');
    stats.style.cssText = 'font-size:13px;line-height:1.6;color:#ccc;';
    stats.innerHTML = STAT.map(([k, l]) => l + ' ' + total[k]).join(' &nbsp; ');
    right.appendChild(stats);

    if (slot) {
      right.appendChild(btn('← 뒤로', () => { slot = null; render(); }));
      const cur = u.equipment ? u.equipment[slot] : null;
      const ids = [...new Set(inventory)].filter((id) => id !== cur && getItem(id)?.slot === slot);
      if (cur) right.appendChild(btn('장비 해제: ' + (getItem(cur)?.name ?? cur), () => { unequip(u, slot); applyEquipmentStats(u); changed(); }));
      ids.forEach((id) => {
        const spare = spareCount(inventory, party, id);
        const owner = spare > 0 ? null : holdersOf(party, id)[0];
        const label = getItem(id).name + (owner ? ' (' + charName(owner) + ' 장착 중 → 가져오기)' : spare > 1 ? ' ×' + spare : '');
        right.appendChild(btn(label, () => { takeItem(inventory, party, u, id, owner); changed(); }));
      });
      if (!ids.length && !cur) right.appendChild(note('장비할 아이템 없음'));
      return;
    }

    SLOTS.forEach((sl) => {
      const id = u.equipment ? u.equipment[sl] : null;
      right.appendChild(btn(SLOT_NAME[sl] + ': ' + (id ? getItem(id)?.name ?? id : '(없음)'), () => { slot = sl; render(); }));
    });

    if (u.charId) {
      const job = JOBS[u.jobId];
      const tr = u.trait ? TRAITS[u.trait] : null;
      right.appendChild(note('직업: ' + (job ? job.name : u.jobId) +
        (tr ? ' · ' + tr.name + ' — ' + tr.desc : '')));
      right.appendChild(note('JP ' + (u.jp?.[u.jobId] ?? 0)));
      const tree = JOB_TREE[u.jobId];
      if (tree) {
        right.appendChild(note('직업 성장:'));
        const mastered = u.mastered ?? [];
        const jp = u.jp?.[u.jobId] ?? 0;
        tree.forEach((node) => {
          const name = getSkill(node.skill)?.name ?? node.skill;
          const done = mastered.includes(node.skill);
          if (done) {
            right.appendChild(note(name + ' (' + node.jp + ' JP) — 습득 완료'));
          } else {
            const afford = jp >= node.jp;
            const b = btn('익히기: ' + name + ' (' + node.jp + ' JP)', () => {
              if (learnAbility(u, u.jobId, node.skill)) changed();
            });
            b.disabled = !afford;
            b.style.cssText += b.disabled ? ';opacity:.5;cursor:not-allowed;' : '';
            if (!afford) {
              b.title = 'JP 부족: 필요 ' + node.jp + ' / 보유 ' + jp + ' (남은 ' + (node.jp - jp) + ')';
              right.appendChild(note('JP 부족 — 필요 ' + node.jp + ', 남은 ' + (node.jp - jp)));
            }
            right.appendChild(b);
          }
        });
      }
      const native = new Set([
        ...getClass(job?.classId ?? u.classId).skills,
        job?.skill,
      ]);
      right.appendChild(note('서브 스킬 (' + (u.subSkills?.length ?? 0) + '/' + subSlots(u) + ')'));
      (u.mastered ?? []).forEach((sid) => {
        if (native.has(sid)) return;
        const on = (u.subSkills ?? []).includes(sid);
        const full = (u.subSkills?.length ?? 0) >= subSlots(u);
        const b = btn((on ? '해제: ' : '장착: ') + (getSkill(sid)?.name ?? sid), () => {
          if (on) { unequipSub(u, sid); changed(); return; }
          if (equipSub(u, sid)) changed();
          else b.title = full ? '서브 스킬 칸이 가득 찼습니다.' : '이미 장착된 서브 스킬입니다.';
        });
        right.appendChild(b);
      });
      const pool = getPool(flags) ?? [];
      const owned = u.owned ?? [];
      const lost = u.lost ?? [];
      right.appendChild(note('직업 변경 — 현재: ' + (job ? job.name : u.jobId)));
      const seen = new Set();
      const candidates = [...pool, ...owned];
      Object.values(JOBS).forEach((j) => {
        if (j.tier === 'base' && !candidates.includes(j.id) && !lost.includes(j.id)) candidates.push(j.id);
      });
      candidates.forEach((id) => {
        if (!JOBS[id] || id === u.jobId || seen.has(id) || lost.includes(id)) return;
        seen.add(id);
        const canSwitch = pool.includes(id) || owned.includes(id);
        const reason = canSwitch
          ? (pool.includes(id) ? '직업 풀 보유' : '보유 직업')
          : '직업 풀에 없어 전환 불가';
        const label = '직업 변경 → ' + JOBS[id].name + (canSwitch ? '' : ' (' + reason + ')');
        const b = btn(label, () => {
          if (switchJob(u, id, pool)) changed();
          else b.title = '직업 풀에 없거나 보유하지 않아 전환할 수 없습니다.';
        });
        b.disabled = !canSwitch;
        b.title = reason;
        b.style.cssText += b.disabled ? ';opacity:.5;cursor:not-allowed;' : '';
        right.appendChild(b);
      });
      if (jobChoicePending(u)) {
        right.appendChild(note('직업 선택:'));
        availableJobs(u, flags).forEach((jobId) =>
          right.appendChild(btn('직업 → ' + JOBS[jobId].name, () => { chooseJob(u, jobId, flags); changed(); })));
      }
    } else if (canPromote(u)) {
      right.appendChild(note('전직 가능:'));
      PROMOTIONS[u.classId].forEach((br) =>
        right.appendChild(btn('전직 → ' + br.name, () => { legacy(u, br.id); changed(); })));
    }

    if (flags.fusionUnlocked && (u.fusions ?? 0) < (u.fusionMax ?? 1)) {
      const owned = ownedJobs(u);
      const pairs = [];
      for (let i = 0; i < owned.length; i++) {
        for (let j = i + 1; j < owned.length; j++) {
          const a = owned[i], b = owned[j];
          const hybrid = Object.values(JOBS).find(
            (h) => h.tier === 'hybrid' && Array.isArray(h.recipe) && h.recipe.length === 2 &&
              ((h.recipe[0] === a && h.recipe[1] === b) || (h.recipe[0] === b && h.recipe[1] === a))
          );
          if (hybrid) pairs.push([a, b, hybrid]);
        }
      }
      if (pairs.length) {
        right.appendChild(note('직업 합성:'));
        pairs.forEach(([a, b, hybrid]) =>
          right.appendChild(btn(JOBS[a].name + ' + ' + JOBS[b].name + ' → ' + hybrid.name, () => {
            fuseJobs(u, a, b, flags);
            changed();
          })));
        right.appendChild(note('합성에 쓴 직업은 다시 고를 수 없습니다.'));
      }
    }

    right.appendChild(growthSection(u, party, changed));
    right.appendChild(btn('닫기', close));
  }

  function btn(label, onClick) {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText =
      'padding:8px 14px;font-size:14px;cursor:pointer;border-radius:6px;' +
      'border:1px solid #888;background:#222;color:#eee;font-family:sans-serif;';
    b.addEventListener('click', onClick);
    return b;
  }
  function note(t) {
    const d = document.createElement('div');
    d.style.cssText = 'font-size:13px;color:#999;';
    d.textContent = t;
    return d;
  }
  render();
}

export default { showPartyScreen };
