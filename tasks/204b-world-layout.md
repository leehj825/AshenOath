milestone: M24
check: node tools/accept5.mjs worldLayout && node tools/accept5.mjs worldNodes && node tools/accept5.mjs worldBanners && npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Part 1/6 of the 2D world layout (reference: shots/Worldmap_reference.jpg — zones are scattered in 2D, not in one row). Until now node positions were a straight row: x = -9.6 + zi*4.8, z = -2.4 + ni*2.4. Replace that with one shared layout module.
1. Create NEW file src/map/worldLayout.js (pure, no THREE import). Export:
   - NODE_POSITIONS: [zi][ni] -> [x, z], EXACTLY these values:
     zone0 ashfield:  [-11.8,3.2], [-9.6,3.4], [-9.0,1.0]
     zone1 thornwood: [-10.8,-1.6], [-8.4,-3.0], [-6.2,-4.6]
     zone2 crypt:     [-3.4,-4.4], [-1.0,-3.0], [0.8,-4.6]
     zone3 fortress:  [2.6,-1.2], [4.8,0.8], [7.0,2.4]
     zone4 throne:    [9.4,0.6], [11.0,-1.8], [9.6,-4.2]
   - ZONE_CENTERS: [zi] -> [x, z] = the mean of that zone's 3 node positions.
   - LANDMARK_POS: [zi] -> [x, z] = [-12.8,0.4], [-12.4,-4.8], [-2.4,-7.0], [6.4,-3.0], [12.4,-4.6]
   - BANNER_POS: [zi] -> [x, z] = [-10.1,-0.6], [-8.6,-6.0], [0.8,-6.4], [3.8,-3.0], [9.6,-6.4]
   - NODE_FLAT_R = 1.1 (radius around each node where the ground is flat, used by a later task).
   - functions nodePosition(zi, ni) -> [x, z], zoneCenter(zi) -> [x, z], landmarkPosition(zi) -> [x, z], bannerPosition(zi) -> [x, z] (all return copies or frozen arrays).
2. Edit ONLY src/map/worldMap.js (grep for 'zx', '-9.6', 'makeNode(', 'makeLabel', 'makeBanner' in build(); read only that range with offset/limit, do not read the whole file): import { nodePosition, bannerPosition } from './worldLayout.js'. In build(), place node (zi, ni) at nodePosition(zi, ni) (x, z) instead of (zx, -2.4 + ni*2.4). Place the zone label sprite and the banner at bannerPosition(zi) (x, height 1.6 as before, z) instead of (zx, 1.6, -3.6). Roads already follow the node positions. Keep the endless node, party anchor, picking and everything else unchanged. Do not touch any other file.
If nothing needs fixing, make ONE tiny harmless edit: append the line "204b-world-layout verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
