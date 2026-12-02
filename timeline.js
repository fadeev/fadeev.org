/*
 * The reel at /timeline (see timeline.html): ZetaChain, then Anuma, in 26
 * seconds, for a post on X. build.js bundles this file into
 * /assets/laptop/timeline.js, beside the site's own laptop.
 *
 * The laptop is the site's 3D MacBook, its lid opening on the clock and its
 * screen drawn here: the docs, a terminal, an editor. The phones are the
 * site's iPhone, rendered once, with the Anuma clips playing in them.
 *
 * Everything on screen is worked out from one time, so a recording can step
 * the clock a frame at a time (record-timeline.mjs) and come out the same
 * however long a frame takes. window.timeline is what the recorder uses.
 */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createMacBook, closedAngle} from './laptop-3d/macbook.js';

// ---------------------------------------------------------------- the words

const COPY = {
  // the products, shown for themselves: no job titles, no claims of who made what
  zetachain: {word: 'ZetaChain'},
  cli: {
    label: 'ZetaChain CLI',
    headline: 'Up and running in three commands.',
    // one for each command the terminal runs
    pills: ['Start a universal app', 'Run every chain locally', 'Check balances'],
  },
  examples: {
    // trimmed from the declaration in zeta-chain/example-contracts, examples/swap/contracts/Swap.sol
    code: ['contract ', 'Swap', ' is UniversalContract {'],
  },
  bento: {
    label: 'ZetaChain',
    headline: 'Six apps to build on.',
    // the six folders in zeta-chain/example-contracts/examples
    tiles: {hello: 'Hello', call: 'Call', swap: 'Swap', messaging: 'Messaging', nft: 'NFT', token: 'Token'},
  },
  stage: {
    label: 'Keynote at Web3 Festival, Hong Kong, 2024',
    // the talk's own title, on the slide beside the speaker's name
    headline: ['Bring Bitcoin to Web3.'],
  },
  anuma: {word: 'Anuma', label: 'Anuma', headline: 'Multiplayer AI for real life.'},
};

const DOCS = '/images/zetachain-docs-universal-app-2025-09.png';
const PHOTO = '/images/web3-festival-hong-kong-2024-keynote.jpg';
// from: where in the clip it starts, in seconds, chosen so that while the fan
// is open each one shows its own screen rather than the map they open on;
// until: where it stops and holds, before the recording goes on to a loading screen
const CLIPS = {
  nearby: {src: '/images/anuma-nearby.mp4', from: 0, until: 8}, // the map, then Priya's profile: the centre phone
  chat: {src: '/images/anuma-chat-flow.mp4', from: 23.3},     // a reply streaming in
  memory: {src: '/images/anuma-memory.mp4', from: 4.4},     // the memories board, past its blank frame
  dm: {src: '/images/anuma-dm.mp4', from: 18.3},              // a conversation, and its reactions
  profile: {src: '/images/anuma-profile.mp4', from: 2.3},     // a profile and its aura
};

// the terminal on the laptop, in the CLI's own formatting (zeta-chain/cli and
// zeta-chain/toolkit), and site.js's localnet for the second command
const PROMPT = 'fadeev@MacBook-Pro ~ % ';
const SIGNER = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'; // anvil's first account
const TERMINAL = [
  {command: 'npx zetachain new', at: 5.15, output: [
    [['green', '✔'], ['bold', ' Which example do you want to create?'], ['cyan', ' swap']],
    [],
    [['', 'Created swap']],
  ]},
  {command: 'npx zetachain localnet start', at: 6.1, output: [
    [['dim', '[LOCALNET] Starting anvil on port 8545 with args: -q']],
    [],
    // the chains it deploys to, as localnet heads each one's table of contracts
    [['bold', 'Ethereum (11155112)']],
    [['bold', 'ZetaChain (31337)']],
    [['bold', 'BNB (98)']],
  ]},
  {command: 'npx zetachain query balances', at: 7, output: [
    [['green', '✔'], ['', ' Successfully fetched balances']],
    [],
    [['', `EVM: ${SIGNER}`]],
    [],
    [['', '┌─────────┬────────────┬─────────┬───────────┐']],
    [['', '│ (index) │ Chain      │ Token   │ Amount    │']],
    [['', '├─────────┼────────────┼─────────┼───────────┤']],
    [['', "│ 0       │ 'ethereum' │ 'ETH'   │ '10000.0' │"]],
    [['', "│ 1       │ 'bnb'      │ 'BNB'   │ '10000.0' │"]],
    [['', '└─────────┴────────────┴─────────┴───────────┘']],
  ]},
];

// ---------------------------------------------------------------- the clock
//
// The beats below are timed in story seconds. PACING then lengthens or
// shortens a stretch without retiming anything after it: each entry is
// [from, to, new length], so a hold can be tuned here alone.

const STORY = 26.65;
const PACING = [
  [.95, 2.4, .6],    // the docs before the push
  [3.4, 4.45, 1.1],  // the docs up close, and the pointer opening Terminal
  [5.35, 8.65, 3.7], // the CLI, room for three commands and the last one's table
  [12.25, 13.7, 1.4],// the six apps, all there
  [13.7, 15.6, 2.3], // on stage
  [17.7, 18.7, 1],   // the phone, before the fan
  [19.55, 21.9, 3],  // the fan
  [23.4, 25.3, 1.6], // the laptop and the phone together
];
const pace = [[0, 0]];
{
  let shift = 0;
  for (const [a, b, length] of PACING) {
    pace.push([a, a + shift]);
    shift += length - (b - a);
    pace.push([b, b + shift]);
  }
  pace.push([STORY, STORY + shift]);
}
const DURATION = pace.at(-1)[1];
const story = (t) => between(t, 1, 0);
const reel = (s) => between(s, 0, 1);
function between(value, from, to) {
  for (let i = 0; i < pace.length - 1; i++) {
    const a = pace[i], b = pace[i + 1];
    if (value <= b[from]) return b[from] > a[from] ? a[to] + (value - a[from]) * (b[to] - a[to]) / (b[from] - a[from]) : a[to];
  }
  return pace.at(-1)[to];
}

// ---------------------------------------------------------------- helpers

