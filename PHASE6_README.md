# Likha Studio Phase 6 — Health & Nature
Install on top of the R8 update. Extract this ZIP into the existing LikhaStudio repository, replacing its files. Preserve .git. No build step is necessary.

## Audit and changes
- Existing 19 health/nature mesh layouts were functional but sparse; some different IDs shared nearly the same road, background and vegetation. The waterfall mesh was partially hidden by its rocks; river decks and several benches could overlap other scenery.
- Clinic: ceiling grid and lights, examination bed and private curtain, medical supplies, monitor, wash station, consultation signage and stool.
- Hospital: covered entrance, emergency/outpatient labels, curbs, bollards, vehicle area and existing ambulance.
- Hospital ward: beds, IV fixtures, privacy rails and curtains, bedside monitors, nurse-call sign and sink.
- Hospital corridor: exit door, ward signage, handrails, information board, wheelchair details and tiled floor.
- 15 natural areas: differentiated crop rows, flooded paddies with bunds, hut clusters, textured paths, layered irregular broadleaf crowns, ferns and hedges, garden beds and trellis, child-friendly playground, supported bamboo bridge, bangka with hull and outriggers, visible waterfall sheet, shoreline and water ripples, coastline lighthouse and campsite details.
- 19 locations rendered offline at 1740×1920 and 870×960. No new startup loading; only requested plates are fetched. Existing sky dome, static mesh shadow/reflection material, and low-cost animated overlay system remain. Custom signboard fallback uses reduced mesh detail in preview. Hospital outdoor sky prefetch corrected.
- Story JSON, 58 place IDs, character design, six-second voice demo, music, captions, camera, and 1080×1920 60 FPS capture target preserved.
- Phase6_Health_Nature_Showcase.json is optional: paste its JSON in Add/Paste Story to see all 19 locations (57 seconds). The default demo remains six seconds.

## Limits and verification
Baked backgrounds provide perspective and static reflections; this is not live 3D world simulation. Ripples, waterfall streaks/foam, monitor lights, campfire and butterflies are lightweight animated overlays. Reflections do not include moving actors. Night and weather color are grading, not full live relighting. Real browser playback and MP4 encoding are not measured. Local test logs contain measured frame times and geometry-group counts; groups are authored mesh instances, not necessarily distinct prop types. Phase 7 new locations, Phase 8 props, Phase 9 animals/vehicles/effects, Phase 10 age styles and Phase 11 final docs/testing remain pending.
