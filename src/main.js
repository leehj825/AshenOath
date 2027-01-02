// M5 진입점: title → world → battle 흐름
import { Raycaster } from 'three';
import { createScene } from './core/scene.js';
import { createCampaign, getCurrentNode, completeNode, isNodeAvailable, startEndless, completeEndless, nodeIndexOf, nodeAt, partyPosition, isNodeVisitable, skirmishAt, averageLevel } from './core/campaign.js';
import { getZone } from './entities/zones.js';
import { collectRoster, applyRoster } from './core/roster.js';
import { createUnit } from './core/state.js';
import { initialParty, createPartyUnit } from './core/party.js';
import { showPartyScreen } from './ui/partyScreen.js';
import { ITEMS, getItem } from './entities/items.js';
import { rollRelicChoices, getRelic } from './entities/relics.js';
import { rollLoot } from './core/rewards.js';
import { showLootChoice } from './ui/rewardScreen.js';
import { setupBattle } from './core/battleSetup.js';
import { makeRng } from './core/rng.js';
import { saveCampaign, loadCampaign, clearSave } from './core/save.js';
import { STORY, getBossIntro, getEnding, getZoneIntro } from './entities/story.js';
import { PROLOGUE, OATH_CHOICE } from './story/prologue.js';
import { PROLOGUE_SCRIPT } from './story/prologueScene.js';
import { playCutscene, stepsFromLines } from './core/cutscene.js';
import { ZONE1 } from './story/zone1.js';
import { ZONE2 } from './story/zone2.js';
import { ZONE3 } from './story/zone3.js';
import { ZONE4 } from './story/zone4.js';
import { ZONE5 } from './story/zone5.js';
import { FINAL_CHOICE, ENDING_RELIGHT, ENDING_EXTINGUISH } from './story/endings.js';
import { visibleLines } from './story/conditions.js';
import { eventsAt, applyEvent, resolveSerenFate, applyStartEvents, rejoinKael } from './core/partyFlow.js';
import { getQuest, openQuests } from './story/sideQuests.js';
import { HAIRN_MEMORIES } from './story/memories.js';
import { getPool, ensurePool } from './core/jobPool.js';
import { PARTY_STORY } from './entities/partyStory.js';
import { JOBS } from './entities/jobs.js';
import { claimLegacies } from './core/abilities.js';
import { CHARACTERS, PROTAGONIST } from './entities/characters.js';
import { getSkill } from './entities/skills.js';
const ZONE_STORY = [ZONE1, ZONE2, ZONE3, ZONE4, ZONE5];
import { createWorldMap } from './map/worldMap.js';
import { createBattle } from './core/battleController.js';
import { showDialogue, showChoice } from './ui/dialogue.js';
import { showSceneTalk } from './ui/sceneTalk.js';
import { createUnitMesh } from './entities/unitMesh.js';
import { preloadHeroModels } from './entities/heroModels.js';
import { showTitle, showResult } from './ui/screens.js';
import { showSettings, getSettings } from './ui/settings.js';
import { showRelicChoice } from './ui/relicScreen.js';
import { createCameraControls } from './core/cameraControls.js';
import { CONFIG } from './config.js';
import { playTitleMusic, playZoneMusic, playBattleMusic } from './core/music.js';

const canvas = document.getElementById('game');
const scene = createScene(canvas);
const camera = scene.camera;
const WORLD_POINTS = [-23, 24].flatMap((x) => [-21, 24].map((z) => ({ x, y: 1.6, z })));
const hudRoot = document.getElementById('hud');
const worldMap = createWorldMap(scene.scene, scene);
const raycaster = new Raycaster();
const camCtl = createCameraControls(scene, canvas, { minX: -36, maxX: 44, minZ: -30, maxZ: 30 });
const PLAYER_CLASSES = ['warrior', 'dwarf', 'archer', 'mage', 'cleric', 'rogue'];

const partyBtn = document.createElement('button');
partyBtn.textContent = '파티 관리';
partyBtn.style.cssText =
  'position:fixed;top:12px;right:12px;z-index:40;display:none;' +
  'padding:8px 14px;font-size:14px;cursor:pointer;border-radius:6px;' +
  'border:1px solid #888;background:#222;color:#eee;font-family:sans-serif;';
