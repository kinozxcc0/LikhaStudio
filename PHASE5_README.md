# Likha Studio Animator — Phase 5: School, workplace and community
## Installation and built-in sample
Copy the contents of the LikhaStudio folder into the existing repository root; retain .git. The website is still a static site with no additional dependencies. Refresh after deploying. On startup, the story sample now automatically contains all 58 currently valid locations. The Sample menu can load all locations, the original story demo, or any individual location. Each location lasts 3 seconds (2:54 total) and is identified by its location caption. Loading a sample replaces current story and clears its voiceover. The three new places planned for Phase 7 are intentionally not included yet.
## Phase 5 design changes
- Classroom: chalkboard, chalk, armchairs, school desks, notebooks, classroom clock, schedule.
- Library: full book shelves, individual books, study tables, chair, stacked books, notice, library counter.
- Office: computers, files, shelves, cabinet, desk, chair, office notice.
- School hall: stage, curtains, graduation backdrop, podium and multiple chairs.
- School gate: fence, campus facade, guard post, vendor booth, flagpole and moving flag.
- Municipal hall: civic entrance, service window, waiting benches, flagpole, public notice.
- Church: altar, cross, candle lights, pews, arched windows.
- Community center: barangay meeting sign, podium, curtains, seating.
- Computer lab: computer rows, monitor/UI details, keyboards, mice, chairs, lab rules.
- Science lab: science board, lab benches, flasks, microscope, shelving, notes.
- Workshop: pegboard, tools, workbench, cabinets, supplies.
- Observatory: dome slit with sky, telescope, control desk, astronomy board.
- Gym: basketball court markings, hoop, bleachers, scoreboard, sports ball and bag.
All 13 scenes use cached projected 3D mesh background and foreground layers, existing 2.5D stickman rigs in the middle, contact shadows and the Phase 1 light/weather palette. Each location has 17–45 authored object groups (counts include repeated objects). Small clock, fan, flag or candle motions and a school vendor provide ambient life. Foreground items are placed at the margins. A study table is inferred for study actions with book/notebook/etc. scene props. Paired study props align to actor slots and are foreshortened on the tabletop. Explicit prop x/y values remain honored.
## Story JSON
The existing JSON schema, character preset IDs, prop IDs and location IDs remain valid. No new scene IDs have been introduced in Phase 5. Use the included Phase5_Community_Showcase.json for 13 locations or the built-in 58-location sample for the whole catalog. For studying, place book and notebook in props and use read/write actions; read actions automatically draw a separate held book, so only list a table book if you want an additional copy. Keep uniforms at school. The master prompt remains the prior version until the final docs phase, since no IDs have changed.
## Verification and limitations
See PHASE5_ACTUAL_TEST_RESULTS.txt. Before/after frames were inspected locally with the same wide camera, and no separate preview video is included per request. This is a procedural projected mesh renderer (Canvas-composited), not a free-moving GPU 3D world. Repeated geometry has variation, but objects are stylized. Some floor space remains deliberately clear for characters and captions. The approved character art, captions/voice synchronization, built-in audio and export implementation were preserved; browser playback, recorded MP4/audio sync and actual sustained 60 FPS are not verified by offscreen rendering. Existing export still requests 1080×1920 / 60 FPS. Phase 6 (19 health and nature locations) is next after approval; all three new environments, prop expansion, animals/vehicles/effects, child/teen work and docs/final tests remain in future phases.
