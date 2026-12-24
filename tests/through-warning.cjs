/*
 * One step more for the browser tests of the games: whenever the seizure warning opens, its Continue is pressed, as a player would.
 * The warning itself is tested in arcade-warning.browser.cjs. Use: await throughWarning(page) before page.goto.
 */
module.exports=page=>page.addInitScript(()=>new MutationObserver(()=>document.querySelector('.arcade-warning[open] [data-warning="go"]')?.click()).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['open']}));
