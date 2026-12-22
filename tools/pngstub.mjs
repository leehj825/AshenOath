// node --import ./tools/pngstub.mjs ... : lets node import vite-style .png assets (returns a dummy URL string)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function load(url, ctx, next) {
  if (url.endsWith('.png')) return { format: 'module', source: 'export default "stub.png";', shortCircuit: true };
  return next(url, ctx);
}`), import.meta.url);
