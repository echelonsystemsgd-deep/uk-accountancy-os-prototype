const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
console.log(data.slice(570500, 571700));
