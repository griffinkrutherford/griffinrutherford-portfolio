# The arcade's own letters

Two pixel faces, drawn for this site and for nothing else:

| Face | Game | Idea |
| --- | --- | --- |
| `facet.txt`, "Arcade Facet" | Kaleidovoid | Cut glass: round letters are cut like stones, bowls come to a point, bars float free of the stem; the A is the ship with its flame |
| `signpost.txt`, "Arcade Signpost" | aMAZEment | Painted wood on a street corner: thick slabs above and below, thinner stems between them; the A is a gable with a lit window |

Every letter is 8 x 8 dots, `#` for ink, and as wide and as high as the letters these replaced, so no screen moves. At 8, 16 or 24 device pixels a dot is a whole pixel; use no size in between.

```sh
python3 tools/arcade-fonts/build.py         # needs fontTools and brotli
python3 tools/arcade-fonts/build.py check
node tests/arcade-fonts.test.cjs            # every character the games show is drawn, and none looks like another
```

This writes `fonts/arcade/` and `css/arcade-fonts.css`. The page loads only the style sheet, which has both fonts (3 KB each) inside it, so no letter appears in another font first. Raise its number in `index.html` after a change. The machines' labels are lettered by `tools/arcade-cabinets/textures.cjs`.

The page picks the face with `--pixel-font` (`css/pacman.css`, `css/arcade.css`), the drawn menus with `ArcadeMenu.FACES`.
