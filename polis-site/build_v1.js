// Gera index.html a partir de src.html + main.js: pôsteres SVG determinísticos, telas do app,
// gráfico estático (para leitura sem JavaScript) e o script.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
let html = fs.readFileSync(path.join(dir, 'src.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(dir, 'main.js'), 'utf8');

// ---------- núcleo do gráfico (compartilhado com o navegador) ----------
const core = mainJs.split('/*CORE-END*/')[0].split('/*CORE-START*/')[1];
const C = new Function(core + '; return {series, paths, rangeTxt, tableHtml, chartSvg, bigLabel};')();

// ---------- pôsteres ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const f = n => +n.toFixed(1);
const RB = [
  { r: .72, arc: .86, start: .10, c: 'pa' }, { r: 1.3, arc: .78, start: .30, c: 'pi' },
  { r: 1.8, arc: .72, start: .62, c: 'pf' }, { r: 2.3, arc: .80, start: .05, c: 'pl' },
  { r: 2.8, arc: .68, start: .45, c: 'pd' }, { r: 3.35, arc: .9, start: .2, c: 'ps' }, { r: 3.85, arc: .6, start: .7, c: 'ps' }];
const TILT = [[0, 0], [.38, -.22], [-.28, .42], [.55, .18], [-.46, -.34], [.12, .22], [-.18, -.1]];

function posterHero() {
  const R = rng(7), cx = 400, cy = 250, k = 56; let s = '';
  for (let i = 0; i < 90; i++) { const a = R() * 6.283, d = 230 + R() * 160; s += `<circle class="pn" cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d * .55)}" r="${f(1 + R() * 1.6)}" opacity="${f(.25 + R() * .5)}"/>`; }
  RB.forEach((b, i) => {
    const rx = b.r * k * Math.cos(TILT[i][1]), ry = b.r * k * Math.cos(TILT[i][0]) * .9, rot = TILT[i][1] * 40;
    s += `<ellipse class="${b.c}" cx="${cx}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" pathLength="100" stroke-dasharray="${f(b.arc * 100)} 100" stroke-dashoffset="${f(-b.start * 100)}" stroke-width="${i < 5 ? 5 : 2}" fill="none" transform="rotate(${f(rot)} ${cx} ${cy})"/>`;
  });
  s += `<circle class="pcore" cx="${cx}" cy="${cy}" r="18"/><circle class="pin" cx="${cx}" cy="${cy}" r="7"/>`;
  return svg(s, 'poster');
}
function cloud() {
  const R = rng(21), pts = [];
  for (let i = 0; i < 60; i++) { const a = R() * 6.283, d = 40 + Math.sqrt(R()) * 190; pts.push([400 + Math.cos(a) * d * 1.45, 250 + Math.sin(a) * d * .95]); }
  return pts;
}
function iso(x, z) { return [400 + (x - z) * 30, 250 + (x + z) * 15]; }
function posterNet() {
  const P = cloud(); let s = '';
  P.forEach((p, i) => {
    const near = P.map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2]).filter(e => e[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 2);
    near.forEach(([j]) => { if (j > i) s += `<line class="pl" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(P[j][0])}" y2="${f(P[j][1])}" stroke-width="1.5" opacity=".7"/>`; });
  });
  P.forEach((p, i) => s += `<circle class="${i % 9 === 0 ? 'pcore' : 'pn'}" cx="${f(p[0])}" cy="${f(p[1])}" r="${i % 9 === 0 ? 6 : 4}"/>`);
  return s;
}
function gridBase() {
  let s = '';
  const water = [iso(-7, 4.2), iso(7, 4.2), iso(7, 7), iso(-7, 7)].map(p => p.map(f).join(',')).join(' ');
  s += `<polygon class="pw" points="${water}"/>`;
  for (let i = -7; i <= 7; i++) {
    const a = iso(i, -7), b = iso(i, 4), c = iso(-7, i > 4 ? 4 : i), d = iso(7, i > 4 ? 4 : i);
    s += `<line class="pg" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`;
    if (i <= 4) s += `<line class="pg" x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(d[0])}" y2="${f(d[1])}"/>`;
  }
  const R = rng(5);
  for (let x = -6; x <= 6; x += 2) for (let z = -6; z <= 3; z += 2) { const h = 6 + R() * 22, p = iso(x + .5, z + .5); s += `<rect class="pb" x="${f(p[0] - 9)}" y="${f(p[1] - h)}" width="18" height="${f(h)}"/>`; }
  return s;
}
function posterTerr() {
  let s = gridBase(); const R = rng(9);
  for (let i = 0; i < 40; i++) { const p = iso(Math.round(R() * 14 - 7), Math.round(R() * 11 - 7)); s += `<circle class="${i % 9 === 0 ? 'pcore' : 'pn'}" cx="${f(p[0])}" cy="${f(p[1])}" r="${i % 9 === 0 ? 5 : 3.5}"/>`; }
  return s;
}
function posterReact() {
  let s = gridBase(); const R = rng(11);
  const a = iso(-7, 3), b = iso(7, 3);
  for (let i = 0; i < 70; i++) { const z = [-5, -3, -1, 1, 3][i % 5], p = iso(R() * 14 - 7, z); s += `<circle class="${z === 3 ? 'pgood' : 'pwarm'}" cx="${f(p[0])}" cy="${f(p[1])}" r="3"/>`; }
  s += `<line class="pa" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
function svg(inner, cls) { return `<svg class="${cls}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`; }
const P1 = posterNet(), P2 = posterTerr(), P3 = posterReact();
const posterCss = `.pa{stroke:var(--accent-display)}.pi{stroke:var(--surface-info)}.pf{stroke:var(--focus-ring)}.pl{stroke:var(--focus-ring)}.pd{stroke:var(--border-divider)}.ps{stroke:var(--text-secondary)}
.pn{fill:var(--surface-info)}.pcore{fill:var(--accent-display)}.pin{fill:var(--text-on-scene)}.pg{stroke:var(--text-secondary);stroke-width:1}.pw{fill:var(--text-link);opacity:.35}.pb{fill:var(--surface-ink);stroke:var(--text-secondary);stroke-width:1}
.pgood{fill:var(--status-good-bg)}.pwarm{fill:var(--status-watch-bg)}
`;

// ---------- telas do app ----------
const TABS = [
  ['Documento', 'Ingestão de documentos', 'O vereador envia a proposição. O POLIS lê o texto, a justificativa e os anexos.'],
  ['Análise', 'Análise por agentes', 'Agentes especializados analisam cada dimensão e classificam cada afirmação: fato, hipótese ou projeção.'],
  ['Perguntas', 'Perguntas estratégicas', 'As lacunas do texto viram perguntas para levar ao debate.'],
  ['Cenários', 'Simulação de cenários', 'Os resultados aparecem como intervalos, nunca como um número único. Escolha o cenário e ajuste a adesão.'],
  ['Evidências', 'Evidências a favor e contra', 'Cada argumento mostra seu status e sua fonte.'],
  ['Comparação', 'Comparação internacional', 'Outras cidades, e as condições que as diferenciam.'],
  ['Sessão', 'Argumentos salvos', 'O material fica pronto para a próxima sessão parlamentar.']];
const tabs = TABS.map((t, i) => `<button class="tab" role="tab" id="tab-${i}" aria-controls="scr-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><span class="n">0${i + 1}</span><span>${t[0]}</span></button>`).join('');
const chip = (k, l) => `<span class="chip ${k}"><span class="g" aria-hidden="true"></span>${l}</span>`;
const QS = [
  ['Econômica', 'Qual o custo de implantação e quem financia?', 'O texto não indica a fonte dos recursos.'],
  ['Social', 'Quais bairros ganham e quais perdem tempo de deslocamento?', 'Os efeitos podem se distribuir de forma desigual no território.'],
  ['Ambiental', 'Qual o efeito esperado sobre emissões na orla?', 'Depende da adesão ao transporte coletivo, premissa a testar.'],
  ['Jurídica', 'A medida é de competência municipal?', 'Verificar normas de trânsito e convênios aplicáveis.']];
const EVP = [['fact', 'Fato', 'A avenida da orla concentra linhas de ônibus nos horários de pico.', 'Fonte: a inserir'],
  ['hyp', 'Hipótese', 'A faixa exclusiva reduz o tempo de viagem no transporte coletivo.', 'Fonte: a inserir'],
  ['proj', 'Projeção', 'Tempo médio de deslocamento menor no cenário B, dentro de um intervalo.', 'Modelo POLIS · ilustrativo']];
const EVC = [['hyp', 'Hipótese', 'A perda de vagas de estacionamento afeta o comércio local.', 'Fonte: a inserir'],
  ['proj', 'Projeção', 'Congestionamento temporário durante a obra do corredor.', 'Modelo POLIS · ilustrativo']];
const ARGS = [['Perguntar a fonte de financiamento da obra.', 'Pergunta · econômica'], ['Cenário B: intervalo de tempo médio menor que A.', 'Projeção · cenários'],
  ['Impacto no comércio local ainda é hipótese.', 'Evidência · contra'], ['Cidades comparadas têm condições diferentes.', 'Comparação']];
const evRow = e => `<li class="ev">${chip(e[0], e[1])}<span>${e[2]}</span><span class="src">${e[3]}</span></li>`;
const top = (n, t) => `<div class="scr-top"><span class="mono">0${n} · ${t}</span><span class="cap">PL ilustrativo</span></div>`;
const check = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';
const S = [];
S.push(`${top(1, 'Documento')}<h3>Nova análise</h3>
<div class="file"><span class="ic" aria-hidden="true">PDF</span><span><b>PL_orla_2026.pdf</b><br><span class="cap" style="color:var(--text-secondary)">Exemplo · 24 páginas</span></span></div>
<ul class="checks"><li><span>Texto integral</span><span class="ok">Lido</span></li><li><span>Justificativa</span><span class="ok">Lida</span></li><li><span>Anexos técnicos (3)</span><span class="ok">Lidos</span></li></ul>
<div><span class="brk" style="color:var(--text-secondary)">Mobilidade urbana</span><p style="font-weight:600;margin-top:4px">Faixa exclusiva de ônibus na avenida da orla</p><p class="cap" style="color:var(--text-secondary)">Proposição ilustrativa usada nesta demonstração.</p></div>
<div class="foot"><p class="cap" style="font-weight:600">A análise vai produzir</p><ul class="checks">
<li><span>Leitura por 4 dimensões</span><span class="mono">02</span></li><li><span>Perguntas para o debate</span><span class="mono">03</span></li><li><span>Cenários com intervalo</span><span class="mono">04</span></li></ul>
<button class="btn btn-primary" type="button" data-go="1">Iniciar análise</button></div>`);
S.push(`${top(2, 'Análise')}<h3>Agentes por dimensão</h3>
${['social', 'econômico', 'ambiental', 'jurídico'].map(a => `<div class="agent"><div class="row"><span>Agente ${a}</span><span class="ok cap">Concluído</span></div><div class="bar pending" role="progressbar" aria-label="Agente ${a}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></div></div>`).join('')}
<div class="foot"><p class="h3" style="font-size:16px">Classificação das afirmações</p><div class="chips">${chip('fact', 'Fatos 7')}${chip('hyp', 'Hipóteses 4')}${chip('proj', 'Projeções 2')}</div><p class="cap" style="color:var(--text-secondary)">Contagens ilustrativas.</p></div>`);
S.push(`${top(3, 'Perguntas')}<h3>Perguntas estratégicas</h3><div>
${QS.map((q, i) => `<div class="acc"><button type="button" aria-expanded="${i === 0}" aria-controls="qa-${i}"><span class="tag">${q[0].toUpperCase()}</span><span class="q">${q[1]}</span><span class="sign" aria-hidden="true">${i === 0 ? '−' : '+'}</span></button><div class="ans" id="qa-${i}"${i === 0 ? '' : ' hidden'}><span>${q[2]}</span><span>${chip('hyp', 'Hipótese')}</span></div></div>`).join('')}
</div><div class="foot"><p class="cap" style="color:var(--text-secondary)">Cada pergunta nasce de uma lacuna no texto da proposição.</p></div>`);
S.push(`${top(4, 'Cenários')}<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>Simulação</h3>${chip('proj', 'Projeção')}</div>
<div class="seg" role="radiogroup" aria-label="Cenário" id="seg4"><button type="button" role="radio" aria-checked="false" tabindex="-1" data-v="A">A · Manter</button><button type="button" role="radio" aria-checked="true" tabindex="0" data-v="B">B · Faixa + corredor</button></div>
<div class="chart" id="chart4" role="img" aria-label="${C.bigLabel(30)}">${C.chartSvg(327, 180, 30, 'B', false)}</div>
<div class="ax" aria-hidden="true"><span>Ano 0</span><span>Ano 10</span><span class="u">Tempo médio · índice 100</span></div>
<p class="ranges" id="ranges4" aria-live="polite"><span class="a">A: ${C.rangeTxt('A', 30)}</span><span class="b">B: ${C.rangeTxt('B', 30)}</span></p>
<div class="sl"><label for="sl4"><span>Adesão ao transporte coletivo</span><output id="out4" for="sl4">30%</output></label><input type="range" id="sl4" min="0" max="100" step="1" value="30" aria-valuetext="30 por cento"></div>
<div class="foot"><p class="limit"><b>Limitação:</b> modelo ilustrativo. Variáveis e fontes a definir.</p></div>`);
S.push(`${top(5, 'Evidências')}<h3>A favor e contra</h3>
<div class="seg" role="radiogroup" aria-label="Lado da evidência" id="seg5"><button type="button" role="radio" aria-checked="true" tabindex="0" data-v="pro">A favor (3)</button><button type="button" role="radio" aria-checked="false" tabindex="-1" data-v="con">Contra (2)</button></div>
<ul id="evPro">${EVP.map(evRow).join('')}</ul><ul id="evCon" hidden>${EVC.map(evRow).join('')}</ul>
<div class="foot"><p class="cap" style="color:var(--text-secondary)">Status e fonte acompanham cada argumento, dos dois lados.</p></div>`);
S.push(`${top(6, 'Comparação')}<h3>Cidades comparáveis</h3><p class="cap" style="color:var(--text-secondary)">Dados ilustrativos. Fontes a inserir.</p>
<table class="mini"><caption class="vh">Cidades comparáveis, dados ilustrativos</caption><thead><tr><th scope="col">Indicador</th><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr></thead>
<tbody><tr><th scope="row">Faixa (km)</th><td>12</td><td>8</td><td>5</td></tr><tr><th scope="row">Tempo de viagem (%)</th><td>−9</td><td>−4</td><td class="nd">n.d.</td></tr><tr><th scope="row">Anos em operação</th><td>6</td><td>3</td><td>1</td></tr></tbody>
<tbody><tr class="grp"><th scope="colgroup" colspan="4">Condições que diferem</th></tr><tr><th scope="row">População</th><td class="nd" colspan="3">n.d.</td></tr><tr><th scope="row">Região / clima</th><td class="nd" colspan="3">n.d.</td></tr><tr><th scope="row">Orçamento</th><td class="nd" colspan="3">n.d.</td></tr></tbody></table>
<div class="foot"><p class="limit"><b>Limitação:</b> condições diferentes limitam a comparação.</p></div>`);
S.push(`${top(7, 'Sessão')}<h3>Argumentos para a sessão</h3><p class="cap" style="color:var(--text-secondary)">Próxima sessão ordinária · data a definir</p>
<ul>${ARGS.map(a => `<li class="arg"><span class="ck">${check}</span><span>${a[0]}<small>${a[1]}</small></span></li>`).join('')}</ul>
<div class="foot"><button class="btn btn-secondary" type="button" id="saveBtn">Salvar para a sessão</button><p class="cap" id="saveMsg" role="status" style="color:var(--text-secondary)">Disponível no plenário durante a sessão.</p></div>`);
const screens = S.map((c, i) => `<section class="scr" role="tabpanel" id="scr-${i}" aria-labelledby="tab-${i}" data-i="${i}">${c}</section>`).join('\n');

const ask = 'Pronto para a próxima sessão?';
const askHtml = `<span aria-hidden="true">${[...ask].map((ch, i) => ch === ' ' ? ' ' : `<span class="ch" style="--i:${i}">${ch}</span>`).join('')}</span>`;

const rep = {
  POSTER_HERO: svg(posterHero(), 'poster'), POSTER_1: svg(P1, 'poster on'), POSTER_2: svg(P2, 'poster on'), POSTER_3: svg(P3, 'poster on'),
  POSTER_M: [P1, P2, P3].map((p, k) => svg(p, 'poster' + (k === 0 ? ' on' : '')).replace('<svg ', `<svg data-k="${k}" `)).join(''),
  TABS: tabs, SCREENS: screens, ASK: askHtml,
  BIG_SVG: C.chartSvg(600, 340, 30, 'B', true), BIG_LABEL: C.bigLabel(30), BIG_TABLE: C.tableHtml(30),
  RA: C.rangeTxt('A', 30), RB: C.rangeTxt('B', 30), SCRIPT: mainJs.replace('/*CORE-START*/', '').replace('/*CORE-END*/', '')
};
for (const k in rep) html = html.split(`{{${k}}}`).join(rep[k]);
html = html.replace('</style>', posterCss + '</style>');
if (/\{\{[A-Z_0-9]+\}\}/.test(html)) throw new Error('placeholder left: ' + html.match(/\{\{[A-Z_0-9]+\}\}/)[0]);
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1), 'KB');
