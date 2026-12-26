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
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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

const LOOP = 17; // seconds
const logoC = [(LOGO[0] + LOGO[2]) / 2, (LOGO[1] + LOGO[3]) / 2];
const logoHalf = [(LOGO[2] - LOGO[0]) / 2, (LOGO[3] - LOGO[1]) / 2];

// Typing schedule: when each character appears (a slightly uneven rhythm,
// a beat after each word, and a Return between the lines).
const TYPE_START = 7.7;
const typed: { line: number; count: number; at: number }[] = [];
{
  let at = TYPE_START;
  TAG_LINES.forEach((line, li) => {
    [...line.text].forEach((ch, ci) => {
      at += ch === " " ? 0.16 : 0.09 + ((ci * 37) % 5) * 0.014;
      typed.push({ line: li, count: ci + 1, at });
    });
    at += 0.32; // Return
  });
}
const TYPE_END = typed[typed.length - 1].at;

export function buildDxbOpening(alt: string, transitionName?: string): HTMLElement {
  const root = el("div", "dxbo");
  root.setAttribute("role", "img");
  root.setAttribute("aria-label", alt);

  const base = image("base.webp", "dxbo__base", alt);
  if (transitionName) base.style.viewTransitionName = transitionName;
  root.append(base);

  // The canvas (what Illustrator zooms), clipped to the document window.
  const canvas = place(el("div", "dxbo__canvas"), CANVAS);
  const zoom = el("div", "dxbo__zoom");
  zoom.append(image("canvas.webp", "dxbo__fill"), place(image("art.webp", "dxbo__art"), ART, CANVAS));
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
  const cursor = el("span", "dxbo__cursor");
  cursor.innerHTML = ARROW;
  const ibeam = el("span", "dxbo__cursor dxbo__cursor--ibeam");
  ibeam.innerHTML = IBEAM;
  root.append(canvas, panel, bar, label, toolSelect, toolType, cursor, ibeam);

  // ---- one frame of the timeline ----
  const toCanvas = (x: number, y: number) => [((x - CANVAS[0]) / (CANVAS[2] - CANVAS[0])) * 100, ((y - CANVAS[1]) / (CANVAS[3] - CANVAS[1])) * 100];
  function frame(t: number) {
    // Logo scale (alt-drag from the corner: scales around its centre).
    const s = track([[0, 1], [3.0, 1], [3.9, 1.42], [4.3, 1.42], [5.0, 0.72], [5.3, 0.72], [5.9, 1]], t);
    logo.style.transform = `scale(${s})`;

    // Selection box: shown while the logo is selected.
    const selected = t > 2.0 && t < 6.3;
    select.style.opacity = selected ? "1" : "0";
    const hw = logoHalf[0] * s + 3;
    const hh = logoHalf[1] * s + 3;
    place(select, [logoC[0] - hw, logoC[1] - hh, logoC[0] + hw, logoC[1] + hh], CANVAS);

    // Typing: the text grows one character at a time, caret after it.
    const shown = t < TYPE_START ? 0 : typed.filter((c) => c.at <= t).length;
    const last = shown ? typed[shown - 1] : null;
    let active = 0;
    TAG_LINES.forEach((line, li) => {
      const done = typed.filter((c, i) => c.line === li && i < shown).length;
      tagLines[li].text.data = line.text.slice(0, done);
    });
    if (last) {
      active = last.line;
      if (last.line === 0 && last.count === TAG_LINES[0].text.length && t > last.at + 0.25) active = 1; // Return pressed
    }
    if (caret.parentNode !== tagLines[active].node) tagLines[active].node.append(caret);
    const typing = t > TYPE_START - 0.6 && t < TYPE_END + 1.0;
    const idle = t - (last ? last.at : TYPE_START) > 0.45;
    caret.style.opacity = typing && (!idle || Math.floor(t * 2.2) % 2 === 0) ? "1" : "0";

    // Tools: Type tool active between the two clicks on the toolbar.
    const typeTool = t > 6.9 && t < 11.0;
    toolSelect.style.opacity = typeTool ? "1" : "0";
    toolType.style.opacity = typeTool ? "1" : "0";

    // Cursor path (photo pixels).
    const hx = (sc: number) => logoC[0] + logoHalf[0] * sc + 3;
    const hy = (sc: number) => logoC[1] + logoHalf[1] * sc + 3;
    const cxp = track([[0, 1590], [0.6, 1590], [1.8, logoC[0] + 8], [2.3, logoC[0] + 8], [2.9, hx(1)], [3.0, hx(1)], [3.9, hx(1.42)], [4.3, hx(1.42)], [5.0, hx(0.72)], [5.3, hx(0.72)], [5.9, hx(1)], [6.2, 1290], [6.9, 858], [7.0, 858], [7.4, 1157], [TYPE_END + 0.6, 1166], [11.0, 858], [11.2, 858], [11.9, 1240], [16.0, 1240], [16.8, 1590]], t);
    const cyp = track([[0, 520], [0.6, 520], [1.8, logoC[1] + 6], [2.3, logoC[1] + 6], [2.9, hy(1)], [3.0, hy(1)], [3.9, hy(1.42)], [4.3, hy(1.42)], [5.0, hy(0.72)], [5.3, hy(0.72)], [5.9, hy(1)], [6.2, 640], [6.9, 878], [7.0, 878], [7.4, 812], [TYPE_END + 0.6, 840], [11.0, 384], [11.2, 384], [11.9, 560], [16.0, 560], [16.8, 520]], t);
    const useBeam = t > 7.0 && t < 10.9;
    const click = [2.0, 3.0, 6.25, 6.95, 7.45, 11.05].some((c) => t > c && t < c + 0.14);
    for (const [node, on] of [[cursor, !useBeam], [ibeam, useBeam]] as const) {
      node.style.opacity = on && t < 16.7 ? "1" : "0";
      node.style.left = pct(cxp, W);
      node.style.top = pct(cyp, H);
      node.style.transform = click ? "scale(0.86)" : "";
    }

    // Zoom: in on the tagline and logo, a slow pan across, then back out.
    const z = track([[0, 1], [12.0, 1], [13.0, 2.6], [14.6, 2.6], [15.6, 1]], t);
    const fx = track([[0, 1300], [12.0, 1300], [13.0, 1215], [14.6, 1395], [15.6, 1395]], t);
    const fy = track([[0, 790], [12.0, 790], [13.0, 805], [14.6, 780], [15.6, 780]], t);
    const [ox, oy] = toCanvas(fx, fy);
    zoom.style.transformOrigin = `${ox}% ${oy}%`;
    zoom.style.transform = `scale(${z})`;
    label.textContent = `${(26.44 * z).toFixed(2)} %`;
  }

  // Reduced motion: the finished design, still.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    frame(TYPE_END + 1.5);
    cursor.style.opacity = ibeam.style.opacity = "0";
    return root;
  }

  let start = performance.now();
  let raf = 0;
  let visible = false;
  const tick = (now: number) => {
    frame(((now - start) / 1000) % LOOP);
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
