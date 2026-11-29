const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const kcPos = data.indexOf('function Kc(');
console.log('function Kc at:', kcPos);
console.log(data.slice(kcPos, kcPos + 1800));
