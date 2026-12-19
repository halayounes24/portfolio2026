/**
 * Photos on the Info page: one large photo (`featured`) followed by a
 * 3 x 3 grid (`photos`) of you and your personal work.
 *
 * To add a photo:
 *   1. upload it to public/assets/info/ (e.g. 01.jpg, 02.jpg …)
 *   2. add a line below: { src: "assets/info/01.jpg", alt: "What's in the photo" }
 * Photos are shown as squares (cropped to the centre), in this order,
 * three per row — nine photos make the full 3 x 3 grid.
 */
export interface Photo {
  src: string;
  /** Describe the photo for screen readers, e.g. "Me in Florence, red dress". */
  alt: string;
}

const placeholder = (n: number): Photo => ({
  src: "assets/placeholders/asset-square.svg",
  alt: `Placeholder photo ${n}`,
});

// The large photo, shown before the grid at the same height.
export const featured: Photo = {
  src: "assets/info/feature.webp",
  alt: "Me presenting to a room, gesturing mid-sentence in front of a screen and a painted mural",
};

// Placeholders — replace with your own photos (9 fills the 3 x 3 grid).
export const photos: Photo[] = Array.from({ length: 9 }, (_, i) => placeholder(i + 1));
