# LikhaStudio Animator — Shorts Production Guide (V3.6)

Use with MASTER-PROMPT.md. Produce original Filipino stories and valid scene JSON, not a standalone animation engine. Preserve all old location, prop and character IDs.

## Workflow
1. Write a 30–60 second Taglish story (or requested duration), with clear Narrator and named dialogue.
2. Obtain the user's voice recording or timestamps. Preserve exact spoken wording. For measured timing, use timing: "manual" and relative ordered captionCues; timings sum to the actual recording length. If timing is estimated, say so. Upload the voice separately in the app.
3. Choose approved presets, actions, environments and props from MASTER-PROMPT.md; do not invent IDs. School scenes use school uniforms and casual scenes use appropriate clothing. Preserve hair, face, colors and identity. The art stays round-headed, oblong-bodied and stick-limbed.
4. Return a complete valid JSON story for Add/Paste Story, then Generate Animation. Use the built-in music and SFX controls in the app; no invented soundtrack JSON fields.
5. Check facial expressions, prop continuity, paths, camera framing and voice timing. Export vertical 1080x1920 with a 60 FPS fixed-frame encoding target. MP4 when WebCodecs H.264/AAC encoding is supported; otherwise the app shows a clear error rather than saving a broken file. Actual browser speed is hardware-dependent.

## Directing
- 24 approved presets × 8 directions. facing: front, front_right, right, back_right, back, back_left, left, front_left, auto. ageStyle: child, teen, young_adult, adult, senior. turnTo changes heading during a shot.
- walk/run/walk_talk plus movement.from/to/duration/delay moves the actor spatially and preserves the final position in a continuous scene. Set position for intentional new placement. Coordinates in 540x960 logical pixels, feet at the base; avoid actors, walls and furniture. Avoidance is basic and limited to explicit floor props and stationary actors, not all environment geometry.
- Use restrained facial and body motion. Narrator is off-screen; assign named speaker for spoken dialogue. Listener reactions can use nod, shake or idle.
- Use wide, slow_zoom, push, pull, pan_left/right, tilt_up/down or the actor's exact name. Compatible dialogue cuts blend framing; hardCut:true deliberately disables smoothing. cameraFollow:true tracks locomotion. feet, object and phone_screen are intentional cutaways.
- Use text_phone + hold:"phone" for text messages, phone for calls only, camera:"phone_screen" with phoneMessage:{sender,text} to show the text, sit_laugh for seated laughter.
- Maintain props across adjacent shots. Set props.type/x/y/scale for furniture and grounded objects, hold for hand-held items. For give/receive use two front-facing actors and only one giver holding the prop.
- Use appropriate light/weather, without random foreground clutter. Use explicit animals, vehicles or effects only for story needs and safe placement. Automatic background objects may already be present.
- Use built-in Random/Warm moments/Quiet reflection/Off soundtrack controls, automatic ambience and action SFX. Existing user audio is not changed. No new audio asset is needed.
- Default website demo remains the ten-second voice sample. Load longer showcase JSON manually.

## Valid example (illustrative timings)
```json
{
  "title": "Sa Parke",
  "subtitleMode": "chunk",
  "characters": {"Nico": {"preset": "ls_casual_male"}},
  "scenes": [
    {
      "place": "park",
      "seconds": 3,
      "light": "afternoon",
      "weather": "clear",
      "speaker": "Narrator",
      "cast": [{"name": "Nico", "action": "walk", "movement": {"from": [85, 720], "to": [300, 720], "duration": 3}}],
      "camera": "wide",
      "text": "Naglakad si Nico sa parke."
    },
    {
      "place": "park",
      "seconds": 3,
      "light": "afternoon",
      "weather": "clear",
      "speaker": "Nico",
      "cast": [{"name": "Nico", "action": "text_phone", "hold": "phone", "emotion": "happy"}],
      "camera": "Nico",
      "text": "May bagong mensahe."
    },
    {
      "place": "park",
      "seconds": 2,
      "speaker": "Narrator",
      "cast": "none",
      "camera": "phone_screen",
      "phoneMessage": {"sender": "Kaibigan", "text": "Nandito na ako."},
      "light": "afternoon",
      "weather": "clear",
      "text": "Nandito na ako."
    }
  ]
}
```

For the complete registered lists (61 places, 100 props, 24 approved presets, 12 animals, 10 vehicles, 14 effects, 38 actions, 25 emotions), consult MASTER-PROMPT.md. All locations use pre-baked perspective 3D scenes with 2.5D characters and live overlays; not a live mesh-based character rig. Voice energy controls mouth opening, not linguistic lip sync. Do not claim device-specific performance without testing.

## Walking sample revision
Optional movement.via is an array of up to 16 intermediate [x,y] waypoints between from and to; duration covers the whole route. The sample uses walk_talk, facing:auto, a continuous loop, camera:push and cameraFollow:true to show eight directions. Keep the route within the visible walkable area. Ordinary approved-character talk/idle/walk poses now use relaxed stick limbs and modest speech-driven gestures. The startup sample uses the first ten seconds of the original provided voice recording.

