// Gera index.html: capítulos (31 passos do deck), pôsteres SVG por cena, telas do app, gráfico estático e scripts.
const fs = require('fs'), path = require('path'), dir = __dirname;
let html = fs.readFileSync(path.join(dir, 'src.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(dir, 'main.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(dir, 'engine.js'), 'utf8');
const threeJs = fs.readFileSync(path.join(dir, 'vendor', 'three.r128.min.js'), 'utf8');
const core = mainJs.split('/*CORE-END*/')[0].split('/*CORE-START*/')[1];
const C = new Function(core + '; return {series, paths, rangeTxt, tableHtml, chartSvg, bigLabel};')();

/* ---------- pôsteres (uma imagem fixa por cena, mesma geometria da cena 3D) ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const f = n => +n.toFixed(1);
const svg = (inner, s) => `<svg class="poster${s === 1 ? ' on' : ''}" data-s="${s}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;
const RB = [[.72, .86, .10, 'pw'], [1.3, .78, .30, 'p3'], [1.8, .72, .62, 'p5'], [2.3, .80, .05, 'p4'], [2.8, .68, .45, 'p7'], [3.35, .9, .2, 'p9'], [3.85, .6, .7, 'p9']];
const TILT = [[0, 0], [.38, -.22], [-.28, .42], [.55, .18], [-.46, -.34], [.12, .22], [-.18, -.1]];
function rings(cx, cy, k, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < 120; i++) { const a = R() * 6.283, d = 300 + R() * 420; s += `<circle class="dot" cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d * .55)}" r="${f(1 + R() * 1.8)}" opacity="${f(.2 + R() * .5)}"/>`; }
  RB.forEach((b, i) => { const rx = b[0] * k * Math.cos(TILT[i][1]), ry = b[0] * k * Math.cos(TILT[i][0]) * .9;
    s += `<ellipse class="${b[3]}" cx="${cx}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" pathLength="100" stroke-dasharray="${f(b[1] * 100)} 100" stroke-dashoffset="${f(-b[2] * 100)}" stroke-width="${i < 5 ? 7 : 3}" fill="none" transform="rotate(${f(TILT[i][1] * 40)} ${cx} ${cy})"/>`; });
  return s + `<circle class="core" cx="${cx}" cy="${cy}" r="24"/>`;
}
function network() {
  const R = rng(21), P = []; for (let i = 0; i < 72; i++) { const a = R() * 6.283, d = 60 + Math.sqrt(R()) * 330; P.push([1050 + Math.cos(a) * d * 1.3, 450 + Math.sin(a) * d * .9]); }
  let s = '';
  P.forEach((p, i) => P.map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2]).filter(e => e[0] > i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => s += `<line class="p7" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(P[j][0])}" y2="${f(P[j][1])}" stroke-width="1.5"/>`));
  P.forEach((p, i) => s += `<circle class="${[5, 23, 41].includes(i) ? 'core' : 'dot'}" cx="${f(p[0])}" cy="${f(p[1])}" r="${[5, 23, 41].includes(i) ? 8 : 5}"/>`);
  return s + `<circle class="core" cx="1050" cy="450" r="18"/>`;
}
const iso = (x, z) => [1050 + (x - z) * 46, 380 + (x + z) * 23];
function city() {
  let s = `<polygon class="water" points="${[iso(-7, 7.2), iso(9, 7.2), iso(9, 14), iso(-7, 14)].map(p => p.map(f).join(',')).join(' ')}"/>`;
  for (let i = 0; i < 10; i++) { const c = -6.3 + 1.4 * i, a = iso(c, -6.3), b = iso(c, 6.3), d = iso(-6.3, c), e = iso(6.3, c);
    s += `<line class="p9" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/><line class="p9" x1="${f(d[0])}" y1="${f(d[1])}" x2="${f(e[0])}" y2="${f(e[1])}"/>`; }
  const R = rng(5);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i - 4) * 1.4, z = (j - 4) * 1.4, h = (12 + R() * 40) * (1 + Math.max(0, 1 - Math.hypot(x, z) / 7)), p = iso(x, z);
    s += `<rect class="${j === 8 ? 'bld2' : 'bld'}" x="${f(p[0] - 11)}" y="${f(p[1] - h)}" width="22" height="${f(h)}"/>`; }
  const a = iso(.7, -6.3), b = iso(.7, 6.3); s += `<line class="pw" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke-width="7"/>`;
  for (let i = 0; i < 90; i++) { const c = -6.3 + 1.4 * Math.floor(R() * 10), u = R() * 12.6 - 6.3, p = R() < .5 ? iso(u, c) : iso(c, u); s += `<rect class="car" x="${f(p[0] - 3)}" y="${f(p[1] - 2)}" width="6" height="4"/>`; }
  return s;
}
function phone(cx) { let s = ''; for (let k = 0; k < 7; k++) { const w = 150 + k * 6 * 4, h = 315 + k * 6 * 4; s += `<rect class="${k ? (k > 4 ? 'p9' : 'p5') : 'pw'}" x="${cx - w / 2}" y="${450 - h / 2}" width="${w}" height="${h}" rx="${20 + k * 3}" fill="none" stroke-width="${k ? 3 : 4}" opacity="${k > 4 ? .6 : 1}"/>`; } return s; }
function chamber() {
  let s = `<rect class="scr" x="840" y="140" width="420" height="236"/><text class="scrt" x="870" y="196">POLIS</text><text class="scrs" x="870" y="232">Faixa exclusiva de ônibus</text>`;
  for (let k = 1; k <= 5; k++) { const n = 12 + (k - 1) * 3, r = 150 + k * 60; for (let i = 0; i < n; i++) { const a = Math.PI + .18 + (Math.PI - .36) * i / (n - 1); const x = 1050 + r * Math.cos(a) * 1.4, y = 470 - r * Math.sin(a) * .55;
    s += `<rect class="${k === 3 && i === 13 ? 'seat2' : 'seat'}" x="${f(x - 9)}" y="${f(y - 6)}" width="18" height="12"/>`; } }
  return s + `<rect class="seat" x="1000" y="440" width="100" height="30"/>`;
}
const POST = { 1: rings(1100, 450, 95, 7), 2: network(), 3: city(), 4: phone(800), 5: phone(1150), 6: chamber(), 7: rings(1180, 450, 80, 9) };
const posterCss = `.pw{stroke:var(--p-white)}.p3{stroke:var(--p-grey-300)}.p4{stroke:var(--p-grey-400)}.p5{stroke:var(--p-grey-500)}.p7{stroke:var(--p-grey-700)}.p9{stroke:var(--p-grey-900);stroke-width:1.5}
.dot{fill:var(--p-grey-300)}.core{fill:var(--p-white)}.water{fill:var(--p-grey-900);opacity:.5}.bld{fill:var(--p-grey-900)}.bld2{fill:var(--p-grey-500)}.car{fill:var(--p-grey-700)}
.scr{fill:var(--p-graphite);stroke:var(--p-grey-500);stroke-width:2}.scrt{fill:var(--p-white);font:600 28px var(--font-sans)}.scrs{fill:var(--p-grey-300);font:400 20px var(--font-sans)}.seat{fill:var(--p-grey-900)}.seat2{fill:var(--p-white)}
`;
const posters = list => list.map((s, i) => svg(POST[s], s).replace(' on"', '"').replace('class="poster"', `class="poster${i === 0 ? ' on' : ''}"`)).join('');

/* ---------- telas do app (as mesmas sete do deck) ---------- */
eval(fs.readFileSync(path.join(dir, 'screens.js'), 'utf8').replace(/^const /gm, 'var '));

/* ---------- capítulos ---------- */
const SC = ['A decisão', 'Complexidade e ciência', 'Simulação de cenários', 'A transformação POLIS', 'Demonstração do produto', 'Aplicação parlamentar', 'Síntese'];
const COUNT = { 1: 5, 2: 5, 3: 5, 4: 3, 5: 7, 6: 3, 7: 3 };
const kk = id => `Cena ${id[0]} · ${SC[+id[0] - 1]} · ${id.charCodeAt(1) - 96} de ${COUNT[id[0]]}`;
const items = l => `<ul class="items">${l.map(i => `<li><span class="t">${i[0]}</span><b>${i[1]}</b><span>${i[2]}</span></li>`).join('')}</ul>`;
const step = (id, title, body, extra = '', attrs = '') => `<article class="st rv" data-step="${id}" id="p-${id}" aria-labelledby="t-${id}"${attrs}><div class="plate"><span class="kk mono">${kk(id)}</span><h3 class="dlg" id="t-${id}">${title}</h3>${body ? `<p class="lead">${body}</p>` : ''}${extra}</div></article>`;
const intro = (bar, id, h, lead) => `<div class="intro rv"><div class="wrap"><div class="chap-bar brk">${bar.map(b => `<span>${b}</span>`).join('')}</div><div class="statement"><h2 class="dxl" id="${id}">${h}</h2><p class="lead measure">${lead}</p></div></div></div>`;
const mst = list => `<div class="mst stage" aria-hidden="true">${posters(list)}</div>`;

const sim3 = `<div class="sim3">
<div class="seg" role="radiogroup" aria-label="Cenário" data-sim="seg"><button type="button" role="radio" aria-checked="false" tabindex="-1" data-v="A">A · Manter</button><button type="button" role="radio" aria-checked="true" tabindex="0" data-v="B">B · Faixa + corredor</button></div>
<div class="sl"><label for="sl3"><span>Adesão ao transporte coletivo</span><output data-sim="out" for="sl3">30%</output></label><input type="range" id="sl3" data-sim="sl" min="0" max="100" step="1" value="30" aria-valuetext="30 por cento"></div>
<p class="ranges" data-sim="ranges" aria-live="polite"><span class="a">A: ${C.rangeTxt('A', 30)}</span><span class="b">B: ${C.rangeTxt('B', 30)}</span></p>
<p class="cap sub-d">Na cena, o volume e o brilho dos carros acompanham o cenário: mais claro, mais congestionado. Projeção ilustrativa.</p></div>`;

const hero = `<section class="chap hero" id="topo" data-step="1a" aria-labelledby="h-hero">
  <div class="wrap">
    <div class="plate">
      <p class="kick brk ln" style="--i:0">Inteligência legislativa sistêmica</p>
      <h1 class="dxl ln" id="h-hero" style="--i:1">Compreender sistemas. Antecipar consequências. Apoiar decisões.</h1>
      <p class="sub lead ln" style="--i:2">No centro, uma proposição legislativa em análise na câmara municipal. Ciência de sistemas acessível a quem decide, com fontes visíveis e incerteza declarada.</p>
      <div class="btn-row ln" style="--i:3"><a class="btn" href="#demonstracao">Solicitar demonstração</a><a class="btn btn-text" href="#metodo">Ver o método</a></div>
    </div>
    <div class="hstage stage" aria-hidden="true">${posters([1])}</div>
  </div>
  <div class="wrap wm"><p class="wordmark" aria-hidden="true">${[...'POLIS'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</p>
    <div class="meta" aria-label="Sobre esta página">
      <p class="ln" style="--i:4">Você está entrando no POLIS</p><p class="ln" style="--i:5">Tempo: 3 min de rolagem</p>
      <p class="ln" style="--i:6">31 passos · 7 cenas</p><p class="ln" style="--i:7">Dados desta página são ilustrativos</p>
    </div>
  </div>
</section>`;

const problema = `<section class="chap" id="problema" aria-labelledby="h-prob">
${intro(['A · O problema', '[ Cenas 1 e 2 ]', '9 passos'], 'h-prob', 'Toda decisão pública é um sistema.', 'Uma proposição mexe com pessoas, orçamento, território e lei ao mesmo tempo. Mudar uma parte altera as outras.')}
<div class="wrap">${mst([1, 2])}
${step('1b', 'Dimensão social', 'Quem é afetado: moradores, trabalhadores, usuários de serviços públicos.')}
${step('1c', 'Dimensão econômica', 'Custos, orçamento, emprego e atividade local, no curto e no longo prazo.')}
${step('1d', 'Dimensões ambiental e jurídica', 'Efeitos sobre o território e os recursos naturais. Competências, normas e limites legais.')}
${step('1e', 'Um sistema interligado', 'As dimensões não giram isoladas. Uma mudança em uma delas altera as outras.')}
${step('2a', 'Uma rede de relações', 'Atores, variáveis e consequências formam uma rede. Cada nó influencia outros nós.')}
${step('2b', 'Wicked problems', 'Problemas públicos sem formulação única nem solução definitiva. Cada intervenção muda o próprio problema.', items([['Origem', 'Rittel e Webber, 1973', 'Conceito formulado no campo do planejamento urbano.']]))}
${step('2c', 'Ciência para sistemas complexos', 'Três campos ajudam a ler o problema antes de agir.', items([['Sistemas', 'Ciência de sistemas', 'Mapeia relações e ciclos de retroalimentação.'], ['Complexidade', 'Teoria da complexidade', 'Explica efeitos que emergem da interação entre as partes.'], ['Simulação', 'Simulação computacional', 'Testa hipóteses em modelos antes de testá-las na cidade.']]))}
${step('2d', 'Referências internacionais', 'Instituições que aplicam ciência de sistemas a decisões públicas.', items([['EUA', 'MIT', 'Dinâmica de sistemas. Caso e fonte a confirmar.'], ['Reino Unido', 'Instituição a confirmar', 'Caso e fonte a confirmar.'], ['Países Baixos', 'Instituição a confirmar', 'Caso e fonte a confirmar.']]))}
${step('2e', 'A lacuna de acesso', 'Os modelos existem, mas raramente chegam a quem vota. Linguagem técnica, tempo e acesso separam a análise científica da decisão parlamentar.')}
</div></section>`;

const metodo = `<section class="chap" id="metodo" aria-labelledby="h-met">
${intro(['B · O método', '[ Território · Cenários · Transformação ]', '7 passos'], 'h-met', 'Ver a rede sobre a cidade, antes de votar.', 'A rede é projetada sobre o território. Um corredor entra no modelo, o sistema reage, e os cenários aparecem como intervalos.')}
<div class="wrap">${mst([3, 4])}
${step('3a', 'Do modelo ao território', 'A rede é projetada sobre a cidade. Cada nó passa a ser um ponto do território.')}
${step('3b', 'Trânsito', 'Fluxos de veículos nos eixos viários. Quanto maior o volume, menor a velocidade.')}
${step('3c', 'Orla de Santos', 'Uma faixa densa entre a cidade e o mar. Decisões ali afetam mobilidade, comércio e paisagem.')}
${step('3d', 'Projetos de infraestrutura', 'Um novo corredor entra no modelo. O sistema reage em cadeia.')}
${step('3e', 'Comparar cenários', 'Premissas diferentes levam a resultados possíveis diferentes. Ajuste a premissa e compare os intervalos.', sim3)}
${step('4a', 'Um único sistema', 'Dimensões, rede e território convergem em uma só unidade.')}
${step('4b', 'Do sistema ao dispositivo', 'A complexidade fica no modelo. Na tela, o essencial para decidir.')}
</div></section>`;

const P5 = [['4c', 'POLIS', 'Inteligência legislativa sistêmica para câmaras municipais. Use as telas ao lado: elas funcionam.', 0]].concat(TABS.map((t, i) => ['5' + String.fromCharCode(97 + i), t[1], t[2], i]));
const ptabs = TABS.map((t, i) => `${i ? '<span class="sep" aria-hidden="true"></span>' : ''}<button class="ptab" role="tab" id="tab-${i}" aria-controls="scr-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">0${i + 1}<span class="vh"> ${t[0]}</span></button>`).join('');
const produto = `<section class="chap" id="produto" aria-labelledby="h-prod">
${intro(['C · O produto', '[ 7 telas ]', '8 passos'], 'h-prod', 'Na tela, o essencial para decidir.', 'Sete telas reais, em HTML: da proposição enviada aos argumentos prontos para a sessão. A simulação da tela 04 funciona.')}
<div class="wrap prod">
  <div class="pleft">
    <div class="pside"><div class="plate"><div class="ptabs" role="tablist" aria-label="Telas do aplicativo" id="tabs">${ptabs}</div><p class="pcur" id="pcur"><b>${TABS[0][1]}.</b> ${TABS[0][2]}</p></div></div>
    <div class="psteps">${P5.map(p => step(p[0], p[1], p[2], '', ` data-screen="${p[3]}"`)).join('\n')}</div>
  </div>
  <div class="device" id="device"><div class="frame" id="frame"><span class="notch" aria-hidden="true"></span><div class="screens" id="screens">
${screens}
  </div></div><div class="dots" aria-hidden="true" id="dots"></div></div>
</div></section>`;

const evid = `<section class="light alt sec" id="evidencia" aria-labelledby="h-ev">
  <div class="wrap evid">
    <div>
      <h2 class="dxl rv" id="h-ev">Faixa, não número.</h2>
      <p class="lead rv measure sub-l" style="margin-top:var(--space-5)">Fato, hipótese e projeção se distinguem na redação, no selo e na forma do glifo. Toda projeção mostra seu intervalo e o que ela não consegue mostrar.</p>
      <ul class="states">
        <li class="rv" style="--i:0"><span>${chip('fact', 'Fato')}</span><p>Afirmação verificada, com fonte citada. Ex.: a avenida da orla concentra linhas de ônibus no pico.</p></li>
        <li class="rv" style="--i:1"><span>${chip('hyp', 'Hipótese')}</span><p>Relação plausível, ainda sem comprovação local. Ex.: a perda de vagas afeta o comércio.</p></li>
        <li class="rv" style="--i:2"><span>${chip('proj', 'Projeção')}</span><p>Saída de modelo, sempre com faixa de intervalo, premissas e nota de limitação.</p></li>
      </ul>
    </div>
    <figure class="cpanel rv" aria-labelledby="cpT">
      <div class="cpanel-h"><h3 class="h3" id="cpT">Tempo médio de deslocamento na orla</h3>${chip('proj', 'Projeção')}</div>
      <div class="legend"><span><span class="k" aria-hidden="true"></span>A · Manter como está</span><span><span class="k b" aria-hidden="true"></span>B · Faixa + corredor</span></div>
      <div class="chart big" id="bigChart" role="img" aria-label="${C.bigLabel(30)}">${C.chartSvg(600, 340, 30, 'B', true)}</div>
      <div class="ax" aria-hidden="true"><span>Ano 0</span><span>Ano 10</span><span class="u">Índice 100 = tempo atual</span></div>
      <p class="ranges" data-sim="ranges"><span class="a">A: ${C.rangeTxt('A', 30)}</span><span class="b">B: ${C.rangeTxt('B', 30)}</span></p>
      <div><p class="cap" style="font-weight:600;margin-bottom:var(--space-2)">Premissas</p>
        <ul class="prem"><li>Adesão ao transporte coletivo: <span class="adv">30</span>% (ajuste no passo 3e ou na tela 04)</li><li>Horizonte de 10 anos, índice 100 no ano 0</li><li>Intervalo cresce com o horizonte: incerteza acumulada</li></ul>
        <p class="cap sub-l" style="margin-top:var(--space-2)">Fontes: 0 de 3 inseridas. Modelo ilustrativo.</p></div>
      <details><summary>Tabela de dados do gráfico</summary><div class="tscroll" role="region" aria-label="Tabela de dados do gráfico, rolável" tabindex="0"><table class="mini" id="bigTable">${C.tableHtml(30)}</table></div></details>
      <p class="limit"><b>Limitação:</b> modelo ilustrativo. Não mostra efeitos durante a obra nem a distribuição por bairro. Premissas, variáveis e fontes a definir.</p>
    </figure>
  </div>
</section>`;

const nd = '<td class="nd">n.d.</td>';
const cmp = `<section class="light sec" id="comparacao" aria-labelledby="h-cmp">
  <div class="wrap">
    <div class="head2"><h2 class="dlg rv" id="h-cmp">Outras cidades, e as condições que as diferenciam.</h2><p class="lead rv measure sub-l">Uma comparação só ajuda se mostrar o que muda de um lugar para outro. Esse grupo nunca se recolhe.</p></div>
    <div class="tscroll rv" role="region" aria-label="Comparação entre cidades, rolável na horizontal" tabindex="0">
      <table class="cmp"><caption>Faixas exclusivas de ônibus em cidades comparáveis</caption>
        <thead><tr><th scope="col">Indicador</th><th scope="col">Cidade A</th><th scope="col">Cidade B</th><th scope="col">Cidade C</th></tr></thead>
        <tbody><tr><th scope="row">Extensão da faixa (km)</th><td>12</td><td>8</td><td>5</td></tr><tr><th scope="row">Variação do tempo de viagem (%)</th><td>−9</td><td>−4</td>${nd}</tr><tr><th scope="row">Anos em operação</th><td>6</td><td>3</td><td>1</td></tr></tbody>
        <tbody><tr class="grp"><th scope="colgroup" colspan="4">Condições que diferem</th></tr><tr><th scope="row">População (mil hab.)</th>${nd + nd + nd}</tr><tr><th scope="row">Região e clima</th>${nd + nd + nd}</tr><tr><th scope="row">Orçamento de mobilidade (R$ mi/ano)</th>${nd + nd + nd}</tr></tbody>
      </table>
    </div>
    <p class="limit tnote rv"><b>Limitação:</b> dados ilustrativos, fontes a inserir. Cidades com condições diferentes não antecipam o resultado da sua: indicam o que vale investigar.</p>
  </div>
</section>`;

const card = (n, h, p) => `<li class="card"><div class="rule"></div><span class="num" aria-hidden="true">0${n}</span><h3 class="h3">${h}</h3><p>${p}</p></li>`;
const camaras = `<section class="chap" id="camaras" aria-labelledby="h-cam">
${intro(['F · Aplicação parlamentar', '[ Plenário ]', '5 passos'], 'h-cam', 'A análise sai do celular e chega à sessão.', 'Antes, durante e depois da sessão, com as mesmas fontes, os mesmos intervalos e as mesmas limitações.')}
<div class="wrap">${mst([6, 7])}
${step('6a', 'O plenário', 'A análise sai do celular e chega à sessão.')}
${step('6b', 'Pedido de palavra', 'Uma vereadora consulta o POLIS e levanta a mão.')}
${step('6c', 'No telão do plenário', 'A análise feita antes da sessão aparece para todos os presentes: a proposição, os dois cenários com seus intervalos, as evidências a favor e contra, a comparação entre cidades e a declaração de limites do POLIS.')}
${step('7a', 'Analisar. Simular. Decidir.', 'Três verbos, nessa ordem. O terceiro é sempre de quem tem o mandato.')}
<article class="st" data-step="7b" id="p-7b" aria-labelledby="t-7b"><div class="wide rv" style="width:100%">
  <span class="kk mono sub-d">${kk('7b')}</span><h3 class="dlg" id="t-7b" style="margin-top:var(--space-3)">Três momentos</h3>
  <ol class="cards">${card(1, 'Antes da sessão', 'Analisar a proposição, as evidências e as perguntas estratégicas. Montar os argumentos.')}${card(2, 'Durante a sessão', 'Apresentar cenários e argumentos no celular ou no telão do plenário, para todos os presentes.')}${card(3, 'Depois da sessão', 'Revisitar as premissas quando os dados reais chegarem. Registrar o que o modelo acertou e o que não.')}</ol>
  <figure class="proof" style="margin-top:var(--space-8)"><div class="ends brk"><span>[ Fontes citadas</span><span>Limites declarados ]</span></div>
    <blockquote><p>Toda afirmação traz <b>status e fonte</b>. Toda projeção traz <b>intervalo e limitação</b>. Toda comparação mostra <b>as condições que diferem</b>.</p></blockquote>
    <figcaption class="cap sub-d">Prova de método. Ainda não há câmara-piloto: esta seção receberá dados de uso reais quando houver.</figcaption></figure>
</div></article>
</div></section>`;

const ask = 'Pronto para a próxima sessão?';
const cta = `<section class="chap cta" id="demonstracao" data-step="7c" aria-labelledby="h-cta">
<div class="wrap">${mst([7])}
<div class="st"><div class="wide">
  <span class="kk mono sub-d">${kk('7c')}</span>
  <h2 class="ask" id="h-cta" aria-label="${ask}" style="margin-top:var(--space-3)"><span aria-hidden="true">${[...ask].map((ch, i) => ch === ' ' ? ' ' : `<span class="ch" style="--i:${i}">${ch}</span>`).join('')}</span></h2>
  <p class="then lead measure">Compreender sistemas. Antecipar consequências. Apoiar decisões. Peça uma demonstração com uma proposição da sua câmara: respondemos em até 5 dias úteis com data e roteiro de 45 minutos.</p>
  <form class="form" id="form" novalidate>
    <div class="two">
      <div class="fld"><label for="fNome">Nome</label><input id="fNome" name="nome" autocomplete="name" aria-describedby="eNome"><p class="err" id="eNome" hidden></p></div>
      <div class="fld"><label for="fMail">E-mail institucional</label><input id="fMail" name="email" type="email" autocomplete="email" inputmode="email" aria-describedby="eMail"><p class="err" id="eMail" hidden></p></div>
    </div>
    <div class="fld"><label for="fCam">Câmara municipal</label><input id="fCam" name="camara" autocomplete="organization" aria-describedby="eCam"><p class="err" id="eCam" hidden></p></div>
    <div><button class="btn" id="fBtn" type="submit">Solicitar demonstração</button></div>
    <div id="fDone" role="status"></div>
  </form>
</div></div></div></section>`;

const rep = { POSTERS: posters([1, 2, 3, 4, 5, 6, 7]), CHAPTERS: [hero, problema, metodo, produto, evid, cmp, camaras, cta].join('\n'),
  THREE: threeJs, ENGINE: engineJs, SCRIPT: mainJs.replace('/*CORE-START*/', '').replace('/*CORE-END*/', '') };
for (const k in rep) html = html.split(`{{${k}}}`).join(rep[k]);
html = html.replace('</style>', posterCss + '</style>');
if (/\{\{[A-Z_0-9]+\}\}/.test(html)) throw new Error('placeholder left: ' + html.match(/\{\{[A-Z_0-9]+\}\}/)[0]);
fs.writeFileSync(path.join(dir, 'index.html'), html);
// Saída de publicação (Cloudflare Workers, assets estáticos): só o que vai ao ar, nunca os fontes.
const out = path.join(dir, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(dir, 'cloudflare', '_headers'), path.join(out, '_headers'));
console.log('index.html', (html.length / 1024).toFixed(1), 'KB');
