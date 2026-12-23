# Liquid Glass

[Liquid Glass by Archis Vaze](https://github.com/archisvaze/liquid-glass), MIT license (see `LICENSE`), pinned at commit `dd9e4acdbd614fa4335e51da0540f3b5e5811296` (2026-11-10).
This is the library behind the glass cards on the Coherascent Labs site, in the adapted form used there (`liquid-glass-cards.js`).

| File | From | Works in |
| --- | --- | --- |
| `liquid-glass.js` | The SVG engine in `index.html`: refraction profile, displacement map, specular map and filter chain | Chrome, Edge and other Chromium browsers |
| `liquid-glass-webgl.js` | The shader in `webgl.html` | Every browser with WebGL, including Safari and Firefox |

Changes made here:

- Only the engines are included, without the demo pages, controls, photos and analytics.
- SVG maps are computed for the corners and stretched along the edges, so a large card takes about as long as a small one, and encoded off the main thread.
- The shader runs on plain WebGL instead of three.js and draws only the glass edge (the middle does not bend light). One context draws every pane on the screen in one pass; in Safari and Firefox, where copying from it is slow, each pane has its own.
- What lies behind the glass can be a picture or shader code (`scene`), so a moving backdrop needs no copying. The homepage uses the code in `js/home-flow.js`.
- Which surfaces get glass, which engine draws it, and how many at once, is decided in `js/home-glass.js`: the shader bends the light in everything that lies on the page, and the SVG engine serves the few controls and panels that float over it.
