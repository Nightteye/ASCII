# Yellow / Coldplay

A yellow disc, a sky full of characters and a quiet stretch of water. The last beat brings it back to the beginning.

[![Yellow / Coldplay animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/yellow.mp4) · [All reels](../../README.md)

[galaxy.js](songs/yellow-loop/galaxy.js) and [ocean.js](songs/yellow-loop/ocean.js) share the timing in [score.js](songs/yellow-loop/score.js).

## Run locally

Use the full recording and a square PNG of the cover. Preparation builds the loop and its local player.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs yellow "./media/song.flac" "./media/cover.png"
Set-Location projects/yellow
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/yellow-loop/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
