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

// ?vertical lays the same story out for a 9:16 story (Telegram, Instagram):
// the frame 1080 by 1920, every scene re-laid for it rather than cropped, and
// all words kept between 250 px from the top and 300 px from the bottom, clear
// of the apps' own bars. It opens straight on the laptop and ends held on the
// address, where the 16:9 reel closes the lid to loop.
const params = new URLSearchParams(location.search);
const V = params.has('vertical');
const W = V ? 1080 : 1920, H = V ? 1920 : 1080, CX = W / 2;
document.documentElement.classList.toggle('vertical', V);

// ---------------------------------------------------------------- the words

const COPY = {
  // the products, shown for themselves: no job titles, no claims of who made what;
  // the site's address under the last scene is the only thing that points back
  zetachain: {word: 'ZetaChain'},
  examples: {
    // trimmed from the declaration in zeta-chain/example-contracts, examples/swap/contracts/Swap.sol
    code: ['contract ', 'Swap', ' is UniversalContract {'],
  },
  bento: {
    label: 'ZetaChain',
    headline: 'Developer experience',
    // [name, caption]: the six folders in zeta-chain/example-contracts/examples,
    // then the rest of the work the site's ZetaChain page names, in its words
    tiles: {
      hello: ['Hello', 'Your first app'], call: ['Call', 'Cross-chain calls'], swap: ['Swap', 'Swaps across chains'],
      messaging: ['Messaging', 'Between chains'], nft: ['NFT', 'Cross-chain NFTs'], token: ['Token', 'Cross-chain tokens'],
      toolkit: ['Toolkit', 'TypeScript SDK'], localnet: ['Localnet', 'Every chain, locally'], cli: ['CLI', 'One command'],
      docs: ['Docs', 'Guides to reference'], tutorials: ['Tutorials', 'Step by step'],
      utoken: ['Universal Token', 'Standard contract'], chains: ['Every chain', 'EVM, Solana, Sui, Bitcoin, TON'],
      screencasts: ['Screencasts', 'On YouTube'], workshops: ['Workshops', 'Hackathons'], talks: ['Talks', 'Conferences'],
    },
  },
  anuma: {word: 'Anuma', label: 'Anuma', headline: 'Multiplayer AI for real life'},
  end: {address: 'fadeev.org'},
};

const DOCS = '/images/zetachain-docs-universal-app-2025-09.png';
// moments from talks, cut together without words: one of the clips below, or
// a photo and where to centre it, and how long it's on, in seconds of the reel
const TALKS = [
  // Web3 Festival, Hong Kong, 2024: the hall, then the keynote's opening. It
  // starts as the bento's Talks card, playing for TALK_CARD.preroll seconds
  // before it opens out to the frame, so it's on full screen for that much less
  {clip: 'festival', length: 4.9, card: true},
  {clip: 'fil', length: 1.9},      // FILBangalore, Bengaluru, 2023
  {clip: 'dubai', length: 1.9},    // Restaking & Infra Day, Dubai, 2024
  {clip: 'seoul', length: 1.9},    // ETHSeoul, 2024
];
// from: where in the clip it starts, in seconds, chosen so that while the fan
// is open each one shows its own screen rather than the map they open on;
// until: where it stops and holds, before the recording goes on to a loading screen
const CLIPS = {
  // on the laptop's screen, over the docs: me talking, the face cam from
  // Getting Started with ZetaChain on ZetaChain's YouTube, 8.5 s in; it plays
  // from as the lid opens until the laptop goes (set with the screen)
  facecam: {src: '/images/zetachain-docs-facecam-2025-09.mp4', from: 0, until: 8.96},
  // the talks, from each conference's own recording, graded a little deeper
  // and held on their last frame rather than looping. Job titles in the
  // conferences' captions are patched out; their names and logos stay.
  // The keynote's: seconds 6 to 13, the hall and then the camera on me, with
  // the stage screen's live machine caption and the festival's corner logo
  // patched out too
  festival: {src: '/images/web3-festival-hong-kong-2024.mp4', from: 0, until: 6.96},
  fil: {src: '/images/filbangalore-2023.mp4', from: 0, until: 1.96},                 // the stream, with its logos, 16 s in
  dubai: {src: '/images/restaking-infra-day-dubai-2024.mp4', from: 0, until: 1.96},  // the stream on the talk's title slide
  seoul: {src: '/images/eth-seoul-2024.mp4', from: 0, until: 4.24},                  // at the podium, 6 s into the talk, and on into Anuma's letters
  nearby: {src: '/images/anuma-nearby.mp4', from: 0, until: 4.5}, // the map, held before Priya's profile opens: the centre phone
  chat: {src: '/images/anuma-chat-flow.mp4', from: 23.3},     // a reply streaming in
  memory: {src: '/images/anuma-memory.mp4', from: 4.4},     // the memories board, past its blank frame
  dm: {src: '/images/anuma-dm.mp4', from: 18.3},              // a conversation, and its reactions
  profile: {src: '/images/anuma-profile.mp4', from: 2.3},     // a profile and its aura
};

// the Terminal window, in the CLI's own formatting (zeta-chain/cli and
// zeta-chain/toolkit), and site.js's localnet for the second command; each
// command takes as long to type as it is long
const PROMPT = '~ % ';  // just the folder, as a bare zsh prompt
const TERMINAL = [
  {command: 'npx zetachain new', at: 4.75, output: [
    [['green', '✔'], ['bold', ' Which example do you want to create?'], ['cyan', ' swap']],
    [],
    [['', 'Created swap']],
  ]},
  {command: 'npx zetachain localnet start', at: 6, output: [
    [['dim', '[LOCALNET] Starting anvil on port 8545 with args: -q']],
    [],
    // the chains it deploys to, as localnet heads each one's table of contracts
    [['bold', 'Ethereum (11155112)']],
    [['bold', 'ZetaChain (31337)']],
    [['bold', 'BNB (98)']],
  ]},
];
const typingTime = (command) => command.length * .03;

// ---------------------------------------------------------------- the clock
//
// The beats below are timed in story seconds. PACING then lengthens or
// shortens a stretch without retiming anything after it: each entry is
// [from, to, new length], so a hold can be tuned here alone.

