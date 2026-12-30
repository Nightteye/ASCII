# 505 / Arctic Monkeys

It starts outside a row of dark windows. One of them opens into the world behind the cover.

[![505 / Arctic Monkeys animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/505.mp4) · [All reels](../../README.md)

The camera moves from the window to the room, out into orbit and back. [score.ts](songs/505/score.ts) sets the cues. [world.ts](src/world.ts) draws the scene.

## Run locally

Use the full recording and a square PNG of the cover. The preview opens a local Vite server. Stop it with Ctrl+C before rendering.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs 505 "./media/song.flac" "./media/cover.png"
Set-Location projects/505
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/505-cut/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
