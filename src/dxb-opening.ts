/**
 * DXB opening: the airport photo with the Metro Bridge artwork open in
 * Illustrator, animated as if a designer were working on it. The cursor
 * selects the DXB logo and scales it up and down, switches to the Type tool,
 * types the tagline, then the canvas zooms in to show detail and back out.
 *
 * Every layer is positioned in the photo's own pixel grid (2000 x 1392),
 * converted to percentages, so the whole scene scales with the page.
 * Assets: public/assets/projects/dxb/opening/.
 */
import { el } from "./dom.js";

const A = "assets/projects/dxb/opening/";
const W = 2000;
const H = 1392;

// Rectangles in photo pixels: [x0, y0, x1, y1].
const WINDOW = [840, 277, 1627, 918]; // the Illustrator window, floating over the photo
const CANVAS = [898, 363, 1608, 918];
const PANEL = [1250, 437, 1486, 672]; // with its drop shadow
const BAR = [1120, 866, 1486, 913];
// The logo artwork (628 x 293) sits exactly over the logo in the photo.
const LOGO = [1340, 753.6, 1447, 803.5];
// The visible part of the artboard: gradient + photo tiles at full resolution (2000 x 559).
const ART = [898, 688, 1478, 850.1];
const TAG = [1153, 804, 1217, 831];
const ZOOM_LABEL = [1089, 321, 1139, 343];
const TOOL_SELECT = [843, 371, 875, 396];
const TOOL_TYPE = [844, 864, 874, 891];
// Eye (visibility) icons in the Layers panel, by row centre.
const EYE_IMAGES = [1265, 598, 1280, 611];
const EYE_GRADIENT = [1265, 617, 1280, 630];

// The tagline, set live in DIN Pro (Light / Bold), justified: both lines are
// the same width. Measured from the artwork: cap height 8 px, so the size is
// 11.24 px; left edge x 1157; baselines y 815 and 828 (photo pixels).
const TAG_LINES = [
  { text: "SEE IT FOR", weight: 300, baseline: 815, ls: 0.001 },
  { text: "YOURSELF", weight: 700, baseline: 828, ls: 0.014 },
];
const TAG_SIZE = 11.24;
const TAG_LEFT = 1157;
const DIN_BASELINE = 0.902; // DIN Pro baseline, in em from the top of a line-height: 1 box

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
function place(node: HTMLElement, r: number[], frame = [0, 0, W, H]) {
  const fw = frame[2] - frame[0];
  const fh = frame[3] - frame[1];
  Object.assign(node.style, {
    position: "absolute",
    left: pct(r[0] - frame[0], fw),
    top: pct(r[1] - frame[1], fh),
    width: pct(r[2] - r[0], fw),
    height: pct(r[3] - r[1], fh),
  });
  return node;
}
function image(src: string, className: string, alt = "") {
  const img = el("img", className);
  img.src = A + src;
  img.alt = alt;
  img.decoding = "async";
  img.draggable = false;
  return img;
}

// Cursors, drawn like macOS / Illustrator ones (hotspot at 0,0).
const ARROW =
  '<svg viewBox="0 0 16 24" xmlns="http://www.w3.org/2000/svg"><path d="M1 1v19l4.6-4.4 3 6.9 3.1-1.3-3-6.8H15z" fill="#000" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const IBEAM =
  '<svg viewBox="-8 -12 16 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke-linecap="round"><path d="M-3-10h6M-3 10h6M0-10v20" stroke="#fff" stroke-width="3"/><path d="M-3-10h6M-3 10h6M0-10v20" stroke="#000" stroke-width="1.2"/><rect x="-7" y="-6" width="14" height="11" stroke="#000" stroke-width=".8" stroke-dasharray="1.5 1.5"/></g></svg>';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2); // quick in and out
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Keyframe track: [[time, value], ...], eased between keys. */
function track(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return lerp(v0, v1, ease(clamp01((t - t0) / (t1 - t0))));
  }
  return keys[keys.length - 1][1];
}

const LOOP = 9.6; // seconds
const logoC = [(LOGO[0] + LOGO[2]) / 2, (LOGO[1] + LOGO[3]) / 2];
const logoHalf = [(LOGO[2] - LOGO[0]) / 2, (LOGO[3] - LOGO[1]) / 2];

