# Likha Studio Animator V3.6

See [V3_README.md](V3_README.md) for current setup, camera IDs, limitations and credits. See [V3_TESTS.txt](V3_TESTS.txt) for the tested scope. The notes below describe earlier versions.

# Likha Studio Animator — Phase 1 R2 Realistic Rendering

Current upgrade: see PHASE1_REALISM_README.md, PHASE5_README.md, PHASE34_README.md, PHASE2_README.md and PHASE1_README.md. The remaining sections are legacy V10 documentation. Current export capture target is 60 FPS, not a measured sustained frame rate.

Built from the V9 modular upgrade of the supplied LikhaStudio V8 source. Your original ZIP and published site have not been changed.

## Run locally
Extract this ZIP, open the LikhaStudio folder, and launch index.html in Chrome/Edge. Alternatively run `python -m http.server 8000` in the folder, then open http://localhost:8000.
No install, API key, manual drawing, or separate GSAP folder is needed. GSAP 3.15.1 is bundled from the existing V8 under vendor/; its original license notice remains intact.

## Vercel
Copy the files INSIDE LikhaStudio into the root of your existing Git repository (leave .git intact; back up your prior project). Use Vercel framework preset Other, no build command, root as output. Commit and push to your connected branch. Check deployment in Vercel.
Example commands after copying the files:
```
git status
git add .
git commit -m "Upgrade LikhaStudio V10 illustrated assets"
git push
```
If Vercel auto-deployment is enabled, inspect the new deployment before sharing. If not, deploy from its project dashboard.

## Workflow
1. Paste scene JSON (single scene object, an array, or a full story with characters and scenes).
2. Click Generate Animation / scrub the timeline.
3. Upload your own voice-over, music and SFX if desired. Voice duration and detected pauses guide the timing; sync is estimated, not precise word alignment.
4. Export. Browser MediaRecorder uses MP4 when supported, WebM otherwise. Resolution is 1080×1920 portrait only; target capture is 60 fps. Keep the tab open.
5. For full dialogue, set `subtitleMode` to `bubble`; use `chunk` (default) or `none`.

## Example
```json
{
  "place": "hospital",
  "weather": "rain",
  "light": "night",
  "seconds": 5,
  "cast": [{
    "name": "Tina",
    "hairStyle": "ponytail",
    "outfit": "nurse_uniform",
    "emotion": "crying",
    "action": "wipe_tears",
    "hold": "handkerchief"
  }],
  "props": [{"type":"hospital_bed","x":110,"y":620,"scale":1.2},"flowers","medicine"],
  "effects": ["rain","lightning"],
  "camera": "push",
  "text": "Naghintay siya sa ospital.",
  "subtitleMode": "bubble"
}
```

Use the catalog JavaScript files as the supported ID reference. Objects support x/y in the internal 540×960 logical coordinate system and scale; animals and vehicles can be strings or objects. Vehicles can use move: "drive". Characters can use bodyWidth and bodyHeight between 0.75 and 1.25 and custom hex skin, hair, shirt and bottom colors. A named character's global profile can be overridden per scene. Original V8 renderer and black stick limbs are preserved. Some new backgrounds and props use shared procedural templates; IDs do not represent hand-painted unique assets. New emotion names include aliases to existing animated expressions. Distinct faces/hair/eyes have procedural vector geometry.

## Verification
Run `node tests/smoke.cjs` (no dependencies). Tests use actual bundled GSAP and engine JavaScript, simulated DOM/Canvas, and cover startup, frame generation calls, registered background IDs, new props, animals, vehicles, effects, hair and clothing presets, and rejection of invalid location IDs. The supplied 74-shot V8 story also passed the parser and a representative frame-call test. Actual offscreen Canvas pixel rendering passed for all 58 location IDs and 86 prop IDs, including preview scenes. Browser MediaRecorder export verification remains pending because local Chromium's executable was missing. This is an illustrated refresh, not the completed thousand-asset target. No new audio or copyrighted reference art is included.

## V10 illustrated refresh
V10 keeps the original static website UI, GSAP 3.15.1, existing scene IDs and the voice/music/SFX workflow. It introduces a new portrait renderer (engine/faces.js), six reusable starting profiles (assets/characters/presets.js), painted-look scene art (engine/art-direction.js), and more descriptive prop silhouettes (engine/prop-art.js). All designs are original. The style is simplified hand-drawn-inspired cartoon with slim black limbs, not an exact recreation of a third-party reel.

New character fields: `preset` accepts `binata`, `dalaga`, `tatay`, `nanay`, `lolo`, `lola`. You can override hairStyle, faceShape, eyes, skin, hair, top, outfit, and ageStyle (young_adult, adult, senior). Use the included Character_Presets_Example.json to see all six.

The hospital, hospital ward, hospital corridor, garden, sari-sari and closed shop have individually revised backdrop layouts. Other existing backgrounds get a subtle common baked texture and shading; they are not all individually redrawn. Refined prop artwork includes medical items, flowers, tools, bags, camera, radio and more. Most remaining props are still legacy procedural artwork. Animal and vehicle bodies have improved shading in applicable categories, with existing motion retained. The original asset target counts remain outstanding.

Visual validation: tests/render.cjs uses real offscreen Canvas pixels with the optional development-only @napi-rs/canvas package. It renders 1080×1920 frames from actual engine code and GSAP. Browser playback/audio/export still needs device-level verification; this is not a real-time browser MediaRecorder test. To run the browser-free smoke test: node tests/smoke.cjs. To run the actual render harness if you have installed @napi-rs/canvas in a separate development setup: node tests/render.cjs rendered Character_Presets_Example.json.

## Phase 1 R3 Cinematic rendering
All 58 legacy places now route to authored 3D mesh backgrounds; the GPU foundation adds material-specific PBR-style shading, filtered shadows, world-space grain and planar reflections for water/wet roads. See PHASE1_R3_README.md and PHASE1_R3_TEST_RESULTS.txt for implementation and limitations. Approved character artwork/audio/export settings remain unchanged.

## Phase 1 R4 — contextual placement
See [PHASE1_R4_LAYOUT_README.md](PHASE1_R4_LAYOUT_README.md) for the placement fixes and test scope.

## Phase 1 R5 — fast reload
See [PHASE1_R5_PERFORMANCE_README.md](PHASE1_R5_PERFORMANCE_README.md) for startup, adaptive preview and benchmark scope.

## Phase 1 R6 — Short voice demo
See [PHASE1_R6_SHORT_DEMO_README.md](PHASE1_R6_SHORT_DEMO_README.md).
