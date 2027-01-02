// 대화 장면에서 누가 누구를 바라볼지 정한다 (three/DOM 없음)
// objOf(speaker)는 장면에 서 있는 모델(position, rotation.y) 또는 null.

const LISTEN_RANGE = 3.5; // 대사에 없는 동료도 이 거리 안이면 말하는 사람을 본다

const dist = (a, b) => Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z);
const nearest = (from, list) => list.reduce((best, o) => (!best || dist(from, o) < dist(from, best) ? o : best), null);

export function angleTo(from, to) {
  return Math.atan2(to.position.x - from.position.x, to.position.z - from.position.z);
}

// i번째 대사를 하는 동안의 [{ obj, target }] 목록
export function conversationFacing(lines, i, objOf, bystanders = []) {
  const speaker = lines[i]?.speaker;
  const obj = speaker ? objOf(speaker) : null;
  if (!obj) return [];
  // 듣는 사람: 직전에 말한 다른 사람, 없으면 다음에 말할 다른 사람, 그도 없으면 가까운 동료
  const others = [...lines.slice(0, i).reverse(), ...lines.slice(i + 1)]
    .map((l) => (l.speaker && l.speaker !== speaker ? objOf(l.speaker) : null))
    .filter((o) => o && o !== obj);
  const near = bystanders.filter((o) => o !== obj && dist(o, obj) <= LISTEN_RANGE);
  const listener = others[0] ?? nearest(obj, near);
  const out = listener ? [{ obj, target: listener }] : [];
  for (const o of new Set([...others, ...near])) out.push({ obj: o, target: obj });
  return out;
}

// 가까운 쪽으로 조금 돈다. 다 돌았으면 true.
export function turnStep(obj, angle, maxStep) {
  const diff = Math.atan2(Math.sin(angle - obj.rotation.y), Math.cos(angle - obj.rotation.y));
  if (Math.abs(diff) <= maxStep) { obj.rotation.y = angle; return true; }
  obj.rotation.y += Math.sign(diff) * maxStep;
  return false;
}
