# Phase 1 R7 — stable rendering
Replaces the live WebGL environment path with offline-rendered 3D backgrounds to avoid driver/shader startup stalls and blank scenery. All 58 previously supported location IDs remain available; the default is only the identical 10-second voice demo in karinderya.

- 58 native GLES renders baked at 1740 × 1920 with a separate 870 × 960 WebP preview each. The camera still pans/zooms the environment and the actor, props, weather and scene motions remain live Canvas layers.
- Six offline sky renders; only current and next environments are loaded. Ordinary playback creates no WebGL context. No runtime shader compilation.
- Custom signboards use the existing CPU-projected geometry so their actual text remains visible. Other lighting/weather is graded from the daytime baked render; this is not full live 3D lighting or arbitrary camera orbit/reflection.
- Display-sized preview: typically 540 × 960, automatically reduced to 405 × 720 if sustained paint cost is high. Export explicitly switches to 1080 × 1920 with full-resolution plates and existing captureStream(60).
- Pagehide stops playback, releases cached plates, and closes audio context on a true unload.
- The original voice file, character graphics, JSON schema and IDs are unchanged. No sample with 58 shots is auto-loaded.
- This is the complete deployable project. Copy/replace the contents in your existing local LikhaStudio repo, preserving .git. Commit and push to main. No separate npm build is required.

## Verification
See PHASE1_R7_TEST_RESULTS.txt. Actual Canvas rendering and local native GLES baking tested; browser-specific playback, physical Chrome reload time and actual encoded MP4 frame rate not measured. Preview FPS is hardware dependent.
