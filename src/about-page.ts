import { el } from "./dom.js";
import { featured, photos, type Photo } from "./about.js";

function image(photo: Photo): HTMLImageElement {
  const img = el("img");
  img.src = photo.src;
  img.alt = photo.alt;
  img.loading = "lazy";
  img.decoding = "async";
  if (photo.focus) img.style.objectPosition = photo.focus;
  return img;
}

/** A shuffled copy (Fisher–Yates), so the grid order changes on every visit. */
function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

document.querySelector<HTMLElement>("#about-feature")?.replaceChildren(image(featured));

document.querySelector<HTMLElement>("#about-grid")?.replaceChildren(
  ...shuffled(photos).map((photo) => {
    const item = el("li", "about__photo");
    item.append(image(photo));
    return item;
  }),
);
