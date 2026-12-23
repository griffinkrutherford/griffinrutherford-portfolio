# griffinrutherford-portfolio

# Griffin Rutherford - Personal Portfolio

Welcome to my personal portfolio website! This site serves as a digital hub for what I'm building — Coherascent Labs, Lune Synth, and Breakwater Operations — along with my technical background and passions. Built with modern web technologies, it reflects my technical skills and love for clean, interactive design. The original resume-style site lives on at [`/legacy`](legacy/index.html).

## Update Log

- 2026-12-22: The game card is now a small arcade: arrows, swipes, and arrow keys switch between the maze and Kaleidovoid, an original space shooter with seven worlds, 30 stages, eight bosses, four difficulties, a practice map, and a top ten kept in the browser. Its files load only when it is picked, and each world lends the page its colors until the game closes.
- 2026-12-22: The homepage glass now comes from the Liquid Glass library (MIT, vendored in `vendor/liquid-glass`), the same one as on the Coherascent Labs site. Its WebGL shader refracts in Chrome, Safari, Firefox, and on phones. The maze game is redrawn as pixel art with hand-made sprites, a pixel font, flying pixels, and faint scanlines.
- 2026-12-22: Rebuilt the homepage glass (edge refraction in Chromium, a painted fallback elsewhere, pointer highlights, a slow contour-line backdrop, and theme colors that stay readable). The maze is now a playable game with its own Play game button, four distinct ghosts, and a self-playing demo that plans ahead. Retro Mode has its own button beside it.

- 2026-12-17 — Updated the Lune Synth codebase figure to 2.3+ million lines on the main and legacy portfolio pages.

- 2026-11-11: Removed public Lune Synth line counts and the code breakdown. Updated leadership titles to Founder & CEO of Lune Synth and Coherascent Labs across portfolio pages, retro themes, and business cards, including the downloadable contact card.

