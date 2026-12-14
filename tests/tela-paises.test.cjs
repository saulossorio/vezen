// Testes de tela de outros países: o campo País na análise, o México com RFC, estados, pesos e só o Vezen BR,
// a lista de empresas e a exportação com a moeda de cada empresa, e a seção México em Métodos.
const { chromium } = require('playwright-core');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const ok = [], falhas = [];
const check = (nome, cond, info = '') => { (cond ? ok : falhas).push(nome + (info ? ' — ' + info : '')); };
const txt = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  for (const largura of [1360, 375]) {
    const ctx = await b.newContext({ viewport: { width: largura, height: 900 } });
    const p = await ctx.newPage(), erros = [], suf = largura < 500 ? ' (celular)' : '';
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
    p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    await p.route('**/brasilapi.com.br/**', r => r.abort());
    await p.goto(URL);
    const ir = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(350); };
    // nova análise: primeiro o país, depois só os métodos dele
    await p.evaluate(() => { localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(400);
    const paises = await p.$$eval('.pais-lista .pais-op', cs => cs.map(c => c.dataset.p + ':' + c.title).join('|'));
    check('escolha do país: os sete em ordem alfabética, cada um com os métodos que valem nele' + suf, paises === 'AR:Vezen AR e Personalizado|BR:Vezen BR, CR1, FGV e Personalizado|CL:Vezen CL e Personalizado|CO:Vezen CO e Personalizado|US:Vezen US e Personalizado|MX:Vezen MX e Personalizado|PE:Vezen PE e Personalizado', paises);
    const metodos = () => p.$$eval('.comecos-met .comeco', cs => cs.map(c => c.dataset.v).join());
    const passo = async et => { await p.evaluate(e => navegar(hashEtapa(UI.atual, e)), et); await p.waitForTimeout(450); };
    await p.click('.pais-lista .pais-op[data-p=MX]'); await p.waitForTimeout(400);
    await p.click('[data-acao=menu-analise]'); const modeloMX = await p.locator('#pop [data-acao=modelo][data-p=MX]').count(); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    check('México: o passo Receita com o país no cabeçalho e a empresa modelo do país no menu' + suf, /México/.test(await txt(p, '#ws-meta .chip-pais')) && modeloMX === 1);
    check('México no passo Receita: estados do México e MX$' + suf, (await p.$$eval('#f-uf option', os => os.map(o => o.textContent))).includes('Jalisco') && (await txt(p, '.campo-rec .input-addon')) === 'MX$');
    await passo('ti');
    check('México: no passo Investimento em TI, só o Vezen MX e o Personalizado' + suf, (await metodos()) === 'mx,propria');
    await p.click('.comecos-met .comeco[data-v=propria]'); await p.waitForTimeout(500);
    check('Personalizado escolhido no México: a análise continua do México' + suf, await p.evaluate(() => UI.atual.dados.pais === 'MX' && UI.atual.dados.modo === 'propria') && await p.locator('#f-pais').count() === 0);
    await passo('receita');
    await p.click('#ws-meta [data-acao=outro-pais]'); await p.waitForTimeout(400); await p.click('#dlg .pais-lista .pais-op[data-p=BR]'); await p.waitForTimeout(400);
    await p.abrir('label[for=f-cnpj]'); const cnpjRot = await p.locator('label[for=f-cnpj]').innerText(), ufs = await p.$$eval('#f-uf option', os => os.map(o => o.textContent));
    check('Trocar país para o Brasil traz R$ e UF, e o Personalizado continua' + suf, (await txt(p, '.campo-rec .input-addon')) === 'R$' && ufs.includes('SP') && cnpjRot === 'CNPJ' && await p.evaluate(() => UI.atual.dados.modo === 'propria'));
    await p.evaluate(() => { UI.sujo = false; localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(400);
    await p.waitForTimeout(100);
    if (!suf) { await p.hover('#app .pais-op[data-p=BR]'); await p.waitForTimeout(400); }
    check('o mapa tem os sete países, que acendem junto com a lista' + suf, await p.locator('#app .mapa-pais .mapa-p').count() === 7 && (!!suf || await p.evaluate(() => getComputedStyle(document.querySelector('#app .mapa-p[data-p=BR]')).fill !== getComputedStyle(document.querySelector('#app .mapa-p[data-p=AR]')).fill)));
    await p.click('.mapa-p[data-p=BR]'); await p.waitForTimeout(400); await passo('ti');
    check('O Brasil clicado no mapa: no passo Investimento em TI, os quatro métodos do Brasil' + suf, (await metodos()) === 'base,padrao,fgv,propria');
    // análise nova no Vezen MX
    await p.evaluate(() => { localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(300);
    await p.click('[data-acao=escolher-pais][data-p=MX]'); await p.waitForTimeout(400);
    check('sem campo País: o país vem do método' + suf, await p.locator('#f-pais').count() === 0 && await p.evaluate(() => UI.atual.dados.pais === 'MX' && modoDe(UI.atual.dados) === 'mx'));
    check('México: campo RFC no lugar do CNPJ, sem lupa' + suf, await p.locator('label[for=f-cnpj]').innerText() === 'RFC' && await p.locator('[data-acao=buscar-cnpj]').count() === 0);
    check('México: estados mexicanos pelo nome' + suf, (await p.$$eval('#f-uf option', os => os.map(o => o.textContent))).includes('Jalisco'));
    await p.selectOption('#f-natureza', 'pequena'); await p.waitForTimeout(300);
    check('México: sem enquadramento brasileiro' + suf, await p.locator('#f-enquadramento').count() === 0);
    await p.selectOption('#f-natureza', 'privada'); await p.waitForTimeout(300);
    check('México: receita em MX$' + suf, (await txt(p, '.campo-rec .input-addon')) === 'MX$');
    await p.fill('#f-cnpj', 'ABC0102'); await p.locator('#f-cnpj').blur(); await p.waitForTimeout(150);
    check('RFC incompleto avisa' + suf, /Formato de RFC/.test(await txt(p, '#v-cnpj')));
    await p.fill('#f-cnpj', 'abc010203xy1'); await p.locator('#f-cnpj').blur(); await p.waitForTimeout(150);
    check('RFC válido em maiúsculas, sem aviso' + suf, await p.inputValue('#f-cnpj') === 'ABC010203XY1' && (await txt(p, '#v-cnpj')) === '');
    await p.fill('#f-nome', 'Indústria Teste MX'); await p.selectOption('#f-setor', 'leve/'); await p.selectOption('#f-uf', 'NL'); await p.waitForTimeout(250);
    await p.fill('#f-funcionarios', '1000'); await p.locator('#f-funcionarios').blur(); await p.waitForTimeout(400);
    const cartao = await txt(p, '#app');
    check('cartão em MX$' + suf, /MX\$ [\d.,]+ (mi|bi)/.test(cartao) && !/R\$ [\d.,]+ (mi|bi)/.test(cartao));
    await passo('ti'); await p.click('.comecos-met .comeco[data-v=mx]'); await p.waitForTimeout(500);
    await p.click('#painel [data-acao=menu-metodo]'); await p.waitForSelector('#pop [data-acao=escolher-metodo]', { timeout: 2000 }).catch(() => {});
    check('no México, o Vezen MX e o Personalizado no menu do cartão, sem separar CAPEX e OPEX' + suf, await p.evaluate(() => modoDe(UI.atual.dados)) === 'mx' && (await p.$$eval('#pop [data-acao=escolher-metodo]', is => is.map(i => i.dataset.v).join())) === 'propria,mx' && await p.locator('#pop [data-v=mx][aria-checked=true]').count() === 1 && await p.locator('#painel .cr-escopo').count() === 0, await p.evaluate(() => [modoDe(UI.atual.dados), document.querySelectorAll('#pop [data-acao=escolher-metodo]').length, !!document.querySelector('#painel .cr-escopo')].join()));
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await passo('receita');
    check('termos do México: segmento, estado de resultados, sem faturamento bruto' + suf, (await txt(p, 'label[for=f-setor]')) === 'Segmento' && await p.locator('input[name=fatTipo]').count() === 0 && await p.evaluate(() => PAIS.termos.dre === 'Estado de resultados' && rotOrigem('oficial') === 'Oficial'));
    const ajudaMX = await p.evaluate(() => { const d = UI.atual.dados; return { setor: textoAjuda('setor', d), contratos: textoAjuda('contratos', d), tiMatriz: textoAjuda('tiMatriz', d), global: blocoGlobal(d) + dicaTaxa(Object.assign({}, d, { globalTaxa: 20, globalTaxaFonte: 'manual' })) }; });
    check('ajuda e câmbio do México sem termos do Brasil' + suf, !/CNPJ|Brasil|PTAX|liquidada|empenho/.test(Object.values(ajudaMX).join(' ')) && /devengada/.test(ajudaMX.contratos) && /FIX/.test(ajudaMX.global), JSON.stringify(ajudaMX).match(/CNPJ|Brasil|PTAX|liquidada|empenho/g));
    await p.click('button[data-acao=ajuda][data-chave=faturamento]'); await p.waitForTimeout(300);
    check('ajuda leva à seção do Vezen MX' + suf, await p.getAttribute('#pop a[href^="#/metodos/"]', 'href') === '#/metodos/mx-receita');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    const prompt = await p.evaluate(() => textoPromptIA(UI.atual.dados));
    check('pedido à IA do México: RFC, estado de resultados, pesos, segmentos da lista' + suf, /RFC/.test(prompt) && /estado de resultados/.test(prompt) && /pesos/.test(prompt) && /Agropecuária/.test(prompt) && !/CNPJ|CVM|DRE|Brasil|reais/.test(prompt), (prompt.match(/CNPJ|CVM|DRE|Brasil|reais/g) || []).join());
    await p.evaluate(() => { const d = UI.atual.dados; d.semDado = d.semDado || {}; for (const c of pendentes(d)) d.semDado[c] = CAMPOS_SEM_DADO[c].ops[0]; });
    await p.click('#ws-acoes [data-acao=salvar]'); await p.waitForTimeout(400);
    // uma empresa brasileira ao lado
    await p.evaluate(() => { const e = novaEmpresa(); Object.assign(e.dados, { nome: 'Empresa BR', setor: 'industria', uf: 'SP', funcionarios: { v: 1000, o: 'oficial' } }); S.empresas.push(e); salvar(); });
    await ir('#/empresas');
    const lista = await txt(p, '#emp-lista');
    check('lista: cada empresa na sua moeda' + suf, /MX\$/.test(lista) && /R\$/.test(lista) && /RFC ABC010203XY1/.test(lista) && /México/.test(lista));
    const tab = await p.evaluate(() => tabelaEmpresas(null));
    const iMoeda = tab.colunas.findIndex(c => c.t === 'Moeda');
    check('exportação com País e Moeda, sem o formato de reais' + suf, iMoeda > 0 && tab.linhas.some(l => l[iMoeda] === 'MXN') && tab.linhas.some(l => l[iMoeda] === 'BRL') && !tab.colunas.some(c => c.tipo === 'rs'));
    // o resumo do México não fala do Brasil
    await p.evaluate(() => navegar('#/analise/' + S.empresas[0].id)); await p.waitForTimeout(400);
    const res = await p.evaluate(() => { const d = UI.atual.dados; return textoResumo(d, calc(d)); });
    check('resumo do México em pesos, sem termos do Brasil' + suf, /MX\$/.test(res) && /MXN/.test(res) && !/CNPJ|DRE|R\$|BRL|Brasscom|FGV/.test(res), (res.match(/CNPJ|DRE|R\$|BRL|Brasscom|FGV/g) || []).join());
    // os outros países: o mesmo roteiro do México, com a identificação, a moeda, as unidades e as seções de cada um
    const OUTROS = [
      { v: 'ar', c: 'AR', id: 'CUIT', ruim: '30-50001091-3', bom: '30-50001091-2', sim: 'AR\\$', uf: 'AR-X', nomeUf: 'Córdoba' },
      { v: 'cl', c: 'CL', id: 'RUT', ruim: '97.004.000-4', bom: '97.004.000-5', sim: 'CL\\$', uf: 'CL-RM', nomeUf: 'Região Metropolitana' },
      { v: 'co', c: 'CO', id: 'NIT', ruim: '890903938-1', bom: '890903938-8', sim: 'COL\\$', uf: 'CO-ANT', nomeUf: 'Antioquia' },
      { v: 'pe', c: 'PE', id: 'RUC', ruim: '20100047219', bom: '20100047218', sim: 'S/', uf: 'PE-ARE', nomeUf: 'Arequipa' },
      { v: 'us', c: 'US', id: 'EIN', ruim: '13-49946', bom: '13-4994650', sim: 'US\\$', uf: 'US-CA', nomeUf: 'Califórnia' }];
    for (const o of OUTROS) {
      await p.evaluate(() => { UI.sujo = false; localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(300);
      await p.click(`[data-acao=escolher-pais][data-p=${o.c}]`); await p.waitForTimeout(400);
      check(`${o.c}: país do método, campo ${o.id}, ${o.nomeUf} na lista` + suf, await p.evaluate(x => UI.atual.dados.pais === x.c && modoDe(UI.atual.dados) === x.v, o) && await p.locator('label[for=f-cnpj]').innerText() === o.id
        && (await p.$$eval('#f-uf option', os => os.map(x => x.textContent))).includes(o.nomeUf) && await p.locator('#f-enquadramento').count() === 0);
      await p.fill('#f-cnpj', o.ruim); await p.locator('#f-cnpj').blur(); await p.waitForTimeout(150);
      const avisoRuim = await txt(p, '#v-cnpj');
      await p.fill('#f-cnpj', o.bom); await p.locator('#f-cnpj').blur(); await p.waitForTimeout(150);
      check(`${o.c}: ${o.id} errado avisa, certo não` + suf, avisoRuim.length > 0 && (await txt(p, '#v-cnpj')) === '', avisoRuim);
      await p.selectOption('#f-natureza', 'privada'); await p.fill('#f-nome', 'Indústria Teste ' + o.c); await p.selectOption('#f-setor', 'leve/'); await p.selectOption('#f-uf', o.uf); await p.waitForTimeout(250);
      await p.fill('#f-funcionarios', '1000'); await p.locator('#f-funcionarios').blur(); await p.waitForTimeout(400);
      const r = await p.evaluate(() => calc(UI.atual.dados));
      check(`${o.c}: estima a receita e o gasto de TI na moeda do país` + suf, r.F > 0 && r.ic > 0 && new RegExp(o.sim + ' [\\d.,]+ (mi|bi)').test(await txt(p, '#app')) && !/(?<![A-Z])R\$ [\d.,]+ (mi|bi)/.test(await txt(p, '#app')), String(r.F));
      const textos = await p.evaluate(() => { const d = UI.atual.dados; return [textoAjuda('cnpj', d), textoAjuda('setor', d), textoAjuda('contratos', d), textoPromptIA(d), textoResumo(d, calc(d))].join(' '); });
      check(`${o.c}: ajudas, pedido à IA e resumo sem termos do Brasil nem do México` + suf, !/CNPJ|RFC|Brasil|PTAX|DRE|(?<![A-Z])R\$|BRL|MX\$|liquidada|empenho/.test(textos) && textos.includes(o.id), (textos.match(/CNPJ|RFC|Brasil|PTAX|DRE|(?<![A-Z])R\$|BRL|MX\$|liquidada|empenho/g) || []).join());
      await p.click('button[data-acao=ajuda][data-chave=faturamento]'); await p.waitForTimeout(300);
      check(`${o.c}: ajuda leva à seção do país` + suf, await p.getAttribute('#pop a[href^="#/metodos/"]', 'href') === `#/metodos/${o.v}-receita`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    }
    await p.evaluate(() => { UI.sujo = false; });
    await ir('#/metodos/ar-visao'); await p.waitForTimeout(800);
    for (const o of OUTROS) {
      const ids = await p.$$eval(`section.met-sec[id^=${o.v}-]`, ss => ss.map(x => x.id).join());
      const corpo = (await p.$$eval(`section.met-sec[id^=${o.v}-]`, ss => ss.map(x => x.innerText).join(' '))).replace(/\s+/g, ' ');
      check(`Métodos: Vezen ${o.c} com sete seções, na moeda do país, sem R$ nem MX$` + suf, ids === ['visao', 'receita', 'caminhos', 'ajustes', 'incerteza', 'setores', 'fontes'].map(x => o.v + '-' + x).join() && new RegExp(o.sim).test(corpo) && !/(?<![A-Z])R\$ [\d]|MX\$/.test(corpo), ids);
    }
    // Métodos, México
    await ir('#/metodos/mx-visao'); await p.waitForTimeout(800);
    const ids = await p.$$eval('section.met-sec[id^=mx-]', ss => ss.map(x => x.id).join());
    check('Métodos: grupo Vezen MX com sete seções' + suf, ids === 'mx-visao,mx-receita,mx-caminhos,mx-ajustes,mx-incerteza,mx-setores,mx-fontes', ids);
    const mxd = (await p.$$eval('section.met-sec[id^=mx-]', ss => ss.map(x => x.innerText).join(' '))).replace(/\s+/g, ' ');
    check('Métodos México: explica receita, caminhos, porte, nível, câmbio e limites, em pesos' + suf, /estado de resultados/.test(mxd) && /Censo Económico/.test(mxd) && /0,50/.test(mxd) && /4,7%/.test(mxd) && /20,7862/.test(mxd) && /Devengada/.test(mxd) && /251 ou mais/.test(mxd) && !/R\$/.test(mxd), (mxd.match(/R\$.{0,20}/g) || []).join(' | '));
    const lado = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check('sem rolagem lateral em Métodos' + suf, lado <= 1, String(lado));
    check('sem erros de JavaScript' + suf, !erros.length, erros.join(' | '));
    await ctx.close();
  }
  // Colômbia: a busca pelo NIT preenche sozinha, com o selo da origem (RUES e Supersociedades simulados)
  {
    const p = await b.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
    p.on('pageerror', e => erros.push(e.message));
    await p.route('**/www.datos.gov.co/resource/**', r => {
      const u = r.request().url(), j = x => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(x) });
      if (u.includes('c82u-588k')) return j([{ razon_social: 'EMPRESA TESTE S.A.S.', nit: '860025900', cod_ciiu_act_econ_pri: '1040', organizacion_juridica: 'SOCIEDAD POR ACCIONES SIMPLIFICADA', estado_matricula: 'ACTIVA', camara_comercio: 'BOGOTA' }]);
      if (u.includes('6hqw-m3dm')) return j([{ concepto: 'Departamento de la direccion del domicilio', valor: 'NORTE DE SANTANDER', fecha_corte: '2025-12-31T00:00:00.000' }]);
      if (u.includes('prwj-nzxa')) return j([{ fecha_corte: '2025-12-31T00:00:00.000', punto_entrada: '20 NIIF Plenas - Separado Grupo 1', valor: '1000' }, { fecha_corte: '2025-12-31T00:00:00.000', punto_entrada: '30 NIIF Plenas - Consolidado Grupo 1', valor: '3000' }, { fecha_corte: '2024-12-31T00:00:00.000', punto_entrada: '20 NIIF Plenas - Separado Grupo 1', valor: '900' }]);
      return j([]);
    });
    await p.goto(URL + '#/empresas'); await p.waitForTimeout(400); await p.evaluate(() => { localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(400);
    await p.click('.pais-lista .pais-op[data-p=CO]'); await p.waitForTimeout(400);
    await p.fill('#f-cnpj', '860025900-1'); await p.waitForTimeout(100);
    check('Colômbia: NIT com dígito errado não acende a busca', !(await p.$eval('[data-acao=buscar-id]', x => x.classList.contains('primary'))));
    await p.fill('#f-cnpj', '860025900-2'); await p.waitForTimeout(100);
    check('Colômbia: NIT conferido acende a busca', await p.$eval('[data-acao=buscar-id]', x => x.classList.contains('primary')));
    await p.click('[data-acao=buscar-id]'); await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const d = UI.atual.dados; return [d.nome, d.setor, d.uf, d.faturamento.v, d.fatAno, d.receitasAnos.length, Object.keys(d.viaCNPJ).sort().join(), d.viaCVM.f].join('|'); });
    check('Colômbia: nome, segmento, departamento e receita consolidada entram sozinhos', r === 'EMPRESA TESTE S.A.S.|leve|CO-NSA|3000000|2025|1|nome,setor,uf|supersoc', r);
    const selosEmp = await p.$$eval('#sec-ident .sf-cab .source-seal', xs => xs.map(x => x.textContent + ':' + x.dataset.campos).join()); await p.abrir('#f-faturamento');
    const selos = selosEmp + ',' + await p.$$eval('#sec-rec .sf-cab .source-seal', xs => xs.map(x => x.textContent).join());
    check('Colômbia: um selo por fonte na etapa (RUES: nome e segmento; Supersociedades: departamento) e o da receita na etapa dela', selos === 'via RUES:nome setor,via Supersociedades:uf,via Supersociedades', selos);
    check('Colômbia: sem mensagem quando a busca dá certo (a base fica no selo de cada campo)', (await p.textContent('#v-cnpj')).trim() === '');
    await p.selectOption('#f-setor', 'administrativo/'); await p.waitForTimeout(200);
    check('Colômbia: mudar o segmento à mão tira o selo', !(await p.evaluate(() => UI.atual.dados.viaCNPJ.setor)));
    check('Colômbia: sem erros de JavaScript', !erros.length, erros.join(' | '));
    await p.close();
  }
  // Chile: a busca pelo RUT lê o bloco da nómina do SII (dados/cl, servido do disco)
  {
    const fs = require('fs'), p = await b.newPage(), erros = [];
  require('./etapas.cjs').abrirEtapas(p); // as etapas de cada passo: abre a que tem o campo
    p.on('pageerror', e => erros.push(e.message));
    await p.route('**/vezen/dados/cl/**', r => { const f = path.join(__dirname, '..', 'dados', 'cl', r.request().url().split('/').pop());
      return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: '' }); });
    const buscar = async rut => {
      await p.goto(URL + '#/empresas'); await p.waitForTimeout(300); await p.evaluate(() => { UI.atual = null; UI.sujo = false; apagarRascunho(); }); await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => { localStorage.removeItem('vezen.pais'); novaAnalise(); }); await p.waitForTimeout(400);
      await p.click('.pais-lista .pais-op[data-p=CL]'); await p.waitForTimeout(400);
      await p.fill('#f-cnpj', rut); await p.waitForTimeout(100);
      const verde = await p.$eval('[data-acao=buscar-id]', x => x.classList.contains('primary'));
      await p.click('[data-acao=buscar-id]'); await p.waitForTimeout(600);
      return [verde, await p.evaluate(() => { const d = UI.atual.dados; return [d.nome, d.natureza, d.tipoPublico, d.setor, d.uf, d.funcionarios.v, Object.keys(d.viaCNPJ).sort().join()].join('|'); }), (await p.textContent('#v-cnpj')).trim()];
    };
    let [verde, r, msg] = await buscar('97.004.000-5');
    check('Chile: RUT conferido acende a busca', verde);
    check('Chile: Banco de Chile preenchido pela nómina do SII', r === 'BANCO DE CHILE|privada||financas|CL-RM|11733|funcionarios,natureza,nome,setor,uf', r);
    check('Chile: busca com dados, sem mensagem', msg === '', msg);
    check('Chile: um selo via SII na etapa Empresa e o ponto em cada campo preenchido', (await p.$$eval('#sec-ident .sf-cab .source-seal', xs => xs.map(x => x.textContent).join())) === 'via SII' && (await p.$$eval('#sec-ident .selo-dot', xs => xs.filter(x => x.getAttribute('aria-label') === 'via SII').length)) >= 4);
    [verde, r] = await buscar('61.704.000-K');
    check('Chile: Codelco é estatal de mineração', r.startsWith('CORP NACIONAL DEL COBRE DE CHILE|publico|estatal|oleo|CL-RM|16898'), r);
    [verde, r, msg] = await buscar('11.111.111-1');
    check('Chile: RUT fora da nómina avisa', /RUT fora da nómina/.test(msg), msg);
    check('Chile: sem erros de JavaScript', !erros.length, erros.join(' | '));
    await p.close();
  }
  console.log('OK (' + ok.length + '):\n  ' + ok.join('\n  '));
  console.log('FALHAS (' + falhas.length + '):\n  ' + falhas.join('\n  '));
  process.exitCode = falhas.length ? 1 : 0;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