// Typing schedule: when each character appears (a quick, slightly uneven
// rhythm, a beat after each word, and a Return between the lines).
const TYPE_START = 4.45;
const typed: { line: number; count: number; at: number }[] = [];
{
  let at = TYPE_START;
  TAG_LINES.forEach((line, li) => {
    [...line.text].forEach((ch, ci) => {
      at += ch === " " ? 0.09 : 0.045 + ((ci * 37) % 5) * 0.008;
      typed.push({ line: li, count: ci + 1, at });
    });
    at += 0.14; // Return
  });
}
const TYPE_END = typed[typed.length - 1].at;

export function buildDxbOpening(alt: string, transitionName?: string): HTMLElement {
  const root = el("div", "dxbo");
  root.setAttribute("role", "img");
  root.setAttribute("aria-label", alt);

  // Depth: the photo sits behind; the Illustrator window floats in front of
  // it with a shadow, and the two drift apart slightly (parallax).
  const bg = el("div", "dxbo__bg");
  const photo = image("photo.webp", "dxbo__base", alt);
  if (transitionName) photo.style.viewTransitionName = transitionName;
  bg.append(photo);
  const win = el("div", "dxbo__win");
  win.append(place(image("window.webp", "dxbo__window"), WINDOW));
  root.append(bg, win);

  // The canvas (what Illustrator zooms), clipped to the document window.
  const canvas = place(el("div", "dxbo__canvas"), CANVAS);
  const zoom = el("div", "dxbo__zoom");
  // Artboard layers, as in the file: white artboard, Gradient, Images (tiles).
  const paper = place(el("div", "dxbo__paper"), ART, CANVAS);
  const gradient = place(image("gradient.webp", "dxbo__layer"), ART, CANVAS);
  const tiles = place(image("tiles.webp", "dxbo__layer"), ART, CANVAS);
  const fragment = place(image("fragment.png", "dxbo__layer"), [898, 800.5, 918, 834.4], CANVAS);
  zoom.append(image("canvas.webp", "dxbo__fill"), paper, gradient, tiles, fragment);
  const logo = place(image("logo.png", "dxbo__logo"), LOGO, CANVAS);
  const tagWrap = place(el("div", "dxbo__tag"), TAG, CANVAS);
  const tagLines = TAG_LINES.map((line) => {
    const node = el("span", "dxbo__type");
    const top = line.baseline - DIN_BASELINE * TAG_SIZE;
    Object.assign(node.style, {
      left: pct(TAG_LEFT - TAG[0], TAG[2] - TAG[0]),
      top: pct(top - TAG[1], TAG[3] - TAG[1]),
      fontSize: `${(TAG_SIZE / W) * 100}cqw`,
      fontWeight: String(line.weight),
      letterSpacing: `${line.ls}em`,
    });
    const text = document.createTextNode("");
    node.append(text);
    tagWrap.append(node);
    return { node, text };
  });
  const caret = el("span", "dxbo__caret");
  const textSel = el("div", "dxbo__textsel"); // highlight when the text is selected
  tagWrap.prepend(textSel);
  const select = el("div", "dxbo__select");
  for (const h of ["nw", "n", "ne", "e", "se", "s", "sw", "w", "c"]) select.append(el("i", `dxbo__h dxbo__h--${h}`));
  zoom.append(logo, tagWrap, select);
  canvas.append(zoom);

  const panel = place(image("panel.png", "dxbo__ui"), PANEL);
  const bar = place(image("bar.png", "dxbo__ui"), BAR);
  const label = place(el("span", "dxbo__zoomlabel", "26.44 %"), ZOOM_LABEL);
  // Toolbar states, cut from the screenshot: Selection tool off, Type tool on.
  const toolSelect = place(image("tool-select-off.png", "dxbo__tool"), TOOL_SELECT);
  const toolType = place(image("tool-type-on.png", "dxbo__tool"), TOOL_TYPE);
  // A hidden layer shows an empty eye box.
  const eyeImages = place(el("span", "dxbo__eyeoff"), EYE_IMAGES);
  const eyeGradient = place(el("span", "dxbo__eyeoff"), EYE_GRADIENT);
  const cursor = el("span", "dxbo__cursor");
  cursor.innerHTML = ARROW;
  const ring = el("span", "dxbo__ring"); // click effect
  const ibeam = el("span", "dxbo__cursor dxbo__cursor--ibeam");
  ibeam.innerHTML = IBEAM;
  win.append(canvas, panel, bar, label, toolSelect, toolType, eyeImages, eyeGradient, ring, cursor, ibeam);

  // ---- one frame of the timeline ----
  const toCanvas = (x: number, y: number) => [((x - CANVAS[0]) / (CANVAS[2] - CANVAS[0])) * 100, ((y - CANVAS[1]) / (CANVAS[3] - CANVAS[1])) * 100];
  const eye = (r: number[]) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const [eix, eiy] = eye(EYE_IMAGES);
  const [egx, egy] = eye(EYE_GRADIENT);
  const hx = (sc: number) => logoC[0] + logoHalf[0] * sc + 3;
  const hy = (sc: number) => logoC[1] + logoHalf[1] * sc + 3;
  const on = (from: number, to: number, t: number) => t >= from && t < to;

  function frame(t: number) {
    // 1. Select the logo and scale it (alt-drag from the corner, around its centre).
    const s = track([[0, 1], [0.85, 1], [1.2, 1.48], [1.28, 1.48], [1.58, 0.68], [1.64, 0.68], [1.85, 1]], t);
    logo.style.transform = `scale(${s})`;
    select.style.opacity = on(0.52, 4.0, t) ? "1" : "0";
    const hw = logoHalf[0] * s + 3;
    const hh = logoHalf[1] * s + 3;
    place(select, [logoC[0] - hw, logoC[1] - hh, logoC[0] + hw, logoC[1] + hh], CANVAS);

    // 2. Layers panel: Images off, Gradient off, Gradient on, Images on.
    const imagesOff = on(2.37, 3.37, t);
    const gradientOff = on(2.77, 3.02, t);
    tiles.style.opacity = fragment.style.opacity = imagesOff ? "0" : "1";
    gradient.style.opacity = gradientOff ? "0" : "1";
    eyeImages.style.opacity = imagesOff ? "1" : "0";
    eyeGradient.style.opacity = gradientOff ? "1" : "0";

    // 3. Type tool: type the tagline; at the end of the loop, select it and delete.
    const shown = on(TYPE_START, 9.05, t) ? typed.filter((c) => c.at <= t).length : 0;
    const last = shown ? typed[shown - 1] : null;
    TAG_LINES.forEach((line, li) => {
      tagLines[li].text.data = line.text.slice(0, typed.filter((c, i) => c.line === li && i < shown).length);
    });
    let active = 0;
    if (last) {
      active = last.line;
      if (last.line === 0 && last.count === TAG_LINES[0].text.length && t > last.at + 0.1) active = 1; // Return
    }
    if (caret.parentNode !== tagLines[active].node) tagLines[active].node.append(caret);
    const typing = on(4.42, TYPE_END + 0.35, t);
    const idle = t - (last ? last.at : TYPE_START) > 0.3;
    caret.style.opacity = typing && (!idle || Math.floor(t * 4) % 2 === 0) ? "1" : "0";
    textSel.style.opacity = on(8.75, 9.05, t) ? "1" : "0";
    const typeTool = on(4.02, 6.07, t) || on(8.55, 9.2, t);
    toolSelect.style.opacity = toolType.style.opacity = typeTool ? "1" : "0";

    // Cursor: quick, purposeful moves between the actions above (photo pixels).
    const path: [number, number, number][] = [
      [0, 1560, 520], [0.45, logoC[0] + 6, logoC[1] + 5], [0.62, logoC[0] + 6, logoC[1] + 5],
      [0.8, hx(1), hy(1)], [0.85, hx(1), hy(1)], [1.2, hx(1.48), hy(1.48)], [1.28, hx(1.48), hy(1.48)],
      [1.58, hx(0.68), hy(0.68)], [1.64, hx(0.68), hy(0.68)], [1.85, hx(1), hy(1)], [1.95, hx(1), hy(1)],
      [2.3, eix, eiy], [2.45, eix, eiy], [2.7, egx, egy], [3.1, egx, egy], [3.3, eix, eiy], [3.45, eix, eiy],
      [3.95, 858, 878], [4.05, 858, 878], [4.38, 1157, 812], [TYPE_END + 0.1, 1160, 834], [5.7, 1160, 834],
      [6.0, 858, 384], [6.1, 858, 384], [6.5, 1240, 560], [8.3, 1240, 560], [8.55, 858, 878], [8.6, 858, 878],
      [8.72, 1185, 816], [9.1, 1185, 816], [9.55, 1560, 520],
    ];
    const cxp = track(path.map(([pt, x]) => [pt, x]), t);
    const cyp = track(path.map(([pt, , y]) => [pt, y]), t);
    const useBeam = on(4.05, 5.7, t) || on(8.6, 9.1, t);
    const clicks = [0.5, 0.85, 2.36, 2.76, 3.01, 3.36, 4.01, 4.4, 6.05, 8.57, 8.74];
    const pressed = on(0.85, 1.85, t) || clicks.some((c) => on(c, c + 0.1, t));
    // Click ring: pulses out from the cursor tip on every click.
    const since = Math.min(...clicks.map((c) => (t >= c ? t - c : Infinity)));
    const rp = since / 0.4;
    ring.style.opacity = rp < 1 ? String(0.9 * (1 - rp)) : "0";
    ring.style.left = pct(cxp, W);
    ring.style.top = pct(cyp, H);
    ring.style.transform = `translate(-50%, -50%) scale(${0.3 + 1.4 * Math.min(1, rp) ** 0.5})`;
    for (const [node, show] of [[cursor, !useBeam], [ibeam, useBeam]] as const) {
      node.style.opacity = show ? "1" : "0";
      node.style.left = pct(cxp, W);
      node.style.top = pct(cyp, H);
      node.style.transform = pressed ? "scale(0.86)" : "";
    }

    // 4. Zoom: punch in on the tagline, pan to the logo, closer still, then out.
    const z = track([[0, 1], [6.1, 1], [6.45, 2.6], [7.2, 2.6], [7.45, 3.3], [7.9, 3.3], [8.3, 1]], t);
    const fx = track([[0, 1300], [6.1, 1300], [6.45, 1190], [7.2, 1395], [7.9, 1395], [8.3, 1300]], t);
    const fy = track([[0, 790], [6.1, 790], [6.45, 812], [7.2, 779], [7.9, 779], [8.3, 790]], t);
    const [ox, oy] = toCanvas(fx, fy);
    zoom.style.transformOrigin = `${ox}% ${oy}%`;
    zoom.style.transform = `scale(${z})`;
    label.textContent = `${(26.44 * z).toFixed(2)} %`;
  }

  // Reduced motion: the finished design, still.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    frame(TYPE_END + 0.5);
    cursor.style.opacity = ibeam.style.opacity = "0";
    return root;
  }

  let start = performance.now();
  let raf = 0;
  let visible = false;
  // Parallax: follows the pointer (eased), plus a slow float of its own.
  const target = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  root.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  root.addEventListener("pointerleave", () => { target.x = target.y = 0; });
  const depth = (secs: number) => {
    cur.x += (target.x - cur.x) * 0.06;
    cur.y += (target.y - cur.y) * 0.06;
    const fx = Math.sin(secs * 0.5) * 0.35;
    const fy = Math.cos(secs * 0.4) * 0.25;
    bg.style.transform = `scale(1.05) translate(${-(cur.x * 0.75 + fx * 0.4)}%, ${-(cur.y * 0.6 + fy * 0.35)}%)`;
    win.style.transform = `translate(${cur.x * 0.7 + fx * 0.4}%, ${cur.y * 0.55 + fy * 0.35}%) scale(1.045)`;
  };
  const tick = (now: number) => {
    const secs = (now - start) / 1000;
    frame(secs % LOOP);
    depth(secs);
    raf = requestAnimationFrame(tick);
  };
  frame(0);
  // Only animate while on screen; restart from the top each time it returns.
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !visible) {
      visible = true;
      start = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!entry.isIntersecting && visible) {
      visible = false;
      cancelAnimationFrame(raf);
    }
  }, { threshold: 0.25 }).observe(root);
  return root;
}