## Table of Contents
- [About Me](#about-me)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Setup and Installation](#setup-and-installation)
- [Usage](#usage)
- [Projects Highlight](#projects-highlight)
- [Contact](#contact)

## About Me
I'm Griffin Rutherford, Founder & CEO of Lune Synth and Coherascent Labs, where I've architected Lune Synth, an edtech app built to give people honest, useful feedback instead of empty praise. What drives me is connecting people to technology rigorous enough to actually trust, rather than chasing flashy demos. I also co-founded Breakwater Operations, an AI strategy advisory practice. B.S./M.S. in Computer Science from Colorado School of Mines. Beyond tech, I'm an athlete, adventurer, and community builder.

## Features
- **Retro Themes**: **Retro Mode** (`90s.html`) opens in Windows Vista / Frutiger Aero. An icon dropdown selects Vista, Windows XP, Windows 98, Kirby, Matrix, Hypercube, Windows 2100, macOS Modern, or Mac OS X · 2010 directly. XP includes the Bliss wallpaper, original Windows flag, nine original shell icons, XP cursors, and extracted Luna taskbar/tray/Start-button sprites with hover and pressed states. Desktop shortcuts, window controls, and project search remain functional. Matrix uses translucent panels and a digital-rain icon; the selected theme also supplies the browser favicon. Vista is the default; an explicit `?theme=hypercube` (or another valid theme name) opens that theme directly. Asset sources are documented in `images/vista/README.md` and `images/xp/README.md`.
- **Responsive Design**: Optimized for desktop and mobile viewing.
- **Interactive Elements**: Collapsible sections for Experience, Labs, and more.
- **Video Header**: A dynamic intro video with my name overlay.
- **Social Integration**: Links to LinkedIn and Instagram for professional and personal insights.
- **Quick Links Menu**: Easy navigation to key sections like About, Ventures, and Experience.

## Technologies Used
- **HTML5**: Structure and content.
- **CSS3**: Styling, with custom styles in `css/styles.css`.
- **JavaScript**: Interactivity, managed via `js/script.js`.
- **Google Fonts**: Russo One font for a bold, modern look.
- **Media**: Video (`videos/hook-video-720.mp4`) and images for visual storytelling.

## Setup and Installation
To run this portfolio locally:
1. **Clone the Repository**:
   ```bash
   git clone https://github.com/griffinkrutherford/griffinrutherford-portfolio.git
   ```

The game selector is `js/arcade.js` (its header explains how to add a third game). The shooter's rules (`js/shooter-core.js`), journey (`js/shooter-stages.js`), and pilot (`js/shooter-pilot.js`) run without a page: `node --test tests/shooter-core.test.cjs tests/shooter-content.test.cjs` checks them and proves every stage can be beaten, and `node tests/shooter-sim.cjs 3 drift` prints what each stage costs the pilot. `node tests/shooter.browser.cjs` checks the page and how well bullets and enemies stand out from each sky (`PART=eyes` for that alone). `tests/shooter-gallery.html` shows all the art.

The homepage maze lives in `js/pacman-core.js` (mazes, rules, ghosts, and the self-playing pilot, without any DOM), `js/pacman-art.js` (hand-drawn sprites, one character per pixel), and `js/pacman.js` (drawing, sound, and controls). Run `node --test tests/pacman-core.test.cjs tests/pacman-art.test.cjs` for the rules and sprites, `node tests/pacman-sim.cjs 200` to compare the old and new self-playing AI on the same seeds, and `node tests/homepage-game.browser.cjs` with Playwright (`SITE_URL` set to the served folder, `BROWSER=webkit` for Safari's engine) for the page itself. Homepage glass is in `css/home-glass.css` and `js/home-glass.js`.

To check the retro theme picker and Vista interactions, serve the site locally and run `node tests/vista-aero.browser.cjs` with Playwright installed. Set `PAGE_URL` to the served `90s.html` route and `CHROME_PATH` to an installed Chrome executable if needed. The check exercises keyboard navigation, real Start-menu shortcuts, window minimize/restore/expand, project search and empty results, theme cleanup, reduced motion, and 320/390/768-pixel layouts, and saves screenshots to `/tmp/vista-aero-review` (or `SCREENSHOT_DIR`).

Run `node tests/retro-themes.browser.cjs` with the same browser environment to check icon dropdown keyboard navigation, all nine themes, XP desktop controls/search/Start shortcuts, cleanup between themes, mobile layouts, and reduced motion. Screenshots are saved to `/tmp/retro-themes-review` (or `SCREENSHOT_DIR`).

Two Mac desktops are available in the same picker: [macOS Modern](https://griffinrutherford.com/90s.html?theme=macos) and [Mac OS X · 2010](https://griffinrutherford.com/90s.html?theme=mac2010). Modern uses a colorful glass-ribbon wallpaper, translucent menu bar, rounded windows, and a floating Dock. The early-2010s version uses a galaxy wallpaper, silver Aqua chrome, glossy traffic lights, and a reflective perspective Dock. Both have working menu shortcuts, project search, reversible window closing, a Show All Windows action, and Dock magnification that respects reduced motion. They use the current September headshot and the shared semantic experience records.

Both Mac themes use authentic Apple artwork. Modern uses the real Finder icon exported from Apple's installed Finder app and the macOS Tahoe light wallpaper extracted by Stephen Hackett; the classic theme uses the original Finder face and Lion's Andromeda wallpaper. Wallpapers come from the [512 Pixels archive](https://512pixels.net/projects/default-mac-wallpapers-in-5k/), with resizing and WebP compression for local delivery. The classic Mail stamp, Terminal, folders, and other icons come from [B00merang's Lion-era collection](https://github.com/B00merang-Artwork/Mac-OS-X-Lion); the modern folder comes from [folderify](https://github.com/lgarron/folderify), alongside PNG exports of Apple's installed system/application resources. [`images/macos/sources.json`](images/macos/sources.json) records each source and rights note. The generated Mac wallpapers, Finder illustrations, and generation manifest have been removed. Design references include Apple's [modern desktop design](https://www.apple.com/newsroom/2020/06/apple-introduces-macos-big-sur-with-a-beautiful-new-design/) and [Lion introduction](https://www.apple.com/newsroom/2010/10/20Apple-Gives-Sneak-Peek-of-Mac-OS-X-Lion/).

Run `node tests/macos.browser.cjs` with the same browser environment to check both themes' local asset delivery, menu keyboard/focus/Escape behavior, headshot, Dock shortcuts, close/reopen/minimize/expand, Show All Windows, search, nine-theme cleanup, reduced motion, and 320–1440px/landscape layouts. Screenshots go to `/tmp/macos-review` or `SCREENSHOT_DIR`. The checked [visual gallery](images/macos-review/gallery.html) and [`tests/macos-review.json`](tests/macos-review.json) contain desktop, phone, menu, Finder, experience, skills, Dock-hover, and landscape evidence; scores are subjective design assessments.

Hypercube opens directly at [`90s.html?theme=hypercube`](https://griffinrutherford.com/90s.html?theme=hypercube). It pairs translucent dark panels, nine bespoke generated art assets, a floating neon cube constellation, and an interactive 3D–6D coordinate observatory. A matched Prism/Void wallpaper pair, nested-cube emblem, and six optical-glass icons create a shared cyan/violet visual identity. Personalization previews both wallpapers, remembers the selection on this device, and supports keyboard focus, Escape, and compact landscape layouts. Generated artwork appears in workspace shortcuts, section headings, and the experience timeline; the [generation manifest](images/hypercube/art/generation-manifest.json) records prompts and local delivery paths. The tesseract uses the same coordinate geometry as the [Beyond 3D lecture](gradient-descent-worksheet/?version=dimensions). Cyan marks XYZ edges; pink, gold, and lime mark additional directions. One XYZ cube is highlighted, and nearby text explains that these are projections, including their overlapping vertices. Orbit with a pointer or the arrow keys, choose Front/Reverse/Overhead, turn the extra planes, or pause all theme motion. Reduced motion starts with a still scene; switching themes or hiding the tab stops its animation work. The coordinate observatory is calculated canvas geometry. The wallpaper and app icons are decorative original raster art generated with the built-in imagegen tool; the original SVG icon remains in the repository.

Run `node --test tests/hypercube-core.test.cjs` to verify topology, rotation invariants, finite projections, agreement with the lecture’s perspective equation, and continuity across full turns. Run `node tests/hypercube.browser.cjs` with the browser environment above to verify controls, keyboard/pointer orbit, pause and reduced motion, theme links, cleanup, and 320–1440px/landscape layouts. It saves 38 screenshots and a local review gallery to `/tmp/hypercube-review` (or `SCREENSHOT_DIR`), including 3D–6D from three viewpoints on phone and desktop, plus three extra-direction turns. The recorded visual review is in [`tests/hypercube-review.json`](tests/hypercube-review.json), with screenshot sheets under `images/hypercube-review/`. Scores are subjective design assessments, separate from automated test results.

Experience and education now share one semantic set of eight records. Vista uses Aero cards, XP and 98 use Explorer-style rows with their original shell icons, Windows 2100 uses pearl-glass cards and generated icons, Hypercube uses a neon timeline, and Kirby uses pixel dialogue cards and ability sprites. Only Matrix displays ASCII box art, generated from those same records. The dates and concise descriptions follow the main portfolio.

Run `node tests/hypercube-art.browser.cjs` with the browser environment above to check all nine generated assets, Prism/Void persistence, dialog focus and closing, real shortcuts, six native resume styles, Matrix-only ASCII, matching icons, minimize/restore, theme switching, card clipping, and 320–1440px layouts. It saves evidence to `/tmp/hypercube-art-review` (or `SCREENSHOT_DIR`). The updated visual review covers 67 representative views. A [full-resolution gallery](images/hypercube-art-review/gallery.html) links each screenshot; subjective scores are in [`tests/hypercube-art-review.json`](tests/hypercube-art-review.json), with screenshots in `images/hypercube-art-review/`.

The Windows 98 theme opens at [`90s.html?theme=win98`](https://griffinrutherford.com/90s.html?theme=win98). It uses a teal desktop, original shell icons, square beveled controls, blue title bars, a gray taskbar, and a Start menu with the classic vertical wordmark. The locally served PNGs and their sources are listed in [`images/win98/sources.json`](images/win98/sources.json); the original graphics belong to Microsoft. The collection comes from [Alex Meub’s Windows 98 Icon Viewer](https://win98icons.alexmeub.com/).

Windows 2100 is an original, imagined future desktop, available at [`90s.html?theme=win2100`](https://griffinrutherford.com/90s.html?theme=win2100). Pearl glass panels, twelve bespoke generated art assets, and four floating 3D panes distinguish it from the historical themes. Original Dawn and Dusk wallpapers share a crystal-and-titanium sculpture, while a coordinated translucent emblem and nine app icons appear in desktop shortcuts, the Start menu, folders, and window title bars. Personalization opens a native, keyboard-accessible dialog; wallpaper choice is saved on this device. The [generation manifest](images/win2100/art/generation-manifest.json) records the built-in imagegen prompts and delivery files. The previous SVG assets remain available in the repository. Drag or use the arrow keys to orbit; Front, Reverse, and Overhead choose camera views, and Home restores the front view. Pause stops both canvas scenes, reduced motion starts still, and inactive themes and hidden tabs stop animation. The Start menu, project search, and window minimize/expand controls work in both new desktop themes.

Run `node tests/windows-eras.browser.cjs` using the browser environment above to verify both desktop themes, local icons/favicons, Start shortcuts, window controls, project search, 320–1440px layouts, the 3D scene’s pointer/keyboard orbit and motion controls, direct theme links, and the code count on all three pages. It also checks the main and legacy mobile navigation, generated artwork delivery, wallpaper selection and persistence, invalid stored selections, dialog keyboard focus and close controls, and compact landscape layouts. Screenshots are saved to `/tmp/windows-eras-review` (or `SCREENSHOT_DIR`). The original theme review remains in `images/windows-eras-review/` and `tests/windows-eras-review.json`. The bespoke-art update has twenty representative screenshots and subjective scores in [`tests/windows2100-art-review.json`](tests/windows2100-art-review.json), with images under `images/windows2100-art-review/`.
