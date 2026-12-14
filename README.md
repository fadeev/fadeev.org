# fadeev.org

Denis Fadeev's portfolio: a sideways shelf of products, each opening a case study, and an About page behind the ⓘ.

It's a static site: `index.html` holds every page, `site.css` and `site.js` the styles and interactions, and `images/` and `fonts/` the rest.

## Running it

```sh
npm install
npm run dev
```

serves the site at http://localhost:8080, reloading on every save. Every address serves `index.html`, which opens the case study or About that the address names.

## Deploying

The shelf shows WebP renders of the iPhone and Pro Display XDR. The Purpose, Anuma and Tendermint case studies load the corresponding meshopt-compressed GLBs in `devices/`, with the existing videos and wallet over their screens.

Purpose plays first on the shelf. When both phones are visible they take turns, and pointing at or focusing a phone gives it the next turn immediately. The balloon comes from `folio/site/teasers/phone/balloon.png`. The short clip `images/purpose-preview.mp4` comes from `folio/site/teasers/takes/launch5-bitcoin.mp4`, encoded with ffmpeg at `-vf fps=60,scale=804:1748:flags=lanczos -pix_fmt yuv420p -c:v libx264 -preset fast -crf 16 -movflags +faststart -an`. Its first frame is the poster.

The Purpose case study plays the full `images/purpose-highlight.mp4`. Keep and Trade show Bitcoin from `folio/site/teasers/takes/launch5-keep.mp4` at 5.7 seconds and `launch5-bitcoin.mp4` at 6.835 seconds, with `crop=1206:1676:0:218,scale=720:1000:flags=lanczos`. Degen is from the full recording at 64 seconds with `crop=540:750:0:96`.

The four short clips loop in view. Click or tap any recording to pause or resume it. With reduced motion all recordings wait for a click or tap. The drag, pair and approve clips are from `folio/site/video/`, scaled to 640 × 880. The Ask clip starts at 70.50 seconds in the full recording and runs for 8.22 seconds with `crop=540:954:0:86`. The posters are frames at 1.28 seconds for drag, 2.8 for pair, 1.42 for approve and 0.82 for Ask.

Anuma's idle map on the shelf is a frame from `anuma-chat-dark.mp4` at 0.35 seconds, cropped and scaled with `crop=1206:2622:195:195:exact=1,scale=540:1174:flags=lanczos`. It fades out over 360 ms when People Nearby starts playing. The case study keeps its light map.

The ZetaChain laptop uses Three.js and the GLB in `laptop-3d/`. The build bundles its browser modules with esbuild. After editing those modules, run `node build.js` to refresh the bundles.

`laptop-3d/macbook.glb` is meshopt-compressed with WebP textures, 1.2 MB down from 10.6 MB. Its named nodes stay as they were, since the lid's hinge and the screen are found by name. To compress a new version of the model the same way:

```sh
npx @gltf-transform/cli@4 optimize source.glb laptop-3d/macbook.glb --compress meshopt --texture-compress webp --texture-size 2048 --simplify false --join false --flatten false --instance false --palette false
```

Netlify hosts the site. On each deploy it runs `node build.js`, which writes a copy of `index.html` for each page (`purpose.html`, `anuma.html`, `zetachain.html`, `ignite.html`, `about.html`) with that page's own title, description and link preview, and `netlify.toml` serves them at `/purpose` and the rest. The copies aren't kept in the repository.

