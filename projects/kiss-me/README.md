# Kiss Me

An old map unfolds. Follow the dotted line to the oak and the swing.

[![Kiss Me animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/kiss-me.mp4) · [All reels](../../README.md)

The map lives in [map.js](songs/kiss-me-loop/map.js), the tree in [oak.js](songs/kiss-me-loop/oak.js) and the return journey in [return.js](songs/kiss-me-loop/return.js).

## Run locally

The loop is timed to *Kiss Me* by Sixpence None the Richer. Use your own full recording.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs kiss-me "./media/song.flac"
Set-Location projects/kiss-me
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/kiss-me-loop/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
