import { coverTransitionName, el } from "./dom.js";
import { findProject, projects, projectUrl, type Asset, type Board, type Piece, type Project } from "./projects.js";
import { buildDxbOpening } from "./dxb-opening.js";
import { rememberedPasskey, unlock, WrongPasskey } from "./lock.js";

function renderAsset(asset: Asset): HTMLElement {
  const figure = el("figure", asset.spaced ? "asset asset--spaced" : "asset");
  const sized = (node: HTMLImageElement | HTMLVideoElement) => {
    if (asset.width && asset.height) {
      node.width = asset.width;
      node.height = asset.height;
    }
  };
  if (/\.mp4(\?|$)/i.test(asset.src)) {
    // Short clips play like a GIF: silent, looping, inline on phones.
    const video = el("video");
    video.src = asset.src;
    if (asset.poster) video.poster = asset.poster;
    if (asset.controls) {
      // A film with sound: the visitor presses play.
      video.controls = true;
    } else {
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
    }
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", asset.alt);
    sized(video);
    figure.append(video);
  } else {
    const img = el("img");
    img.src = asset.src;
    img.alt = asset.alt;
    img.loading = "lazy";
    img.decoding = "async";
    sized(img);
    figure.append(img);
  }
  if (asset.caption) figure.append(el("figcaption", undefined, asset.caption));
  return figure;
}

/** Paragraphs from text with blank lines between them. */
function paragraphs(text: string, className: string): HTMLParagraphElement[] {
  return text.split(/\n\s*\n/).map((p) => el("p", className, p.trim()));
}

/** "Next project" link at the bottom of every project page. */
function renderNext(project: Project): HTMLElement {
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  const nav = el("nav", "project__next");
  nav.setAttribute("aria-label", "Next project");
  const nextLink = el("a");
  nextLink.href = projectUrl(next);
  nextLink.append(el("span", "project__next-label", "Next project"), el("span", "project__next-title", next.title));
  nav.append(nextLink);
  return nav;
}

/** Header strip: project name (left half); Project info, Year and Role
 *  (right half, lined up under the header tabs). */
function renderHeader(project: Project): HTMLElement {
  const header = el("header", "project__header");

  const info = el("div", "project__info");
  const about = el("div", "project__about");
  about.append(el("h2", "project__label", "Project info"), ...paragraphs(project.description, "project__text"));

  const details = el("dl", "project__details");
  const rows: [string, string | undefined][] = [
    ["Year", project.year],
    ["Client", project.client],
    ["Role", project.roles.join(" / ")],
  ];
  for (const [label, value] of rows) {
    if (!value) continue; // e.g. client or year not known yet
    const item = el("div");
    item.dataset.detail = label.toLowerCase();
    item.append(el("dt", "project__label", label), el("dd", "project__text", value));
    details.append(item);
  }
  info.append(about, details);

  header.append(el("h1", "project__title", project.title), info);
  return header;
}

/** One-off layout: the usual header strip, then the pieces stacked edge to
 *  edge, exactly as designed. */
/** Assets side by side at one shared height: each one's width is in
 *  proportion to its aspect ratio (needs width/height on every asset). */
function renderRow(assets: Asset[], className: string): HTMLElement {
  const row = el("div", className);
  for (const asset of assets) {
    const node = renderAsset(asset);
    if (asset.width && asset.height) node.style.flexGrow = String(asset.width / asset.height);
    row.append(node);
  }
  return row;
}

// Credits: label on the left, list in the right half under the tabs.
function renderCredits(project: Project): HTMLElement | null {
  if (!project.credits?.length) return null;
  const credits = el("section", "project__credits");
  const list = el("dl", "project__credits-list");
  for (const c of project.credits) {
    const item = el("div");
    item.append(el("dt", "project__label", c.role), el("dd", "project__text", c.name));
    list.append(item);
  }
  credits.append(el("h2", "project__label", "Credits"), list);
  return credits;
}