const clamp = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, u) => a + (b - a) * u;
const inOut = (u) => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
const settle = (u) => 1 - (1 - u) ** 5;          // what arrives slows as it lands
const smooth = (u) => u * u * (3 - 2 * u);        // the site's lid
const EASE = {in: (u) => u * u * u, out: (u) => 1 - (1 - u) ** 3, inOut, linear: (u) => u};

// keyframes: [time, values, easing into it]; w and h, sizes, change by ratio
function key(frames, t) {
  if (t <= frames[0][0]) return frames[0][1];
  for (let i = 0; i < frames.length - 1; i++) {
    const [a, p] = frames[i], [b, q, ease] = frames[i + 1];
    if (t > b) continue;
    const u = (EASE[ease] ?? inOut)(clamp((t - a) / (b - a))), out = {};
    for (const k in p) out[k] = k === 'w' || k === 'h' ? Math.exp(lerp(Math.log(p[k]), Math.log(q[k]), u)) : lerp(p[k], q[k], u);
    return out;
  }
  return frames.at(-1)[1];
}

// things that come into place: [element, in, out, fade-in, fade-out, rise, how].
// How depends on what it is: headlines come into focus a word at a time
// ('blur'), tiles grow slightly into place ('scale'), and the rest rise a
// little as they fade up, or only fade when they don't rise.
const fades = [];
function fade(element, from, to, fadeIn = .5, fadeOut = .25, rise = 20, how = 'rise') {
  fades.push([element, from, to, fadeIn, fadeOut, rise, how]);
  element.style.opacity = 0;
  return element;
}
function shown([element, from, to, fadeIn, fadeOut, rise, how], t) {
  if (t < from || t >= to) return element.style.opacity = 0;
  const p = fadeIn ? settle(clamp((t - from) / fadeIn)) : 1;
  const out = fadeOut ? clamp((to - t) / fadeOut) : 1;
  element.style.opacity = (how === 'blur' ? clamp(p * 1.4) : p) * out;
  element.style.transform = how === 'scale' ? `scale(${lerp(.94, 1, p).toFixed(4)})` : rise ? `translateY(${(1 - p) * rise}px)` : '';
  const blur = how === 'blur' ? (1 - p) * 6 : 0;
  element.style.filter = blur > .05 ? `blur(${blur.toFixed(2)}px)` : '';
}
// a label, which only fades
const label = (element, from, to, fadeOut = .25) => fade(element, from, to, .3, fadeOut, 0, 'plain');

// a headline that comes up a word at a time, each word a beat after the last
function byWord(element, from, to, fadeIn = .7, fadeOut = .25, rise = 24, beat = .05) {
  let k = 0;
  const split = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType !== Node.TEXT_NODE) continue;
      const parts = child.textContent.split(/(\s+)/);
      const pieces = parts.map((part) => {
        if (!part.trim()) return document.createTextNode(part);
        const word = Object.assign(document.createElement('span'), {textContent: part});
        word.style.display = 'inline-block';
        fade(word, from + k++ * beat, to, fadeIn, fadeOut, rise, 'blur');
        return word;
      });
      child.replaceWith(...pieces);
    }
  };
  split(element);
  return element;
}

function add(parent, className, style = '', text) {
  const element = document.createElement('div');
  if (className) element.className = className;
  element.style.cssText = style;
  if (text != null) element.textContent = text;
  parent.append(element);
  return element;
}

