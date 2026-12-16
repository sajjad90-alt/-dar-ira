/* Dar Iraq V8 — Architectural Composer (محرك التكوين المعماري V8).
   Plan-driven shape grammar + constraint-based CSG on axis-aligned boxes. All dimensions in cm.
   Coordinates: x left->right facing the street, y into the plot (street line y=0), z up from ground floor.

   Philosophy (from the 20 reference facades bundled in modern159/):
   - a few LARGE interlocking masses instead of many small applied pieces;
   - one dominant element per facade (deep white frame / clad box / masonry tower) + one counter element;
   - depth hierarchy: frame face > box face > wall; soffits, reveals and returns carry the shadow;
   - every element sits on the REAL plan geometry (wall strips, openings, balconies, gates). Openings are
     never covered: every solid is CSG-subtracted by the opening clearance prisms, the balcony walking
     volumes, the ground vehicle/pedestrian paths and the building mass itself.
   Method 1 (allow=false): the plan is untouched. Method 2 (allow=true): validated plan proposals
   (existing V4.7/V7 adapters + V8 front-line unification of recessed upper rooms), shown before approval.
   Not a structural design. Cantilevers, frames and claddings need engineering review. */
(function (root) {
  'use strict';
  const node = typeof module === 'object';
  const req = (p, g) => node ? require(p) : root[g];
  const F = req('./facade-details', 'HouseFacadeDetails'), B = req('./facade-massing-v5', 'HouseFacadeMassingV5');
  const H47 = req('./facade-hybrid-v47', 'HouseFacadeHybridV47'), WE = req('./wall-edit', 'HouseWallEdit');
  const U = req('./facade-upgrade', 'HouseFacadeUpgrade'), E = req('./engine', 'HouseEngine'), O = req('./orthogonal', 'HouseOrthogonal');
  const clone = x => JSON.parse(JSON.stringify(x)), r1 = n => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ov = (a, b, c, d) => a < d - .01 && b > c + .01;
  const OUT = r => r && ['front', 'garage', 'access', 'terrace', 'court'].includes(r.kind);

  /* ------------------------------------------------------------------------------------------
     Reference library: each of the 20 photos analysed into massing, depth, elements, materials and
     ground treatment, then reduced to a parametric recipe for one of five composition families.
     The engine never copies a photo's layout: recipes are re-solved on the actual plan.            */
  const FAMILY = {
    frame: 'إطار صندوقي عميق + محور حجري/طابوق',
    box: 'كتلة مكسوة بارزة + كاسرات',
    portal: 'بوابة معمارية بكامل الارتفاع + برج مكسو',
    terrace: 'شرفات وأحزمة أفقية متدرجة + نواة حجرية',
    band: 'أحزمة أفقية وسقف عائم (مناسب للطابق الواحد)',
  };
  const REFS = [
    {ref: '7452', family: 'box', main: 'white', accent: 'travertine', spine: 'travertine', screen: 'dark', wood: false, gate: 'panel', guard: 'glass', fins: 'none', proj: 45, frameT: 30, crown: 'lip',
      a: {mass: 'جناح حجري يسار بكامل الارتفاع + كتلة بيضاء بارزة يميناً فوق كراج مغلق', depth: 'الكتلة البيضاء بارزة ~50 سم عن الحجر', balcony: 'بلكونة زجاجية بارزة داخل الكتلة البيضاء', frames: 'إطار أبيض بسيط حول الشباك الأيسر مع كاسرات سوداء رأسية', roof: 'ستارة متدرجة بارتفاعين', materials: 'ترافرتين بيج + أبيض + أسود معدني', fence: 'جدار بيج منخفض مع حوض زراعي وباب كراج معتم', plants: 'حوض أمامي بنخيل صغير'}},
    {ref: '7453', family: 'frame', main: 'white', accent: 'brick', spine: 'brick', screen: 'wood', wood: true, gate: 'hslat', guard: 'glass', fins: 'none', proj: 70, frameT: 35, crown: 'frame',
      a: {mass: 'برج طابوق يسار يرتفع فوق السطح + إطار أبيض كبير يغطي ثلثي الواجهة', depth: 'الإطار بارز ~70 سم، الشبابيك غائرة', balcony: 'بلكونة غائرة داخل الإطار', frames: 'إطار C سميك مع لوح شرائح خشبية يميناً', roof: 'الإطار وبرج الطابوق يشكلان التاج', materials: 'طابوق أصفر + أبيض + خشب', fence: 'سياج طابوق وبوابة شرائح أفقية داكنة', plants: 'شجيرات عند المدخل'}},
    {ref: '7454', family: 'box', main: 'white', accent: 'travertine', spine: null, screen: 'dark', wood: false, gate: 'laser', guard: 'bars', fins: 'none', proj: 40, frameT: 25, crown: 'lip',
      a: {mass: 'كتلة ترافرتين علوية يميناً + كتلة بيضاء يساراً مع شباك غائر', depth: 'غطاء سقف بارز فوق الكتلة اليسرى', balcony: 'بلكونة بمحجر حديدي أسود', frames: 'إطار شباك عميق مع كاسرات', roof: 'سقف بارز رفيع (lip)', materials: 'ترافرتين + أبيض + أسود', fence: 'بوابة ليزر هندسية ودعامات مع إنارة', plants: 'حوض زهور عند السياج'}},
    {ref: '7455', family: 'portal', main: 'white', accent: 'travertine', spine: 'white', screen: 'dark', wood: false, gate: 'vbar', guard: 'bars', fins: 'both', proj: 60, frameT: 30, crown: 'frame',
      a: {mass: 'جدار زعنفي أبيض طويل يساراً + إطار مركزي عميق + زعانف يميناً', depth: 'إطار غائر ~90 سم وخلفية ترافرتين', balcony: 'بلكونة داخل الإطار بمحجر أسود', frames: 'إطار مركزي بسقف عميق وإنارة سقفية', roof: 'غرفة سطح متراجعة', materials: 'أبيض + ترافرتين + أسود', fence: 'مظلة كراج داكنة وبوابات قضبان رأسية', plants: 'نخيل وعشب أمامي'}},
    {ref: '7456', family: 'band', main: 'white', accent: 'travertine', spine: null, screen: null, wood: true, gate: 'hslat', guard: 'glass', fins: 'none', proj: 90, frameT: 25, crown: 'stepped',
      a: {mass: 'طابق واحد بسقف عائم أبيض فوق المدخل وحزام خشبي', depth: 'مظلة سقف بارزة ~1.2 م', balcony: 'لا يوجد', frames: 'ألواح ترافرتين حول الباب والشبابيك', roof: 'ستارة متدرجة بثلاثة مستويات', materials: 'أبيض + ترافرتين + خشب', fence: 'جدار منخفض مع أحواض ودرج مدخل', plants: 'أحواض على طول السياج'}},
    {ref: '7457', family: 'frame', main: 'white', accent: 'travertine', spine: 'travertine', screen: 'dark', wood: false, gate: 'hslat', guard: 'glass', fins: 'garage', proj: 80, frameT: 30, crown: 'frame',
      a: {mass: 'إطار أبيض كبير فوق الكراج + كتلة ترافرتين يسار', depth: 'الإطار بارز ~80 سم فوق الكراج المفتوح', balcony: 'بلكونة زجاجية داخل الإطار', frames: 'إطار C مع شاشة رأسية سوداء يميناً', roof: 'تاج الإطار يعلو السطح', materials: 'أبيض + ترافرتين + أسود', fence: 'بوابة شرائح أفقية', plants: 'أحواض صغيرة'}},
    {ref: '7458', family: 'box', main: 'white', accent: 'travertine', spine: null, screen: 'wood', wood: true, gate: 'laser', guard: 'glass', fins: 'both', proj: 40, frameT: 30, crown: 'lip',
      a: {mass: 'حزام إطاري أفقي يحتضن لوح ترافرتين وشبابيك علوية', depth: 'الإطار بارز ~40 سم', balcony: 'لا توجد بلكونة ظاهرة', frames: 'إطار أفقي مستمر + لوح خشبي رأسي', roof: 'ستارة مسطحة مع كتلة سطح', materials: 'أبيض + ترافرتين + خشب', fence: 'بوابة ليزر بنقوش هندسية + حوض', plants: 'حوض أمامي'}},
    {ref: '7459', family: 'terrace', main: 'white', accent: 'travertine', spine: 'travertine', screen: 'dark', wood: true, gate: 'vbar', guard: 'glass', fins: 'left', proj: 60, frameT: 25, crown: 'lip',
      a: {mass: 'ثلاثة طوابق بشرفات متدرجة وبرج أبيض يساراً', depth: 'بلاطات بارزة 60–120 سم', balcony: 'شرفات زجاجية متراكبة', frames: 'إطار بوابة للكراج في الأرضي', roof: 'سقف بارز فوق الشرفة العليا', materials: 'أبيض + ترافرتين + خشب + أسود', fence: 'بوابة قضبان ونخيل', plants: 'نخيل وأحواض'}},
    {ref: '7460', family: 'portal', main: 'white', accent: 'brick', spine: 'brick', screen: 'dark', wood: false, gate: 'vbar', guard: 'bars', fins: 'both', proj: 70, frameT: 30, crown: 'frame',
      a: {mass: 'أرض ضيقة: إطار أبيض بكامل الارتفاع + برج طابوق مركزي', depth: 'بلكونة عميقة بمظلة داكنة', balcony: 'بلكونة غائرة', frames: 'شاشة معدنية سوداء بكامل الارتفاع', roof: 'تاج متدرج', materials: 'أبيض + طابوق + أسود', fence: 'بوابة قضبان ونباتات متدلية', plants: 'نباتات متسلقة'}},
    {ref: '7461', family: 'terrace', main: 'white', accent: 'travertine', spine: 'travertine', screen: 'dark', wood: true, gate: 'hslat', guard: 'bars', fins: 'none', proj: 50, frameT: 30, crown: 'stepped',
      a: {mass: 'كتلة بيضاء يسار + دعامة ترافرتين مركزية تعلو السطح + بلكونة يمين', depth: 'كتلة علوية بارزة', balcony: 'بلكونة بحزام خشبي ومحجر أسود', frames: 'إطار شباك مع حماية سوداء', roof: 'سياج سطح حديدي', materials: 'أبيض + ترافرتين + خشب', fence: 'بوابة شرائح', plants: 'أحواض'}},
    {ref: '7462', family: 'box', main: 'white', accent: 'white', spine: 'brick', screen: 'dark', wood: false, gate: 'panel', guard: 'bars', fins: 'none', proj: 55, frameT: 30, crown: 'frame',
      a: {mass: 'كتلة بيضاء على شكل L تلتف حول شباك زاوية كبير', depth: 'إطار شباك عميق ~55 سم', balcony: 'بلكونة صغيرة بمحجر', frames: 'إطار ملتف + قاعدة طابوق للمدخل', roof: 'تاج أبيض', materials: 'أبيض + طابوق + أسود', fence: 'باب كراج معتم', plants: 'قليلة'}},
    {ref: '7463', family: 'box', main: 'white', accent: 'travertine', spine: null, screen: 'wood', wood: true, gate: 'panel', guard: 'glass', fins: 'both', proj: 50, frameT: 30, crown: 'lip',
      a: {mass: 'صندوق ترافرتين بارز يحتضن الشباك + زعانف بيضاء جانبية', depth: 'الصندوق بارز ~50 سم', balcony: 'لا توجد بلكونة رئيسية', frames: 'شرائح خشبية أفقية بجانب الشباك + شاشة خشبية رأسية', roof: 'كتلة سطح بيضاء', materials: 'ترافرتين + أبيض + خشب', fence: 'بوابة ألواح داكنة', plants: 'حوض عند المدخل'}},
    {ref: '7464', family: 'terrace', main: 'white', accent: 'travertine', spine: 'travertine', screen: null, wood: false, gate: 'hslat', guard: 'bars', fins: 'both', proj: 50, frameT: 30, crown: 'stepped',
      a: {mass: 'إطارات بيضاء جانبية وكتلة ترافرتين مركزية', depth: 'شرفات بارزة متناظرة تقريباً', balcony: 'بلكونتان بمحاجر سوداء', frames: 'إطارات بيضاء للشبابيك', roof: 'سياج سطح وغرفة متراجعة', materials: 'أبيض + ترافرتين', fence: 'بوابة شرائح وأحواض', plants: 'أحواض'}},
    {ref: '7465', family: 'band', main: 'white', accent: 'travertine', spine: null, screen: null, wood: true, gate: 'hslat', guard: 'glass', fins: 'both', proj: 110, frameT: 25, crown: 'stepped',
      a: {mass: 'طابق واحد بحزام خشبي أفقي عريض وكتلة سطح خشبية', depth: 'مظلة أفقية ~1.2 م', balcony: 'لا يوجد', frames: 'ألواح ترافرتين وخشب حول المدخل', roof: 'ستارة متدرجة مع صندوق خشبي', materials: 'أبيض + ترافرتين + خشب', fence: 'جدار منخفض مع حشوة خشبية وحوض', plants: 'شجيرات'}},
    {ref: '7466', family: 'frame', main: 'white', accent: 'wood', spine: 'white', screen: 'dark', wood: true, gate: 'laser', guard: 'glass', fins: 'none', proj: 70, frameT: 30, crown: 'frame',
      a: {mass: 'إطار C أبيض علوي + كتلة بيضاء عالية يساراً', depth: 'الإطار بارز ~70 سم فوق الكراج', balcony: 'بلكونة زجاجية داخل الإطار', frames: 'لوح خشبي + شاشة سوداء يميناً', roof: 'مستويات سطح متعددة', materials: 'أبيض + خشب + أسود', fence: 'بوابة ليزر', plants: 'نخيل صغير'}},
    {ref: '7467', family: 'frame', main: 'white', accent: 'stone', spine: 'stone', screen: 'dark', wood: true, gate: 'hslat', guard: 'glass', fins: 'none', proj: 65, frameT: 30, crown: 'frame',
      a: {mass: 'برج حجر مشذب يسار بكامل الارتفاع + إطار أبيض يميناً', depth: 'الإطار بارز، الكراج مكسو بالخشب', balcony: 'بلكونة زجاجية داخل الإطار', frames: 'شاشة رأسية سوداء', roof: 'البرج يعلو السطح', materials: 'حجر + أبيض + خشب + أسود', fence: 'بوابة شرائح ودعامات', plants: 'أحواض'}},
    {ref: '7468', family: 'terrace', main: 'white', accent: 'travertine', spine: null, screen: null, wood: true, gate: 'hslat', guard: 'bars', fins: 'none', proj: 60, frameT: 25, crown: 'stepped',
      a: {mass: 'تراكب أفقي: بلاطة بيضاء عائمة فوق كراج + أحزمة ترافرتين وخشب', depth: 'بلاطة بارزة ~1 م', balcony: 'بلكونة بمحجر أسود', frames: 'حزام خشبي بين الشبابيك', roof: 'ستارة متدرجة', materials: 'أبيض + ترافرتين + خشب', fence: 'بوابة شرائح وزهور', plants: 'زهور'}},
    {ref: '7469', family: 'box', main: 'white', accent: 'travertine', spine: null, screen: 'dark', wood: false, gate: 'laser', guard: 'glass', fins: 'left', proj: 45, frameT: 30, crown: 'frame',
      a: {mass: 'كتلة بيضاء بارزة + كتلة ترافرتين مع شاشات معدنية مثقبة', depth: 'إطار عميق للشباك', balcony: 'شرفة زجاجية علوية', frames: 'شاشات مثقبة جانبية', roof: 'غرفة سطح', materials: 'أبيض + ترافرتين + أسود', fence: 'بوابة ليزر', plants: 'زهور ونخيل'}},
    {ref: '7470', family: 'portal', main: 'beige', accent: 'brick', spine: 'brick', screen: 'dark', wood: false, gate: 'panel', guard: 'glass', fins: 'none', proj: 75, frameT: 30, crown: 'frame',
      a: {mass: 'صبغ بيج + برج طابوق مركزي + صندوق بلكونة عميق', depth: 'بلكونة غائرة بمظلة سوداء', balcony: 'بلكونة زجاجية بشاشة رأسية', frames: 'إطار صندوقي بيج', roof: 'كتلة سطح', materials: 'بيج + طابوق + أسود', fence: 'باب كراج داكن وجدار بيج مع حوض', plants: 'حوض'}},
    {ref: '7471', family: 'terrace', main: 'white', accent: 'travertine', spine: 'travertine', screen: null, wood: true, gate: 'hslat', guard: 'bars', fins: 'none', proj: 50, frameT: 25, crown: 'stepped',
      a: {mass: 'أحزمة أفقية بيضاء وترافرتين مع حزام خشبي', depth: 'بلكونتان بارزتان', balcony: 'بلكونات بمحاجر', frames: 'إطارات بيضاء', roof: 'سياج سطح', materials: 'أبيض + ترافرتين + خشب', fence: 'بوابات شرائح', plants: 'أحواض'}},
  ];
  const styles = REFS.map(r => ({id: 'v8-' + r.ref, ref: r.ref, family: r.family, name: 'V8 — ' + FAMILY[r.family] + ' (' + r.ref + ')', photo: 'modern159/' + r.ref + '.jpg', analysis: r.a, recipe: r}));
  const get = id => { const s = styles.find(s => s.id === id || s.ref === String(id)); if (!s) throw Error('Unknown V8 style'); return s; };

  /* ------------------------------------------------------------------------------------------ */
  function context(plan) {
    const m = F.model(plan), W = m.width, Lg = m.length, H = m.floorHeight, N = m.levels.length, Z = N * H, PAR = m.roofParapet || 110, P = Z + PAR;
    const ft = m.fence.thickness || 25, ups = N > 1 ? m.levels.slice(1) : m.levels;
    const ops = m.levels.flatMap(f => f.openings.map(o => ({...o, level: f.index})));
    const clear = ops.map(o => ({x: o.x - 3, y: 0, z: o.z - 3, w: o.w + 6, d: o.y + 1, h: o.height + 6}));
    const walk = m.levels.flatMap(f => f.balconies.filter(b => b.w > 12 && b.h > 7).map(b => ({x: b.x + 6, y: b.y + 7, z: f.z, w: b.w - 12, d: b.h - 7, h: 220})));
    const mass = [];
    for (const f of m.levels) {
      const ss = f.strips.slice().sort((a, b) => a.x - b.x);
      ss.forEach((s, i) => { const x0 = i === 0 ? 0 : s.x, x1 = i === ss.length - 1 ? W : s.x + s.w, h = s.kind === 'guest' ? (m.guestRoofTop || 270) : H;
        mass.push({x: x0 + (i === 0 ? 0 : 1), y: s.y + 1, z: f.z + 1, w: x1 - x0 - (i === 0 ? 0 : 1) - (i === ss.length - 1 ? 0 : 1), d: Lg - s.y - 1, h: h - 2}); });
    }
    const groundY = (x0, x1) => { const s = m.levels[0].strips.filter(s => ov(x0, x1, s.x, s.x + s.w) && s.kind !== 'guest'); return s.length ? Math.max(...s.map(s => s.y)) : 300; };
    // vehicle/pedestrian clear paths stop 50 cm short of the back wall: shallow wall-attached elements remain allowed there
    const paths = m.fence.gates.map(gt => ({x: gt.x + 3, y: 0, z: 0, w: gt.w - 6, d: Math.max(60, groundY(gt.x, gt.x + gt.w) - 50), h: gt.kind === 'garage' ? 260 : 245, kind: gt.kind}));
    return {m, W, Lg, H, N, Z, PAR, P, ft, ups, ops, clear, walk, mass, paths, groundY};
  }

  // Facade bays from the upper (street-reading) levels; joints (<=40 cm hall slots) separate bays.
  function bays(c) {
    const raw = [];
    for (const f of c.ups) for (const s of f.strips) { if (s.w <= 40) continue; if (s.kind === 'guest' && c.N > 1) continue; raw.push({x0: s.x, x1: s.x + s.w, f, s}); }
    raw.sort((a, b) => a.x0 - b.x0); const out = [];
    for (const r of raw) { let b = out.find(b => ov(b.x0, b.x1, r.x0, r.x1)); if (!b) { b = {x0: r.x0, x1: r.x1, lv: []}; out.push(b); } b.x0 = Math.min(b.x0, r.x0); b.x1 = Math.max(b.x1, r.x1); b.lv.push({f: r.f, s: r.s}); }
    out.sort((a, b) => a.x0 - b.x0);
    for (const b of out) {
      b.y = Math.min(...b.lv.map(l => l.s.y)); b.yMax = Math.max(...b.lv.map(l => l.s.y)); b.w = b.x1 - b.x0;
      b.rooms = [...new Set(b.lv.map(l => l.s.kind))]; b.guest = b.rooms.every(k => k === 'guest');
      b.bal = c.m.levels.flatMap(f => f.balconies.filter(x => ov(x.x, x.x + x.w, b.x0, b.x1)).map(x => ({f, b: x})));
      b.ops = c.ops.filter(o => o.level > 0 || c.N === 1).filter(o => ov(o.x, o.x + o.w, b.x0, b.x1));
      b.garage = c.m.fence.gates.some(g => g.kind === 'garage' && ov(g.x, g.x + g.w, b.x0 - 30, b.x1 + 30));
      b.levels = [...new Set(b.lv.map(l => l.f.index))].sort();
    }
    out.forEach((b, i) => { b.i = i; b.ex0 = i === 0 ? 0 : b.x0; b.ex1 = i === out.length - 1 ? c.W : b.x1; });
    return out;
  }

  // Free (opening-less) intervals along x for a z-range, used for spines, screens and claddings.
  function solidIntervals(c, x0, x1, z0, z1, pad = 18, opt = {}) {
    let cuts = c.ops.filter(o => ov(o.z, o.z + o.height, z0, z1)).map(o => [o.x - pad, o.x + o.w + pad]);
    cuts = cuts.concat(c.paths.filter(p => z0 < 250).map(p => [p.x - 10, p.x + p.w + 10]));
    if (opt.mass) { cuts = cuts.concat(c.m.levels[0].strips.filter(s => s.kind === 'guest').map(s => [s.x <= 25 ? 0 : s.x - 5, s.x + s.w + 5]));
      cuts = cuts.concat(c.m.levels.filter(f => ov(f.z - 45, f.z + 260, z0, z1)).flatMap(f => f.balconies.map(b => [b.x - 10, b.x + b.w + 10]))); }
    let free = [[x0, x1]];
    for (const [a, b] of cuts) free = free.flatMap(([u, v]) => (b <= u || a >= v) ? [[u, v]] : [[u, a], [b, v]].filter(([p, q]) => q - p > 1));
    return free;
  }

  /* ------------------------------------------------------------------------------------------ */
  function compose(plan, recipe, variant = 0, want = 'both') {
    const c = context(plan), {m, W, H, N, P, ft} = c, R = {...recipe}, notes = [], roles = [];
    const wall = want === 'none';
    if (wall && m.levels.some(f => f.balconies.length)) throw Error('اعتمد إزالة البلكونات أولاً');
    // Variant operators: 0 recipe, 1 mirrored roles, 2 relocated spine, 3 grafted donor elements, 4 deeper/alternative materials.
    if (variant === 3) { const donor = REFS[(REFS.indexOf(recipe) + 7) % REFS.length]; Object.assign(R, {screen: donor.screen || R.screen, gate: donor.gate, crown: donor.crown, guard: donor.guard}); notes.push('بديل مركب: عناصر من المرجع ' + donor.ref + ' (الكاسرات/البوابة/التاج).'); }
    if (variant === 4) { R.proj = Math.min(110, R.proj + 25); R.accent = R.accent === 'travertine' ? 'stone' : 'travertine'; R.spine = R.spine && R.spine !== 'white' ? (R.spine === 'brick' ? 'travertine' : 'brick') : R.spine; }
    const T = R.frameT, rise = R.crown === 'frame' ? 12 : 6, parts = [], soft = [], fn = [];
    let serial = 0;
    const box = (kind, x, y, z, w, d, h, material, extra = {}) => ({kind, type: kind, x, y, z, w, d, h, material, level: Math.max(0, Math.min(N - 1, Math.floor((z + 1) / H))), balcony: 'BUILDING', ...(kind === 'v8-plant' ? {shape: 'round', radius: Math.max(1, Math.floor(Math.min(w, h, d) * .45))} : {}), ...extra});
    const solid = (...a) => { const e = box(...a); if (e.w >= 1 && e.d >= 1 && e.h >= 1) parts.push(e); return e; };     // CSG-clipped architecture
    const deco = (...a) => { const e = box(...a); if (e.w >= .5 && e.d >= .5 && e.h >= .5) soft.push(e); return e; };      // small items: dropped (not cut) if they collide
    const func = (...a) => { const e = box(...a); fn.push(e); return e; };                                                 // guards, gates: functional, kept
    const bs = bays(c), upper = N > 1;
    if (!bs.length) throw Error('لا توجد واجهة أمامية قابلة للتكوين');
    const f1 = c.ups[0], zBase = upper ? f1.z - 45 : 0; // bottom of the upper composition

    // ---------- roles ----------
    const mirror = variant === 1;
    const score = b => (b.bal.length ? 40 : 0) + (b.garage ? 18 : 0) + b.w / W * 30 - (b.guest ? 100 : 0) + (mirror ? -b.w / W * 60 - (b.bal.length ? 50 : 0) : 0);
    const cand = bs.filter(b => !b.guest);
    const prim = cand.slice().sort((a, b) => score(b) - score(a))[0] || bs[0];
    const others = bs.filter(b => b !== prim && !b.guest);
    // global front plane: the frontmost upper wall minus the family projection, never beyond the street line
    const yMain = Math.min(...cand.map(b => b.y));
    const faceOf = (b, proj) => { let y = b.y - proj; if (b.bal.length && !wall) y = Math.min(y, Math.min(...b.bal.map(x => x.b.y)) - 12); return clamp(y, 0, b.y); };

    // ---------- element builders ----------
    // Deep C/O frame around a bay over the given z-range. depth: 'plane' aligns to the global plane, otherwise wraps the bay.
    function frame(b, z0, z1, opt = {}) {
      const t = opt.t || T, mat = opt.mat || R.main;
      let yF = opt.yF ?? faceOf(b, R.proj);
      const back = b.yMax, x0 = Math.max(0, b.ex0 - (b.ex0 > 0 ? t : 0)), x1 = Math.min(W, b.ex1 + (b.ex1 < W ? t : 0));
      // top member (roof soffit to crown), full depth to the wall: deep shade over the loggia
      solid('v8-frame-top', x0, yF, z1 - 28, x1 - x0, back - yF, opt.topH || (P + rise - (z1 - 28)), mat);
      // jambs (left/right), full depth
      const jl = b.ex0 === 0 ? [0, t] : [b.ex0 - t, b.ex0], jr = b.ex1 >= W ? [W - t, W] : [b.ex1, b.ex1 + t];
      for (const [a, a2] of [jl, jr]) if (!(opt.skip || []).includes(a)) solid('v8-frame-jamb', a, yF, z0, a2 - a, back - yF, z1 - z0, mat);
      // bottom member and intermediate floor bands: front beam; under a balcony it thickens the slab edge
      for (const f of m.levels.filter(f => f.z > z0 - 1 && f.z < z1 - H / 2)) {
        const bb = b.bal.find(x => x.f === f), zb = f.z - (f.z - 45 < z0 ? f.z - z0 : 45);
        if (bb && !wall) solid('v8-frame-slab-edge', bb.b.x - 0, yF, f.z - 45, bb.b.w, bb.b.y + bb.b.h - yF, 45, mat);
        else solid('v8-frame-band', x0, yF, zb, x1 - x0, t + 6, f.z - zb + (f.z === z0 + 45 ? 0 : 0), mat);
      }
      // inner lining (reveal) in accent material on the wall inside the frame
      if (opt.lining) for (const l of b.lv) solid('v8-frame-lining', Math.max(b.x0, x0 + t), l.s.y - 4, Math.max(l.f.z, z0), Math.min(b.x1, x1 - t) - Math.max(b.x0, x0 + t), 4, Math.min(l.f.z + H, z1 - 28) - Math.max(l.f.z, z0), opt.lining);
      // downlights on the soffit
      for (let x = x0 + t + 45; x < x1 - t - 30; x += 110) deco('v8-downlight', x, yF + Math.min(45, (back - yF) / 2), z1 - 30, 10, 10, 2, 'led');
      roles.push({bay: [b.x0, b.x1], role: 'frame', face: r1(yF), depth: r1(back - yF), z: [z0, z1]});
      return {yF, x0, x1};
    }
    // Projecting clad box over a bay: solid mass minus window clearances = deep reveals.
    function cladBox(b, z0, z1, mat, proj, opt = {}) {
      const yF = clamp(b.y - proj, 0, b.y), x0 = opt.x0 ?? b.x0, x1 = opt.x1 ?? b.x1;
      // single storey: the box becomes a deep header over the doors/windows (a ground-level box would be cut to fragments by doors and paths)
      const head = upper ? 0 : Math.max(0, ...c.ops.filter(o => ov(o.x, o.x + o.w, x0, x1)).map(o => o.z + o.height + 18));
      for (const l of b.lv) { const zz = Math.max(z0, head, l.f.z - (l.f === c.ups[0] && upper ? 45 : 0)); solid('v8-box', x0, yF, zz, x1 - x0, l.s.y - yF, Math.min(z1, l.f.z + H) - zz, mat); }
      solid('v8-box-crown', x0, yF, c.Z - 5, x1 - x0, b.y - yF + 25, P - c.Z + 5 + (opt.rise || 0), mat);
      if (R.crown === 'lip' || opt.lip) solid('v8-crown-lip', x0 - 15, yF - 18, P + (opt.rise || 0), x1 - x0 + 30, b.y - yF + 43, 14, R.main === 'beige' ? 'beige' : 'white');
      roles.push({bay: [b.x0, b.x1], role: 'clad-box', material: mat, face: r1(yF), z: [z0, z1]});
      return yF;
    }
    // Thin cladding layer (4 cm) over the bay's wall faces.
    function clad(b, z0, z1, mat) { for (const l of b.lv) solid('v8-clad', b.x0, l.s.y - 5, Math.max(z0, l.f.z), b.x1 - b.x0, 5, Math.min(z1, l.f.z + H) - Math.max(z0, l.f.z), mat); roles.push({bay: [b.x0, b.x1], role: 'clad', material: mat}); }
    // Vertical masonry spine/tower in a free interval.
    function spine(x0, x1, mat, yFace, fromGround) {
      const top = P + (R.crown === 'frame' ? 75 : 55);
      const z0 = fromGround ? 0 : zBase, wallY = Math.min(...c.m.levels.flatMap(f => f.strips.filter(s => ov(s.x, s.x + s.w, x0, x1) && s.w > 40).map(s => s.y)).concat([c.Lg]));
      solid('v8-spine', x0, yFace, z0, x1 - x0, Math.max(25, wallY - yFace + 25), top - z0, mat);
      solid('v8-spine-cap', x0 - 3, yFace - 3, top, x1 - x0 + 6, 31, 6, 'white');
      roles.push({role: 'spine', x: [r1(x0), r1(x1)], material: mat, face: r1(yFace), fromGround});
    }
    // Screen of vertical fins in front of a wall region (never in front of an opening).
    function screen(x0, x1, y, z0, z1, mat) {
      const fin = mat === 'wood' ? 6 : 4, gap = mat === 'wood' ? 9 : 10, d = 10, grp = 'S' + (++serial); let n = 0;
      if (x1 - x0 < 40) return 0;
      for (let x = x0 + 4; x + fin <= x1 - 4; x += fin + gap) { deco('v8-screen-fin', x, y - d, z0, fin, d, z1 - z0, mat, {group: grp}); n++; }
      deco('v8-screen-rail', x0, y - d - 3, z1 - 6, x1 - x0, 3, 6, 'dark', {group: grp}); deco('v8-screen-rail', x0, y - d - 3, z0, x1 - x0, 3, 6, 'dark', {group: grp});
      roles.push({role: 'screen', x: [r1(x0), r1(x1)], material: mat, fins: n}); return n;
    }
    function woodPanel(x0, x1, y, z0, z1) { if (x1 - x0 < 30 || z1 - z0 < 30) return; solid('v8-wood-clad', x0, y - 5, z0, x1 - x0, 5, z1 - z0, 'wood'); roles.push({role: 'wood', x: [r1(x0), r1(x1)]}); }
    // Fin wall on a plot edge.
    function fin(side, yF, z0, z1, mat = R.main) { const x0 = side < 0 ? 0 : W - T; const st = c.m.levels.flatMap(f => f.strips).filter(s => ov(s.x, s.x + s.w, side < 0 ? 0 : W - 60, side < 0 ? 60 : W)); const back = st.length ? Math.max(...st.map(s => s.y)) + 25 : yF + 60;
      solid('v8-side-fin', x0, yF, z0, T, Math.max(30, back - yF), z1 - z0, mat); roles.push({role: 'fin', side, face: r1(yF)}); }

    // ---------- guards ----------
    function guards(b) {
      if (wall) return;
      for (const {f, b: x} of b.bal) {
        if (R.guard === 'bars') { for (let k = x.x + 6; k < x.x + x.w - 4; k += 12) func('v8-guard-bar', k, x.y + 1, f.z, 2.5, 2.5, 98, 'dark', {balcony: x.id}); func('v8-guard-top', x.x, x.y, f.z + 98, x.w, 5, 5, 'dark', {balcony: x.id}); func('v8-guard-bottom', x.x, x.y, f.z + 4, x.w, 4, 4, 'dark', {balcony: x.id}); }
        else { func('transparent-guard', x.x + 2, x.y + 1, f.z, x.w - 4, 2, 100, 'glass', {balcony: x.id}); func('v8-guard-top', x.x, x.y, f.z + 100, x.w, 5, 4, 'dark', {balcony: x.id}); }
        // open sides of a projecting balcony
        for (const sx of [x.x, x.x + x.w - 2]) { const covered = parts.some(p => /jamb|fin|spine|box/.test(p.kind) && p.x <= sx + 1 && p.x + p.w >= sx + 1 && p.y <= x.y + 5 && p.z <= f.z + 50 && p.z + p.h >= f.z + 100);
          if (!covered) func(R.guard === 'bars' ? 'v8-guard-side-bar' : 'transparent-guard', sx, x.y, f.z, 2, x.h - 2, 100, R.guard === 'bars' ? 'dark' : 'glass', {balcony: x.id}); }
      }
    }

    // ---------- family programs ----------
    const fam = R.family, secMat = R.accent === 'white' ? R.main : R.accent;
    const garageB = bs.find(b => b.garage && b !== prim) || (prim.garage ? prim : null);
    let primFace = null;
    if (fam === 'frame' || fam === 'portal') {
      const plane = clamp(yMain - R.proj, 0, yMain);
      const deep = prim.yMax - plane <= 340 && !prim.guest;
      const z0 = fam === 'portal' && (prim.garage || prim.ex1 >= W || prim.ex0 === 0) ? 0 : zBase;
      const fr = frame(prim, upper ? z0 : 0, c.Z, {yF: deep ? plane : faceOf(prim, 35), lining: fam === 'portal' ? R.accent : (R.accent === 'wood' ? 'wood' : null)});
      primFace = fr.yF; guards(prim);
      // supports: carport canopy + side fin on the garage side when the frame stands over open space
      if (upper && prim.garage) {
        const gy = c.groundY(prim.x0, prim.x1);
        if (gy - fr.yF > 60) solid('v8-carport-canopy', fr.x0, fr.yF, f1.z - 45, fr.x1 - fr.x0, gy - fr.yF, 25, R.main);
        for (let x = fr.x0 + 60; x < fr.x1 - 60; x += 120) deco('v8-downlight', x, fr.yF + 50, f1.z - 47, 10, 10, 2, 'led');
      }
      if (R.fins !== 'none' || prim.garage) { if (prim.ex1 >= W) fin(1, fr.yF, 0, P + rise); else if (prim.ex0 === 0) fin(-1, fr.yF, 0, P + rise); if (R.fins === 'both') { if (prim.ex1 < W) fin(1, Math.min(fr.yF + 20, yMain), 0, P + 10); if (prim.ex0 > 0) fin(-1, Math.min(fr.yF + 20, yMain), 0, P + 10); } }
      // counter element: masonry spine/tower beside the frame, or clad box
      for (const b of others) {
        if (fam === 'portal' && R.spine) { // tower: the whole bay clad in masonry rising above the roof
          const yT = clamp(b.y - 20, 0, b.y), tw = Math.min(b.x1 - b.x0, Math.max(160, W * .34)), near = b.x0 >= prim.x1 ? b.x0 : b.x1 - tw, tx0 = near, tx1 = near + tw; solid('v8-tower', tx0, yT, zBase, tx1 - tx0, b.yMax - yT + 25, P + 70 - zBase, R.spine); solid('v8-spine-cap', tx0 - 3, yT - 3, P + 70, tx1 - tx0 + 6, 31, 6, 'white'); roles.push({bay: [tx0, tx1], role: 'tower', material: R.spine}); if (tw < b.x1 - b.x0 - 40) cladBox({...b, x0: b.x0 >= prim.x1 ? tx1 : b.x0, x1: b.x0 >= prim.x1 ? b.x1 : tx0}, zBase, c.Z, R.main === 'beige' ? 'beige' : R.main, Math.round(R.proj * .35));
        } else if (variant === 2 || !R.spine) cladBox(b, zBase, c.Z, secMat, Math.round(R.proj * .55));
        else { cladBox(b, zBase, c.Z, R.main === 'beige' ? 'beige' : R.main, Math.round(R.proj * .45));
          if (b.w > 380) { const z = solidIntervals(c, b.x0, b.x1, zBase, c.Z, 15).filter(([u, v]) => v - u >= 150).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
            if (z) { const yA = clamp(b.y - Math.round(R.proj * .45) - 12, 0, b.y); solid('v8-accent-panel', z[0], yA, zBase, Math.min(z[1] - z[0], 260), 14, c.Z + 30 - zBase, R.accent === 'wood' ? 'wood' : R.accent === 'white' ? 'travertine' : R.accent); roles.push({role: 'accent-panel', x: [r1(z[0]), r1(z[0] + Math.min(z[1] - z[0], 260))]}); } } }
      }
      // spine between frame and the next bay (or at the far plot edge when there is no neighbour)
      if (R.spine && fam === 'frame') {
        const nb = others.slice().sort((a, b) => Math.abs((a.x0 + a.x1) / 2 - (prim.x0 + prim.x1) / 2) - Math.abs((b.x0 + b.x1) / 2 - (prim.x0 + prim.x1) / 2))[0];
        const side = variant === 2 ? (prim.ex0 === 0 ? 1 : -1) * -1 : (nb ? Math.sign((nb.x0 + nb.x1) / 2 - (prim.x0 + prim.x1) / 2) : (prim.ex0 === 0 ? 1 : -1));
        const target = clamp(Math.round(W * .16), 70, 150);
        let x0, x1;
        if (side > 0) { x0 = (variant === 2 && !nb) ? W - target : prim.ex1 + T; x1 = x0 + target; } else { x1 = (variant === 2 && !nb) ? target : prim.ex0 - T; x0 = x1 - target; }
        const zone = solidIntervals(c, 0, W, zBase, P, 12, {mass: true}).filter(([a, b]) => b - a >= 50).map(([a, b]) => [Math.max(a, x0), Math.min(b, x1)]).filter(([a, b]) => b - a >= 50).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]
          || solidIntervals(c, 0, W, zBase, P, 12, {mass: true}).filter(([a, b]) => b - a >= 60).sort((a, b) => Math.abs((a[0] + a[1]) / 2 - (x0 + x1) / 2) - Math.abs((b[0] + b[1]) / 2 - (x0 + x1) / 2))[0];
        if (zone) { const [a, b2] = [zone[0], Math.min(zone[1], zone[0] + target)]; const fg = solidIntervals(c, a, b2, 0, zBase, 6).some(([u, v]) => u <= a + .5 && v >= b2 - .5);
          spine(a, b2, R.spine, Math.max(0, Math.min(primFace, ...others.map(o => o.y)) - 15), fg && upper); }
      }
      // screen inside the frame on solid wall, away from the spine
      if (R.screen) for (const l of prim.lv) { const free = solidIntervals(c, prim.x0, prim.x1, l.f.z, l.f.z + H - 30, 8).filter(([a, b]) => b - a >= 55).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
        if (free) { const w = Math.min(free[1] - free[0], 140); const x0 = mirror ? free[0] : free[1] - w; const onBal = prim.bal.some(x => x.f === l.f) && !wall; screen(x0, x0 + w, onBal ? primFace + 12 : l.s.y, l.f.z + (onBal ? 0 : 10), l.f.z + H - 30, R.screen); } }
      if (R.wood && R.screen !== 'wood') { const b = others[0]; if (b) for (const l of b.lv) { const free = solidIntervals(c, b.x0, b.x1, l.f.z, l.f.z + H, 10).filter(([u, v]) => v - u >= 45).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (free) woodPanel(free[0], Math.min(free[1], free[0] + 90), l.s.y - (R.spine ? 0 : 0), l.f.z + 20, l.f.z + H - 40); break; } }
    } else if (fam === 'box') {
      // the box goes on the strongest non-balcony bay; balcony bays get a light white frame + guards
      const order = cand.slice().sort((a, b) => (a.bal.length - b.bal.length) || (b.w - a.w)); const boxB = mirror && order[1] ? order[1] : order[0];
      const yB = cladBox(boxB, zBase, c.Z, secMat === R.main ? R.main : secMat, R.proj, {rise: 20});
      primFace = yB;
      for (const b of cand.filter(b => b !== boxB)) {
        if (b.bal.length && !wall) { frame(b, zBase, c.Z, {t: 22, yF: faceOf(b, 30)}); guards(b); }
        else if (R.accent === 'white') clad(b, zBase, c.Z, 'travertine'); else { const yW = clamp(b.y - 25, 0, b.y); solid('v8-box', b.x0, yW, zBase, b.x1 - b.x0, b.y - yW, c.Z - zBase, R.main); roles.push({bay: [b.x0, b.x1], role: 'white-box'}); }
      }
      // slats beside the window inside the box face
      for (const l of boxB.lv) { const free = solidIntervals(c, boxB.x0, boxB.x1, l.f.z, l.f.z + H, 6).filter(([u, v]) => v - u >= 50).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (free && R.screen) { const w = Math.min(120, free[1] - free[0]); screen(free[0] + (free[1] - free[0] - w) / 2, free[0] + (free[1] - free[0] + w) / 2, yB, l.f.z + 15, l.f.z + H - 35, R.screen); } }
      if (R.fins !== 'none') { if (R.fins !== 'left') fin(1, Math.max(0, yB - 15), 0, P + 20); fin(-1, Math.max(0, yB - 15), 0, P + 20); }
      if (R.spine && R.spine !== R.accent) { const z = solidIntervals(c, 0, W, zBase, c.Z, 12, {mass: true}).filter(([a, b]) => b - a >= 60).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (z) spine(z[0], Math.min(z[1], z[0] + 100), R.spine, Math.max(0, yB - 10), false); }
    } else if (fam === 'terrace') {
      // floor-by-floor cantilever bands that follow the real wall line, balconies wrapped, masonry core rising above
      for (const f of c.ups) { for (const b of cand) { const l = b.lv.find(l => l.f === f); if (!l) continue; const bal = b.bal.find(x => x.f === f);
        const yS = bal && !wall ? bal.b.y - 10 : clamp(l.s.y - Math.round(R.proj * .7), 0, l.s.y);
        solid('v8-floor-band', b.ex0, yS, f.z - 40, b.ex1 - b.ex0, l.s.y - yS, 40, R.main);
        if (R.wood && !bal) woodPanel(b.x0 + 10, b.x1 - 10, yS + 0.1, f.z - 40, f.z - 10); } }
      for (const b of cand) guards(b);
      const roofY = clamp(yMain - R.proj, 0, yMain);
      for (const b of cand) { const yo = clamp(b.y - Math.min(R.proj + 20, 130), 0, b.y); solid('v8-roof-overhang', b.ex0, yo, c.Z - 25, b.ex1 - b.ex0, b.yMax - yo + 30, 25, R.main);
        for (let x = b.ex0 + 50; x < b.ex1 - 40; x += 120) deco('v8-downlight', x, yo + 30, c.Z - 27, 10, 10, 2, 'led'); }
      primFace = roofY;
      if (R.spine) { const z = solidIntervals(c, 0, W, zBase, c.Z, 12, {mass: true}).filter(([a, b]) => b - a >= 60); const mid = W / 2; const pick = z.sort((a, b) => Math.abs((a[0] + a[1]) / 2 - (mirror ? W * .3 : mid)) - Math.abs((b[0] + b[1]) / 2 - (mirror ? W * .3 : mid)))[0];
        if (pick) { const w = Math.min(pick[1] - pick[0], clamp(W * .14, 60, 130)), x0 = clamp((pick[0] + pick[1]) / 2 - w / 2, pick[0], pick[1] - w); spine(x0, x0 + w, R.spine, Math.max(0, roofY - 5), false); } }
      if (R.fins === 'left' || R.fins === 'both') fin(-1, roofY, 0, P + 40); if (R.fins === 'both') fin(1, roofY, 0, P + 40);
      if (R.screen) { const b = others[0] || prim, l = b.lv[0]; const free = solidIntervals(c, b.x0, b.x1, l.f.z, l.f.z + H, 8).filter(([u, v]) => v - u >= 55)[0]; if (free) screen(free[0], Math.min(free[1], free[0] + 110), l.s.y, l.f.z, c.Z - 30, R.screen); }
    } else { // band
      const top = c.ups.at(-1), zT = top.z + H;
      const yC = clamp(yMain - R.proj, 0, yMain);
      solid('v8-floating-roof', 0, yC, zT - 25, W, yMain - yC + 30, 25, R.main);
      solid('v8-wood-fascia', 0, yC - 4, zT - 25, W, 4, 25, 'wood');
      for (let x = 60; x < W - 40; x += 110) deco('v8-downlight', x, yC + 35, zT - 27, 10, 10, 2, 'led');
      primFace = yC;
      for (const b of cand) clad(b, upper ? zBase : 0, zT - 25, R.accent);
      // stepped parapet: raised block with wood or travertine over the widest bay
      const wb = cand.slice().sort((a, b) => b.w - a.w)[mirror && cand[1] ? 1 : 0];
      solid('v8-crown-block', wb.x0 + wb.w * .15, wb.y + 40, c.Z, wb.w * .55, 170, P - c.Z + 55, R.main); if (R.wood) solid('v8-crown-wood', wb.x0 + wb.w * .15, wb.y + 35, P - 20, wb.w * .55, 5, 75, 'wood');
      if (upper) for (const f of c.ups.slice(0, -1)) solid('v8-floor-band', 0, clamp(yMain - 30, 0, yMain), f.z + H - 40, W, 30 + 25, 40, R.main);
      for (const b of cand) guards(b);
      if (R.fins !== 'none' && N === 1) { fin(-1, yC, 0, P + 20); fin(1, yC, 0, P + 20); }
    }

    // ---------- roof crown: step the plain parapets so the skyline is composed, not a flat line ----------
    if (R.crown === 'stepped' || R.crown === 'lip') { const plain = c.ups.at(-1).strips.filter(s => s.w > 60 && s.kind !== 'guest' && !parts.some(p => /frame-top|box-crown|tower/.test(p.kind) && ov(p.x, p.x + p.w, s.x, s.x + s.w)));
      plain.forEach((s, i) => { if (i % 2 === (mirror ? 1 : 0)) solid('v8-parapet-step', s.x, s.y, c.Z, s.w, 25, P - c.Z + 35, R.main); }); }

    // ---------- ground composition ----------
    const g0 = m.levels[0];
    // entrance: masonry/wood lining around the street door + canopy when nothing overhangs it
    for (const o of g0.openings.filter(o => o.kind === 'door' && c.paths.some(p => p.kind !== 'garage' && ov(o.x, o.x + o.w, p.x - 400, p.x + p.w + 400)))) {
      const s = g0.strips.find(s => o.x >= s.x - 1 && o.x + o.w <= s.x + s.w + 1); if (!s) continue;
      const x0 = Math.max(s.x, o.x - 55), x1 = Math.min(s.x + s.w, o.x + o.w + 55), zTop = upper ? f1.z - 45 : o.z + o.height + 45;
      solid('v8-entry-lining', x0, s.y - 6, 0, x1 - x0, 6, zTop, R.wood && fam !== 'box' ? 'wood' : (R.accent === 'wood' ? 'travertine' : R.accent));
      const over = parts.some(p => p.z > 200 && p.z < 330 && p.y <= s.y - 80 && ov(p.x, p.x + p.w, o.x, o.x + o.w));
      if (!over) solid('v8-entry-canopy', o.x - 45, Math.max(ft + 5, s.y - 110), o.z + o.height + 30, o.w + 90, Math.min(110, s.y - ft - 5), 16, R.main);
      for (const x of [o.x - 22, o.x + o.w + 12]) { deco('v8-wall-light', x, s.y - 8, o.z + 185, 10, 8, 24, 'dark'); deco('v8-wall-light-led', x + 2, s.y - 9, o.z + 185.5, 6, 1, 1.5, 'led'); }
      roles.push({role: 'entry', door: [o.x, o.w]});
    }
    // guest pod at the street line (ground only): clad as a plinth
    for (const s of g0.strips.filter(s => s.kind === 'guest')) solid('v8-plinth-clad', s.x - (s.x <= 25 ? s.x : 0), Math.max(0, s.y - 5), 0, s.w + (s.x <= 25 ? s.x : 0), 5, (m.guestRoofTop || 270), R.accent === 'wood' || R.accent === 'white' ? 'travertine' : R.accent);
    // ground walls under upper composition: white/beige plinth panel at the frontmost ground walls with lining in accent
    // fence: pilasters with lamps, solid walls lowered with coping, planters behind solid walls, patterned gates
    const lowFence = N === 1 || fam === 'band', fence = clone(m.fence), fh = lowFence ? 175 : 200, low = lowFence ? 105 : 130;
    fence.gates = fence.gates.map(g => ({...g, height: fh}));
    fence.walls = fence.walls.map(w => ({...w, height: w.w >= 100 ? low : fh, material: w.w >= 100 ? (R.family === 'band' || R.accent === 'brick' ? R.accent : (R.main === 'beige' ? 'beige' : R.accent === 'stone' ? 'stone' : 'travertine')) : (R.main === 'beige' ? 'beige' : 'white')}));
    for (const w of fence.walls) { deco('v8-coping', w.x - 2, -2, w.height, w.w + 4, w.h + 4, 5, R.main === 'beige' ? 'beige' : 'white'); }
    const piers = new Set();
    for (const gt of fence.gates) for (const x of [gt.x - 35, gt.x + gt.w]) if (x >= 0 && x + 35 <= W) piers.add(x);
    for (const x of piers) { solid('v8-pier', x, 0, 0, 35, 35, fh + 25, R.main === 'beige' ? 'beige' : 'white'); deco('v8-pier-lamp', x + 9, 9, fh + 25, 17, 17, 20, 'dark'); deco('v8-pier-lamp-led', x + 11, 7, fh + 25.5, 13, 1.5, 2, 'led'); }
    for (const gt of fence.gates) gate(gt);
    function gate(gt) {
      const x0 = gt.x, x1 = gt.x + gt.w, h = gt.height || fh, leaves = gt.kind === 'garage' ? 2 : 1, lw = (x1 - x0) / leaves, pat = R.gate;
      for (let k = 0; k < leaves; k++) { const a = x0 + k * lw + 1, b = a + lw - 2;
        func('v8-gate-frame', a, 1, 3, b - a, 5, 6, 'dark'); func('v8-gate-frame', a, 1, h - 6, b - a, 5, 6, 'dark'); func('v8-gate-frame', a, 1, 3, 6, 5, h - 3, 'dark'); func('v8-gate-frame', b - 6, 1, 3, 6, 5, h - 3, 'dark');
        if (pat === 'hslat') for (let z = 14; z < h - 10; z += 13) func('v8-gate-slat', a + 6, 2, z, b - a - 12, 3, 9, 'dark');
        else if (pat === 'vbar') for (let x = a + 14; x < b - 10; x += 11) func('v8-gate-bar', x, 2, 9, 3, 3, h - 15, 'dark');
        else if (pat === 'panel') { const zp = Math.round(h * .72); func('v8-gate-panel', a + 6, 2.5, 9, b - a - 12, 2, zp - 9, 'dark'); for (let z = 34; z < zp - 10; z += 34) func('v8-gate-groove', a + 6, 1.5, z, b - a - 12, 1, 2, 'gray'); for (let z = zp + 6; z < h - 10; z += 11) func('v8-gate-slat', a + 6, 2, z, b - a - 12, 3, 6, 'dark'); }
        else { // laser-cut geometric lattice: concentric rectangles per panel cell
          const cols = Math.max(1, Math.round((b - a - 12) / 38)), cw = (b - a - 12) / cols, rows = Math.max(3, Math.round((h - 15) / 38)), rh = (h - 15) / rows;
          for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx = a + 6 + i * cw, cz = 9 + j * rh; for (const [ins, t] of [[2, 2], [9, 2], [16, 2]]) { if (cw - 2 * ins < 6 || rh - 2 * ins < 6) continue;
            func('v8-gate-lattice', cx + ins, 2, cz + ins, cw - 2 * ins, 3, t, 'dark'); func('v8-gate-lattice', cx + ins, 2, cz + rh - ins - t, cw - 2 * ins, 3, t, 'dark'); func('v8-gate-lattice', cx + ins, 2, cz + ins, t, 3, rh - 2 * ins, 'dark'); func('v8-gate-lattice', cx + cw - ins - t, 2, cz + ins, t, 3, rh - 2 * ins, 'dark'); } } }
      }
    }
    // planters + plants only inside mapped outdoor rooms, never on a path or in front of a ground opening
    const fronts = (plan.rooms || []).filter(r => r.kind === 'front');
    const freeOf = e => !c.paths.some(p => B.hit(e, {...p, h: 260})) && !c.clear.some(q => B.hit(e, q)) && !c.mass.some(q => B.hit(e, q));
    for (const w of fence.walls.filter(w => w.w >= 100)) {
      for (const r of fronts) for (const t of O.tiles(r)) { const x = Math.max(t.x + 3, w.x + 6), X = Math.min(t.x + t.w - 3, w.x + w.w - 6), y = Math.max(t.y + 2, w.h + 2);
        if (X - x < 60 || y + 45 > t.y + t.h) continue; const pl = box('v8-planter', x, y, 0, X - x, 45, low - 25, R.main === 'beige' ? 'beige' : 'white'); if (!freeOf(pl)) continue;
        parts.push(pl); const n = Math.max(2, Math.floor((X - x) / 55)); for (let i = 0; i < n; i++) soft.push(box('v8-plant', x + 4 + i * (X - x - 8) / n, y + 5, low - 25, (X - x - 8) / n, 35, 55 + (i % 3) * 18, 'leaf', {plant: i % 4 === 3 ? 'flower' : 'shrub'}));
        // a palm or small tree where the yard is deep enough
        const yy = y + 60; if (yy + 70 < t.y + t.h && X - x > 90) { const tr = box('v8-plant', X - 80, yy, 0, 70, 70, upper ? 300 : 230, 'leaf', {plant: (x + y) % 2 ? 'palm' : 'tree'}); if (freeOf(tr) && !parts.some(p => B.hit(tr, p))) soft.push(tr); }
        break; }
    }
    // planter on top of the guest plinth, and balcony pots
    for (const s of g0.strips.filter(s => s.kind === 'guest')) { const pl = box('v8-plant', s.x + 8, s.y + 6, (m.guestRoofTop || 270), s.w - 16, 30, 45, 'leaf', {plant: 'shrub'}); soft.push(pl); }
    if (!wall) for (const f of c.ups) for (const x of f.balconies) { if (x.w < 140 || x.h < 70) continue; const px = x.x + x.w - 45; const pot = box('v8-plant', px, x.y + 12, f.z, 34, 34, 70, 'leaf', {plant: 'shrub', balcony: x.id}); if (!f.openings.some(o => ov(o.x - 20, o.x + o.w + 20, px, px + 34))) soft.push(pot); }

    // ---------- constraint solving (CSG) ----------
    const cutters = [...c.clear, ...c.walk, ...c.mass, ...c.paths.map(p => ({...p, y: Math.max(p.y, ft)}))];
    let sol = [];
    for (const e of parts) { let a = [e]; for (const q of cutters) a = a.flatMap(t => B.subtract(t, q)); sol.push(...a.filter(t => Math.min(t.w, t.d, t.h) >= 1.5)); }
    // ordered union: earlier = higher precedence material
    const prec = k => /spine|tower/.test(k) ? 0 : /frame/.test(k) ? 1 : /box/.test(k) ? 2 : /lip|cap|crown/.test(k) ? 3 : 4;
    sol.sort((a, b) => prec(a.kind) - prec(b.kind));
    sol = B.union(sol).filter(t => Math.min(t.w, t.d, t.h) >= 1.5);
    let softOK = soft.filter(e => !cutters.some(q => B.hit(e, q)) || /plant/.test(e.kind) && !c.clear.some(q => B.hit(e, q)) && !c.walk.some(q => B.hit(e, q)));
    const lost = new Set(soft.filter(e => e.group && !softOK.includes(e)).map(e => e.group)); softOK = softOK.filter(e => !e.group || !lost.has(e.group));
    const all = [...sol, ...softOK.filter(e => !sol.some(p => B.hit(e, p)) || /downlight|led|lamp|light/.test(e.kind)), ...fn]
      .filter(e => [e.x, e.y, e.z, e.w, e.d, e.h].every(Number.isFinite) && e.x >= -.01 && e.y >= -.01 && e.z >= -.01 && e.x + e.w <= W + .01 && e.y + e.d <= c.Lg + .01)
      .map(e => ({...e, x: r1(e.x), y: r1(e.y), z: r1(e.z), w: r1(e.w), d: r1(e.d), h: r1(e.h), id: 'V8-' + (++serial)}));
    notes.push('البروزات والإطارات والكسوة مقترحات معمارية تحتاج تدقيقاً إنشائياً (بلاطات ناتئة، إطارات، تثبيت الكسوة).');
    if (parts.some(p => p.kind === 'v8-carport-canopy')) notes.push('سقف الكراج المقترح غير مخصص للمشي ويقع تحت منسوب البلكونة بـ20 سم.');
    return {fence, parts: all, roles, notes, face: primFace};
  }

  /* ------------------------------------------------------------------------------------------
     Method 2 helper: bring recessed upper rooms forward to a common line (validated, reversible).   */
  function unifyFront(p, q) {
    let plan = q.plan, notes = [];
    if (!plan.levels?.length) return {plan, notes};
    for (let li = 0; li < plan.levels.length; li++) {
      const mdl = F.model(plan), f = mdl.levels[li + 1]; if (!f) continue;
      const main = f.strips.filter(s => s.w > 40 && s.kind !== 'guest'); if (main.length < 2) continue;
      const yMin = Math.min(...main.map(s => s.y));
      for (const s of main.filter(s => s.y - yMin > 60).sort((a, b) => b.w - a.w)) {
        const delta = Math.min(180, s.y - yMin - 25); if (delta < 30) continue;
        const lvl = plan.levels[li];
        const gs = WE.groups(lvl).filter(g => g.axis === 'h' && g.sides[0].at === s.y && g.rooms.some(id => OUT(lvl.rooms.find(r => r.id === id))) && g.rooms.some(id => { const r = lvl.rooms.find(r => r.id === id); return r && !OUT(r) && ov(r.x, r.x + r.w, s.x, s.x + s.w); }));
        if (!gs.length) continue;
        for (const d of [delta, Math.round(delta * .66), Math.round(delta * .4)]) {
          try {
            const a = WE.geometry(lvl, gs.map(g => g.id), {x: 0, y: -d}).plan; delete a.manualOrthogonal; delete a.pendingOpenings;
            for (const b of a.balconies || []) if (ov(b.x, b.x + b.w, s.x, s.x + s.w)) b.y -= d;
            if ((a.balconies || []).some(b => b.y < 30)) continue;
            const cand = clone(plan); cand.levels[li] = a;
            if (U.valid(cand) && U.preservesOpenings(p, cand) && E.validate(cand).ok && JSON.stringify(a.stair) === JSON.stringify(lvl.stair)) {
              plan = cand; notes.push(`الطابق ${li + 1}: تقديم جدار ${s.name || s.kind} ${d} سم نحو خط الواجهة المشترك (بروز فوق الفراغ الأمامي؛ يلزم تدقيق الجسور والبلاطة).`); break; }
          } catch (e) { /* proposal rejected by validation; plan stays as is */ }
        }
      }
    }
    return {plan, notes};
  }

  function prepare(p, id, mode = 'reference', allow = false, preserveDepth = false) {
    const s = get(id);
    let q;
    try { q = H47.prepare(p, 'v47-7453', mode, allow); } catch (e) { q = {plan: clone(p), source: JSON.stringify(p), changed: false, notes: [], want: mode === 'wall' ? 'none' : 'both'}; }
    q = {...q, notes: [...(q.notes || [])]};
    if (!preserveDepth && allow && mode !== 'wall') { const u = unifyFront(p, q); if (u.notes.length) { q.plan = u.plan; q.notes.push(...u.notes); } }
    q.changed = JSON.stringify(q.plan) !== JSON.stringify(p);
    if (!allow && q.changed) { q.plan = clone(p); q.changed = false; q.notes = []; }
    return {...q, style: s.id, v8: true};
  }

  function alternatives(p, id, want = 'both') {
    const s = get(id), m = F.model(p), out = [];
    for (let v = 0; v < 5; v++) {
      const r = compose(p, s.recipe, v, want);
      out.push({...m, composition: 'v8-' + s.family + '-' + s.ref + '-v' + v, finishes: {main: s.recipe.main, accent: s.recipe.main, slat: s.recipe.screen || 'dark', gate: 'dark'},
        unifiedMaterial: true, prototype149: true, modern159: true, modernV3: true, modernV4: true, modernV8: true, reviewCamera: true,
        wallAttached: want === 'none', roofParapet: m.roofParapet || 110, fence: r.fence, balconyParts: r.parts, decorativeProjections: [],
        lighting: {points: [], temperature: 3000}, referenceId: s.ref, referenceNotes: ['V8: ' + FAMILY[s.family] + ' — مستخلص من المرجع ' + s.ref + '، معاد حله على البلان الفعلي.', ...r.notes],
        referenceSimilarity: null, balconyCount: m.levels.flatMap(f => f.balconies).length,
        v8: {family: s.family, ref: s.ref, variant: v, roles: r.roles, analysis: s.analysis}, optimization: {engine: 'V8 composer', variant: v}});
    }
    return out;
  }
  const build = (p, id, want = 'both', variant = 0) => alternatives(p, id, want)[variant];
  const api = {styles, get, prepare, alternatives, build, compose, unifyFront, REFS, FAMILY, bays, context};
  if (node) module.exports = api; else root.HouseFacadeComposerV8 = api;
})(globalThis);