// The story starts INTRO seconds before 0, with the lid shut in the dark while
// ZetaChain comes up behind it, and ends with the lid shut in the dark again,
// held, so the loop rests there rather than closing and opening at once. The
// start is short, for a muted feed: the lid opens under a second in
const INTRO = V ? .25 : .6;
const STORY = V ? 25.3 : 28.5;
// the bridge from the talks to the fan, in seconds of the reel; see drawBridge
const BRIDGE = 3.9;
const PACING = [
  [.95, 2.4, .6],    // the docs before the push
  [3.2, 3.45, 1.25], // the docs up close, settling, while I talk over them
  [3.45, 4.45, 1.048],// the pointer opening Terminal
  [4.45, 8.65, 3.6], // the two commands, and Swap.sol opening
  [10.26, 10.38, 1.12], // contract Swap is UniversalContract, whole and still, before Swap lifts out
  [12.25, 13.7, 4.5],// the bento, its grid scrolling
  [13.7, 15.6, TALKS.reduce((sum, talk) => sum + talk.length, 0)], // on stage, the talks
  [15.6, 18.7, BRIDGE], // from the talks to Anuma: into Anuma's letters, then the phone
  [19.55, 21.9, 3],  // the fan
  [23.4, 25.3, V ? 2.5 : 3], // the laptop and the phone together, the address under them, long enough to read
];
const pace = [[-INTRO, 0]];
{
  let shift = INTRO;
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
  hello: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  call: '<path d="M7 17 17 7M9 7h8v8"/>',
  swap: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
  messaging: '<path d="M4 5h16v11H9l-5 4z"/>',
  nft: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m21 16-5-5-8 8"/>',
  token: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  toolkit: '<path d="M9 4C7 4 6 5 6 7v2c0 1.2-.8 2.4-2 3 1.2.6 2 1.8 2 3v2c0 2 1 3 3 3M15 4c2 0 3 1 3 3v2c0 1.2.8 2.4 2 3-1.2.6-2 1.8-2 3v2c0 2-1 3-3 3"/>',
  cli: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  localnet: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  docs: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  tutorials: '<path d="m3 9 9-4 9 4-9 4z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
  utoken: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  chains: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  screencasts: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  workshops: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14c2.8.3 4.5 2.4 4.5 5"/>',
  talks: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;

// ---------------------------------------------------------------- the stage

const frame = document.getElementById('frame');
// hidden until the first frame is drawn, so nothing shows while the laptop and clips load
frame.style.visibility = 'hidden';
const layer = () => add(frame, 'layer');
const words = layer();
const bento = layer();
const laptopCanvas = document.createElement('canvas');
laptopCanvas.className = 'laptop';
frame.append(laptopCanvas);
const phones = layer();
const open = layer();
const photoLayer = layer();
// clips that are only drawn into something else, such as the laptop's screen
const offstage = add(frame, 'layer', 'visibility:hidden');
// the last talk inside Anuma's letters, drawn here; see drawBridge
const bridgeCanvas = Object.assign(document.createElement('canvas'), {className: 'laptop', width: W, height: H});
frame.append(bridgeCanvas);
const bridge2d = bridgeCanvas.getContext('2d');
const captions = layer();
// the CLI and the example contracts each fill a page of the reel; see PAGES below
const cliPage = add(open, 'layer');
const examplesPage = add(open, 'layer');

// the words behind the devices
// ZetaChain comes up behind the shut lid before it opens, and dims behind the
// screen as the lid opens; the end leaves the lid shut in the dark, as the reel began
// (vertical: there from the first frame, above the laptop rather than behind
// it, and it stays, lit, as the title over the docs and the CLI, until the
// camera dives into the code)
const zetachainWord = () => add(words, 'giant', V ? 'top:450px;font-size:210px;letter-spacing:-6px' : 'top:350px;font-size:320px;letter-spacing:-10px', COPY.zetachain.word);
const openingWords = [V ? fade(zetachainWord(), -.45, 9.35, .2, .35, 0) : fade(zetachainWord(), -.55, 2.5, .45, .3, 24)];
// Anuma: the last talk shrinks into its letters, which light up as this, and it
// dims behind the phone as it rises, as ZetaChain does behind the lid (the times
// are set below, with the bridge)
const ANUMA_WORD = V ? {top: 500, size: 340, spacing: -10} : {top: 250, size: 420, spacing: -12};
const anumaWord = add(words, 'giant', `top:${ANUMA_WORD.top}px;font-size:${ANUMA_WORD.size}px;letter-spacing:${ANUMA_WORD.spacing}px`, COPY.anuma.word);


// the CLI: a Terminal window, built as the site's own are, opens over the
// docs on the click; it's laid out against the screen as it is at the close-up,
// and moves with it
// (vertical: the screen fills the frame's width, and the window is a little
// narrower than the frame, centred on it, its type smaller to keep its lines)
const SCREEN_AT = V ? {x: 540, y: 1090, w: 1180} : {x: 960, y: 590, w: 1500};
const WINDOW_AT = V ? 'left:40px;top:779px' : 'left:340px;top:214px';
const term = add(cliPage, 'term', WINDOW_AT);
term.innerHTML = `<div class="titlebar"><div class="lights"><span class="light close"></span><span class="light minimize"></span><span class="light zoom"></span></div><span class="title">Terminal</span></div><div class="term-body"></div>`;
const termBody = term.querySelector('.term-body');
let termShown = '';

// then Swap.sol, the app it made, in an editor window of the same kind; the
// camera dives into its declaration, `contract Swap is`, and as everything
// else in the window goes dark that line turns into the code line beneath it
const editor = add(cliPage, 'win', WINDOW_AT);
editor.innerHTML = `<div class="titlebar"><div class="lights"><span class="light close"></span><span class="light minimize"></span><span class="light zoom"></span></div><span class="title">Swap.sol — swap</span></div><div class="src"></div>`;
const DECLARATION = 8;  // the line of SWAP_SOL the camera dives into
let editorSwap, editorBaseline;
function fillEditor() {
  const src = editor.querySelector('.src');
  SWAP_SOL.slice(0, 16).forEach((source, i) => {
    const row = add(src, i === DECLARATION ? 'row decl' : 'row');
    row.append(Object.assign(document.createElement('span'), {className: 'gutter', textContent: i + 1}));
    if (i === DECLARATION) {
      editorBaseline = Object.assign(document.createElement('span'), {style: 'display:inline-block;width:0;height:0'});
      editorSwap = Object.assign(document.createElement('span'), {textContent: 'Swap'});
      row.append(editorBaseline, Object.assign(document.createElement('span'), {className: 'kw', textContent: 'contract'}), ' ', editorSwap, ' ', Object.assign(document.createElement('span'), {className: 'kw', textContent: 'is'}), ' ', Object.assign(document.createElement('span'), {textContent: 'UniversalContract'}), ' {');
    } else {
      for (const [text, kind] of tokenize(source)) row.append(Object.assign(document.createElement('span'), {className: kind, textContent: text}));
    }
  });
}

// the line of Swap.sol the camera dives into: as it lands, this takes over from
// the editor's own `contract Swap is UniversalContract {`, which it sits exactly on
// (vertical: smaller, so the whole declaration still fits on one line)
const CODE_PX = V ? 44 : 60;
const code = add(examplesPage, 'code centered', V ? 'top:930px' : 'top:620px');
const [before, word] = COPY.examples.code;
const baseline = Object.assign(document.createElement('span'), {style: 'display:inline-block;width:0;height:0'});
const swapInCode = Object.assign(document.createElement('span'), {textContent: word});
// the base it is, lit like Swap, and the brace
const restOfLine = Object.assign(document.createElement('i'), {style: 'font-style:normal'});
restOfLine.append(' ', Object.assign(document.createElement('span'), {className: 'lit', textContent: 'UniversalContract'}), ' {');
code.append(baseline, before, swapInCode, ' is', restOfLine);
fade(code, 9.65, 10.7, .12, .25, 0, 'plain');

// the bento: the title on the left, and on the right a grid of the work, from
// the top of the frame to the bottom. Swap's tile is there first, alone, for
// the word to land in; then the title comes up where the code line was, the
// rest of the grid ripples out from Swap, nearest first, and it all scrolls up
// the grid, cut by the frame's edges, as part of something larger
const wall = add(bento, 'layer');
// (vertical: the title above the grid instead, larger, and it stays put while
// the grid scrolls sideways under it)
label(add(bento, 'label', V ? 'left:60px;top:290px' : 'left:140px;top:388px', COPY.bento.label), 10.9, 14.8, 0);
const bentoHeadline = add(bento, 'headline', V ? 'left:56px;top:352px;font-size:150px' : 'left:140px;top:444px');
bentoHeadline.innerHTML = COPY.bento.headline.replace(' ', '<br>');
byWord(bentoHeadline, 10.95, 14.8, .7, 0);
// [name, column, row, columns wide, rows high], three columns across; the
// blank tiles above the top row are cut by the frame's top, as if the grid
// went on above it
// (vertical: three rows, under the title and clear of the apps' bottom bar,
// running off to the right, with a blank column cut by the frame's left edge)
const GRID = V ? [
  ['', -1, 0, 1, 1], ['', -1, 1, 1, 1], ['', -1, 2, 1, 1],
  ['toolkit', 0, 0, 1, 1], ['swap', 1, 0, 2, 1],
  ['hello', 0, 1, 1, 1], ['call', 1, 1, 1, 1], ['messaging', 2, 1, 1, 1],
  ['localnet', 0, 2, 2, 1], ['nft', 2, 2, 1, 1],
  ['token', 3, 0, 1, 1], ['cli', 4, 0, 1, 1], ['docs', 5, 0, 1, 1],
  ['talks', 3, 1, 2, 1], ['tutorials', 5, 1, 1, 1],
  ['utoken', 3, 2, 2, 1], ['workshops', 5, 2, 1, 1],
  ['chains', 6, 0, 2, 1], ['screencasts', 6, 1, 1, 1], ['', 7, 1, 1, 1], ['', 6, 2, 2, 1],
] : [
  ['', 0, -1, 2, 1], ['', 2, -1, 1, 1],
  ['toolkit', 0, 0, 1, 1], ['swap', 1, 0, 2, 1],
  ['hello', 0, 1, 1, 1], ['call', 1, 1, 1, 1], ['messaging', 2, 1, 1, 1],
  ['localnet', 0, 2, 2, 1], ['nft', 2, 2, 1, 1],
  ['token', 0, 3, 1, 1], ['cli', 1, 3, 1, 1], ['docs', 2, 3, 1, 1],
  ['talks', 0, 4, 2, 1], ['tutorials', 2, 4, 1, 1],
  ['utoken', 0, 5, 2, 1], ['workshops', 2, 5, 1, 1],
  ['chains', 0, 6, 2, 1], ['screencasts', 2, 6, 1, 1],
];
// (vertical: columns as wide as the 16:9 grid's, from the title's left edge)
const GRID_AT = V ? {x: 60, y: 720, w: 940} : {x: 840, y: 100, w: 940};
const column = (GRID_AT.w - 2 * 20) / 3, gridRow = 240;
const cell = (c, r, w, h) => ({x: GRID_AT.x + c * (column + 20), y: GRID_AT.y + r * (gridRow + 20), w: w * column + (w - 1) * 20, h: h * gridRow + (h - 1) * 20});
const SWAP_CELL = cell(1, 0, 2, 1);
const ripple = ({x, y, w, h}) => x === SWAP_CELL.x && y === SWAP_CELL.y ? 10.4 : 11.1 + Math.hypot(x + w / 2 - (SWAP_CELL.x + SWAP_CELL.w / 2), y + h / 2 - (SWAP_CELL.y + SWAP_CELL.h / 2)) / 1400 * .55;
let swapTile, swapLabel, swapCaption, talksTile;
for (const [name, c, r, w, h] of GRID) {
  const box = cell(c, r, w, h);
  const tile = add(wall, 'tile', `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`);
  fade(tile, ripple(box), 14.8, name === 'swap' ? .4 : .6, 0, 0, name === 'swap' ? 'plain' : 'scale');
  if (!name) continue;
  tile.insertAdjacentHTML('beforeend', icon(name));
  const [title, caption] = COPY.bento.tiles[name];
  // the name over its caption, which wraps when the tile is narrow
  const name_ = Object.assign(document.createElement('b'), {textContent: title});
  const caption_ = Object.assign(document.createElement('i'), {textContent: caption});
  add(tile, 'text').append(name_, caption_);
  if (name === 'swap') [swapTile, swapLabel, swapCaption] = [tile, name_, caption_];
  if (name === 'talks') talksTile = {box, at: ripple(box)};
}
// how far the grid has scrolled at t: from rest once the tiles are in, easing up
// to 150 pixels a second over a second, timed in the reel's seconds so the
// bento's hold doesn't slow it
const scrolled = (t) => {
  const s = Math.max(0, reel(t) - reel(11.55));
  return 150 * (s < 1 ? s * s / 2 : s - .5);
};
// where an element sits within an ancestor, through the positioned boxes between
const offsetIn = (element, ancestor) => {
  let x = 0, y = 0;
  for (let e = element; e && e !== ancestor; e = e.offsetParent) [x, y] = [x + e.offsetLeft, y + e.offsetTop];
  return {x, y};
};
// the code's 60-pixel mono Swap shrinks to this size as it turns into the
// tiles' 40-pixel label, where the two words are the same width
const CODE_AS_LABEL = 52 * 40 / 48;
const flyingCode = add(open, 'flying', '', word);
const flyingLabel = add(open, 'flying sans', '', word);

// clips play muted, inline, kept to the clock by syncClips
const videos = {};
function clipVideo(name, parent) {
  const video = document.createElement('video');
  Object.assign(video, {src: CLIPS[name].src, muted: true, playsInline: true, preload: 'auto', loop: true});
  parent.append(video);
  videos[name] = video;
  return video;
}

// on stage: a moment from each of a few talks, a cut on each beat; a clip
// plays at its own speed from the cut, a photo drifts closer while it's on
const STAGE = [13.7, 15.6];
// story time r seconds of the reel into the bridge, which runs from the end of
// the talks to the fan at 18.7: the last talk shrinks into Anuma's letters (0 to
// 1.5), which light up (to 2.1) and hand over to the word itself; the phone
// rises in front of it (2.5 to 3.5)
const bridge = (r) => STAGE[1] + r * (18.7 - STAGE[1]) / BRIDGE;
fade(anumaWord, bridge(2.1), 19, 0, .4, 0);
// each talk's stretch of the stage, in story time, in proportion to its length
const talkSpans = TALKS.reduce((spans, {length}) => {
  const from = spans.length ? spans.at(-1)[1] : 0;
  return [...spans, [from, from + length]];
}, []).map(([a, b], _, all) => [a, b].map((v) => STAGE[0] + (STAGE[1] - STAGE[0]) * v / all.at(-1)[1]));
// The first talk begins as the bento's Talks tile: a card over it, held on the
// clip's first frame as the grid scrolls, playing for the last `preroll`
// seconds of the bento, and in its last `open` seconds opening out to the
// frame, its corners straightening, as the bento fades behind it
const TALK_CARD = {preroll: 2, open: .9, radius: 36};
// (vertical: where each camera shot is framed, across its width, as it fills
// the tall frame, following me as the camera moves: [time in the clip, how far
// across]. The festival's wide shot holds on the stage; after its cut to the
// close camera at 3.88 s, it keeps me in, and stops short of the name the
// conference slides in on the left. ETHSeoul's camera pans the whole time.)
const TALK_TRACK = {
  festival: [[0, .675], [3.86, .675], [3.9, .74], [4.5, .731], [5, .632], [5.5, .629]],
  seoul: [[0, .43], [1, .44], [2, .525], [3, .57], [4, .615], [4.3, .62]],
};
const focusAt = (name, t) => {
  const track = TALK_TRACK[name], at = clipTime(name, reel(t));
  if (at <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i++) if (at <= track[i][0]) return lerp(track[i - 1][1], track[i][1], (at - track[i - 1][0]) / (track[i][0] - track[i - 1][0]));
  return track.at(-1)[1];
};
// (vertical: the two streams, made for a wide screen, laid out again down the
// tall frame: the conference's name or logo, my camera, then my slide, each cut
// from the stream as [x, y, w, h] and set at [x, y, w], with its corner radius)
const TALK_STACK = {
  fil: [
    {from: [80, 930, 432, 106], to: [324, 264, 432], r: 0, knockout: true}, // FILBangalore, organised by Huddle01, without the stream's dark ground behind it
    {from: [1440, 177, 390, 387], to: [230, 392, 620], r: 28},   // me, on its camera
    {from: [90, 177, 1290, 717], to: [40, 1035, 1000], r: 28},   // the slide
  ],
  dubai: [
    {from: [48, 76, 364, 88], to: [358, 290, 364], r: 44},        // Epic Web3
    {from: [44, 360, 410, 372], to: [205, 410, 670], r: 28},      // me, on its camera
    {from: [500, 166, 1390, 748], to: [40, 1050, 1000], r: 28},   // the slide
  ],
};
function drawStack(canvas, video, panels) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  if (video.readyState < 2) return;
  for (const {from: [sx, sy, sw, sh], to: [dx, dy, dw], r, knockout} of panels) {
    const dh = dw * sh / sw;
    g.save();
    g.beginPath();
    g.roundRect(dx, dy, dw, dh, r);
    g.clip();
    if (knockout) {
      // lettering only: the stream's dark ground pushed below the frame's own, and the lighter kept
      g.fillStyle = '#0f0f0f';
      g.fillRect(dx, dy, dw, dh);
      g.globalCompositeOperation = 'lighten';
      g.filter = 'brightness(.75) contrast(2.4)';
    }
    g.drawImage(video, sx, sy, sw, sh, dx, dy, dw, dh);
    g.restore();
  }
}
let talkCard = null;
const talks = TALKS.map(({clip, photo, position, card}, i) => {
  let talk;
  if (clip) {
    // the last one plays on inside Anuma's letters, through the bridge
    const [from, to] = [talkSpans[i][0], i === TALKS.length - 1 ? bridge(2.1) : talkSpans[i][1]].map(reel);
    const start = card ? from - TALK_CARD.preroll : from;
    Object.assign(CLIPS[clip], {at: start, shown: [card ? reel(talksTile.at) - .3 : from - .3, to + .1]});
    if (card) {
      talk = talkCard = add(photoLayer, 'talk-card');
      clipVideo(clip, talk);
      // its name over the picture, as the tile had it
      const text = add(talk, 'text');
      const [title, caption] = COPY.bento.tiles.talks;
      text.append(Object.assign(document.createElement('b'), {textContent: title}), Object.assign(document.createElement('i'), {textContent: caption}));
      fade(talk, talksTile.at, 99, .6, 0, 0, 'scale');
      return talk;
    }
    if (V && TALK_STACK[clip]) {
      // drawn from the clip, which plays offstage
      clipVideo(clip, offstage);
      talk = Object.assign(document.createElement('canvas'), {width: W, height: H});
      talk.dataset.stack = clip;
      photoLayer.append(talk);
    } else talk = clipVideo(clip, photoLayer);
  } else {
    talk = Object.assign(new Image(), {src: photo, alt: ''});
    talk.style.objectPosition = position;
    photoLayer.append(talk);
  }
  talk.classList.add('talk');
  return talk;
});