/** A design board rebuilt as live text, at the board's own proportions. */
function renderBoard(board: Board): HTMLElement {
  const node = el("div", "board");
  node.style.aspectRatio = `${board.width} / ${board.height}`;
  if (board.graphic) {
    const img = el("img", "board__graphic");
    img.src = board.graphic;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    node.append(img);
  }
  for (const item of board.items) {
    if ("box" in item) {
      const box = el("span", "board__box");
      Object.assign(box.style, {
        left: `${item.left}%`, top: `${item.top}%`, width: `${item.width}%`, height: `${item.height}%`, background: item.color,
      });
      box.setAttribute("aria-hidden", "true");
      node.append(box);
      continue;
    }
    const line = el("span", item.justify ? "board__line board__line--justify" : "board__line", item.text);
    Object.assign(line.style, {
      left: `${item.left}%`, top: `${item.top}%`, width: `${item.width}%`,
      fontSize: `${item.size}cqw`, fontWeight: String(item.weight), color: item.color,
      letterSpacing: item.ls ? `${item.ls}em` : "",
    });
    if (item.stroke) line.style.setProperty("-webkit-text-stroke", `${item.stroke}em ${item.color}`);
    node.append(line);
  }
  return node;
}

function renderComposition(project: Project): DocumentFragment {
  const frag = document.createDocumentFragment();
  const pieces = project.composition!;
  // A row: pieces side by side at one shared height (widths in proportion
  // to their aspect ratios), like a Behance grid row.
  const renderPiece = (piece: Piece): HTMLElement => {
    if (Array.isArray(piece)) {
      const row = renderRow(piece, "composition__row");
      if (piece.every((asset) => asset.spaced)) row.classList.add("composition__row--spaced");
      return row;
    }
    if ("items" in piece) return renderBoard(piece);
    const node = renderAsset(piece);
    if (piece.scale) {
      node.classList.add("asset--scaled");
      node.style.width = `${piece.scale * 100}%`;
    }
    return node;
  };
  frag.append(renderHeader(project));
  if (project.compositionStyle === "plain") {
    // Every piece on the page background, edge to edge, no gaps.
    const comp = el("div", "composition composition--plain");
    comp.append(...pieces.map(renderPiece));
    frag.append(comp);
  } else {
    const [opening, ...rest] = pieces;
    // The opening piece sits on the page background…
    const lead = el("div", "composition composition--lead");
    lead.append(renderPiece(opening));
    // …and everything under it is on black, edge to edge, whatever the theme.
    const band = el("div", "composition-band");
    band.dataset.alwaysDark = ""; // the cursor circle uses its dark-mode colour here
    const comp = el("div", "composition");
    comp.append(...rest.map(renderPiece));
    band.append(comp);
    frag.append(lead, band);
  }
  const credits = renderCredits(project);
  if (credits) frag.append(credits);
  frag.append(renderNext(project));
  return frag;
}

