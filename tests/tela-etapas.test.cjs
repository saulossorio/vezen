// Etapas e fluxo das duas ferramentas (4.48.0): um cartão de etapa por vez, Continuar só com a etapa preenchida (ou com o motivo) e
// direto à próxima incompleta, a falta de valor só depois de tocar no campo, a ação do fim já na etapa quando o resto está completo,
// a Receita terminando no resultado da receita (Ver receita) e o Investimento em TI no Resultado (Ver investimento), com as etapas
// Empresa e Porte, o rascunho que volta ao recarregar, a rota inválida que vai ao Início e a ação dentro do campo CNPJ nas duas densidades.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } }), p = await ctx.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  // as outras bases vazias (a rota mais nova vale primeiro: esta vem antes da da CVM)
  await p.route('**/dados/*.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"empresas":{},"inst":{}}' }));
  // a busca do CNPJ: uma companhia aberta fictícia, com a receita e os funcionários na CVM
  await p.route('**/brasilapi.com.br/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ cnpj: '11222333000181', razao_social: 'EMPRESA TESTE S.A.', uf: 'SP', municipio: 'SAO PAULO', porte: 'DEMAIS', codigo_natureza_juridica: 2046, cnae_fiscal: 4711302, qsa: [] }) }));
  await p.route('**/dados/receitas-cvm.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ empresas: { '11222333000181': { n: 'EMPRESA TESTE S.A.', r: { 2025: [1234567000, 'https://exemplo.invalid/dfp-2025'], 2024: [1100000000, 'https://exemplo.invalid/dfp-2024'] }, f: [1500, '2026-12-31', 0] } } }) }));
  await p.goto(URL); await p.evaluate(() => localStorage.setItem('vezen.tour', 'visto'));
  const etapas = () => p.evaluate(() => [...document.querySelectorAll('[data-etapa-form]')].map(x => x.id + (x.classList.contains('sf-aberta') ? '*' : '')).join(' '));
  const txt = async s => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const todas = passo => p.evaluate(ps => UI.etapasForm[chaveEtapas(ps)].todas.join(), passo);
  // a troca de etapa usa o Grin.swapView: o documento marca a direção (data-view-swap) enquanto o movimento roda
  const transicao = () => p.waitForFunction(() => document.documentElement.dataset.viewSwap, null, { timeout: 1500, polling: 5 }).then(h => h.jsonValue()).catch(() => '');
  const pendenteVisivel = sel => p.evaluate(s => { const i = document.querySelector(s); return getComputedStyle(i.closest('.input-group') || i).borderStyle === 'dashed'; }, sel);

  // 1. Início: o cabeçalho de toda tela, os dois cards e nada de Recentes sem análises
  await p.evaluate(() => { location.hash = '#/inicio'; }); await p.waitForTimeout(300);
  const topoInicio = await p.evaluate(() => document.querySelector('#app h1').getBoundingClientRect().top);
  check('Início: dois cards (Receita e Investimento em TI) e sem Recentes sem análises', await p.locator('#app .start-actions .action-card').count() === 2 && await p.locator('#app .inicio-recentes').count() === 0);
  await p.evaluate(() => { location.hash = '#/empresas'; }); await p.waitForTimeout(300);
  const topoEmp = await p.evaluate(() => document.querySelector('#app h1').getBoundingClientRect().top);
  check('Início: o título na mesma altura das outras telas', Math.abs(topoInicio - topoEmp) <= 1, topoInicio + ' / ' + topoEmp);

  // 2. Receita: etapas, falta só depois de tocar, Continuar à próxima incompleta
  await p.evaluate(() => { location.hash = '#/receita'; }); await p.waitForTimeout(400);
  await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400);
  check('Receita começa só com o cartão da Empresa, Etapa 1 de 3', (await etapas()) === 'sec-ident*' && /Etapa 1 de 3/.test(await txt('#sec-ident .sf-prog')));
  check('Análise nova: o nome vazio não aparece como falta antes de tocar no campo', !(await p.evaluate(() => document.querySelector('#f-nome').closest('.campo').hasAttribute('data-tocado'))) && await p.evaluate(() => getComputedStyle(document.querySelector('#f-nome')).borderStyle) !== 'dashed');
  await p.click('#sec-ident .btn-continuar'); await p.waitForTimeout(300);
  check('Sem nome, Continuar não passa: diz o que falta, marca o nome (âmbar) e põe o cursor nele', (await etapas()) === 'sec-ident*' && (await txt('#falta-sec-ident')) === 'Falta o nome da empresa.' && await p.evaluate(() => document.activeElement.id === 'f-nome' && getComputedStyle(document.querySelector('#f-nome')).borderStyle === 'dashed'));
  await p.fill('#f-nome', 'Etapa Teste'); await p.waitForTimeout(150);
  check('O título acompanha o nome digitado e a barra lateral mostra a análise não salva com o ponto', (await txt('#tit-emp')) === 'Etapa Teste' && await p.locator('#nav .nav-sub', { hasText: 'Etapa Teste' }).locator('.dot.warn').count() === 1);
  await p.selectOption('#f-natureza', 'subsidiaria'); await p.selectOption('#f-setor', 'comercio/varejo'); await p.selectOption('#f-uf', 'SP');
  await p.click('#sec-ident .btn-continuar');
  const dir = await transicao();
  await p.waitForTimeout(500);
  check('Continuar troca o cartão pela etapa seguinte, com o swapView do Grin para a frente', dir === 'forward' && (await etapas()) === 'sec-rec*' && /Etapa 2 de 3/.test(await txt('#sec-rec .sf-prog')), dir);
  check('Subsidiária: a receita global é uma etapa opcional, a última', (await todas('receita')) === 'sec-ident,sec-rec,sec-est,sec-global');
  check('Receita líquida: o título da etapa é o rótulo do campo (sem repetir na tela)', await p.locator('#sec-rec .campo-rot label.sr-only[for="f-faturamento"]').count() === 1);
  check('Campo da receita vazio: sem a marca de falta antes de tocar', !(await pendenteVisivel('#f-faturamento')));
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(300);
  check('Receita vazia: Continuar diz o que falta e a marca de falta aparece', (await etapas()) === 'sec-rec*' && /^Falta: /.test(await txt('#falta-sec-rec')) && await pendenteVisivel('#f-faturamento'), await txt('#falta-sec-rec'));
  await p.click('#sec-rec .sem-dado'); await p.click('#pop [data-s=nao-divulga]'); await p.waitForTimeout(200);
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(500);
  check('Com o motivo, a etapa segue', (await etapas()) === 'sec-est*' && /Etapa 3 de 3/.test(await txt('#sec-est .sf-prog')));
  check('Sem a caixa da estimativa da receita na etapa (o valor fica no cartão)', await p.locator('#rec-est').count() === 0);
  await p.fill('#f-funcionarios', '800'); await p.waitForTimeout(200);
  check('Cartão da receita estimada: a base da conta (Pelos funcionários (800)), sem "Origem da receita" nem "Ano de referência"', /Pelos funcionários \(800\)/.test(await txt('#painel')) && !/Origem da receita|Ano de referência|Estimada pela ferramenta/.test(await txt('#painel')), await txt('#painel'));
  await p.evaluate(() => rerenderAnalise()); await p.waitForTimeout(200);
  check('Última obrigatória: Ver receita no pé, como principal; a opcional, secundária; nenhum link para a TI no formulário',
    await p.locator('#sec-est .rodape-form a.btn.primary[href$="/receita/resultado"]', { hasText: 'Ver receita' }).count() === 1 && /Receita global do grupo/.test(await txt('#sec-est .btn-continuar')) && !(await p.getAttribute('#sec-est .btn-continuar', 'class')).includes('primary') && await p.locator('#form a[href$="/ti"]').count() === 0);
  await p.click('#sec-est .btn-continuar'); await p.waitForTimeout(500);
  check('Etapa opcional: selo Opcional, sem contador, com Ver receita no pé', (await etapas()) === 'sec-global*' && /Opcional/.test(await txt('#sec-global h2')) && await p.locator('#sec-global .sf-prog').count() === 0 && await p.locator('#sec-global .rodape-form a[href$="/receita/resultado"]').count() === 1);
  await p.click('#sec-global [data-acao=etapa-abrir]');
  const volta = await transicao();
  await p.waitForTimeout(500);
  check('Voltar abre a etapa anterior, com o swapView para trás', volta === 'back' && (await etapas()) === 'sec-est*', volta);
  check('Cabeçalho: o ano de referência ao lado do país, e só duas ações (⋮ e Salvar)', await p.locator('#ws-meta select[aria-label="Ano de referência"]').count() === 1 && await p.locator('#ws-acoes > .btn').count() === 2 && await p.locator('#painel #f-anoRef').count() === 0);
  await p.click('#ws-acoes [data-acao=menu-analise]'); await p.waitForTimeout(200);
  check('Pesquisar com IA e Copiar resumo no menu ⋮', await p.locator('#pop [data-acao=prompt-ia]').count() === 1 && await p.locator('#pop [data-acao=resumo]').count() === 1);
  await p.keyboard.press('Escape');

  // 3. o rascunho volta ao recarregar, na mesma etapa; rota inválida e análise que não existe vão ao Início
  const idRasc = await p.evaluate(() => UI.atual.id);
  await p.waitForTimeout(500);
  await p.reload(); await p.waitForTimeout(800);
  check('Recarregar a análise não salva: a mesma análise, o nome e a etapa', (await p.evaluate(() => location.hash)) === '#/analise/' + idRasc && (await p.inputValue('#f-nome').catch(() => '')) === 'Etapa Teste' || (await etapas()) === 'sec-est*', await p.evaluate(() => location.hash));
  check('Depois de recarregar: a etapa de antes e o item "não salva" na barra lateral', (await etapas()) === 'sec-est*' && await p.locator('#nav .nav-sub .dot.warn').count() === 1, await etapas());
  await p.evaluate(() => { location.hash = '#/inicio'; }); await p.waitForTimeout(300);
  check('Início: Recentes com a análise não salva no alto', /Etapa Teste/.test(await txt('#app .inicio-recentes tbody tr:first-child')) && /Não salva/.test(await txt('#app .inicio-recentes tbody tr:first-child')));
  await p.goto(URL.replace('index.html', 'index.html#/xyz')); await p.waitForTimeout(500);
  check('Rota desconhecida: o Início', (await p.evaluate(() => location.hash)) === '#/inicio');
  await p.evaluate(() => { location.hash = '#/analise/naoexiste'; }); await p.waitForTimeout(500);
  check('Análise que não existe: o Início e o aviso', (await p.evaluate(() => location.hash)) === '#/inicio' && /Análise não encontrada/.test(await txt('body')));

  // 4. Ver receita: o resultado da receita e, embaixo, o Investimento em TI como opção
  await p.evaluate(i => { location.hash = '#/analise/' + i; }, idRasc); await p.waitForTimeout(500);
  const valorCartao = await txt('#cr-receita');
  await p.click('.rodape-form a.btn.primary'); await p.waitForTimeout(600);
  check('Ver receita abre o resultado da receita, com o mesmo valor do cartão', /\/receita\/resultado$/.test(await p.evaluate(() => location.hash)) && (await txt('#app .rec-res .cr-valor')) === valorCartao, valorCartao);
  check('Resultado da receita: o card Investimento em TI como opção (não principal) e nada de investimento estimado', await p.locator('#app .rec-res-ti a.action-card[href$="/ti"]').count() === 1 && await p.locator('#app .rec-res-ti .primary').count() === 0 && !/R\$ [\d.,]+ (mi|bi), Vezen/.test(await txt('#app .rec-res-ti')));
  check('Barra lateral: Receita marcada no resultado da receita; Salvar principal', await p.locator('#nav a[href="#/receita"][aria-current=page]').count() === 1 && /primary/.test(await p.getAttribute('#ws-acoes [data-acao=salvar]', 'class')));
  await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(400);
  check('Análise só de receita salva: nada de investimento em TI guardado e o rascunho sai', await p.evaluate(i => S.empresas.find(e => e.id === i).resultado === null && localStorage.getItem('vezen.rascunho') === null, idRasc));
  await p.evaluate(() => { location.hash = '#/empresas'; }); await p.waitForTimeout(400);
  check('Empresas: a análise só de receita mostra "Não estimado" no investimento em TI', /Não estimado/.test(await txt('.lista-emp tbody')));
  check('Excel: a célula do investimento em TI fica vazia', await p.evaluate(() => { const t = tabelaEmpresas(); return t.linhas[0][6] === '' && t.linhas[0][9] === ''; }));
  check('Empresas: a linha abre no resultado da receita', /\/receita\/resultado$/.test(await p.getAttribute('.lista-emp tbody a.emp-nome', 'href')));
  // regra da escada: com a análise salva e sem alterações, Receita começa uma nova
  await p.click('#nav a[href="#/receita"]'); await p.waitForTimeout(500);
  check('Salva e sem alterações: Receita começa uma análise nova, na etapa Empresa vazia', await p.evaluate(i => UI.atual.id !== i, idRasc) && (await etapas()) === 'sec-ident*' && (await p.inputValue('#f-nome')) === '');
  await p.evaluate(i => { location.hash = '#/analise/' + i + '/receita/resultado'; }, idRasc); await p.waitForTimeout(500);

  // 5. Investimento em TI pelo card: método uma vez, a Empresa (completa) fica para trás
  await p.click('#app .rec-res-ti .action-card'); await p.waitForTimeout(500);
  check('Investimento em TI sem método: os cartões dos métodos', await p.locator('.comecos-met .comeco').count() >= 3 && (await etapas()) === '');
  await p.click('.comecos-met .comeco[data-v=base]'); await p.waitForTimeout(500);
  check('Com o método: Empresa completa pulada, sem Porte (há receita), abre no gasto conhecido', (await etapas()) === 'sec-gasto*' && (await todas('ti')) === 'sec-ident,sec-gasto,sec-ti,sec-uso,sec-opc' && /Etapa 2 de 4/.test(await txt('#sec-gasto .sf-prog')), (await etapas()) + ' ' + await todas('ti') + ' ' + await p.evaluate(() => JSON.stringify([UI.atual.dados.nome, etapaIncompleta(UI.atual.dados, UI.etapasDefs.ti[0])])));
  check('O método e o que estimar se trocam no cartão; o cartão sem régua, resumo nem Copiar resumo', await p.locator('#painel [data-acao=menu-metodo]').count() === 1 && await p.locator('#painel .cr-escopo').count() === 1 && await p.locator('#painel .regua').count() === 0 && !/Geral|Conservadora|Copiar resumo/.test(await txt('#painel')));
  await p.click('#sec-gasto .sem-dado'); await p.click('#pop [data-s=nao-encontrado]'); await p.waitForTimeout(150);
  await p.click('#sec-gasto .btn-continuar'); await p.waitForTimeout(500);
  check('Depois do gasto, a equipe', (await etapas()) === 'sec-ti*');
  await p.fill('#f-profTI', '12'); await p.locator('#f-profTI').blur(); await p.waitForTimeout(150);
  await p.click('#sec-ti .btn-continuar'); await p.waitForTimeout(500);
  check('Continuar pula a etapa completa (usuários têm padrão) e vai à última obrigatória, com Ver investimento no pé', (await etapas()) === 'sec-uso*' && await p.locator('#sec-uso .rodape-form a[href$="/resultado"]', { hasText: 'Ver investimento' }).count() === 1 && await p.evaluate(() => document.activeElement && /Ver investimento/.test(document.activeElement.textContent)), await etapas());
  await p.click('#sec-uso [data-acao=etapa-abrir]'); await p.waitForTimeout(500);
  check('Com o resto completo, a etapa já mostra Ver investimento; o botão secundário leva à opcional', (await etapas()) === 'sec-ti*' && await p.locator('#sec-ti .rodape-form a.btn.primary', { hasText: 'Ver investimento' }).count() === 1 && /Ajustes do perfil/.test(await txt('#sec-ti .btn-continuar')));
  await p.evaluate(() => irParaCampo('profTI')); await p.waitForTimeout(400);
  check('Levar a um campo abre a etapa dele e põe o cursor', (await etapas()) === 'sec-ti*' && await p.evaluate(() => document.activeElement.id === 'f-profTI'));
  await p.evaluate(() => irParaCampo('nome')); await p.waitForTimeout(400);
  check('No Investimento em TI, o nome abre a etapa Empresa do próprio passo', (await etapas()) === 'sec-ident*' && /\/ti$/.test(await p.evaluate(() => location.hash)));
  await p.evaluate(() => { location.hash = location.hash.replace(/\/ti$/, '/resultado'); }); await p.waitForTimeout(600);
  check('Resultado do investimento: o método como texto e botão, sem escolher de novo nem o ano', await p.locator('#app input[data-modo]').count() === 0 && await p.locator('#app .res-metodo [data-acao=menu-metodo]').count() === 1 && await p.locator('#app #f-anoRef-res').count() === 0);
  await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.etapasForm = {}; location.hash = '#/empresas'; }); await p.waitForTimeout(300);
  await p.evaluate(i => { location.hash = '#/analise/' + i + '/ti'; }, idRasc); await p.waitForTimeout(500);
  check('Análise completa reaberta: Investimento em TI na última obrigatória', (await etapas()) === 'sec-uso*', await etapas());

  // 6. entrada pelo Investimento em TI: a empresa e, sem receita, o porte
  await p.evaluate(() => { location.hash = '#/ti?nova'; }); await p.waitForTimeout(500);
  if (await p.locator('[data-acao=escolher-pais][data-p=BR]').count()) { await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400); }
  await p.click('.comecos-met .comeco[data-v=base]'); await p.waitForTimeout(500);
  check('Entrada pela TI: a primeira etapa é a Empresa, com o nome', (await etapas()) === 'sec-ident*' && await p.locator('#sec-ident #f-nome').count() === 1);
  await p.fill('#f-nome', 'Só TI'); await p.selectOption('#f-natureza', 'privada'); await p.selectOption('#f-setor', 'comercio/varejo'); await p.selectOption('#f-uf', 'SP');
  await p.click('#sec-ident .btn-continuar'); await p.waitForTimeout(500);
  check('Sem receita: Continuar leva ao Porte (a primeira linha da receita e os funcionários)', (await etapas()) === 'sec-porte*' && await p.locator('#sec-porte #f-faturamento').count() === 1 && await p.locator('#sec-porte #f-funcionarios').count() === 1 && await p.locator('#sec-porte [data-acao=add-rec]').count() === 0);
  await p.click('#sec-porte .btn-continuar'); await p.waitForTimeout(300);
  check('Porte vazio: Continuar diz o que falta', /receita ou os funcionários/.test(await txt('#falta-sec-porte')));
  await p.fill('#sec-porte #f-funcionarios', '300'); await p.waitForTimeout(200);
  await p.click('#sec-porte .btn-continuar'); await p.waitForTimeout(500);
  check('Com os funcionários, segue para o gasto conhecido', (await etapas()) === 'sec-gasto*', await etapas());
  const idTI = await p.evaluate(() => UI.atual.id);
  await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(800);
  check('Recarregar no Investimento em TI: a mesma análise e a mesma etapa', (await p.evaluate(() => location.hash)) === '#/analise/' + idTI + '/ti' && (await etapas()) === 'sec-gasto*', await etapas());

  // 7. CNPJ com a busca completa: Empresa → Ver receita é um clique
  await p.evaluate(() => { location.hash = '#/receita?nova'; }); await p.waitForTimeout(400);
  if (await p.locator('#dlg[open]').count()) { await p.click('#dlg button:has-text("Descartar")'); await p.waitForTimeout(400); }
  if (await p.locator('[data-acao=escolher-pais][data-p=BR]').count()) { await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400); }
  await p.fill('#f-cnpj', '11.222.333/0001-81'); await p.click('[data-acao=buscar-cnpj]');
  await p.waitForFunction(() => !UI.buscando && UI.atual.dados.cnpjBuscado, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
  check('Busca completa: Ver receita já na etapa Empresa, sem Continuar', (await etapas()) === 'sec-ident*' && (await txt('#sec-ident .rodape-form .btn.primary')) === 'Ver receita' && await p.locator('#sec-ident .btn-continuar.primary').count() === 0);
  check('A busca preenche o título com o nome da empresa', (await txt('#tit-emp')) === 'EMPRESA TESTE S.A.');
  await p.click('#sec-ident .rodape-form .btn.primary'); await p.waitForTimeout(500);
  check('Um clique até o resultado da receita', /\/receita\/resultado$/.test(await p.evaluate(() => location.hash)));

  // 8. ação dentro do campo CNPJ: a mesma folga em cima, embaixo e à direita, nas duas densidades (Grin 3.25)
  await p.click('#app [data-acao="editar-receita"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { UI.etapaPedida = 'sec-ident'; rerenderAnalise(); }); await p.waitForTimeout(200);
  const geom = () => p.evaluate(() => { const g = document.querySelector('#f-cnpj').closest('.input-group').getBoundingClientRect(), bt = document.querySelector('[data-acao=buscar-cnpj]').getBoundingClientRect(), sel = document.querySelector('#f-natureza').getBoundingClientRect();
    return { cima: +(bt.top - g.top).toFixed(1), baixo: +(g.bottom - bt.bottom).toFixed(1), dir: +(g.right - bt.right).toFixed(1), alt: g.height, sel: sel.height }; });
  for (const dens of ['compact', 'comfortable']) {
    await p.evaluate(x => { document.documentElement.dataset.density = x; }, dens); await p.waitForTimeout(150);
    const gm = await geom();
    check(`CNPJ (${dens}): a lupa com a mesma folga em cima, embaixo e à direita, e o grupo da altura de um campo`, Math.abs(gm.cima - gm.baixo) <= 0.6 && Math.abs(gm.cima - gm.dir) <= 0.6 && Math.abs(gm.alt - gm.sel) <= 0.6, JSON.stringify(gm));
  }
  await p.evaluate(() => { delete document.documentElement.dataset.density; });

  // números digitados no formato de cada país: 1,000.50 nos Estados Unidos e no México; 1.000,50 no Brasil; símbolos e "millones"
  check('Números: formato americano, brasileiro, símbolo da moeda e millones', await p.evaluate(() => comPais('US', () => valorDigitado('1,000.50') === 1000.5 && valorDigitado('US$ 2,500,000') === 2500000 && valorDigitado('1,5 M') === 1.5e6 && valorDigitado('1.000') === 1)
    && comPais('BR', () => valorDigitado('1.000,50') === 1000.5 && valorDigitado('R$ 2.500.000') === 2500000 && valorDigitado('1,000.50') === 1000.5 && valorDigitado('1,5 bi') === 1.5e9)
    && comPais('CO', () => valorDigitado('COL$ 1.200 millones') === 1.2e9 && valorDigitado('2 mil millones') === 2e9)));
  // 9. menos animação e celular
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.evaluate(() => { UI.etapaPedida = 'sec-rec'; rerenderAnalise(); }); await p.waitForTimeout(200);
  await p.click('.sf-aberta [data-acao=etapa-abrir]');
  const semTr = await p.evaluate(() => document.documentElement.dataset.viewSwap || '');
  check('Menos animação: Voltar troca a etapa sem movimento', !semTr && (await etapas()) === 'sec-ident*');
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  check('Celular: sem rolagem lateral e sem "Detalhes" no cartão preso embaixo', await p.evaluate(() => document.documentElement.scrollWidth) <= 390 && await p.locator('[data-acao=cartao-abrir]').count() === 0);
  check('sem erros de JavaScript', !erros.length, erros.join(' | '));
  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); console.log('FALHAS até o erro (' + falhas.length + '):\n  ' + falhas.join('\n  ')); process.exit(1); });