The link previews are screenshots in `images/preview*.jpg`, 2400 by 1260, retaken by hand when a page's top changes: the page at the top of a 1200×630 window at 2×, with the ⓘ, Back and the shelf's Terminal windows hidden and the recordings on their first frame. After retaking them, raise the `?v=` on `preview.jpg` in `index.html` (the build gives every page's preview the same one), so X, LinkedIn, Slack and Messages fetch the new pictures instead of cached ones.

## The timeline video

`/timeline` is a hidden page, linked from nowhere and marked noindex: a 44-second reel of products I worked on at ZetaChain and Anuma, at 1920×1080 on near-black, which keeps an edge on X's pure black, made to be recorded for X. It opens on the site's MacBook, shut, in the dark; ZetaChain comes up behind it, then dims as the lid opens, and the laptop pushes into the docs, with me talking over them in the corner (my face cam, cut from a screencast on ZetaChain's YouTube), until the pointer comes over Build with the CLI, my picture closes, it clicks, and a Terminal window, drawn as the site draws its own, opens over them for two commands. It closes, Swap.sol, the app the first one made, opens, and the camera dives into its declaration, which is left as a single line of code on black. Its Swap arcs out of the line into its tile, at the top of a grid of the ZetaChain work beside the title Developer experience: the six apps, the tools, the docs and the teaching, which ripples out from where it lands and scrolls up past the frame. Its Talks tile is a card already playing the hall at the Web3 Festival keynote in Hong Kong, and it opens out to fill the frame. Then the talks, in the conferences' own footage: the hall and the keynote's opening seconds, then the streams of FILBangalore and Restaking & Infra Day in Dubai with their logos, then the podium at ETHSeoul, which plays on as the frame turns out to be the inside of a letter of Anuma, the word shrinking into place with the talk inside it, since Anuma came out of the ZetaChain years. The letters light up, the site's iPhone rises in front of the word as ZetaChain's laptop opened in front of its own, and four more phones fan out from behind it. It ends on the laptop and the phone together, with the site's address under them, then the address and the phone go, the lid closes and the laptop rests, shut in the dark, for two seconds: the first frame again, so the video loops without a seam. Headlines come up a word at a time, and the camera never quite holds still. It shows the products for themselves, with no job titles or credits; the address at the end is the only thing that points back to me. It plays on load, R replays it, space pauses it and `?t=12.5` holds it at a moment.

The page is `timeline.html` and `timeline.js`, which `build.js` bundles into `assets/laptop/timeline.js` beside the laptop. The words, clips and pictures are listed at the top of `timeline.js`; the beats are timed below them, and `PACING` lengthens or shortens a hold without retiming everything after it. The phone clips are the site's own, 540 pixels wide, which is why the phones are never shown larger than about that; full-resolution recordings in `CLIPS` would let them come closer. The talk clips are cut from the conferences' YouTube recordings and graded a little deeper; `TALKS` sets how long each is on. Job titles in the conferences' captions are patched out, and their names and logos kept. In the keynote, the festival's corner logo and the stage screen's live machine caption, which garbles the name, are patched out too: the caption along the camera's measured pan, the logo with backdrop from just below it, moved by a whole number of the LED wall's scan lines so they carry on unbroken.

```sh
npm run record:timeline
```

builds the page, steps its clock one frame at a time in headless Chrome, seeking the clips with it, and writes `recordings/timeline.mp4` (1920×1080 at 60 fps, H.264 High, BT.709 4:2:0, no sound: what X takes as it is) and `recordings/poster.png`, the fan of Anuma screens. It needs Google Chrome and ffmpeg; `-- --fps 30` and `-- --scale 2` change the recording, and `-- --at 3,7.5` writes only stills at those seconds.

`/timeline?vertical` is the same story laid out again for a 9:16 story on Telegram or Instagram, not cropped: the laptop fills the width with ZetaChain over it, the bento's title stays put above its grid while the grid scrolls sideways, the camera shots fill the tall frame with a crop that follows me as the camera moves, the two streams (FILBangalore and Dubai) are cut apart and stacked as the conference's name, my camera and my slide, the phones fan out under Anuma's headline, and the end is the 16:9 one, the laptop off the left edge behind the phone, held over the address. Every word stays between 250 px from the top and 300 px from the bottom, clear of the apps' bars. `npm run record:timeline -- --vertical --fps 30` writes `recordings/timeline-vertical.mp4`, 1080×1920 at 30 fps, about 40 seconds.

The laptop is [MacBook Pro M3 16 inch 2024](https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4) by jackbaeten, under CC BY 4.0, so a post of the video needs that credit too.
