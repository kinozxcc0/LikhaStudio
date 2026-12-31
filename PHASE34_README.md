# Likha Studio Animator — Phase 3 + 4
## Installation
This is the full static project, derived from Phase 2. Back up the repo, then copy the contents of the LikhaStudio folder to its root without removing .git. No additional web dependencies or build commands. Deploy to Vercel using your existing setup. Paste Phase34_Interior_Showcase.json or Phase34_Motion_Preview.json in Add/Paste Story, Apply and Generate Animation. The master prompt remains the earlier Phase 2 version; final master prompt and skill are planned for Phase 11.

## Changes
- New engine/room-world.js: distinct procedural room/frontage layouts using the same true 3D vertex projection as street-world. Cached static backgrounds, margin foreground props, middle actor layer. Shared mesh helpers exposed from street-world without changing existing street art. Renderer blends existing lighting presets, retains the sky dome above exterior storefronts, and draws colored sky/window art indoors. Facade weather remains outside.
- Karinderya: menu, stock shelves, food pots and condiment jars, tables and chairs, fan and steam.
- Palengke: produce/fish displays, price boards, woven baskets and weighing scale.
- Sari-sari: shelves, glass ref, grilled facade, sachet strips, jars.
- Closed shop: shutter slats, padlock, notice, porch posts.
- Grocery: stocked shelving, cashier counter, fridge, baskets.
- Bakery: pandesal shelves/display, oven, cashier, signage.
- Cafe: cups, espresso machine, cafe counter, menu and dining tables.
- Restaurant: table linen, plates, menu, chairs and food counter.
- Bookstore: book shelving, supplies and display table.
- Hardware: tool shelving, paint cans and pipes, pegboard.
- Convenience store: checkout, stock shelving, fridge, snacks/drinks signage.
- Pharmacy: medicine shelves, counter, ref and small background queue using approved rig.
- House frontage: gate, door, porch, pots and slippers.
- Kitchen: sink, stove, pot, rice cooker, cabinet, refrigerator, utensils, steam.
- Bedroom: bed, pillows, blanket, mosquito-net approximation, curtain, fan.
- Living room: sofa, TV, family picture, side table, fan, rug.
- Laundry: washing machine, wash basin, basket, sampayan, shelf and sink.
- Story tables in upgraded locations use projected 3D geometry with four legs and tabletop; two place settings automatically follow two actor slots if exactly two meal-type objects are supplied (explicit x overrides still honored). Existing prop item drawings retained, no new public IDs introduced.
- Ambient 1–2 visual motion groups where appropriate (clock hands, spinning fan, steam, small curtain/line highlight, background queue). No physics or true cloth simulation; visual accent is procedural. No external assets fetched.
- Approved character design source, voice-over/sync, caption code, built-in music/SFX, exporter, timeline and validation remain unchanged. Existing table/props behavior retained in other locations. 58 location IDs, 88 scene props (86 held/item IDs + table and chair). No new location or prop IDs in this phase.

## Tests and limitations
See PHASE34_ACTUAL_TEST_RESULTS.txt. The sample motion video is actual 360 rendered frames encoded offline using FFmpeg at 1080 x 1920 / 60 FPS, not a simulated still or browser export. Silent by design so visual QA is isolated. The preview is not proof of sustained real-time browser performance; live browser/MediaRecorder audio/video export sync remains unverified. Meshes are projected into cached Canvas layers, not fully GPU-rendered world geometry or a depth-buffered free-moving 3D camera. Most stand-alone props are still earlier artwork until Phase 8. Count refers to authored object groups, including repeated inventory, lamps, doors and furniture, not guaranteed visible in every shot. Furniture and layout continuity still depend on story JSON, especially explicit props/actions. All 17 room IDs rendered; sampled light/weather and camera combinations do not equal full exhaustive testing. Approval required before Phase 5.
