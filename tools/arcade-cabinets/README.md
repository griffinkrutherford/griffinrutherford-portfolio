# Arcade cabinets

The machines on the homepage card are modelled by script and rendered with Blender 5.3. Nothing here is loaded by the page; it reads `images/arcade/`.

| File | What it does |
| --- | --- |
| `textures.cjs` | Draws the printed art (sides, marquees, decks) from the games' own pixels and skies, in a browser |
| `stills.cjs` | Takes a picture of each game playing itself, for a screen that is not running yet |
| `kit.py` | Shapes, materials, light, camera and the render loop, shared by all machines |
| `maze.py`, `kaleidovoid.py` | One machine each |
| `room.py` | The dark arcade behind them |
| `pack.py` | Cuts and compresses the renders and writes `cabinet.json` |

## Rendering

Serve the site, then, with `WORK` as a folder outside the repository:

```sh
SITE_URL=http://127.0.0.1:8000/ node tools/arcade-cabinets/textures.cjs $WORK/textures
SITE_URL=http://127.0.0.1:8000/ node tools/arcade-cabinets/stills.cjs $WORK
nice blender -b -P tools/arcade-cabinets/maze.py -- textures=$WORK/textures out=$WORK/maze blend=$WORK/maze.blend
python3 tools/arcade-cabinets/pack.py $WORK/maze images/arcade/maze $WORK/still-maze.png
nice blender -b -P tools/arcade-cabinets/room.py -- out=$WORK/room
cwebp -q 70 $WORK/room/room.png -o images/arcade/room.webp
```

`only=rest samples=24 pixels=800` gives a quick look, `only=-48` one angle, `grey=1` the bare shapes. Raise `VERSION` in `js/arcade-cabinets.js` after new pictures.

## Why it lines up

The camera stands to the right of the glass and above it, but looks straight at it and shifts its lens. At rest the glass is therefore an exact rectangle, and the game's canvas keeps whole pixels, while the side and the deck still show depth. For every other angle `kit.py` works out the four corners of the glass, and the page pins the canvas to them.

## A third game

1. Copy `maze.py`, change the shapes, keep the last line. `MIDDLE`, `WIDE` and `HIGH` describe the glass; 2 mm is one game pixel in both machines, so they look equally large.
2. Add its art to `textures.cjs`, render, and pack into `images/arcade/<game id>/`.
3. Add the entry to `GAMES` in `js/arcade.js` with `screen` (its picture in game pixels) and `biggest` (the largest size its demo can draw).