partyBtn.addEventListener('click', () => {
  ensurePool(campaign);
  const party = campaign.party
    ? campaign.party.map((m) => createPartyUnit({ charId: m.charId, jobId: m.jobId }, 0, 0))
    : PLAYER_CLASSES.map((classId, i) => createUnit('p' + (i + 1), classId, 0, 0));
  applyRoster(party, campaign.roster);
  {
    const kailen = party.find((u) => u.charId === PROTAGONIST);
    if (kailen) {
      const gained = claimLegacies(kailen, campaign.legacies ?? []);
      if (gained.length) {
        campaign.news ??= [];
        for (const skillId of gained) {
          const leg = (campaign.legacies ?? []).find((l) => l?.skill === skillId);
          const charName = CHARACTERS[leg?.from]?.name ?? '';
          const skillName = getSkill(skillId)?.name ?? skillId;
          campaign.news.push(`${charName}의 유산: ${skillName} 습득`);
        }
      }
    }
  }
  partyBtn.style.display = 'none';
  showPartyScreen({
    party,
    inventory: campaign.inventory || [],
    flags: campaign.flags ?? {},
    onChange: () => {
      campaign.roster = collectRoster(party);
      saveCampaign(localStorage, campaign);
    },
    onClose: () => setPartyButton(),
  });
});
document.body.appendChild(partyBtn);

let mode = 'title';
let campaign = null;
let battle = null;
let curState = null;
let lastPhase = null;
let curNode = null;
let walking = false;

function cameraTick() {
  const s = curState;
  if (!s || s.phase === lastPhase) return;
  lastPhase = s.phase;
  const u = s.units.find((x) => x.team === s.phase && x.alive);
  if (u) camCtl.ensureVisible(u.x, u.y);
}

function playReplyCutscene(i) {
  const reply = OATH_CHOICE.options[i].reply;
  const ctx = { scene, parent: scene.scene };
  const script = [
    { backdrop: 'crypt' },
    { set: { id: 'kailen', charId: 'kailen', x: 0, z: 0, face: [0, 0, -6] } },
    { set: { id: 'bran', charId: 'bran', x: -1.6, z: 0.4, face: [0, 0, -6] } },
    { set: { id: 'seren', charId: 'seren', x: 1.6, z: -0.8, face: [0, 0, -6] } },
    { cam: { at: [-2.4, 4.8, 8], look: [0, 0.8, -1], dur: 700 } },
    ...stepsFromLines(reply, { '카일런': 'kailen', '브란': 'bran', '세렌': 'seren' }),
  ];
  let started = false;
  try {
    playCutscene(ctx, script, () => {
      if (!started) { showDialogue(reply, enterWorld); return; }
      enterWorld();
    });
    started = true;
  } catch { showDialogue(reply, enterWorld); }
}

function playPrologue() {
  if (PROLOGUE && OATH_CHOICE) {
    const cutsceneOk = scene && scene.scene && scene.renderer && typeof document !== 'undefined';
    if (cutsceneOk) {
      const ctx = { scene, parent: scene.scene };
      let started = false;
      try {
        playCutscene(ctx, PROLOGUE_SCRIPT, () => {
          if (!started) { playPrologueLegacy(); return; }
          showChoice(OATH_CHOICE.prompt, OATH_CHOICE.options.map((o) => o.label), playReplyCutscene);
        });
        started = true;
        return;
      } catch { /* fall through to legacy dialogue */ }
    }
    playPrologueLegacy();
    return;
  }
  showDialogue(STORY.intro, enterWorld);
}

function playPrologueLegacy() {
  showDialogue(PROLOGUE, () => {
    showChoice(OATH_CHOICE.prompt, OATH_CHOICE.options.map((o) => o.label), (i) => {
      showDialogue(OATH_CHOICE.options[i].reply, enterWorld);
    });
  });
}

// 서 있는 곳에서 바로 사냥하는 버튼
const patrolBtn = document.createElement('button');
patrolBtn.style.cssText =
  'position:fixed;left:50%;transform:translateX(-50%);bottom:max(18px,env(safe-area-inset-bottom));z-index:40;display:none;' +
  'padding:10px 18px;font-size:15px;cursor:pointer;border-radius:8px;white-space:nowrap;' +
  'border:1px solid #c9a24a;background:#2a2218;color:#ffe2a0;font-family:sans-serif;';
