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

`only=0 samples=24 pixels=800` gives a quick look, `only=play` the close view, `grey=1` the bare shapes. Raise `VERSION` in `js/arcade-cabinets.js` after new pictures.

`textures.cjs` draws the maze's machine from `js/maze-cast.js` and `js/maze-street.js`; set `MAZE_ART` to their folder when they are not in `js/`.

## How the pictures become a machine

`kit.py` takes 24 pictures around the machine, each with its distances, and a light net of the shape. `pack.py` turns them into:

| File | Fetched | What it is |
| --- | --- | --- |
| `rest.avif`, `still.webp`, `cabinet.json` | near the card | the machine facing the visitor, its screen before the game runs, and all measurements |
| `turn-NN.avif`, `machine.bin`, `part-*.avif` | after that, while the card is in view | the views around it, its shape, and the stick, buttons and lamp in their other positions |
| `play.avif`, `play-*.avif` | when somebody plays in the cabinet | the same machine from close by |

At rest the camera looks straight at the glass and shifts its lens, so the glass is an exact rectangle and the game's own canvas lies behind it on whole pixels. While it turns, `js/arcade-machine.js` draws the shape and colors every point from the two nearest pictures, with the game as a texture on the glass.

## A third game

1. Copy `maze.py`, change the shapes, keep the last line. `MIDDLE`, `WIDE` and `HIGH` describe the glass; 2 mm is one game pixel in both machines, so they look equally large.
2. Add its art to `textures.cjs`, render, and pack into `images/arcade/<game id>/`.
3. Add the entry to `GAMES` in `js/arcade.js` with `screen` (its picture in game pixels) and `biggest` (the largest size its demo can draw).
