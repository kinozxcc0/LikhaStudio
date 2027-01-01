# Likha Studio V2 Stage 3

Extract over V2 Stage 2 in the directory containing index.html. Merge folders and replace matching files. Keep existing audio, export and other source files. No package installation is required by the website. Reload the page after deployment.

Use Add/Paste Story with V2_Stage3_Demo.json for a separate silent 10-second gesture test. This optional story replaces your current editor content when applied. The startup story and voice are unchanged.

The live Canvas renderer projects a stylized sky with three layers of drifting vector clouds. The sun and moon remain fixed in the viewport during the supported camera moves. The character shadow uses the same side as the lighting preset. Park scenes have per-time background renders. Other baked locations keep their original geometry and shadow directions. This does not add a free-orbit 3D camera.

The wrist is the endpoint of the drawn forearm. Intentional arm overlap can occur for crossing, covering, holding and profile poses. The hand shape follows the existing action and character color. Legacy and approved drawings share the same hand artwork.

Run node tests/v2-stage3.cjs with a temporary output directory using @napi-rs/canvas for local development. Verification used offscreen rasterization. Live Chrome performance, WebCodecs output, slow connections and the Vercel deployment were not tested.
