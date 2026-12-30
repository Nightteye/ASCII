# Circe / Zak Azoury

The portrait starts as a handful of lines. The eye, the hair and the glow around the face move at different speeds.

[![Circe / Zak Azoury animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/circe.mp4) · [All reels](../../README.md)

[The drawing code](tools/circe-original.js) builds the face and light trails. [The renderer](tools/circe-solar.mjs) reads the bass and treble from the recording for each frame.

## Run locally

Use a local recording and a square PNG of the cover. The renderer takes 30 seconds from the beginning. Set `$env:START_SECONDS` before preparation to choose a different start.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs circe "./media/song.flac" "./media/cover.png"
Set-Location projects/circe
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/circe-solar/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
