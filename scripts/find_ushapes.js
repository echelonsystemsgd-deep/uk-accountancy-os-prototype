const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');

let p = 0;
while ((p = data.indexOf('uShapes', p)) !== -1) {
  console.log('uShapes at:', p);
  console.log(data.slice(Math.max(0, p - 200), p + 300));
  console.log('-----------------------------------');
  p += 7;
}
