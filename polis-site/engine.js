/* Motor 3D do POLIS — porte do init3D/loop/cfg do deck "Interactive 3D POLIS Presentation".
   Mesma cena (anéis-fita com morph, núcleo, rede de 72 nós em 4 layouts, lacuna, conectores, cidade com
   prédios/vias/orla/mar/corredor/240 carros, plenário com 5 bancadas/telão/tribuna/mão levantada),
   mesmos 31 estados. O que muda: a rolagem escolhe o passo (nada de clique/teclado global), a paleta é
   a da Palantir lida dos tokens CSS, o canvas segue o tamanho do contêiner, e o celular é o HTML real
   da página (a câmera se ajusta a ele, e não o contrário). */
function polisEngine(T, opts) {
  const PI = Math.PI, TAU = PI * 2;
  const cs = getComputedStyle(document.documentElement), tok = n => cs.getPropertyValue(n).trim();
  const P = { black: tok('--p-black'), ink: tok('--p-graphite'), ink2: tok('--p-graphite-2'), g900: tok('--p-grey-900'), g700: tok('--p-grey-700'),
    g500: tok('--p-grey-500'), g400: tok('--p-grey-400'), g300: tok('--p-grey-300'), g200: tok('--p-grey-200'), white: tok('--p-white') };
  const RB = [
    { r: .72, w: .045, arc: .86, start: .10, spin: .06, color: P.white },
    { r: 1.3, w: .05, arc: .78, start: .30, spin: .035, color: P.g300 },
    { r: 1.8, w: .05, arc: .72, start: .62, spin: -.028, color: P.g500 },
    { r: 2.3, w: .05, arc: .80, start: .05, spin: .022, color: P.g400 },
    { r: 2.8, w: .05, arc: .68, start: .45, spin: -.018, color: P.g700 },
    { r: 3.35, w: .022, arc: .9, start: .2, spin: .01, color: P.g900 },
    { r: 3.85, w: .016, arc: .6, start: .7, spin: -.008, color: P.g900 }];
  const TILT = [[0, 0], [.38, -.22], [-.28, .42], [.55, .18], [-.46, -.34], [.12, .22], [-.18, -.1]];
  const LABELS = [
    { id: 'core', text: 'Decisão política', strong: 1 }, { id: 'social', text: 'Social' }, { id: 'econ', text: 'Econômica' }, { id: 'env', text: 'Ambiental' }, { id: 'legal', text: 'Jurídica' },
    { id: 'mit', text: 'MIT' }, { id: 'uk', text: 'Reino Unido' }, { id: 'nl', text: 'Países Baixos' },
    { id: 'sci', text: 'Análise científica' }, { id: 'parl', text: 'Decisão parlamentar', strong: 1 }, { id: 'gap', text: 'Lacuna de acesso' },
    { id: 'traffic', text: 'Trânsito' }, { id: 'orla', text: 'Orla de Santos' }, { id: 'infra', text: 'Novo corredor', strong: 1 },
    { id: 'seat', text: 'Vereadora pede a palavra', strong: 1 }];
  const HL = [5, 23, 41], NN = 72, CARS = 240, SEG = 160;
  const TIER_R = k => 2.3 + (k - 1) * .55, TIER_Y = k => (k - 1) * .24;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const clone = o => JSON.parse(JSON.stringify(o));
  function lerpObj(c, t, k) { for (const key in t) { const v = t[key]; if (typeof v === 'number') c[key] += (v - c[key]) * k; else if (v && typeof v === 'object') lerpObj(c[key], v, k); } }
  function rrSetup(w, h, rad) {
    const hw = w / 2, hh = h / 2, ix = hw - rad, iy = hh - rad, al = rad * PI / 2;
    const L = (x0, y0, x1, y1, nx, ny) => ({ t: 0, x0, y0, x1, y1, nx, ny, len: Math.hypot(x1 - x0, y1 - y0) });
    const A = (cx, cy, a0) => ({ t: 1, cx, cy, a0, len: al });
    const segs = [L(hw, 0, hw, iy, 1, 0), A(ix, iy, 0), L(ix, hh, -ix, hh, 0, 1), A(-ix, iy, PI / 2), L(-hw, iy, -hw, -iy, -1, 0), A(-ix, -iy, PI), L(-ix, -hh, ix, -hh, 0, -1), A(ix, -iy, 3 * PI / 2), L(hw, -iy, hw, 0, 1, 0)];
    let tot = 0; segs.forEach(s => tot += s.len);
    return { segs, tot, rad };
  }
  function rrEval(S, t, o) {
    let d = t * S.tot;
    for (const s of S.segs) {
      if (d <= s.len || s === S.segs[S.segs.length - 1]) {
        const f = s.len ? Math.min(1, d / s.len) : 0;
        if (s.t === 0) { o[0] = s.x0 + (s.x1 - s.x0) * f; o[1] = s.y0 + (s.y1 - s.y0) * f; o[2] = s.nx; o[3] = s.ny; }
        else { const a = s.a0 + f * PI / 2; o[0] = s.cx + S.rad * Math.cos(a); o[1] = s.cy + S.rad * Math.sin(a); o[2] = Math.cos(a); o[3] = Math.sin(a); }
        return o;
      }
      d -= s.len;
    }
    return o;
  }
  // ---- os 31 estados, como no deck ----
  function cfg(id, st) {
    const c = {
      cam: { px: 0, py: .3, pz: 9.5, lx: -2.2, ly: 0, lz: 0 },
      rings: RB.map(b => ({ op: 0, r: b.r, w: b.w, arc: b.arc, start: b.start, rx: 0, ry: 0, px: 0, py: 0, pz: 0, morph: 0, pw: 2, ph: 4.2, rad: .26, spin: b.spin })),
      core: { op: 0, s: 1, px: 0, py: 0 }, nodes: { op: 0, links: 0, hl: 0, gap: 0 }, conn: 0,
      city: { build: 0, traffic: 0, water: 0, orla: 0, infra: 0 }, ch: { build: 0, hl: 0, hand: 0, screen: 0 }, phone: 0, lb: {}
    };
    LABELS.forEach(l => c.lb[l.id] = 0);
    let mode = 'center', lock = false;
    const R = c.rings, tilt = (k, m) => { R[k].rx = TILT[k][0] * m; R[k].ry = TILT[k][1] * m; };
    const cam = a => Object.assign(c.cam, { px: a[0], py: a[1], pz: a[2], lx: a[3], ly: a[4], lz: a[5] });
    const S = id[0], sub = id.charCodeAt(1) - 97;
    const phoneRings = () => { R.forEach((r, k) => { r.op = k >= 5 ? .7 : 1; r.r = .55 + k * .36; r.arc = 1; r.spin = 0; r.morph = 1; r.pw = 2 + k * .08; r.ph = 4.2 + k * .08; r.rad = .26 + k * .04; r.w = k === 0 ? .03 : .025; }); lock = true; };
    if (S === '1') {
      c.core.op = 1; R[0].op = 1; R[5].op = .22; R[6].op = .16; tilt(5, 1); tilt(6, 1);
      for (let k = 1; k <= 4; k++) { const on = k <= 2 ? sub >= k : sub >= 3; if (on) { R[k].op = 1; tilt(k, sub === 4 ? 1.7 : 1); } else { R[k].r *= .35; R[k].arc = .1; } }
      if (sub === 4) { R.forEach(r => r.spin *= 2.2); c.conn = .5; tilt(5, 1.6); tilt(6, 1.6); }
      c.lb.core = 1; if (sub >= 1) c.lb.social = 1; if (sub >= 2) c.lb.econ = 1; if (sub >= 3) { c.lb.env = 1; c.lb.legal = 1; }
      cam([[0, .2, 9.5, -2.2, 0, 0], [1.4, 1.1, 8.8, -2, 0, 0], [-1.2, 1.7, 9, -2, 0, 0], [2.2, 2.4, 10.2, -2.1, 0, 0], [5.2, 3.2, 9, -1.9, 0, 0]][sub]);
    } else if (S === '2') {
      R.forEach((r, k) => { r.op = k === 0 ? .45 : .13; r.r *= 1.45; tilt(k, 1.4); r.spin *= 1.6; });
      c.core.op = .95; c.core.s = .75; mode = 'network'; c.nodes.op = 1; c.nodes.links = sub === 0 ? .55 : .38;
      if (sub === 3) { c.nodes.hl = 1; c.lb.mit = c.lb.uk = c.lb.nl = 1; }
      if (sub === 4) { mode = 'gap'; R.forEach(r => r.op = 0); c.core.px = 3.6; c.core.s = .6; c.nodes.gap = 1; c.lb.sci = c.lb.parl = c.lb.gap = 1; }
      cam([[0, 1.2, 11, -2.2, 0, 0], [3.6, 2.2, 10, -1.8, 0, 0], [-3.2, .9, 10.5, -2.2, 0, 0], [0, 3.6, 10.5, -2.3, 0, 0], [0, .6, 12.5, -1.3, 0, 0]][sub]);
    } else if (S === '3') {
      R.forEach((r, k) => { r.op = k === 0 ? 0 : .16; r.rx = -PI / 2; r.ry = 0; r.r = 7 + k * .42; r.py = .03; r.w = .05; r.spin *= .5; });
      mode = 'grid'; c.nodes.op = sub === 0 ? .9 : .3;
      c.city.build = 1; c.city.water = sub >= 2 ? 1 : .45; c.city.orla = sub >= 2 ? 1 : 0;
      c.city.traffic = [0, .55, .38, .5, 0][sub]; if (sub === 3) c.city.infra = 1;
      if (sub === 4) { const a = st.a / 100; c.city.traffic = st.scn === 'A' ? clamp(.95 - a * .45, .1, 1) : clamp(.72 - a * .55, .1, 1); c.city.infra = st.scn === 'B' ? 1 : 0; }
      if (sub === 1) c.lb.traffic = 1; if (sub === 2) c.lb.orla = 1; if (sub === 3) c.lb.infra = 1;
      cam([[0, 10, 13, -2.5, 0, 1], [5, 3.2, 6.5, .5, 0, .5], [9, 3.4, 13, 0, .6, 5.2], [-7, 6, 7.5, .5, 0, 0], [0, 12.5, 10.5, 0, 0, 1.4]][sub]);
    } else if (S === '4') {
      if (sub === 0) { R.forEach((r, k) => { r.op = k >= 5 ? .7 : 1; r.r = .55 + k * .36; r.w = .04; r.arc = 1; r.spin = 0; }); lock = true; c.core.op = 1; c.core.s = .55; cam([0, 0, 14.5, 0, 0, 0]); }
      else { phoneRings(); cam(sub === 1 ? [0, 0, 9.5, 0, 0, 0] : [0, 0, 7.5, 0, 0, 0]); if (sub === 2) c.phone = 1; }
    } else if (S === '5') {
      phoneRings(); R.forEach((r, k) => r.op = .42 - k * .04); c.phone = 1; cam([0, 0, 7.5, -1.7, 0, 0]);
    } else if (S === '6') {
      R.forEach(r => { r.rx = -PI / 2; r.ry = 0; r.start = .5; r.arc = .5; r.w = .035; r.op = .8; r.spin = 0; });
      lock = true; R[0].r = 1.2; R[0].py = .02; R[0].op = .9;
      for (let k = 1; k <= 5; k++) { R[k].r = TIER_R(k); R[k].py = TIER_Y(k); }
      R[6].r = 5; R[6].py = 1.25; R[6].op = .35;
      c.ch.build = 1; if (sub >= 1) { c.ch.hl = 1; c.ch.hand = 1; } if (sub === 1) c.lb.seat = 1; if (sub === 2) c.ch.screen = 1;
      cam([[0, 5.6, 10.5, 0, .6, -.4], [5.4, 2.6, 5.8, 1.4, .6, 1.6], [-1.4, 1.9, 4.7, -1.4, 1.9, -3.4]][sub]);
    } else if (S === '7') {
      c.core.op = 1;
      if (sub === 0) { R.forEach((r, k) => { r.op = k >= 5 ? .4 : 1; tilt(k, 1.3); r.px = 4; r.spin *= 1.4; }); c.core.px = 4; c.core.s = .9; }
      if (sub === 1) { R.forEach((r, k) => { r.op = k >= 5 ? .3 : .85; tilt(k, 1.3); r.px = 4.6; r.py = 1.9; r.r *= .62; r.w *= .8; }); c.core.px = 4.6; c.core.py = 1.9; c.core.s = .6; }
      if (sub === 2) { R.forEach((r, k) => { r.op = k >= 5 ? .5 : 1; tilt(k, .4); r.px = 3.6; r.spin *= .8; }); c.core.px = 3.6; c.core.s = .9; }
      cam(sub === 2 ? [0, 0, 10, 0, 0, 0] : [0, 0, 11, 0, 0, 0]);
    }
    return { c, mode, lock };
  }

  // ---- cena ----
  const g = {};
  g.renderer = new T.WebGLRenderer({ antialias: true });
  g.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  g.renderer.setClearColor(P.black);
  const canvas = g.renderer.domElement; canvas.setAttribute('aria-hidden', 'true');
  const scene = g.scene = new T.Scene(); scene.fog = new T.Fog(P.black, 16, 42);
  g.cam = new T.PerspectiveCamera(40, 16 / 9, .1, 120);
  scene.add(new T.AmbientLight(0xffffff, .5));
  scene.add(new T.HemisphereLight(P.g300, P.black, .35));
  const dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(6, 10, 8); scene.add(dl);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.rings = RB.map(b => {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
    const idx = []; for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: b.color, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    m.frustumCulled = false; scene.add(m); return m;
  });
  const spinT = RB.map(() => 0);
  g.core = new T.Mesh(new T.SphereGeometry(.3, 40, 40), new T.MeshStandardMaterial({ color: P.white, emissive: P.white, emissiveIntensity: .35, roughness: .45, transparent: true }));
  scene.add(g.core);
  const lay = g.lay = { center: [], network: [], gap: [], grid: [] };
  const sph = r => { const u = rnd(), v = rnd(), rr = r * Math.cbrt(rnd()), th = TAU * u, ph = Math.acos(2 * v - 1); return [rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)]; };
  for (let i = 0; i < NN; i++) {
    lay.center.push([0, 0, 0]);
    const p = sph(1); const rr = 1.3 + 2.2 * Math.hypot(p[0], p[1], p[2]); const l = Math.hypot(p[0], p[1], p[2]) || 1;
    lay.network.push([p[0] / l * rr * 1.25, p[1] / l * rr * .8, p[2] / l * rr]);
    const q = sph(i < 60 ? 1.8 : .6); lay.gap.push(i < 60 ? [q[0] - 3.6, q[1] * .9, q[2]] : [q[0] + 3.6, q[1], q[2]]);
    const id = (i * 7) % 100; lay.grid.push([-6.3 + 1.4 * (id % 10), .05, -6.3 + 1.4 * Math.floor(id / 10)]);
  }
  g.npos = lay.center.map(p => new T.Vector3(p[0], p[1], p[2]));
  g.nodes = new T.InstancedMesh(new T.SphereGeometry(.07, 12, 12), new T.MeshBasicMaterial({ color: P.white, transparent: true, opacity: 0 }), NN);
  const cPale = new T.Color(P.g300), cHi = new T.Color(P.white), cGrp = new T.Color(P.g500);
  for (let i = 0; i < NN; i++) g.nodes.setColorAt(i, HL.includes(i) ? cHi : (i >= 60 ? cHi : cPale));
  g.nodes.frustumCulled = false; scene.add(g.nodes);
  const pairs = []; for (let i = 0; i < NN; i++) { const grp = i < 60; const d = []; for (let j = 0; j < NN; j++) if (j !== i && (j < 60) === grp) { const a = lay.network[i], b = lay.network[j]; d.push([j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2]); } d.sort((x, y) => x[1] - y[1]); d.slice(0, 2).forEach(x => pairs.push([i, x[0]])); }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(pairs.length * 6), 3));
  g.links = new T.LineSegments(lg, new T.LineBasicMaterial({ color: P.g700, transparent: true, opacity: 0 })); g.links.frustumCulled = false; scene.add(g.links);
  g.gapLine = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.6, 0, 0), new T.Vector3(3.0, 0, 0)]), new T.LineDashedMaterial({ color: P.g300, dashSize: .18, gapSize: .14, transparent: true, opacity: 0 }));
  g.gapLine.computeLineDistances(); scene.add(g.gapLine);
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(new Float32Array(8 * 6), 3));
  g.conn = new T.LineSegments(cg, new T.LineBasicMaterial({ color: P.g300, transparent: true, opacity: 0 })); g.conn.frustumCulled = false; scene.add(g.conn);
  // cidade
  const city = g.city = new T.Group(); scene.add(city);
  g.ground = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshStandardMaterial({ color: P.ink, roughness: 1, transparent: true, opacity: 0 })); g.ground.rotation.x = -PI / 2; g.ground.position.y = -.01; city.add(g.ground);
  const rl = []; for (let m = 0; m < 10; m++) { const c = -6.3 + 1.4 * m; rl.push(new T.Vector3(-6.3, .01, c), new T.Vector3(6.3, .01, c), new T.Vector3(c, .01, -6.3), new T.Vector3(c, .01, 6.3)); }
  g.roads = new T.LineSegments(new T.BufferGeometry().setFromPoints(rl), new T.LineBasicMaterial({ color: P.g700, transparent: true, opacity: 0 })); city.add(g.roads);
  const bg = new T.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0);
  g.bdata = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) for (let s = 0; s < 4; s++) {
    const x = (i - 4) * 1.4 + (s % 2 ? .25 : -.25), z = (j - 4) * 1.4 + (s < 2 ? .25 : -.25), d = Math.hypot(x, z);
    g.bdata.push({ x, z, d, h: .15 + rnd() * .6 + Math.max(0, 1 - d / 7) * .7, beach: j === 8 && s < 2 });
  }
  g.blds = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: P.white, roughness: .85, metalness: .1 }), g.bdata.length);
  const cb1 = new T.Color(P.g900), cb2 = new T.Color(P.g500);
  g.bdata.forEach((b, i) => g.blds.setColorAt(i, b.beach ? cb2 : cb1)); g.blds.frustumCulled = false; city.add(g.blds);
  g.beach = new T.Mesh(new T.PlaneGeometry(13, .8), new T.MeshBasicMaterial({ color: P.g400, transparent: true, opacity: 0 })); g.beach.rotation.x = -PI / 2; g.beach.position.set(0, .005, 6.75); city.add(g.beach);
  g.water = new T.Mesh(new T.PlaneGeometry(40, 16), new T.MeshStandardMaterial({ color: P.g700, roughness: .3, metalness: .4, transparent: true, opacity: 0 })); g.water.rotation.x = -PI / 2; g.water.position.set(0, -.02, 15.15); city.add(g.water);
  g.shore = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-20, .01, 7.15), new T.Vector3(20, .01, 7.15)]), new T.LineBasicMaterial({ color: P.g300, transparent: true, opacity: 0 })); city.add(g.shore);
  const ig = new T.BoxGeometry(.16, .1, 1); ig.translate(0, 0, -.5);
  g.infra = new T.Mesh(ig, new T.MeshStandardMaterial({ color: P.white, emissive: P.white, emissiveIntensity: .6 })); g.infra.position.set(.7, .2, 6.3); city.add(g.infra);
  g.cdata = []; for (let i = 0; i < CARS; i++) { const dir = rnd() < .5 ? 1 : -1; g.cdata.push({ ax: rnd() < .5 ? 0 : 1, c: -6.3 + 1.4 * Math.floor(rnd() * 10), lane: .09 * dir, dir, u: rnd() * 12.6, sp: .9 + rnd() * .6 }); }
  g.cars = new T.InstancedMesh(new T.BoxGeometry(.15, .07, .08), new T.MeshBasicMaterial({ color: P.white }), CARS);
  const cFlow = new T.Color(P.g700), cJam = new T.Color(P.white);
  for (let i = 0; i < CARS; i++) g.cars.setColorAt(i, cFlow); g.cars.frustumCulled = false; city.add(g.cars); g.lastCong = -1;
  // plenário
  const ch = g.chamber = new T.Group(); scene.add(ch);
  g.sdata = []; let best = 1e9;
  for (let k = 1; k <= 5; k++) { const n = 12 + (k - 1) * 3, r = TIER_R(k) - .22; for (let s = 0; s < n; s++) { const a = PI + .18 + (PI - .36) * s / (n - 1); const sd = { x: r * Math.cos(a), z: -r * Math.sin(a), y: TIER_Y(k), ry: -a - PI / 2, k }; g.sdata.push(sd); if (k === 3) { const dd = Math.abs(a - 1.72 * PI); if (dd < best) { best = dd; g.hlSeat = g.sdata.length - 1; } } } }
  const sg = new T.BoxGeometry(.2, .16, .18); sg.translate(0, .08, 0);
  g.seats = new T.InstancedMesh(sg, new T.MeshStandardMaterial({ color: P.white, roughness: .8 }), g.sdata.length);
  const cSeat = new T.Color(P.g900); g.sdata.forEach((s, i) => g.seats.setColorAt(i, cSeat)); g.seats.frustumCulled = false; ch.add(g.seats);
  // telão: textura desenhada com o conteúdo da sessão
  const tex = document.createElement('canvas'); tex.width = 1200; tex.height = 676;
  g.texture = new T.CanvasTexture(tex);
  g.screen = new T.Mesh(new T.PlaneGeometry(4.4, 2.48), new T.MeshBasicMaterial({ map: g.texture, transparent: true, opacity: 0 })); g.screen.position.set(0, 1.9, -3.4); ch.add(g.screen);
  g.frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(4.55, 2.63)), new T.LineBasicMaterial({ color: P.g500, transparent: true, opacity: 0 })); g.frame.position.set(0, 1.9, -3.41); ch.add(g.frame);
  g.podium = new T.Mesh(new T.BoxGeometry(1.4, .5, .5), new T.MeshStandardMaterial({ color: P.g900, transparent: true, opacity: 0 })); g.podium.position.set(0, .25, -1.7); ch.add(g.podium);
  const hg = new T.BoxGeometry(.05, 1, .05); hg.translate(0, .5, 0);
  g.hand = new T.Mesh(hg, new T.MeshBasicMaterial({ color: P.white })); const hs = g.sdata[g.hlSeat]; g.hand.position.set(hs.x + .06, hs.y + .16, hs.z); ch.add(g.hand);

  function drawScreen(sim) {
    const x = tex.getContext('2d'), sans = tok('--font-sans'), mono = tok('--font-mono'), W = 1200;
    x.fillStyle = P.ink; x.fillRect(0, 0, W, 676);
    x.fillStyle = P.white; x.font = '600 34px ' + sans; x.fillText('POLIS', 60, 76);
    x.fillStyle = P.g500; x.font = '400 22px ' + mono; x.fillText('SESSÃO ORDINÁRIA · PROPOSIÇÃO ILUSTRATIVA · MOBILIDADE URBANA', 60, 130);
    x.fillStyle = P.white; x.font = '600 50px ' + sans; x.fillText('Faixa exclusiva de ônibus na avenida da orla', 60, 200);
    x.strokeStyle = P.g700; x.lineWidth = 2; x.beginPath(); x.moveTo(60, 236); x.lineTo(1140, 236); x.stroke();
    x.fillStyle = P.g300; x.font = '400 22px ' + mono; x.fillText('CENÁRIOS · PROJEÇÃO', 60, 284);
    const s = opts.series, Y = v => 520 - (v - 85) / 50 * 200, X = t => 60 + t * 48;
    ['A', 'B'].forEach(k => { const d = s(k, sim.a); x.beginPath(); d.forEach((p, t) => t ? x.lineTo(X(t), Y(p.hi)) : x.moveTo(X(t), Y(p.hi))); d.slice().reverse().forEach((p, i) => x.lineTo(X(10 - i), Y(p.lo))); x.closePath(); x.globalAlpha = k === 'A' ? .25 : .22; x.fillStyle = k === 'A' ? P.g500 : P.white; x.fill(); x.globalAlpha = 1;
      x.beginPath(); d.forEach((p, t) => t ? x.lineTo(X(t), Y(p.m)) : x.moveTo(X(t), Y(p.m))); x.setLineDash(k === 'A' ? [10, 8] : []); x.strokeStyle = k === 'A' ? P.g500 : P.white; x.lineWidth = k === 'A' ? 3 : 5; x.stroke(); x.setLineDash([]); });
    x.fillStyle = P.g300; x.font = '500 22px ' + mono; x.fillText('A: ' + opts.rangeTxt('A', sim.a), 60, 572); x.fillStyle = P.white; x.fillText('B: ' + opts.rangeTxt('B', sim.a), 60, 604);
    x.fillStyle = P.g300; x.font = '400 22px ' + mono; x.fillText('EVIDÊNCIAS', 680, 284); x.fillText('COMPARAÇÃO INTERNACIONAL', 680, 440);
    x.fillStyle = P.white; x.font = '400 28px ' + sans;
    [['A favor', '3'], ['Contra', '2']].forEach((r, i) => { x.fillText(r[0], 680, 330 + i * 40); x.fillText(r[1], 1110, 330 + i * 40); });
    [['Cidade A', '−9%'], ['Cidade B', '−4%'], ['Cidade C', 'n.d.']].forEach((r, i) => { x.fillText(r[0], 680, 486 + i * 40); x.fillText(r[1], 1080, 486 + i * 40); });
    x.fillStyle = P.g500; x.font = '400 19px ' + sans; x.fillText('O POLIS apoia a compreensão e a avaliação de decisões públicas. Não determina o voto, não substitui o agente público e não garante resultados.', 60, 650);
    g.texture.needsUpdate = true;
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => drawScreen(opts.sim()));

  // ---- estado ----
  let step = '1a', cur, tgt, mode, lock;
  const set = (id, first) => { const r = cfg(id, opts.sim()); tgt = r.c; mode = r.mode; lock = r.lock; if (first) { cur = clone(r.c); lay[mode].forEach((p, i) => g.npos[i].set(p[0], p[1], p[2])); } };
  set(step, true);
  g.dummy = new T.Object3D(); g.v = new T.Vector3(); g.tmp = [0, 0, 0, 0]; g.anc = Array.from({ length: 5 }, () => new T.Vector3()); g.lookV = new T.Vector3();
  function ringPoint(p, t, o) {
    const a = TAU * t; let x = p.r * Math.cos(a), y = p.r * Math.sin(a), nx = Math.cos(a), ny = Math.sin(a);
    if (p.morph > .001) { const S = p._S || rrSetup(p.pw, p.ph, p.rad); rrEval(S, ((t % 1) + 1) % 1, g.tmp); const m = p.morph, q = g.tmp; x += (q[0] - x) * m; y += (q[1] - y) * m; nx += (q[2] - nx) * m; ny += (q[3] - ny) * m; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; }
    o[0] = x; o[1] = y; o[2] = nx; o[3] = ny; return o;
  }
  // rótulos HTML (chip opaco, nunca texto solto sobre a cena)
  const layer = document.createElement('div'); layer.className = 'lbls'; layer.setAttribute('aria-hidden', 'true');
  const lblEls = {}; LABELS.forEach(l => { const e = document.createElement('span'); e.className = 'lbl' + (l.strong ? ' strong' : ''); e.textContent = l.text; layer.appendChild(e); lblEls[l.id] = e; });

  let host = null, W = 1, H = 1, mobile = false, mx = 0, my = 0, last = 0, TT = 0, running = false, raf = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const ro = new ResizeObserver(() => size());
  function size() { if (!host) return; W = host.clientWidth || 1; H = host.clientHeight || 1; g.renderer.setSize(W, H, false); g.cam.aspect = W / H; g.cam.updateProjectionMatrix(); }

  function frame(now) {
    const still = !!(opts.still && opts.still());
    const dt = still ? 0 : (last ? Math.min(.05, (now - last) / 1000) : .016); last = now; TT += dt;
    const kk = still ? 1 : 1 - Math.exp(-dt * 2.4), kc = still ? 1 : 1 - Math.exp(-dt * 1.7), d = g.dummy, o = [0, 0, 0, 0];
    // câmera: ajuste de enquadramento ao contêiner (mobile centraliza; produto casa com o celular HTML)
    const tc = Object.assign({}, tgt.cam);
    if (mobile && tc.lx < -1 && step[0] !== '5') { const s = -tc.lx; tc.px += s; tc.lx += s; }
    if (mobile && step[0] === '7') { const ox = tgt.core.px, oy = tgt.core.py; tc.px += ox; tc.lx += ox; tc.py += oy; tc.ly += oy; }
    if (mobile) { const f = 1.25; tc.px = tc.lx + (tc.px - tc.lx) * f; tc.py = tc.ly + (tc.py - tc.ly) * f; tc.pz = tc.lz + (tc.pz - tc.lz) * f; }
    const ph = opts.phoneRect && tgt.phone > .5 && !mobile ? opts.phoneRect() : null;
    let snap = false;
    if (ph && ph.h > 50) {
      const visH = 4.2 * H / ph.h, dist = visH / (2 * Math.tan(20 * PI / 180)), visW = visH * W / H;
      const lx = -((ph.cx - W / 2) / W) * visW, ly = ((ph.cy - H / 2) / H) * visH;
      Object.assign(tc, { px: lx, py: ly, pz: dist, lx, ly, lz: 0 });
      snap = cur.phone > .9;
    }
    lerpObj(cur.cam, tc, snap ? 1 : kc);
    lerpObj(cur.rings, tgt.rings, kk); lerpObj(cur.core, tgt.core, kk); lerpObj(cur.nodes, tgt.nodes, kk);
    lerpObj(cur.city, tgt.city, still ? 1 : kk * .8); lerpObj(cur.ch, tgt.ch, still ? 1 : kk * .8); lerpObj(cur.lb, tgt.lb, still ? 1 : 1 - Math.exp(-dt * 4));
    cur.conn += (tgt.conn - cur.conn) * kk; cur.phone += (tgt.phone - cur.phone) * (still ? 1 : 1 - Math.exp(-dt * 3));
    cur.rings.forEach((p, k) => {
      const m = g.rings[k];
      if (lock) spinT[k] += (Math.round(spinT[k]) - spinT[k]) * kk; else spinT[k] += p.spin * dt;
      m.visible = p.op > .004; if (!m.visible) return;
      m.material.opacity = p.op; m.position.set(p.px, p.py, p.pz); m.rotation.set(p.rx, p.ry, 0);
      p._S = p.morph > .001 ? rrSetup(p.pw, p.ph, p.rad) : null;
      const a = m.geometry.attributes.position.array, hw = p.w / 2;
      for (let i = 0; i <= SEG; i++) { ringPoint(p, p.start + spinT[k] + p.arc * i / SEG, o); a[i * 6] = o[0] - o[2] * hw; a[i * 6 + 1] = o[1] - o[3] * hw; a[i * 6 + 2] = 0; a[i * 6 + 3] = o[0] + o[2] * hw; a[i * 6 + 4] = o[1] + o[3] * hw; a[i * 6 + 5] = 0; }
      m.geometry.attributes.position.needsUpdate = true;
    });
    g.core.visible = cur.core.op > .004; g.core.material.opacity = cur.core.op; g.core.scale.setScalar(Math.max(.001, cur.core.s * (1 + .04 * Math.sin(TT * 2)))); g.core.position.set(cur.core.px, cur.core.py, 0);
    const L = lay[mode];
    g.nodes.visible = cur.nodes.op > .004; g.nodes.material.opacity = cur.nodes.op;
    for (let i = 0; i < NN; i++) {
      const Pp = g.npos[i], Q = L[i], ki = kk * (.55 + .45 * ((i * 37) % 11) / 10);
      Pp.x += (Q[0] - Pp.x) * ki; Pp.y += (Q[1] - Pp.y) * ki; Pp.z += (Q[2] - Pp.z) * ki;
      let s = (mode === 'grid' ? .6 : 1) * Math.min(1, cur.nodes.op * 2); if (HL.includes(i)) s *= 1 + 1.6 * cur.nodes.hl;
      d.position.copy(Pp); d.rotation.set(0, 0, 0); d.scale.setScalar(Math.max(s, 1e-4)); d.updateMatrix(); g.nodes.setMatrixAt(i, d.matrix);
    }
    g.nodes.instanceMatrix.needsUpdate = true;
    g.links.visible = cur.nodes.links > .004; g.links.material.opacity = cur.nodes.links;
    if (g.links.visible) { const a = g.links.geometry.attributes.position.array; pairs.forEach((pr, j) => { const A = g.npos[pr[0]], B = g.npos[pr[1]]; a.set([A.x, A.y, A.z, B.x, B.y, B.z], j * 6); }); g.links.geometry.attributes.position.needsUpdate = true; }
    g.gapLine.visible = cur.nodes.gap > .004; g.gapLine.material.opacity = cur.nodes.gap;
    const C = cur.city; g.city.visible = C.build > .003 || C.water > .003;
    if (g.city.visible) {
      g.ground.material.opacity = C.build * .9; g.roads.material.opacity = C.build * .55;
      g.bdata.forEach((b, i) => { const e = clamp(C.build * 1.8 - b.d / 9 * .8); const h = b.h * (1 + (b.beach ? C.orla * 1.6 : 0)) * e * e * (3 - 2 * e); d.position.set(b.x, 0, b.z); d.rotation.set(0, 0, 0); d.scale.set(e > .001 ? .4 : 1e-4, Math.max(h, 1e-4), e > .001 ? .4 : 1e-4); d.updateMatrix(); g.blds.setMatrixAt(i, d.matrix); });
      g.blds.instanceMatrix.needsUpdate = true;
      g.water.material.opacity = C.water * .6; g.beach.material.opacity = C.water * .3; g.shore.material.opacity = C.water * .8;
      g.infra.visible = C.infra > .005; g.infra.scale.z = Math.max(.001, 12.6 * C.infra);
      const n = Math.round(C.traffic * CARS), f = 1.3 - C.traffic;
      for (let i = 0; i < CARS; i++) {
        const c = g.cdata[i];
        if (i >= n) { d.scale.setScalar(1e-4); d.position.set(0, -5, 0); }
        else { c.u = (((c.u + dt * c.sp * f * c.dir) % 12.6) + 12.6) % 12.6; const u = -6.3 + c.u; d.scale.setScalar(1);
          if (c.ax === 0) { d.position.set(u, .05, c.c + c.lane); d.rotation.set(0, 0, 0); } else { d.position.set(c.c + c.lane, .05, u); d.rotation.set(0, PI / 2, 0); } }
        d.updateMatrix(); g.cars.setMatrixAt(i, d.matrix);
      }
      g.cars.instanceMatrix.needsUpdate = true;
      const cong = clamp((C.traffic - .3) / .6);
      if (Math.abs(cong - g.lastCong) > .01) { g.lastCong = cong; const col = cFlow.clone().lerp(cJam, cong); for (let i = 0; i < CARS; i++) g.cars.setColorAt(i, col); g.cars.instanceColor.needsUpdate = true; }
    }
    const Hh = cur.ch; g.chamber.visible = Hh.build > .003;
    if (g.chamber.visible) {
      g.sdata.forEach((s, i) => { const e = clamp(Hh.build * 2 - (s.k - 1) * .2); d.position.set(s.x, s.y, s.z); d.rotation.set(0, s.ry, 0); d.scale.setScalar(Math.max(e, 1e-4)); d.updateMatrix(); g.seats.setMatrixAt(i, d.matrix); });
      g.seats.instanceMatrix.needsUpdate = true;
      g.seats.setColorAt(g.hlSeat, cSeat.clone().lerp(cHi, Hh.hl)); g.seats.instanceColor.needsUpdate = true;
      g.screen.material.opacity = Hh.build * .97; g.frame.material.opacity = Hh.build * .8; g.podium.material.opacity = Hh.build;
      g.hand.visible = Hh.hand > .01; g.hand.scale.y = Math.max(.001, Hh.hand * .7);
    }
    const par = !ph;
    g.cam.position.set(cur.cam.px + (par ? mx * .4 : 0), cur.cam.py - (par ? my * .3 : 0), cur.cam.pz);
    g.lookV.set(cur.cam.lx, cur.cam.ly, cur.cam.lz); g.cam.lookAt(g.lookV);
    scene.updateMatrixWorld(); g.cam.updateMatrixWorld();
    const anc = g.anc; anc[0].copy(g.core.position);
    for (let k = 1; k <= 4; k++) { const p = cur.rings[k]; ringPoint(p, p.start + spinT[k] + p.arc, o); anc[k].set(o[0], o[1], 0).applyMatrix4(g.rings[k].matrixWorld); }
    g.conn.visible = cur.conn > .004; g.conn.material.opacity = cur.conn;
    if (g.conn.visible) { const a = g.conn.geometry.attributes.position.array, pr = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]]; pr.forEach((q, j) => { const A = anc[q[0]], B = anc[q[1]]; a.set([A.x, A.y, A.z, B.x, B.y, B.z], j * 6); }); g.conn.geometry.attributes.position.needsUpdate = true; }
    g.renderer.render(scene, g.cam);
    // rótulos
    const hsd = g.sdata[g.hlSeat], v = g.v;
    const pos = { core: [cur.core.px, cur.core.py + .45, 0], social: anc[1], econ: anc[2], env: anc[3], legal: anc[4], mit: g.npos[5], uk: g.npos[23], nl: g.npos[41],
      sci: [-3.6, 2.1, 0], parl: [3.6, 1.0, 0], gap: [.4, .3, 0], traffic: [.7, .35, -2.8], orla: [-2.5, 2.4, 6.4], infra: [.7, .6, -1.5], seat: [hsd.x, hsd.y + 1.05, hsd.z] };
    for (const id in lblEls) {
      const el = lblEls[id], op = mobile ? 0 : (cur.lb[id] || 0);
      if (op < .01) { el.style.opacity = 0; continue; }
      const p = pos[id]; if (p.isVector3) v.copy(p); else v.set(p[0], p[1], p[2]);
      v.project(g.cam); if (v.z > 1) { el.style.opacity = 0; continue; }
      el.style.opacity = op.toFixed(3); el.style.transform = 'translate(' + ((v.x + 1) / 2 * W + 14).toFixed(1) + 'px,' + ((1 - v.y) / 2 * H - 14).toFixed(1) + 'px)';
    }
  }
  function loop(now) { if (!running) return; frame(now); raf = requestAnimationFrame(loop); }
  return {
    setStep(id) { if (id === step) return; step = id; set(id); },
    refresh() { set(step); drawScreen(opts.sim()); },
    attach(el, isMobile) {
      mobile = isMobile;
      if (host !== el) { if (host) { host.classList.remove('live'); ro.unobserve(host); } host = el; el.appendChild(canvas); el.appendChild(layer); ro.observe(el); size(); }
      frame(performance.now()); requestAnimationFrame(() => el.classList.add('live'));
    },
    render() { if (host) frame(performance.now()); },
    run(on) { if (on && !running) { running = true; last = 0; raf = requestAnimationFrame(loop); } else if (!on) { running = false; cancelAnimationFrame(raf); } },
    get host() { return host; }
  };
}
