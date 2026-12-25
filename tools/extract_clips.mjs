// usage: node tools/extract_clips.mjs <model_check repo> — writes the motion clips the game uses to src/data/clips.js
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const NAMES = {
  idle: 'idleEase', idleSword: 'idleEase', idleStaff: 'idleEase', run: 'run', slash: 'slash1', slashHeavy: 'gsSlash',
  stab: 'attack1', shoot: 'shoot', cast: 'mgBolt', heal: 'mgHeal', hit: 'impact', die: 'die',
};
const all = (await import(pathToFileURL(resolve(process.argv[2], 'data/anims.js')))).default;
const out = {};
for (const [name, source] of Object.entries(NAMES)) out[name] = all[source];
const json = JSON.stringify(out, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/clips.js', `// 모션 클립 데이터 (자동 생성: tools/extract_clips.mjs, 직접 읽거나 수정하지 말 것)\nexport default ${json};\n`);
console.log(Object.keys(out).join(' '), json.length);