const ICON = {
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  hello: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  call: '<path d="M7 17 17 7M9 7h8v8"/>',
  swap: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
  messaging: '<path d="M4 5h16v11H9l-5 4z"/>',
  nft: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m21 16-5-5-8 8"/>',
  token: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;

// ---------------------------------------------------------------- the stage

const frame = document.getElementById('frame');
const layer = () => add(frame, 'layer');
const words = layer();
const bento = layer();
const laptopCanvas = document.createElement('canvas');
laptopCanvas.className = 'laptop';
frame.append(laptopCanvas);
const phones = layer();
const open = layer();
const photoLayer = layer();
const captions = layer();
// the CLI and the example contracts each fill a page of the reel; see PAGES below
const cliPage = add(open, 'layer');
const examplesPage = add(open, 'layer');

// the words behind the devices
// ZetaChain is lit while the lid is shut, the first frame and the last, and
// dims behind the screen as the lid opens
const zetachainWord = () => add(words, 'giant', 'top:350px;font-size:320px;letter-spacing:-10px', COPY.zetachain.word);
const openingWords = [fade(zetachainWord(), 0, 2.5, 0, .3, 0), fade(zetachainWord(), 25.45, 99, .7, 0, 24)];
fade(add(words, 'giant', 'top:250px;font-size:420px;letter-spacing:-12px', COPY.anuma.word), 16.9, 19, .6, .4, 24);


// the CLI: the laptop centred under the headline, a row of pills under it, and
// one highlight sliding along them; each command it lands on types itself
const PILLS = 974;
const pillBacks = COPY.cli.pills.map((_, k) => fade(add(cliPage, 'pill-bg', `top:${PILLS}px`), 5.15 + k * .07, 9.75, .6, 0, 16));
const highlight = fade(add(cliPage, 'highlight', `top:${PILLS}px`), 5.1, 9.75, .2, 0, 0, 'plain');
const pills = COPY.cli.pills.map((text, k) => {
  const pill = add(cliPage, 'pill', `top:${PILLS}px`);
  pill.innerHTML = icon('plus');
  pill.append(text);
  return fade(pill, 5.15 + k * .07, 9.75, .6, 0, 16);
});
// the highlight carries the pills again in dark, so each letter turns dark
// exactly where the highlight covers it, as in a segmented control
highlight.style.overflow = 'hidden';
cliPage.append(highlight);
const darkPills = COPY.cli.pills.map((text) => {
  const pill = add(highlight, 'pill', 'position:absolute;top:0;color:#1d1d1f');
  pill.innerHTML = icon('plus');
  pill.append(text);
  return pill;
});
label(add(cliPage, 'label centered', 'top:36px', COPY.cli.label), 4.95, 9.75, 0);
byWord(add(cliPage, 'headline centered', 'top:92px;font-size:108px', COPY.cli.headline), 5.05, 9.75, .7, 0);

// the line of Swap.sol the camera dives into: as it lands, this takes over from
// the editor's own `contract Swap is`, which it sits exactly on, and only once
// the editor has gone does the rest of the declaration follow
const code = add(examplesPage, 'code centered', 'top:620px');
const [before, word, after] = COPY.examples.code;
const baseline = Object.assign(document.createElement('span'), {style: 'display:inline-block;width:0;height:0'});
const swapInCode = Object.assign(document.createElement('span'), {textContent: word});
const restOfLine = Object.assign(document.createElement('i'), {textContent: after.replace(/^ is/, ''), style: 'font-style:normal'});
code.append(baseline, before, swapInCode, ' is', restOfLine);
label(code, 9.65, 10.7);

// the six apps. Swap's tile is there first, alone, for the word to land in;
// its landing sets the rest rippling out from it, nearest first
label(add(bento, 'label', 'left:140px;top:90px', COPY.bento.label), 10.4, 14.8, 0);
byWord(add(bento, 'headline', 'left:140px;top:146px', COPY.bento.headline), 10.45, 14.8, .7, 0);
const column = (1640 - 100) / 6, row = 320;
const cell = (c, r, columns, rows) => ({x: 140 + c * (column + 20), y: 340 + r * (row + 20), w: columns * column + (columns - 1) * 20, h: rows * row + (rows - 1) * 20});
const SWAP_CELL = cell(4, 0, 2, 1);
const ripple = ({x, y, w, h}) => x === SWAP_CELL.x && y === SWAP_CELL.y ? 10.4 : 11.1 + Math.hypot(x + w / 2 - (SWAP_CELL.x + SWAP_CELL.w / 2), y + h / 2 - (SWAP_CELL.y + SWAP_CELL.h / 2)) / 1400 * .55;
let swapTile, swapLabel;
for (const [name, c, r, columns, rows] of [
  ['', 0, 0, 2, 2], ['hello', 2, 0, 1, 1], ['call', 3, 0, 1, 1], ['swap', 4, 0, 2, 1],
  ['messaging', 2, 1, 2, 1], ['nft', 4, 1, 1, 1], ['token', 5, 1, 1, 1],
]) {
  const box = cell(c, r, columns, rows), at = ripple(box);
  const tile = add(bento, 'tile', `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`);
  if (name) {
    tile.insertAdjacentHTML('beforeend', icon(name));
    const name_ = document.createElement('b');
    name_.textContent = COPY.bento.tiles[name];
    tile.append(name_);
    if (name === 'swap') [swapTile, swapLabel] = [tile, name_];
  }
  fade(tile, at, 14.8, name === 'swap' ? .4 : .6, 0, 0, name === 'swap' ? 'plain' : 'scale');
}
const flyingCode = add(open, 'flying', '', word);
const flyingLabel = add(open, 'flying sans', '', word);

// on stage, its floor fading into the black Anuma comes up out of
const photo = add(photoLayer, 'photo');
const stageImage = Object.assign(new Image(), {alt: ''});
photo.append(stageImage);

// The screen beside the slide shows a live machine caption of the talk, which
// garbles the name. It's retouched out here, for the reel only: its backdrop
// is a vertical gradient, so each column is rebuilt from the pixels just above
// and just below the caption.
async function retouchedPhoto() {
  const source = Object.assign(new Image(), {src: PHOTO});
  await source.decode();
  const canvas = Object.assign(document.createElement('canvas'), {width: source.naturalWidth, height: source.naturalHeight});
  const g = canvas.getContext('2d');
  g.drawImage(source, 0, 0);
  const scale = source.naturalWidth / 1800;  // the caption's box, in the 1800-pixel original
  const [x0, x1, y0, y1] = [0, 500, 541, 636].map((v) => Math.round(v * scale));
  const pixels = g.getImageData(x0, y0, x1 - x0, y1 - y0);
  const {data, width, height} = pixels;
  for (let x = 0; x < width; x++) {
    const top = x * 4, bottom = ((height - 1) * width + x) * 4;
    for (let y = 1; y < height - 1; y++) {
      const u = y / (height - 1), i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) data[i + c] = data[top + c] + (data[bottom + c] - data[top + c]) * u;
    }
  }
  g.putImageData(pixels, x0, y0);
  // a little blur over the patch, so it has the photo's grain-free softness
  g.save();
  g.beginPath();
  g.rect(x0, y0 + 2, x1 - x0, y1 - y0 - 4);
  g.clip();
  g.filter = 'blur(3px)';
  g.drawImage(canvas, 0, 0);
  g.restore();
  stageImage.src = canvas.toDataURL('image/jpeg', .94);
  await stageImage.decode();
}
label(add(photo, 'label', 'left:140px;top:104px', COPY.stage.label), 13.85, 99, 0);
const stageHeadline = add(photo, 'headline', 'left:140px;top:160px');
stageHeadline.innerHTML = COPY.stage.headline.join('<br>');
byWord(stageHeadline, 13.95, 99, .7, 0);

// Anuma, and the end
label(add(captions, 'label centered', 'top:40px', COPY.anuma.label), 18.95, 22.2, .3);
byWord(add(captions, 'headline centered', 'top:104px', COPY.anuma.headline), 19, 22.2, .7, .3);

// ---------------------------------------------------------------- the motion

