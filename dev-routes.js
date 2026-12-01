/**
 * For `npm run dev`. live-server answers an address it has no file for with
 * index.html, so /cv would open the shelf. Netlify serves /cv from cv.html
 * (see netlify.toml); this does the same locally, and the address stays /cv.
 *
 * The shelf's own pages (/anuma, /about and the rest) are left to index.html,
 * so they show its latest edits rather than the copies build.js wrote at start.
 */
const own = new Set(["/cv"]);

module.exports = (req, res, next) => {
  const [path, query] = req.url.split("?");
  if (own.has(path)) req.url = path + ".html" + (query ? "?" + query : "");
  next();
};
