const fs = require('fs');
const data = fs.readFileSync('cerbo_world.js', 'utf8');
const regex = /void\s+main\s*\(\s*\)/g;
let m;
const positions = [];
while ((m = regex.exec(data)) !== null) {
  positions.push(m.index);
}
console.log('Found void main() occurrences:', positions.length);
positions.forEach((pos, i) => {
  const start = Math.max(0, pos - 150);
  const end = Math.min(data.length, pos + 300);
  console.log('=== Shader ' + i + ' at ' + pos + ' ===');
  console.log(data.slice(start, end));
});
