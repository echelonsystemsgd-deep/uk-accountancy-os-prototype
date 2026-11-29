const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
console.log(data.slice(571700, 574500));
