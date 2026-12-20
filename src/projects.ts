export interface Asset {
  /** Image (.webp/.jpg/.png/.gif) or video (.mp4 — plays silently on a loop). */
  src: string;
  alt: string;
  caption?: string;
  /** For videos: a still image shown while the video loads. */
  poster?: string;
  /** In a composition: set apart by a small gap (e.g. photos added after the
   *  Behance layout) instead of sitting edge to edge. */
  spaced?: boolean;
  /** Video only: a film with sound and play controls, instead of a silent
   *  autoplaying loop. */
  controls?: boolean;
  /** Natural size in pixels (optional): reserves space before it loads. */
  width?: number;
  height?: number;
}

/** A block of text (left half) with an image or video beside it (right half). */
/** A block below the hero. With text: heading/body in the left half and
 *  `asset` in the right half. Without text: `asset` full width, or `row`
 *  (several assets side by side at one shared height). */
export interface Section {
  heading?: string;
  /** Separate paragraphs with a blank line. */
  body?: string;
  asset?: Asset;
  row?: Asset[];
}

export interface Project {
  /** Used in the URL: project.html?p=<slug> */
  slug: string;
  title: string;
  /** Kind of project, e.g. Campaign, Brand identity, Film. */
  type: string;
  /** Leave empty ("") if unknown — the row then shows only the type, and the page omits Year. */
  year: string;
  /** What you did on the project, e.g. ["Art Direction", "Styling"]. */
  roles: string[];
  /** Hero image at the top of the project page (shown at its natural shape). */
  cover: string;
  coverAlt: string;
  /** Small copy of the cover (cover-thumb.webp) that follows the cursor over the project's row (optional). */
  hoverImage?: string;
  /** "Project info" text on the project page. Separate paragraphs with a blank line. */
  description: string;
  /** One-line description shown under the name on the landing page (on hover; always on touch screens). */
  tagline: string;
  /** Text + image sections shown below the hero, in order (optional). */
  sections?: Section[];
  /** Extra images shown below the sections, full width, in order (optional). */
  gallery?: Asset[];
  /** One-off layout: show these pieces stacked edge to edge with no gaps,
   *  exactly as designed (e.g. a Behance layout), instead of the standard
   *  header / hero / sections. */
  /** One-off layout: pieces stacked edge to edge; an array is a row of pieces
   *  side by side, scaled to one shared height (Behance grid row). */
  composition?: (Asset | Asset[])[];
  /** Private project: listed on the landing page, but its page asks for a
   *  passkey. Its real content lives only in encrypted form (public/locked/). */
  locked?: boolean;
  /** Credits listed at the end of the project page (optional). */
  /** Shown in the header next to Year and Role (left out when not set). */
  client?: string;
  credits?: { role: string; name: string }[];
}

// ---------------------------------------------------------------------------
// Projects — in the order they appear on the landing page.
// Asset paths are relative to the site root, e.g. assets/projects/<slug>/cover.webp
// ---------------------------------------------------------------------------

// Starting values for each project; real details override them below.
function placeholderProject(n: number, type: string, year: string): Project {
  return {
    slug: `project-${n}`,
    title: `Project ${n}`,
    type,
    year,
    roles: ["Role", "Role"],
    cover: `assets/placeholders/project-${n}.svg`,
    coverAlt: `Cover image for project ${n}`,
    description: "A short description of the project: what it is, who it was for, and what you did.",
    tagline: "A one-line description of the project.",
  };
}

/** A private project: only its name, type, year and roles are public. */
function lockedProject(n: number, type: string, year: string): Project {
  return {
    ...placeholderProject(n, type, year),
    locked: true,
    description: "",
    tagline: "Private project. Available on request.",
    cover: "",
    coverAlt: "",
  };
}

// L'Occitane En Provence — real hero image; further images to come
// to assets/projects/loccitane/.
const loccitane: Project = {
  ...placeholderProject(1, "Campaign", "2023"),
  slug: "loccitane",
  title: "L'Occitane En Provence",
  roles: ["Art Direction", "Styling"],
  cover: "assets/projects/loccitane/cover.webp",
  coverAlt:
    "L'Occitane gift box illustrated with a moonlit village, surrounded by arch-shaped packaging, lanterns and L'Occitane products",
  hoverImage: "assets/projects/loccitane/cover-thumb.webp",
  client: "L'Occitane En Provence",
  // Placeholder credits — replace with the real names.
  credits: [
    { role: "Art Direction", name: "Hala Younes" },
    { role: "Styling", name: "Hala Younes" },
    { role: "Photography", name: "Photographer Name" },
    { role: "Set Design", name: "Set Designer Name" },
    { role: "Production", name: "Studio Name" },
  ],
};

