# Phase 11 — deterministic export hotfix
Install over the 10-second walking demo update. No dependencies, design edits, new media, changes to story JSON or UI redesign.

## Reproduced problem (user-provided exported MP4)
Audio track 10.727771 s; video track 3.193200 s; 112 decoded video frames; average ~35.0 FPS, variable timing. The 1080×1920 resolution was correct. The former real-time MediaRecorder / captureStream(60) path does not guarantee capture of all frames; it is the likely failure path, but exact browser encoder cause has not been reproduced.

## New export
- The preview is unchanged. Export uses VideoEncoder with AVC-format H.264, 1080×1920 and explicit 60 FPS timestamps. A 10-second story renders 600 frames. Camera, body, lips and effects use the same deterministic timeline, not the real-time audio clock.
- Backpressure limits the codec queue. Render can take longer than story playback. Load the scene plate before each scene. Reject incomplete/reordered frames.
- OfflineAudioContext mixes the existing voice, custom music/SFX, and built-in music, ambient and action sounds using the same plan and mix levels. AAC-LC encoder produces the audio track. The track is trimmed to the video duration, with initial negatively timestamped encoder priming packets omitted.
- The MP4 writer builds standard AVC/AAC tracks with fixed sample durations and validates the frame count before making a download available. 20-minute maximum and explicit 750 MB encoded-data memory limit (split long stories if needed).
- Cancel releases encoder resources. Unsupported browser/device codec configurations show an error, rather than silently falling back to the old corrupted real-time recording path. Native Chrome/Edge H.264 and AAC availability varies. No guarantee of real-time 60 FPS preview.
- WAV sample, illustration designs and pre-baked scenes are unchanged.

## Verification scope
An independent Node/FFmpeg test exercises the exact MP4 writer using H.264 and AAC packets, validates track duration, dimensions, frame count through ffprobe, and decodes the produced MP4. Native WebCodecs hardware encoding and actual browser AAC output, cancellation during offline mix, browser memory pressure on long stories, and final deployed site are still unverified.
