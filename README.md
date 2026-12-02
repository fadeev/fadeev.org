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

The shelf shows WebP renders of the iPhone and Pro Display XDR. The Anuma and Tendermint case studies load the corresponding meshopt-compressed GLBs in `devices/`, with the existing videos and wallet over their screens.

The ZetaChain laptop uses Three.js and the GLB in `laptop-3d/`. The build bundles its browser modules with esbuild. After editing those modules, run `node build.js` to refresh the bundles.

`laptop-3d/macbook.glb` is meshopt-compressed with WebP textures, 1.2 MB down from 10.6 MB. Its named nodes stay as they were, since the lid's hinge and the screen are found by name. To compress a new version of the model the same way:

```sh
npx @gltf-transform/cli@4 optimize source.glb laptop-3d/macbook.glb --compress meshopt --texture-compress webp --texture-size 2048 --simplify false --join false --flatten false --instance false --palette false
```

Netlify hosts the site. On each deploy it runs `node build.js`, which writes a copy of `index.html` for each page (`anuma.html`, `zetachain.html`, `ignite.html`, `about.html`) with that page's own title, description and link preview, and `netlify.toml` serves them at `/anuma` and the rest. The copies aren't kept in the repository.

The link previews are screenshots in `images/preview*.jpg`, 2400 by 1260, retaken by hand when a page's top changes: the page at the top of a 1200×630 window at 2×, with the ⓘ, Back, the cat and the shelf's Terminal windows hidden and the recordings on their first frame. After retaking them, raise the `?v=` on `preview.jpg` in `index.html` (the build gives every page's preview the same one), so X, LinkedIn, Slack and Messages fetch the new pictures instead of cached ones.

## The timeline video

`/timeline` is a hidden page, linked from nowhere and marked noindex: a 27-second reel of products I worked on at ZetaChain and Anuma, at 1920×1080 on black, made to be recorded for X. It opens on ZetaChain, lit, with the site's MacBook shut in front of it; the word dims as the lid opens, and the laptop pushes into the docs, where the pointer clicks Build with the CLI and a terminal opens out of it. The camera pulls back to the CLI's three commands; Swap.sol, the app the first one made, opens, and the camera dives into its declaration, which is left as a single line of code on black. Its Swap arcs out of the line into a grid of the six apps, which ripples out from where it lands, with the laptop rising inside a tile. The reel cuts to the Hong Kong keynote, then to the top of the site's iPhone, which the camera pulls back from as four more phones fan out from behind it. It ends on the laptop and the phone together, and the lid closes in front of the word, which lights up again as the first frame, so the video loops without a seam. Headlines come up a word at a time, and the camera never quite holds still. It shows the products for themselves, with no job titles or credits. It plays on load, R replays it, space pauses it and `?t=12.5` holds it at a moment.

The page is `timeline.html` and `timeline.js`, which `build.js` bundles into `assets/laptop/timeline.js` beside the laptop. The words, clips and pictures are listed at the top of `timeline.js`; the beats are timed below them, and `PACING` lengthens or shortens a hold without retiming everything after it. The clips are the site's own, 540 pixels wide, which is why the phone is never shown larger than about that; full-resolution recordings in `CLIPS` would let it come closer. The keynote photo's live caption, a machine transcript that garbles the name, is retouched out as the page loads, for the reel only.

```sh
npm run record:timeline
```

builds the page, steps its clock one frame at a time in headless Chrome, seeking the clips with it, and writes `recordings/timeline.mp4` (H.264, 60 fps, yuv420p) and `recordings/poster.png`, the fan of Anuma screens. It needs Google Chrome and ffmpeg; `-- --fps 30` and `-- --scale 2` change the recording, and `-- --at 3,7.5` writes only stills at those seconds.

The laptop is [MacBook Pro M3 16 inch 2024](https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4) by jackbaeten, under CC BY 4.0, so a post of the video needs that credit too.
