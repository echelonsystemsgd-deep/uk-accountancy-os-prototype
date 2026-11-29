const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const tcPos = data.indexOf('function Tc(');
console.log('function Tc at:', tcPos);
console.log(data.slice(tcPos, tcPos + 500));
