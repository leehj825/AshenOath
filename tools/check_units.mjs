// usage: node tools/check_units.mjs <classId...> — each model must build and use several colours
import { createUnitMesh } from '../src/entities/unitMesh.js';

for (const classId of process.argv.slice(2)) {
  const group = createUnitMesh({ id: classId, classId, team: 'enemy' });
  const colours = new Set();
  group.traverse((o) => { if (o.material?.color) colours.add(o.material.color.getHex()); });
  if (colours.size < 4) throw new Error(`${classId}: only ${colours.size} colours`);
}
console.log('units ok');
