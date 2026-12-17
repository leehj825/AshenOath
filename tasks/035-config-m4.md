milestone: M4
Edit `src/config.js` (pure). Add three keys to the CONFIG object (each a nested `Object.freeze`), keeping all existing keys unchanged:
- `torch: { max: 10, sightMin: 3, sightPerTorch: 0.6, campRefill: 4 }`
- `reinforce: { startTurn: 3, perTurn: 0.08, lowTorchBonus: 0.15, lowTorchAt: 3, maxChance: 0.6, maxTotal: 6, classId: 'goblin' }`
- `camp: { perBattle: 2, safeDistance: 6, healRatio: 0.3, riskBonus: 0.2 }`
Update `tests/config.test.js`: add tests `CONFIG.torch.max === 10`, `CONFIG.reinforce.maxTotal === 6`, `CONFIG.camp.perBattle === 2`, and that `CONFIG.camp` is frozen.
Done when `npm test` passes.
