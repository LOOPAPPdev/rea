{
/*CORE-START*/
function series(scn, a) {
  const out = [];
  for (let t = 0; t <= 10; t++) {
    const m = scn === 'A' ? 100 + t * (2.2 - a * .012) : (t < 2 ? 100 + t * 1.6 : 103.2 + (t - 2) * (.9 - a * .032));
    const sp = 1 + t * .85;
    out.push({ m, lo: m - sp, hi: m + sp });
  }
  return out;
}
const YMIN = 82, YMAX = 136;
function paths(W, H, a, padL) {
  const Y = v => (H - (v - YMIN) / (YMAX - YMIN) * H).toFixed(1), X = t => (padL + t / 10 * (W - padL)).toFixed(1);
  const mk = k => {
    const s = series(k, a);
    return {
      line: s.map((p, t) => (t ? 'L' : 'M') + X(t) + ' ' + Y(p.m)).join(' '),
      band: s.map((p, t) => (t ? 'L' : 'M') + X(t) + ' ' + Y(p.hi)).join(' ') + ' ' + s.slice().reverse().map((p, i) => 'L' + X(10 - i) + ' ' + Y(p.lo)).join(' ') + ' Z'
    };
  };
  return { A: mk('A'), B: mk('B'), Y, X };
}
function rangeTxt(scn, a) { const p = series(scn, a)[10]; return 'entre ' + Math.round(p.lo) + ' e ' + Math.round(p.hi) + ' em 10 anos'; }
function bigLabel(a) { return 'Projeção, adesão de ' + a + ' por cento. Cenário A: ' + rangeTxt('A', a) + '. Cenário B: ' + rangeTxt('B', a) + '. Tabela de dados a seguir.'; }
function tableHtml(a) {
  const A = series('A', a), B = series('B', a), r = v => Math.round(v);
  let h = '<caption class="vh">Índice de tempo médio por ano, faixa de intervalo</caption><thead><tr><th scope="col">Ano</th><th scope="col">A · central</th><th scope="col">A · faixa</th><th scope="col">B · central</th><th scope="col">B · faixa</th></tr></thead><tbody>';
  for (let t = 0; t <= 10; t += 2) h += '<tr><th scope="row">' + t + '</th><td>' + r(A[t].m) + '</td><td>' + r(A[t].lo) + '–' + r(A[t].hi) + '</td><td>' + r(B[t].m) + '</td><td>' + r(B[t].lo) + '–' + r(B[t].hi) + '</td></tr>';
  return h + '</tbody>';
}
function chartSvg(W, H, a, active, ticks) {
  const padL = ticks ? 34 : 0, P = paths(W, H, a, padL), on = k => active === k;
  let g = '';
  if (ticks) for (let v = 90; v <= 130; v += 10) g += '<text x="0" y="' + (+P.Y(v) + 4) + '" class="tk">' + v + '</text><line x1="' + padL + '" x2="' + W + '" y1="' + P.Y(v) + '" y2="' + P.Y(v) + '" class="gl"/>';
  g += '<line x1="' + padL + '" x2="' + W + '" y1="' + P.Y(100) + '" y2="' + P.Y(100) + '" class="base"/>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><clipPath id="clip' + (ticks ? 'B' : 'S') + '"><rect class="clr" x="0" y="-20" width="' + W + '" height="' + (H + 40) + '"/></clipPath></defs>' + g +
    '<g clip-path="url(#clip' + (ticks ? 'B' : 'S') + ')">' +
    '<path d="' + P.A.band + '" class="bandA" style="opacity:' + (on('A') ? .32 : .16) + '"/>' +
    '<path d="' + P.B.band + '" class="bandB" style="opacity:' + (on('B') ? .3 : .12) + '"/>' +
    '<path d="' + P.A.line + '" class="lineA" style="opacity:' + (on('A') ? 1 : .55) + '"/>' +
    '<path d="' + P.B.line + '" class="lineB" style="opacity:' + (on('B') ? 1 : .55) + '"/></g></svg>';
}
/*CORE-END*/

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const css = document.createElement('style');
css.textContent = '.tk{font:400 12px var(--font-mono);fill:var(--text-secondary)}.gl{stroke:var(--border-divider);stroke-width:1}.base{stroke:var(--text-secondary);stroke-width:1;stroke-dasharray:2 3}.bandA{fill:var(--text-secondary)}.bandB{fill:var(--text-link)}.lineA{fill:none;stroke:var(--text-secondary);stroke-width:2;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}.lineB{fill:none;stroke:var(--text-link);stroke-width:3;vector-effect:non-scaling-stroke}.chart path{transition:opacity var(--dur-base) var(--ease-standard)}';
document.head.appendChild(css);

/* ---------- Cabeçalho, progresso, dock, trilho ---------- */
const hdr = $('#hdr'), prog = $('#prog'), dock = $('#dock'), rail = $('#rail'), hero = $('#topo'), cta = $('#demonstracao');
let ctaVisible = false;
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle('solid', y > 1);
  hdr.classList.toggle('compact', y > 120);
  prog.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
  const past = y > hero.offsetHeight * .8;
  dock.classList.toggle('on', past && !ctaVisible);
  rail.classList.toggle('on', past);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const darkSecs = new Set(['problema', 'metodo']);
const secIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting || !e.target.id) return;
    const id = e.target.id;
    $$('a', rail).forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
    $$('.nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
    rail.classList.toggle('dark', darkSecs.has(id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main > section').forEach(s => secIO.observe(s));
const ctaIO = new IntersectionObserver(es => es.forEach(e => { ctaVisible = e.isIntersecting; onScroll(); }));
ctaIO.observe(cta);

/* ---------- Menu mobile ---------- */
const menu = $('#menu'), menuBtn = $('#menuBtn'), menuClose = $('#menuClose');
const outside = () => [$('#conteudo'), $('footer'), rail, dock, hdr];
function openMenu() {
  menu.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true');
  outside().forEach(el => el.inert = true); document.body.style.overflow = 'hidden';
  setTimeout(() => menuClose.focus(), 20);
}
function closeMenu(ret = true) {
  if (!menu.classList.contains('open')) return;
  menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
  outside().forEach(el => el.inert = false); document.body.style.overflow = '';
  if (ret) menuBtn.focus();
}
menu.inert = true;
menuBtn.addEventListener('click', () => { menu.inert = false; openMenu(); });
menuClose.addEventListener('click', () => { closeMenu(); menu.inert = true; });
menu.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMenu(); menu.inert = true; }
  if (e.key === 'Tab') { const f = $$('a,button', menu), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
$$('a', menu).forEach(a => a.addEventListener('click', () => { closeMenu(false); menu.inert = true; }));

/* ---------- Revelações ---------- */
const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } }), { threshold: .25 });
$$('.rv, .rule, .cta .ask').forEach(el => rvIO.observe(el));

