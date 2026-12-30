# Last Christmas

A snowflake on a bauble leads into a village. Follow the string of lights all the way back to the tree.

[![Last Christmas animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/last-christmas.mp4) · [All reels](../../README.md)

[village.js](songs/garland/village.js) draws the houses and clock tower. [gifts.js](songs/garland/gifts.js) handles the ornament and [square.js](songs/garland/square.js) lays out the lights.

## Run locally

The cut starts 27.95 seconds into *Last Christmas* by Wham! Use your own full recording.

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root and replace the example paths with your own.

```powershell
node prepare.mjs last-christmas "./media/song.flac"
Set-Location projects/last-christmas
npm run preview
```

From this project folder, run `npm run render` for the full export. Output goes to `renders/garland/`.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
