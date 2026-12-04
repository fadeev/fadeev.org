/*
 * Records the hidden /timeline reel as a video for X.
 *
 *   npm run record:timeline
 *
 * writes recordings/timeline.mp4 (1920×1080, 60 fps, H.264 High, BT.709 4:2:0,
 * no sound: what X takes as it is) and
 * recordings/poster.png (the fan of Anuma screens, for the cover). It bundles
 * the page and serves the site itself, so the dev server needn't be running.
 *
 * The page works out every frame from a single time, so this steps that
 * clock one frame at a time, seeking the clips with it, and screenshots each:
 * the video comes out the same however long a frame takes to draw.
 *
 * Options, after `npm run record:timeline --`:
 *   --fps 30           another frame rate
 *   --scale 2          draw at 2× and scale down, for smoother edges (slower)
 *   --at 3,7.5         only stills at those seconds, as recordings/at-3.png…
 *   --query bento=six  extra page parameters, such as which bento to use
 *   --vertical         the 9:16 version for a story, 1080×1920, written as
 *                      recordings/timeline-vertical.mp4 (with --fps 30 for Telegram)
 *
 * Needs Google Chrome and ffmpeg (brew install ffmpeg). CHROME=/path/to/chrome
 * points it at another Chrome.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { once } from "node:events";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.dirname(fileURLToPath(import.meta.url));

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith("--")) pairs.push([arg.slice(2), all[i + 1]?.startsWith("--") ? true : all[i + 1] ?? true]);
    return pairs;
  }, []),
);
const fps = Number(args.fps ?? 60);
const vertical = Boolean(args.vertical);
const [width, height] = vertical ? [1080, 1920] : [1920, 1080];
const name = vertical ? "timeline-vertical" : "timeline";
const scale = Number(args.scale ?? 1);
const out = path.resolve(root, args.out ?? "recordings");
const stills = typeof args.at === "string" ? args.at.split(",").map(Number) : [];
fs.mkdirSync(out, { recursive: true });

// the page's script, bundled with the site's laptop as Netlify does
execFileSync(process.execPath, [path.join(root, "build.js")], { stdio: "ignore" });

// the site, served from this folder, with /timeline as Netlify serves it;
// clips answer range requests, so the page can seek them
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".mp4": "video/mp4", ".glb": "model/gltf-binary" };
const server = http.createServer((req, res) => {
  let file = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (file === "/timeline") file = "/timeline.html";
  file = path.join(root, file);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) return res.writeHead(404).end();
    const type = types[path.extname(file)] ?? "application/octet-stream";
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
    if (!range) {
      res.writeHead(200, { "Content-Type": type, "Content-Length": stat.size, "Accept-Ranges": "bytes" });
      return fs.createReadStream(file).pipe(res);
    }
    const start = range[1] ? Number(range[1]) : stat.size - Number(range[2]);
    const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    res.writeHead(206, { "Content-Type": type, "Content-Length": end - start + 1, "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${start}-${end}/${stat.size}` });
    fs.createReadStream(file, { start, end }).pipe(res);
  });
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const { port } = server.address();

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--hide-scrollbars", "--force-color-profile=srgb", "--autoplay-policy=no-user-gesture-required"],
});

try {
  const page = await browser.newPage();
  page.on("console", (message) => message.type() === "warning" || message.type() === "error" ? console.warn(message.text()) : null);
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  // the clips keep a connection open, so the page is ready when it says so, not when the network is quiet
  const query = [vertical && "vertical", typeof args.query === "string" && args.query].filter(Boolean).map((q) => `&${q}`).join("");
  await page.goto(`http://127.0.0.1:${port}/timeline?record${query}`, { waitUntil: "load" });
  await page.evaluate(() => window.timeline.ready);
  const { duration, poster } = await page.evaluate(() => ({ duration: window.timeline.duration, poster: window.timeline.poster }));

  const frameAt = async (t) => {
    await page.evaluate((t) => window.timeline.seek(t), t);
    return page.screenshot({ type: "png" });
  };

  if (stills.length) {
    for (const t of stills) fs.writeFileSync(path.join(out, `at-${t}.png`), await frameAt(t));
    console.log(`${stills.length} stills in ${path.relative(root, out)}/`);
  } else {
    const video = path.join(out, `${name}.mp4`);
    const ffmpeg = spawn("ffmpeg", [
      "-y", "-loglevel", "error",
      "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
      // as X asks for it: H.264 High, 4:2:0, closed GOPs, a keyframe every two
      // seconds, moov first; the frames turned to YUV as HD video is (BT.709)
      // and tagged so, or players read the colours slightly off
      "-vf", `scale=${width}:${height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,` +
        "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
      "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.2", "-preset", "slow", "-crf", "16",
      "-g", String(fps * 2), "-r", String(fps), "-movflags", "+faststart",
      video,
    ], { stdio: ["pipe", "inherit", "inherit"] });
    const finished = once(ffmpeg, "close");

    // the last frame is the first again, so the loop on X has no seam
    const frames = Math.round(duration * fps);
    for (let i = 0; i < frames; i++) {
      if (!ffmpeg.stdin.write(await frameAt(i / fps))) await once(ffmpeg.stdin, "drain");
      if (i % fps === 0) process.stdout.write(`\r${(i / fps).toFixed(0)} / ${duration.toFixed(1)} s`);
    }
    ffmpeg.stdin.end();
    const [code] = await finished;
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);

    const posterFile = vertical ? "poster-vertical.png" : "poster.png";
    fs.writeFileSync(path.join(out, posterFile), await frameAt(poster));
    console.log(`\n${path.relative(root, video)} (${frames} frames) and ${path.relative(root, out)}/${posterFile}`);
  }
} finally {
  await browser.close();
  server.close();
}