// Lavina Tea — real details; images are placeholders until uploaded
// to assets/projects/lavina-tea/.
const lavinaTea: Project = {
  ...placeholderProject(2, "Product", "2023-2025"),
  slug: "lavina-tea",
  title: "Lavina Tea",
  roles: ["Packaging Design"],
  hoverImage: "assets/projects/lavina-tea/cover-thumb.webp",
  coverAlt: "Cover image for Lavina Tea",
};

// DXB | Dubai Airport — real cover (hero + hover) in assets/projects/dxb/.
const dxb: Project = {
  ...placeholderProject(3, "Campaign", "2026"),
  slug: "dxb",
  title: "DXB | Dubai Airport",
  roles: ["Art Direction", "Graphic Design"],
  cover: "assets/projects/dxb/cover.webp",
  coverAlt:
    "Visit Dubai 'See it for yourself' campaign wrapped along the bridge outside Dubai Airport's Departures, with photo tiles of the city",
  hoverImage: "assets/projects/dxb/cover-thumb.webp",
};

// Tabliyè — hero and gallery images in assets/projects/tabliye/.
const T = "assets/projects/tabliye/";
const tabliye: Project = {
  ...placeholderProject(5, "Product", "2017"),
  slug: "tabliye",
  title: "Tabliyè",
  tagline: "A new take on Arabic traditional furniture.",
  roles: ["Industrial Design", "Furniture Design"],
  description:
    "Tabliyè is a re-invention of the old traditional Middle Eastern Tabliyeh, a simple, low, round wooden table. It is both a coffee table and a dining table. This work explores the preservation of the cultural values of this tool and keeping social habits alive, while improving the functionality to match the current setup and timeframe. The product experience is designed to be as simple and hassle-free as possible.",
  cover: `${T}cover.webp`,
  coverAlt: "Walnut nesting tables with white tile inlays in a sunlit room",
  hoverImage: `${T}cover-thumb.webp`, // small copy of the cover
  // Built from the Behance project, piece by piece in the same order; the
  // text that was set inside the images is written out as sections.
  sections: [
    {
      heading: "What is it, and why renovate?",
      body: [
        "The Tabliyeh comes from a time of traditional floor seating with no chairs. Back then, houses were very small and space was limited. At mealtime, the Tabliyeh would be placed in the living area for sharing a meal and lounging around it. It would then be removed so the space could be used for other activities.",
        "Most Middle Eastern families think of sharing a meal together as having a purely sentimental value with social aspects. A lot of them still prefer to share a meal in the living area, even though that space has nowadays changed into a modern setup.",
        "Preserving the cultural values of this tool and keeping social habits alive, while improving the functionality to match the current setup and time, is crucial. The challenge was to do this without turning the Tabliyeh into a nostalgic piece, and without losing it to generic modern furniture.",
      ].join("\n\n"),
      asset: {
        src: `${T}old.mp4`,
        poster: `${T}old-poster.webp`,
        alt: "Black-and-white footage of a family sharing a meal around a traditional round Tabliyeh",
      },
    },
    { asset: { src: `${T}room.webp`, width: 1920, height: 1285, alt: "The tables in an empty white room under three arched windows" } },
    {
      heading: "A new take on Arabic traditional furniture",
      body: "Tabliyè works as both a coffee table and a dining table. Its three surfaces rotate and sit at different levels, so the table can spread out for a shared meal or tuck in to save space. Like the original, it is meant to be simple and hassle-free to live with.",
    },
    {
      row: [
        { src: `${T}serve-01.mp4`, poster: `${T}serve-01-poster.webp`, width: 630, height: 630, alt: "Animation: a dish of manakish set down on the patterned tabletop" },
        { src: `${T}serve-02.mp4`, poster: `${T}serve-02-poster.webp`, width: 630, height: 630, alt: "Animation: the tables seen from different angles, styled with food" },
        { src: `${T}serve-03.mp4`, poster: `${T}serve-03-poster.webp`, width: 630, height: 630, alt: "Animation: close-ups of the walnut tops and their white inlay pattern" },
      ],
    },
    { asset: { src: `${T}sharing-top.webp`, width: 1920, height: 1285, alt: "Top-down view of the tables set with food, hands holding a bowl of lemons and mint" } },
    {
      heading: "Made for sharing",
      body: "Middle Eastern meals are built around many small dishes, shared by everyone at the table. Tabliyè is designed for that: holes in the tabletops hold the serving bowls in place, so the table stays steady while plates are passed around.",
    },
    {
      row: [
        { src: `${T}spread-01.webp`, width: 712, height: 1068, alt: "Small dishes of mezze laid out in a beam of light on a dark floor" },
        { src: `${T}spread-02.webp`, width: 1166, height: 777, alt: "Close-up of a plate of hummus dusted with spices, among other dishes" },
      ],
    },
    {
      heading: "Pattern: beauty meets function",
      body: [
        "Almost all Islamic Middle Eastern patterns are built from two shapes, the square and the circle. Where the two intersect, the full pattern appears.",
        "On Tabliyè, the holes are the focal points. Their centres act as attractor points, and a parametric pattern responds to them, growing denser around each hole. The shapes are then slightly randomised, so the pattern is easier on the eye.",
      ].join("\n\n"),
      asset: { src: `${T}pattern-diagram.webp`, width: 1400, height: 1859, alt: "Line diagram of the two tabletops: the pattern gathers densely around the holes" },
    },
    { asset: { src: `${T}pattern-close.mp4`, poster: `${T}pattern-close-poster.webp`, width: 1400, height: 788, alt: "Animation: close-up of the two tabletops, circles on one and a cross pattern on the other" } },
    {
      heading: "Process, production and assembly",
      body: "From sketches to reality. The form was worked out on paper first, then the walnut was cut, shaped, sanded and assembled in the workshop.",
      asset: { src: `${T}sketches.webp`, width: 2400, height: 1255, alt: "Hand sketches of the tabletops and legs, from first ideas to the final three-top table" },
    },
    { asset: { src: `${T}workshop-01.webp`, width: 2400, height: 1407, alt: "A hand sanding the curved walnut edge of a table leg" } },
    {
      row: [
        { src: `${T}workshop-02.webp`, width: 2400, height: 1446, alt: "Sanding a round tabletop in the workshop" },
        { src: `${T}workshop-03.webp`, width: 2400, height: 1853, alt: "A walnut leg clamped and drying in the workshop" },
      ],
    },
    { asset: { src: `${T}assembly.mp4`, poster: `${T}assembly-poster.webp`, width: 1528, height: 1000, alt: "Animation: the table assembles itself, piece by piece, in an empty room" } },
    { asset: { src: `${T}styled.webp`, width: 1920, height: 1282, alt: "Me setting the table with dishes, kneeling beside Tabliyè in the white room" } },
    {
      heading: "Amman Design Week 2017",
      body: "Tabliyè was shown at Amman Design Week in 2017. This short film follows the tables in the exhibition, from the first light on the walnut to the pattern up close.",
      asset: { src: `${T}film.mp4`, poster: `${T}film-poster.webp`, width: 1920, height: 1080, controls: true, alt: "Film: Tabliyè at Amman Design Week 2017" },
    },
    {
      heading: "I wear my culture on my sleeve",
      body: "The concept of Tabliyè was born in Italy. The influence and origin are Arab; the setup is Western. Arabic culture, food and art are all a whirl of an emotional and rich experience, especially when they inspire everyday useful objects.",
    },
  ],
  credits: [
    { role: "Photography", name: "Jude Al-Safadi" },
    { role: "Video Footage", name: "MEA Productions" },
    { role: "Art Direction & Food Styling", name: "Hala Younes" },
    { role: "Video Editing", name: "Laith Qaryouti" },
    { role: "Special Thanks", name: "Omar Hadid" },
  ],
};