/* ---------- Método: índice, pôster ativo, progresso da cena ---------- */
const steps = $$('.step'), idx = $$('.idx li'), mPosters = $$('#methodStage .poster');
let methodS = 1;
function stepState() {
  const c = innerHeight / 2, f = steps[0].getBoundingClientRect(), l = steps[steps.length - 1].getBoundingClientRect();
  const a = f.top + f.height / 2, b = l.top + l.height / 2;
  const p = Math.max(0, Math.min(1, (c - a) / (b - a)));
  methodS = 1 + p * 2;
  const k = Math.round(p * 2);
  idx.forEach((li, i) => li.setAttribute('aria-current', i === k ? 'true' : 'false'));
  mPosters.forEach((s, i) => s.classList.toggle('on', i === k));
}
addEventListener('scroll', stepState, { passive: true }); stepState();

/* ---------- Simulação ---------- */
const SIM = { scn: 'B', a: 30 };
const chart4 = $('#chart4'), big = $('#bigChart');
let bigDrawn = false;
function draw() {
  [[chart4, false], [big, true]].forEach(([el, t]) => {
    const W = Math.max(200, el.clientWidth), H = el.clientHeight;
    const small = W < 520;
    el.innerHTML = chartSvg(W, H, SIM.a, SIM.scn, t && !small);
    el.setAttribute('aria-label', bigLabel(SIM.a));
    if (t && !bigDrawn) $('.clr', el).setAttribute('width', 0);
  });
  $('#ranges4').innerHTML = '<span class="a">A: ' + rangeTxt('A', SIM.a) + '</span><span class="b">B: ' + rangeTxt('B', SIM.a) + '</span>';
  $('#bigRanges').innerHTML = '<span class="a">A: ' + rangeTxt('A', SIM.a) + '</span><span class="b">B: ' + rangeTxt('B', SIM.a) + '</span>';
  $('#bigTable').innerHTML = tableHtml(SIM.a);
  $$('.adv').forEach(s => s.textContent = SIM.a);
}
const chartRO = new ResizeObserver(() => draw());
chartRO.observe(chart4); chartRO.observe(big);
const bigIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || bigDrawn) return;
  bigDrawn = true; bigIO.disconnect();
  const r = $('.clr', big), W = big.clientWidth;
  if (RM.matches) { r.setAttribute('width', W); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3); const rr = $('.clr', big); if (rr) rr.setAttribute('width', W * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .4 });
