const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const ocPos = data.indexOf('Oc=`');
console.log('Oc at:', ocPos);
console.log(data.slice(ocPos, ocPos + 800));
