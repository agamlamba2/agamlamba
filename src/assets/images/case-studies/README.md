# Case study images

One folder per case study, named after its `slug` in `src/data/projects.js`
(the same slug as its URL, e.g. `/taste` → `case-studies/taste/`).

Drop that case study's images in its folder (webp preferred). Once they are
in, they get imported in `src/data/projects.js` and placed in the case
study's `sections`.

Each folder holds an empty `.gitkeep` only so Git keeps the folder; it can be
deleted once real images are added.
