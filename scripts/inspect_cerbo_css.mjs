import https from 'https';

https.get('https://cerbosolutions.com', (res) => {
  let html = '';
  res.on('data', c => html += c);
  res.on('end', () => {
    const matches = [...html.matchAll(/href="([^"]+\.css)"/g)].map(m => m[1]);
    console.log('CSS files:', matches);
    if (matches.length > 0) {
      const cssUrl = matches[0].startsWith('http') ? matches[0] : 'https://cerbosolutions.com' + matches[0];
      https.get(cssUrl, (res2) => {
        let css = '';
        res2.on('data', c => css += c);
        res2.on('end', () => {
          console.log('CSS length:', css.length);
          console.log('CSS sample:\n', css.substring(0, 3000));
        });
      });
    }
  });
});
