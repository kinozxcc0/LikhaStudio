# LikhaStudio V4 phase 1

This patch targets LikhaStudio(1).zip. Extract at the project root beside index.html. The assets are ready for the browser. No build step is required for deployment.

The 61 locations use the original models. Offline processing reconstructs depth and surface normals from the indexed meshes to estimate contact shading. All 132 location plates include material grain and color changes. The sky textures are unchanged. The live Three.js shader uses world-space patterns, directional and ambient light, surface gloss, and filtered shadow sampling. It retains the existing adaptive switch to plates. The two paths approximate the same art direction and can differ in shadow placement and detail.

For developers rebuilding plates on Linux with g++, zlib and libwebp development headers, run the following from the project root with a separate untouched source directory. Use the original baked assets each time to avoid applying the treatment twice.

    bash tools/rebuild-materials.sh /absolute/path/to/original/assets/environments/baked

With Playwright and Chromium installed, run the checks below. The materials case renders one frame per location at each quality level and rotates time and weather across scenes. It does not check every combination or test AAC encoding.

    node tests/v3/mesh.cjs
    node tests/v3/browser.cjs materials
    node tests/v3/browser.cjs perf

Existing custom signboards and scenes using unsupported live camera options continue using the project's alternate rendering paths. The demo still uses the input ZIP's walking story. The opening image matches this story.