// where the dive into Swap.sol lands, worked out by aimDive once the laptop
// and the code line are laid out
const DIVE = {x: 960, y: 540, w: 4547, o: 1}, DIVE_GONE = {...DIVE, o: 0};
// the laptop: where its screen's centre sits in the frame, and how wide the screen is
const LAPTOP = [
  [0, {x: 960, y: 720, w: 700, o: 1}], [2.4, {x: 960, y: 720, w: 700, o: 1}],
  [3.4, {x: 960, y: 590, w: 1500, o: 1}], [4.45, {x: 960, y: 591, w: 1525, o: 1}, 'linear'],
  // the CLI; then Swap.sol, the app it just made, opens, and the camera dives
  // into its declaration, landing where the code line takes over; the editor
  // goes, leaving the line
  [5.35, {x: 960, y: 560, w: 940, o: 1}], [8.65, {x: 960, y: 561, w: 950, o: 1}, 'linear'],
  [9.65, DIVE], [9.8, DIVE], [10, DIVE_GONE],
  // up into the six apps' big tile
  [11.64, {x: 407, y: 1070, w: 400, o: 0}], [11.65, {x: 407, y: 1070, w: 400, o: 1}],
  [12.25, {x: 407, y: 670, w: 400, o: 1}, 'out'], [13.7, {x: 407, y: 670, w: 400, o: 1}], [13.71, {x: 407, y: 670, w: 400, o: 0}],
  // up from below the frame, behind the phone, for the end
  [22.39, {x: 880, y: 1500, w: 900, o: 0}], [22.4, {x: 880, y: 1500, w: 900, o: 1}], [23.4, {x: 880, y: 600, w: 900, o: 1}, 'out'],
  [25.3, {x: 875, y: 602, w: 930, o: 1}, 'linear'], [26, {x: 960, y: 720, w: 700, o: 1}],
];
// when each beat's own layer is on screen: the CLI until its dive ends, the
// six apps until the cut to the stage, the stage until the cut to Anuma
const SHOWN = (t) => [[cliPage, 0, 9.75], [examplesPage, 9.5, 11.35], [bento, 10.1, 13.7], [photoLayer, 13.7, 15.6], [phones, 15.6, 99]];
// the six apps' big tile, which the laptop rises inside
const BIG_TILE = {x: 140, y: 340, w: 2 * (1640 - 100) / 6 + 20, h: 660};

// how far the lid is open, from shut (0) to upright (π/2)
const lid = (t) => Math.PI / 2 * (t < .15 ? 0 : t < .95 ? smooth((t - .15) / .8) : t < 25.85 ? 1 : 1 - smooth(clamp((t - 25.85) / .65)));

// the phones: centre and height. The reel cuts to the top of the centre one,
// as close as its 540-pixel clip stays sharp, and the camera pulls back from
// it; it's placed by its screen's top, so that edge moves steadily through the
// pull-back. closeUp and screenTop are set once the phone is drawn.
let closeUp = 4400, screenTop = .0244;
const byTop = (x, y, h, o) => ({x, top: y - h * (.5 - screenTop), h, o});
const centrePhone = () => [
  [0, {x: 960, top: 40, h: closeUp, o: 1}], [15.8, {x: 960, top: 40, h: closeUp, o: 1}],
  [17.3, byTop(960, 640, 680, 1)],
  [22.4, byTop(960, 640, 680, 1)], [23.4, byTop(1400, 689, 560, 1)],
  [25.3, byTop(1412, 695, 578, 1), 'linear'], [25.85, byTop(2300, 695, 578, 1), 'in'], [25.86, byTop(2300, 695, 578, 0)],
];
// out from behind the centre phone, and back
const fanned = (x0, x1, h, a, b, c, d, hidden) => [
  [0, {x: x0, y: 640, h, o: 0}], [a - .01, {x: x0, y: 640, h, o: 0}], [a, {x: x0, y: 640, h, o: hidden ? 1 : 0}],
  [b, {x: x1, y: 640, h, o: 1}, 'out'], [c, {x: x1, y: 640, h, o: 1}],
  [d, {x: x0, y: 640, h, o: hidden ? 1 : 0}, 'in'], [d + .01, {x: x0, y: 640, h, o: 0}],
];

// ---------------------------------------------------------------- the laptop

const laptop = {ready: false};
const LIGHT = .4;  // of the site's light
const screenCanvas = Object.assign(document.createElement('canvas'), {width: 2880, height: 1800});
const screen2d = screenCanvas.getContext('2d');
let drawnScreen = '';

