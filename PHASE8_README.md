# Likha Studio Animator — Phase 8 Props
Apply over Phase 7 (R8 default demo). Extract the ZIP contents into the existing repository, replacing matching files; preserve .git. No npm or new browser dependency.

## Audit
Previously 88 prop IDs were recognized, but different items sometimes shared generic illustrations, the furniture compositor used one default center offset for objects with very different silhouettes, and the give/receive owner switch used independently animated hands. Large items and text-message props could overlap faces, while flat books and food could appear above or in front of their supporting surface.

## Changes
- Added 12 IDs: tombstone, stick_broom, guitar, electric_fan, paddle, fishing_net, pail, medal, cake, tv, sofa, bed. Total: 100, including table and chair. Original IDs retained.
- Original art upgraded for numerous existing food, drink, school, household, fruit, furniture, and handheld props. All 100 are routed through the measured-silhouette anchoring and cropped lazy sprite cache when used in story shots; existing detailed artwork for other items is reused.
- Distinct artwork for every ID, directional surface shading, depth faces, handle details, and appropriate illustrations. Props are procedural shaded perspective Canvas assets, not independently rotatable live 3D models. The pre-baked 3D environment meshes are unchanged.
- Default positions use base anchors for tabletop/floor and center anchors for wall items; explicit x/y remain logical coordinates. Flat study items lay on table; two meal settings follow the cast; cups between the two settings avoid facial overlap. Ground items draw behind the cast, separate from tabletop items.
- Hand grip anchors for phone, cup, bags, tools, books, lunch items and other objects. Held objects follow actual animated hand coordinates; sweep reaches the floor, tall hand-held tools are lowered, guitar pose adjusted.
- Wide two-person give/receive scene: hands converge on one midpoint, item switches owner once. Explicit receiver holding the same ID is supported. Other scenarios keep old behavior.
- Lazy cache: at most 32 cropped sprites, initially empty; no live WebGL or all-props preload. Electric fan blades animate. No soundtrack, audio-sync, caption, 61-place environment, default 6-second voice or export preset change. Actor appearance unchanged; pose code modified.
- Update prompts/MASTER-PROMPT.md and ASSET_IDS.txt. Optional Phase8_Props_Showcase.json (30 seconds) is manually loaded through Add/Paste Story only; the startup sample remains 6 seconds.

## Scope limits
Floor/wall/table anchor heuristics are not a general collision or physics solver. Explicit x/y offsets, unusual scales, physical collisions, multi-person handoffs and every action/camera combination require review. Some existing specialty artwork is retained instead of redrawn as mesh geometry. The local tests exercise all 100 artwork IDs and 10 showcase compositions plus the old default, but do not measure actual browser performance on the user's device or encode a real MP4. Target 1080×1920 and 60 FPS capture request preserved. Phases 9–11 remain pending.
