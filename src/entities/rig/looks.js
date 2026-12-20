import { PARTY_LOOKS } from './looksWarrior.js';
import { RANGER_LOOKS } from './looksRanger.js';
import { CASTER_LOOKS } from './looksCaster.js';
import { ROGUE_LOOKS } from './looksRogue.js';

export const LOOKS = {};
Object.assign(LOOKS, PARTY_LOOKS);
Object.assign(LOOKS, RANGER_LOOKS);
Object.assign(LOOKS, CASTER_LOOKS);
Object.assign(LOOKS, ROGUE_LOOKS);
