// Confiança do Vezen BR (revisão da 4.39.0): incerteza dos caminhos de mercado pela variação entre empresas e pelo nível de cada setor,
// correlação só entre os dois caminhos de mercado, a escada da confiança de uma empresa típica, a confiança da receita,
// a receita por funcionário dos segmentos medida nas companhias abertas e os métodos por tabela (CR1 e FGV) com a mesma variação entre empresas.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script id="motor">([\s\S]*?)<\/script>/), mod = { exports: {} };
new Function('module', m[1])(mod);
const M = mod.exports, P = JSON.parse(JSON.stringify(M.PAIS.parametros)), I = P.incertezas;
let falhas = 0;
const ok = (rot, c, info = '') => { console.log((c ? '✓ ' : '✗ ') + rot + (info !== '' ? '  [' + info + ']' : '')); if (!c) falhas++; };
const copia = x => JSON.parse(JSON.stringify(x));
const calc = (d, Pm = P, o = {}) => M.calcular(copia(Object.assign({ natureza: 'privada', uf: 'SP', fatEstimar: true, gastosReais: [], receitasAnos: [] }, d)), Pm, Object.assign({ ano: 2025 }, o));
const r2 = x => Math.round(x * 100) / 100;

// 1. incerteza de cada setor: variação entre empresas (0,60) e nível entre a referência internacional e a brasileira
ok('Variação entre empresas do mesmo setor: 0,60 (quartis publicados de 0,43 a 0,71)', I.sEmpresa === 0.6);
for (const [k, x] of Object.entries(P.setores)) {
  if (x.p == null) { ok(`${x.nome}: sem caminhos de mercado`, x.sE1 == null && x.sE2 == null); continue; }
  const sN0 = x.pBR ? Math.abs(Math.log(x.pInt / x.pBR)) / Math.sqrt(12) : I.sNivelSem, sN = r2(x.semSetor ? Math.hypot(sN0, I.sSetor) : sN0);
  ok(`${x.nome}: σ do nível = |ln(p int ÷ p BR)| ÷ √12${x.semSetor ? ' com a variação entre setores' : ''}`, x.sNivel === sN, x.sNivel);
  ok(`${x.nome}: σ de E1 = √(0,60² + nível²) e σ de E2 = √(E1² + 0,40²)`, x.sE1 === r2(Math.hypot(0.6, x.sNivel)) && (x.capu == null ? x.sE2 == null : x.sE2 === r2(Math.hypot(x.sE1, I.sUso))), x.sE1 + ' / ' + x.sE2);
}
ok('Setor com referências distantes (serviços) fica mais incerto que bancos e tecnologia', P.setores.servicos.sE1 > P.setores.bancos.sE1 && P.setores.servicos.sE1 > P.setores.tecnologia.sE1);

// 2. correlação: só E1 e E2 erram juntos; a equipe de TI e o balanço entram como independentes
const base = { setor: 'leve', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 2000, o: 'oficial' } };
const r12 = calc(base), r123 = calc(Object.assign({}, base, { profTI: { v: 40, o: 'oficial' } }));
const e = (r, c) => r.ests.find(x => x.cod === c), s12 = r123.modelo.sMercado, sE3 = e(r123, 'E3').s;
ok('E1 e E2 juntos com ρ = 0,5', Math.abs(s12 - Math.sqrt(1.5 / (1 / e(r12, 'E1').s ** 2 + 1 / e(r12, 'E2').s ** 2))) < 1e-9, s12.toFixed(3));
ok('A equipe de TI entra como independente: σ do modelo = 1 ÷ √(1/σ mercado² + 1/σ E3²)', Math.abs(r123.modelo.s - 1 / Math.sqrt(1 / s12 ** 2 + 1 / sE3 ** 2)) < 1e-9, r123.modelo.s.toFixed(3));
ok('Os pesos de todos os caminhos somam 1', Math.abs(r123.ests.reduce((a, x) => a + (x.peso || 0), 0) - 1) < 1e-9);