bigIO.observe(big);

function radiogroup(g, onPick) {
  const rs = $$('[role=radio]', g);
  const pick = (r, focus) => { rs.forEach(x => { const on = x === r; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); if (focus) r.focus(); onPick(r.dataset.v); };
  rs.forEach((r, i) => {
    r.addEventListener('click', () => pick(r, false));
    r.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); pick(rs[(i + d + rs.length) % rs.length], true); }
    });
  });
}
radiogroup($('#seg4'), v => { SIM.scn = v; draw(); });
radiogroup($('#seg5'), v => { $('#evPro').hidden = v !== 'pro'; $('#evCon').hidden = v !== 'con'; });
const sl = $('#sl4'), out = $('#out4');
let deb;
sl.addEventListener('input', () => {
  out.textContent = sl.value + '%'; sl.setAttribute('aria-valuetext', sl.value + ' por cento');
  clearTimeout(deb); deb = setTimeout(() => { SIM.a = +sl.value; draw(); }, 120);
});
sl.addEventListener('keydown', e => {
  if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); sl.value = Math.max(0, Math.min(100, +sl.value + (e.key === 'PageUp' ? 10 : -10))); sl.dispatchEvent(new Event('input')); }
});

/* ---------- Perguntas (acordeão) ---------- */
$$('.acc button').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', open); $('#' + b.getAttribute('aria-controls')).hidden = !open; $('.sign', b).textContent = open ? '−' : '+';
}));

/* ---------- Busy (mesma largura) ---------- */
function busy(btn, ms, done) {
  btn.style.width = btn.offsetWidth + 'px'; btn.setAttribute('aria-busy', 'true');
  const label = btn.innerHTML; btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span class="vh">Processando</span>';
  setTimeout(() => { btn.removeAttribute('aria-busy'); btn.innerHTML = label; btn.style.width = ''; done(); }, ms);
}
const save = $('#saveBtn');
save.addEventListener('click', () => {
  if (save.getAttribute('aria-busy') === 'true' || save.getAttribute('aria-disabled') === 'true') return;
  busy(save, 900, () => { save.textContent = 'Salvo para a sessão'; save.setAttribute('aria-disabled', 'true'); $('#saveMsg').textContent = 'Quatro argumentos salvos nesta demonstração.'; });
});

/* ---------- Produto: abas + carrossel ---------- */
const tabsEl = $('#tabs'), tabs = $$('[role=tab]', tabsEl), scr = $('#screens'), panels = $$('.scr', scr), dots = $('#dots');
const TXT = [
  ['Ingestão de documentos', 'O vereador envia a proposição. O POLIS lê o texto, a justificativa e os anexos.'],
  ['Análise por agentes', 'Agentes especializados analisam cada dimensão e classificam cada afirmação: fato, hipótese ou projeção.'],
  ['Perguntas estratégicas', 'As lacunas do texto viram perguntas para levar ao debate.'],
  ['Simulação de cenários', 'Os resultados aparecem como intervalos, nunca como um número único. Escolha o cenário e ajuste a adesão.'],
  ['Evidências a favor e contra', 'Cada argumento mostra seu status e sua fonte.'],
  ['Comparação internacional', 'Outras cidades, e as condições que as diferenciam.'],
  ['Argumentos salvos', 'O material fica pronto para a próxima sessão parlamentar.']];