## Export correction
Preview remains real-time. Export renders each 1080×1920 frame at timestamps i/60 and mixes voice, music, ambience and SFX offline. MP4 is finalized only after verifying the fixed frame count and encoded timestamps. Supported native H.264 and AAC WebCodecs encoders are required. No real-time capture fallback; unsupported hardware/browser receives an error. Export can take longer than playback.

V2 stage 1: Use approved presets, existing emotions, and facing:auto with explicit
movement routes for ground-anchored walking. Continuous yaw projects the same
facial landmarks; expressive audio-driven mouth movement is not phoneme sync.
The rig keeps the approved stick limbs and detailed outfits. Keep route speeds
reasonable and paths on walkable ground.

## V2 Stage 2 — park and walking shots

Keep the existing story JSON. For a single walking actor set cameraFollow to true
and camera to push, pull or slow_zoom for closer framing. Use wide for more space.
The renderer uses route positions for smooth tracking. Use facing auto with
movement for turns. The rear panel hides front closures and pockets while retaining
fabric prints. Use park with light dawn, day, afternoon, evening or night.
Weather accepts clear, wind, rain, storm, snow or fog. The standard park uses
offline 3D renders and three moving cartoon cloud layers. Other locations retain their own
lighting and grading. Keep captions enabled when you need lower screen space.

## V2 Stage 3 sky update

Use the existing story fields and original Stage 2 stick hands. The live sky uses
three drifting vector cloud layers and a fixed light position during tracking.
V2_Stage3_Demo.json shows the park by day, afternoon and night.

## Hair options for approved characters

Use an ls_ preset and set hairStyle on the character. An individual cast entry can override it for a single shot. If the field is omitted the preset keeps its usual hair. Use hair to set a color separately. For the full set use the approved presets. Older face renderers have a smaller selection. The bald style leaves the scalp completely clear. Hats and facial hair remain separate preset features.

    "characters": {"Nico": {"preset": "ls_casual_male", "hairStyle": "two_block"}}

The exact hairStyle IDs are

sidepart, two_block, middle_part, low_fade, undercut, pompadour, wavy, messy, swept, crop, buzzcut, mohawk, pixie, spiky, curls, afro, mullet, top_knot, ponytail, bob, long, bun, pigtails, braid, double_bun, curtain_bangs, wavy_long, wolf_cut, half_ponytail, blunt_bangs, twin_braids, high_pony, tuft, bald, cap.

## Facial expressions

Use the emotion field on the scene for its speaker or on a cast entry for a specific reaction. For listeners, set the reaction on their own cast entry. The approved ls_ presets support the full set of 25 IDs.

happy, shy, sad, shocked, angry, calm, cry, worried, relieved, sleepy, proud, confused, excited, tired, serious, embarrassed, laugh, curious, skeptical, scared, annoyed, amused, wink, nervous, in_love.

    {"name":"Nico","action":"talk","emotion":"curious","facing":"front"}

Use wink for a timed one-eye wink. Use emotion laugh for a smile with closed eyes and an open mouth. Choose action laugh or sit_laugh to include the body movement. Laugh, cry, wipe and sleep actions take priority over the requested expression. In consecutive shots in the same location, a returning character eases into a different expression over up to 0.22 seconds. Use a front or three-quarter view for subtle eye movements.

During dialogue the mouth responds to the existing volume envelope. The engine does not identify individual phonemes. Narrator audio does not drive cast speech. Reading and texting direct the gaze downward. Both character renderers omit ears. Classic portrait characters use simplified equivalents for the extra emotions.

## V3.6 camera guide

Keep the existing scene schema. Use one value in the existing `camera` field.

- With `auto`, the director considers explicit movement, speaker, emotion, scene changes and actions. For a chat insert supply `action: "text_phone"` with a complete `phoneMessage` containing `sender` and `text`. Never invent a message. Use `phone` for a call.
- For exact framing set a camera ID or a character's name. Keep cast order and background consistent across dialogue. Use `hardCut: true` only for intentional cuts. Keep existing insert IDs `phone_screen`, `object` and `feet`.
- New motion and focus options include cinematic_push, cinematic_pull, glide_left, glide_right, tracking, side_tracking, front_tracking, rear_tracking, orbit_left, orbit_right, crane_up, crane_down, dolly_zoom, reveal, reaction, rack_focus.
- New framing and angle options include extreme_wide, full_body, medium, medium_close, close_up, extreme_close, over_shoulder, low_angle, high_angle, overhead, bird_eye, three_quarter, side_profile, pov, dutch.
- For a handoff keep both actors in the frame with `wide`. Use `rack_focus` for two people, with the speaker in focus first. Give glides and turns room to finish. A tracking camera needs a moving actor to show actual travel.
- Actors remain 2.5D. High and overhead views are angled. Camera travel varies by scene and graphics capability. Never add renderer settings to story JSON.
