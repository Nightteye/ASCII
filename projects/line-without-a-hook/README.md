# Line Without a Hook / Ricky Montgomery

[![Animated preview](preview.gif)](preview.mp4)

[Play the silent preview](preview.mp4) · [Download the full silent reel](https://github.com/Nightteye/ASCII/releases/download/reels-v1/line-without-a-hook.mp4)

## Local setup

Install Node.js 24, npm and FFmpeg with libx264. From the repository root run `npm install` and `npx playwright install chromium`. Set `BROWSER_PATH` to use another Chromium executable.

From the repository root prepare your own local recording and square PNG cover.

```powershell
node prepare.mjs line-without-a-hook "C:/Music/song.flac" "C:/Pictures/cover.png"
Set-Location projects/line-without-a-hook
npm run preview
```

Run npm run render to export the full movie. Preparation and rendering write local files in this project.

## Rights

See [LICENSE.txt](LICENSE.txt) for the creator’s terms. Music and third-party artwork are excluded and retain their respective rights. Cue timing may need adjustment for other recordings.