dots.innerHTML = panels.map(() => '<span></span>').join('');
scr.style.position = 'relative';
let cur = -1, lockUntil = 0;
function activate(i, scroll, focusTab) {
  if (i === cur && !scroll) return;
  cur = i;
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p, k) => { p.inert = k !== i; });
  $$('span', dots).forEach((d, k) => d.classList.toggle('on', k === i));
  $('#pcT').textContent = TXT[i][0]; $('#pcB').textContent = TXT[i][1];
  if (i === 1) setTimeout(() => $$('.bar.pending').forEach(b => b.classList.remove('pending')), 60);
  if (scroll) { lockUntil = performance.now() + 700; scr.scrollTo({ left: panels[i].offsetLeft, behavior: RM.matches ? 'auto' : 'smooth' }); }
  if (focusTab) tabs[i].focus();
  if (window.innerWidth < 1024) tabsEl.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - tabsEl.offsetLeft - 24), behavior: 'auto' });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => activate(i, true));
  t.addEventListener('keydown', e => {
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') j = 0; if (e.key === 'End') j = tabs.length - 1;
    if (j !== null) { e.preventDefault(); activate(j, true, true); }
  });
});
let sraf = 0;
scr.addEventListener('scroll', () => {
  if (performance.now() < lockUntil) return;
  cancelAnimationFrame(sraf);
  sraf = requestAnimationFrame(() => { const w = panels[1].offsetLeft - panels[0].offsetLeft; const i = Math.max(0, Math.min(panels.length - 1, Math.round(scr.scrollLeft / w))); activate(i, false); });
}, { passive: true });
$$('[data-go]').forEach(b => b.addEventListener('click', () => activate(+b.dataset.go, true, true)));
activate(0, false);
addEventListener('resize', () => { scr.scrollTo({ left: panels[cur].offsetLeft }); });

/* ---------- Formulário de demonstração ---------- */
const form = $('#form');
const ERR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 17h.01"/></svg>';
const rules = [
  ['fNome', 'eNome', v => v.trim().length >= 3, 'Informe seu nome completo, como Maria Souza.'],
  ['fMail', 'eMail', v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), 'Informe um e-mail como nome@camara.sp.gov.br.'],
  ['fCam', 'eCam', v => v.trim().length >= 3, 'Informe a câmara, como Câmara Municipal de Santos.']];
function check(r) {
  const i = $('#' + r[0]), e = $('#' + r[1]), ok = r[2](i.value);
  i.setAttribute('aria-invalid', ok ? 'false' : 'true'); e.hidden = ok; e.innerHTML = ok ? '' : ERR + '<span>' + r[3] + '</span>';
  return ok;
}
rules.forEach(r => $('#' + r[0]).addEventListener('blur', () => { if ($('#' + r[0]).getAttribute('aria-invalid')) check(r); }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = rules.filter(r => !check(r));
  if (bad.length) { $('#' + bad[0][0]).focus(); return; }
  const btn = $('#fBtn'); if (btn.getAttribute('aria-busy') === 'true') return;
  busy(btn, 1100, () => {
    $('#fDone').innerHTML = '<div class="done"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg><p>Pedido registrado nesta página de demonstração. Nenhum dado foi enviado: a integração com o servidor ainda não existe.</p></div>';
  });
});

/* ---------- Cena 3D: pôster primeiro, three.js depois, sob condições ---------- */
const heroStage = $('#heroStage'), methodStage = $('#methodStage');
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
function allowed() {
  const c = navigator.connection || {};
  return !RM.matches && !['2g', 'slow-2g'].includes(c.effectiveType) && !c.saveData && webgl()
    && (innerWidth >= 768 || (navigator.deviceMemory || 0) >= 4) && document.visibilityState === 'visible';
}
function loadThree() {
  if (!allowed()) return;
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.async = true; s.onload = () => { try { initScene(); } catch (e) { /* o pôster permanece */ } };
  document.head.appendChild(s);
}
const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
function start() {
  if (innerWidth >= 768) { idle(loadThree); return; }
  const mio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { mio.disconnect(); idle(loadThree); } }, { threshold: .25 });
  mio.observe(heroStage);
}
if (document.readyState === 'complete') start(); else addEventListener('load', start);