// Anuma, and the end
label(add(captions, 'label centered', V ? 'top:290px' : 'top:40px', COPY.anuma.label), 18.95, 22.2, .3);
const anumaHeadline = add(captions, 'headline centered', V ? 'top:352px;font-size:124px' : 'top:104px');
anumaHeadline.innerHTML = V ? COPY.anuma.headline.replace(' for ', '<br>for ') : COPY.anuma.headline;
byWord(anumaHeadline, 19, 22.2, .7, .3);
// the address, under the laptop and the phone once they've landed; it goes as
// they leave, so the lid closes in the dark, as the reel began
// (vertical: held to the end, larger, above the apps' bottom bar)
label(add(captions, 'label centered', V ? 'top:1365px;font-size:56px' : 'top:958px', COPY.end.address), 23.1, V ? 99 : 25.65, .35);

// ---------------------------------------------------------------- the motion

// where the dive into Swap.sol lands, worked out by aimDive once the laptop
// and the code line are laid out
const DIVE = {x: CX, y: H / 2, w: 4547, o: 1}, DIVE_GONE = {...DIVE, o: 0};
// the laptop: where its screen's centre sits in the frame, and how wide the screen is
const LAPTOP = V ? [
  // vertical: the same moves, the screen filling the width at the close-up; at
  // the end the laptop comes up larger, off the frame's left edge, behind the
  // phone, as in the 16:9 reel, and holds there
  [0, {x: 540, y: 990, w: 860, o: 1}], [2.4, {x: 540, y: 990, w: 860, o: 1}],
  [3.4, {x: 540, y: 1090, w: 1180, o: 1}], [8.65, {x: 540, y: 1092, w: 1230, o: 1}, 'linear'],
  [9.65, DIVE], [9.8, DIVE], [10, DIVE_GONE],
  [22.39, {x: 400, y: 2400, w: 1000, o: 0}], [22.4, {x: 400, y: 2400, w: 1000, o: 1}], [23.4, {x: 400, y: 800, w: 1000, o: 1}, 'out'],
] : [
  [0, {x: 960, y: 720, w: 700, o: 1}], [2.4, {x: 960, y: 720, w: 700, o: 1}],
  // close on the docs, and on Terminal over them; then Swap.sol, the app it
  // just made, opens, and the camera dives into its declaration, landing where
  // the code line takes over; the editor goes, leaving the line
  [3.4, {x: 960, y: 590, w: 1500, o: 1}], [8.65, {x: 960, y: 593, w: 1575, o: 1}, 'linear'],
  [9.65, DIVE], [9.8, DIVE], [10, DIVE_GONE],
  // up from below the frame, behind the phone, for the end, high enough to
  // leave the address room under them
  [22.39, {x: 880, y: 1500, w: 900, o: 0}], [22.4, {x: 880, y: 1500, w: 900, o: 1}], [23.4, {x: 880, y: 540, w: 900, o: 1}, 'out'],
  [25.3, {x: 875, y: 542, w: 930, o: 1}, 'linear'], [26, {x: 960, y: 720, w: 700, o: 1}],
];
// when each beat's own layer is on screen: the CLI until its dive ends, the
// six apps until the cut to the stage, the stage until the cut to Anuma
const SHOWN = (t) => [[cliPage, 3.4, 9.8], [examplesPage, 9.5, 11.35], [bento, 10.1, 13.7], [photoLayer, talksTile.at, 15.6], [phones, 15.6, 99]];

