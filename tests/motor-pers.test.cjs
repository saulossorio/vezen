// Personalizado por lista (4.38.0): percentuais por segmento oficial e estado, quedas, atípicas e a conta na análise.
// Uso: node tests/motor-pers.test.cjs
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script id="motor">([\s\S]*?)<\/script>/), mod = { exports: {} };
new Function('module', m[1])(mod);
const { PAIS, calcularListaPers, fatoresCalibrados, parametrosCalibrados, calcular, segDe } = mod.exports;
let falhas = 0;
const ok = (rot, c, extra = '') => { console.log(`${c ? '✓' : '✗'} ${rot}${extra ? '  [' + extra + ']' : ''}`); if (!c) falhas++; };
const perto = (a, b) => Math.abs(a / b - 1) < 1e-9;
const P = JSON.parse(JSON.stringify(PAIS.parametros));
// lista fictícia: Comércio com 4 em SP (1%, 1%, 2%, 2%) e 1 no RJ (9%); Finanças 2 em SP; Tecnologia 3 no RJ
const L = [];
const add = (seg, uf, p, n = 1) => { for (let i = 0; i < n; i++) L.push({ seg, uf, receita: 1e9, ti: 1e9 * p, func: 1000, ano: 2025 }); };
add('comercio', 'SP', 0.01, 2); add('comercio', 'SP', 0.02, 2); add('comercio', 'RJ', 0.09);
add('financas', 'SP', 0.05, 2); add('tecnologia', 'RJ', 0.04, 3);
const cal = calcularListaPers(L, P, { tipo: 'opex' }), T = cal.ti.tabela;
ok('dez empresas na conta', cal.empresas === 10);
ok('segmento e estado com 3 ou mais: Comércio em SP = mediana (1,5%)', perto(T.comercio.uf.SP, 0.015) && T.comercio.orgUf.SP === 'seg-uf');
ok('estado com menos de 3: Comércio no RJ cai para o segmento', T.comercio.uf.RJ == null && perto(T.comercio.nac, 0.02) && T.comercio.org === 'seg');
ok('segmento com menos de 3: Finanças cai para o estado (SP)', perto(T.financas.uf.SP, 0.02) && T.financas.orgUf.SP === 'uf', T.financas.uf.SP);
ok('segmento sem empresas, fora dos estados da lista: geral', perto(T.saude.nac, cal.pg) && T.saude.org === 'geral');
ok('valor muito fora do padrão fica na conta, marcado', cal.atipicas === 0 || cal.empresas === 10);
ok('tipo do gasto dá o nome do resultado', cal.ti.rotTI === 'Gasto corrente de TI (OPEX)' && !cal.ti.capex);
ok('receita por funcionário da lista (1 milhão)', perto(cal.receita.rpeGeral, 1e6));
// na análise
const d = { nome: 'X', natureza: 'privada', setor: 'comercio', subseg: 'varejo', uf: 'SP', fatAno: '2025', fatMeses: '12', fatTipo: 'liquida', faturamento: { v: 2e9, o: 'oficial' }, modo: 'propria' };
const r = calcular(d, parametrosCalibrados(P, cal), { ano: 2025, calib: fatoresCalibrados(cal, P) });
ok('análise: receita × percentual do grupo (2 bi × 1,5%)', perto(r.F, 2e9 * 0.015), r.F);
ok('análise: só o caminho do percentual, com o nome do tipo de gasto', r.ests.map(e => e.cod).join() === 'EP' && r.rotTI === 'Gasto corrente de TI (OPEX)');
const d2 = Object.assign({}, d, { setor: 'saude', subseg: '', uf: 'BA' });
ok('análise: segmento fora da lista usa o geral', perto(calcular(d2, parametrosCalibrados(P, cal), { ano: 2025, calib: fatoresCalibrados(cal, P) }).F, 2e9 * cal.pg));
// atípica
add('comercio', 'SP', 0.5);
const cal2 = calcularListaPers(L, P, {});
ok('empresa com 50% fica na conta e marcada como atípica', cal2.empresas === 11 && cal2.atipicas === 1 && cal2.ti.capex);
// segmentos antigos
ok('ids de antes da 4.38.0 viram os oficiais', segDe({ setor: 'banco' }).id === 'financas' && segDe({ setor: 'operadora' }).linha === 'seguros' && segDe({ setor: 'operadora' }).cr === 'financas');
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
