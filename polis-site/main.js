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
const RM = matchMedia('(prefers-reduced-motion: reduce)'), DESK = matchMedia('(min-width:1024px)');
const css = document.createElement('style');
css.textContent = '.tk{font:400 12px var(--font-mono);fill:var(--text-secondary)}.gl{stroke:var(--border-divider);stroke-width:1}.base{stroke:var(--text-secondary);stroke-width:1;stroke-dasharray:2 3}.bandA{fill:var(--p-grey-700)}.bandB{fill:var(--p-graphite)}.lineA{fill:none;stroke:var(--p-grey-700);stroke-width:2;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}.lineB{fill:none;stroke:var(--p-graphite);stroke-width:3;vector-effect:non-scaling-stroke}.chart path{transition:opacity var(--dur-base) var(--ease-standard)}';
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
const secIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting || !e.target.id) return;
    const id = e.target.id;
    $$('a', rail).forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
    $$('.nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'));
    rail.classList.toggle('lt', e.target.classList.contains('light'));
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
const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } }), { threshold: .15 });
$$('.rv, .rule, .cta .ask').forEach(el => rvIO.observe(el));

/* ---------- Simulação: um só estado para o passo 3e, a tela 04, o gráfico de evidência e a cena 3D ---------- */
const SIM = { scn: 'B', a: 30 };
let engine = null;
const chart4 = $('#chart4'), big = $('#bigChart');
let bigDrawn = false;
const rangesHtml = () => '<span class="a">A: ' + rangeTxt('A', SIM.a) + '</span><span class="b">B: ' + rangeTxt('B', SIM.a) + '</span>';
function draw() {
  [[chart4, false], [big, true]].forEach(([el, t]) => {
    const W = Math.max(200, el.clientWidth), H = el.clientHeight || 180;
    el.innerHTML = chartSvg(W, H, SIM.a, SIM.scn, t && W >= 520);
    el.setAttribute('aria-label', bigLabel(SIM.a));
    if (t && !bigDrawn) $('.clr', el).setAttribute('width', 0);
  });
  $('#ranges4').innerHTML = rangesHtml();
  $$('[data-sim=ranges]').forEach(r => r.innerHTML = rangesHtml());
  $('#bigTable').innerHTML = tableHtml(SIM.a);
  $$('.adv').forEach(s => s.textContent = SIM.a);
}
const chartRO = new ResizeObserver(() => draw());
chartRO.observe(chart4); chartRO.observe(big);
const bigIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || bigDrawn) return;
  bigDrawn = true; bigIO.disconnect();
  const W = big.clientWidth;
  if (RM.matches) { $('.clr', big).setAttribute('width', W); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / 600)), e = 1 - Math.pow(1 - k, 3); const rr = $('.clr', big); if (rr) rr.setAttribute('width', W * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .4 });
bigIO.observe(big);

function radiogroup(g, onPick) {
  const rs = $$('[role=radio]', g);
  const pick = (r, focus, silent) => { rs.forEach(x => { const on = x === r; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); if (focus) r.focus(); if (!silent) onPick(r.dataset.v); };
  rs.forEach((r, i) => {
    r.addEventListener('click', () => pick(r, false));
    r.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); pick(rs[(i + d + rs.length) % rs.length], true); }
    });
  });
  return v => pick(rs.find(r => r.dataset.v === v), false, true);
}
const segs = [], sliders = [];
function sync(src) {
  segs.forEach(s => s !== src && s(SIM.scn));
  sliders.forEach(([sl, out]) => { if (sl === src) return; sl.value = SIM.a; out.textContent = SIM.a + '%'; sl.setAttribute('aria-valuetext', SIM.a + ' por cento'); });
  draw(); if (engine) { engine.refresh(); placeEngine(); }
}
function bindSim(seg, sl, out) {
  let setSeg; setSeg = radiogroup(seg, v => { SIM.scn = v; sync(setSeg); }); segs.push(setSeg);
  sliders.push([sl, out]);
  let deb;
  sl.addEventListener('input', () => {
    out.textContent = sl.value + '%'; sl.setAttribute('aria-valuetext', sl.value + ' por cento');
    clearTimeout(deb); deb = setTimeout(() => { SIM.a = +sl.value; sync(sl); }, 120);
  });
  sl.addEventListener('keydown', e => {
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); sl.value = Math.max(0, Math.min(100, +sl.value + (e.key === 'PageUp' ? 10 : -10))); sl.dispatchEvent(new Event('input')); }
  });
}
bindSim($('[data-sim=seg]'), $('[data-sim=sl]'), $('[data-sim=out]'));
bindSim($('#seg4'), $('#sl4'), $('#out4'));
radiogroup($('#seg5'), v => { $('#evPro').hidden = v !== 'pro'; $('#evCon').hidden = v !== 'con'; });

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

/* ---------- Produto: abas + telas (clique, teclado, arraste e rolagem da página) ---------- */
const tabsEl = $('#tabs'), tabs = $$('[role=tab]', tabsEl), scr = $('#screens'), panels = $$('.scr', scr), dots = $('#dots'), frameEl = $('#frame');
const TXT = [
  ['Ingestão de documentos', 'O vereador envia a proposição. O POLIS lê o texto, a justificativa e os anexos.'],
  ['Análise por agentes', 'Agentes especializados analisam cada dimensão e classificam cada afirmação: fato, hipótese ou projeção.'],
  ['Perguntas estratégicas', 'As lacunas do texto viram perguntas para levar ao debate.'],
  ['Simulação de cenários', 'Os resultados aparecem como intervalos, nunca como um número único. Escolha o cenário e ajuste a adesão.'],
  ['Evidências a favor e contra', 'Cada argumento mostra seu status e sua fonte.'],
  ['Comparação internacional', 'Outras cidades, e as condições que as diferenciam.'],
  ['Argumentos salvos', 'O material fica pronto para a próxima sessão parlamentar.']];