// how far the lid is open, from shut (0) to upright (π/2)
const lid = (t) => Math.PI / 2 * (t < .15 ? 0 : t < .95 ? smooth((t - .15) / .8) : t < 25.85 ? 1 : 1 - smooth(clamp((t - 25.85) / .65)));

// the phones: centre and height. The centre one rises from below the frame in
// front of Anuma; it's placed by its screen's top. screenTop is set once the
// phone is drawn.
let screenTop = .0244;
const byTop = (x, y, h, o) => ({x, top: y - h * (.5 - screenTop), h, o});
// (vertical: larger, lower, under the headline; at the end, in front of the
// laptop's right side, as in the 16:9 reel, and held)
const FAN_Y = V ? 1240 : 640;
const centrePhone = () => V ? [
  [0, byTop(540, 2700, 1180, 1)], [bridge(2.5), byTop(540, 2700, 1180, 1)],
  [bridge(3.5), byTop(540, FAN_Y, 1180, 1), 'out'],
  [22.4, byTop(540, FAN_Y, 1180, 1)], [23.4, byTop(840, 910, 690, 1)],
] : [
  [0, byTop(960, 1600, 680, 1)], [bridge(2.5), byTop(960, 1600, 680, 1)],
  [bridge(3.5), byTop(960, 640, 680, 1), 'out'],
  [22.4, byTop(960, 640, 680, 1)], [23.4, byTop(1400, 629, 560, 1)],
  [25.3, byTop(1412, 635, 578, 1), 'linear'], [25.85, byTop(2300, 635, 578, 1), 'in'], [25.86, byTop(2300, 635, 578, 0)],
];
// out from behind the centre phone, and back
const fanned = (x0, x1, h, a, b, c, d, hidden) => [
  [0, {x: x0, y: FAN_Y, h, o: 0}], [a - .01, {x: x0, y: FAN_Y, h, o: 0}], [a, {x: x0, y: FAN_Y, h, o: hidden ? 1 : 0}],
  [b, {x: x1, y: FAN_Y, h, o: 1}, 'out'], [c, {x: x1, y: FAN_Y, h, o: 1}],
  [d, {x: x0, y: FAN_Y, h, o: hidden ? 1 : 0}, 'in'], [d + .01, {x: x0, y: FAN_Y, h, o: 0}],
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
  renderer.setSize(W, H, false);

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
  // 15° across the 16:9 frame's height; a taller frame sees more at the same focal length
  const focal = 540 / Math.tan(T.MathUtils.degToRad(7.5));
  const camera = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(H / 2 / focal)), W / H, .02, 100);
  Object.assign(laptop, {
    renderer, scene, hinge, screen, texture, camera,
    centre: box.getCenter(new T.Vector3()),
    width: box.max.x - box.min.x,
    // the screen's height for its width, which the drawn screen is stretched to
    aspect: (box.max.y - box.min.y) / (box.max.x - box.min.x),
    focal,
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
  p[8] = -(x - CX) / CX;
  p[9] = -((H / 2 - y) / (H / 2) - p[5] * (centre.y - LEVEL) / distance);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

let docsImage;

// Over the docs, me talking in the corner, as the screencast had the face cam,
// set just below the cards, clear of the page's words and its Docs Bot bubble
const FACECAM = {x: 2200, y: 1200, size: 520, r: 99};
clipVideo('facecam', offstage);
Object.assign(CLIPS.facecam, {at: reel(.15), shown: [0, reel(9.4) + .1]});
// in the docs' own pixels: the Build with the CLI card, where the pointer
// clicks and the terminal opens out of
const CARD = {x: 1025, y: 983, w: 589, h: 194, r: 16};
// when the pointer comes over the card, where the face cam closes
const POINTER_FROM = {x: 2150, y: 1520}, POINTER_TO = {x: 1140, y: 1100};
const pointerAt = (t) => {
  const reach = inOut(clamp((t - 3.5) / .6));
  return {x: lerp(POINTER_FROM.x, POINTER_TO.x, reach), y: lerp(POINTER_FROM.y, POINTER_TO.y, reach)};
};
const overCard = ({x, y}) => x >= CARD.x && x <= CARD.x + CARD.w && y >= CARD.y && y <= CARD.y + CARD.h;
let HOVER = 3.5;
while (HOVER < 4.1 && !overCard(pointerAt(HOVER))) HOVER += .001;

function drawScreen(t) {
  drawCli(screen2d, t);
}

// the docs and the pointer, as they are at t; only when something has changed
// since they were last drawn
function drawCli(g, t) {
  const cli = t < 5;
  // the pointer comes to the card and clicks it, and Terminal opens
  const reach = inOut(clamp((t - 3.5) / .6));
  const pointer = cli ? clamp((t - 3.45) / .15) * (1 - clamp((t - 4.28) / .12)) : 0;
  const press = cli && t >= 4.12 && t < 4.32;
  // the face cam plays on for as long as it shows
  const cam = videos.facecam, playing = cam.readyState >= 2 && t < 9.4;
  // the face cam closes as the pointer comes over the card, so Terminal opens over the page
  const closed = smooth(clamp((t - HOVER) / .25));
  const state = [pointer && reach.toFixed(3), pointer.toFixed(2), press, playing && closed < 1 && cam.currentTime.toFixed(3), closed.toFixed(3)].join();
  if (state === drawnScreen) return;
  drawnScreen = state;

  g.drawImage(docsImage, 0, 0, 2880, 1800);
  // me, in the face cam, shrinking a little as it fades when the pointer comes
  if (cam.readyState >= 2 && closed < 1) {
    const scale = 1 - .12 * closed, size = FACECAM.size * scale;
    const x = FACECAM.x + (FACECAM.size - size) / 2, y = FACECAM.y + (FACECAM.size - size) / 2;
    g.save();
    g.beginPath();
    g.roundRect(x, y, size, size, FACECAM.r * scale);
    g.clip();
    g.globalAlpha = 1 - closed;
    g.drawImage(cam, x, y, size, size);
    g.restore();
  }
  if (press) roundRect(g, CARD, 'rgba(255,255,255,.1)');
  if (pointer > 0) {
    const {x, y} = pointerAt(t);
    // the arrow, until it's over the card, a link: then the hand
    drawPointer(g, x, y, press ? .88 : 1, pointer, overCard({x, y}));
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
// the Mac's pointers, each in its own 32-point drawing, at the arrow's size
// and shadowed as the system shadows them: 2 points of blur, 1 down, at 45%.
// The arrow is a black head and tail inside a white outline, (x, y) its tip
const ARROW = {
  outline: [[[8.2, 20.9], [8.2, 4.9], [19.8, 16.5], [13, 16.5], [12.6, 16.6]], [[17.3, 21.6], [13.7, 23.1], [9, 12], [12.7, 10.5]]],
  fill: [[[9.2, 7.3], [9.2, 18.5], [12.2, 15.6], [12.6, 15.5], [17.4, 15.5]], [[11.03, 14.29], [12.88, 13.52], [15.97, 20.9], [14.13, 21.67]]],
};
// the pointing hand, as macOS 27 draws it over a link (HIServices'
// cursors/macos27/pointinghand): a white hand in a black outline, with three
// faint strokes for the fingers, its hotspot on the fingertip
const HAND = {
  hotspot: [12, 8],
  outline: new Path2D('M21.473 14.342C21.077 14.342 20.771 14.467 20.54 14.676C20.348 13.675 19.712 13.069 18.744 13.069C18.265 13.069 17.877 13.251 17.61 13.547C17.298 12.816 16.686 12.392 15.842 12.392C15.405 12.392 15.044 12.534 14.768 12.762L14.088 8.792C13.859 7.462 13.068 7.049 12.207 7.014C10.785 6.968 9.879 7.989 10.109 9.365L11.448 17.537C11.111 17.153 10.778 16.809 10.384 16.463C9.524 15.718 8.492 15.489 7.678 16.165C6.841 16.842 6.806 17.92 7.448 18.86L9.237 21.452C11.347 24.502 13.343 26.509 16.748 26.509C20.888 26.509 23.526 23.63 23.526 18.424C23.526 15.385 22.631 14.342 21.473 14.342Z'),
  fill: new Path2D('M22.471 18.333C22.471 16.315 22.104 15.352 21.427 15.352C21.049 15.352 20.842 15.627 20.785 16.097C20.751 16.372 20.602 16.578 20.281 16.578C20.017 16.578 19.856 16.407 19.799 16.097L19.593 14.95C19.501 14.445 19.226 14.078 18.721 14.078C17.976 14.078 17.884 14.629 17.953 15.145L18.033 15.776C18.079 16.097 17.907 16.361 17.551 16.349C17.288 16.337 17.116 16.177 17.058 15.867L16.806 14.365C16.703 13.769 16.439 13.402 15.877 13.402C15.315 13.402 15.029 13.769 15.029 14.308C15.029 14.388 15.04 14.48 15.052 14.572L15.212 15.649C15.258 15.982 15.063 16.246 14.719 16.234C14.455 16.223 14.283 16.051 14.226 15.741L13.079 9.09C12.953 8.356 12.609 8.07 12.116 8.047C11.393 8.024 11.05 8.597 11.164 9.297L12.747 19.067C12.815 19.502 12.575 19.766 12.242 19.755C12.07 19.755 11.944 19.675 11.795 19.491C10.992 18.493 10.316 17.759 9.65 17.186C9.134 16.728 8.676 16.658 8.32 16.945C7.942 17.243 7.919 17.748 8.297 18.298L10.086 20.913C12.059 23.78 13.641 25.477 16.737 25.477C20.441 25.477 22.471 23.069 22.471 18.333Z'),
  fingers: new Path2D('M15.062 22.312L14.604 18.929C14.569 18.7 14.707 18.459 14.982 18.425C15.211 18.39 15.43 18.539 15.464 18.78L15.912 22.186C15.934 22.427 15.819 22.645 15.579 22.679C15.316 22.713 15.098 22.564 15.062 22.312ZM17.047 22.14L17.013 18.619C17.001 18.367 17.173 18.184 17.437 18.184C17.678 18.172 17.873 18.367 17.873 18.619L17.919 22.151C17.919 22.404 17.735 22.575 17.494 22.575C17.23 22.587 17.059 22.392 17.047 22.14ZM19.053 22.151L19.42 18.734C19.443 18.493 19.638 18.333 19.902 18.367C20.154 18.39 20.303 18.608 20.269 18.86L19.902 22.254C19.879 22.507 19.695 22.667 19.42 22.633C19.145 22.598 19.019 22.369 19.053 22.151Z'),
};
function drawPointer(g, x, y, scale, alpha, hand) {
  // each shape wound the same way, so where two overlap they fill as one
  const shapes = (polygons) => {
    g.beginPath();
    for (const points of polygons) {
      const area = points.reduce((sum, [ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length];
        return sum + ax * by - bx * ay;
      }, 0);
      (area < 0 ? [...points].reverse() : points).forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
      g.closePath();
    }
  };
  const k = 4.1 * scale;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(k, k);
  // canvas shadows ignore the transform, so they're scaled here
  g.shadowColor = 'rgba(0,0,0,.45)';
  g.shadowBlur = 2 * k;
  g.shadowOffsetY = k;
  if (hand) {
    g.translate(-HAND.hotspot[0], -HAND.hotspot[1]);
    g.fillStyle = '#000';
    g.fill(HAND.outline);
    g.shadowColor = 'transparent';
    g.fillStyle = '#fff';
    g.fill(HAND.fill);
    g.globalAlpha = alpha * .18;
    g.fillStyle = '#000';
    g.fill(HAND.fingers);
  } else {
    g.translate(-8.2, -4.9);
    shapes(ARROW.outline);
    g.fillStyle = '#fff';
    g.fill();
    g.shadowColor = 'transparent';
    shapes(ARROW.fill);
    g.fillStyle = '#000';
    g.fill();
  }
  g.restore();
}

// Swap.sol's window, as of t: it opens once Terminal has closed, swelling in
// the same way; then, as the camera lands on the declaration, the rest of the
// window goes dark and the declaration greys into the code line's colours
function drawEditor(t) {
  const opened = EASE.out(clamp((t - 7.9) / .25)), dark = smooth(clamp((t - 9.35) / .25));
  editor.style.opacity = opened * (1 - clamp((t - 9.7) / .1));
  editor.style.transform = `scale(${lerp(.95, 1, opened)})`;
  editor.style.setProperty('--chrome', (1 - dark).toFixed(3));
}

// Terminal, as of t: it opens as macOS opens a window, a quick swell into
// place, and closes the same way; each prompt waits for the command before it
function drawTerminal(t) {
  const opened = EASE.out(clamp((t - 4.25) / .25)), closed = EASE.in(clamp((t - 7.6) / .2));
  term.style.opacity = opened * (1 - closed);
  term.style.transform = `scale(${lerp(.95, 1, opened) * lerp(1, .97, closed)})`;
  const typed = TERMINAL.map(({command, at}) => Math.round(clamp((t - at) / typingTime(command)) * command.length));
  const printed = TERMINAL.map(({command, output, at}) => Math.max(0, Math.min(output.length, Math.floor((t - at - typingTime(command) - .08) / .04) + 1)));
  const typing = TERMINAL.some(({command, at}) => t >= at && t < at + typingTime(command));
  const caret = typing || t % .9 < .5;
  const state = [...typed, ...printed, caret].join();
  if (state === termShown) return;
  termShown = state;
  const lines = [];
  TERMINAL.forEach(({command, output}, k) => {
    if (k > 0 && printed[k - 1] < TERMINAL[k - 1].output.length) return;
    lines.push([['', PROMPT + command.slice(0, typed[k])]]);
    lines.push(...output.slice(0, printed[k]));
  });
  if (!lines.length || printed.at(-1) === TERMINAL.at(-1).output.length) lines.push([['', PROMPT]]);
  termBody.replaceChildren(...lines.map((parts, i) => {
    const line = document.createElement('div');
    for (const [style, text] of parts) line.append(Object.assign(document.createElement('span'), {className: style, textContent: text}));
    if (i === lines.length - 1 && caret) line.append(Object.assign(document.createElement('span'), {className: 'caret'}));
    return line;
  }));
}

// Solidity, split into keywords, strings, numbers and comments, each a class
function tokenize(source) {
  if (source.startsWith('//')) return [[source, 'com']];
  const tokens = [];
  let last = 0;
  for (const match of source.matchAll(/"[^"]*"|\b(pragma|solidity|import|from|contract|is|address|uint256|error|event|bytes|indexed|function|external|initializer|constructor|bool|memory|if|revert|struct|public)\b|\b\d[\d.]*\b/g)) {
    if (match.index > last) tokens.push([source.slice(last, match.index), '']);
    const text = match[0];
    tokens.push([text, text.startsWith('"') ? 'str' : /^\d/.test(text) ? 'num' : 'kw']);
    last = match.index + text.length;
  }
  if (last < source.length) tokens.push([source.slice(last), '']);
  return tokens;
}

// the top of examples/swap/contracts/Swap.sol in zeta-chain/example-contracts,
// its declaration on one line and down to the one base the reel is about
const SWAP_SOL = [
  '// SPDX-License-Identifier: MIT',
  'pragma solidity 0.8.26;',
  '',
  'import {IZRC20} from "@zetachain/protocol-contracts/contracts/zevm/interfaces/IZRC20.sol";',
  'import {SwapHelperLib} from "@zetachain/toolkit/contracts/SwapHelperLib.sol";',
  'import {BytesHelperLib} from "@zetachain/toolkit/contracts/BytesHelperLib.sol";',
  'import "@uniswap/v2-periphery/contracts/interfaces/IUniswapV2Router02.sol";',
  '',
  'contract Swap is UniversalContract {',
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

// the site's iPhone, drawn once exactly as devices/hardware.js draws it on the
// site, its screen dark; the clips play on top, as the site's do, each with
// its own Dynamic Island in the recording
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
    scene.environmentIntensity = .85;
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
      mesh.material = new T.MeshBasicMaterial({color: 0x060607});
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

const devices = [];
async function setUpPhones() {
  const {url, screen} = await drawPhone();
  const makePhone = (clip) => {
    const phone = add(phones, 'phone');
    phone.append(Object.assign(new Image(), {src: url, alt: ''}));
    const glass = add(phone, 'screen', `left:${screen.x * 428}px;top:${screen.y * 900}px;width:${screen.w * 428}px;height:${screen.h * 900}px;border-radius:${screen.w * 428 * 59 / 402}px`);
    clipVideo(clip, glass);
    return phone;
  };
  // back to front: the outer phones, the inner ones, the centre one
  const dm = makePhone('dm'), profile = makePhone('profile');
  const chat = makePhone('chat'), memory = makePhone('memory'), nearby = makePhone('nearby');
  screenTop = screen.y;
  // (vertical: the inner pair half behind the centre phone, the outer pair cut by the frame's sides)
  const [inner, outer] = V ? [[290, 790, 1010], [60, 1020, 890]] : [[700, 1220, 600], [460, 1460, 520]];
  devices.push(
    [nearby, centrePhone(), 428, 900],
    [chat, fanned(CX, inner[0], inner[2], 18.7, 19.4, 22, 22.4, true), 428, 900],
    [memory, fanned(CX, inner[1], inner[2], 18.7, 19.4, 22, 22.4, true), 428, 900],
    [dm, fanned(CX, outer[0], outer[2], 18.78, 19.5, 21.9, 22.3, true), 428, 900],
    [profile, fanned(CX, outer[1], outer[2], 18.78, 19.5, 21.9, 22.3, true), 428, 900],
  );
}

// where each clip should be at reel time t; they play at their own speed from
// `at`, the phones' from the start of Anuma
// the phones' clips' clock, set so that when the fan opens each clip is where
// it was tuned to be, 3.1 seconds in
const ANUMA = reel(18.7) - 3.1;
const clipStart = (name) => CLIPS[name].at ?? ANUMA;
const clipTime = (name, t) => {
  const video = videos[name];
  const length = video.duration || 1;
  const {from, until = Infinity} = CLIPS[name];
  return Math.min(until, from + Math.max(0, t - clipStart(name))) % length;
};

// ---------------------------------------------------------------- a frame

function render(t) {
  // the laptop
  const l = key(LAPTOP, t);
  // the screen behind the window goes first, so nothing shows through the window as it goes dark
  laptopCanvas.style.opacity = l.o * (t >= 9.15 && t < 11 ? 1 - smooth(clamp((t - 9.15) / .22)) : 1);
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
    const x = CX + (p.x - CX) * drift, at = FAN_Y + (y - FAN_Y) * drift;
    // the side phones turn in toward the centre one, as a fan in depth
    const turn = -(x - CX) / (V ? 300 : 520) * 9;
    element.style.transform = `translate(${x}px,${at}px) perspective(3000px) rotateY(${turn.toFixed(2)}deg) scale(${p.h * drift / h}) translate(${-w / 2}px,${-h / 2}px)`;
    element.style.opacity = p.o;
  }

  for (const f of fades) shown(f, t);

  drawTerminal(t);
  drawEditor(t);
  // the bento's grid scrolls up once its tiles are in
  wall.style.transform = V ? `translateX(${-scrolled(t).toFixed(2)}px)` : `translateY(${-scrolled(t).toFixed(2)}px)`;

  // Swap lifts out of the code and lands in its tile, turning from code into a label
  const from = {x: code.offsetLeft + swapInCode.offsetLeft, y: code.offsetTop + swapInCode.offsetTop};
  const to = offsetIn(swapLabel, frame);
  if (t < 9.65 || t >= 11.25) {
    flyingCode.style.opacity = flyingLabel.style.opacity = 0;
  } else if (t < 10.45) {
    // part of the code line until it lifts out
    flyingCode.style.opacity = clamp((t - 9.65) / .12);
    flyingCode.style.transform = `translate(${from.x}px,${from.y}px)`;
    flyingLabel.style.opacity = 0;
  } else {
    const u = inOut(clamp((t - 10.45) / .8)), x = lerp(from.x, to.x, u), y = lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * 150, c = clamp((u - .3) / .4);
    flyingCode.style.opacity = 1 - c;
    flyingLabel.style.opacity = c;
    flyingCode.style.transform = `translate(${x}px,${y}px) scale(${lerp(1, CODE_AS_LABEL / CODE_PX, u)})`;
    flyingLabel.style.transform = `translate(${x}px,${y}px) scale(${lerp(CODE_PX / CODE_AS_LABEL, 1, u)})`;
  }
  swapLabel.style.opacity = t >= 11.25 ? 1 : 0;
  // and its caption comes up once it has landed
  swapCaption.style.opacity = clamp((t - 11.3) / .3);

  // the talks, one a beat; the photos drift closer while they're on
  talks.forEach((talk, i) => {
    const [from, to] = talkSpans[i], u = (t - from) / (to - from);
    if (talk === talkCard) return drawTalkCard(t, to);
    talk.style.visibility = u >= 0 && u < 1 ? '' : 'hidden';
    if (V && talk.dataset.stack && u >= 0 && u < 1) drawStack(talk, videos[talk.dataset.stack], TALK_STACK[talk.dataset.stack]);
    if (talk instanceof HTMLImageElement) talk.style.transform = `scale(${1 + .045 * clamp(u)})`;
  });

  // (vertical: the camera shots' crops, following me)
  if (V) for (const name in TALK_TRACK) videos[name].style.objectPosition = `${(focusAt(name, t) * 100).toFixed(2)}% 50%`;

  // the opening word, lit while the lid is shut
  const shut = 1 - lid(t) / (Math.PI / 2);
  if (!V) openingWords.forEach((word) => word.style.color = `rgb(${[44, 44, 46].map((v, i) => Math.round(v + ([245, 245, 247][i] - v) * shut))})`);
  else openingWords.forEach((word) => word.style.color = '#f5f5f7');
  // and Anuma, lit until the phone rises in front of it
  const lit = 1 - smooth(clamp((t - bridge(2.5)) / (bridge(3.5) - bridge(2.5))));
  anumaWord.style.color = `rgb(${[44, 44, 46].map((v, i) => Math.round(v + ([245, 245, 247][i] - v) * lit))})`;
  drawBridge(t);

  // Terminal moves with the screen it's on
  cliPage.style.transformOrigin = `${SCREEN_AT.x}px ${SCREEN_AT.y}px`;
  cliPage.style.transform = `translate(${l.x - SCREEN_AT.x}px,${l.y - SCREEN_AT.y}px) scale(${l.w / SCREEN_AT.w})`;

  // each beat's layer, while it's on
  for (const [element, from, to] of SHOWN(t)) element.style.visibility = t >= from && t < to ? '' : 'hidden';
}

// The last talk shrinks into Anuma, Apple's way: it plays on as the frame turns
// out to be the inside of one of the word's letters, which shrinks to the word
// with the talk still inside it; then the letters light up, and are the word.
// Anuma came out of the ZetaChain years, so the one turns into the other.
// It's drawn as the word is laid out: same size, spacing and baseline.
const BRIDGE_WORD = {text: COPY.anuma.word, ...ANUMA_WORD};
let bridgeStart = null;
function setBridgeFont(g) {
  // system-ui is the page's San Francisco; canvas doesn't know -apple-system
  g.font = `600 ${BRIDGE_WORD.size}px system-ui`;
  g.letterSpacing = `${BRIDGE_WORD.spacing}px`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
}
// where to start: the word shrinks around a point that stays put, chosen near
// the middle of the word, and as little larger as it can be there for the whole
// first frame to be inside a letter, so that frame is all talk
function aimBridge() {
  const g = Object.assign(document.createElement('canvas'), {width: W, height: H}).getContext('2d', {willReadFrequently: true});
  setBridgeFont(g);
  // the baseline, as a line box as tall as the type puts it
  const m = g.measureText(BRIDGE_WORD.text);
  // (snapped to the pixel, as the page snaps its text)
  const base = Math.floor(BRIDGE_WORD.top + (BRIDGE_WORD.size - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
  g.fillText(BRIDGE_WORD.text, CX, base);
  const {data} = g.getImageData(0, 0, W, H);
  // a summed-area table of the solid pixels
  const S = W + 1, sum = new Uint32Array(S * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += data[(y * W + x) * 4 + 3] > 250 ? 1 : 0;
      sum[(y + 1) * S + x + 1] = sum[y * S + x + 1] + row;
    }
  }
  const solid = (x0, y0, x1, y1) => x0 >= 0 && y0 >= 0 && x1 <= W && y1 <= H &&
    sum[y1 * S + x1] - sum[y0 * S + x1] - sum[y1 * S + x0] + sum[y0 * S + x0] === (x1 - x0) * (y1 - y0);
  // the part of the word the frame shows at scale s, scaled around (x, y)
  const inside = (x, y, s) => solid(Math.floor(x - x / s), Math.floor(y - y / s), Math.ceil(x + (W - x) / s), Math.ceil(y + (H - y) / s));
  let best = {scale: Infinity};
  for (let y = Math.round(base - BRIDGE_WORD.size * .8); y < base; y += 2) {
    for (let x = CX - 80; x <= CX + 80; x += 2) {
      if (!solid(x, y, x + 1, y + 1) || !inside(x, y, Math.min(best.scale, 400))) continue;
      let lo = 1, hi = Math.min(best.scale, 400);
      while (hi - lo > .05) {
        const s = (lo + hi) / 2;
        if (inside(x, y, s)) hi = s; else lo = s;
      }
      if (hi < best.scale) best = {x, y, scale: hi};
    }
  }
  bridgeStart = {x: best.x, y: best.y, scale: best.scale * 1.04, base};
}
function drawBridge(t) {
  const r = (t - STAGE[1]) * BRIDGE / (18.7 - STAGE[1]);
  const on = r >= 0 && r < 2.1 && bridgeStart;
  bridgeCanvas.style.visibility = on ? '' : 'hidden';
  if (!on) return;
  const g = bridge2d, {x: fx, y: fy, scale: s0, base} = bridgeStart;
  // the shrink, even in its proportion, slow at either end, around a point
  // that stays where it is
  const s = Math.exp(Math.log(s0) * (1 - inOut(clamp(r / 1.5))));
  const word = () => {
    g.setTransform(s, 0, 0, s, fx - fx * s, fy - fy * s);
    g.fillText(BRIDGE_WORD.text, CX, base);
    g.setTransform(1, 0, 0, 1, 0, 0);
  };
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  setBridgeFont(g);
  g.fillStyle = '#fff';
  word();
  // the talk inside, over a floor of the giant words' grey, so that where the
  // talk is dark the letters still read, and lifted so they glow; both come in
  // as the word does, so the first frames are the talk as it was
  const lift = smooth(clamp((r - .5) / .7)), floor = Math.round(lift * 58);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = `rgb(${floor},${floor},${floor + 2})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighten';
  g.filter = `brightness(${(1 + .55 * lift).toFixed(3)}) saturate(${(1 + .25 * lift).toFixed(3)})`;
  // the talk as it was on screen: the whole frame, or (vertical) its slice where it was framed
  const video = videos.seoul, vw = video.videoWidth || 1920, vh = video.videoHeight || 1080;
  const sw = Math.min(vw, vh * W / H), sh = sw * H / W;
  g.drawImage(video, (vw - sw) * (V ? focusAt('seoul', t) : .5), (vh - sh) / 2, sw, sh, 0, 0, W, H);
  g.filter = 'none';
  g.globalCompositeOperation = 'destination-in';
  word();
  // then the letters light up, into the word as it's set, lit
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(245,245,247,${smooth(clamp((r - 1.5) / .6)).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}

// the Talks card: over its tile as the grid scrolls, then opening out to the
// frame over the bento's last moments, timed in the reel's seconds
function drawTalkCard(t, to) {
  const card = talkCard, {box} = talksTile;
  card.style.visibility = t >= talksTile.at && t < to ? '' : 'hidden';
  const opened = inOut(clamp((reel(t) - reel(STAGE[0]) + TALK_CARD.open) / TALK_CARD.open));
  const moved = t < STAGE[0] ? scrolled(t) : scrolled(STAGE[0]);
  const [x, y] = V ? [box.x - moved, box.y] : [box.x, box.y - moved];
  const at = {x: lerp(x, 0, opened), y: lerp(y, 0, opened), w: lerp(box.w, W, opened), h: lerp(box.h, H, opened)};
  Object.assign(card.style, {left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px`, borderRadius: `${TALK_CARD.radius * (1 - opened)}px`});
  const named = 1 - clamp(opened * 2.5);
  card.querySelector('.text').style.opacity = named;
  card.style.setProperty('--scrim', named.toFixed(3));
  // the bento fades behind it
  bento.style.opacity = t < STAGE[0] ? 1 - smooth(clamp(opened * 1.6)) : '';
}

// keeps the clips where the clock says, playing them in between when live
async function syncClips(t, exact) {
  const waits = [];
  for (const [name, video] of Object.entries(videos)) {
    const [from, to] = CLIPS[name].shown ?? [ANUMA - .3, reel(26.2) + .1];
    if (t < from || t >= to) {
      if (!video.paused) video.pause();
      continue;
    }
    // held on its first frame until it starts, and on its last once it stops
    const target = clipTime(name, t);
    const held = t < clipStart(name) || target >= (CLIPS[name].until ?? Infinity);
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

const recording = params.has('record');
const hold = params.has('t') ? Number(params.get('t')) : null;
let time = hold ?? 0, playing = false, last = null;

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();

// Where the dive into Swap.sol has to land for the window's `contract Swap is`
// to sit exactly on the code line: grown to the code line's size, its Swap on
// the code line's Swap, baseline on baseline. The window is laid out against
// the screen at SCREEN_AT and grows with it, so the screen is placed to match.
function aimDive() {
  const k = CODE_PX / parseFloat(getComputedStyle(editor.querySelector('.src')).fontSize);
  const from = {x: editor.offsetLeft + editorSwap.offsetLeft, y: editor.offsetTop + editorBaseline.offsetTop};
  const target = {x: code.offsetLeft + swapInCode.offsetLeft, y: code.offsetTop + baseline.offsetTop};
  Object.assign(DIVE, {x: target.x - (from.x - SCREEN_AT.x) * k, y: target.y - (from.y - SCREEN_AT.y) * k, w: SCREEN_AT.w * k});
  Object.assign(DIVE_GONE, DIVE, {o: 0});
}

const ready = (async () => {
  docsImage = new Image();
  docsImage.src = DOCS;
  await Promise.all([
    docsImage.decode(),
    document.fonts.ready,
    setUpLaptop().catch((error) => console.warn('No laptop.', error)),
    setUpPhones(),
    ...[...frame.querySelectorAll('img')].map((image) => image.decode().catch(() => {})),
  ]);
  await Promise.all(Object.values(videos).map((video) => video.readyState >= 2 ? null : new Promise((resolve) => {
    video.addEventListener('loadeddata', resolve, {once: true});
    video.addEventListener('error', resolve, {once: true});
  })));
  fillEditor();
  aimDive();
  aimBridge();
})();

window.timeline = {
  duration: DURATION,
  size: {width: W, height: H},
  // the cover: the fan of Anuma screens, or (vertical) the last frame, with the address
  poster: V ? DURATION - .05 : reel(19.9),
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
  render(story(time));
  frame.style.visibility = '';
  if (recording) return;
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
