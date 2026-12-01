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
