/*
 * Writes a copy of index.html for each page the shelf opens, at
 * purpose.html, anuma.html, zetachain.html, ignite.html and about.html,
 * which Netlify serves at /purpose and the rest. Each copy is the same
 * page, which opens its case study or About from the address, but with a
 * title, description and link preview of its own, so a shared link shows
 * that page's card. Netlify runs it on every deploy (see netlify.toml);
 * the copies aren't kept in the repository. Run it with `node build.js`.
 */
const { readFileSync, writeFileSync } = require("fs");

// Bundle the browser modules into the published site; node_modules isn't a public asset.
require("esbuild").buildSync({
  entryPoints: { hardware: "devices/hardware.js", portfolio: "laptop-3d/portfolio.js", viewer: "laptop-3d/model.js", timeline: "timeline.js" },
  outdir: "assets/laptop",
  bundle: true,
  splitting: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "eof",
});

const site = "https://fadeev.org";
const name = "Denis Fadeev";

const pages = {
  purpose: {
    title: "Purpose",
    description: "Purpose, a money app Denis Fadeev designed and built as a concept: cash, stocks and crypto in one list, accounts shared with someone, and an assistant you can ask about any of it.",
    alt: "Purpose on an iPhone: a note on the day, above cash, coins and shares",
  },
  anuma: {
    title: "Anuma",
    description: "What Denis Fadeev designed and built at Anuma, multiplayer AI for real life: People Nearby, memory, the things its AI makes, and the SDK under it.",
    alt: "Anuma on two iPhones, in light and dark: its map of people nearby, and a chat with its AI",
  },
  zetachain: {
    title: "ZetaChain",
    description: "How Denis Fadeev led developer experience at ZetaChain: the toolkit, CLI and localnet, the docs and tutorials, and the talks and workshops.",
    alt: "ZetaChain's docs on a laptop, with two terminals running a cross-chain swap",
  },
  ignite: {
    title: "Tendermint",
    description: "Denis Fadeev created Ignite CLI, which dYdX, Celestia, Sei, Wormhole and Dymension were built with, and built and led the team behind it.",
    alt: "Ignite's wallet on a display, with a terminal serving a new chain",
  },
  about: {
    title: "About",
    description: "Denis Fadeev turns new technology into products people can use: most recently Anuma, and before it Ignite CLI and developer experience at ZetaChain.",
    alt: "Denis Fadeev on stage at ETH Hong Kong, answering into a microphone from an armchair",
  },
};

const html = readFileSync(`${__dirname}/index.html`, "utf8");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// swaps one tag's value, failing loudly if the tag has moved or changed
function swap(page, pattern, value) {
  if (!pattern.test(page)) throw new Error(`index.html no longer has ${pattern}`);
  return page.replace(pattern, (_, before, after) => `${before}${value}${after}`);
}

for (const [id, { title, description, alt }] of Object.entries(pages)) {
  const url = `${site}/${id}`;
  let page = html;
  page = swap(page, /(<title>)[^<]*(<\/title>)/, `${title} · ${name}`);
  page = swap(page, /(<meta name="description" content=")[^"]*(")/, escape(description));
  page = swap(page, /(<link rel="canonical" href=")[^"]*(")/, url);
  page = swap(page, /(<meta property="og:url" content=")[^"]*(")/, url);
  page = swap(page, /(<meta property="og:title" content=")[^"]*(")/, `${title} · ${name}`);
  page = swap(page, /(<meta property="og:description" content=")[^"]*(")/, escape(description));
  // the same ?v= as the shelf's own preview, so a retaken picture isn't served from a cache
  const version = html.match(/images\/preview\.jpg(\?v=[^"]*)?"/)[1] ?? "";
  page = swap(page, /(<meta property="og:image" content=")[^"]*(")/, `${site}/images/preview-${id}.jpg${version}`);
  page = swap(page, /(<meta property="og:image:alt" content=")[^"]*(")/, escape(alt));
  writeFileSync(`${__dirname}/${id}.html`, page);
  console.log(`${id}.html`);
}
