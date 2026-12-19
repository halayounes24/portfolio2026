# portfolio2026
My portfolio will be so cool.

One-page static site: HTML + CSS + TypeScript (compiled with `tsc`, no bundler).

## Structure
- `public/` — static files copied as-is into `dist/`
  - `index.html` — landing page / Projects tab: intro + list of projects
  - `info.html` — Info tab: a large photo + 3 x 3 photo grid (left) and your story (right)
  - `contact.html` — Contact tab: email and links
  - `project.html` — project page template (`project.html?p=<slug>`)
  - The site header (name + tabs) is plain HTML repeated in each page; mark the
    active tab with `aria-current="page"`.
  - `styles.css` — all styles; tokens (colours, spacing, type) live at the top
  - `assets/` — images and other media; see `public/assets/README.md` for the folder layout and upload guide
- `src/` — TypeScript, compiled to `dist/`
  - `projects.ts` — **all project content** (title, type, year, roles, one-liner, description, hero, gallery, credits; or a one-off `composition` of pieces stacked edge to edge, as Fluidity uses)
  - `project-list.ts` — renders the landing-page project list
  - `project-page.ts` — renders a project page from the `?p=` slug
  - `about.ts` — the Info page photo grid (add your photos here)
  - `about-page.ts` — renders that grid
  - `theme.ts` — colour themes and the header switcher (circles)
  - `hover-preview.ts` — the small photo (a copy of the cover) that glides after the cursor over a project row (set `hoverImage` in `projects.ts`)
  - `lock.ts` — decrypts locked projects with the visitor's passkey
  - `cursor.ts` — the green-yellow circle that follows the mouse (colour per theme: `--cursor` in `styles.css`)
  - `main.ts` — landing page entry point
  - `dom.ts` — small DOM helpers

## Build
`npm run build` compiles TypeScript, copies `public/` into `dist/`, then runs
`scripts/stamp.mjs`, which adds `?v=<hash>` to every CSS/JS reference so
visitors always get the latest files after a deploy (no stale cached styles).

## Locked projects
Some projects (City Briefings, GITEX, Office of Development Affairs) are private.
They're listed on the landing page, but their pages ask for a passkey.

- Their content (description, images, credits) is **encrypted** with the passkey
  and published only as `public/locked/<slug>.json`. Without the passkey it can't
  be read, even though the repository and site are public.
- The plain content lives in `private/<slug>/content.json` plus its images. That
  folder is git-ignored and never committed. **Don't upload locked projects'
  images to `public/assets/`**: they'd be public.
- To update or re-encrypt: `PASSKEY='…' node scripts/lock.mjs`, then commit
  `public/locked/`. Changing the passkey = re-running this with a new one (everyone
  then needs the new passkey).
- The passkey itself is never stored in the repository.

## Colour themes
Visitors pick a theme with the circles in the header; the choice is remembered.
With no choice saved, the site opens in dark.
To add a theme:
1. add a `[data-theme="<id>"] { … }` block of colours in `public/styles.css`
2. add `{ id, label, swatch }` to the list in `src/theme.ts`

## Develop
```bash
npm install
npm run build
npm run serve
```

## Deploy
- **GitHub Pages:** `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
  In repo Settings → Pages, set **Source** to **GitHub Actions**.
- **Cloudflare Pages (later):** build command `npm run build`, output directory `dist`.
