const fs = require('fs');
const code = fs.readFileSync('shapes_extracted.js', 'utf8');
const vm = require('vm');
const ctx = { Math, console, Float32Array };
vm.createContext(ctx);
vm.runInContext(code + '\nconst pts = Js(2000, Ls(42)); console.log("Generated knight points:", pts.length, "Sample point:", pts[0]);', ctx);
