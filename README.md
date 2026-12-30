# LikhaStudio 2.5D Maker — V9 modular foundation

Built from the supplied LikhaStudio V8 source. Your original ZIP and published site have not been changed.

## Run locally
Extract this ZIP, open the LikhaStudio folder, and launch index.html in Chrome/Edge. Alternatively run `python -m http.server 8000` in the folder, then open http://localhost:8000.
No install, API key, manual drawing, or separate GSAP folder is needed. GSAP 3.15.1 is bundled from the existing V8 under vendor/; its original license notice remains intact.

## Vercel
Copy the files INSIDE LikhaStudio into the root of your existing Git repository (leave .git intact; back up your prior project). Use Vercel framework preset Other, no build command, root as output. Commit and push to your connected branch. Check deployment in Vercel.
Example commands after copying the files:
```
git status
git add .
git commit -m "Upgrade LikhaStudio V9 modular engine"
git push
```
If Vercel auto-deployment is enabled, inspect the new deployment before sharing. If not, deploy from its project dashboard.

## Workflow
1. Paste scene JSON (single scene object, an array, or a full story with characters and scenes).
2. Click Generate Animation / scrub the timeline.
3. Upload your own voice-over, music and SFX if desired. Voice duration and detected pauses guide the timing; sync is estimated, not precise word alignment.
4. Export. Browser MediaRecorder uses MP4 when supported, WebM otherwise. Resolution is 1080×1920 portrait only; target capture is 30 fps. Keep the tab open.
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
Run `node tests/smoke.cjs` (no dependencies). Tests use actual bundled GSAP and engine JavaScript, simulated DOM/Canvas, and cover startup, frame generation calls, registered background IDs, new props, animals, vehicles, effects, hair and clothing presets, and rejection of invalid location IDs. The supplied 74-shot V8 story also passed the parser and a representative frame-call test. Browser visual and real MediaRecorder export verification remain pending because local Chromium's executable was missing. This is a modular foundation, not the completed thousand-asset target. No new audio or copyrighted reference art is included.