// 3. a escada da confiança numa empresa típica: cada dado da própria empresa sobe a confiança
const so = calc({ setor: 'comercio', funcionarios: { v: 800, o: 'terceiros' } });
const rf = calc({ setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' } });
const eq = calc({ setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' }, profTI: { v: 60, o: 'oficial' } });
const ad = calc({ natureza: 'listada', setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' }, profTI: { v: 60, o: 'oficial' }, adicoes: { v: 8e6, o: 'oficial' } });
const re = calc({ setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' }, gastosReais: [{ ano: 2025, v: 2.2e7, o: 'oficial' }] });
ok('Só funcionários de terceiros: confiança baixa', so.icNivel === 'baixa', so.ic);
ok('Receita e funcionários oficiais: confiança média, acima de 50', rf.icNivel === 'média' && rf.ic > 50, rf.ic);
ok('Com a equipe de TI: mais confiança', eq.ic > rf.ic + 5, eq.ic);
ok('Com as adições do balanço: mais ainda', ad.ic > eq.ic, ad.ic);
ok('Com o gasto de TI do ano: confiança alta', re.icNivel === 'alta' && re.ic >= 85, re.ic);

// 4. confiança da própria receita, mostrada no passo Receita
ok('Receita da DRE: confiança 100', rf.receita.usada.ic === 100 && rf.receita.usada.icNivel === 'alta');
ok('Receita estimada pelos funcionários: confiança baixa', so.receita.usada.icNivel === 'baixa', so.receita.usada.ic);
ok('Índice e nível iguais aos do investimento para a mesma incerteza', M.indiceConfianca(rf.sigmaFinal, I) === rf.ic && M.nivelConfianca(70) === 'alta' && M.nivelConfianca(69) === 'média' && M.nivelConfianca(39) === 'baixa');

// 5. receita por funcionário do segmento (companhias abertas na CVM)
const rpe = (seg, sub = '') => { const x = M.rpeSegmento({ setor: seg, subseg: sub }); return x ? x.v : null; };
const RS = M.PAIS.rpeSeg, LIN = P.setores;
ok('Energia: receita por funcionário própria (CVM), mais de 3 vezes a da indústria', rpe('utility', 'distribuicao') === RS.utility[0] && rpe('utility') === RS.utility[0] && RS.utility[0] > 3 * LIN.industria.rpe, RS.utility[0]);
ok('Saneamento: a mesma da indústria (valor null no mapa)', rpe('utility', 'saneamento') === null);
ok('Seguradoras dentro de Finanças: a linha de seguros, sem o valor dos bancos', rpe('financas', 'financeiras') === null && rpe('financas', 'tradicionais') === RS.financas[0]);
ok('Alimentos dentro da Indústria Leve: medido sem diferença, vale a linha (null), não o valor do segmento', rpe('leve', 'alimentos') === null && rpe('leve', 'farma') === RS.leve[0] && rpe('leve', 'textil') === RS['leve/textil'][0]);
ok('Cada valor próprio com 8 companhias ou mais', Object.values(RS).every(x => x === null || x[1] >= 8));
ok('Planos de saúde: a linha de seguros, sem o valor dos hospitais', rpe('saude', 'planos') === null && rpe('saude', 'hospitais') === RS.saude[0]);
ok('Órgão público e terceiro setor: sem receita por funcionário de segmento', M.rpeSegmento({ setor: 'saude', natureza: 'publico' }) === null && M.rpeSegmento({ setor: 'saude', natureza: 'terceiro' }) === null);
const en = calc({ setor: 'utility', subseg: 'distribuicao', funcionarios: { v: 2000, o: 'oficial' } }), RF = en.receita.caminhos.find(x => x.cod === 'RF');
ok('Receita de uma distribuidora de energia pelos funcionários usa a do segmento', Math.abs(RF.v / (2000 * RS.utility[0] * P.porte[2].fr) - 1) < 1e-9 && /segmento Utility/.test(RF.partes[1].rot), (RF.v / 1e9).toFixed(2) + ' bi');
ok('Fora do Brasil não há receita por funcionário de segmento', M.comPais('MX', () => M.rpeSegmento({ setor: 'utility' })) === null && !M.CONFIG.paises.MX.rpeSeg);

// 6. CR1 e FGV: a mesma variação entre empresas (0,60), sem o 0,5 fixo de antes
for (const [nome, cal] of [['CR1', M.PAIS.calibracaoBase], ['FGV', M.PAIS.metodoFGV]]) {
  const Pm = M.parametrosCalibrados(P, cal), r = calc({ setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' } }, Pm, { calib: M.fatoresCalibrados(cal, P) });
  ok(`${nome}: incerteza do percentual = variação entre empresas (0,60)`, Math.abs(e(r, 'EP').s - Math.hypot(0.6, 0.05)) < 1e-9 && r.ic === M.indiceConfianca(Math.hypot(0.6, 0.05), I), r.ic);
}

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exitCode = falhas ? 1 : 0;