async function setUpLaptop() {
  // the site's laptop, lit as the site lights it but dimmer: against the reel's
  // black, the site's light makes the Space Black aluminium read pale grey
  const {renderer, scene, hinge, screen, light} = await createMacBook(laptopCanvas);
  scene.environmentIntensity *= LIGHT;
  light.intensity *= LIGHT;
  renderer.setSize(1920, 1080, false);

  const texture = new T.CanvasTexture(screenCanvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // the screen's picture spans the display, as on the site
  const geometry = screen.geometry;
  geometry.computeBoundingBox();
  const {min, max} = geometry.boundingBox;
  const positions = geometry.attributes.position, uv = geometry.attributes.uv;
  for (let i = 0; i < positions.count; i++) uv.setXY(i, (positions.getX(i) - min.x) / (max.x - min.x), (max.z - positions.getZ(i)) / (max.z - min.z));
  uv.needsUpdate = true;
  screen.material = new T.MeshBasicMaterial({map: texture, side: T.DoubleSide});

  // the screen standing upright is what the frame is measured against
  hinge.rotation.x = closedAngle - Math.PI / 2;
  scene.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(screen);
  const camera = new T.PerspectiveCamera(15, 16 / 9, .02, 100);
  Object.assign(laptop, {
    renderer, scene, hinge, screen, texture, camera,
    centre: box.getCenter(new T.Vector3()),
    width: box.max.x - box.min.x,
    // the screen's height for its width, which the drawn screen is stretched to
    aspect: (box.max.y - box.min.y) / (box.max.x - box.min.x),
    focal: 540 / Math.tan(T.MathUtils.degToRad(7.5)),
    ready: true,
  });
}

// Puts the screen's centre at x, y in the frame, w pixels wide. As on the
// site, the camera looks straight at the laptop from the height of its base,
// so the screen is face-on and the base shows only its front edge; the lens
// is shifted to place it in the frame, rather than the camera moved, so it
// stays straight on wherever it sits.
const LEVEL = .12;
function frameLaptop({x, y, w}) {
  const {camera, centre, width, focal} = laptop;
  const distance = width * focal / w;
  camera.position.set(centre.x, LEVEL, centre.z + distance);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const p = camera.projectionMatrix.elements;
  p[8] = -(x - 960) / 960;
  p[9] = -((540 - y) / 540 - p[5] * (centre.y - LEVEL) / distance);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

let docsImage, docsBehind;
const COLOURS = {'': '#e5e5ea', bold: '#f5f5f7', dim: '#8e8e93', green: '#32d74b', cyan: '#64d2ff'};

// in the docs' own pixels: the Build with the CLI card, where the pointer
// clicks and the terminal opens out of, and the window it opens into
const CARD = {x: 1025, y: 983, w: 589, h: 194, r: 16};
const WINDOW = {x: 190, y: 220, w: 2500, h: 1420, r: 28};
const ROWS = 11;

let editorCanvas;
function drawScreen(t) {
  if (t >= 8.65 && t < 19.6) {
    // Swap.sol takes over from Terminal as the camera starts to dive, and the
    // rest of it goes dark around the line the camera lands on
    const shown = clamp((t - 8.65) / .25), dark = t < 10.5 ? smooth(clamp((t - 9.4) / .25)) : 0;
    const state = ['editor', shown.toFixed(2), dark.toFixed(2)].join();
    if (state === drawnScreen) return;
    if (!editorCanvas) {
      editorCanvas = Object.assign(document.createElement('canvas'), {width: 2880, height: 1800});
      drawEditor(editorCanvas.getContext('2d'));
    }
    const g = screen2d;
    if (shown < 1) drawCli(g, 8.649, true);
    drawnScreen = state;
    g.globalAlpha = shown;
    g.drawImage(editorCanvas, 0, 0);
    g.globalAlpha = 1;
    if (dark > 0) {
      g.fillStyle = `rgba(0,0,0,${dark})`;
      g.fillRect(0, 0, 2880, 1800);
      drawSource(g, DECLARATION);
    }
    laptop.texture.needsUpdate = true;
    return;
  }
  drawCli(screen2d, t);
}

// the docs, the pointer and Terminal, as they are at t; unless forced, only
// when something has changed since they were last drawn
function drawCli(g, t, force) {
  const cli = t < 8.65;
  // the pointer comes to the card and clicks it, and Terminal opens
  const reach = inOut(clamp((t - 3.5) / .6));
  const pointer = cli ? clamp((t - 3.45) / .15) * (1 - clamp((t - 4.28) / .12)) : 0;
  const press = cli && t >= 4.12 && t < 4.32;
  const opened = cli ? EASE.out(clamp((t - 4.25) / .18)) : 0;
  const typed = TERMINAL.map(({command, at}) => Math.round(clamp((t - at) / .5) * command.length));
  const printed = TERMINAL.map(({output, at}) => Math.max(0, Math.min(output.length, Math.floor((t - at - .58) / .04) + 1)));
  const typing = TERMINAL.some(({at}) => t >= at && t < at + .5);
  const caret = typing || t % .9 < .5;
  const state = [pointer && reach.toFixed(3), pointer.toFixed(2), press, opened.toFixed(3), ...typed, ...printed, caret].join();
  if (state === drawnScreen && !force) return;
  drawnScreen = state;

  g.drawImage(docsImage, 0, 0, 2880, 1800);
  if (press) roundRect(g, CARD, 'rgba(255,255,255,.1)');
  if (opened > 0) {
    if (!docsBehind) {
      docsBehind = Object.assign(document.createElement('canvas'), {width: 2880, height: 1800});
      const d = docsBehind.getContext('2d');
      d.filter = 'blur(18px) brightness(.4)';
      d.drawImage(docsImage, 0, 0, 2880, 1800);
    }
    g.globalAlpha = opened;
    g.drawImage(docsBehind, 0, 0);
    g.globalAlpha = 1;
    drawTerminal(g, opened, typed, printed, caret);
  }
  if (pointer > 0) {
    const x = lerp(2150, 1140, reach), y = lerp(1520, 1100, reach);
    drawPointer(g, x, y, press ? .88 : 1, pointer);
  }
  laptop.texture.needsUpdate = true;
}

function roundRect(g, {x, y, w, h, r}, fill, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
}

// macOS's arrow, its tip at x, y
function drawPointer(g, x, y, scale, alpha) {
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(4.4 * scale, 4.4 * scale);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 17);
  g.lineTo(4, 13.2);
  g.lineTo(6.8, 19.6);
  g.lineTo(9.6, 18.4);
  g.lineTo(6.9, 12.2);
  g.lineTo(12.2, 12.2);
  g.closePath();
  g.fillStyle = '#fff';
  g.strokeStyle = '#000';
  g.lineWidth = 1.1;
  g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,.45)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 1.5;
  g.fill();
  g.shadowColor = 'transparent';
  g.stroke();
  g.restore();
}

// a Terminal window, opening as macOS opens one, a quick swell into place; it
// keeps the last ROWS lines, as a terminal scrolls
function drawTerminal(g, opened, typed, printed, caret) {
  const swell = lerp(.94, 1, opened);
  const box = {x: WINDOW.x + WINDOW.w * (1 - swell) / 2, y: WINDOW.y + WINDOW.h * (1 - swell) / 2, w: WINDOW.w * swell, h: WINDOW.h * swell, r: WINDOW.r};
  g.save();
  g.globalAlpha = opened;
  g.save();
  g.shadowColor = 'rgba(0,0,0,.6)';
  g.shadowBlur = 80;
  g.shadowOffsetY = 24;
  roundRect(g, box, '#1c1c1e');
  g.restore();
  roundRect(g, box, 'transparent', 'rgba(255,255,255,.14)');
  const bar = 96 * box.h / WINDOW.h;
  ['#ff5f57', '#febc2e', '#28c840'].forEach((colour, i) => {
    g.fillStyle = colour;
    g.beginPath();
    g.arc(box.x + (52 + i * 50) * box.w / WINDOW.w, box.y + bar / 2, 15 * box.h / WINDOW.h, 0, 7);
    g.fill();
  });
  g.restore();
  const words = opened;
  if (opened < 1) return;

  const lines = [];
  TERMINAL.forEach(({command, output}, k) => {
    // each prompt waits for the command before it to finish
    if (k > 0 && printed[k - 1] < TERMINAL[k - 1].output.length) return;
    lines.push([['bold', PROMPT], ['', command.slice(0, typed[k])]]);
    lines.push(...output.slice(0, printed[k]));
  });
  const last = lines.at(-1)?.[0]?.[1] === PROMPT;
  g.globalAlpha = words;
  g.font = `76px ${MONO}`;
  lines.slice(-ROWS).forEach((parts, row, shown) => {
    let x = WINDOW.x + 72;
    const y = WINDOW.y + 225 + row * 106;
    for (const [style, text] of parts) {
      g.fillStyle = COLOURS[style] ?? COLOURS[''];
      g.fillText(text, x, y);
      x += g.measureText(text).width;
    }
    if (last && caret && row === shown.length - 1) {
      g.fillStyle = 'rgba(229,229,234,.75)';
      g.fillRect(x + 4, y - 61, 44, 80);
    }
  });
  g.globalAlpha = 1;
}

