/* The page starts with Kaleidovoid. Tests written for the maze card run as a visitor who has chosen aMAZEment before:
   NODE_OPTIONS="--require ./tests/maze-first.cjs" node tests/homepage-game.browser.cjs */
const Module = require('module'), load = Module._load, done = new WeakSet();
Module._load = function (name, ...rest) {
    const made = load.call(this, name, ...rest);
    if (name !== 'playwright' || done.has(made.chromium)) return made;
    done.add(made.chromium);
    const launch = made.chromium.launch;
    made.chromium.launch = async function (...args) {
        const browser = await launch.apply(this, args), open = browser.newContext, page = browser.newPage;
        const chosen = () => { try { if (!localStorage.getItem('arcadeGame')) localStorage.setItem('arcadeGame', 'maze'); } catch (error) { /* storage is blocked */ } };
        browser.newContext = async function (...a) { const context = await open.apply(this, a); await context.addInitScript(chosen); return context; };
        browser.newPage = async function (...a) { const one = await page.apply(this, a); await one.addInitScript(chosen); return one; };
        return browser;
    };
    return made;
};
