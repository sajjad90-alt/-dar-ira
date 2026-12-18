/* Dar Iraq V8 — architectural WebGL preview (Three.js r180, MIT, vendored locally; no CDN, no AI).
   Renders the SAME triangles that HouseFacadeStudio.scene(plan,g) produces for drawings, packets and GLB.
   Nothing here changes geometry: it only assigns materials, light, shadows and a camera.
   Presentation-only additions (clearly not building geometry): street/sidewalk/road surface, sky,
   optional neutral neighbour masses (context:false disables them), foliage drawn inside the planter/plant
   boxes that the facade engine placed. */
import * as THREE from './vendor/three.module.js';
import {EffectComposer} from './vendor/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from './vendor/jsm/postprocessing/GTAOPass.js';
import {OutputPass} from './vendor/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from './vendor/jsm/environments/RoomEnvironment.js';

const M = 0.01; // cm -> m
const rnd = seed => { let s = Math.abs(Math.floor(seed * 9301 + 49297)) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const hex = c => '#' + c.toString(16).padStart(6, '0');

/* ---------- procedural textures, world-scaled (1 UV unit = 1 m) ---------- */
function canvasTex(size, draw, repeatM, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / repeatM[0], 1 / repeatM[1]); t.anisotropy = 8; return t;
}
function noise(x, s, n, a, seed = 1) { const r = rnd(seed); for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * a})`; x.fillRect(r() * s, r() * s, 1 + r() * 3, 1 + r() * 3); } }
const TEX = {
  plaster: (base) => canvasTex(512, (x, s) => { x.fillStyle = base; x.fillRect(0, 0, s, s); noise(x, s, 9000, .05, 3); }, [2, 2]),
  travertine: () => canvasTex(1024, (x, s) => { // 2.4 m x 1.2 m tile: 3 rows of 40 cm, slabs 60-120 cm, running bond, veins
    const r = rnd(7), rows = 3, rh = s / rows; x.fillStyle = '#d6c4a6'; x.fillRect(0, 0, s, s);
    for (let j = 0; j < rows; j++) { let px = -(j % 2) * s / 4; while (px < s) { const w = s / 4 * (r() < .5 ? 1 : 2); const t = 200 + r() * 30 | 0; x.fillStyle = `rgb(${t},${t - 18 - r() * 8 | 0},${t - 50 - r() * 12 | 0})`; x.fillRect(px, j * rh, w, rh);
      for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(${r() < .6 ? '120,95,60' : '255,250,235'},${.06 + r() * .12})`; const yy = j * rh + r() * rh; x.fillRect(px + r() * w * .3, yy, w * (.3 + r() * .7), 1 + r() * 2.5); }
      x.fillStyle = 'rgba(95,78,55,.55)'; x.fillRect(px, j * rh, 2, rh); px += w; }
      x.fillStyle = 'rgba(95,78,55,.6)'; x.fillRect(0, j * rh, s, 2); }
    noise(x, s, 16000, .05, 11);
  }, [2.4, 1.2]),
  brick: () => canvasTex(512, (x, s) => { // 1.0 x 0.5 m: 4 bricks of 25 cm per row, 7 rows of ~7 cm
    const r = rnd(5), rows = 7, rh = s / rows, bw = s / 4; x.fillStyle = '#e8dcc4'; x.fillRect(0, 0, s, s);
    for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) { const t = 205 + r() * 25 | 0; x.fillStyle = `rgb(${t},${t - 26 | 0},${t - 78 | 0})`; x.fillRect(i * bw + (j % 2) * bw / 2 + 3, j * rh + 3, bw - 6, rh - 6); }
    noise(x, s, 7000, .08, 6);
  }, [1, 0.5]),
  stone: () => canvasTex(1024, (x, s) => { // split-face ledgestone, 1.2 x 1.2 m
    const r = rnd(9); x.fillStyle = '#7a6448'; x.fillRect(0, 0, s, s); let y = 0;
    while (y < s) { const h = s * (.06 + r() * .06); let px = -r() * 120; while (px < s) { const w = s * (.15 + r() * .3), t = 175 + r() * 55 | 0; x.fillStyle = `rgb(${t},${t - 28 | 0},${t - 70 | 0})`; x.fillRect(px + 2, y + 2, w - 4, h - 4); x.fillStyle = 'rgba(255,240,210,.18)'; x.fillRect(px + 2, y + 2, w - 4, 3); x.fillStyle = 'rgba(40,25,10,.25)'; x.fillRect(px + 2, y + h - 6, w - 4, 4); px += w; } y += h; }
    noise(x, s, 20000, .10, 4);
  }, [1.2, 1.2]),
  wood: () => canvasTex(512, (x, s) => { // horizontal planks 15 cm, 1.2 m tile
    const r = rnd(2), n = 8, ph = s / n; for (let j = 0; j < n; j++) { const t = 128 + r() * 30 | 0; x.fillStyle = `rgb(${t + 14},${t - 34 | 0},${t - 78 | 0})`; x.fillRect(0, j * ph, s, ph);
      for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(60,30,10,${.06 + r() * .14})`; x.fillRect(0, j * ph + r() * ph, s, 1 + r() * 1.5); }
      x.fillStyle = 'rgba(30,15,5,.65)'; x.fillRect(0, j * ph, s, 3); }
  }, [1.2, 1.2]),
  paving: () => canvasTex(512, (x, s) => { const r = rnd(4), n = 4, c = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = 196 + r() * 18 | 0; x.fillStyle = `rgb(${t},${t - 6},${t - 16})`; x.fillRect(i * c + 1, j * c + 1, c - 2, c - 2); } x.fillStyle = 'rgba(90,80,70,.35)'; for (let i = 0; i <= n; i++) { x.fillRect(i * c - 1, 0, 2, s); x.fillRect(0, i * c - 1, s, 2); } noise(x, s, 8000, .06, 8); }, [1.6, 1.6]),
  asphalt: () => canvasTex(512, (x, s) => { x.fillStyle = '#7d7b78'; x.fillRect(0, 0, s, s); noise(x, s, 30000, .18, 12); }, [3, 3]),
  glass: () => canvasTex(256, (x, s) => { const g = x.createLinearGradient(0, 0, s, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#56656c' : '#7d8b90'); x.fillStyle = g; x.fillRect(0, 0, s, s); }, [0.6, 3]),
};

function pattern173(color){return canvasTex(256,(x,s)=>{
 x.fillStyle=color;x.fillRect(0,0,s,s);x.strokeStyle='rgba(0,0,0,.38)';x.lineWidth=16;
 x.strokeRect(43,43,170,170);x.translate(128,128);x.rotate(Math.PI/4);x.strokeRect(-83,-83,166,166)
},[.24,.24])}
function materials() {
  const mk = (o) => new THREE.MeshStandardMaterial(o);
  const white = TEX.plaster('#efebe3'), beige = TEX.plaster('#d9c8ad'), conc = TEX.plaster('#dcd8d0');
  return {
    ornament:mk({map:pattern173('#885739')}),kashi:mk({map:pattern173('#267776')}),white: mk({map: white, roughness: .93}), foam: mk({map: white, roughness: .93}), marble: mk({map: white, roughness: .6}),
    beige: mk({map: beige, roughness: .93}), porcelain: mk({map: beige, roughness: .8}),
    concrete: mk({map: conc, roughness: .95}), lightgray: mk({map: conc, roughness: .95}),
    travertine: mk({map: TEX.travertine(), roughness: .72}),
    brick: mk({map: TEX.brick(), roughness: .9}),
    stone: mk({map: TEX.stone(), roughness: .95}),
    wood: mk({map: TEX.wood(), roughness: .62}),
    dark: mk({color: 0x2e3234, roughness: .42, metalness: .55}), gray: mk({color: 0x55595c, roughness: .5, metalness: .4}),
    granite: mk({color: 0x4c5154, roughness: .55}), blackgranite: mk({color: 0x25292c, roughness: .4}),
    glass: mk({map: TEX.glass(), color: 0xdfe8ee, roughness: .1, metalness: .45, envMapIntensity: 2.2}),
    guard: new THREE.MeshPhysicalMaterial({color: 0xbfd6d9, roughness: .04, metalness: 0, transparent: true, opacity: .28, depthWrite: false, envMapIntensity: 1.5}),
    led: new THREE.MeshStandardMaterial({color: 0xfff2d0, emissive: 0xffe0a0, emissiveIntensity: 2.2}),
    leaf: mk({color: 0x4c6b35, roughness: .85}), leaflight: mk({color: 0x6f8a3f, roughness: .85}), leafdark: mk({color: 0x34512a, roughness: .9}),
    bloom: mk({color: 0xc2457a, roughness: .8}), trunk: mk({color: 0x7a6248, roughness: .9}),
    blue: mk({color: 0x315c80, roughness: .7}), terracotta: mk({color: 0xa66a48, roughness: .8}),
    paving: mk({map: TEX.paving(), roughness: .9}), asphalt: mk({map: TEX.asphalt(), roughness: .97}), curb: mk({color: 0xcfcac0, roughness: .9}),
    neighbour: mk({map: TEX.plaster('#d2c3a9'), roughness: .97}),
  };
}

/* ---------- geometry from the authoritative triangle soup ---------- */
function meshes(src, mats, opts) {
  const groups = new Map(), plantKinds = /^(plant|plant-stem|v8-plant.*)$/;
  for (const t of src.triangles) {
    if (t.kind === 'ground') continue;
    if (opts.ownPlants && plantKinds.test(t.kind)) continue;
    if(t.m?.includes('__')&&!mats[t.m]){
      const [name,hex]=t.m.split('__'),m=(mats[name]||mats.white).clone();
      if(m.map){
        const src=m.map.image,cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;
        const ctx=cv.getContext('2d');ctx.drawImage(src,0,0);const im=ctx.getImageData(0,0,cv.width,cv.height),v=im.data;
        let avg=0;for(let i=0;i<v.length;i+=4)avg+=v[i]+v[i+1]+v[i+2];avg/=v.length*.75;
        for(let i=0;i<v.length;i+=4)v[i]=v[i+1]=v[i+2]=215+(v[i]+v[i+1]+v[i+2])/3-avg;
        ctx.putImageData(im,0,0);m.map=m.map.clone();m.map.source=new THREE.Source(cv);m.map.needsUpdate=true;
      }
      m.color.set('#'+hex);mats[t.m]=m;
    }
    let key = t.kind === 'transparent-guard' ? 'guard' : (t.m in mats ? t.m : 'white');
    if (t.kind === 'rail' && t.m === 'glass') key = 'guard';
    (groups.get(key) || groups.set(key, []).get(key)).push(t);
  }
  const out = new THREE.Group();
  for (const [key, tris] of groups) {
    const pos = new Float32Array(tris.length * 9), uv = new Float32Array(tris.length * 6);
    let i = 0, j = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (const t of tris) {
      const q = t.p.map(p => [p[0] * M, p[2] * M, -p[1] * M]);
      a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
      for (const v of q) {
        pos[i++] = v[0]; pos[i++] = v[1]; pos[i++] = v[2];
        // world-space planar UV so stone/brick/wood joints run continuously across separate boxes
        if (Math.abs(n.y) > .7) { uv[j++] = v[0]; uv[j++] = v[2]; }
        else if (Math.abs(n.x) > .7) { uv[j++] = v[2]; uv[j++] = v[1]; }
        else { uv[j++] = v[0]; uv[j++] = v[1]; }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mats[key]); mesh.castShadow = key !== 'guard' && key !== 'led'; mesh.receiveShadow = key !== 'guard';
    mesh.userData.material = key; out.add(mesh);
  }
  return out;
}

/* Foliage inside the plant boxes placed by the facade engine (v8-plant-*). Presentation only. */
function foliage(g, mats) {
  const grp = new THREE.Group(), ico = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 5), cyl = new THREE.CylinderGeometry(1, 1, 1, 6);
  const add = (geo, mat, x, y, z, sx, sy, sz, rot = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = rot; m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
  for (const e of (g.balconyParts || []).filter(e => /^v8-plant/.test(e.kind))) {
    const r = rnd(e.x * 3.1 + e.y * 1.7 + e.z), cx = (e.x + e.w / 2) * M, cz = -(e.y + e.d / 2) * M, y0 = e.z * M, W = e.w * M, D = e.d * M, Hh = e.h * M;
    const kind = e.plant || 'shrub';
    if (kind === 'palm') {
      add(cyl, mats.trunk, cx, y0 + Hh * .35, cz, .07, Hh * .7, .07);
      for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + r(), L = Hh * (.32 + r() * .12); const f = add(cone, k % 2 ? mats.leaf : mats.leaflight, cx + Math.cos(a) * L * .45, y0 + Hh * .72 - L * .12, cz + Math.sin(a) * L * .45, .09, L, .025); f.rotation.set(0, -a, 0); f.rotateZ(Math.PI / 2 - .5); }
      continue;
    }
    if (kind === 'grass') { for (let k = 0; k < 14; k++) add(cone, r() < .5 ? mats.leaflight : mats.leaf, e.x * M + r() * W, y0 + Hh * .4, -(e.y * M + r() * D), .05 + r() * .05, Hh * (.6 + r() * .5), .05, r() * 6); continue; }
    if (kind === 'tree') { add(cyl, mats.trunk, cx, y0 + Hh * .3, cz, .05, Hh * .6, .05); }
    const n = Math.max(5, Math.round(W * D * 40 + 6)), top = kind === 'tree' ? .55 : 0;
    for (let k = 0; k < n; k++) {
      const s = Math.min(W, D, Hh) * (.28 + r() * .22) + .05, px = e.x * M + s * .6 + r() * Math.max(.01, W - s * 1.2), pz = -(e.y * M + s * .6 + r() * Math.max(.01, D - s * 1.2)), py = y0 + Hh * top + s * .7 + r() * Math.max(.01, Hh * (1 - top) - s * 1.5);
      add(ico, [mats.leaf, mats.leaflight, mats.leafdark][k % 3], px, py, pz, s, s * (.8 + r() * .3), s);
    }
    if (kind === 'flower') for (let k = 0; k < 10; k++) add(ico, mats.bloom, e.x * M + r() * W, y0 + Hh * (.55 + r() * .4), -(e.y * M + r() * D), .05, .05, .05);
  }
  return grp;
}

function site(g, mats, opts) {
  const grp = new THREE.Group(), W = g.width * M, L = Math.min(g.length, 2600) * M;
  const slab = (mat, x0, x1, z0, z1, y, h = .02) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), mat); m.position.set((x0 + x1) / 2, y - h / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = h > .05; grp.add(m); fixUV(m.geometry, x1 - x0, z1 - z0); return m; };
  slab(mats.paving, -14, W + 14, -L, 0, 0);                     // plot / neighbour yards
  slab(mats.paving, -14, W + 14, 0, 2.2, .12, .14);             // sidewalk (raised 12 cm)
  slab(mats.curb, -14, W + 14, 2.2, 2.38, .14, .16);            // curb
  slab(mats.asphalt, -40, W + 40, 2.38, 40, 0);                 // road
  if (opts.context !== false && opts.view === 'front') { // neutral neighbour masses, set back, lower contrast; not part of the design
    const h = Math.max(3.4, (g.levels.length) * g.floorHeight * M * .72);
    for (const [x0, x1] of [[-9, -0.05], [W + .05, W + 9]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, 12), mats.neighbour); b.position.set((x0 + x1) / 2, h / 2, -5.5 - 6); b.castShadow = b.receiveShadow = true; grp.add(b); const f = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1.6, .25), mats.neighbour); f.position.set((x0 + x1) / 2, .8, -.12); f.castShadow = f.receiveShadow = true; grp.add(f); }
  }
  return grp;
}
function fixUV(geo, sx, sz) { const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + sx / 2, p.getZ(i)); uv.needsUpdate = true; }

function sky(scene) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5f97cf'); gr.addColorStop(.55, '#9cc3e6'); gr.addColorStop(1, '#d9e8f2'); x.fillStyle = gr; x.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}

function frame(view, box, aspect) {
  const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  if(view==='ortho'){
    const h=Math.max((size.x+1)/aspect,size.y+1)/2;
    const ortho=new THREE.OrthographicCamera(-h*aspect,h*aspect,h,-h,.1,400);
    ortho.position.set(ctr.x,ctr.y,box.max.z+30);ortho.lookAt(ctr);return ortho;
  }
  const cam = new THREE.PerspectiveCamera(view === 'aerial' ? 30 : 26, aspect, .1, 400);
  const top = box.max.y + .6, bottom = -.6, Hf = top - bottom, Wf = size.x + 2.4;
  const fovV = THREE.MathUtils.degToRad(cam.fov), fovH = 2 * Math.atan(Math.tan(fovV / 2) * aspect);
  let dist = Math.max((Hf / 2) / Math.tan(fovV / 2), (Wf / 2) / Math.tan(fovH / 2));
  const front = box.max.z; // street face of the composition (three z = -y)
  if (view === 'aerial') { // elevated 3/4 on the street half of the house: shows depth of frames, balconies and the plan link
    const yaw = THREE.MathUtils.degToRad(-30), pitch = THREE.MathUtils.degToRad(22), tgt = new THREE.Vector3(ctr.x, box.max.y * .42, front - Math.min(size.z, 9) * .35);
    const d = Math.max(Hf, Wf * .9) / Math.tan(fovV / 2) * .62 + 6;
    cam.position.set(tgt.x + Math.sin(yaw) * d * Math.cos(pitch), tgt.y + d * Math.sin(pitch), tgt.z + Math.cos(yaw) * d * Math.cos(pitch)); cam.lookAt(tgt); return cam;
  }
  // Architectural (shift-lens) photography: camera axis horizontal, verticals stay vertical.
  const eye = 1.6, yaw = view === 'persp' ? THREE.MathUtils.degToRad(-17) : 0, d = dist * (view === 'persp' ? 1.12 : 1.04);
  const tx = ctr.x, tz = front - size.z * .0;
  cam.position.set(tx + Math.sin(yaw) * d, eye, tz + Math.cos(yaw) * d);
  cam.lookAt(tx + Math.sin(yaw) * (d - 10), eye, tz + Math.cos(yaw) * (d - 10));
  cam.updateMatrixWorld();
  // vertical lens shift: centre the frame between ground and top
  const proj = v => v.clone().project(cam);
  const pt = proj(new THREE.Vector3(ctr.x, top, ctr.z + size.z * .5)), pb = proj(new THREE.Vector3(ctr.x, bottom, front));
  const shift = (pt.y + pb.y) / 2; const span = (pt.y - pb.y) / 2;
  let hx = 0; for (const x of [box.min.x - .8, box.max.x + .8]) for (const y of [bottom, top]) for (const z of [front, box.max.z - Math.min(size.z, 6)]) hx = Math.max(hx, Math.abs(proj(new THREE.Vector3(x, y, z)).x));
  const fullH = 1000, fullW = fullH * aspect, scale = Math.max(span / .92, hx / .96, 0.2);
  cam.setViewOffset(fullW, fullH, (fullW - fullW * scale) / 2, (fullH - fullH * scale) / 2 - shift * fullH / 2, fullW * scale, fullH * scale);
  return cam;
}

/* Main entry. Returns {canvas, renderer} ; call dispose() when done. */
export async function render(plan, g, {view = 'front', width = 1600, height = 1200, canvas = null, quality = 'high', context = false} = {}) {
  const S = globalThis.HouseFacadeStudio; if (!S) throw Error('HouseFacadeStudio غير محمّل');
  const src = S.scene(plan, g), renderer = new THREE.WebGLRenderer({canvas: canvas || undefined, antialias: true, preserveDrawingBuffer: true});
  renderer.setSize(width, height, false); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .86; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); sky(scene);if(g.night177){scene.background.dispose();scene.background=new THREE.Color(0x132238)}
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = g.night177?.08:.3;
  const mats = materials(), ownPlants = (g.balconyParts || []).some(e => /^v8-plant/.test(e.kind));
  if(g.spec169)mats.concrete.color.set(0x9b9b99);
  const bld = meshes(src, mats, {ownPlants}); scene.add(bld); if (ownPlants) scene.add(foliage(g, mats)); scene.add(site(g, mats, {context, view}));
  const box = new THREE.Box3().setFromObject(bld), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  scene.add(new THREE.HemisphereLight(0xd6e6ff, 0xb59f80, g.night177?.14:.5));
  if(g.spec169)for(const b of g.spec169.blocks.filter(e=>e.kind==='v8-downlight-led').slice(0,9)){
    const spot=new THREE.SpotLight(0xffdda9,g.night177?32:9,3.5,.65,.6);
    spot.position.set((b.x+b.w/2)*.01,b.z*.01-.02,-(b.y+b.d/2)*.01);
    spot.target.position.copy(spot.position);spot.target.position.y-=2;
    scene.add(spot,spot.target);
  }
  const sun = new THREE.DirectionalLight(g.night177?0x91baff:0xfff1dc, g.night177?.42:3.7); const sd = Math.max(size.x, size.y, 12);
  sun.position.set(ctr.x + sd * (g.sun173??-0.6)*1.75, ctr.y + sd * (g.alt177??1.1), ctr.z + sd * .78); sun.target.position.copy(ctr); scene.add(sun, sun.target);
  sun.castShadow = true; const sm = quality === 'high' ? 4096 : 2048; sun.shadow.mapSize.set(sm, sm);
  const sc = sun.shadow.camera, ext = Math.max(size.x, size.y, size.z) * .8 + 4; Object.assign(sc, {left: -ext, right: ext, top: ext, bottom: -ext, near: .5, far: sd * 4}); sun.shadow.bias = -.0003; sun.shadow.normalBias = .015; sun.shadow.radius = 2.5;
  const cam = frame(view, box, width / height);
  const target = new THREE.WebGLRenderTarget(width, height, {samples: 4, type: THREE.HalfFloatType});
  const comp = new EffectComposer(renderer, target); comp.addPass(new RenderPass(scene, cam));
  if (quality !== 'fast') { const ao = new GTAOPass(scene, cam, width, height); ao.updateGtaoMaterial({radius: .55, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 16}); ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16}); ao.blendIntensity = .85; comp.addPass(ao); }
  comp.addPass(new OutputPass()); comp.render();
  const dispose = () => { scene.traverse(o => { o.geometry?.dispose?.(); }); Object.values(mats).forEach(m => { m.map?.dispose(); m.dispose(); }); pm.dispose(); target.dispose(); renderer.dispose(); renderer.forceContextLoss(); };
  return {canvas: renderer.domElement, renderer, dispose, triangles: src.triangles.length};
}

/* Compatibility with the V6 optional PBR button: render into a container. */
let active = null;
export async function preview(container, plan, g, view = 'front') {
  active?.dispose(); active = null; container.innerHTML = '';
  const w = Math.min(1600, Math.max(640, container.clientWidth * (globalThis.devicePixelRatio || 1))), h = Math.round(w * .75);
  const r = await render(plan, g, {view: g.spec169 ? ({front:'ortho',center:'front',iso:'persp'}[view]||'front') : view === 'iso' ? 'aerial' : view === 'center' ? 'front' : view, width: w, height: h, quality: (globalThis.innerWidth || 1000) < 700 ? 'phone' : 'high'});
  r.canvas.style.width = '100%'; r.canvas.style.height = 'auto'; container.append(r.canvas); active = r; return r;
}
export function dispose() { active?.dispose(); active = null; }
