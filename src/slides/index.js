// Slide modules in course order (design.md §4). Each exports `default` (an array of slide defs) and `shapes`
// (the fridge-world particle shapes from fridge.js). `node build.cjs --only a,b` rebuilds this list with just those modules.
// example.js is not imported: it stays as a reference for the component API.
import * as c00 from './c00.js';
import * as c01 from './c01.js';
import * as c02 from './c02.js';
import * as c03 from './c03.js';
import * as c04 from './c04.js';
import * as end from './appendix.js';

export const MODULES = [c00, c01, c02, c03, c04, end];
export default MODULES.flatMap((m) => m.default);
export const SHAPES = Object.assign({}, ...MODULES.map((m) => m.shapes || {}));
