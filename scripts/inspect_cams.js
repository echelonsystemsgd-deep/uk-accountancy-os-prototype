const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');

const camPos = data.indexOf('$c={');
console.log('$c at:', camPos);
if (camPos !== -1) {
  console.log(data.slice(camPos, camPos + 1200));
}

const xcPos = data.indexOf('Xc={');
console.log('Xc at:', xcPos);
if (xcPos !== -1) {
  console.log(data.slice(xcPos, xcPos + 800));
}
