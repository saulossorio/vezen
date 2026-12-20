// Listas (uma planilha estimada de uma vez), empresas (busca, filtros, seleção, comparação, backup), navegação pelo endereço, tema escuro e menu do celular.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path'), os = require('os');
const { lerZip, abaXlsx, nomesAbas } = require('./zip.cjs');
const D = path.join(__dirname, 'dados'), TMP = os.tmpdir();
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const txt = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.route('**/brasilapi.com.br/**', r => r.abort()); // as rotas registradas depois valem antes
  // busca por CNPJ: uma empresa privada responde na BrasilAPI, um CNPJ não existe; o Banco do Brasil vem da CVM
  const fichas = { '11222333000181': { razao_social: 'EXEMPLO PRIVADO LTDA', nome_fantasia: '', uf: 'SP', municipio: 'SAO PAULO', porte: 'DEMAIS', cnae_fiscal: 4711302, codigo_natureza_juridica: '2062', situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', qsa: [] },
    '00000000000191': { razao_social: 'BANCO DO BRASIL SA', nome_fantasia: 'DIRECAO GERAL', uf: 'DF', municipio: 'BRASILIA', porte: 'DEMAIS', cnae_fiscal: 6422100, codigo_natureza_juridica: '2038', situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', qsa: [] },
    '19131243000197': { razao_social: 'OUTRA EMPRESA EM RECUPERACAO JUDICIAL LTDA', nome_fantasia: '', uf: 'RJ', municipio: 'RIO DE JANEIRO', porte: 'DEMAIS', cnae_fiscal: 2512800, codigo_natureza_juridica: '2062', situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', qsa: [] } };
  await p.route('**/brasilapi.com.br/api/cnpj/**', r => { const c = r.request().url().split('/').pop(); return fichas[c] ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(fichas[c]) }) : r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' }); });
  await p.route('**/minhareceita.org/**', r => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' })); await p.route('**/api.opencnpj.org/**', r => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' }));
  await p.route('**/vezen/dados/*.json', r => { const f = path.join(__dirname, '..', 'dados', r.request().url().split('?')[0].split('/').pop()); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await p.goto(URL);
  const ir = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(300); };
  const linhas = () => p.locator('#lote-tab tbody tr').count();

  // 1. telas vazias
  await ir('#/empresas');
  check('empresas vazia é um estado vazio como o de Listas: sem países, métodos nem cards, com Nova análise', await p.locator('#app .empty-state').count() === 1 && await p.locator('#app .action-card, #app .pais-op').count() === 0 && await p.locator('#app .empty-state a[href="#/receita?nova"]').count() === 1 && (await txt(p, '#app .empty-state p')) === 'As análises salvas aparecem aqui.');
  check('empresas vazia oferece a empresa modelo', await p.locator('#app .empty-state [data-acao=modelo]').count() === 1);
  await ir('#/listas');
  check('listas vazia sem passos, texto curto', await p.locator('.passos-vazio').count() === 0 && /Sem listas importadas/.test(await txt(p, '.empty-state')));
  const [dlm] = await Promise.all([p.waitForEvent('download'), p.click('.vazio [data-acao=modelo-lista]')]);
  check('modelo da lista', /Empresa";"CNPJ";"Setor";"Estado";"Cidade";"Ano";"Receita líquida \(R\$\)";"Funcionários"/.test(fs.readFileSync(await dlm.path(), 'utf8')));

  // 2. importar uma planilha: arquivo, colunas, estimativas
  await p.click('a[href="#/listas/nova"] >> nth=0'); await p.waitForTimeout(200);
  check('entrada: Digitar e Arquivo num seletor, Digitar primeiro, com CNPJ e Funcionários', /^Digitar ?Arquivo$/.test(await txt(p, '.colar-topo .segmented')) && await p.locator('[data-lote-entrada][value=colar]').isChecked() && await p.locator('#lt-cnpjs').isVisible() && await p.locator('[data-lote-colar]').count() === 2 && await p.locator('.colar-num span').count() === 10);
  check('sem Parquet nos formatos aceitos', !/parquet/i.test(await p.evaluate(() => document.documentElement.outerHTML)));
  await p.locator('[data-lote-entrada][value=arquivo]').check(); await p.waitForTimeout(250);
  check('Analisar uma lista: trilha Listas › Analisar uma lista, sem barra de etapas, sem aviso prévio e sem Voltar às listas', await p.locator('#soltar-lista').isVisible() && await p.locator('#app .cab nav.breadcrumb a[href="#/listas"]').count() === 1 && await p.locator('#app .steps, #app .etapas-lote').count() === 0 && !/Receita oficial só/.test(await txt(p, '#app')) && !/Voltar às listas/.test(await txt(p, '#app')));
  // a planilha de exemplo mais uma empresa sem receita e sem funcionários (colunas: Empresa;CNPJ;Setor;Estado;Ano;Receita;Funcionários;Funcionários de TI;Gasto de TI)
  fs.writeFileSync(path.join(TMP, 'vezen-lista-teste.csv'), fs.readFileSync(path.join(D, 'minhas.csv'), 'utf8').replace(/^﻿/, '').trim().replace(/;2025;/g, ';2024;') + '\r\nSem Dados Ltda;;Indústria;SP;2024;;;;\r\n'); // dados de 2024: o gasto real vira E0 e o método muda o resultado
  await p.setInputFiles('#arq-lista', path.join(TMP, 'vezen-lista-teste.csv')); await p.waitForTimeout(800);
  check('etapa 2: conferir as colunas, com a trilha', /Conferir as colunas/.test(await txt(p, '#app .cab .breadcrumb [aria-current=page]')) && await p.inputValue('#mp-nome') === 'Empresa' && await p.inputValue('#mp-funcionarios') === 'Funcionários');
  check('contagem antes de estimar', /15 empresas/.test(await txt(p, '[data-acao=criar-lista]')) && /15 empresas no arquivo, 14 com dados de porte/.test(await txt(p, '#app')), await txt(p, '[data-acao=criar-lista]'));
  await p.selectOption('#lt-modo', 'base'); await p.waitForTimeout(200);
  await p.fill('#lt-nome', 'Clientes do evento');
  await p.click('[data-acao=criar-lista]'); await p.waitForTimeout(500);
  check('lista criada com endereço próprio', /^#\/listas\/[a-z0-9]+$/.test(await p.evaluate(() => location.hash)) && (await txt(p, '#app h1')) === 'Clientes do evento');
  check('sem painel de resumo: só a lista', await p.locator('#lote-resumo, .kpis, .resumo-cnpj').count() === 0);
  check('15 linhas, a sem dados marcada', await linhas() === 15 && /Faltam dados de porte/.test(await txt(p, '#lote-tab')));
  check('Vezen BR é o método da lista nova', (await p.evaluate(() => S.listas[0].modo)) === 'base' || (await p.inputValue('#lr-modo')) === 'base');
  check('abre na ordem da lista, sem reordenar e sem seletor de ordem', await p.locator('[data-lote-f=ordem]').count() === 0 && (await p.evaluate(() => UI.loteVer.ord)) === null && await p.evaluate(() => { const nomes = [...document.querySelectorAll('#lote-tab tbody tr .emp-nome')].map(a => a.textContent.trim()), L = S.listas[0]; return nomes.length === 15 && nomes.every((n, i) => n === (L.linhas[i].n || '').trim()); }));
  // filtros
  await p.fill('[data-lote-f=q]', 'Cliente 01'); await p.waitForTimeout(200);
  check('busca pelo nome', await linhas() === 1);
  await p.fill('[data-lote-f=q]', ''); await p.selectOption('[data-lote-f=conf]', 'vazia'); await p.waitForTimeout(200);
  check('filtro sem estimativa', await linhas() === 1 && /Sem Dados/.test(await txt(p, '#lote-tab tbody')));
  await p.selectOption('[data-lote-f=conf]', ''); await p.waitForTimeout(200);
  // tabela como a do Laika: uma linha por empresa, Empresa fixa, ordem e largura pelo cabeçalho
  check('tabela de uma linha: Empresa fixa à esquerda, CNPJ em coluna, sem botão Abrir', await p.locator('#lote-tab .lote-grade th[data-key=emp].sticky-col').count() === 1 && await p.locator('#lote-tab th[data-key=cnpj]').count() === 1 && !/Abrir/.test(await txt(p, '#lote-tab')) && await p.locator('#lote-tab .lote-rola').evaluate(e => getComputedStyle(e).overflowY) === 'auto');
  await p.click('#lote-tab th[data-key=emp] .th-sort'); await p.waitForTimeout(200);
  check('ordem por nome pelo cabeçalho', /^Cliente 01/.test(await txt(p, '#lote-tab tbody tr:first-child .emp-nome')) && await p.getAttribute('#lote-tab th[data-key=emp]', 'aria-sort') === 'ascending');
  await p.click('#lote-tab th[data-key=inv] .th-sort'); await p.waitForTimeout(200);
  check('ordem por investimento: maior primeiro, sem estimativa no fim', await p.evaluate(() => { const v = filtrarLote(calcularLista(S.listas[0])).map(o => o.r.vazio ? null : o.r.F); const n = v.filter(x => x != null); return v[v.length - 1] === null && n.every((x, i) => !i || n[i - 1] >= x); }));
  await p.click('#lote-tab th[data-key=inv] .th-sort'); await p.click('#lote-tab th[data-key=inv] .th-sort'); await p.waitForTimeout(200);
  check('terceiro clique volta à ordem da lista', (await p.evaluate(() => UI.loteVer.ord)) === null);
  // células marcadas como no Excel
  const meio = async sel => { const b = await p.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  let [mx, my] = await meio('#lote-tab tr[data-row="0"] td:nth-child(2)'); await p.mouse.move(mx + 60, my); await p.mouse.down();
  [mx, my] = await meio('#lote-tab tr[data-row="2"] td:nth-child(5)'); await p.mouse.move(mx, my, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
  check('arrastar marca um retângulo de células, com a contagem no pé', await p.locator('#lote-tab td.cell-selected').count() === 12 && /12 células · 3 linhas × 4 colunas/.test(await txt(p, '#lote-st')) && /^#\/listas\//.test(await p.evaluate(() => location.hash)), await txt(p, '#lote-st'));
  const copiar = () => p.evaluate(() => { const dt = new DataTransfer(), ev = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true }); document.dispatchEvent(ev); return dt.getData('text/plain'); });
  const tsv = await copiar();
  check('copiar: tabulações, uma linha por empresa, números crus', tsv.split('\r\n').length === 3 && tsv.split('\r\n').every(l => l.split('\t').length === 4) && /^Cliente 01[^\t]*\t[^\t]+\t[^\t]*\t\d+$/.test(tsv.split('\r\n')[0]), JSON.stringify(tsv));
  check('depois de copiar: borda tracejada e aviso', await p.locator('#lote-tab td.cell-copied').count() === 12 && /12 células copiadas/.test(await txt(p, '.toasts')));
  await p.click('#lote-tab th[data-key=inv] .th-label'); await p.waitForTimeout(150);
  const tcol = await copiar();
  check('nome no cabeçalho marca a coluna inteira, com soma e média, e copia com o título', /Soma R\$ .* Média R\$/.test(await txt(p, '#lote-st')) && tcol.split('\r\n')[0] === 'Investimento em TI' && tcol.split('\r\n').length === 16, await txt(p, '#lote-st'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('Esc limpa a seleção', await p.locator('#lote-tab .cell-selected').count() === 0 && (await txt(p, '#lote-st')) === '');
  await p.mouse.click(...(await meio('#lote-tab tr[data-row="1"] td:nth-child(4)'))); await p.keyboard.press('Shift+ArrowRight'); await p.keyboard.press('Shift+ArrowDown'); await p.waitForTimeout(100);
  check('teclado: Shift+setas aumentam o retângulo', await p.locator('#lote-tab td.cell-selected').count() === 4);
  await p.keyboard.press('Shift+Space'); await p.waitForTimeout(100);
  check('Shift+Espaço marca as linhas inteiras', await p.locator('#lote-tab tr[data-row="1"] td.cell-selected').count() === 9);
  // depois de uma busca, o clique na célula tira o foco do campo e a cópia funciona (Grin 3.30)
  await p.click('[data-lote-f=q]'); await p.mouse.click(...(await meio('#lote-tab tr[data-row="1"] td:nth-child(4)'))); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100);
  check('com o foco na busca, o clique marca a célula e as teclas funcionam', await p.locator('#lote-tab tr[data-row="2"] td.cell-selected').count() === 1 && (await copiar()) !== '');
  // botão direito (Grin, grin:cellmenu): abrir e copiar, com a linha marcada
  const direito = async r => { await p.locator(`#lote-tab tr[data-row="${r}"] td[data-value]`).nth(1).click({ button: 'right', position: { x: 8, y: 8 } }); await p.waitForTimeout(80); };
  await direito(0);
  check('botão direito: Abrir análise e Copiar, a célula do clique marcada e a linha com fundo', /^Abrir análise ?Copiar célula/.test(await txt(p, '.cells-menu')) && await p.locator('#lote-tab td.cell-selected').count() === 1 && await p.locator('#lote-tab tr[data-row="0"].row-menu').count() === 1, await txt(p, '.cells-menu'));
  await p.keyboard.press('Escape');
  check('Esc fecha o menu e mantém a marca', await p.locator('.cells-menu').count() === 0 && await p.locator('#lote-tab td.cell-selected').count() === 1);
  await direito(0); await p.locator('.cells-menu .menu-item').last().click(); await p.waitForTimeout(150);
  check('copiar pelo menu: borda tracejada', await p.locator('#lote-tab td.cell-copied').count() === 1);
  // largura pelo cabeçalho
  const rz = await p.locator('#lote-tab th[data-key=emp] .col-resize').boundingBox(), w0 = await p.locator('#lote-tab th[data-key=emp]').evaluate(e => e.offsetWidth);
  await p.mouse.move(rz.x + 2, rz.y + 4); await p.mouse.down(); await p.mouse.move(rz.x + 82, rz.y + 4, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
  check('borda do cabeçalho muda a largura da coluna', (await p.locator('#lote-tab th[data-key=emp]').evaluate(e => e.offsetWidth)) >= w0 + 60);
  await p.click('#lote-tab th[data-key=emp] .th-sort'); await p.waitForTimeout(150);
  check('a largura fica ao redesenhar', (await p.locator('#lote-tab th[data-key=emp]').evaluate(e => e.offsetWidth)) >= w0 + 60);
  await p.click('#lote-tab th[data-key=emp] .th-sort'); await p.click('#lote-tab th[data-key=emp] .th-sort'); await p.waitForTimeout(150);
  // trocar o tipo de estimativa recalcula tudo e fica salvo
  const antes = await txt(p, '#lote-tab');
  await p.selectOption('#lr-modo', 'padrao'); await p.waitForTimeout(300);
  check('tipo de estimativa recalcula a lista', (await txt(p, '#lote-tab')) !== antes && (await p.evaluate(() => S.listas[0].modo)) === 'padrao');
  // baixar resultados: Excel no botão do cabeçalho, CSV no menu de opções
  check('cabeçalho da lista: baixar Excel como botão principal e CSV só no menu', await p.locator('.acoes [data-acao=xlsx-lista]').count() === 1 && await p.locator('.acoes [data-acao=csv-lista]').count() === 0);
  const [dlx] = await Promise.all([p.waitForEvent('download'), p.click('[data-acao=xlsx-lista]')]);
  const xl = fs.readFileSync(await dlx.path());
  const zx = lerZip(xl), linhasX = abaXlsx(zx, 1);
  check('Excel da lista: arquivo .xlsx de verdade, com a aba da lista', /\.xlsx$/.test(dlx.suggestedFilename()) && xl.slice(0, 2).toString() === 'PK' && !!zx['[Content_Types].xml'] && !!zx['xl/styles.xml'] && nomesAbas(zx).length === 1, dlx.suggestedFilename());
  check('Excel da lista: cabeçalho com as colunas de resultado e uma linha por empresa', /Investimento em TI, valor central \(R\$\)/.test(linhasX[0].join('|')) && /Índice de confiança/.test(linhasX[0].join('|')) && linhasX.length === 16, String(linhasX.length));
  check('Excel da lista: valores são números de verdade, não texto', linhasX.slice(1).some(l => l.some(c => typeof c === 'number' && c > 1e5)) && /<c r="[A-Z]+2" s="2"><v>\d+/.test(zx['xl/worksheets/sheet1.xml'].toString('utf8')));
  await p.click('[data-acao=menu-lista]'); await p.waitForTimeout(150);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#pop [data-acao=csv-lista]')]);
  const rcsv = fs.readFileSync(await dl.path(), 'utf8').replace(/^﻿/, '').split('\r\n');
  check('CSV da lista', rcsv.length === 16 && /Investimento em TI, valor central \(R\$\).*Estimativa conservadora \(R\$\).*Índice de confiança/.test(rcsv[0]) && rcsv.some(l => l.includes('faltam dados de porte')), rcsv[0]);
  // salvar duas em Empresas
  await p.check('#lote-tab tbody tr:nth-child(1) input[data-sel-lote]'); await p.check('#lote-tab tbody tr:nth-child(2) input[data-sel-lote]'); await p.waitForTimeout(150);
  check('barra de seleção', /2 selecionadas/.test(await txt(p, '.bulk-bar')));
  await p.click('[data-acao=salvar-linhas]'); await p.waitForTimeout(300);
  check('salvas em Empresas', (await p.evaluate(() => S.empresas.length)) === 2 && (await txt(p, '#nav')).includes('Empresas2'));
  // abrir uma linha como análise, pelo menu do botão direito (o item usa o mesmo botão do nome)
  await p.locator('#lote-tab tbody tr:nth-child(3) td[data-value]').nth(1).click({ button: 'right', position: { x: 8, y: 8 } }); await p.click('.cells-menu .menu-item >> nth=0'); await p.waitForTimeout(400);
  check('linha aberta como análise', /^#\/analise\//.test(await p.evaluate(() => location.hash)) && (await p.inputValue('#f-nome')).startsWith('Cliente') && (await p.inputValue('#f-funcionarios')) !== '');
  check('linha aberta já diz o que estimar', await p.locator('#sec-objetivo.pede').count() === 0 && typeof (await p.evaluate(() => UI.atual.dados.fatEstimar)) === 'boolean');
  check('origem do arquivo nos campos', (await p.evaluate(() => UI.atual.dados.funcionarios.o)) === 'terceiros' && (await txt(p, '[data-alvo="campo:funcionarios"]')).includes('Estimativa de terceiros'));
  check('análise aberta da lista começa não salva', !(await txt(p, '#ws-meta')).includes('Salva em') && await p.locator('#ws-acoes [data-acao=salvar]').isEnabled());
  // voltar pelo navegador
  await p.goBack(); await p.waitForTimeout(300);
  check('voltar do navegador volta à lista', /^#\/listas\//.test(await p.evaluate(() => location.hash)) && await linhas() === 15);
  // renomear e excluir
  await p.click('[data-acao=menu-lista]'); await p.click('#pop [data-acao=renomear-lista]'); await p.fill('#dlg-nome', 'Evento 2026'); await p.click('#dlg-acoes button:has-text("Renomear")'); await p.waitForTimeout(200);
  check('renomear', (await txt(p, '#app h1')) === 'Evento 2026');
  await ir('#/listas');
  check('listas: tabela com a lista', /Evento 2026/.test(await txt(p, '.lista-emp tbody')) && /15/.test(await txt(p, '.lista-emp tbody')));
  await p.click('[data-acao=excluir-lista]'); await p.click('#dlg-acoes button:has-text("Excluir lista")'); await p.waitForTimeout(300);
  check('lista excluída, empresas salvas ficam', (await p.evaluate(() => S.listas.length)) === 0 && (await p.evaluate(() => S.empresas.length)) === 2);

  // 2b. colar CNPJs: a busca de cada um e a origem da receita por linha
  await ir('#/listas/nova');
  check('a entrada escolhida continua ao voltar', await p.locator('#soltar-lista').isVisible());
  await p.locator('[data-lote-entrada][value=colar]').check(); await p.waitForTimeout(250);
  check('sem CNPJ, Buscar desligado, no rodapé do cartão, sem resumo na entrada', await p.locator('.colar-rodape [data-acao=buscar-cnpjs]').isDisabled() && await p.locator('#app .cab [data-acao=buscar-cnpjs], #lt-cont').count() === 0);
  // banco pela CVM; privada sem funcionários; outra em recuperação com funcionários (coluna do Excel); repetido; inválido; CNPJ que não existe; zeros do começo cortados pelo Excel
  await p.fill('#lt-cnpjs', 'CNPJ\tFuncionários\n191\n11.222.333/0001-81\n19131243000197\t1.200\n11222333000181\n12.345.678/0001-00\n11.444.777/0001-61');
  await p.waitForTimeout(150);
  check('Buscar conta só os CNPJs válidos e sem repetição; a entrada não marca erros', /Buscar 4 empresas/.test(await txt(p, '[data-acao=buscar-cnpjs]')) && (await txt(p, '[data-colar-n=c]')) === '7 linhas' && await p.locator('.colar-cnpjs .badge, .colar-cnpjs .cell-crit').count() === 0, await txt(p, '[data-acao=buscar-cnpjs]'));
  await p.click('[data-acao=buscar-cnpjs]');
  await p.waitForFunction(() => /^#\/listas\/[a-z0-9]+$/.test(location.hash), null, { timeout: 30000 });
  await p.waitForTimeout(300);
  const Lc = await p.evaluate(() => S.listas[0]);
  check('lista de CNPJs criada', Lc.tipo === 'cnpj' && Lc.linhas.length === 4 && /^CNPJs de /.test(await txt(p, '#app h1')));
  const lin = c => Lc.linhas.find(x => x.c === c) || {};
  check('banco: receita oficial do IF.data ou da CVM, nome da ficha', lin('00000000000191').o === 'oficial' && /CVM|IF\.data/.test(lin('00000000000191').fr) && /BANCO DO BRASIL/.test(lin('00000000000191').n), JSON.stringify(lin('00000000000191')).slice(0, 200));
  check('privada: nome, estado e segmento da Receita, sem receita', lin('11222333000181').n === 'EXEMPLO PRIVADO LTDA' && lin('11222333000181').u === 'SP' && !!lin('11222333000181').s && !lin('11222333000181').r);
  check('funcionários colados entram e a situação vem do nome', lin('19131243000197').f === 1200 && lin('19131243000197').st && /Recupera/.test(lin('19131243000197').st.r));
  check('CNPJ inexistente marcado', lin('11444777000161').ne === 1);
  check('lista de CNPJs nova começa no Vezen BR, sem resumo', Lc.modo === 'base' && await p.locator('.resumo-cnpj, .kpis').count() === 0, Lc.modo);
  check('linha sem base diz o que falta', /Faltam os funcionários/.test(await txt(p, '#lote-tab')) && /CNPJ não encontrado/.test(await txt(p, '#lote-tab')));
  check('receita oficial com a base na linha (na dica da célula)', await p.evaluate(() => [...document.querySelectorAll('#lote-tab td[title]')].some(td => /^Receita oficial, (CVM|IF\.data)$/.test(td.title))));
  // funcionários informados na própria lista
  const iPriv = Lc.linhas.findIndex(x => x.c === '11222333000181');
  await p.fill(`[data-func-lote="${iPriv}"]`, '300'); await p.press(`[data-func-lote="${iPriv}"]`, 'Tab'); await p.waitForTimeout(300);
  check('funcionários digitados na lista estimam a empresa', (await p.evaluate(i => S.listas[0].linhas[i].f, iPriv)) === 300 && !/Faltam os funcionários/.test(await txt(p, '#lote-tab')) && /Faltam gasto real, equipe de TI ou contratos/.test(await txt(p, '#lote-tab')), await txt(p, '#lote-tab'));
  const [dlc] = await Promise.all([p.waitForEvent('download'), p.click('[data-acao=xlsx-lista]')]);
  const xc = abaXlsx(lerZip(fs.readFileSync(await dlc.path())), 1);
  check('Excel da lista de CNPJs: situação e base da receita', xc[0].includes('Situação') && xc.some(l => l.some(c => /Oficial.*\((CVM|IF\.data)\)/.test(String(c)))), xc[0].join('|'));
  await p.evaluate(() => { S.listas.shift(); salvar(); });

  // 2c. Uma empresa ou Uma lista no alto de Receita; colunas do Excel coladas uma por caixa
  await ir('#/receita?nova');
  if (await p.locator('#dlg[open]').count()) { await p.click('#dlg button:has-text("Descartar")'); await p.waitForTimeout(400); }
  check('a tela do país não tem as abas', !(await p.locator('[data-acao=escolher-pais]').count()) || await p.locator('.abas-entrada').count() === 0);
  if (await p.locator('[data-acao=escolher-pais][data-p=BR]').count()) { await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(700); }
  check('Receita mostra as abas Uma empresa e Uma lista', (await txt(p, '.abas-entrada [aria-current=page]')) === 'Uma empresa' && await p.locator('.abas-entrada a[data-v=lista]').count() === 1);
  await p.click('.abas-entrada a[data-v=lista]'); await p.waitForTimeout(500);
  check('Uma lista abre a lista nova, com Receita marcada na barra e sem Listas marcada', await p.evaluate(() => location.hash) === '#/listas/nova' && (await txt(p, '.abas-entrada [aria-current=page]')) === 'Uma lista' && (await txt(p, '#nav [aria-current=page]')) === 'Receita');
  check('o país ao lado do título', /Brasil/.test(await txt(p, '#app .ws-cab')));
  for (const k of ['r', 'ft', 'g']) { await p.click(`[data-acao=col-colar][data-k=${k}]`); await p.waitForTimeout(150); }
  check('+ Receita, Profissionais de TI e Gasto de TI abrem as caixas; sem botões sobrando', await p.locator('[data-lote-colar]').count() === 5 && await p.locator('[data-acao=col-colar]').count() === 0);
  // a primeira linha é o cabeçalho copiado do Excel; a terceira empresa sem funcionários
  await p.fill('#lt-cnpjs', 'CNPJ\n00.000.000/0001-91\n11.222.333/0001-81\n19.131.243/0001-97');
  await p.fill('#lt-col-f', 'Funcionários\n90.000\n350\n');
  await p.fill('#lt-col-r', 'Receita\n\nR$ 12.500.000,50\n1.000.000');
  await p.fill('#lt-col-ft', 'TI\n\n12\n');
  await p.fill('#lt-col-g', 'Gasto\n\n800.000,00\n'); await p.waitForTimeout(150);
  check('contagem de cada caixa', (await txt(p, '[data-colar-n=c]')) === '4 linhas' && (await txt(p, '[data-colar-n=f]')) === '3 de 4' && /Buscar 3 empresas/.test(await txt(p, '[data-acao=buscar-cnpjs]')), await txt(p, '.colar-caixas'));
  await p.click('[data-acao=col-tirar][data-k=g]'); await p.waitForTimeout(150);
  check('tirar a coluna apaga o que tinha', await p.locator('#lt-col-g').count() === 0 && !(await p.evaluate(() => (UI.colunasColar || {}).g)));
  await p.click('[data-acao=col-colar][data-k=g]'); await p.waitForTimeout(150);
  await p.fill('#lt-col-g', 'Gasto\n\n800.000,00\n'); await p.waitForTimeout(150);
  await p.click('[data-acao=buscar-cnpjs]');
  await p.waitForFunction(() => /^#\/listas\/[a-z0-9]+$/.test(location.hash), null, { timeout: 30000 }); await p.waitForTimeout(300);
  const Lk = await p.evaluate(() => S.listas[0]), ano = await p.evaluate(() => ANO - 1), lk = c => Lk.linhas.find(x => x.c === c) || {};
  check('o colado vale no lugar do oficial: funcionários do banco', lk('00000000000191').f === 90000 && !lk('00000000000191').of, JSON.stringify(lk('00000000000191')).slice(0, 160));
  check('receita, profissionais e gasto de TI colados na linha certa', lk('11222333000181').f === 350 && lk('11222333000181').r[ano] === 12500000.5 && lk('11222333000181').ri === 1 && lk('11222333000181').ft === 12 && lk('11222333000181').g[ano] === 800000, JSON.stringify(lk('11222333000181')));
  check('terceira linha: receita sem funcionários', lk('19131243000197').r[ano] === 1000000 && !lk('19131243000197').f && !lk('19131243000197').g);
  check('lista pelas abas também no Vezen BR', Lk.modo === 'base');
  check('a barra volta a marcar Listas', (await txt(p, '#nav [aria-current=page]')).startsWith('Listas'));
  await p.evaluate(() => { S.listas.shift(); salvar(); });

  // 3. empresas: busca, filtros, seleção, comparação, menu da linha
  await ir('#/empresas');
  if (await p.locator('#dlg[open]').count()) await p.click('#dlg button:has-text("Descartar")');
  check('duas empresas na tabela', await p.locator('.lista-emp tbody tr').count() === 2);
  check('régua pequena em cada linha', await p.locator('.lista-emp .mini-regua').count() === 2);
  await p.fill('[data-filtro=q]', 'zzz'); await p.waitForTimeout(150);
  check('busca sem resultado oferece limpar', /Nenhuma empresa com esses filtros/.test(await txt(p, '#emp-lista')));
  await p.click('[data-acao=limpar-filtros]'); await p.waitForTimeout(150);
  await p.check('[data-sel-todas]'); await p.waitForTimeout(150);
  check('selecionar todas', /2 selecionadas/.test(await txt(p, '.bulk-bar')));
  await p.click('.bulk-bar [data-acao=comparar]'); await p.waitForTimeout(300);
  check('comparação de duas', (await p.evaluate(() => location.hash)) === '#/empresas/comparar' && await p.locator('.comp-tab thead th').count() === 3);
  await p.goBack(); await p.waitForTimeout(300);
  await p.click('.lista-emp tbody tr:first-child [data-acao=menu-emp]'); await p.waitForTimeout(100);
  check('menu da linha com três ações', await p.locator('#pop .mi').count() === 3);
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(50);
  check('setas andam pelo menu', await p.evaluate(() => document.activeElement && document.activeElement.dataset.acao === 'dup-emp'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('Esc fecha o menu e devolve o foco', await p.locator('#pop').count() === 0 && await p.evaluate(() => document.activeElement && document.activeElement.dataset.acao === 'menu-emp'));
  // exportar as empresas: Excel como formato principal (duas abas), backup JSON no menu Mais
  const [dex] = await Promise.all([p.waitForEvent('download'), p.click('#app [data-acao=exp-xlsx]')]);
  const zE = lerZip(fs.readFileSync(await dex.path())), abaE = abaXlsx(zE, 1), abaM = abaXlsx(zE, 2);
  check('Excel das empresas: duas abas, Empresas e Dados e motivos', /\.xlsx$/.test(dex.suggestedFilename()) && nomesAbas(zE).join() === 'Empresas,Dados e motivos', nomesAbas(zE).join());
  check('Excel das empresas: uma linha por empresa, com os resultados como número', abaE.length === 3 && abaE[0].includes('Empresa') && abaE.slice(1).every(l => l.some(c => typeof c === 'number' && c > 1e5)), String(abaE.length));
  check('Excel das empresas: a aba de dados traz os dados informados, com origem e motivos', abaM.length > 3 && /Origem|origem/.test(abaM[0].join('|')), abaM[0].join('|'));
  check('Barra lateral sem Exportar: exportar fica nas telas Empresas e Listas', await p.locator('#lat-pe [data-acao=exp-menu]').count() === 0 && await p.locator('#app [data-acao=exp-xlsx]').count() === 1);
  // backup: exportar e importar juntando
  await p.click('[data-acao=menu-empresas]');
  const [db] = await Promise.all([p.waitForEvent('download'), p.click('#pop [data-acao=exp-json]')]);
  const bk = JSON.parse(fs.readFileSync(await db.path(), 'utf8'));
  check('backup com empresas e listas', bk.empresas.length === 2 && Array.isArray(bk.listas) && !!bk.ultimoBackup);
  bk.empresas[0].dados.nome = 'Importada Nova'; bk.empresas[0].dados.cnpj = '11.222.333/0001-81'; bk.empresas[0].id = 'importada'; bk.empresas[0].alteradoEm = new Date().toISOString();
  fs.writeFileSync(path.join(TMP, 'vezen-backup-teste.json'), JSON.stringify(bk));
  await p.click('[data-acao=menu-empresas]');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#pop [data-acao=importar]')]);
  await fc.setFiles(path.join(TMP, 'vezen-backup-teste.json')); await p.waitForTimeout(300);
  await p.click('#dlg-acoes button:has-text("Juntar")'); await p.waitForTimeout(300);
  check('importar juntando', (await p.evaluate(() => S.empresas.length)) === 3 && /Importada Nova/.test(await txt(p, '.lista-emp tbody')));

  // 4. menu: Métodos no lugar das três telas antigas, e as rotas antigas caem lá
  await ir('#/metodos');
  check('Ajuda com Métodos e sem Calibração, Parâmetros ou Metodologia', await p.locator('#lat-pe a[href="#/ajuda"]').count() === 1 && !/Calibração|Parâmetros|Metodologia/.test(await txt(p, '#nav')));
  await ir('#/parametros');
  check('rota antiga de parâmetros cai em Métodos', (await p.evaluate(() => UI.rota.tela + '/' + UI.rota.id)) === 'metodos/met-fontes');

  // 5. tema escuro, guardado
  await p.click('[data-theme-toggle]'); await p.waitForTimeout(150);
  check('tema escuro', await p.evaluate(() => document.documentElement.dataset.tema) === 'escuro');
  await p.reload(); await p.waitForTimeout(300);
  check('tema escuro continua depois de recarregar', await p.evaluate(() => document.documentElement.dataset.tema) === 'escuro');
  await p.click('[data-theme-toggle]');

  // 6. celular: menu lateral
  await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(200);
  check('celular: barra lateral escondida', !(await p.locator('#lateral').isVisible()) || (await p.locator('#lateral').boundingBox()).x < 0);
  await p.click('.sidebar-menu-button'); await p.waitForTimeout(500); // espera a animação do drawer do Grin
  check('celular: menu abre', (await p.locator('#lateral').boundingBox()).x >= 0);
  await p.click('#nav a[href="#/listas"]'); await p.waitForTimeout(400);
  check('celular: navegar fecha o menu', !(await p.evaluate(() => document.getElementById('lateral').classList.contains('open'))) && (await p.evaluate(() => location.hash)) === '#/listas');
  for (const h of ['#/listas', '#/empresas', '#/empresas/comparar']) { await ir(h); check('celular sem rolagem lateral: ' + h, await p.evaluate(() => document.documentElement.scrollWidth) <= 375, String(await p.evaluate(() => document.documentElement.scrollWidth))); }

  // 7. sem Apagar dados na barra lateral (Ajuda > Limpar cache cuida da cópia da página)
  await p.setViewportSize({ width: 1280, height: 800 }); await ir('#/empresas');
  check('barra lateral sem Apagar dados nem aviso de backup', await p.locator('#lat-pe [data-acao=apagar-dados]').count() === 0 && !/Sem backup exportado/.test(await txt(p, '#lateral')));

  // 8. Limpar cache (Grin 3.24) apaga tudo o que o Vezen guarda, com confirmação quando há empresas ou listas salvas
  const nSalvo = await p.evaluate(() => [S.empresas.length, S.listas.length]);
  await p.evaluate(() => { localStorage.setItem('outra-ferramenta', 'x'); localStorage.setItem('vezen.pais', 'MX'); localStorage.setItem('vezen.rascunho', JSON.stringify({ emp: { id: 'x', dados: {} } })); });
  await p.click('#lat-pe a[href="#/ajuda"]'); await p.waitForTimeout(500); await p.click('#app [data-clear-cache]'); await p.waitForTimeout(400);
  const dlgTxt = await txt(p, '#grin-clear-cache .dialog-body');
  check('Limpar cache com dados salvos pede confirmação, com o que sai', nSalvo[0] + nSalvo[1] > 0 && await p.locator('#grin-clear-cache[open]').count() === 1 && /empresa|lista/.test(dlgTxt), dlgTxt);
  await p.click('#grin-clear-cache .dialog-footer [data-close]'); await p.waitForTimeout(400);
  check('Cancelar não apaga nada', (await p.evaluate(() => JSON.parse(localStorage.getItem('estimador-ti.v1')).empresas.length)) === nSalvo[0]);
  await p.click('#lat-pe a[href="#/ajuda"]'); await p.waitForTimeout(500); await p.click('#app [data-clear-cache]'); await p.waitForTimeout(400);
  await p.click('#grin-clear-cache [data-grin-erase]'); await p.waitForLoadState('load'); await p.waitForTimeout(1200);
  check('Apagar tudo: sem empresas, sem listas e sem as chaves do Vezen; a de outra ferramenta fica', await p.evaluate(() => S.empresas.length === 0 && S.listas.length === 0 && localStorage.getItem('vezen.pais') === null && localStorage.getItem('vezen.rascunho') === null && localStorage.getItem('outra-ferramenta') === 'x'));

  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  console.log('Erros JS:', erros.length ? erros : 'nenhum');
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
