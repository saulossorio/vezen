// Etapas de cada passo da análise: uma aberta por vez, Continuar só com a etapa preenchida (ou com o motivo), as feitas numa linha com
// resumo e Editar, as que faltam fora da tela, as opcionais por último (com Pular), a transição da etapa nova e a análise salva reaberta.
const { chromium } = require('playwright-core');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const p = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.route('**/brasilapi.com.br/**', r => r.abort());
  await p.goto(URL); await p.evaluate(() => localStorage.setItem('vezen.tour', 'visto'));
  const etapas = () => p.evaluate(() => [...document.querySelectorAll('[data-etapa-form]')].map(x => x.id + (x.classList.contains('sf-aberta') ? '*' : '')).join(' '));
  const txt = async s => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  await p.evaluate(() => { location.hash = '#/receita'; }); await p.waitForTimeout(400);
  await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400);
  check('Receita começa só com a etapa Empresa aberta; as outras não aparecem, e o texto diz quais vêm', (await etapas()) === 'sec-ident*' && /etapas a seguir: Receita, Estimativa da receita/.test(await txt('.sf-proximas')) && /Etapa 1 de 3/.test(await txt('#sec-ident .sf-prog')));
  await p.click('#sec-ident .btn-continuar'); await p.waitForTimeout(300);
  check('Sem nome, Continuar não passa: diz o que falta e põe o cursor no nome', (await etapas()) === 'sec-ident*' && (await txt('#falta-sec-ident')) === 'Falta o nome da empresa.' && await p.evaluate(() => document.activeElement.id === 'f-nome'));
  await p.fill('#f-nome', 'Etapa Teste'); await p.selectOption('#f-natureza', 'subsidiaria'); await p.selectOption('#f-setor', 'comercio/varejo'); await p.selectOption('#f-uf', 'SP');
  await p.click('#sec-ident .btn-continuar');
  const surgiu = await p.waitForFunction(() => { const x = document.querySelector('#sec-rec'); return x && x.classList.contains('surge') && getComputedStyle(x).animationName !== 'none'; }, null, { timeout: 1500, polling: 10 }).then(() => true).catch(() => false);
  await p.waitForTimeout(500);
  check('Continuar fecha a etapa numa linha com o resumo e abre a seguinte, que surge com transição', surgiu && (await etapas()) === 'sec-ident sec-rec*' && /Etapa Teste · Comércio › Varejo · SP/.test(await txt('#sec-ident .sf-linha')));
  check('Subsidiária: a receita global é uma etapa opcional, a última', await p.evaluate(() => UI.etapasForm[chaveEtapas('receita')].todas.join()) === 'sec-ident,sec-rec,sec-est,sec-global');
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(300);
  check('Receita vazia: Continuar diz que falta a receita ou o motivo', (await etapas()) === 'sec-ident sec-rec*' && /Falta: Receita no Brasil\. Com o valor ou com o motivo/.test(await txt('#falta-sec-rec')));
  await p.click('#sec-rec .sem-dado'); await p.click('#pop [data-s=nao-divulga]'); await p.waitForTimeout(200);
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(500);
  check('Com o motivo, a etapa segue, e o resumo mostra o motivo', (await etapas()) === 'sec-ident sec-rec sec-est*' && /Não divulga/.test(await txt('#sec-rec .sf-linha')));
  await p.fill('#f-funcionarios', '800'); await p.waitForTimeout(200);
  check('Antes de uma etapa opcional, o botão diz para onde vai e oferece pular as opcionais', /Continuar para receita global do grupo/.test(await txt('#sec-est .btn-continuar')) && await p.locator('#sec-est [data-acao=etapa-pular]').count() === 1);
  await p.click('#sec-est [data-acao=etapa-pular]'); await p.waitForTimeout(400);
  check('Pular as opcionais fecha tudo; a opcional não vista fica na lista do que vem', (await etapas()) === 'sec-ident sec-rec sec-est' && /Receita global do grupo/.test(await txt('.sf-proximas')));
  await p.click('#sec-ident .sf-linha'); await p.waitForTimeout(400);
  check('Editar reabre a etapa, com as outras vistas em linha', (await etapas()) === 'sec-ident* sec-rec sec-est' && await p.inputValue('#f-nome') === 'Etapa Teste');
  // passo Investimento em TI: o método primeiro, as opcionais por último
  await p.evaluate(() => navegar(hashEtapa(UI.atual, 'ti'))); await p.waitForTimeout(400);
  await p.click('[data-acao=escolher-modo][data-v=base]'); await p.waitForTimeout(400);
  check('Investimento em TI: o método é a primeira etapa; ajustes do perfil, opcional, a última', (await etapas()) === 'sec-metodo*' && await p.evaluate(() => UI.etapasForm[chaveEtapas('ti')].todas.join()) === 'sec-metodo,sec-gasto,sec-ti,sec-uso,sec-opc');
  await p.click('#sec-metodo .btn-continuar'); await p.waitForTimeout(400);
  await p.click('#sec-gasto .sem-dado'); await p.click('#pop [data-s=nao-encontrado]'); await p.waitForTimeout(150);
  await p.click('#sec-gasto .btn-continuar'); await p.waitForTimeout(400);
  check('Cada etapa no seu tempo: gasto conhecido, depois a equipe', (await etapas()) === 'sec-metodo sec-gasto sec-ti*' && /Etapa 3 de 5/.test(await txt('#sec-ti .sf-prog')));
  // Como aumentar a confiança: o campo de uma etapa fechada abre a etapa dele
  await p.evaluate(() => irParaCampo('profTI')); await p.waitForTimeout(400);
  check('Levar a um campo abre a etapa dele', await p.evaluate(() => document.activeElement.id === 'f-profTI'));
  // análise salva e completa: reaberta, tudo fechado em linhas
  await p.evaluate(() => { const d = UI.atual.dados; d.semDado = d.semDado || {}; for (const c of pendentes(d)) d.semDado[c] = CAMPOS_SEM_DADO[c].ops[0]; });
  await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(300);
  const id = await p.evaluate(() => UI.atual.id);
  await p.evaluate(() => { UI.etapasForm = {}; location.hash = '#/empresas'; }); await p.waitForTimeout(300);
  await p.evaluate(i => { location.hash = '#/analise/' + i + '/ti'; }, id); await p.waitForTimeout(500);
  check('Análise salva e completa reabre com todas as etapas fechadas em linhas', !(await etapas()).includes('*') && (await etapas()).split(' ').length >= 4);
  // menos animação: a etapa nova aparece sem transição
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.click('#sec-gasto .sf-linha'); await p.waitForTimeout(200);
  check('Menos animação: a etapa abre sem a classe de transição', !(await p.evaluate(() => document.querySelector('#sec-gasto').classList.contains('surge'))));
  await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(300);
  check('Celular sem rolagem lateral com as etapas', await p.evaluate(() => document.documentElement.scrollWidth) <= 375);
  check('sem erros de JavaScript', !erros.length, erros.join(' | '));
  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
