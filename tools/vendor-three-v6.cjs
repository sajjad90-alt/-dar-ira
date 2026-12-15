/* Run after npm install --no-save --package-lock=false three@0.180.0.
   Bundle runtime locally; the phone never needs a CDN. */
const fs=require('node:fs'),path=require('node:path');let dir=path.join(__dirname,'../node_modules/three/build'),out=path.join(__dirname,'../www/vendor');fs.mkdirSync(out,{recursive:true});for(let name of ['three.module.js','three.core.js'])fs.copyFileSync(path.join(dir,name),path.join(out,name));fs.copyFileSync(path.join(dir,'../LICENSE'),path.join(out,'THREE-LICENSE.txt'));console.log('Vendored Three.js locally');
