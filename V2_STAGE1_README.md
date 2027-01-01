# LikhaStudio V2 — Stage 1: Character rendering and locomotion

Copy the matching directory contents over the existing LikhaStudio repository.
This cumulative patch includes the previous deterministic export fix as well as
the V2 character changes. No new npm dependencies, music, user audio or IDs.
The default remains the 10-second walking voice demo in the park.

## Changes
- Continuous yaw-projected head, hairline, ears, eyebrows, eyes, nose and mouth.
- Existing 24 approved designs, palette, detailed oval wardrobe, and stick limbs.
- Distance-based foot anchoring for explicit routes, including via paths;
  individual soft contact shadow beneath each sole and reduced floating root
  shadow. Endpoint settling and pose changes remain approximate.
- Revised arm swing, knee bend and restrained audio-energy speech gestures.
- Updated startup poster and JSON-authoring docs. No changes to existing JSON schema.
- Legacy nondirectional renderer is retained; not all special actions use the new
  gait/gesture branch. Directional transfers retain existing restrictions.

## Scope
This is the first character/animation stage of V2. Realistic sky/lighting,
environment geometry/materials, and cinematic camera refinements are pending.
The environment remains the previous baked 3D renderer; no live WebGL or new
geometry assets introduced. The export fix is unchanged; native browser codec
support and actual performance depend on hardware.

## Verify on the website after deploying
Load sample, play all 10 seconds, inspect each direction, seek and replay,
and export. Expected export duration 10 seconds at 1080x1920 / 60 FPS on a
supported browser. If native codecs are unsupported the app shows an error.