patrolBtn.addEventListener('click', () => {
  if (mode !== 'world' || walking) return;
  startSkirmish(skirmishAt(campaign, partyPosition(campaign), averageLevel(campaign)));
});
document.body.appendChild(patrolBtn);

function setPartyButton() {
  const onMap = mode === 'world';
  partyBtn.style.display = onMap && !walking ? 'block' : 'none';
  // 순찰은 이미 깬 곳에서만 (아직 치르지 않은 스토리 전투 자리에서는 숨긴다)
  const here = onMap ? nodeAt(partyPosition(campaign)) : null;
  const canPatrol = onMap && !walking && campaign.cleared.includes(`${here.zoneIndex}-${here.nodeIndex}`);
  patrolBtn.style.display = canPatrol ? 'block' : 'none';
  if (!canPatrol) return;
  const { zoneIndex, level } = skirmishAt(campaign, partyPosition(campaign), averageLevel(campaign));
  patrolBtn.textContent = `⚔ 순찰 · ${getZone(zoneIndex).name} (적 Lv.${level})`;
}

// 한 구간씩 걸어간다. 지나는 길에 적을 만나면 싸우거나 피한다.
function travel(target) {
  const from = partyPosition(campaign);
  const next = from === target ? target : from + Math.sign(target - from);
  const { zoneIndex, nodeIndex } = nodeAt(next);
  walking = true;
  setPartyButton();
  worldMap.walkTo(zoneIndex, nodeIndex, () => {
    walking = false;
    campaign.at = next;
    saveCampaign(localStorage, campaign);
    const story = next === target && isNodeAvailable(campaign, zoneIndex, nodeIndex);
    const proceed = () => {
      if (next !== target) travel(target);
      else if (story) startBattle();
      else setPartyButton();
    };
    // 스토리 전투 자리에서는 따로 만나지 않는다
    if (story || from === target || Math.random() >= CONFIG.campaign.encounterChance) { proceed(); return; }
    const skirmish = skirmishAt(campaign, next, averageLevel(campaign));
    walking = true;
    setPartyButton();
    showChoice(`${getZone(skirmish.zoneIndex).name}에서 적(Lv.${skirmish.level})과 마주쳤다.`, ['싸운다', '피한다'], (i) => {
      walking = false;
      if (i === 0) startSkirmish(skirmish);
      else proceed();
    });
  });
}

function startSkirmish(skirmish) {
  mode = 'battle';
  worldMap.hide();
  setPartyButton();
  const seed = Math.floor(Math.random() * 1e6);
  const state = setupBattle(campaign, makeRng(seed), seed, { easy: getSettings().easyMode, skirmish });
  curNode = null;
  showBattlefield(state, -1);
}

function showBattlefield(state, eventZone) {
  scene.setView(CONFIG.camera.offset);
  camCtl.fitToMap(state.grid.w, state.grid.h);
  camCtl.frameUnits(state.units.filter((u) => u.team === 'player').map((u) => ({ x: u.x, y: u.y })));
  curState = state;
  lastPhase = state.phase;
  battle = createBattle({ scene, camera, canvas, state, hudRoot, onEnd, zoneIndex: eventZone, onFocus: (x, y) => camCtl.ensureVisible(x, y), deferEvents: true, talk });
  playBattleMusic(state.zoneIndex);
}

function endSkirmish(winner) {
  const before = new Map((campaign.roster ?? []).map((e) => [e.id, e.level ?? 1]));
  if (winner !== 'player') {
    showResult({ title: '후퇴', lines: ['파티가 밀려나 길로 돌아왔다.'], buttons: [{ label: '월드맵', onClick: enterWorld }] });
    return;
  }
  campaign.roster = collectRoster(curState.units);
  campaign.battles += 1;
  const lines = [];
  for (const u of curState.units) {
    if (u.team !== 'player' || u.npc) continue;
    const old = before.get(u.id) ?? 1;
    if (u.level > old) lines.push(`${u.name} Lv.${old} → ${u.level}`);
  }
  // 가끔 그 권역의 물건을 줍는다
  if (curState.rng() < 0.25) {
    const item = pickLoot(curState.zoneIndex, false, curState.rng);
    campaign.inventory = campaign.inventory || [];
    campaign.inventory.push(item.id);
    lines.push(`${item.name}을(를) 주웠다.`);
  }
  saveCampaign(localStorage, campaign);
  showResult({ title: '승리', lines: [...lines, ...(curState.news ?? [])], buttons: [{ label: '월드맵', onClick: enterWorld }] });
}

