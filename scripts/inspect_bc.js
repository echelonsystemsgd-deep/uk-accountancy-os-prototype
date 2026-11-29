const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const bcPos = data.indexOf('function Bc(');
console.log('function Bc at:', bcPos);
console.log(data.slice(bcPos, bcPos + 1800));
