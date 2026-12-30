# Do I Wanna Know? / Arctic Monkeys

The line on the cover becomes a road through the mountains. Follow the last bend to see where it ends up.

[![Do I Wanna Know? / Arctic Monkeys animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/do-i-wanna-know.mp4) · [All reels](../../README.md)

[valley.js](songs/am-home/valley.js) draws the terrain. In [ascent.js](songs/am-home/ascent.js), the road and the shoulders come together to form the line again.

## Run locally

Use your own full recording. The cover waveform is drawn in code.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs do-i-wanna-know "./media/song.flac"
Set-Location projects/do-i-wanna-know
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/am-home/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
