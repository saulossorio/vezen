// Etapas de cada passo da análise: um cartão de etapa por vez, Continuar só com a etapa preenchida (ou com o motivo), Voltar à anterior,
// "Etapa X de N" só nas obrigatórias, a ação do passo no pé da última obrigatória (e das opcionais depois dela), a transição só ao
// avançar ou voltar pelos botões, o método escolhido uma vez na entrada do Investimento em TI e a análise salva reaberta na última obrigatória.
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
  const todas = passo => p.evaluate(ps => UI.etapasForm[chaveEtapas(ps)].todas.join(), passo);
  // a transição da etapa: o documento marca a direção enquanto a View Transition roda
  const transicao = () => p.waitForFunction(() => document.documentElement.dataset.vtEtapa, null, { timeout: 1500, polling: 5 }).then(h => h.jsonValue()).catch(() => '');
  await p.evaluate(() => { location.hash = '#/receita'; }); await p.waitForTimeout(400);
  await p.click('[data-acao=escolher-pais][data-p=BR]'); await p.waitForTimeout(400);
  check('Receita começa só com o cartão da Empresa, Etapa 1 de 3, sem lista do que vem', (await etapas()) === 'sec-ident*' && /Etapa 1 de 3/.test(await txt('#sec-ident .sf-prog')) && await p.locator('.sf-proximas, .sf-feita, .sf-linha').count() === 0);
  check('Primeira etapa: sem Voltar, com Continuar à direita', await p.locator('#sec-ident [data-acao=etapa-abrir]').count() === 0 && await p.evaluate(() => { const pe = document.querySelector('#sec-ident .sf-pe'), c = pe.querySelector('.btn-continuar'); return !!c && c.getBoundingClientRect().right > pe.getBoundingClientRect().right - 40; }));
  await p.click('#sec-ident .btn-continuar'); await p.waitForTimeout(300);
  check('Sem nome, Continuar não passa: diz o que falta e põe o cursor no nome', (await etapas()) === 'sec-ident*' && (await txt('#falta-sec-ident')) === 'Falta o nome da empresa.' && await p.evaluate(() => document.activeElement.id === 'f-nome'));
  await p.fill('#f-nome', 'Etapa Teste'); await p.selectOption('#f-natureza', 'subsidiaria'); await p.selectOption('#f-setor', 'comercio/varejo'); await p.selectOption('#f-uf', 'SP');
  await p.click('#sec-ident .btn-continuar');
  const dir = await transicao();
  await p.waitForTimeout(500);
  check('Continuar troca o cartão pela etapa seguinte, com transição para a frente', dir === 'ir' && (await etapas()) === 'sec-rec*' && /Etapa 2 de 3/.test(await txt('#sec-rec .sf-prog')), dir);
  check('Subsidiária: a receita global é uma etapa opcional, a última', (await todas('receita')) === 'sec-ident,sec-rec,sec-est,sec-global');
  check('Da segunda etapa em diante, Voltar à esquerda leva à anterior', await p.evaluate(() => { const v = document.querySelector('#sec-rec .sf-pe [data-acao=etapa-abrir]'), c = document.querySelector('#sec-rec .btn-continuar'); return !!v && v.dataset.id === 'sec-ident' && v.getBoundingClientRect().left < c.getBoundingClientRect().left; }));
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(300);
  check('Receita vazia: Continuar diz o que falta', (await etapas()) === 'sec-rec*' && /^Falta: /.test(await txt('#falta-sec-rec')), await txt('#falta-sec-rec'));
  await p.click('#sec-rec .sem-dado'); await p.click('#pop [data-s=nao-divulga]'); await p.waitForTimeout(200);
  await p.click('#sec-rec .btn-continuar'); await p.waitForTimeout(500);
  check('Com o motivo, a etapa segue', (await etapas()) === 'sec-est*' && /Etapa 3 de 3/.test(await txt('#sec-est .sf-prog')));
  await p.fill('#f-funcionarios', '800'); await p.waitForTimeout(200);
  check('Última obrigatória: o passo seguinte no pé, como ação principal; a opcional, como botão secundário',
    await p.locator('#sec-est .rodape-form a.btn.primary[href$="/ti"]').count() === 1 && /Receita global do grupo/.test(await txt('#sec-est .btn-continuar')) && !(await p.getAttribute('#sec-est .btn-continuar', 'class')).includes('primary'));
  check('Sem Pular as opcionais nem Concluir', await p.locator('[data-acao=etapa-pular]').count() === 0 && !/Concluir/.test(await txt('#sec-est .sf-pe')));
  await p.click('#sec-est .btn-continuar'); await p.waitForTimeout(500);
  check('Etapa opcional: selo Opcional, sem contador, com a ação do passo no pé', (await etapas()) === 'sec-global*' && /Opcional/.test(await txt('#sec-global h2')) && await p.locator('#sec-global .sf-prog').count() === 0 && await p.locator('#sec-global .rodape-form a[href$="/ti"]').count() === 1);
  await p.click('#sec-global [data-acao=etapa-abrir]');
  const volta = await transicao();
  await p.waitForTimeout(500);
  check('Voltar abre a etapa anterior, com a transição de volta', volta === 'voltar' && (await etapas()) === 'sec-est*', volta);
  // passo Investimento em TI: o método escolhido uma vez, na entrada; sem etapa de método
  await p.click('#sec-est .rodape-form a[href$="/ti"]'); await p.waitForTimeout(500);
  check('Investimento em TI sem método: os cartões dos métodos', await p.locator('.comecos-met .comeco').count() >= 3 && (await etapas()) === '');
  await p.click('.comecos-met .comeco[data-v=base]'); await p.waitForTimeout(500);
  check('Com o método, a primeira etapa é o gasto conhecido; sem etapa de método', (await etapas()) === 'sec-gasto*' && (await todas('ti')) === 'sec-gasto,sec-ti,sec-uso,sec-opc' && /Etapa 1 de 3/.test(await txt('#sec-gasto .sf-prog')));
  check('O método se troca no cartão do resultado', await p.locator('#painel [data-acao=menu-metodo]').count() === 1);
  await p.click('#sec-gasto .sem-dado'); await p.click('#pop [data-s=nao-encontrado]'); await p.waitForTimeout(150);
  await p.click('#sec-gasto .btn-continuar'); await p.waitForTimeout(500);
  check('Cada etapa no seu tempo: depois do gasto, a equipe', (await etapas()) === 'sec-ti*' && /Etapa 2 de 3/.test(await txt('#sec-ti .sf-prog')));
  check('Salário de TI tem padrão: não fica pendente vazio, e o campo mostra o padrão', await p.locator('#sec-ti .sem-dado[data-campo=salarioTI][data-estado=pendente]').count() === 0 && /^padrão: /.test(await p.getAttribute('#f-salarioTI', 'placeholder')));
  await p.fill('#f-profTI', '12'); await p.waitForTimeout(150);
  await p.click('#sec-ti .btn-continuar'); await p.waitForTimeout(500);
  check('Usuários têm padrão: a etapa não fica pendente vazia', (await etapas()) === 'sec-uso*' && await p.locator('#sec-uso .sem-dado[data-estado=pendente]').count() === 0);
  check('Última obrigatória do Investimento em TI: Ver resultado no pé', await p.locator('#sec-uso .rodape-form a[href$="/resultado"]').count() === 1);
  // Como aumentar a confiança: o campo de outra etapa abre a etapa dele, sem transição
  await p.evaluate(() => irParaCampo('profTI')); await p.waitForTimeout(400);
  check('Levar a um campo abre a etapa dele e põe o cursor', (await etapas()) === 'sec-ti*' && await p.evaluate(() => document.activeElement.id === 'f-profTI'));
  // análise salva e completa: reaberta na última etapa obrigatória, onde está o passo seguinte
  await p.evaluate(() => { const d = UI.atual.dados; d.semDado = d.semDado || {}; for (const c of pendentes(d)) d.semDado[c] = CAMPOS_SEM_DADO[c].ops[0]; });
  await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(300);
  const id = await p.evaluate(() => UI.atual.id);
  await p.evaluate(() => { UI.etapasForm = {}; location.hash = '#/empresas'; }); await p.waitForTimeout(300);
  await p.evaluate(i => { location.hash = '#/analise/' + i + '/ti'; }, id); await p.waitForTimeout(500);
  check('Análise completa reaberta: Investimento em TI na última obrigatória', (await etapas()) === 'sec-uso*', await etapas());
  await p.evaluate(i => { location.hash = '#/analise/' + i; }, id); await p.waitForTimeout(500);
  check('Análise completa reaberta: Receita na última obrigatória', (await etapas()) === 'sec-est*', await etapas());
  // menos animação: a etapa troca na hora, sem View Transition
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.click('#sec-est [data-acao=etapa-abrir]');
  const semTr = await p.evaluate(() => document.documentElement.dataset.vtEtapa || '');
  check('Menos animação: Voltar troca a etapa sem transição', !semTr && (await etapas()) === 'sec-rec*');
  await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(300);
  check('Celular sem rolagem lateral com as etapas', await p.evaluate(() => document.documentElement.scrollWidth) <= 375);
  check('sem erros de JavaScript', !erros.length, erros.join(' | '));
  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
