# Phase 1 R4 — Context-aware scene placement

This update starts from Phase 1 R3. It fixes the scene-layout regressions reported in the Baryo, Terminal, Sari Sari, Kitchen, City and Classroom screenshots, and applies the placement policy to every existing location.

## Placement policy
- No automatic foreground flowerpots, baskets, crates, rocks or other decorative clutter. The existing foreground layer and explicit story props remain supported.
- Street vegetation is restricted to bounded planted ground beyond the pavement/curb. City, alley, terminal and transport stops no longer have scattered grass. Natural settings use dense seeded ground cover outside their footpaths, with a procedural grass material and small mesh blades; flowers remain in deliberately designed gardens or residential arrangements.
- Terminal and jeepney stop do not inject extra cast. Story-defined people remain supported. Vehicles and appropriate environmental details remain.
- Sari-sari, market, house and closed shop have actual 3D walls, gables, roof surfaces, overhang and support posts. Terminal has a roof, beams and structural supports.
- Classroom clock moved to the right of the classroom sign, away from the schedule. Removed generic scattered objects in classrooms and kitchens. Context-specific furniture, shelving, appliances and supplies remain.
- Reduced excessive high-contrast wall/wood texture detail. Sky renderer, character appearance and animation, camera, story format/IDs, audio, captions and exporter files remain unchanged.

## Review in the existing website
Load **All 58 locations** or individual samples. Check the six reported locations and Garden / Forest / Roadside. The archive includes the entire project, not a diff. Replace files inside the local repository without deleting its `.git` directory.

## Test scope
See `PHASE1_R4_LAYOUT_TEST_RESULTS.txt`. Offscreen Canvas and native software GLES tests are not browser/Vercel playback or measured 60 FPS export tests. No production deployment has been performed.