// 이긴 전장은 대화가 끝날 때까지 남겨 둔다
function closeBattle() {
  hudRoot.style.display = '';
  if (!battle) return;
  battle.dispose();
  battle = null;
}

function enterWorld() {
  closeBattle();
  mode = 'world';
  campaign.endless = false;
  walking = false;
  worldMap.show(campaign);
  playZoneMusic(campaign.zoneIndex);
  scene.setView(CONFIG.camera.worldOffset);
  camCtl.frame({ x: 1, z: 1 }, WORLD_POINTS, CONFIG.camera.worldOffset);
  setPartyButton();
}

// 대사에서는 이름으로 부르지만 전장에서는 병종 이름인 보스
const SPEAKER_CLASS = { '카스파르': 'ash_knight', '하이른': 'ash_lord' };
function findMesh(idOrName) {
  const u = curState?.units.find((v) => v.charId === idOrName || v.name === idOrName
    || (v.team === 'enemy' && v.alive && v.classId === SPEAKER_CLASS[idOrName]));
  return u ? battle?.view?.meshes?.get(u.id) ?? null : null;
}
// 전투에 없는 화자(파티 이탈·사망자, NPC)를 대화용으로 잠깐 세운다 (전투 상태와 무관한 연출용 모델)
const NPC_ACTORS = {
  '피난민': { classId: 'refugee' }, '피난민 소년': { classId: 'refugee' },
  '사냥꾼': { classId: 'archer', modelId: 'hunter' }, '오르넬': { classId: 'mage' }, '오르넬의 유령': { classId: 'mage' },
  '카스파르': { classId: 'ash_knight', team: 'enemy' }, '하이른': { classId: 'ash_lord', team: 'enemy' },
  '도만': { classId: 'ogre', team: 'enemy' }, '마사': { classId: 'ogre', team: 'enemy' }, '그렌': { classId: 'ogre', team: 'enemy' },
};
function spawnActor(speaker) {
  const ch = Object.values(CHARACTERS).find((c) => c.name === speaker);
  const npc = NPC_ACTORS[speaker];
  let unit;
  if (ch) unit = { id: 'actor:' + ch.id, charId: ch.id, classId: JOBS[ch.startJob]?.classId, jobId: ch.startJob, team: 'player', alive: true, acted: false };
  else if (npc) unit = { id: 'actor:' + speaker, classId: npc.classId, modelId: npc.modelId, team: npc.team ?? 'player', alive: true, acted: false };
  else return null;
  const group = createUnitMesh(unit);
  const ring = group.getObjectByName('readyRing');
  if (ring) ring.visible = false;
  if (npc?.scale) group.scale.multiplyScalar(npc.scale);
  scene.scene.add(group);
  return { group, dispose: () => scene.scene.remove(group) };
}
function talk(lines, done) {
  let saved = null;
  const meshes = battle?.view?.meshes;
  if (!meshes || meshes.size === 0) { showDialogue(lines, done); return; }
  try {
    showSceneTalk(lines, done, {
      findMesh,
      spawnActor,
      spot: (speaker) => {
        const u = curState?.units.find((v) => !v.alive && (v.name === speaker
          || (v.team === 'enemy' && v.classId === SPEAKER_CLASS[speaker])));
        return u ? { x: u.x, y: u.y } : null;
      },
      // 전투가 끝난 뒤의 대화는 곧바로 화면이 바뀌므로 불려온 인물을 남기지 않는다
      instantExit: !!curState?.winner,
      bystanders: () => (curState?.units ?? []).filter((u) => u.alive && u.team === 'player')
        .map((u) => battle?.view?.meshes?.get(u.id)).filter((m) => m && m.visible !== false),
      grid: curState?.grid,
      occupied: (x, y) => !!curState?.units.some((u) => u.alive && u.x === x && u.y === y),
      anchorHint: (speaker) => {
        const ch = Object.values(CHARACTERS).find((c) => c.name === speaker);
        const team = ch ? 'player' : (NPC_ACTORS[speaker]?.team ?? 'player');
        const us = (curState?.units ?? []).filter((u) => u.alive && u.team === team);
        if (!us.length) return null;
        const cx = us.reduce((s, u) => s + u.x, 0) / us.length;
        const cy = us.reduce((s, u) => s + u.y, 0) / us.length;
        us.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
        return { x: us[0].x, y: us[0].y };
      },
      focus: (x, y) => camCtl.ensureVisible(x, y),
      begin: () => { const t = scene.getTarget(); saved = { x: t.x, z: t.z }; },
      restore: () => { if (saved) camCtl.focusOn(saved.x / CONFIG.TILE, saved.z / CONFIG.TILE, 0.5); },
    });
  } catch {
    showDialogue(lines, done);
  }
}
function playPartyEvents(campaign, zoneIndex, when, done) {
  if (!Array.isArray(campaign.party)) { done(); return; }
  const evs = eventsAt(campaign, zoneIndex, when);
  let i = 0;
  const next = () => {
    if (i >= evs.length) { done(); return; }
    const ev = evs[i++];
    let lines = PARTY_STORY[ev.id] ?? [];
    if (ev.type === 'grant' && !(getPool(campaign.flags) || []).includes(ev.jobId)) {
      lines = [...lines, { speaker: '내레이션', text: '새 직업을 쓸 수 있다: ' + (JOBS[ev.jobId]?.name ?? ev.jobId) }];
    }
    talk(lines, () => {
      applyEvent(campaign, ev);
      saveCampaign(localStorage, campaign);
      next();
    });
  };
  next();
}

