// Revisa que el JavaScript del juego no tenga errores de sintaxis.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (!scripts.length) throw new Error('No se encontró el script del juego');
scripts.forEach((code, i) => new vm.Script(code, { filename: `index.html#script${i}` }));
new vm.Script(fs.readFileSync(path.join(__dirname, '..', 'client', 'net.js'), 'utf8'), { filename: 'net.js' });
console.log(`OK: ${scripts.length} scripts del juego y net.js sin errores de sintaxis`);
