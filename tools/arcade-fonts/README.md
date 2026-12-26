# The arcade's own letters

Two pixel faces, drawn for this site and for nothing else:

| Face | Game | Idea |
| --- | --- | --- |
| `facet.txt`, "Arcade Facet" | Kaleidovoid | Cut glass: light from the left, so left edges are two dots thick and right edges one; round letters are cut like stones; cross bars float free of the stem |
| `signpost.txt`, "Arcade Signpost" | aMAZEment | A street sign cut by hand: heavy feet, slabs, the A a gable and the M two gate posts, as in the game's name |

Every letter is 8 x 8 dots, `#` for ink, and as wide and as high as the letters these replaced, so no screen moves. At 8, 16 or 24 device pixels a dot is a whole pixel; use no size in between.

```sh
python3 tools/arcade-fonts/build.py         # needs fontTools and brotli
python3 tools/arcade-fonts/build.py check
node tests/arcade-fonts.test.cjs            # every character the games show is drawn, and none looks like another
```

This writes `fonts/arcade/` and `css/arcade-fonts.css`. The page loads only the style sheet, which has both fonts (3 KB each) inside it, so no letter appears in another font first. Raise its number in `index.html` after a change. The machines' labels are lettered by `tools/arcade-cabinets/textures.cjs`.

The page picks the face with `--pixel-font` (`css/pacman.css`, `css/arcade.css`), the drawn menus with `ArcadeMenu.FACES`.
