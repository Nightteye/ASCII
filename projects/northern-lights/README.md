# Northern Lights

A winter lake under the aurora, with a cabin on the far shore. There are three little things tucked into the loop. See how many you catch the first time.

[![Northern Lights animated preview](preview.gif)](preview.mp4)

[Watch the preview](preview.mp4) · [Full reel, silent](https://github.com/Nightteye/ASCII/releases/download/reels-v1/northern-lights.mp4) · [All reels](../../README.md)

[Rays.vert](songs/northern-lights/Rays.vert) bends the curtains of light. [Lake.frag](songs/northern-lights/Lake.frag) samples that same sky for the reflection, so the water changes with it.

## Run locally

Follow the [setup instructions](../../README.md#run-locally) once. Start in the repository root.

```powershell
Set-Location projects/northern-lights
npm run player
```

For stills, run `npm run preview`. For both silent videos, run `npm run render`. The reel includes the code panel and the art export shows just the scene. All three commands write to `renders/northern-lights/`.

## Playback

Open `renders/northern-lights/Northern Lights.html` in a WebGL2 browser. Click or press Space to pause. The arrow keys move a quarter second at a time. Add `?t=6000` to open the player six seconds in.

[Personal use licence](LICENSE.txt) · [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/)
