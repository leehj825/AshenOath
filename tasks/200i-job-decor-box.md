milestone: M19
check: node tools/accept5.mjs hybridLookA && node tools/accept5.mjs hybridLookB && node tools/accept5.mjs fallenLook && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. Keep every joint name, parent and rest position unchanged so mocap clips still drive the figure.

The job decorations in src/entities/unitMesh.js (switch (unit.jobId) around lines 188-225, read only that range) use torus rings, cones and spheres. Make them blocky like Deepward: replace torus rings with box bands or box trim, sphere gems with small box gems, big cone hats with box-and-cone hoods, and make each job decoration at least 3 meshes with box plates. Keep every job visibly different (the hybridLook checks compare mesh count/colours). Edit ONLY that switch block, adding imports only if needed.
