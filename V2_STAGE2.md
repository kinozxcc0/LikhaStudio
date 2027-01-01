# Likha Studio V2 Stage 2

Extract into the project root containing index.html on top of V2 Stage 1 with the working export fix. Merge folders and replace matching files. Keep all other files. No npm install is needed on the website. Open the existing walking demo and hard refresh after deployment.

This patch includes the full changed source files and the ready-to-use backgrounds. It leaves exporter.js, mp4-writer.js, audio assets, story IDs and the demo JSON untouched. Bald and baby presets retain their intentional hair patterns.

The park has new foliage, paths, layered hills and houses. The web renderer uses cached 3D renders, a moving sky and screen-space shading. Other rebuilt sites share vegetation improvements where applicable. Only park has the additional baked lighting variants. Custom signs can still trigger the existing Canvas fallback.

## Verification

Run node tests/v2-visual.cjs with a temporary output directory and optionally a prior fronts.json as a second argument. To capture the reference first, set LIKHA_ROOT to the original Stage 1 project directory. These development tests use @napi-rs/canvas. tests/phase11.cjs also uses FFmpeg and ffprobe.

Local checks only. Browser performance, live deployment and native browser export have not been tested. The FFmpeg audit uses the sample voice, without the browser audio mix.
