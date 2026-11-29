const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const ecPos = data.indexOf('function Ec(');
console.log('function Ec at:', ecPos);
console.log(data.slice(ecPos, ecPos + 1800));
