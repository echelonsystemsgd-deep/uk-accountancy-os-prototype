const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');

const mcPos = data.indexOf('Mc=`');
console.log('Mc at:', mcPos);
if (mcPos !== -1) {
  console.log('Mc:\n', data.slice(mcPos, mcPos + 1800));
}

const jcPos = data.indexOf('jc=`');
console.log('jc at:', jcPos);
if (jcPos !== -1) {
  console.log('jc:\n', data.slice(jcPos, jcPos + 800));
}