function startBattle() {
  mode = 'battle';
  worldMap.hide();
  setPartyButton();
  const seed = Math.floor(Math.random() * 1e6);
  const rng = makeRng(seed);
  const node = campaign.endless ? null : getCurrentNode(campaign);
  const joins = node ? applyStartEvents(campaign, node.zoneIndex) : [];
  const state = setupBattle(campaign, rng, seed, { easy: getSettings().easyMode });
  let lines = [];
  if (!campaign.endless) {
    curNode = node;
    const zs = ZONE_STORY[node.zoneIndex];
    lines = [
      ...(node.nodeIndex === 0 ? visibleLines(zs?.intro ?? getZoneIntro(node.zoneIndex), campaign) : []),
      ...visibleLines(node.nodeType === 'boss' ? (zs?.bossIntro ?? getBossIntro(node.zoneIndex)) : [], campaign),
      ...visibleLines(node.nodeType !== 'boss' && zs ? (zs.preBattle[node.nodeIndex] ?? []) : [], campaign),
    ];
  } else if (state.curse) {
    lines = [{ speaker: '내레이션', text: state.curse.name }, { text: state.curse.desc }];
  }
  // 대사 뒤에 빈 화면이 보이지 않도록 전장을 먼저 만든다 (대사 중 클릭은 컨트롤러가 무시)
  showBattlefield(state, state.zoneIndex);
  // 전투 시작 대사는 합류·도입 장면이 끝난 뒤에 띄운다 (겹침 방지)
  const playIntroLines = () => { talk(lines, () => battle?.playEvents()); };
  let i = 0;
  const playJoins = () => {
    if (i < joins.length) { talk(PARTY_STORY[joins[i++].id] ?? [], playJoins); return; }
    if (joins.length) saveCampaign(localStorage, campaign);
    playIntroLines();
  };
  playJoins();
}

function pickLoot(zoneIndex, isBoss, rng) {
  const rarity = isBoss || zoneIndex >= 4 ? 'epic' : zoneIndex >= 3 ? 'rare' : 'common';
  const pool = ITEMS.filter((it) => it.rarity === rarity);
  return pool[Math.floor((rng || Math.random)() * pool.length)] ?? pool[0];
}

function offerQuest(quest) {
  showChoice(quest.ask, ['간다', '지금은 안 간다'], (i) => {
    if (i !== 0) return;
    mode = 'battle';
    worldMap.hide();
    setPartyButton();
    const seed = Math.floor(Math.random() * 1e6);
    const state = setupBattle(campaign, makeRng(seed), seed, { easy: getSettings().easyMode, quest: quest.id });
    curNode = null;
    showBattlefield(state, -1);
    talk(quest.intro, () => {});
  });
}

