/**
 * Landing intro: the words "art director" cycle through different visual
 * styles, each animating in, holding, and handing over to the next.
 *   blur → line art → sketchy → balloon → typewriter → …
 * The space the words take is fixed (measured in the final bold style), so
 * the rest of the sentence never moves. Reduced motion: plain bold text.
 */
const WORDS = "art director";
const HOLD = 2600; // ms per style, including its entrance

const SVG_NS = "http://www.w3.org/2000/svg";

/** SVG filters used by the sketchy and balloon styles (added once). */
function addFilters() {
  if (document.getElementById("ad-filters")) return;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.id = "ad-filters";
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  // Three rough-edged filters with different noise seeds: swapped quickly,
  // they make the lines "boil" like a hand-drawn animation.
  const sketch = [1, 2, 3]
    .map(
      (seed) => `<filter id="ad-sketch-${seed}" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed}" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`,
    )
    .join("");
  // Balloon: fatten and round the letters, then add a glossy highlight.
  const balloon = `<filter id="ad-balloon" x="-10%" y="-30%" width="120%" height="160%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="0.8" result="fat"/>
      <feGaussianBlur in="fat" stdDeviation="1" result="soft"/>
      <feComponentTransfer in="soft" result="round"><feFuncA type="table" tableValues="0 0 1 1"/></feComponentTransfer>
      <feFlood flood-color="#2b00ff"/><feComposite in2="round" operator="in" result="body"/>
      <feGaussianBlur in="round" stdDeviation="1.6" result="bump"/>
      <feSpecularLighting in="bump" surfaceScale="4" specularConstant="1.1" specularExponent="18" lighting-color="#fff" result="spec">
        <fePointLight x="-40" y="-60" z="90"/>
      </feSpecularLighting>
      <feComposite in="spec" in2="round" operator="in" result="gloss"/>
      <feMerge><feMergeNode in="body"/><feMergeNode in="gloss"/></feMerge>
    </filter>`;
  svg.innerHTML = sketch + balloon;
  document.body.append(svg);
}

type Style = { name: string; build: (box: HTMLElement) => (() => void) | void };

const letters = (box: HTMLElement, cls: string) =>
  [...WORDS].map((ch, i) => {
    const s = document.createElement("span");
    s.className = cls;
    s.textContent = ch;
    s.style.setProperty("--i", String(i));
    box.append(s);
    return s;
  });

const STYLES: Style[] = [
  { name: "blur", build: (box) => { box.textContent = WORDS; } },
  {
    name: "line",
    build: (box) => {
      // The outline draws itself: an SVG copy of the words with a dashed stroke.
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("class", "ad__svg");
      svg.setAttribute("aria-hidden", "true");
      const text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("x", "0");
      text.setAttribute("y", "0.86em");
      text.textContent = WORDS;
      svg.append(text);
      box.append(WORDS, svg); // the words stay in place (invisible) to hold the line height
    },
  },
  {
    name: "sketch",
    build: (box) => {
      // Two loose pencil passes, slightly off each other, boiling.
      for (const pass of ["a", "b"]) {
        const s = document.createElement("span");
        s.className = `ad__pass ad__pass--${pass}`;
        s.textContent = WORDS;
        box.append(s);
      }
      let seed = 0;
      const id = setInterval(() => {
        seed = (seed % 3) + 1;
        box.querySelectorAll<HTMLElement>(".ad__pass").forEach((p, i) => {
          p.style.filter = `url(#ad-sketch-${((seed + i) % 3) + 1})`;
        });
      }, 110);
      return () => clearInterval(id);
    },
  },
  { name: "balloon", build: (box) => { letters(box, "ad__l"); } },
  {
    name: "type",
    build: (box) => {
      const ls = letters(box, "ad__t");
      const caret = document.createElement("span");
      caret.className = "ad__caret";
      box.append(caret);
      ls.forEach((l) => (l.style.visibility = "hidden"));
      let n = 0;
      const id = setInterval(() => {
        if (n < ls.length) ls[n++].style.visibility = "visible";
        else clearInterval(id);
      }, 70);
      return () => clearInterval(id);
    },
  },
];

export function mountIntroAnimation() {
  const mark = document.querySelector<HTMLElement>(".intro__highlight");
  if (!mark || !mark.textContent?.includes(WORDS)) return;
  const [before, after] = mark.textContent.split(WORDS);
  mark.textContent = before;
  const slot = document.createElement("span");
  slot.className = "ad";
  slot.setAttribute("aria-label", WORDS);
  const box = document.createElement("span");
  box.className = "ad__box";
  box.setAttribute("aria-hidden", "true");
  box.textContent = WORDS;
  slot.append(box);
  mark.append(slot, after);

  // Reserve the width of the words in the plain bold style.
  const measure = () => {
    const probe = document.createElement("span");
    probe.textContent = WORDS;
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
    mark.append(probe);
    slot.style.width = `${probe.getBoundingClientRect().width}px`;
    probe.remove();
  };
  measure();
  new ResizeObserver(measure).observe(mark.closest("h1") ?? mark);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  addFilters();

  let i = 0;
  let cleanup: (() => void) | void;
  const show = () => {
    cleanup?.();
    const style = STYLES[i % STYLES.length];
    box.replaceChildren();
    box.className = `ad__box ad--${style.name}`;
    cleanup = style.build(box);
    i++;
  };
  show();
  setInterval(show, HOLD);
}
