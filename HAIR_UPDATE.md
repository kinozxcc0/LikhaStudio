# Likha Studio V2 — Hair update

Extract over V2 Stage 2 or any V2 Stage 3 build including LegFix. Merge folders, replace matching files and keep unrelated files. Refresh after deployment.

The existing ten-second voice demo uses two_block for Nico. The startup image matches his new look. LikhaStudio_Hair_Showcase.json is optional. Use Add/Paste Story to try all 35 looks with the same character. It does not replace the startup sample on disk.

## Hair options for approved characters

Use an ls_ preset and set hairStyle on the character. An individual cast entry can override it for a single shot. If the field is omitted the preset keeps its usual hair. Use hair to set a color separately. For the full set use the approved presets. Older face renderers have a smaller selection. The bald style leaves the scalp completely clear. Hats and facial hair remain separate preset features.

    "characters": {"Nico": {"preset": "ls_casual_male", "hairStyle": "two_block"}}

The exact hairStyle IDs are

sidepart, two_block, middle_part, low_fade, undercut, pompadour, wavy, messy, swept, crop, buzzcut, mohawk, pixie, spiky, curls, afro, mullet, top_knot, ponytail, bob, long, bun, pigtails, braid, double_bun, curtain_bangs, wavy_long, wolf_cut, half_ponytail, blunt_bangs, twin_braids, high_pony, tuft, bald, cap.

## Local verification

The offscreen Canvas tests cover 35 looks, eight angles, 600 walking frames, arms, feet and voice sample loading. The exporter, MP4 writer, soundtrack and audio assets are unchanged. The live deployment and browser export were not tested.
