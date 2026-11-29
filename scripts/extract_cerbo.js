const https = require('https');
const fs = require('fs');

https.get('https://cerbosolutions.com/assets/world-BiFtIeFF.js', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    fs.writeFileSync('cerbo_world.js', data);
    console.log('Saved cerbo_world.js, length:', data.length);
    const knightPos = data.indexOf('knight');
    console.log('knight at:', knightPos);
    console.log('Context:\n', data.substring(knightPos - 2000, knightPos + 3000));
  });
});
