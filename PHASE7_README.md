# Likha Studio Phase 7 — New locations
Install over Phase 6 / R8 by extracting this update into the existing LikhaStudio repository. Replace matching files; keep .git. No build step is needed for the website.

## Changes
- Registered cemetery, airport and underwater, bringing the total from 58 to 61 place IDs. Original IDs and story JSON schema remain unchanged.
- Cemetery: central stone walkway, anonymous grave markers and plinths, candles, vases on graves, planted boundaries and memorial gate. Candle flicker at night.
- Airport: volumetric ceiling and pillars, window frames, apron and original unbranded aircraft silhouette, check-in counters, signboards, luggage, stanchions and seats; a subtle status light.
- Underwater: sand, reef rocks, multiple coral forms, sponges, kelp, shells, fish shoal and bubbles, soft surface-ray overlay. No outdoor sky. Showcase uses narrator-only framing.
- All three locations have 1740×1920 and 870×960 environment plates. Normal playback uses the existing lazy-loaded, bounded cache rather than live WebGL. Preview and export resolution management is unchanged. New location ambient presets reuse existing water/nature sound effects; no new soundtrack.
- Original six-second voice demo remains the only startup sample. To inspect the new places, manually paste Phase7_New_Locations_Showcase.json in Add/Paste Story.
- prompts/MASTER-PROMPT.md and ASSET_IDS.txt include the three new IDs. No additional holdable props, animals, vehicles or actions have been registered in this phase.

## Validation and limits
Actual local native shader rendering and offscreen Canvas test passed for all three new places; see PHASE7_TEST_RESULTS.txt. All 61 locations have both baked assets. Existing library and beach scenes rendered. This is not a full live 3D simulator, true underwater physics, or path tracing. Night and weather grading reuse the existing renderer; not every light/weather/action combination was tested. 1080×1920 frames tested, but actual MP4 encoding and 60 FPS on the deployed website remain unverified. The object-group counts include repeated authored meshes, not unique prop types. Phase 8 props and subsequent phases remain pending.