// GITEX — locked: content is encrypted in public/locked/gitex.json
// (plain source in the git-ignored private/gitex/, see scripts/lock.mjs).
const gitex: Project = {
  ...lockedProject(6, "Event", "2024"),
  slug: "gitex",
  title: "GITEX",
  roles: ["Art Direction", "Graphic Design"],
};

// City Briefings — locked: content is encrypted in public/locked/city-briefings.json
// (plain source in the git-ignored private/city-briefings/, see scripts/lock.mjs).
const cityBriefings: Project = {
  ...lockedProject(4, "Event", "2025-2026"),
  slug: "city-briefings",
  title: "City Briefings",
  roles: ["Art Direction", "Graphic Design"],
  // Public teaser shown on hover (the project page itself stays locked).
  hoverImage: "assets/projects/city-briefings/cover-thumb.webp",
};


// Ajman University Executive Education — real details; images to come
// (images go in assets/projects/ajman-university/).
const ajman: Project = {
  ...placeholderProject(7, "Branding", "2026"),
  slug: "ajman-university",
  title: "Ajman University Executive Education",
  roles: ["Art Direction", "Graphic Design"],
  coverAlt: "Cover image for Ajman University Executive Education",
};

// Fluidity — a one-off page: the Behance project (behance.net/gallery/82535369/Fluidity)
// reproduced as designed, from its full-size pieces in assets/projects/fluidity/.
const F = "assets/projects/fluidity/";
const fluidity: Project = {
  ...placeholderProject(8, "Exhibition", "2019"),
  slug: "fluidity",
  title: "Fluidity",
  roles: ["Art Direction", "Styling"],
  tagline: "Beautiful. Raw. Real.",
  description: [
    "Fluidity is a personal project that was chosen to be showcased in the Rising Artists Exhibition at the renowned The Corner Art Space in Amman, Jordan. It began with a single question: what happens to a person when they stop holding a shape that was never theirs?",
    "We answered it with fabric. Across a series of studio portraits, the body almost disappears: veiled in white satin, swallowed by black, wrapped in a red that refuses to sit still. Only hands and feet break through, reaching, pointing, letting go. The draping borrows its gravity from Renaissance sculpture, but nothing here is carved in stone. The cloth falls the way it wants to, and the figure beneath it is free to do the same. The pomegranate runs through it all as a quiet symbol: prosperity that comes from within, split open rather than polished.",
    "The result is less a series of images than a stance. Beautiful, raw, real: exactly as it should be.",
  ].join("\n\n"),
  cover: `${F}cover.webp`,
  coverAlt: "Rows of tilted photo prints of draped figures, hands and pomegranates in red and grey, on a black background",
  hoverImage: `${F}cover-thumb.webp`,
  credits: [{ role: "In collaboration with", name: "Jude Al-Safadi" }],
  // Shown as a one-off: the usual header strip, then the Behance layout as is,
  // piece by piece, no gaps.
  composition: [
    { src: `${F}opening.mp4`, poster: `${F}opening-poster.webp`, width: 1400, height: 590, alt: "Animation: red fabric flying against a teal sky" },
    { src: `${F}comp-01.webp`, width: 2400, height: 704, alt: "fluidity /fluːˈɪdɪti/ noun: the ability of a substance to flow easily." },
    { src: `${F}comp-02.webp`, width: 2400, height: 1010, alt: "“Be like water making its way through cracks. Do not be assertive, but adjust to the object, and you shall find a way around or through it. If nothing within you stays rigid, outward things will disclose themselves.” Beside it, a figure draped in white fabric." },
    { src: `${F}comp-03.webp`, width: 2400, height: 898, alt: "Beautiful. Raw. Real." },
    { src: `${F}comp-04.webp`, width: 2400, height: 876, alt: "“Empty your mind, be formless. Shapeless, like water. If you put water into a cup, it becomes the cup. You put water into a bottle and it becomes the bottle. You put it in a teapot, it becomes the teapot. Now, water can flow or it can crash. Be water, my friend.”" },
    { src: `${F}comp-05.webp`, width: 2400, height: 564, alt: "A figure draped in black satin" },
    { src: `${F}comp-06.webp`, width: 2400, height: 1231, alt: "A figure in black satin, and hands reaching from white fabric" },
    { src: `${F}comp-07.webp`, width: 2400, height: 369, alt: "The fluid" },
    [{ src: `${F}water.mp4`, poster: `${F}water-poster.webp`, width: 646, height: 646, alt: "Animation: hands reaching out from white fabric, alternating with a red “fluid” title card" },
     { src: `${F}comp-09.webp`, width: 1293, height: 1109, alt: "Dynamics. The art of existence with no distinctive form, in a fluid form, that keeps the object from yielding to exterior pressures, has the capacity to change perceptions. It's like what you put in a distinctive rigid form, usually abides to its shape, as if what you put in, is not the exact thing you get out before conforming to the pressures that constitute its shape, therefore its functionality, emotion and purpose. But when you put the object in an ever so fluid form, without exposing it to the pressure of change, it comes out in any form it desires." }],
    { src: `${F}comp-10.webp`, width: 2400, height: 435, alt: "It comes out exactly as it is. Beautiful. Raw. Real." },
    { src: `${F}comp-11.webp`, width: 2400, height: 1271, alt: "Three portraits: a figure draped in white, a hand reaching from white fabric, hands raised over a red-draped head" },
    { src: `${F}comp-12.webp`, width: 2400, height: 1268, alt: "Three portraits: a red-hooded figure, bare feet tangled in black fabric, a figure in black satin" },
    { src: `${F}comp-13.webp`, width: 2400, height: 943, alt: "A figure veiled in grey satin" },
    { src: `${F}comp-14.webp`, width: 2400, height: 799, alt: "“Beautiful. Raw. Real.” over the veiled figure" },
    { src: `${F}comp-15.webp`, width: 2400, height: 567, alt: "" },
    { src: `${F}comp-16.webp`, width: 2400, height: 419, alt: "" },
    [{ src: `${F}comp-17.webp`, width: 765, height: 1548, alt: "Beautiful. Raw. Real." },
     { src: `${F}dynamics.mp4`, poster: `${F}dynamics-poster.webp`, width: 952, height: 902, alt: "Animation: black satin billowing against a teal sky, two hands reaching up" }],
    { src: `${F}comp-19.webp`, width: 2400, height: 247, alt: "" },
    { src: `${F}comp-20.webp`, width: 2400, height: 1265, alt: "A pointed foot wrapped in black fabric, and folds of red fabric" },
    { src: `${F}comp-21.webp`, width: 2400, height: 1267, alt: "Hands against a red-draped face, and a hand holding white fabric" },
    { src: `${F}comp-22.webp`, width: 2400, height: 283, alt: "" },
    { src: `${F}comp-23.webp`, width: 2400, height: 1121, alt: "Rows of tilted photo prints of draped figures, hands and pomegranates" },
    { src: `${F}comp-24.webp`, width: 2400, height: 276, alt: "" },
    { src: `${F}comp-25.webp`, width: 2400, height: 2041, alt: "Poster: pomegranate for prosperity. A hand in a red sleeve holding an open pomegranate. Prosperity is from within." },
    { src: `${F}comp-26.webp`, width: 2400, height: 170, alt: "" },
    { src: `${F}comp-27.webp`, width: 2400, height: 907, alt: "Two posters: a pomegranate held upside down, and hands holding an open pomegranate" },
    { src: `${F}comp-28.webp`, width: 2400, height: 199, alt: "" },
    { src: `${F}comp-29.webp`, width: 2400, height: 370, alt: "fluidity is a personal project that presses the importance of being true to yourself and who you really are in a world full of continuous pressure to conform into everything you are not." },
    // Exhibition photos (sent directly, not on Behance).
    { src: `${F}exhibition-01.webp`, width: 2000, height: 1375, alt: "The exhibition: six framed Fluidity prints lit on a dark wall, a visitor blurred in motion, and a red string installation", spaced: true },
    [{ src: `${F}exhibition-02.webp`, width: 2000, height: 1333, alt: "A visitor holding the exhibition booklet, CORE @ The Corner, in front of the framed prints", spaced: true },
     { src: `${F}exhibition-03.webp`, width: 2000, height: 1333, alt: "The six framed Fluidity prints on the gallery wall, seen at an angle", spaced: true }],
  ],
};

