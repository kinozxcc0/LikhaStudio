# Likha Studio Animator — Phase 1
## Scope and source audit
The attachment is the existing production **Canvas 2D / GSAP** project, not the separate native WebGL 3D prototype. The following are observations from its actual files, not assumptions about the deployed site.

| Area | Found in original ZIP | Gap / next work |
|---|---|---|
| Renderer | Canvas 2D, 1080×1920, cached background plates, parallax transforms, GSAP timeline | Full 3D geometry, true 3D camera and depth buffering absent. Phase 1 adds a native WebGL sky sphere, but the rest of the existing world remains Canvas 2.5D. |
| Locations | 58 accepted IDs (all listed existing location IDs) | Many share generic street/field/water/hall/lab interior art. The twelve genuinely useful objects / layered depth per location rule is not yet implemented or verified. Phases 2–7. |
| Props | 86 entries in `objects`, plus accepted `table` and `chair` = 88 scene prop IDs | Some generic tool and medical drawings share silhouettes. No item-by-item placement/geometry validation. 12 newly requested props pending Phase 8. |
| Animals | 12 IDs | Shared drawing patterns; natural species-specific motion and scale not verified, Phase 9. |
| Vehicles | 10 IDs | Shared artwork / simplified vehicle geometry, Phase 9. |
| Effects | 14 IDs; 6 weather values | ID handling exists; effects quality, transitions and physical correctness pending Phase 9. |
| Characters | 6 legacy starting presets, 12 clothing presets, 17 hairstyles, 9 face shapes, 8 eye IDs | Approved 24 original designs were absent; added as optional namespaced presets in this phase. `ageStyle: child, teen` and expanded age-specific proportions still pending Phase 10. |
| Actions & camera | 37 action IDs including text_phone and sit_laugh, 13 camera IDs plus character name focus | ID availability not equal to visual QA; every action rendering exercised for newly added approved characters, precision of all poses/prop grips/head framing not certified. |
| Audio & captions | Existing voice upload/alignment, timed caption cues, chunk/bubble modes, two supplied soundtrack assets and built-in audio cues | ElevenLabs audio sync on newly supplied narration not revalidated; original voice/music/SFX/caption implementation untouched. |
| Export | MP4 when supported, WebM fallback, 1080×1920 canvas, **captureStream(30)** | Corrected target request to 60 FPS. Real MediaRecorder output and achievable sustained 60 FPS not tested in browser. |
| Documentation | README, ASSET_IDS, tests | No MASTER-PROMPT.md or LikhaStudio_SKILL-SHORTS.md in the attachment. Full docs update Phase 11. |

## Phase 1 changes
- Procedural native WebGL inward-facing sphere. Camera translation cancels; angular view updates using existing camera pan/tilt. No external image or texture download. The shader has five time-of-day palettes and six weather presets, 3 moving cloud noise layers and sun/moon/stars. Sphere drawn on separate low-resolution canvas (480×854) and composited onto existing 1080×1920 export canvas. Uses 20-Hz time buckets for sky redraws; the character timeline is separate. Canvas gradient/cloud fallback when WebGL fails.
- Existing sky foliage moved to edges to expose more of the sky; far plate has horizon-colour haze for rain, storm and fog, and contact shadows are soft with left/right direction determined by the sun/moon side. Scene tint is a Canvas light approximation, not physically based 3D illumination.
- Existing indoor rooms stay opaque; sky appears inside existing window artwork with weather/time palette. Weather rain is no longer drawn over indoors from the weather flag; explicitly requested effects remain possible. Window skies are baked (not animated); actual dynamic sky geometry inside windows is deferred to the next environment phases.
- Added the 24 approved vector clothing designs with original oblong torso, circular head, bare stick arms and legs, collars, stitching, patterns, no scarf. Vector artwork ported from the approved prototype; no raster reference dependency. Existing characters/presets remain functional. All current gesture IDs render on approved characters; finer interaction refinement remains for later phases.
- Updated export request from 30 to 60 FPS, without changing voice, subtitle, music or SFX source files.

## Select an approved character
The original character format is unchanged. Add a preset to a character in the characters map or cast:
```json
{
  "title": "Approved character test",
  "characters": {
    "Gabriel": {"preset": "ls_student_male"},
    "Elena": {"preset": "ls_student_female"}
  },
  "scenes": [
    {
      "place": "baryo",
      "light": "afternoon",
      "weather": "clear",
      "cast": [
        {"name": "Gabriel", "action": "talk"},
        {"name": "Elena", "action": "idle"}
      ],
      "speaker": "Gabriel",
      "text": "Magandang hapon!",
      "camera": "wide",
      "seconds": 3
    }
  ]
}
```
Available new IDs:
- `ls_casual_male`
- `ls_curly_male`
- `ls_tank_sample`
- `ls_basic_tee`
- `ls_businessman`
- `ls_cook`
- `ls_delivery_rider`
- `ls_teacher`
- `ls_nurse`
- `ls_student_male`
- `ls_student_female`
- `ls_mom_casual`
- `ls_bob_female`
- `ls_ponytail_female`
- `ls_lolo`
- `ls_senior_man`
- `ls_grandpa_formal`
- `ls_grandpa_farmer`
- `ls_lola`
- `ls_senior_woman`
- `ls_grandma_casual`
- `ls_boy`
- `ls_girl`
- `ls_baby_onesie`

Open `Approved_Character_Showcase.json` in Add/Paste Story to see all 24. The older IDs, including lolo and lola, are untouched; choose ls_lolo or ls_lola to get the approved versions instead.

## Tests and limitations
- Syntax check all engine scripts, original test suite, actual offscreen Canvas raster test for all 30 combinations of light/weather, all 24 approved presets, all 37 approved action IDs and 14 camera choices including named focus.
- Actual EGL/GLES compilation and rendering of the same WebGL shader for day, dawn, night and storm; full pixel coverage checked. This tests shader/geometry on a native GLES backend, not the in-browser WebGL bridge.
- Original 94-shot story JSON loaded successfully; one middle frame rendered. No claim that every shot has been visually audited.
- Current local Chromium binary unavailable, so browser MediaRecorder, live Vercel deployment, browser GPU integration, audio end-to-end and sustained FPS are **not tested**. No external API or account is required for Phase 1.
- The user requested phased approval. Phase 2 starts only after explicit OK. Scene-specific mesh geometry, traffic, place props, content completeness and new places do not count as completed here.

## Install
Extract the ZIP over a **backup** of the current LikhaStudio project, preserving your own .git, .env.local and .vercel configuration. No dependencies were added to the browser app. Open index.html (or use your existing Vercel static deployment); load an old story or the new approved showcase. The ZIP contains full updated files rather than diffs. Private environment and Git metadata excluded intentionally.

Run original mock regression with Node:
```
node tests/smoke.cjs
```
For the actual Canvas sweep install @napi-rs/canvas separately as a development-only tool, then:
```
node tests/phase1.cjs
```
For optional shader test, Linux with Python, numpy, Pillow, Mesa EGL/GLES:
```
python tests/phase1_sky_gl.py
```
