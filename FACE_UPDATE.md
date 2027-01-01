# Likha Studio V2 — Facial expressions

Merge the archive into your existing LikhaStudio project beside index.html. Replace matching files and keep all other files. This cumulative update works on the V2 Stage 2, Stage 3 and Hair Update file sets. It includes the 35 hairstyles, updated startup still and the original ten-second walking demo configuration.

Open LikhaStudio_Expressions.json in a text editor and copy the contents into Add/Paste Story in a fresh session. Apply Story to view the 40-second reaction sequence without voice-over. Save any current story first because applying a story replaces the current editor content and clears the sample voice. Use Load sample to return to the walking demo.

## Facial expressions

Use the emotion field on the scene for its speaker or on a cast entry for a specific reaction. For listeners, set the reaction on their own cast entry. The approved ls_ presets support the full set of 25 IDs.

happy, shy, sad, shocked, angry, calm, cry, worried, relieved, sleepy, proud, confused, excited, tired, serious, embarrassed, laugh, curious, skeptical, scared, annoyed, amused, wink, nervous, in_love.

    {"name":"Nico","action":"talk","emotion":"curious","facing":"front"}

Use wink for a timed one-eye wink. Use emotion laugh for a smile with closed eyes and an open mouth. Choose action laugh or sit_laugh to include the body movement. Laugh, cry, wipe and sleep actions take priority over the requested expression. In consecutive shots in the same location, a returning character eases into a different expression over up to 0.22 seconds. Use a front or three-quarter view for subtle eye movements.

During dialogue the mouth responds to the existing volume envelope. The engine does not identify individual phonemes. Narrator audio does not drive cast speech. Reading and texting direct the gaze downward. Both character renderers omit ears. Classic portrait characters use simplified equivalents for the extra emotions.

## Checks

See FACE_TESTS.txt for local offscreen Canvas results. Run node tests/expression-library.cjs with @napi-rs/canvas installed to reproduce the expression and angle sheets. The export code, audio assets and caption engine are unchanged. The deployed website and a fresh MP4 encode were not verified.
