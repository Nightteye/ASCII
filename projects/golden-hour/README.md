# Cherry Blossom Garden

The sunlight stays on the pond while the branches move. Watch where the petals touch the water.

[![Cherry Blossom Garden animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/golden-hour.mp4) · [All reels](../../README.md)

[Petals.js](songs/hanami-final/Petals.js) gives each petal its own landing time. [Lake.frag](songs/hanami-final/Lake.frag) starts a ripple there and lets the petal drift away.

## Run locally

The shower is timed to *golden hour* by JVKE. Set the path to a local recording before running the preview.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
$env:GOLDEN_HOUR_FLAC = (Resolve-Path "./media/song.flac").Path
Set-Location projects/golden-hour
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/hanami-final/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
