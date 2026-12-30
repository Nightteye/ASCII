# The Starry Night

[![Animated preview](preview.gif)](preview.mp4)

[Play the silent preview](preview.mp4) · [Download the full silent reel](https://github.com/Nightteye/ASCII/releases/download/reels-v1/the-starry-night.mp4)

## Local setup

Install Node.js 24, npm and FFmpeg. From the repository root run `npm install` and `npx playwright install chromium`. Supply your own authorized reference files at `songs/starry-night/nocturne/full.jpg` and `songs/starry-night/reference.png`. These external images are not included.

From this folder run `npm run preview` for stills or `npm run render` for the revised Alive Type movie. Set `BROWSER_PATH` to select a Chromium executable.

The painting is *The Starry Night* by Vincent van Gogh. The animation uses a locally supplied painting scan and palette reference. See [LICENSE.txt](LICENSE.txt) for the creator’s original contributions.
