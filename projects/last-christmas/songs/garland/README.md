# The Garland | Last Christmas
44.45 seconds, 1080 by 1920, 60 frames per second. The artwork is made from printable ASCII in JavaScript. No photographs, video frames, SVGs, character models or lyric layers are needed.

## Run locally
Install Node.js 22 or newer and FFmpeg on PATH. From the unpacked folder run

    npm install
    npx playwright install chromium
    node tools/garland.mjs 0 5 8 11 23 28 34 41 "path/to/Last Christmas.flac"

Use your local full-length audio file. For a full render use

    node tools/garland.mjs --movie "path/to/Last Christmas.flac"

Set BROWSER_PATH for another Chromium executable. The renderer reads a continuous excerpt starting 27.95 seconds into the track. It applies short audio fades at the ends, measures bass energy for the lights and writes renders/garland. A different recording may have a different offset.

Click the generated Noel.html to open it locally. Click the artwork or press Space to play. The arrow keys step through frames. For reliable 60 fps playback use Noel-master.mp4. Noel-instagram.mp4 has no audio. The HTML preview embeds your local excerpt, so keep it private.

## How the reel works
- square.js lays out the village, projects the same ordered string of 1,501 ASCII elements from the sagging gate to the tree. The free span follows a cubic curve. Each element then follows the spiral, disappearing behind the branches on each turn.
- Noel.js controls swing, timing, camera and light cues. Its functions also appear in the lower panel.
- type.js builds the glyph atlas and brightness buffers. valley.js supplies the mountain and moon relief adapted from Do I Wanna Know?
- village.js projects the clock tower, shutters, steps and roof lights onto the character grid. flight.js adds the snowfall, lanterns and winding path.
- gifts.js keeps the cord attached to the brass loop as the ornament swings and builds the glass bauble, garland, fir tree and camera return.
- passage.js controls the sequence and moves the ornament glyphs into the snowflake shot. The camera follows the same bauble back to the start.
- panel.js and player.js run the code panel and playback controls.

No audio is distributed in this source package. For private local study only. Do not redistribute, republish or reuse the source, artwork or rendered videos without the creator's permission. Music rights remain with their respective owners.
