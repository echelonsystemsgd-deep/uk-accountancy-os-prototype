const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const acPos = data.indexOf('Ac=`');
console.log('Ac at:', acPos);
console.log(data.slice(acPos - 1200, acPos + 2500));