function endQuest(winner) {
  const quest = getQuest(curState.quest);
  if (winner !== 'player') {
    showResult({ title: '후퇴', lines: [quest.lost], buttons: [{ label: '월드맵', onClick: enterWorld }] });
    return;
  }
  campaign.roster = collectRoster(curState.units);
  const lines = [];
  if (quest.id === 'village') {
    rejoinKael(campaign, true);
    lines.push('카엘이 돌아왔다.');
  }
  campaign.flags ??= {};
  campaign.flags.quests = { ...campaign.flags.quests, [quest.id]: true };
  if (quest.reward) {
    campaign.inventory = campaign.inventory || [];
    campaign.inventory.push(quest.reward);
    lines.push(`${getItem(quest.reward).name}을(를) 얻었다.`);
  }
  saveCampaign(localStorage, campaign);
  talk(quest.win ?? PARTY_STORY.kael_rescue, () => {
    closeBattle();
    showResult({ title: '승리', lines: [...lines, ...(curState.news ?? [])], buttons: [{ label: '월드맵', onClick: enterWorld }] });
  });
}

function onEnd(winner) {
  // 이긴 스토리·외전 전투는 전장 위에서 대화한 뒤에 닫는다
  const talkAfter = winner === 'player' && (curState.quest || (!curState.skirmish && !campaign.endless));
  if (talkAfter) hudRoot.style.display = 'none';
  else closeBattle();
  if (curState.quest) { endQuest(winner); return; }
  if (curState.skirmish) { endSkirmish(winner); return; }
  if (campaign.endless) {
    if (winner === 'player') {
      const zoneIndex = campaign.depth % 5;
      const isBoss = (campaign.depth + 1) % CONFIG.campaign.endless.bossEvery === 0;
      const lootId = pickLoot(zoneIndex, isBoss, curState.rng).id;
      campaign.inventory = campaign.inventory || [];
      campaign.inventory.push(lootId);
      campaign.roster = collectRoster(curState.units);
      completeEndless(campaign);
      campaign.relics = campaign.relics || [];
      saveCampaign(localStorage, campaign);
      const choices = rollRelicChoices(curState.rng, campaign.relics).map(getRelic);
      showRelicChoice(choices, (relic) => {
        campaign.relics.push(relic.id);
        saveCampaign(localStorage, campaign);
        startBattle();
      });
    } else {
      showResult({
        title: '회랑 종료',
        lines: ['도달 깊이: ' + campaign.depth],
        buttons: [
          { label: '다시 도전', onClick: () => { campaign.depth = 0; saveCampaign(localStorage, campaign); startBattle(); } },
          { label: '월드맵', onClick: enterWorld },
        ],
      });
    }
    return;
  }
  if (winner === 'player') {
    const isBoss = curNode?.nodeType === 'boss';
    const normalFlow = () => showLootChoice(rollLoot(curNode?.zoneIndex ?? 0, isBoss, curState.rng, 3, curState.units), (lootId) => {
      const loot = [lootId];
      campaign.inventory = campaign.inventory || [];
      campaign.inventory.push(lootId);
      campaign.roster = collectRoster(curState.units);
      const won = getCurrentNode(campaign);
      campaign.at = nodeIndexOf(won.zoneIndex, won.nodeIndex);
      const r = completeNode(campaign);
      // 대장간 전투에 합류한(또는 합류하기 전에 이긴) 카엘을 파티에 되돌린다
      const lateKael = curState.drain && curState.ally ? PARTY_STORY.kael_drain : [];
      if (curState.drain) rejoinKael(campaign, false);
      saveCampaign(localStorage, campaign);
      if (r.campaignCleared) {
        // 마지막 보스의 말을 듣고 나서 선택한다
        talk(visibleLines(ZONE_STORY[curNode.zoneIndex]?.bossDefeat ?? [], campaign), () => {
        closeBattle();
        showChoice(FINAL_CHOICE.prompt, FINAL_CHOICE.options.map((o) => o.label), (i) => {
          const choice = FINAL_CHOICE.options[i].id;
          campaign.ending = choice;
          saveCampaign(localStorage, campaign);
          const ending = [...(choice === 'relight' ? ENDING_RELIGHT : ENDING_EXTINGUISH), ...getEnding(campaign, choice)];
          showDialogue(ending, () => showResult({
            title: '1차 엔딩',
            lines: [choice === 'relight' ? '불씨를 이었다. 잿빛 서약이 지켜졌다.' : '불꽃을 껐다. 기억이 돌아왔다.'],
            loot,
            buttons: [{ label: '무한 회랑', onClick: enterWorld }],
          }));
        });
        });
      } else {
        const zs = curNode ? ZONE_STORY[curNode.zoneIndex] : undefined;
        const post = curNode
          ? [...lateKael, ...visibleLines(curNode.nodeType === 'boss' ? (zs?.bossDefeat ?? []) : (zs?.postBattle[curNode.nodeIndex] ?? []), campaign)]
          : undefined;
        const proceed = () => {
          closeBattle();
          const result = () => showResult({
            title: '승리',
            lines: [r.zoneCleared ? '권역을 돌파했다.' : '다음 노드로 진군한다.', ...(curState.news ?? [])],
            loot,
            buttons: [{ label: '월드맵', onClick: enterWorld }],
          });
          // 권역 보스를 쓰러뜨리면 하이른의 기억이 하나 흘러든다
          const memory = r.zoneCleared ? HAIRN_MEMORIES[curNode.zoneIndex] : null;
          if (memory) showDialogue(memory, result); else result();
        };
        const afterPost = () => {
          if (r.zoneCleared) playPartyEvents(campaign, curNode.zoneIndex, 'end', proceed);
          else proceed();
        };
        if (post && post.length) talk(post, afterPost); else afterPost();
      }
    });
    const f = campaign.flags;
    if (isBoss && curNode?.zoneIndex === 3 && f?.seren_betrayed && !f.seren_fate) {
      showChoice('세렌을 어떻게 할까?', ['쓰러뜨린다', '설득한다'], (i) => {
        const fate = i === 0 ? 'slain' : 'spared';
        resolveSerenFate(campaign, fate);
        talk(visibleLines(PARTY_STORY[fate === 'slain' ? 'seren_slain' : 'seren_spared'], campaign), () => {
          saveCampaign(localStorage, campaign);
          normalFlow();
        });
      });
    } else {
      normalFlow();
    }
  } else {
    showDialogue(STORY.defeat, () => showResult({
      title: '패배',
      lines: ['파티가 쓰러졌다.', ...(curState.news ?? [])],
      buttons: [
        { label: '다시 도전', onClick: startBattle },
        { label: '월드맵', onClick: enterWorld },
      ],
    }));
  }
}

