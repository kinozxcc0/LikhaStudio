# Likha Studio V3.1–V3.6

Serve the contents of LikhaStudio as a static site over HTTPS or localhost. Use the folder containing index.html as your site root. For a local check run `python -m http.server 8080` there and open http://localhost:8080/. The application requires no package installation. Serve the .bin files as ordinary binary assets without an additional Content-Encoding header. They already contain gzip data.

The default 10-second voice sample stays lightweight. To inspect the new cameras, open LikhaStudio_V3_Camera_Showcase.json, copy its complete contents into Add/Paste Story and apply. This replaces the current story and clears the demo voice. Save work first. The sample includes 31 shots of three seconds each.

## Implementation

1. V3.1 uses an inward Three.js sphere and three world-oriented cloud rings. The common Canvas compositor projects the sky analytically using the camera view, so it can draw the sky without a separate GPU context. The root follows translation only. Cloud positions, light, star flicker and drift use story time. Cloud shapes are procedurally shaded sprites.
2. V3.2 uses quintic glides, timed push and pull moves, compatibility checks for shot transitions and route sampling with look-ahead. The existing timeline stays intact.
3. V3.3 introduces a Three.js perspective stage. Geometry comes from the original location builders through tests/build-meshes.cjs. It loads local compressed meshes and atlases on demand. The rig uses shallow arcs (about 16 degrees either side), off-centre framing, elevation and focal-length changes. Overhead, point of view and shoulder shots are stylized approximations with upright 2.5D actors.
4. V3.4 selects camera IDs from validated scene data. Explicit choices and actor-name lenses take precedence. Earlier JSON fields and original character artwork remain in use.
5. V3.5 layers selective blur, rack focus, atmospheric tint and soft lighting behind captions. Live sets use a cached directional shadow map. Water on eligible sets reflects static geometry with a small mirrored pass and ripple distortion. Stick figures are composited separately and are absent from the mirror. Depth blur uses layers. No path tracing.
6. V3.6 keeps preview and export on one timeline. Two live meshes and up to 32 cloud images are cached. A slow GPU warm-up, frame overruns, software rendering, a missing mesh or lost context can switch the tab to pre-rendered 3D sets. Add `?stage=safe` to force this path. A late mesh is held back during a playing shot. Hardware, resource availability and fallback decisions can change visual detail between runs.

Live perspective is available for orbit, crane, dolly zoom, side/front/rear tracking, low/high angle, overhead, bird_eye, over_shoulder, three_quarter, side_profile and pov. Underwater, custom signs, stories with explicit scene props, animals or vehicles, seated or exchange poses, and the remaining cameras use the existing environment renderer with camera transforms. This preserves the original placement of interactive artwork. Indoor window art stays part of the environment.

## V3.6 camera guide

Keep the existing scene schema. Use one value in the existing `camera` field.

- With `auto`, the director considers explicit movement, speaker, emotion, scene changes and actions. For a chat insert supply `action: "text_phone"` with a complete `phoneMessage` containing `sender` and `text`. Never invent a message. Use `phone` for a call.
- For exact framing set a camera ID or a character's name. Keep cast order and background consistent across dialogue. Use `hardCut: true` only for intentional cuts. Keep existing insert IDs `phone_screen`, `object` and `feet`.
- New motion and focus options include cinematic_push, cinematic_pull, glide_left, glide_right, tracking, side_tracking, front_tracking, rear_tracking, orbit_left, orbit_right, crane_up, crane_down, dolly_zoom, reveal, reaction, rack_focus.
- New framing and angle options include extreme_wide, full_body, medium, medium_close, close_up, extreme_close, over_shoulder, low_angle, high_angle, overhead, bird_eye, three_quarter, side_profile, pov, dutch.
- For a handoff keep both actors in the frame with `wide`. Use `rack_focus` for two people, with the speaker in focus first. Give glides and turns room to finish. A tracking camera needs a moving actor to show actual travel.
- Actors remain 2.5D. High and overhead views are angled. Camera travel varies by scene and graphics capability. Never add renderer settings to story JSON.

## Validation and credits

Run `node tests/v3/mesh.cjs` for the asset audit. Browser cases require Playwright with Chromium installed. Run `node tests/v3/browser.cjs perf` from the site root. Other cases are sky, cam, live, director, lens, showcase, recovery, adaptive and export. Set CHROME to a compatible executable if needed. SOFTWARE=1 selects the CPU-only test configuration for the adaptive test. The live, recovery and lens cases deliberately bypass the software GPU check to exercise real WebGL on test machines. They may run slowly. Temporary outputs are printed by the runner. The export case tests the demo with audio, then checks a muted export if AAC is unavailable.

The camera and sky work references [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts), Copyright (c) 2026 Mr omi. Keep [the MIT notice](licenses/claude-animated-shorts-MIT.txt) in redistributions. The bundled Three.js r160 distribution includes [its license](licenses/three-MIT.txt). No Remotion runtime is required. Original assets, font notices, timeline library and their respective terms remain unchanged.
