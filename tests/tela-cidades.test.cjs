// Testes de tela da cidade e do CNPJ: o CR1 sem cidades, a documentação do Personalizado, o município oficial vindo da consulta de CNPJ e o celular.
// (Desde a 4.38.0 o Personalizado é por segmento e estado, sem ajuste por cidade.)
const { chromium } = require('playwright-core');
const path = require('path'), os = require('os');
const D = path.join(__dirname, 'dados'), TMP = os.tmpdir();
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const txt = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
// campo vazio sem motivo fica em âmbar: nos testes que não são do marcador, todos os pendentes recebem um motivo
const explicar = p => p.evaluate(() => { const d = UI.atual.dados; d.semDado = d.semDado || {}; for (const c of pendentes(d)) d.semDado[c] = CAMPOS_SEM_DADO[c].ops[0]; atualizarSemDado(); atualizarCabecalho(); });
const salvarAnalise = async (p, espera = 300) => { await explicar(p); await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(espera); };
const mi = s => { const m = /R\$ ([\d.,]+) mi/.exec(s); return m ? +m[1].replace(/\./g, '').replace(',', '.') : NaN; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const p = await ctx.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  // consulta de CNPJ respondida com o município em caixa alta e sem acento, como vem da Receita
  await p.route('**/brasilapi.com.br/api/cnpj/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ cnpj: '11222333000181', razao_social: 'EMPRESA TESTE LTDA', uf: 'SP', municipio: 'SAO JOSE DOS CAMPOS', porte: 'DEMAIS', cnae_fiscal_descricao: 'Desenvolvimento de programas de computador sob encomenda', qsa: [] }) }));
  // DRE na CVM: o arquivo semanal, aqui com uma companhia fictícia
  await p.route('**/dados/receitas-cvm.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', empresas: { '11222333000181': { n: 'EMPRESA TESTE S.A.', r: { 2025: [1234567000, 'https://exemplo.invalid/dfp-2025'], 2024: [1100000000, 'https://exemplo.invalid/dfp-2024'] }, f: [1500, '2026-12-31', 20] } } }) }));
  // ANS (operadoras de saúde) e SUSEP (seguradoras): uma empresa fictícia em cada, fora da CVM e do IF.data
  await p.route('**/dados/receitas-ans.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', empresas: { '55666777000181': { n: 'OPERADORA TESTE', reg: '999999', r: { 2025: 880000000, 2024: 800000000 } } } }) }));
  await p.route('**/dados/receitas-susep.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', empresas: { '77888999000181': { n: 'SEGURADORA TESTE', fip: '09999', r: { 2025: 450000000 } } } }) }));
  // IF.data: o mesmo CNPJ fictício também está lá, mas a CVM vem na frente; outro, só no IF.data, pela raiz do CNPJ
  await p.route('**/dados/receitas-ifdata.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', inst: { '11222333': { n: 'X', r: { 2025: 9 } }, '33444555': { n: 'BANCO TESTE S.A.', r: { 2025: 777000000, 2024: 700000000, 2023: 650000000 }, c: 1 } } }) }));
  // situação na CVM: uma companhia fictícia em recuperação judicial (pela raiz do CNPJ)
  await p.route('**/dados/situacao-cvm.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', empresas: { '55666777': ['EM RECUPERAÇÃO JUDICIAL OU EQUIVALENTE', '2025-03-10', 'OPERADORA TESTE'] } }) }));
  await p.goto(URL);
  const ir = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(300); };

  // 1. o CR1 e o Personalizado são por segmento e estado, sem cidade
  await ir('#/metodos');
  check('CR1: segmento e estado, sem cidade', /14 segmentos/.test(await txt(p, '#cr1-parametros')) && !/cidade/i.test(await txt(p, '#cr1-parametros')));
  check('documentação: 3 empresas por grupo no Personalizado', /3 empresas ou mais/.test(await txt(p, '#pers-metodo')));
  check('análise no CR1 sem ajuste por lugar nem campo de município', await p.evaluate(() => { const d = Object.assign(dadosVazios(), { nome: 'X', natureza: 'privada', setor: 'leve', uf: 'SP', municipio: 'Campinas', faturamento: { v: 1e9, o: 'oficial' }, fatAno: '2025' }); d.modo = 'padrao'; const r = calc(d); return r.modoCalc === 'padrao' && r.modelo.local === null && !entraNaConta(d, 'municipio'); }));

  // 2. CNPJ: a busca só pela lupa, e o município vem com o nome oficial
  await ir('#/empresas'); await p.evaluate(() => novaAnalise()); await p.waitForTimeout(200); await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(300);
  await p.fill('#f-cnpj', '11.222.333/0001-81'); await p.press('#f-cnpj', 'Tab'); await p.waitForTimeout(400);
  check('CNPJ: sair do campo não busca', await p.evaluate(() => UI.atual.dados.municipio) === '' && await p.locator('[data-acao=buscar-cnpj] use[href="#i-busca"]').count() === 1);
  await p.click('[data-acao=buscar-cnpj]'); await p.waitForTimeout(1200);
  check('CNPJ: depois da busca, a lupa vira atualizar', await p.locator('[data-acao=buscar-cnpj] use[href="#i-atualizar"]').count() === 1 && /Buscar de novo/.test(await p.getAttribute('[data-acao=buscar-cnpj]', 'aria-label')));
  check('CNPJ: município oficial', await p.evaluate(() => UI.atual.dados.municipio) === 'São José dos Campos' && await p.inputValue('#f-uf') === 'SP', await p.evaluate(() => UI.atual.dados.municipio));
  check('CNPJ: receita da DRE na CVM, com ano, origem Oficial e o selo da CVM na etapa', await p.evaluate(() => { const d = UI.atual.dados; return d.faturamento.v === 1234567000 && d.faturamento.o === 'oficial' && d.fatAno === '2025' && d.receitasAnos.length === 1 && +d.receitasAnos[0].ano === 2024 && d.fatTipo === 'liquida'; })
    && await p.inputValue('#f-faturamento') === '1.234.567.000' && await p.locator('#sec-rec .sf-cab button.badge.source-seal', { hasText: 'via CVM' }).count() === 1 && await p.locator('.dica-cvm').count() === 0);
  // selo de fonte: um por fonte na etapa Empresa, botão que abre o popover com a fonte, os campos, a data e o link oficial
  await p.abrir('#f-nome');
  check('Selo: um só "via Receita Federal" ao lado do título da etapa Empresa, não um por campo', await p.locator('#sec-ident .sf-cab button.badge.source-seal').count() === 1 && (await txt(p, '#sec-ident .sf-cab .source-seal')) === 'via Receita Federal' && await p.locator('#sec-ident .campo .selo-dot').count() >= 2);
  await p.focus('#sec-ident .source-seal'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  const pop = await txt(p, '#pop');
  check('Selo: Enter abre o popover da fonte com o título, os campos, a data da consulta e o link oficial', await p.locator('#pop[role=dialog].source-popover').count() === 1 && /^Receita Federal/.test(await txt(p, '#pop .popover-title')) && /Campos/.test(pop) && /Consulta\s*\d{2}\/\d{2}\/\d{4}/.test(pop) && await p.locator('#pop .popover-footer a[target=_blank][rel=noopener]').count() === 1, pop);
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  check('Selo: Esc fecha o popover e o foco volta ao selo', await p.locator('#pop').count() === 0 && await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('source-seal')));
  await p.abrir('#f-faturamento');
  await p.click('#sec-rec .source-seal'); await p.waitForTimeout(250);
  check('Selo da CVM: o popover leva ao documento da DFP do ano', await p.locator('#pop a[href="https://exemplo.invalid/dfp-2025"]').count() === 1 && /Documento\s*DRE de 2025/.test(await txt(p, '#pop')));
  await p.keyboard.press('Escape');
  await p.abrir('#f-funcionarios');
  check('CNPJ: funcionários do Formulário de Referência da CVM, oficiais, com o ponto da fonte', await p.evaluate(() => { const f = UI.atual.dados.funcionarios; return f.v === 1500 && f.o === 'oficial' && UI.atual.dados.viaCNPJ.funcionarios === 'CVM'; }) && await p.locator('#f-funcionarios').evaluate(e => e.closest('.campo').querySelector('.selo-dot').getAttribute('aria-label')) === 'via CVM');
  check('CNPJ: o cartão da Receita mostra a fonte oficial como selo (DRE 2025 · CVM), sem a escada', /DRE 2025 · CVM/.test(await txt(p, '#painel .cr-fonte')) && await p.locator('#painel .escada-rec').count() === 0);
  await p.fill('#f-funcionarios', '1.600'); await p.waitForTimeout(300);
  check('CNPJ: editar os funcionários tira o ponto e a origem Oficial', await p.evaluate(() => !UI.atual.dados.viaCNPJ.funcionarios && UI.atual.dados.funcionarios.o === '') && await p.locator('#f-funcionarios').evaluate(e => !e.closest('.campo').querySelector('.selo-dot')));
  await p.fill('#f-faturamento', '1.300.000.000'); await p.waitForTimeout(300);
  check('CNPJ: editar a receita tira o selo da CVM e a origem Oficial', await p.evaluate(() => !UI.atual.dados.viaCVM && UI.atual.dados.faturamento.o === '') && await p.locator('#sec-rec .source-seal').count() === 0);
  // a busca não apaga o que a pessoa digitou: a receita e os funcionários digitados ficam numa busca nova
  await p.fill('#f-cnpj', '33.444.555/0001-81'); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => !UI.buscando && UI.atual.dados.cnpjBuscado === '33444555000181', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  check('Busca nova não sobrescreve o que foi digitado (receita e funcionários)', await p.evaluate(() => { const d = UI.atual.dados; return d.faturamento.v === 1300000000 && !d.viaCVM && d.funcionarios.v === 1600; }));
  await p.fill('#f-faturamento', ''); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => UI.atual.dados.viaCVM, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.abrir('#f-faturamento');
  check('CNPJ fora da CVM: receita do IF.data, com os três anos e o selo', await p.evaluate(() => { const d = UI.atual.dados; return d.faturamento.v === 777000000 && d.fatAno === '2025' && d.receitasAnos.length === 2 && d.viaCVM.f === 'ifdata' && d.viaCVM.c === 1; })
    && await p.locator('#sec-rec .source-seal', { hasText: 'via IF.data' }).count() === 1);
  await p.click('#sec-rec .source-seal'); await p.waitForTimeout(250);
  check('Selo do IF.data: conglomerado prudencial no popover', /conglomerado prudencial/.test(await txt(p, '#pop')), await txt(p, '#pop'));
  await p.keyboard.press('Escape');
  await p.fill('#f-cnpj', '55.666.777/0001-81'); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => UI.atual.dados.viaCVM && UI.atual.dados.viaCVM.f === 'ans', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  check('Situação: ativa na Receita, mas em recuperação judicial na CVM: o aviso no alto do passo diz a pior, sem repetir na mensagem da busca', await p.evaluate(() => { const st = UI.atual.dados.cnpjInfo.situacao; return st.tom === 'warn' && st.rotulo === 'Recuperação judicial' && st.fonte === 'CVM'; }) && /Recuperação judicial desde 10\/03\/2025/.test(await txt(p, '.aviso-situacao')) && (await txt(p, '#v-cnpj')) === '');
  await p.abrir('#f-faturamento');
  check('CNPJ de operadora de saúde: receita da ANS, com o selo', await p.evaluate(() => { const d = UI.atual.dados; return d.faturamento.v === 880000000 && d.fatAno === '2025' && d.receitasAnos.length === 1 && d.viaCVM.f === 'ans'; }) && await p.locator('#sec-rec .source-seal', { hasText: 'via ANS' }).count() === 1);
  // a receita oficial é líquida: um "Faturamento bruto" marcado antes não reduz a receita da ANS
  await p.evaluate(() => { UI.atual.dados.fatTipo = 'bruta'; delete UI.atual.dados.viaCVM; UI.atual.dados.faturamento = { v: '', o: '' }; UI.atual.dados.receitasAnos = []; UI.atual.dados.cnpjBuscado = ''; rerenderAnalise(); });
  await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => UI.atual.dados.viaCVM && UI.atual.dados.viaCVM.f === 'ans', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  check('Receita oficial da ANS sempre líquida, mesmo com Faturamento bruto marcado antes', await p.evaluate(() => UI.atual.dados.fatTipo === 'liquida' && calc(UI.atual.dados).receita.informada && !calc(UI.atual.dados).receita.informada.bruta));
  await p.fill('#f-cnpj', '77.888.999/0001-81'); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => UI.atual.dados.viaCVM && UI.atual.dados.viaCVM.f === 'susep', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.abrir('#f-faturamento');
  check('CNPJ de seguradora: prêmios da SUSEP como receita, com o selo', await p.evaluate(() => { const d = UI.atual.dados; return d.faturamento.v === 450000000 && d.viaCVM.f === 'susep'; }) && await p.locator('#sec-rec .source-seal', { hasText: 'via SUSEP' }).count() === 1);
  // corrida: o CNPJ mudou durante a consulta; a resposta do CNPJ antigo não entra
  await p.route('**/brasilapi.com.br/**/66777888000181', async r => { await new Promise(x => setTimeout(x, 800)); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ razao_social: 'LENTA SA', uf: 'AM', municipio: 'MANAUS', qsa: [] }) }); });
  await p.evaluate(() => { UI.atual.dados.nome = ''; delete UI.atual.dados.viaCNPJ.nome; });
  await p.abrir('#f-cnpj'); await p.fill('#f-cnpj', '66.777.888/0001-81'); await p.click('[data-acao=buscar-cnpj]'); await p.waitForTimeout(100);
  check('Busca em andamento: a lupa fica ocupada (aria-busy) e o Enter não dispara outra', (await p.getAttribute('[data-acao=buscar-cnpj]', 'aria-busy')) === 'true');
  await p.fill('#f-cnpj', '11.222.333/0001-81'); await p.waitForTimeout(1200);
  check('Corrida: o CNPJ mudou durante a consulta e a ficha antiga não entra', await p.evaluate(() => UI.atual.dados.nome !== 'LENTA SA' && UI.atual.dados.uf !== 'AM' && !UI.buscando));
  // reserva: sem a BrasilAPI, a busca usa a Minha Receita (o mesmo formato)
  await p.unroute('**/brasilapi.com.br/api/cnpj/**'); await p.route('**/brasilapi.com.br/api/cnpj/**', r => r.fulfill({ status: 503, body: '' }));
  await p.route('**/minhareceita.org/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ cnpj: '11222333000181', razao_social: 'EMPRESA RESERVA LTDA', uf: 'RJ', municipio: 'NITEROI', porte: 'DEMAIS', situacao_cadastral: 8, descricao_situacao_cadastral: 'BAIXADA', data_situacao_cadastral: '2024-05-02', qsa: [] }) }));
  await p.fill('#f-nome', ''); await p.fill('#f-cnpj', '11.222.333/0001-81'); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => UI.atual.dados.uf === 'RJ', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  check('CNPJ: com a BrasilAPI fora, a reserva Minha Receita preenche, com o selo da Receita Federal e sem mensagem', await p.evaluate(() => UI.atual.dados.nome === 'EMPRESA RESERVA LTDA' && UI.atual.dados.municipio === 'Niterói' && UI.atual.dados.viaCNPJ.nome === 'Receita Federal') && (await txt(p, '#v-cnpj')) === '', await txt(p, '#v-cnpj'));
  check('Situação: empresa baixada fica em vermelho, antes de qualquer número', (await txt(p, '.aviso-situacao.crit')) === 'Baixada desde 02/05/2024 (Receita Federal).' && await p.evaluate(() => document.querySelector('.aviso-situacao').compareDocumentPosition(document.querySelector('#sec-ident')) & Node.DOCUMENT_POSITION_FOLLOWING));

  // 3. celular
  await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(200);
  check('celular sem rolagem lateral (análise)', await p.evaluate(() => document.documentElement.scrollWidth) <= 375);
  await p.click('[data-acao=menu-analise]'); await p.click('#pop [data-acao=descartar]'); await p.waitForTimeout(150); if (await p.locator('#dlg[open]').count()) { await p.click('#dlg button:has-text("Descartar")'); await p.waitForTimeout(400); }
  await ir('#/metodos');
  check('celular sem rolagem lateral (métodos)', await p.evaluate(() => document.documentElement.scrollWidth) <= 375, String(await p.evaluate(() => document.documentElement.scrollWidth)));

  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  console.log('Erros JS:', erros.length ? erros : 'nenhum');
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
