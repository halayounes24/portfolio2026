import { el } from "./dom.js";
import { photos } from "./about.js";

const grid = document.querySelector<HTMLElement>("#about-grid");
if (grid) {
  grid.replaceChildren(
    ...photos.map((photo) => {
      const item = el("li", "about__photo");
      const img = el("img");
      img.src = photo.src;
      img.alt = photo.alt;
      img.loading = "lazy";
      img.decoding = "async";
      item.append(img);
      return item;
    }),
  );
}
