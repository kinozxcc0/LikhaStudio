# Phase 1 R5 — Fast reload and adaptive preview

Based on R4. Reload no longer renders the initial 3D world or compiles WebGL programs synchronously as part of startup. The default all-58-locations sample is initialized and a bundled 93 KB still of its actual first scene (Karinderya) is displayed. The still was created from the engine's native software GLES world output and Canvas composition. Play, seek, generate, and single-location selection render the live scene and replace the still. First live render may still take a moment while WebGL initializes.

- Adaptive rendering of background plates at 50%, 75%, or 100% based on preview height in physical pixels. The main film canvas remains 1080×1920, with full-resolution vector characters and captions.
- Preview-only foliage LOD reduces tessellation on distant canopies and density on distant grass beds. Position, base grass cover and visual identity remain.
- The background cache keeps 8 half-size, 6 three-quarter-size, or 5 full-size plates. Rebuilding an identical story can reuse valid plates; quality changes invalidate them. Empty R4 auto-foreground plates and unused legacy sky allocation no longer consume memory.
- GPU mesh packing avoids copying the same geometry into multiple intermediate arrays. Full-resolution packed geometry and order verified identical to R4 for all 58 locations.
- Before generating an export, the full R4 1740×1920 background surface and full geometry are restored. The existing 1080×1920 film and 60 FPS captureStream request, audio mix and codec are preserved. Preview quality resumes after export.

## Scope and limitations
This release deliberately focuses on reload and preview efficiency. It does not implement true GPU instancing, async shader compilation, persistent IndexedDB plate caching, or background preloading (which could block playback on the main thread). The first live scene and unseen environments still require a render. The local Chromium executable could not launch; the startup benchmark uses a Node Canvas test harness, not a deployed browser or hardware FPS measurement. No live deployment or end-to-end encoder latency benchmark has been performed.

## Install
Extract over the existing repository files, preserving `.git`. Push to main as usual. Use a hard refresh once the deployment finishes. The new startup WebP asset is required.