dots.innerHTML = panels.map(() => '<span></span>').join('');
let cur = -1, lockUntil = 0;
function activate(i, scroll, focusTab) {
  if (i === cur && !scroll) return;
  cur = i;
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p, k) => { p.inert = k !== i; });
  $$('span', dots).forEach((d, k) => d.classList.toggle('on', k === i));
  $('#pcur').innerHTML = '<b>' + TXT[i][0] + '.</b> ' + TXT[i][1];
  if (i === 1) setTimeout(() => $$('.bar.pending').forEach(b => b.classList.remove('pending')), 60);
  if (scroll) { lockUntil = performance.now() + 700; scr.scrollTo({ left: panels[i].offsetLeft, behavior: RM.matches ? 'auto' : 'smooth' }); }
  if (focusTab) tabs[i].focus();
  if (!DESK.matches) tabsEl.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - tabsEl.offsetLeft - 24), behavior: 'auto' });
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
function fitFrame() {
  if (!DESK.matches) { frameEl.style.zoom = ''; return; }
  frameEl.style.zoom = Math.min(1, (innerHeight - hdr.offsetHeight - 48) / 844).toFixed(3);
}
fitFrame();
addEventListener('resize', () => { fitFrame(); scr.scrollTo({ left: panels[cur].offsetLeft }); });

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

/* ---------- Passos: a rolagem escolhe o estado da cena (31 estados do deck) ---------- */
const stepEls = $$('[data-step]'), fstage = $('#fstage');
let stepId = '1a';
function setPoster(host, s) { if (!host) return; const ps = $$('.poster', host); if (!ps.length) return; const m = ps.find(p => +p.dataset.s === s) || ps.reduce((a, p) => Math.abs(+p.dataset.s - s) < Math.abs(+a.dataset.s - s) ? p : a); ps.forEach(p => p.classList.toggle('on', p === m)); }
function applyStep(id, el) {
  if (id === stepId && el !== undefined) { /* idem */ }
  stepId = id; const s = +id[0];
  setPoster(fstage, s);
  const sec = el && el.closest('section'); if (sec) setPoster($('.mst', sec), s);
  if (el && el.dataset.screen !== undefined && DESK.matches) activate(+el.dataset.screen, true);
  if (engine) { engine.setStep(id); placeEngine(); }
}
function pickStep() {
  const c = innerHeight * .55; let best = null, bd = 1e9;
  for (const el of stepEls) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.height) continue; const d = r.top <= c && r.bottom >= c ? 0 : Math.min(Math.abs(r.top - c), Math.abs(r.bottom - c)); if (d < bd) { bd = d; best = el; } }
  if (best && best.dataset.step !== stepId) applyStep(best.dataset.step, best);
}
let praf = 0;
addEventListener('scroll', () => { cancelAnimationFrame(praf); praf = requestAnimationFrame(() => { pickStep(); placeEngine(); }); }, { passive: true });
pickStep();

/* ---------- Cena 3D: pôster primeiro, three.js depois, sob condições ---------- */
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
function allowed() {
  // A cena é o conteúdo central: só fica de fora sem WebGL, com economia de dados ou conexão 2G, ou com memória
  // declarada muito baixa. Navegadores que não informam memória (Safari, Firefox) carregam normalmente.
  const c = navigator.connection || {}, mem = navigator.deviceMemory;
  return webgl() && !['2g', 'slow-2g'].includes(c.effectiveType) && !c.saveData && !(mem && mem < 2);
}
const darkChaps = $$('main > section.chap');
function visible(el) { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.height > 0; }
function placeEngine() {
  if (!engine) return;
  if (document.hidden) { engine.run(false); return; }
  let h = null, on = false;
  if (DESK.matches) { h = fstage; on = darkChaps.some(visible); }
  else { h = $$('.mst, .hstage').filter(x => x.offsetParent !== null && visible(x))[0] || null; on = !!h; }
  if (h && engine.host !== h) engine.attach(h, !DESK.matches);
  // Movimento reduzido: a mesma cena 3D, parada; cada passo é desenhado no estado final, sem giro nem transição.
  if (RM.matches) { engine.run(false); if (on) engine.render(); } else engine.run(on);
}
function loadThree() {
  if (engine || !allowed()) return;
  const boot = () => {
    try {
      engine = polisEngine(window.THREE, { sim: () => ({ scn: SIM.scn, a: SIM.a }), series, rangeTxt, still: () => RM.matches,
        phoneRect: () => { const r = frameEl.getBoundingClientRect(); return r.height ? { cx: r.left + r.width / 2, cy: r.top + r.height / 2, h: r.height } : null; } });
      engine.setStep(stepId); placeEngine();
    } catch (e) { engine = null; /* os pôsteres permanecem */ }
  };
  if (window.THREE) { boot(); return; }
  // three.js r128 vem embutido na página; a CDN é só reserva.
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.async = true; s.onload = boot;
  document.head.appendChild(s);
}
const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
function start() { idle(loadThree); }
document.addEventListener('visibilitychange', placeEngine);
DESK.addEventListener('change', () => { fitFrame(); placeEngine(); });
RM.addEventListener('change', placeEngine);
if (document.readyState === 'complete') start(); else addEventListener('load', start);
}
