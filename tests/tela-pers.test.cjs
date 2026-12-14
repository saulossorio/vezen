// Personalizado por lista (4.38.0): tela própria, envio com conferência, lista em uso, análise e celular.
// Uso: node tests/tela-pers.test.cjs   (FOTOS=pasta guarda as capturas em 925 e 375 px)
const { chromium } = require('playwright-core');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html'), CSV = path.join(__dirname, 'dados', 'personalizado-ficticio.csv'), FOTOS = process.env.FOTOS;
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const txt = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 925, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
  p.setDefaultTimeout(8000);
  const passo = t => { if (process.env.PASSOS) console.log('… ' + t); };
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.route('**/brasilapi.com.br/**', r => r.abort());
  await p.goto(URL);
  const ir = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(350); };
  const foto = async nome => { if (!FOTOS) return; await p.screenshot({ path: path.join(FOTOS, nome + '-925.png'), fullPage: true }); await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(FOTOS, nome + '-375.png'), fullPage: true }); await p.setViewportSize({ width: 925, height: 900 }); await p.waitForTimeout(200); };

  // barra lateral e tela vazia
  check('Personalizado na barra lateral, abaixo de Listas', await p.locator('#nav a[href="#/personalizado"]').count() === 1);
  await ir('#/personalizado');
  check('tela vazia: enviar lista e baixar modelo', await p.locator('.empty-state [data-acao=pers-enviar]').count() === 1 && await p.locator('.empty-state [data-acao=pers-modelo]').count() === 1);
  await foto('pers-vazia');
  const [dm] = await Promise.all([p.waitForEvent('download'), p.click('.empty-state [data-acao=pers-modelo]')]);
  check('modelo em Excel', /\.xlsx$/.test(dm.suggestedFilename()));

  // envio
  passo('envio');
  await p.setInputFiles('#arq-pers', CSV); await p.waitForSelector('#pers-pais'); await p.waitForTimeout(300);
  check('conferir: país sugerido pela coluna, Brasil', await p.inputValue('#pers-pais') === 'BR');
  check('conferir: linhas de outro país ficam fora', /2 linhas de outros países ficam fora/.test(await txt(p, '#app')));
  check('conferir: CAPEX por padrão', await p.locator('input[data-pers-tipo][value=capex]').isChecked());
  const vals = await p.$$eval('.valores-pers tbody tr td:first-child', xs => xs.map(x => x.textContent.trim()));
  check('valores fora da lista: Bancos, Agroindústria e Outros (Varejo é subsegmento oficial)', vals.includes('Bancos') && vals.includes('Agroindústria') && vals.includes('Outros') && !vals.includes('Comércio › Varejo') && !vals.includes('Varejo'), vals.join(', '));
  check('sugestão para Bancos: Finanças', await p.evaluate(() => [...document.querySelectorAll('.valores-pers tbody tr')].find(r => r.cells[0].textContent.trim() === 'Bancos').querySelector('select').value.startsWith('financas/')));
  await foto('pers-conferir');
  await p.click('input[data-pers-tipo][value=opex]'); await p.waitForTimeout(300);
  check('tipo OPEX muda o nome do resultado', /Investimento em TI \(OPEX\)/.test(await txt(p, '#app')));
  await p.click('input[data-pers-tipo][value=capex]'); await p.waitForTimeout(300);
  const nUsar = await txt(p, '[data-acao=pers-usar]');
  await p.click('[data-acao=pers-usar]'); await p.waitForTimeout(400);
  check('lista em uso: 53 empresas (2 do Chile fora)', /53 empresas/.test(nUsar) && await p.evaluate(() => S.calibracao.lista.emps.length) === 53, nUsar);
  check('lista em uso: estatísticas, segmento, segmento e estado, fora da conta', await p.locator('.stat').count() === 4 && await p.locator('#pers-seg').count() === 1 && await p.locator('#pers-uf').count() === 1 && await p.locator('#pers-fora').count() === 1);
  check('atípica marcada e na conta', await p.evaluate(() => calMinha().atipicas >= 1));
  await foto('pers-lista');

  passo('análise');
  // análise com o Personalizado
  await p.evaluate(() => { localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(350);
  const etapa = async et => { await p.evaluate(e => navegar(hashEtapa(UI.atual, e)), et); await p.waitForTimeout(450); };
  await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(300);
  await etapa('ti');
  check('cartão do Personalizado diz a lista', /53 empresas, CAPEX/.test(await txt(p, '[data-acao=escolher-modo][data-v=propria]')));
  await p.click('[data-acao=escolher-modo][data-v=propria]'); await p.waitForTimeout(350);
  check('passo Investimento em TI: a etapa Personalizado com a lista em uso e o tipo do gasto, sem escolha de CAPEX', /Em uso: a lista .*, 53 empresas, Investimento em TI \(CAPEX\)/.test(await txt(p, '#sec-pers')) && /Personalizado/.test(await txt(p, '#sec-metodo h2')) && await p.locator('#painel .cr-escopo, #form .escopo').count() === 0);
  await etapa('receita');
  await p.fill('#f-nome', 'Teste Pers'); await p.selectOption('#f-setor', 'comercio/varejo'); await p.selectOption('#f-uf', 'SP');
  await p.fill('#f-faturamento', '1.000.000.000'); await p.locator('#f-faturamento').evaluate(e => e.dispatchEvent(new Event('input', { bubbles: true }))); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const r = calc(UI.atual.dados); return { F: r.F, p: r.ests[0] && r.ests[0].p, rot: rotuloTI(r) }; });
  check('análise: receita × percentual da lista, CAPEX', r.F > 0 && Math.abs(r.F - 1e9 * r.p) < 1 && r.rot === 'Investimento em TI (CAPEX)', JSON.stringify(r));
  await foto('pers-analise');
  // outro país sem lista
  await p.evaluate(() => { UI.sujo = false; localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(350);
  await p.click('[data-acao=escolher-pais][data-p=MX]'); await p.waitForTimeout(300); await etapa('ti');
  check('México: Personalizado sem lista deste país', /Lista de outro país/.test(await txt(p, '[data-acao=escolher-modo][data-v=propria]')));

  check('sem erros de JavaScript', !erros.length, erros.join(' | '));
  await b.close();
  for (const x of ok) console.log('✓ ' + x);
  for (const x of falhas) console.log('✗ ' + x);
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo');
  process.exit(falhas.length ? 1 : 0);
})();
