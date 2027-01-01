# Likha Studio V2 Stage 3 — stick hands and arm motion

Extract this single patch into the folder containing index.html over V2 Stage 2 or Stage 3. Merge folders and replace matching files. Refresh the page after deployment.

This package retains the cartoon sky, restores simple stick hands and uses smooth timed gestures for the approved rig. The mouth still uses audio amplitude. The near arm gradually passes behind the torso during walking turns. The default voice demo remains the original walking route. V2_Stage3_Demo.json is a separate optional sky sample.

Tests run locally in offscreen Canvas. No live Vercel or Chrome export test. Arm stability uses the built-in demo route. Values measure frame-to-frame changes in wrist velocity, in actor-relative logical units per frame squared, excluding camera transforms. The analysis uses both arms with the sample voice envelope, silence and alternating amplitude. No exporter, codec, mouth sync, music or audio file was replaced.

This cumulative leg fix applies over Stage 2, Stage 3 or the arm fix. Both legs and feet use the same dark outline color in all views. Depth order and ground shadows remain. The hairstyles are existing approved preset designs.
