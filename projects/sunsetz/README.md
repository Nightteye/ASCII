# Beach Sunset

The sun stays just above the horizon. The moving part I cared about most was the light left on the sand as each wave pulls back.

[![Beach Sunset animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/sunsetz.mp4) · [All reels](../../README.md)

[Breakers.js](songs/sunsetz-tide/Breakers.js) follows the foam along the shore. [Sunlight.glsl](songs/sunsetz-tide/Sunlight.glsl) breaks up the reflection across the water.

## Run locally

The cut follows *Sunsetz* by Cigarettes After Sex. Set the path to a local recording before running the preview.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
$env:SUNSETZ_FLAC = (Resolve-Path "./media/song.flac").Path
Set-Location projects/sunsetz
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/sunsetz-tide/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
