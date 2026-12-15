/* V8 renderer vendoring (MIT, Three.js r180). Run after: npm install --no-save three@0.180.0
   Copies the runtime + the few example modules used by facade-render-v8.mjs and rewrites the
   bare 'three' import to a relative path, so the phone needs no CDN and no import map. */
const fs=require('node:fs'),path=require('node:path');
const src=process.env.THREE_DIR||path.join(__dirname,'../node_modules/three'),out=path.join(__dirname,'../www/vendor');
fs.mkdirSync(out,{recursive:true});
for(const n of ['three.module.js','three.core.js'])fs.copyFileSync(path.join(src,'build',n),path.join(out,n));
fs.copyFileSync(path.join(src,'LICENSE'),path.join(out,'THREE-LICENSE.txt'));
const jsm=['postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/GTAOPass.js','postprocessing/OutputPass.js','postprocessing/Pass.js','postprocessing/ShaderPass.js','postprocessing/MaskPass.js','postprocessing/SMAAPass.js','shaders/CopyShader.js','shaders/GTAOShader.js','shaders/PoissonDenoiseShader.js','shaders/OutputShader.js','shaders/SMAAShader.js','math/SimplexNoise.js','environments/RoomEnvironment.js'];
for(const f of jsm){const to=path.join(out,'jsm',f);fs.mkdirSync(path.dirname(to),{recursive:true});let s=fs.readFileSync(path.join(src,'examples/jsm',f),'utf8');s=s.replace(/from\s+'three'/g,"from '../../three.module.js'");fs.writeFileSync(to,s);}
console.log('Vendored Three.js r180 + '+jsm.length+' example modules');