canvas.addEventListener('click', (e) => {
  if (mode !== 'world') return;
  const rect = canvas.getBoundingClientRect();
  raycaster.setFromCamera(
    { x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 },
    camera,
  );
  const n = worldMap.pick(raycaster);
  if (walking) return;
  if (n && n.quest) {
    const quest = openQuests(campaign).find((q) => q.id === n.quest);
    if (quest) offerQuest(quest);
  } else if (n && n.endless && campaign.endlessUnlocked) {
    if (!campaign.endless) startEndless(campaign);
    saveCampaign(localStorage, campaign);
    startBattle();
  } else if (n && !n.endless && isNodeVisitable(campaign, n.zoneIndex, n.nodeIndex)) {
    travel(nodeIndexOf(n.zoneIndex, n.nodeIndex));
  }
});

preloadHeroModels();
playTitleMusic();
showTitle({
  hasSave: !!loadCampaign(localStorage),
  onNew: () => {
    clearSave(localStorage);
    campaign = createCampaign();
    campaign.party = initialParty();
    ensurePool(campaign);
    playPrologue();
  },
  onContinue: () => {
    campaign = loadCampaign(localStorage);
    enterWorld();
  },
});

let last = performance.now();
function frame() {
  const now = performance.now();
  const dt = (now - last) / 1000;
  last = now;
  if (battle) { cameraTick(); battle.update(dt); }
  camCtl.update(dt);
  worldMap.update(dt);
  scene.render();
  requestAnimationFrame(frame);
}
frame();
