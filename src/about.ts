/**
 * Photos on the Info page: one large photo (`featured`) followed by a
 * 3 x 3 grid (`photos`) of you and your personal work.
 *
 * To add a photo:
 *   1. upload it to public/assets/info/ (e.g. 01.jpg, 02.jpg …)
 *   2. add a line below: { src: "assets/info/01.jpg", alt: "What's in the photo" }
 * Photos are shown as squares (cropped to the centre unless `focus` says
 * otherwise). The grid is shuffled into a random order on every visit;
 * nine photos make the full 3 x 3 grid.
 */
export interface Photo {
  src: string;
  /** Describe the photo for screen readers, e.g. "Me in Florence, red dress". */
  alt: string;
  /** Which part to keep when cropping to a square (CSS object-position),
   *  e.g. "50% 80%" keeps the lower part of a tall photo. Default: centre. */
  focus?: string;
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

// Grid photos (shuffled on every visit). Placeholders fill the rest of the 9.
const real: Photo[] = [
  {
    src: "assets/info/01.webp",
    alt: "Me in a gallery, looking up at sheer mint-green fabric houses suspended from the ceiling",
    focus: "50% 58%",
  },
  {
    src: "assets/info/02.webp",
    alt: "A wide-angle selfie in a red-lit room with corrugated walls and a floor covered in banknotes",
    focus: "50% 40%",
  },
  {
    src: "assets/info/03.webp",
    alt: "Translucent orange acrylic columns casting pink and amber light across a concrete floor",
  },
  {
    src: "assets/info/04.webp",
    alt: "Me at the control desk in a headset during City Briefings, the arena's LED screens glowing behind me",
  },
  {
    src: "assets/info/05.webp",
    alt: "Me mid-stride against a white wall, looking up, holding a small notebook",
  },
  {
    src: "assets/info/06.webp",
    alt: "A selfie in headphones, waving, in front of a large purple street mural of a girl with long black hair",
    focus: "50% 25%",
  },
  {
    src: "assets/info/07.webp",
    alt: "Me standing beneath an iridescent ceiling installation that casts pink and green light over stone steps",
    focus: "50% 65%",
  },
  {
    src: "assets/info/08.webp",
    alt: "A whiteboard from a workshop: a hand-drawn map, sticky notes with figures, and \u201cOne Team for Oman!\u201d",
  },
  {
    src: "assets/info/09.webp",
    alt: "A gallery installation of plush toys bundled into rainbow-coloured clusters, suspended from the ceiling",
    focus: "50% 60%",
  },
];

export const photos: Photo[] = [
  ...real,
  ...Array.from({ length: Math.max(0, 9 - real.length) }, (_, i) => placeholder(real.length + i + 1)),
];
