# DXB opening layers

Used by `src/dxb-opening.ts` (the animated opening of the DXB project page).
All positions are in the photo's pixel grid (2000 x 1392).

- `photo.webp`: the camera original (4032 x 3024, resized to 4000 wide), colour-matched to the composite, then graded (contrast, vibrance, warm highlights / cool shadows, deeper sky, soft vignette). The real banner's DXB logo under the window is removed so parallax never reveals it. No EXIF/GPS.
- `window.webp`: the Illustrator window on its own; it floats over the photo with a shadow and parallax
- `canvas.webp`: the document canvas (what zooms), without the floating panels
- `gradient.webp`, `tiles.webp`, `fragment.png`: the visible part of the Metro Bridge artboard at full resolution, as separate layers so they can be switched off and on
  (gradient background, photo tiles, a sliver of another tagline)
- `logo.png`: the DXB logo (white, transparent)
- `panel.png`, `bar.png`: the Layers panel and the floating toolbar, with shadows
- `tool-select-off.png`, `tool-type-on.png`: toolbar states for the Type tool step

The tagline is live text in DIN Pro Light / Bold, subset to its own letters
(`assets/fonts/dinpro/`).
