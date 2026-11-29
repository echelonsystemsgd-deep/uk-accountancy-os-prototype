const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const zcPos = data.indexOf('function zc(');
console.log('function zc at:', zcPos);
console.log(data.slice(zcPos, zcPos + 500));
