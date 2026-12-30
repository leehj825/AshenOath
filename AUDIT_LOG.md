# AUDIT_LOG

- 203d-landmarks-a verified
- 202f-world-props verified: new src/map/worldProps.js (mulberry32 PRNG, 5 props-<id> sub-groups ≥25 meshes each) wired into worldMap.js; accept5 worldProps + worldWalk + vitest (271) pass.
- 199g-save-compat verified: pre-M18 saves lacking jp/mastered/subSkills/owned/jobLog load safely.
  applyRoster skips missing fields (no throw) and preserves level via `entry.level ?? unit.level`;
  all consumers guard with `?? []`/`?.`, so no level/job reset. accept5 saveCompat + playthrough pass.
199h-full-playthrough verified
goblin-head-boxes verified
shield-guard-head-box verified: replaced closed-helmet sphere with box in shieldGuardGear; headBoxB2 + playthrough pass.
200e3-head-boss verified: replaced ash_knight closed-helmet sphere with box (1.3×1.5×1.3 of headR); headBoxB3 + playthrough pass.
200e-head-priest verified: replaced necromancer skull sphere with box (0.19×0.2×0.16) in necromancerGear; headBoxB4 + headVariety + playthrough pass.
201c1-cam-mouse verified
201c2-cam-touch verified
201d3-decor-crypt verified
201e-decor-b verified
201f-atmosphere verified: createAtmosphere takes size {w,h}, full-map ember + falling ash layers, evening-mood warmth + DirectionalLight traverse, dispose clears both; battleView passes grid dims. atmoScale + playthrough pass.
201g2-map-trim verified
201g2-map-trim verified (re-confirmed: tileTrim rim, 6 VARIANTS hue shifts, water top plate, geoCache+disposables; check 0 problems)
201h1-map-config verified
201h3-map-tests verified
201i-unit-scale verified: CONFIG.unitScale=0.65 applied to baseScale (unitMesh.js) and all unit-relative body-height offsets in effects.js (floatText +1.2, burst +0.5, slash +0.7, sparks +0.7, projectile +0.5); ground-anchored effects (chant marker +0.15, dust +0.1, explosion ring +0.1) left unscaled; readyRing auto-scales as group child. unitScale + readyRing + playthrough pass (0 problems).
201m-full-check verified
202e-world-terrain verified: worldTerrain.js builds 5 zone strips (11 meshes each) + worldSkirt 4 tapered slabs; worldMap.js thin base slab + buildWorldTerrain() in build(); worldTerrain + worldWalk + 271 vitest pass.
203a-island-height verified
203b-island-voxels verified: buildWorldIsland() added to worldIsland.js (two InstancedMeshes islandTop 0.15 slab + islandBody tapered column, zone/beach/back-ridge colours + deterministic speckle, nested under worldTerrain group); worldMap.js now imports/calls buildWorldIsland (worldTerrain.js unused); worldIsland + worldIslandH + worldTerrain + 271 vitest pass.
203e-landmarks-b verified: landmark-crypt and landmark-fortress added to worldLandmarks.js (>=25 meshes each, footprint <=2x2, base y from islandHeight, at x=zoneX+1.6 z=-1.6); cyl/ebox helpers added; worldLandB + worldLandA + 271 vitest pass.
203f-landmarks-c verified
203g-lava-stairs verified: buildWorldFeatures() added to worldFeatures.js (worldLava winding river 12 emissive boxes + bank rocks + throne-zone crack strip = 45 meshes; worldStairs two 4-step staircases = 32 meshes, step tops follow islandHeight); worldMap.js imports + calls buildWorldFeatures after buildWorldLandmarks. worldLava + 271 vitest pass.
203j-node-glow verified
203l-world-final verified
206a-boss-zone12 verified
206g-full-playthrough verified
211a verified
211c verified
- 211d verified

212c2a done
212c2b done
212c2c done
