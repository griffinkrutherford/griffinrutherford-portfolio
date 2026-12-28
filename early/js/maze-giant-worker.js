/* Paints the giants of js/maze-giant-art.js away from the page. */
importScripts(...['boss-clay', 'giant-art', 'giant-house'].map(name => `maze-${name}.js${location.search}`)); // the same version as itself
onmessage = ({data: {id, name, moment, worn, torn}}) => { const board = MazeGiantArt.render(name, moment, {worn, torn}); postMessage({id, board}, [board.data.buffer]); };
