// Testes de tela dos quatro métodos: a tela Métodos (documentação, parâmetros do CR1 e os dados do Personalizado), a escolha do método na análise,
// empresas digitadas, importadas e percentuais diretos no Personalizado, rotas antigas e a migração de dados antigos.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path'), os = require('os');
const D = path.join(__dirname, 'dados'), TMP = os.tmpdir();
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const txt = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
// campo vazio sem motivo fica em âmbar: nos testes que não são do marcador, todos os pendentes recebem um motivo
const explicar = p => p.evaluate(() => { const d = UI.atual.dados; d.semDado = d.semDado || {}; for (const c of pendentes(d)) d.semDado[c] = CAMPOS_SEM_DADO[c].ops[0]; atualizarSemDado(); atualizarCabecalho(); });
const salvarAnalise = async (p, espera = 300) => { await explicar(p); await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(espera); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.route('**/brasilapi.com.br/**', r => r.abort());
  await p.goto(URL);
  const ir = async (pg, h) => { await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(300); };
  const cartao = (pg, m) => txt(pg, `.tipo:has(h3:text-is("${m}"))`);

  // 1. a tela Métodos: um item só no menu, documentação por método e a área de entrada do Personalizado
  check('Ajuda: Métodos no lugar de Calibração, Parâmetros e Metodologia', await p.locator('#painel-ajuda a[href="#/metodos"]').count() === 1 && !/Calibração|Parâmetros|Metodologia/.test(await txt(p, '#nav')));
  await ir(p, '#/metodos');
  check('66 seções em 11 grupos, com uma só de entrada de dados', await p.locator('section.met-sec').count() === 66 && (await p.$$eval('.doc-ind .ind-grupo', g => g.map(x => x.textContent).join('|'))) === 'Visão geral|Vezen BR|CR1|FGV|Personalizado|Vezen MX|Vezen AR|Vezen CL|Vezen CO|Vezen PE|Vezen US' && await p.locator('section.met-entrada').count() === 1 && (await txt(p, '#pers-dados-t')).includes('entrada de dados'));
  check('Atualização dos dados: automáticos, revisão anual, por lei e fixos', (await p.locator('#met-manutencao .d-bloco h3').allTextContents()).join('|') === 'Atualizados sozinhos|Revisão anual|Mudam quando a regra ou o censo muda|Não envelhecem');
  await p.fill('#met-busca', 'febraban');
  await p.waitForTimeout(150);
  const visiveis = await p.$$eval('section.met-sec', ss => ss.filter(s => !s.hidden).map(s => s.id));
  check('busca nos métodos mostra só as seções com a palavra', visiveis.includes('met-manutencao') && !visiveis.includes('cr1-metodo') && visiveis.length < 66, visiveis.join(','));
  check('busca esconde no índice as seções que não aparecem', await p.locator('.doc-ind [data-alvo="cr1-metodo"]').isHidden() && await p.locator('.doc-ind [data-alvo="met-manutencao"]').isVisible());
  await p.fill('#met-busca', 'xyzsemresultado');
  await p.waitForTimeout(150);
  check('busca sem resultado avisa', (await p.textContent('#met-conta')).includes('Nenhuma seção'));
  await p.fill('#met-busca', '');
  await p.waitForTimeout(150);
  check('busca vazia mostra tudo de novo', await p.locator('section.met-sec:visible').count() === 66);
  check('cartões dos quatro métodos', /Disponível|análise/.test(await cartao(p, 'Vezen BR')) && /Disponível/.test(await cartao(p, 'CR1')) && /Disponível/.test(await cartao(p, 'FGV')) && /Sem lista/.test(await cartao(p, 'Personalizado')), await cartao(p, 'Personalizado'));
  const cr1 = await txt(p, '#cr1-parametros');
  check('CR1: versão, data, segmentos e a tabela por estado', /Versão CR1, de \d\d\/\d\d\/\d{4}: 14 segmentos, % de investimento em TI \(CAPEX\)/.test(cr1) && await p.locator('#cr1-parametros table.tab-cr1 tbody tr').count() === 14 && await p.locator('#cr1-parametros th:text-is("CE")').count() === 1, cr1.slice(0, 160));
  check('CR1: documentação com a fórmula, sem nome de pessoa, o CAPEX e as versões', !/Carol/.test(await txt(p, '#cr1-metodo') + await txt(p, '#cr1-parametros')) && /F\s*=\s*R · p\s*seg,UF/.test((await txt(p, '#cr1-metodo')).replace(/\s+/g, ' ')) && /CAPEX/.test(await txt(p, '#cr1-metodo')) && /gerar-calibracao/.test(await txt(p, '#cr1-versoes')));
  check('Vezen: origem das fórmulas, Índice G e CAPU da FGV', /Índice G/.test(await txt(p, '#met-caminhos')) && /FGVcia/.test(await txt(p, '#met-caminhos')) && /CAPEX \+ OPEX/.test(await txt(p, '#met-caminhos')));
  check('FGV: fórmula, links da calculadora e da pesquisa, seis setores', /PDCA TI/.test(await txt(p, '#fgv-metodo')) && await p.locator('#fgv-metodo a[href="https://www.pdcati.com.br/benchmarking-ti/"]').count() === 1 && await p.locator('#fgv-metodo a[href*="pesti_fgvcia_2025.pdf"]').count() === 1 && await p.locator('#fgv-parametros table >> nth=0').locator('tbody tr').count() === 6 && /21,0%/.test(await txt(p, '#fgv-parametros')));
  check('Vezen: fontes em tabela e parâmetros fixos', /parâmetros do Vezen BR são fixos/.test(await txt(p, '#met-fontes')) && await p.locator('#met-fontes tbody tr').count() >= 30 && /Brasscom/.test(await txt(p, '#met-fontes')));
  check('Personalizado: a seção leva à tela da lista', await p.locator('#pers-dados a[href="#/personalizado"]').count() === 1 && /Sem lista enviada/.test(await txt(p, '#pers-dados')));
  check('testes 131 de 131', /131 de 131/.test(await txt(p, '#met-testes')), (await txt(p, '#met-testes')).match(/\d+ de \d+/)[0]);

  // 2. análise nova: o passo Receita primeiro; o método fica no passo Investimento em TI, com o valor de cada um
  const passo = async et => { await p.evaluate(e => navegar(hashEtapa(UI.atual, e)), et); await p.waitForTimeout(450); };
  await ir(p, '#/empresas'); await p.evaluate(() => novaAnalise()); await p.waitForTimeout(200); await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(300);
  await p.fill('#f-nome', 'Teste Serviços'); await p.selectOption('#f-setor', 'administrativo/'); await p.selectOption('#f-uf', 'SP');
  await p.fill('#f-faturamento', '300.000.000'); await p.fill('#f-funcionarios', '600'); await p.waitForTimeout(400);
  await passo('ti');
  check('Investimento em TI: os quatro métodos do Brasil em cartões, o Personalizado por último', (await p.$$eval('.comecos-met .comeco', cs => cs.map(c => c.dataset.v).join())) === 'base,padrao,fgv,propria');
  await p.click('[data-acao=escolher-modo][data-v=base]'); await p.waitForTimeout(500);
  // o método escolhido na entrada se troca no menu do cartão; o que estimar (CAPEX, OPEX) também fica no cartão
  const menuMet = async () => { await p.click('#painel [data-acao=menu-metodo]'); await p.waitForTimeout(250); };
  const metodo = async v => { await menuMet(); await p.click(`#pop [data-acao=escolher-metodo][data-v=${v}]`); await p.waitForTimeout(700); };
  const escopo = async v => { await p.click(`#painel .cr-escopo .seg-op:has(#f-escopo-${v})`); await p.waitForTimeout(700); };
  check('sem etapa nem seletor de método no formulário', await p.locator('#sec-metodo, #form .modo-op, #form input[data-modo]').count() === 0);
  await menuMet();
  check('o método escolhido fica marcado no menu do cartão', await p.evaluate(() => [...document.querySelectorAll('#pop [data-acao=escolher-metodo]')].filter(i => i.getAttribute('aria-checked') === 'true').map(i => i.dataset.v).join()) === 'base' && (await txt(p, '#painel [data-acao=menu-metodo]')) === 'Vezen BR');
  const dis = await p.evaluate(() => [...document.querySelectorAll('#pop [data-acao=escolher-metodo]')].map(i => i.dataset.v + ':' + i.disabled).join(','));
  check('Personalizado pode ser escolhido sem dados (pede a lista)', dis === 'base:false,padrao:false,fgv:false,propria:false', dis);
  const v0 = await txt(p, '#cr-valor');
  check('o menu mostra quanto daria o CR1', /R\$/.test(await txt(p, '#pop [data-v=padrao] small')), await txt(p, '#pop [data-v=padrao]'));
  check('nomes e descrições dos métodos', /^Vezen BR/.test(await txt(p, '#pop [data-v=base]')) && /^Sem lista enviada/.test(await txt(p, '#pop [data-v=propria] small')) && await p.evaluate(() => descModo('padrao') === 'CAPEX por segmento e estado'));
  await p.click('#pop [data-acao=escolher-metodo][data-v=padrao]'); await p.waitForTimeout(900);
  const v1 = await txt(p, '#cr-valor');
  // só os campos que entram na conta: nos métodos por percentual somem usuários e a equipe; com gasto de TI do ano, também no Vezen
  const campos = () => p.evaluate(() => ['f-funcionarios', 'f-usuarios', 'sec-ti', 'sec-gasto'].filter(id => document.getElementById(id)).join());
  await p.abrir('#sec-pct .pct-uso');
  check('CR1: o passo mostra o percentual do segmento, sem campos de TI', await campos() === '' && await p.locator('#sec-pct').count() === 1 && /3,00%/.test(await txt(p, '#sec-pct')));
  await passo('receita');
  await p.abrir('#f-funcionarios');
  const camposCR1 = await campos();
  await p.abrir('#f-setor');
  check('CR1: no passo Receita, o segmento da lista única, estado, receita e funcionários', camposCR1 === 'f-funcionarios' && await p.locator('#f-setor').count() === 1 && await p.locator('#f-segCR, #f-segFGV, #f-municipio').count() === 0 && await p.inputValue('#f-setor') === 'administrativo/' && await p.evaluate(() => !pendentes(UI.atual.dados).some(c => SO_VEZEN.includes(c))), await campos());
  check('Vezen: todos os campos, e eles somem com gasto de TI do ano', await p.evaluate(() => { const d = JSON.parse(JSON.stringify(UI.atual.dados)); d.modo = 'base'; const antes = SO_VEZEN.filter(c => entraNaConta(d, c)).length; d.gastoDeclarado = { v: 1e6, o: 'oficial' }; return antes === SO_VEZEN.length && !SO_VEZEN.some(c => entraNaConta(d, c)) && entraNaConta(d, 'funcionarios'); }));
  await passo('ti');
  check('CR1 muda o valor e usa só o caminho do percentual', v0 !== v1 && await p.evaluate(() => modoDe(UI.atual.dados) === 'padrao' && calc(UI.atual.dados).ests.map(e => e.cod).join() === 'EP') && (await txt(p, '#painel [data-acao=menu-metodo]')) === 'CR1', `${v0} → ${v1}`);
  check('CR1: receita informada × percentual do segmento no estado, rótulo CAPEX', await p.evaluate(() => { const r = calc(UI.atual.dados); return Math.abs(r.F / (r.receita.usada.v * 0.03) - 1) < 1e-9 && r.receita.modo === 'informada'; }) && /Investimento em TI \(CAPEX\)/.test(await txt(p, '#painel .cr-rot')));
  check('confiança do CR1: percentual do estudo, na dica do selo de confiança', /Percentual do estudo/.test(await p.getAttribute('#painel .cr-conf [data-tooltip]', 'data-tooltip')));
  check('CR1: o que estimar é fixo (CAPEX), sem escolha nem texto', await p.locator('#painel .cr-escopo, #form .escopo').count() === 0);
  await passo('receita');
  await p.selectOption('#f-setor', 'tecnologia/'); await p.waitForTimeout(500);
  check('CR1: o segmento da análise dá o segmento do estudo (Tecnologia, telecom e mídia → Tecnologia da informação)', await p.evaluate(() => UI.atual.dados.setor === 'tecnologia' && calc(UI.atual.dados).segCR === 'ti'));
  await p.selectOption('#f-setor', 'agro/'); await p.waitForTimeout(400);
  check('CR1: Agronegócio usa o segmento Agronegócio do estudo', await p.evaluate(() => calc(UI.atual.dados).segCR === 'agro'));
  await p.selectOption('#f-setor', 'administrativo/'); await p.waitForTimeout(300);
  check('CR1: órgão público informa a despesa empenhada total', await p.evaluate(() => rotulos({ natureza: 'publico', modo: 'padrao' }).fat === 'Despesa empenhada total' && rotulos({ natureza: 'publico', modo: 'base' }).fat === 'Orçamento total'));
  // Vezen BR: CAPEX e OPEX, só CAPEX ou só OPEX, no cartão
  await passo('ti');
  await metodo('base');
  check('Vezen: o que estimar no cartão, com CAPEX e OPEX marcado', await p.locator('#painel .cr-escopo input[name=escopo]').count() === 3 && await p.locator('#f-escopo-total').isChecked());
  await escopo('capex');
  check('Vezen só CAPEX: gasto total × 32% e rótulo CAPEX', await p.evaluate(() => { const d = UI.atual.dados, r = calc(d), t = calc(Object.assign({}, d, { escopo: '' })); return d.escopo === 'capex' && r.capex && Math.abs(r.F / t.F - 0.32) < 1e-9 && Math.abs(r.p90 / t.p90 - 0.32) < 1e-9 && r.ests.every(e => /CAPEX/.test(e.partes[e.partes.length - 1].rot)); }) && /Investimento em TI \(CAPEX\)/.test(await txt(p, '#painel .cr-rot')));
  await escopo('opex');
  check('Vezen só OPEX: gasto total × 68% e rótulo OPEX', await p.evaluate(() => { const d = UI.atual.dados, r = calc(d), t = calc(Object.assign({}, d, { escopo: '' })); return d.escopo === 'opex' && r.opex && Math.abs(r.F / t.F - 0.68) < 1e-9; }) && /Investimento em TI \(OPEX\)/.test(await txt(p, '#painel .cr-rot')));
  await escopo('total');
  check('Vezen volta ao gasto total, CAPEX e OPEX', await p.evaluate(() => !calc(UI.atual.dados).capex && !calc(UI.atual.dados).opex) && /Investimento em TI \(CAPEX e OPEX\)/.test(await txt(p, '#painel .cr-rot')));
  await metodo('fgv');
  check('FGV: receita × Índice G de Serviços (14,5%), CAPEX e OPEX, e também só CAPEX', await p.evaluate(() => { const r = calc(UI.atual.dados); return r.modoCalc === 'fgv' && !r.capex && Math.abs(r.F / (r.receita.usada.v * 0.145) - 1) < 1e-9; }) && await p.locator('#painel .cr-escopo input[name=escopo]').count() === 3);
  await passo('receita');
  check('FGV: o mesmo campo Segmento, sem estado', await p.locator('#f-setor').count() === 1 && await p.inputValue('#f-setor') === 'administrativo/' && await p.locator('#f-uf, #f-segCR, #f-segFGV').count() === 0);
  await passo('ti');
  await metodo('padrao');
  // gasto real de 2024: no CR1 não entra (o método é só o percentual); no Vezen, entra como dado real
  await p.evaluate(() => { UI.atual.dados.gastosReais = [{ ano: '2024', v: 4000000, o: 'oficial', meses: '12' }]; marcarAlterado(); });
  check('sem a caixa “Usar esta empresa no Personalizado”', await p.locator('#f-usarCalib').count() === 0);
  await salvarAnalise(p, 400);

  // 3 a 7: o Personalizado por lista está em tela-pers.test.cjs

  // 8. rotas antigas e celular
  for (const [h, id] of [['#/calibracao', 'pers-dados'], ['#/parametros', 'met-fontes'], ['#/metodologia/met-ajustes', 'met-ajustes'], ['#/metodologia', null]]) {
    await ir(p, h); await p.waitForTimeout(1600);
    const r = await p.evaluate(() => UI.rota.tela + '|' + UI.rota.id);
    const pos = id ? await p.locator('#' + id).evaluate(e => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, alt: innerHeight }; }) : null;
    check('rota antiga ' + h + ' cai em Métodos' + (id ? ', na seção à vista' : ''), r === 'metodos|' + id && (!id || pos.top < 140 || (pos.top >= 0 && pos.bottom <= pos.alt)), r + ' ' + JSON.stringify(pos));
  }
  await p.setViewportSize({ width: 375, height: 800 });
  const id = await p.evaluate(() => UI.atual.id);
  for (const [t, h] of [['metodos', '#/metodos'], ['analise', `#/analise/${id}`], ['resultado', `#/analise/${id}/resultado`]]) {
    await ir(p, h); await p.waitForTimeout(200);
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    check('celular sem rolagem lateral: ' + t, w <= 375, String(w));
  }
  await p.setViewportSize({ width: 1360, height: 900 });

  // 9. dados antigos: “Calibrada” vira CR1; a correção aplicada antiga é deixada de lado
  const ctx2 = await b.newContext({ viewport: { width: 1360, height: 900 } }), p2 = await ctx2.newPage();
  p2.on('pageerror', e => erros.push('p2: ' + e.message));
  await p2.goto(URL);
  await p2.evaluate(() => {
    const d = { nome: 'Antiga', cnpj: '', uf: 'SP', natureza: 'privada', setor: 'industria', faturamento: { v: 500000000, o: 'oficial' }, fatAno: '2025', funcionarios: { v: 1200, o: 'terceiros' }, modo: 'calibrada' };
    localStorage.setItem('estimador-ti.v1', JSON.stringify({ versao: 3, empresas: [{ id: 'x1', criadoEm: '2026-11-10T10:00:00Z', alteradoEm: '2026-11-10T10:00:00Z', dados: d }],
      calibracao: { aplicada: { data: '2026-11-10', N: 12, kg: 0.5, ks: {}, lambda: 1.2, acerto: 9, base: 'base-2026-11-10' }, historico: [null], base: null, semBase: false, mapaUlt: null } }));
  });
  await p2.goto(URL + '#/empresas'); await p2.reload(); await p2.waitForTimeout(400);
  check('migração: calibrada → CR1', /CR1/.test(await txt(p2, '#app table tbody')), await txt(p2, '#app table tbody'));
  await ir(p2, '#/metodos');
  check('migração: Personalizado vazio', /Sem lista enviada/.test(await txt(p2, '#pers-dados')));

  // campos por natureza: cada um só aparece quando muda o resultado
  const entra = (dados, cs) => p2.evaluate(([x, c]) => { const d = Object.assign(dadosVazios(), x); return c.filter(k => entraNaConta(d, k)).join(); }, [dados, cs]);
  const todos = ['setor', 'uf', 'municipio', 'faturamento', 'funcionarios', 'usuarios', 'profTI', 'salarioTI', 'digital', 'contratos'];
  check('órgão público no Vezen: despesa de TI e servidores de TI', await entra({ natureza: 'publico' }, todos) === 'uf,profTI,salarioTI,contratos', await entra({ natureza: 'publico' }, todos));
  check('estatal segue o formulário de empresa', await entra({ natureza: 'publico', tipoPublico: 'estatal' }, todos) === 'setor,uf,faturamento,funcionarios,usuarios,profTI,salarioTI,digital,contratos');
  check('pequena e terceiro setor sem usuários; terceiro setor sem setor', await entra({ natureza: 'pequena' }, ['usuarios', 'setor']) === 'setor' && await entra({ natureza: 'terceiro' }, ['usuarios', 'setor']) === '');
  check('município só nos métodos por percentual', await entra({ natureza: 'privada' }, ['municipio']) === '');
  check('rótulos do órgão público', await p2.evaluate(() => rotContratos({ natureza: 'publico' }) === 'Despesa de TI do ano' && rotProfTI({ natureza: 'publico' }) === 'Servidores de TI' && rotContratos({ natureza: 'publico', tipoPublico: 'estatal' }) === 'Contratos de TI do ano'));

  check('etapa da despesa: liquidada por padrão; dotação e empenho baixam a confiança, sem mudar o valor', await p2.evaluate(() => {
    const d = Object.assign(dadosVazios(), { modo: 'base', natureza: 'publico', uf: 'SP', contratos: { v: 5e7, o: 'oficial' } }), r = e => { d.contratosEtapa = e; return calc(d); };
    const L = r('liquidado'), E = r('empenhado'), D = r('dotacao');
    return etapaDespesa(dadosVazios()) === 'liquidado' && Math.abs(L.F - D.F) / L.F < 0.01 && L.ic > E.ic && E.ic > D.ic;
  }));
  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  console.log('Erros JS:', erros.length ? erros : 'nenhum');
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
