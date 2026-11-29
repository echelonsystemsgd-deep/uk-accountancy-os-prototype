const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');

// Find all function definitions between Fs and the end of the shapes section
const startPos = data.indexOf('Fs=[');
const endPos = data.indexOf('function sc(', startPos); // let's check what comes after shapes
console.log('startPos:', startPos, 'endPos:', endPos);

// Let's search where `Is` is referenced: `Is=[`
const isPos = data.indexOf('Is=[`knight`');
console.log('isPos:', isPos);

// After Is, there are shapes. Let's find where the shape atlas is constructed!
const atlasPos = data.indexOf('uShapes', isPos);
console.log('atlasPos:', atlasPos);
console.log('Snippet around atlasPos:\n', data.slice(atlasPos - 500, atlasPos + 500));