// the editor: Swap.sol, in the same monospace as the code line it hands over to
const MONO = '"SF Mono", ui-monospace, Menlo, monospace';
const EDITOR = {font: `38px ${MONO}`, x: 690, y: 160, line: 56};
const DECLARATION = 8;  // `contract Swap is`, the line the camera dives into
function drawEditor(g) {
  g.fillStyle = '#1e1e1e';
  g.fillRect(0, 0, 2880, 1800);
  g.fillStyle = '#181818';
  g.fillRect(0, 0, 520, 1800);
  g.fillStyle = '#252526';
  g.fillRect(520, 0, 2360, 90);
  g.fillStyle = '#1e1e1e';
  g.fillRect(520, 0, 330, 90);
  g.font = EDITOR.font;
  g.fillStyle = '#e5e5ea';
  g.fillText('Swap.sol', 560, 58);
  const files = ['swap', '  contracts', '    Swap.sol', '  scripts', '  test', '  foundry.toml', '  package.json', '  README.md'];
  files.forEach((file, i) => {
    if (i === 2) {
      g.fillStyle = '#37373d';
      g.fillRect(0, 130 + i * 58 - 42, 520, 58);
    }
    g.fillStyle = i === 2 ? '#ffffff' : '#a1a1a6';
    g.fillText(file, 40, 130 + i * 58);
  });
  SWAP_SOL.forEach((_, i) => {
    g.fillStyle = '#5a5a5f';
    g.textAlign = 'right';
    g.fillText(String(i + 1), 640, EDITOR.y + i * EDITOR.line);
    g.textAlign = 'left';
    drawSource(g, i);
  });
}
// one line of Swap.sol, coloured
function drawSource(g, i) {
  const source = SWAP_SOL[i];
  g.font = EDITOR.font;
  let x = EDITOR.x;
  const tokens = source.startsWith('//') ? [[source, '#6a9955']] : tokenize(source);
  for (const [text, colour] of tokens) {
    g.fillStyle = colour;
    g.fillText(text, x, EDITOR.y + i * EDITOR.line);
    x += g.measureText(text).width;
  }
}

// Solidity, coloured as a dark editor would: keywords, strings, numbers
function tokenize(source) {
  const tokens = [];
  let last = 0;
  for (const match of source.matchAll(/"[^"]*"|\b(pragma|solidity|import|from|contract|is|address|uint256|error|event|bytes|indexed|function|external|initializer|constructor|bool|memory|if|revert|struct|public)\b|\b\d[\d.]*\b/g)) {
    if (match.index > last) tokens.push([source.slice(last, match.index), '#d4d4d4']);
    const text = match[0];
    tokens.push([text, text.startsWith('"') ? '#ce9178' : /^\d/.test(text) ? '#b5cea8' : '#c586c0']);
    last = match.index + text.length;
  }
  if (last < source.length) tokens.push([source.slice(last), '#d4d4d4']);
  return tokens;
}

// the top of examples/swap/contracts/Swap.sol in zeta-chain/example-contracts
const SWAP_SOL = [
  '// SPDX-License-Identifier: MIT',
  'pragma solidity 0.8.26;',
  '',
  'import {IZRC20} from "@zetachain/protocol-contracts/contracts/zevm/interfaces/IZRC20.sol";',
  'import {SwapHelperLib} from "@zetachain/toolkit/contracts/SwapHelperLib.sol";',
  'import {BytesHelperLib} from "@zetachain/toolkit/contracts/BytesHelperLib.sol";',
  'import "@uniswap/v2-periphery/contracts/interfaces/IUniswapV2Router02.sol";',
  '',
  'contract Swap is',
  '    UniversalContract,',
  '    Initializable,',
  '    UUPSUpgradeable,',
  '    OwnableUpgradeable',
  '{',
  '    address public uniswapRouter;',
  '    uint256 public gasLimit;',
  '',
  '    error InvalidAddress();',
  '    error ApprovalFailed();',
  '    error TransferFailed(string);',
  '    error InsufficientAmount(string);',
  '',
  '    event TokenSwap(',
  '        bytes sender,',
  '        bytes indexed recipient,',
  '        address indexed inputToken,',
  '        address indexed targetToken,',
  '        uint256 inputAmount,',
  '        uint256 outputAmount',
  '    );',
];

// ---------------------------------------------------------------- the phones

// the site's iPhone, drawn once with its screen dark; the clips play on top
async function drawPhone() {
  const W = 1070, H = 2250;
  try {
    const {scene: model} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/devices/iphone.glb');
    const canvas = document.createElement('canvas');
    const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true, preserveDrawingBuffer: true});
    renderer.setSize(W, H, false);
    const scene = new T.Scene();
    const studio = new RoomEnvironment();
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(studio, .04).texture;
    scene.environmentIntensity = 1;
    studio.dispose();
    pmrem.dispose();
    const keyLight = new T.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight, model);
    const bounds = new T.Box3().setFromObject(model, true);
    const size = bounds.getSize(new T.Vector3());
    model.position.sub(bounds.getCenter(new T.Vector3()));
    model.updateMatrixWorld(true);
    let panel;
    model.traverse((mesh) => {
      if (mesh.material?.name !== 'COLOUR_Black_Screen') return;
      panel = new T.Box3().setFromObject(mesh, true);
      mesh.material = new T.MeshBasicMaterial({color: 0x000000});
    });
    if (!panel) throw new Error('the iPhone has no screen');
    const visibleHeight = Math.max(size.y, size.x * 900 / 428) * 1.003;
    const visibleWidth = visibleHeight * 428 / 900;
    const camera = new T.OrthographicCamera(-visibleWidth / 2, visibleWidth / 2, visibleHeight / 2, -visibleHeight / 2, .001, 10 * visibleHeight);
    camera.position.z = 3 * visibleHeight;
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    const corner = (x, y) => {
      const p = new T.Vector3(x, y, panel.max.z).project(camera);
      return {x: (p.x + 1) / 2, y: (1 - p.y) / 2};
    };
    const a = corner(panel.min.x, panel.max.y), b = corner(panel.max.x, panel.min.y);
    const url = canvas.toDataURL('image/png');
    renderer.dispose();
    renderer.forceContextLoss();
    return {url, screen: {x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y}};
  } catch (error) {
    // the site's still of the same phone, with its screen where the site puts it
    console.warn('Using the iPhone still.', error);
    return {url: '/devices/iphone.webp', screen: {x: 16.64 / 428, y: 21.96 / 900, w: 394.56 / 428, h: 856.3 / 900}};
  }
}

