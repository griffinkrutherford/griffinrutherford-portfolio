# The arcade's own letters

Three pixel faces, drawn for this site and for nothing else:

| Face | Game | Idea |
| --- | --- | --- |
| `facet.txt`, "Arcade Facet" | Kaleidovoid | Cut glass: round letters are cut like stones, bowls come to a point, bars float free of the stem; the A is the ship with its flame |
| `facet-text.txt`, "Arcade Facet Text" | Kaleidovoid's longer texts, notes, codes and small labels | Facet's quiet sister: closed strokes, open letters, natural widths; only a few points (A, 4, V, y) are cut |
| `signpost.txt`, "Arcade Signpost" | aMAZEment | Painted wood on a street corner: thick slabs above and below, thinner stems between them; the A is a gable with a lit window |

Every letter of Facet and Signpost is 8 x 8 dots, `#` for ink, and as wide and as high as the letters these replaced, so no screen moves. At 8, 16 or 24 device pixels a dot is a whole pixel; use no size in between.

Facet Text has ten rows, so that g, j, p, q and y can go below the line. A letter is as wide as its drawing and one column, never more than 8; figures are all equally wide. Signs it lacks come from Facet.

```sh
python3 tools/arcade-fonts/build.py         # needs fontTools and brotli
python3 tools/arcade-fonts/build.py check
node tests/arcade-fonts.test.cjs            # every character the games show is drawn, and none looks like another
```

This writes `fonts/arcade/` and `css/arcade-fonts.css`. The page loads only the style sheet, which has all three (3 KB each) inside it, so no letter appears in another font first. Raise its number in `index.html` after a change. The machines' labels are lettered by `tools/arcade-cabinets/textures.cjs`.

The page picks the face with `--pixel-font` (headings, buttons, scores) and `--body-font` (everything longer or smaller) in `css/pacman.css` and `css/arcade.css`. The drawn menus use `ArcadeMenu.FACES`; a text with `mixed` or `body` is set in the game's small letters. Keep a score or a code in one of the two.
