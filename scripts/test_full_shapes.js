const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');

// Find Fs start to Ec end
const start = data.indexOf('Fs=[');
const end = data.indexOf('var Dc=`', start);
console.log('Extracting from', start, 'to', end, 'bytes:', end - start);
const code = data.slice(start, end);

// Let's create a clean test script
const testScript = `
const Math = global.Math;
${code}

console.log('Testing shape generation...');
const seedRnd = Ls(20261108);
const knightPts = Js(1000, seedRnd);
console.log('Knight points generated:', knightPts.length, knightPts[0]);

const atlas = Ec(2048);
console.log('Atlas created successfully: W=', atlas.W, 'H=', atlas.H, 'count=', atlas.count, 'data length=', atlas.data.length);
`;

fs.writeFileSync('scripts/run_atlas_test.js', testScript);
console.log('Wrote scripts/run_atlas_test.js');