function renderProject(project: Project): DocumentFragment {
  if (project.composition?.length) return renderComposition(project);
  const frag = document.createDocumentFragment();

  const header = renderHeader(project);

  // Hero image (the project's cover), shown at its natural shape.
  const hero = el("figure", "project__hero");
  if (project.opening === "dxb-illustrator") {
    hero.classList.add("project__hero--bleed");
    hero.append(buildDxbOpening(project.coverAlt, coverTransitionName(project.slug)));
    frag.append(header, hero);
  } else {
  const heroImg = el("img");
  heroImg.src = project.cover;
  heroImg.alt = project.coverAlt;
  heroImg.decoding = "async";
  heroImg.style.viewTransitionName = coverTransitionName(project.slug);
  // Portrait photos would be taller than the screen at full width: cap them.
  const markTall = () => heroImg.classList.toggle("is-tall", heroImg.naturalHeight > heroImg.naturalWidth);
  if (heroImg.complete) markTall();
  else heroImg.addEventListener("load", markTall, { once: true });
  hero.append(heroImg);

  frag.append(header, hero);
  }

  // Sections: text in the left half, image/video in the right half.
  for (const section of project.sections ?? []) {
    // No text: the media alone, full width (one asset or a row of them).
    if (!section.heading && !section.body) {
      const media = el("div", "project__media");
      if (section.row?.length) media.append(renderRow(section.row, "media-row"));
      else if (section.asset) media.append(renderAsset(section.asset));
      frag.append(media);
      continue;
    }
    const block = el("section", "project__section");
    const text = el("div", "project__section-text");
    if (section.heading) text.append(el("h2", "project__label", section.heading));
    if (section.body) text.append(...paragraphs(section.body, "project__text"));
    block.append(text);
    if (section.asset) {
      const media = el("div", "project__section-media");
      media.append(renderAsset(section.asset));
      block.append(media);
    }
    frag.append(block);
  }

  // Further images, full width, in order.
  if (project.gallery?.length) {
    const gallery = el("div", "project__gallery");
    gallery.append(...project.gallery.map(renderAsset));
    frag.append(gallery);
  }

  const credits = renderCredits(project);
  if (credits) frag.append(credits);

  frag.append(renderNext(project));

  return frag;
}

function renderNotFound(): DocumentFragment {
  const frag = document.createDocumentFragment();
  const header = el("header", "project__header");
  const info = el("div", "project__info");
  info.append(el("p", "project__text", "That project doesn't exist (or has moved)."));
  header.append(el("h1", "project__title", "Project not found"), info);
  frag.append(header);
  return frag;
}

/** Locked project: title + passkey form; the content appears once unlocked. */
function renderLocked(project: Project, root: HTMLElement): DocumentFragment {
  const frag = document.createDocumentFragment();
  const header = el("header", "project__header");
  const info = el("div", "project__info");

  const form = el("form", "lock");
  form.noValidate = true;
  const label = el("label", "project__label", "Private project");
  label.htmlFor = "passkey";
  const note = el(
    "p",
    "project__text",
    "This project is shared on request. Enter the passkey you were given to view it.",
  );
  const row = el("div", "lock__row");
  const input = el("input", "lock__input");
  input.id = "passkey";
  input.type = "password";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.placeholder = "Passkey";
  const button = el("button", "lock__button", "Unlock");
  button.type = "submit";
  row.append(input, button);
  const status = el("p", "lock__status");
  status.setAttribute("role", "status");
  const ask = el("p", "project__text");
  const askLink = el("a", undefined, "Ask me for access");
  askLink.href = "contact.html";
  ask.append(askLink);
  form.append(label, note, row, status, ask);
  info.append(form);

  header.append(el("h1", "project__title", project.title), info);
  frag.append(header);

  const open = async (passkey: string, quiet = false) => {
    button.disabled = true;
    status.textContent = quiet ? "" : "Unlocking…";
    try {
      const content = await unlock(project, passkey);
      root.replaceChildren(renderProject({ ...project, ...content, locked: false }));
    } catch (err) {
      button.disabled = false;
      if (quiet) return;
      status.textContent =
        err instanceof WrongPasskey ? "That passkey didn't work. Check it and try again." : String((err as Error).message);
      input.select();
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (value) void open(value);
  });

  // Already unlocked another project this visit? Try the same passkey.
  const saved = rememberedPasskey();
  if (saved) void open(saved, true);
  else queueMicrotask(() => input.focus());

  return frag;
}

const root = document.querySelector<HTMLElement>("#project");
if (root) {
  const project = findProject(new URLSearchParams(location.search).get("p"));
  root.replaceChildren(
    !project ? renderNotFound() : project.locked ? renderLocked(project, root) : renderProject(project),
  );
  document.title = `${project ? project.title : "Not found"} | Hala Younes`;
  // Some projects use their own page background (e.g. pure white).
  if (project?.page) document.documentElement.dataset.page = project.page;
}