const videos = {};
function clipVideo(name, parent) {
  const video = document.createElement('video');
  Object.assign(video, {src: CLIPS[name].src, muted: true, playsInline: true, preload: 'auto', loop: true});
  parent.append(video);
  videos[name] = video;
}

const devices = [];
async function setUpPhones() {
  const {url, screen} = await drawPhone();
  const makePhone = (clip) => {
    const phone = add(phones, 'phone');
    phone.append(Object.assign(new Image(), {src: url, alt: ''}));
    const glass = add(phone, 'screen', `left:${screen.x * 428}px;top:${screen.y * 900}px;width:${screen.w * 428}px;height:${screen.h * 900}px;border-radius:${screen.w * 428 * 59 / 402}px`);
    clipVideo(clip, glass);
    // the Dynamic Island, at its place on a 402 × 874 point screen
    const w = screen.w * 428, h = screen.h * 900;
    add(glass, 'island', `left:${w * 138 / 402}px;top:${h * 11 / 874}px;width:${w * 126 / 402}px;height:${h * 37 / 874}px`);
    return phone;
  };
  // back to front: the outer phones, the inner ones, the centre one
  const dm = makePhone('dm'), profile = makePhone('profile');
  const chat = makePhone('chat'), memory = makePhone('memory'), nearby = makePhone('nearby');
  closeUp = 760 / (428 / 900 * screen.w);
  screenTop = screen.y;
  devices.push(
    [nearby, centrePhone(), 428, 900],
    [chat, fanned(960, 700, 600, 18.7, 19.4, 22, 22.4, true), 428, 900],
    [memory, fanned(960, 1220, 600, 18.7, 19.4, 22, 22.4, true), 428, 900],
    [dm, fanned(960, 460, 520, 18.78, 19.5, 21.9, 22.3, true), 428, 900],
    [profile, fanned(960, 1460, 520, 18.78, 19.5, 21.9, 22.3, true), 428, 900],
  );
}

// where each clip should be at reel time t; they play at their own speed
const ANUMA = reel(15.6);
const clipTime = (name, t) => {
  const video = videos[name];
  const length = video.duration || 1;
  const {from, until = Infinity} = CLIPS[name];
  return Math.min(until, from + Math.max(0, t - ANUMA)) % length;
};

// ---------------------------------------------------------------- a frame

function render(t) {
  // the laptop
  const l = key(LAPTOP, t);
  laptopCanvas.style.opacity = l.o;
  // inside the six apps' big tile, the laptop shows only within it
  const {x: bx, y: by, w: bw, h: bh} = BIG_TILE;
  laptopCanvas.style.clipPath = t >= 11.1 && t < 13.71 ? `inset(${by}px ${1920 - bx - bw}px ${1080 - by - bh}px ${bx}px round 36px)` : '';
  if (laptop.ready && l.o > 0) {
    laptop.hinge.rotation.x = closedAngle - lid(t);
    // the screen wakes as the lid comes up, as on the site
    laptop.screen.material.color.setScalar(smooth(clamp((lid(t) - .12) / (.75 - .12))));
    drawScreen(t);
    frameLaptop(l);
    laptop.renderer.render(laptop.scene, laptop.camera);
  }

  // the phones; the fan drifts a little closer while it's open
  const drift = 1 + .03 * smooth(clamp((t - 18.7) / 3.5)) - .03 * smooth(clamp((t - 22.2) / 1.2));
  for (const [element, frames, w, h] of devices) {
    const p = key(frames, t);
    const y = p.top == null ? p.y : p.top + p.h * (.5 - screenTop);
    const x = 960 + (p.x - 960) * drift, at = 640 + (y - 640) * drift;
    // the side phones turn in toward the centre one, as a fan in depth
    const turn = -(x - 960) / 520 * 9;
    element.style.transform = `translate(${x}px,${at}px) perspective(3000px) rotateY(${turn.toFixed(2)}deg) scale(${p.h * drift / h}) translate(${-w / 2}px,${-h / 2}px)`;
    element.style.opacity = p.o;
  }

  for (const f of fades) shown(f, t);

  // the pills in a centred row; the highlight glides along it, fitting each one's width
  const widths = pills.map((pill) => pill.offsetWidth);
  const lefts = [];
  widths.reduce((x, width) => (lefts.push(x), x + width + 16), (1920 - widths.reduce((a, b) => a + b) - 16 * (widths.length - 1)) / 2);
  pills.forEach((pill, k) => pill.style.left = lefts[k] + 'px');
  pillBacks.forEach((back, k) => Object.assign(back.style, {left: lefts[k] + 'px', width: widths[k] + 'px'}));
  const at = inOut(clamp((t - 5.75) / .3)) + inOut(clamp((t - 6.65) / .3));
  const k = Math.floor(at), next = Math.min(k + 1, widths.length - 1);
  const highlightLeft = lerp(lefts[k], lefts[next], at - k);
  highlight.style.width = lerp(widths[k], widths[next], at - k) + 'px';
  highlight.style.left = highlightLeft + 'px';
  darkPills.forEach((pill, i) => pill.style.left = lefts[i] - highlightLeft + 'px');

  // Swap lifts out of the code and lands in its tile, turning from code into a label
  const from = {x: code.offsetLeft + swapInCode.offsetLeft, y: code.offsetTop + swapInCode.offsetTop};
  const to = {x: swapTile.offsetLeft + swapLabel.offsetLeft, y: swapTile.offsetTop + swapLabel.offsetTop};
  // the rest of the declaration follows once the editor has gone
  restOfLine.style.opacity = clamp((t - 9.95) / .3);
  if (t < 9.65 || t >= 11.25) {
    flyingCode.style.opacity = flyingLabel.style.opacity = 0;
  } else if (t < 10.45) {
    // part of the code line until it lifts out
    flyingCode.style.opacity = clamp((t - 9.65) / .3);
    flyingCode.style.transform = `translate(${from.x}px,${from.y}px)`;
    flyingLabel.style.opacity = 0;
  } else {
    const u = inOut(clamp((t - 10.45) / .8)), x = lerp(from.x, to.x, u), y = lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * 150, c = clamp((u - .3) / .4);
    flyingCode.style.opacity = 1 - c;
    flyingLabel.style.opacity = c;
    flyingCode.style.transform = `translate(${x}px,${y}px) scale(${lerp(1, 52 / 60, u)})`;
    flyingLabel.style.transform = `translate(${x}px,${y}px) scale(${lerp(60 / 52, 1, u)})`;
  }
  swapLabel.style.opacity = t >= 11.25 ? 1 : 0;

  // the stage drifts closer while it's on screen, so the photo isn't a still
  stageImage.style.transform = `scale(${1 + .06 * clamp((t - 13.7) / 1.9)})`;

  // the opening word, lit while the lid is shut
  const shut = 1 - lid(t) / (Math.PI / 2);
  openingWords.forEach((word) => word.style.color = `rgb(${[44, 44, 46].map((v, i) => Math.round(v + ([245, 245, 247][i] - v) * shut))})`);

  // the CLI's headline and pills go with the laptop as the camera dives in
  if (t >= 8.65 && t < 9.75) {
    const start = key(LAPTOP, 8.65);
    cliPage.style.transformOrigin = `${start.x}px ${start.y}px`;
    cliPage.style.transform = `translate(${l.x - start.x}px,${l.y - start.y}px) scale(${l.w / start.w})`;
  } else cliPage.style.transform = '';

  // each beat's layer, while it's on
  for (const [element, from, to] of SHOWN(t)) element.style.visibility = t >= from && t < to ? '' : 'hidden';
}