// Office of Development Affairs — locked: content is encrypted in
// public/locked/development-affairs.json (plain source in the git-ignored
// private/development-affairs/, see scripts/lock.mjs).
const developmentAffairs: Project = {
  ...lockedProject(9, "Branding", "2023-2025"),
  slug: "development-affairs",
  title: "Office of Development Affairs",
  roles: ["Art Direction", "Graphic Design", "Training"],
};

// The Enzo Mari Chair — real cover (hero + hover) in
// assets/projects/enzo-mari-chair/.
const enzoMariChair: Project = {
  ...placeholderProject(10, "Product", "2023"),
  slug: "enzo-mari-chair",
  title: "The Enzo Mari Chair",
  roles: ["Industrial Design", "Furniture Design"],
  cover: "assets/projects/enzo-mari-chair/cover.webp",
  coverAlt: "Motion-blurred figure in a red top and mustard trousers sitting down on a light wooden Enzo Mari chair",
  hoverImage: "assets/projects/enzo-mari-chair/cover-thumb.webp",
};

export const projects: Project[] = [
  loccitane,
  enzoMariChair,
  lavinaTea,
  dxb,
  cityBriefings,
  tabliye,
  gitex,
  ajman,
  fluidity,
  developmentAffairs,
];

export function findProject(slug: string | null): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function projectUrl(project: Project): string {
  return `project.html?p=${encodeURIComponent(project.slug)}`;
}
