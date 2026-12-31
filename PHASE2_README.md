# Likha Studio Animator — Phase 2 (Street environments)

Baseline: the completed Phase 1 source package. Changes in engine/street-world.js, engine/compositor.js and index.html; new Phase 2 prompt, preview story, test and documentation. Approved character renderer, presets, original story validation, voice-over, caption logic, audio files and exporter unchanged.

## Nine upgraded places
- baryo — corrugated-roof homes, bamboo fencing, plants, bench, bin, posts and wires.
- city — multi-floor buildings, windows, crosswalk, traffic light, news booth, route board, vehicles.
- alley — layered adjoining homes, overhead washing, utility posts, crates.
- street_corner — fishball cart and trays, sari-sari booth, crosswalk, traffic light.
- roadside — waiting shed, vegetation, route board, power poles, rural houses. Old FISHBALL STALL wording opens a cart.
- bus_stop — waiting shed, route sign, fare kiosk, bus, seating and pots.
- jeepney_stop — jeepney, PUJ route board, dispatch kiosk, animated background dispatcher.
- terminal — covered terminal, ticket booth, departures/arrivals, benches, buses, background queue.
- town_plaza — monument, fountain, seats, plants, bunting, fencing and street lamps.

Mesh coordinates are projected into the existing Canvas compositor and cached. This gives real modeled volume/perspective and 3 depth layers while retaining the approved flat/vector characters. It is not yet a complete GPU 3D scene or depth-buffered camera. Camera pan/zoom remains the existing timeline. Road strips have separate depth intervals; lines, cracks and markings are painted on their own surface, with no superimposed road meshes. Shadow and light are artwork approximations. Automatic traffic is skipped when an explicit story vehicle is specified; decorative parked vehicles remain. Foreground assets sit at scene margins and captions render last. Object groups are counts of authored placements (including repeated trees, planters, etc.), not a guarantee all are visible in a zoom shot. Static scenery is not rebuilt every frame, but moving objects use lightweight geometry. The full stress test across all 270 street/weather/light combinations in one process exceeded local memory; narrower verified matrix is recorded separately. Performance and memory on the actual browser remain unverified.

## To install
Back up your repository. Copy the contents of the extracted LikhaStudio folder into your existing repo root, retaining .git. Open with a static web server. Vercel can deploy the static project without a build step. Paste Phase2_Street_Showcase.json or Phase2_Prompt_Example.json using Add/Paste Story, then Apply Story, Generate Animation. Use prompts/MASTER-PROMPT.md for new stories.

## Verification scope
See PHASE2_ACTUAL_TEST_RESULTS.txt. Output canvas still 1080×1920; exporter still requests 60 FPS; actual browser FPS, MP4 and audio export not timed. Visual review uses identical camera, time and cast in Phase 1 versus Phase 2. No changes to character design. Existing 58 place IDs and 88 scene prop IDs (86 item IDs + table and chair) retained. Other places and most props still use prior artwork; new cemetery, airport and underwater and 12 new props are still planned. Full docs and hand-held prop refinements remain later phases. After approval, Phase 3 is shops and eateries.
