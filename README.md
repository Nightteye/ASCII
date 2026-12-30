# worldsinwaveforms

I make little worlds out of text. These are the animations behind my reels on [@worldsinwaveforms](https://www.instagram.com/worldsinwaveforms/).

## Northern Lights

<table>
<tr>
<td width="220" align="center">
  <a href="projects/northern-lights/preview.mp4"><img src="projects/northern-lights/preview.gif" width="220" alt="Green aurora reflected in a lake between snowy pines"></a>
</td>
<td valign="middle">
  <p><em>some nights are worth watching twice.<br>this one’s hiding three little secrets.</em></p>
  <p>25 seconds · 60 fps · JavaScript and WebGL2</p>
  <p><a href="projects/northern-lights/preview.mp4">Watch preview</a> · <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/northern-lights.mp4">Full reel</a> · <a href="projects/northern-lights/">Source</a></p>
</td>
</tr>
</table>

## More reels

Click a preview to watch it, or a title to see how it works. All videos here are silent.

<table>
<tr>
<td align="center" valign="top">
  <a href="projects/golden-hour/preview.mp4"><img src="projects/golden-hour/preview.gif" width="220" alt="Cherry Blossom Garden animated preview"></a><br>
  <a href="projects/golden-hour/"><b>Cherry Blossom Garden</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/golden-hour.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/sunsetz/preview.mp4"><img src="projects/sunsetz/preview.gif" width="220" alt="Beach Sunset animated preview"></a><br>
  <a href="projects/sunsetz/"><b>Beach Sunset</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/sunsetz.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/the-starry-night/preview.mp4"><img src="projects/the-starry-night/preview.gif" width="220" alt="The Starry Night animated preview"></a><br>
  <a href="projects/the-starry-night/"><b>The Starry Night</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/the-starry-night.mp4">Full reel</a>
</td>
</tr>
<tr>
<td align="center" valign="top">
  <a href="projects/505/preview.mp4"><img src="projects/505/preview.gif" width="220" alt="505 / Arctic Monkeys animated preview"></a><br>
  <a href="projects/505/"><b>505</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/505.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/circe/preview.mp4"><img src="projects/circe/preview.gif" width="220" alt="Circe / Zak Azoury animated preview"></a><br>
  <a href="projects/circe/"><b>Circe</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/circe.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/yellow/preview.mp4"><img src="projects/yellow/preview.gif" width="220" alt="Yellow / Coldplay animated preview"></a><br>
  <a href="projects/yellow/"><b>Yellow</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/yellow.mp4">Full reel</a>
</td>
</tr>
<tr>
<td align="center" valign="top">
  <a href="projects/kiss-me/preview.mp4"><img src="projects/kiss-me/preview.gif" width="220" alt="Kiss Me animated preview"></a><br>
  <a href="projects/kiss-me/"><b>Kiss Me</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/kiss-me.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/last-christmas/preview.mp4"><img src="projects/last-christmas/preview.gif" width="220" alt="Last Christmas animated preview"></a><br>
  <a href="projects/last-christmas/"><b>Last Christmas</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/last-christmas.mp4">Full reel</a>
</td>
<td align="center" valign="top">
  <a href="projects/do-i-wanna-know/preview.mp4"><img src="projects/do-i-wanna-know/preview.gif" width="220" alt="Do I Wanna Know? / Arctic Monkeys animated preview"></a><br>
  <a href="projects/do-i-wanna-know/"><b>Do I Wanna Know?</b></a><br>
  <a href="https://github.com/Nightteye/ASCII/releases/download/reels-v1/do-i-wanna-know.mp4">Full reel</a>
</td>
</tr>
</table>

## Run locally

I use Node.js 24, npm and FFmpeg with libx264. Make sure `ffmpeg` and `ffprobe` are on your PATH. Run these commands once from the repository root.

```sh
npm ci
npx playwright install chromium
npm run check
```

Start with [Northern Lights](projects/northern-lights/). It runs without any extra files.

```sh
npm --prefix projects/northern-lights run player
```

Open `projects/northern-lights/renders/northern-lights/Northern Lights.html` in a WebGL2 browser. Press Space to pause and use the arrow keys to step through the scene.

Each project has its own setup notes. For pieces built around music or artwork, supply local files you have permission to use. Different recordings can shift the timing. You can set `BROWSER_PATH` to a Chromium executable. Local renders can overwrite earlier exports and may contain your input media.

## Using my work

You're welcome to run the code privately on your computer for personal study. Please [message me on Instagram](https://www.instagram.com/worldsinwaveforms/) for written permission before you share, adapt or reuse anything. See the [licence](LICENSE.txt) for details.
