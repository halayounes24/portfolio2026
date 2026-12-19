import { el } from "./dom.js";
import { featured, photos, type Photo } from "./about.js";

function image(photo: Photo): HTMLImageElement {
  const img = el("img");
  img.src = photo.src;
  img.alt = photo.alt;
  img.loading = "lazy";
  img.decoding = "async";
  return img;
}

document.querySelector<HTMLElement>("#about-feature")?.replaceChildren(image(featured));

document.querySelector<HTMLElement>("#about-grid")?.replaceChildren(
  ...photos.map((photo) => {
    const item = el("li", "about__photo");
    item.append(image(photo));
    return item;
  }),
);
