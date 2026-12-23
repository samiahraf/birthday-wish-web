# Birthday Card

I made this for a birthday, because I wanted the card itself to feel like a small moment, not just a picture with text on it. So I built it as one file you can open in a browser and send to someone.

Click the heart and it drops, rolls across the ground leaving a glowing trail, then grows into a heart-shaped tree made of tiny floating hearts. Messages type out beside it while that happens.

It is vanilla HTML, JavaScript and the Canvas API. No frameworks and no build step; open the file in a browser and it runs.

Live at [samiahrafnirob.com/birthdaywish](https://samiahrafnirob.com/birthdaywish/).

## What happens when you click

The heart falls with gravity, rolls like a wheel with a small bouncy hop, and leaves a glowing pink line behind it. Then it settles and dissolves into the tree.

The branches follow the heart parametric curve `(16·sin³t, 13·cos t − 5·cos2t − 2·cos3t − cos4t)`, which is why the outline reads as a heart rather than a round canopy. Inside it, hundreds of small pink hearts bloom using `globalCompositeOperation = 'lighter'` for the additive glow.

The messages are set in Dancing Script, over a soft frosted-glass backdrop, with a blinking pink cursor. In the background, 120–200 small hearts drift upwards the whole time.

Once the tree and leaves are finished, they are baked to offscreen canvases. After that the main loop only does a single `drawImage` per frame instead of redrawing hundreds of glowing shapes, which keeps it smooth.

On a phone the text moves to the bottom centre, the tree centres itself, and the number of particles adjusts to the screen area.

The heart is a real button, so you do not need a mouse to open the card. Tab to it and press Enter or Space.

Screen readers hear each message once, after its line has finished typing, not character by character. The live region is cleared before each line is set, so even two identical lines in a row are announced again. If your system asks for reduced motion, the heart stops pulsing and skips the drop and roll. The messages show at once instead of typing, and are announced together, once.

## Use it

Open `birthday.html` in any modern browser. That is all.

### Host your own copy

It is one self-contained file, so any static host works:

- GitHub Pages: push the repo and enable Pages from the `main` branch root. Rename `birthday.html` to `index.html` if you want it at the root URL.
- Netlify, Vercel or Cloudflare Pages: drag and drop.
- Your own domain: upload `birthday.html` to any folder served as static files. That is how the live demo above is hosted.

## Make it yours

Everything is in `birthday.html`. The parts you are most likely to change:

| What | Where (in `<script>`) |
| --- | --- |
| Messages that type out | `const LINES = [...]` |
| Heart palette | `const COLORS = [...]` |
| Typewriter speed | `setInterval(...,65)` and `setTimeout(next,500)` inside `startTypewriter()` |
| Tree position | `rollToX = (W < 780) ? W*0.5 : W*0.70` inside `startAnimation()` |
| Tree size | `const sc = Math.min(W,H) * .024` inside `buildHeartTree()` |
| Number of leaves | the `for` loops inside `spawnLeaves()` |
| Number of ambient hearts | `Math.min(200, Math.max(120, Math.round(W*H/9500)))` inside `initParticles()` |

The click-me heart text is in the HTML, in `<div class="label">`.

## How it works

On click, the script runs through a small phase machine:

```
idle  ──click──▶  drop  ──gravity──▶  roll  ──ease-out──▶  settle  ──fade──▶  grow
```

In `drop`, the heart falls from its DOM position (captured with `getBoundingClientRect`) to ground level using `easeInQuad`. In `roll` it slides across with `easeOutCubic`, rotates like a wheel, and hops on a damped sine wave. Then it fades in `settle`, and in `grow` the branches draw segment by segment, the leaves bloom, and the typewriter starts.

The trail is simply every frame's heart position pushed into an array and drawn as a two-pass glowing polyline: a wide soft glow under a crisp light-pink core.

For the tree shape, the heart curve is sampled at 26 points in each direction and the points are connected as branches. Both spines start at the bottom stem and meet at the top dip.

## Files

```
.
├── birthday.html          # the whole thing
├── tests/
│   └── birthday.test.mjs  # checks the button, live region and reduced-motion paths
└── README.md              # you're reading it
```

## Tests

`node --test tests/birthday.test.mjs` (Node 18+). The tests read `birthday.html`. They check the button and the polite live region, the reduced-motion paths, and that the inline script still parses.

## License

MIT. Do whatever you want with it. If you make someone smile with it, that's enough.
