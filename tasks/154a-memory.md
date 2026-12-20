milestone: M13
check: node tools/accept2.mjs memory
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY the pure file `src/core/memory.js`.
`export const MEMORIES`: object with keys p1..p6, each an array of 3 short Korean memory names (p1 warrior, p2 dwarf, p3 archer, p4 mage, p5 cleric, p6 rogue).
`export function canBurn(unit)`: player team, alive, not acted, not unit.burnUsed, (unit.burned ?? 0) < 3.
`export function burnMemory(state, unit)`: if !canBurn return { ok: false }. Every alive enemy-team unit within manhattan 3 takes 10 + unit.level damage (ignores defense; hp floor 0; alive=false and chant=null at 0). Then unit.burned = (unit.burned ?? 0) + 1, unit.burnUsed = true, unit.acted = true, unit.maxHp -= 3, unit.hp = min(hp, maxHp). Push to state.log: `${unit.name}: '${MEMORIES[unit.id]?.[unit.burned - 1] ?? '기억'}'을(를) 태웠다`. Return { ok: true, victims: <count> }.
