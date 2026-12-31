# Likha Studio Animator — Phase 10 Advanced Character and Locomotion

Incremental update over Phase 9. Extract at the repository root, overwrite matching files, preserve .git. No runtime package installation. The optional test script uses Node and @napi-rs/canvas.

## What existed / what changed
Phase 9 already animated footsteps and slight root displacement, but characters only faced front (occasionally mirrored). It lacked explicit scene traversal, cross-shot position persistence, directional anatomy and child/teen age overrides.

- Eight views for all 24 approved designs: front, front_right, right, back_right, back, back_left, left, front_left. Front art remains from the approved renderer; side and rear views have separately constructed head, hair, clothing and limb projections rather than only mirroring the face. Orientation interpolates numerically; some silhouette/layer changes remain discrete.
- Actual logical-coordinate movement: from/to, delay, duration, enter/exit, walk/run/walk_talk, carried props, movement-based gait, depth scale, easing, persistent positions within the same location, optional turning and camera tracking.
- Lightweight obstacle detours prepared once for explicitly positioned common floor props and stationary actors. Not an all-environment collision system; baked walls and fixtures are not queried, and multiple moving actors can still intersect.
- Child, teen, young_adult, adult, senior overrides use the same preset, with age-dependent proportion/height and senior gray hair. Existing presets and legacy stories still parse. Legacy non-approved characters using new directional features use an adapted generic approved silhouette with their original colors, hair and clothing category; not exact legacy side-view art.
- Built-in step sounds are reused for walk_talk and explicit motion, with route delay/duration. No audio assets or export parameters changed. No new WebGL context or dependencies.
- Updated master prompt and asset IDs. Optional 36-second Phase10_Locomotion_Showcase.json via Add/Paste Story. The built-in six-second sample and voice remain unchanged.

## Limits / verification
Directional art is 2.5D procedural vector artwork, not mesh rigging. Feet use distance-driven alternating gait, not fully physical inverse kinematics. Extreme speeds/paths may show sliding; inspect story routes. Camera tracking is screen-space, not a 3D orbit. For exact legacy handoffs, keep ordinary front-facing poses; combinations of directional handoff, props and movement require visual review. Rendered 192 view cases, four age cases, movement endpoints and 12 story scenes locally. Re-ran Phase 8/9 regressions. No actual MP4 encoding, deployed website or live-device 60 FPS benchmark in this phase. Phase 11 final testing and documentation remain.
