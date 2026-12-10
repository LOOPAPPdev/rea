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
<ul class="checks"><li><span>Texto integral</span><span class="ok">✓ Lido</span></li><li><span>Justificativa</span><span class="ok">✓ Lida</span></li><li><span>Anexos técnicos (3)</span><span class="ok">✓ Lidos</span></li></ul>
<div><span class="brk" style="color:var(--text-secondary)">Mobilidade urbana</span><p style="font-weight:600;margin-top:4px">Faixa exclusiva de ônibus na avenida da orla</p><p class="cap" style="color:var(--text-secondary)">Proposição ilustrativa usada nesta demonstração.</p></div>
<div class="foot"><p class="cap" style="font-weight:600">A análise vai produzir</p><ul class="checks">
<li><span>Leitura por 4 dimensões</span><span class="mono">02</span></li><li><span>Perguntas para o debate</span><span class="mono">03</span></li><li><span>Cenários com intervalo</span><span class="mono">04</span></li></ul>
<button class="btn" type="button" data-go="1">Iniciar análise</button></div>`);
S.push(`${top(2, 'Análise')}<h3>Agentes por dimensão</h3>
${['social', 'econômico', 'ambiental', 'jurídico'].map(a => `<div class="agent"><div class="row"><span>Agente ${a}</span><span class="ok cap">✓ Concluído</span></div><div class="bar pending" role="progressbar" aria-label="Agente ${a}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></div></div>`).join('')}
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
<div class="foot"><button class="btn btn-ghost" type="button" id="saveBtn">Salvar para a sessão</button><p class="cap" id="saveMsg" role="status" style="color:var(--text-secondary)">Disponível no plenário durante a sessão.</p></div>`);
const screens = S.map((c, i) => `<section class="scr" role="tabpanel" id="scr-${i}" aria-labelledby="tab-${i}" data-i="${i}">${c}</section>`).join('\n');
