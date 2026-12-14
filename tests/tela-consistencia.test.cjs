// Consistência na tela (4.47.0): a busca pelo CNPJ seguida do Vezen BR mostra números (sem NaN nem erro), no computador e no celular;
// 1.000 funcionários e 2.000 profissionais de TI dão o aviso no campo, o valor fica como digitado, Continuar e Salvar seguem;
// vários avisos no mesmo campo aparecem juntos; o câmbio tem o próprio aviso; o resultado diz o dado incoerente.
// A busca usa dados fictícios (CNPJ de exemplo 11.222.333/0001-81), sem internet.
const { chromium } = require('playwright-core');
const path = require('path');
const { abrirEtapas } = require('./etapas.cjs');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const H = { 'access-control-allow-origin': '*' };
async function simular(p) {
  await p.route('**/brasilapi.com.br/api/cnpj/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H,
    body: JSON.stringify({ cnpj: '11222333000181', razao_social: 'EMPRESA TESTE S.A.', uf: 'SP', municipio: 'SAO JOSE DOS CAMPOS', porte: 'DEMAIS', natureza_juridica: 'Sociedade Anônima Aberta',
      codigo_natureza_juridica: 2046, cnae_fiscal: 6201501, cnae_fiscal_descricao: 'Desenvolvimento de programas de computador sob encomenda', descricao_situacao_cadastral: 'ATIVA', situacao_cadastral: 2, qsa: [] }) }));
  await p.route('**/brasilapi.com.br/api/cambio/**', r => r.fulfill({ status: 503, body: '' }));
  await p.route('**/dados/receitas-cvm.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H,
    body: JSON.stringify({ fonte: 'teste', atualizado: '2026-01-01', empresas: { '11222333000181': { n: 'EMPRESA TESTE S.A.', r: { 2025: [1234567000, 'https://exemplo.invalid/2025'], 2024: [1100000000, 'https://exemplo.invalid/2024'] }, f: [1500, '2026-12-31', 20] } } }) }));
  for (const f of ['ans', 'susep']) await p.route(`**/dados/receitas-${f}.json`, r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ fonte: 't', atualizado: '2026-01-01', empresas: {} }) }));
  await p.route('**/dados/receitas-ifdata.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ fonte: 't', atualizado: '2026-01-01', inst: {} }) }));
  await p.route('**/dados/situacao-cvm.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ fonte: 't', atualizado: '2026-01-01', empresas: {} }) }));
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  for (const w of [390, 1360]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('vezen.tour', 'visto'); } catch (e) {} });
    const p = abrirEtapas(await ctx.newPage()), erros = [];
    p.on('pageerror', e => erros.push(e.message));
    await simular(p);
    await p.goto(URL + '#/receita'); await p.waitForTimeout(500);
    if (await p.$('[data-acao=escolher-pais][data-p=BR]')) { await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400); }
    await p.fill('#f-cnpj', '11.222.333/0001-81'); await p.click('[data-acao=buscar-cnpj]'); await p.waitForTimeout(1500);
    await p.evaluate(() => navegar(hashEtapa(UI.atual, 'ti'))); await p.waitForTimeout(700);
    await p.click('[data-acao=escolher-modo][data-v=base]'); await p.waitForTimeout(700);
    const tela = await p.evaluate(() => document.querySelector('#app').textContent + ' ' + (document.querySelector('#painel') || {}).textContent);
    const r = await p.evaluate(() => { const r = calc(UI.atual.dados); return { F: r.F, ic: r.ic, s: r.sigmaFinal }; });
    check(`${w} px: busca pelo CNPJ e Vezen BR, investimento com número, sem NaN nem erro`, isFinite(r.F) && isFinite(r.s) && r.ic >= 1 && !/NaN|undefined/.test(tela) && !erros.length, erros.join(' | ') || JSON.stringify(r));

    // o caso do dono: 1.000 funcionários e 2.000 profissionais de TI
    await p.evaluate(() => { const d = UI.atual.dados; d.funcionarios = { v: 1000, o: 'oficial' }; delete (d.viaCNPJ || {}).funcionarios; d.profTI = { v: 2000, o: 'oficial' }; renderAqui(); }); await p.waitForTimeout(400);
    await p.abrir('#f-profTI');
    const av = (await p.textContent('#v-profTI') || '').trim();
    check(`${w} px: aviso no campo dos profissionais de TI, o valor fica 2.000`, av === 'Mais profissionais de TI (2.000) que funcionários (1.000).' && /2\.000/.test(await p.inputValue('#f-profTI')), av);
    const painel = (await p.evaluate(() => { UI.cartaoAberto = true; atualizarPainel(); return document.querySelector('#painel').textContent; })).replace(/\s+/g, ' ');
    check(`${w} px: o cartão diz o dado incoerente`, /Dados incoerentes\. Mais profissionais de TI \(2\.000\) que funcionários \(1\.000\)\./.test(painel), painel.slice(0, 200));
    const continuar = await p.$('.sf-aberta .btn-continuar');
    check(`${w} px: Continuar não fica bloqueado`, !continuar || !(await continuar.isDisabled()));
    // dois avisos no mesmo campo aparecem juntos
    await p.evaluate(() => { UI.atual.dados.usuarios = { v: 50, o: 'oficial' }; UI.atual.dados.funcionarios = { v: 30, o: 'oficial' }; UI.atual.dados.profTI = { v: 80, o: 'oficial' }; renderAqui(); }); await p.waitForTimeout(300);
    await p.abrir('#f-usuarios');
    const [avH, avU] = await p.evaluate(() => { const e = document.querySelector('#v-usuarios'); return e ? [e.innerHTML, e.textContent.replace(/\s+/g, ' ')] : ['', '']; });
    check(`${w} px: dois avisos no mesmo campo, um embaixo do outro`, /Menos usuários de computador \(50\) que profissionais de TI \(80\)\./.test(avU) && /Mais usuários de computador \(50\) que funcionários \(30\)\./.test(avU) && /<br>/.test(avH), avU.slice(0, 200));
    check(`${w} px: nenhum erro na página`, !erros.length, erros.join(' | '));
    await ctx.close();
  }
  // câmbio digitado ao contrário: aviso no próprio elemento
  {
    const p = abrirEtapas(await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage()), erros = [];
    p.on('pageerror', e => erros.push(e.message));
    await p.route('**/brasilapi.com.br/**', r => r.abort());
    await p.goto(URL); await p.evaluate(() => localStorage.setItem('vezen.tour', 'visto'));
    await p.evaluate(() => { location.hash = '#/receita'; }); await p.waitForTimeout(400);
    if (await p.$('[data-acao=escolher-pais][data-p=BR]')) { await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400); }
    await p.evaluate(() => { Object.assign(UI.atual.dados, { nome: 'Câmbio', natureza: 'subsidiaria', setor: 'comercio', uf: 'SP', funcionarios: { v: 500, o: 'oficial' }, globalRec: { v: 5e9, o: 'oficial' }, globalMoeda: 'USD', globalAno: '2024', globalTaxa: 0.18, globalPart: { v: 250, o: 'oficial' } }); renderAqui(); });
    await p.waitForTimeout(300); await p.abrir('#f-globalTaxa'); await p.evaluate(() => atualizarPainel()); await p.waitForTimeout(200);
    check('Câmbio invertido: aviso em #v-globalTaxa', /^Câmbio de 0,18; PTAX de 31\/12\/2024: 6,19\.$/.test(((await p.textContent('#v-globalTaxa')) || '').trim()), await p.textContent('#v-globalTaxa'));
    check('Participação acima de 100%: aviso no campo', /Participação de 250%, acima de 100%\./.test((await p.textContent('#v-globalPart')) || ''));
    check('Sem erro na página (receita global)', !erros.length, erros.join(' | '));
  }
  await b.close();
  for (const x of ok) console.log('✓ ' + x);
  for (const x of falhas) console.log('✗ ' + x);
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo');
  process.exitCode = falhas.length ? 1 : 0;
})();