function initScene() {
  const T = window.THREE, cs = getComputedStyle(document.documentElement), col = n => new T.Color(cs.getPropertyValue(n).trim());
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(col('--surface-scene'), 1);
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 100);
  const TAU = Math.PI * 2;
  const RB = [[.72, .045, .86, .10, .06, '--accent-display'], [1.3, .05, .78, .30, .035, '--surface-info'], [1.8, .05, .72, .62, -.028, '--focus-ring'],
    [2.3, .05, .80, .05, .022, '--text-link'], [2.8, .05, .68, .45, -.018, '--border-divider'], [3.35, .022, .9, .2, .01, '--text-secondary'], [3.85, .016, .6, .7, -.008, '--text-secondary']];
  const TILT = [[0, 0], [.38, -.22], [-.28, .42], [.55, .18], [-.46, -.34], [.12, .22], [-.18, -.1]];
  const rings = RB.map((b, k) => {
    const m = new T.Mesh(new T.TorusGeometry(b[0], b[1], 6, 120, b[2] * TAU), new T.MeshBasicMaterial({ color: col(b[5]), transparent: true }));
    m.rotation.z = b[3] * TAU; const g = new T.Group(); g.rotation.set(TILT[k][0], TILT[k][1], 0); g.add(m); scene.add(g);
    return { m, spin: b[4] };
  });
  const core = new T.Mesh(new T.SphereGeometry(.3, 24, 16), new T.MeshBasicMaterial({ color: col('--accent-display'), transparent: true }));
  scene.add(core);
  // nós: nuvem → grade
  let seed = 3; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const N = 72, A = [], B = [];
  for (let i = 0; i < N; i++) {
    const u = rnd() * TAU, v = Math.acos(2 * rnd() - 1), r = 2.6 + rnd() * 1.8;
    A.push([r * Math.sin(v) * Math.cos(u), r * Math.cos(v) * .7, r * Math.sin(v) * Math.sin(u)]);
    B.push([((i % 12) - 5.5) * 1.1, .05, (Math.floor(i / 12) - 2.5) * 1.25]);
  }
  const pairs = [];
  A.forEach((p, i) => A.map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2]).filter(e => e[0] > i).sort((x, y) => x[1] - y[1]).slice(0, 2).forEach(e => pairs.push(i, e[0])));
  const npos = new Float32Array(N * 3), ng = new T.BufferGeometry(); ng.setAttribute('position', new T.BufferAttribute(npos, 3));
  const nodes = new T.Points(ng, new T.PointsMaterial({ color: col('--surface-info'), size: .14, transparent: true })); scene.add(nodes);
  const lpos = new Float32Array(pairs.length * 3), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lpos, 3));
  const links = new T.LineSegments(lg, new T.LineBasicMaterial({ color: col('--focus-ring'), transparent: true })); scene.add(links);
  const grid = new T.GridHelper(14, 14, col('--text-secondary'), col('--text-secondary')); grid.material.transparent = true; scene.add(grid);
  const water = new T.Mesh(new T.PlaneGeometry(14, 3), new T.MeshBasicMaterial({ color: col('--text-link'), transparent: true }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0, 5.5); scene.add(water);
  const corridor = new T.Mesh(new T.BoxGeometry(14, .06, .16), new T.MeshBasicMaterial({ color: col('--accent-display'), transparent: true }));
  corridor.position.set(0, .05, 3.2); scene.add(corridor);
  const NC = 140, cpos = new Float32Array(NC * 3), cars = [], cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(cpos, 3));
  for (let i = 0; i < NC; i++) cars.push({ x: rnd() * 14 - 7, z: [-5, -3, -1, 1, 3.2][i % 5], v: .4 + rnd() * .6 });
  const cmat = new T.PointsMaterial({ size: .12, transparent: true }), carPts = new T.Points(cg, cmat); scene.add(carPts);
  const warm = col('--status-watch-bg'), good = col('--status-good-bg');
  const KEY = [[0, .3, 9.5, 0, 0, 0], [0, 1.6, 11, 0, 0, 0], [0, 11, 8.5, 0, 0, .6], [-6.5, 6.5, 8, 0, 0, .8]];
  const cl = v => Math.max(0, Math.min(1, v)), sm = v => v * v * (3 - 2 * v);

  let stage = null, running = false, last = 0, t = 0, sCur = 0;
  const vis = new Set();
  const ro = new ResizeObserver(() => size());
  function size() { if (!stage) return; const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function attach(el) {
    if (stage === el) return;
    if (stage) { stage.classList.remove('live'); ro.unobserve(stage); }
    stage = el; el.appendChild(canvas); ro.observe(el); size();
    sCur = el === methodStage ? methodS : 0;
    frame(performance.now()); requestAnimationFrame(() => el.classList.add('live'));
  }
  function pick() {
    const target = vis.has(methodStage) && innerWidth >= 1024 ? methodStage : vis.has(heroStage) ? heroStage : null;
    if (target) { attach(target); if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
    else running = false;
  }
  const sio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); pick(); });
  sio.observe(heroStage); sio.observe(methodStage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else pick(); });

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const target = stage === methodStage ? methodS : 0;
    sCur += (target - sCur) * Math.min(1, dt * 4);
    const s = sCur, m = sm(cl(s - 1)), r3 = sm(cl(s - 2));
    rings.forEach(r => { r.m.rotation.z += r.spin * dt * 3; r.m.material.opacity = cl(1 - s); r.m.visible = s < 1; });
    core.material.opacity = cl(1 - (s - 1)); core.visible = s < 2;
    nodes.material.opacity = .35 + .65 * cl(s);
    for (let i = 0; i < N; i++) { const a = A[i], b = B[i], ca = Math.cos(t * .15), sa = Math.sin(t * .15);
      const ax = a[0] * ca - a[2] * sa, az = a[0] * sa + a[2] * ca;
      npos[i * 3] = ax + (b[0] - ax) * m; npos[i * 3 + 1] = a[1] + (b[1] - a[1]) * m; npos[i * 3 + 2] = az + (b[2] - az) * m; }
    ng.attributes.position.needsUpdate = true;
    for (let k = 0; k < pairs.length; k++) { const i = pairs[k]; lpos[k * 3] = npos[i * 3]; lpos[k * 3 + 1] = npos[i * 3 + 1]; lpos[k * 3 + 2] = npos[i * 3 + 2]; }
    lg.attributes.position.needsUpdate = true;
    links.material.opacity = .6 * cl(s) * (1 - .6 * m);
    grid.material.opacity = .55 * m; water.material.opacity = .4 * m; corridor.material.opacity = r3; corridor.visible = r3 > .01;
    cmat.opacity = .95 * m; cmat.color.copy(warm).lerp(good, r3);
    const speed = .5 + 1.6 * r3;
    cars.forEach((c, i) => { c.x += c.v * speed * dt * (c.z === 3.2 ? 1.8 : 1); if (c.x > 7) c.x -= 14; cpos[i * 3] = c.x; cpos[i * 3 + 1] = .08; cpos[i * 3 + 2] = c.z; });
    cg.attributes.position.needsUpdate = true;
    const k0 = Math.min(2, Math.floor(s)), f = sm(cl(s - k0)), K0 = KEY[k0], K1 = KEY[k0 + 1];
    const L = j => K0[j] + (K1[j] - K0[j]) * f;
    cam.position.set(L(0) + (s < 1 ? Math.sin(t * .12) * .6 : 0), L(1), L(2)); cam.lookAt(L(3), L(4), L(5));
    renderer.render(scene, cam);
  }
  function loop(now) { if (!running) return; frame(now); requestAnimationFrame(loop); }
  pick();
}
}