// keeps the clips where the clock says, playing them in between when live
async function syncClips(t, exact) {
  const waits = [];
  for (const [name, video] of Object.entries(videos)) {
    const visible = t >= ANUMA - .3 && t < reel(26.2) + .1;
    if (!visible) {
      if (!video.paused) video.pause();
      continue;
    }
    const target = clipTime(name, t);
    const held = target >= (CLIPS[name].until ?? Infinity);
    if (exact || held) {
      if (!video.paused) video.pause();
      if (Math.abs(video.currentTime - target) > .001) {
        if (exact) waits.push(new Promise((resolve) => video.addEventListener('seeked', resolve, {once: true})));
        video.currentTime = target;
      }
    } else {
      if (Math.abs(video.currentTime - target) > .2) video.currentTime = target;
      if (playing && video.paused) video.play().catch(() => {});
      if (!playing && !video.paused) video.pause();
    }
  }
  await Promise.all(waits);
}

// ---------------------------------------------------------------- playing it

const params = new URLSearchParams(location.search);
const recording = params.has('record');
const hold = params.has('t') ? Number(params.get('t')) : null;
let time = hold ?? 0, playing = false, last = null;

function fit() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();

// Where the dive into Swap.sol has to land for the editor's `contract Swap is`
// to sit exactly on the code line: the editor's 38px text drawn at the code
// line's 60px, its Swap on the code line's Swap, baseline on baseline.
function aimDive() {
  if (!laptop.ready) return;
  screen2d.font = EDITOR.font;
  const swap = {x: EDITOR.x + screen2d.measureText('contract ').width, y: EDITOR.y + DECLARATION * EDITOR.line};
  const k = 60 / 38, across = k, down = k * laptop.aspect * 2880 / 1800;
  const target = {x: code.offsetLeft + swapInCode.offsetLeft, y: code.offsetTop + baseline.offsetTop};
  Object.assign(DIVE, {x: target.x - (swap.x - 1440) * across, y: target.y - (swap.y - 900) * down, w: 2880 * k});
  Object.assign(DIVE_GONE, DIVE, {o: 0});
}

const ready = (async () => {
  docsImage = new Image();
  docsImage.src = DOCS;
  await Promise.all([
    docsImage.decode(),
    retouchedPhoto(),
    document.fonts.ready,
    setUpLaptop().catch((error) => console.warn('No laptop.', error)),
    setUpPhones(),
    ...[...frame.querySelectorAll('img')].map((image) => image.decode().catch(() => {})),
  ]);
  await Promise.all(Object.values(videos).map((video) => video.readyState >= 2 ? null : new Promise((resolve) => {
    video.addEventListener('loadeddata', resolve, {once: true});
    video.addEventListener('error', resolve, {once: true});
  })));
  aimDive();
})();

window.timeline = {
  duration: DURATION,
  // the fan of Anuma screens, for the video's cover
  poster: reel(19.9),
  ready,
  async seek(t) {
    await ready;
    time = t;
    render(story(t));
    await syncClips(t, true);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  },
};

function tick(now) {
  if (playing) {
    if (last != null) time = Math.min(DURATION, time + (now - last) / 1000);
    last = now;
    if (time >= DURATION) time = 0;
  } else last = null;
  render(story(time));
  syncClips(time, false);
  requestAnimationFrame(tick);
}

ready.then(() => {
  if (recording) return render(story(time));
  playing = hold == null;
  requestAnimationFrame(tick);
});

addEventListener('keydown', (event) => {
  if (recording) return;
  if (event.key === 'r' || event.key === 'R') {
    time = 0;
    playing = true;
  } else if (event.key === ' ') {
    playing = !playing;
    event.preventDefault();
  }
});
