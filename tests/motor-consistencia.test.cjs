// Consistência entre os campos (consistencia, bloco motor) e a verificação dos dados antes da junção dos caminhos (4.47.0).
// Base dos casos: Brasil, privada, SP, Indústria leve, ano de referência 2025, receita oficial de 2025 de R$ 500 mi, 1.000 funcionários oficiais.
// O ano em curso dos testes é fixo (2026), para os avisos de ano futuro não dependerem da data.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script id="motor">([\s\S]*?)<\/script>/), mod = { exports: {} };
new Function('module', m[1])(mod);
const M = mod.exports, copia = x => JSON.parse(JSON.stringify(x));
let falhas = 0;
const ok = (nome, cond, extra) => { console.log(`${cond ? '✓' : '✗'} ${nome}${extra !== undefined ? '  [' + extra + ']' : ''}`); if (!cond) falhas++; };
const ANO = 2025, HOJE = 2026;
const base = () => ({ natureza: 'privada', uf: 'SP', setor: 'leve', fatEstimar: true, faturamento: { v: 500e6, o: 'oficial' }, fatAno: '2025', fatMeses: 12,
  funcionarios: { v: 1000, o: 'oficial' }, receitasAnos: [], gastosReais: [] });
function rodar(mud, pais = 'BR') {
  const d = Object.assign(base(), mud);
  return M.comPais(pais, () => { const P = copia(M.CONFIG.paises[pais].parametros), r = M.calcular(copia(d), P, { ano: ANO }); return { r, avisos: M.consistencia(d, r, P, ANO, HOJE) }; });
}
const textos = a => a.map(x => x.texto).join(' | ');
const tem = (a, campo, re) => a.some(x => x.campo === campo && re.test(x.texto));
const caso = (n, nome, mud, conf, pais) => { const { r, avisos } = rodar(mud, pais); ok(`${n}. ${nome}`, conf(avisos, r), textos(avisos) || 'sem avisos'); return { r, avisos }; };

caso(1, 'Base: nenhum aviso', {}, a => a.length === 0);
const c2 = caso(2, 'Mais profissionais de TI que funcionários (T1)', { profTI: { v: 2000, o: 'oficial' } },
  a => tem(a, 'profTI', /^Mais profissionais de TI \(2\.000\) que funcionários \(1\.000\)\.$/) && !tem(a, 'profTI', /= \d/));
ok('2b. O caso do dono não zera a confiança: a equipe incoerente perde precisão e o resultado fica perto do caminho pela receita',
  c2.r.ic >= 40 && c2.r.F < 15e6 && c2.r.verificacao.some(v => v.campo === 'profTI' && v.caminho === 'E3'), `${(c2.r.F / 1e6).toFixed(2)} mi, confiança ${c2.r.ic}`);
caso(3, 'Profissionais de TI = 40% dos funcionários (T2), sem T1', { profTI: { v: 400, o: 'oficial' } }, a => tem(a, 'profTI', /= 40% dos funcionários; nos setores fora de tecnologia, até cerca de 13%\.$/) && !tem(a, 'profTI', /^Mais/));
caso(4, 'Tecnologia com 40% de profissionais de TI: nada', { profTI: { v: 400, o: 'oficial' }, setor: 'tecnologia' }, a => !a.some(x => x.campo === 'profTI'));
caso(5, 'Profissionais de TI = funcionários: só T2', { profTI: { v: 1000, o: 'oficial' } }, a => tem(a, 'profTI', /= 100% dos funcionários/) && !tem(a, 'profTI', /^Mais/));
caso(6, 'Mais usuários que funcionários (T4)', { usuarios: { v: 5000, o: 'oficial' } }, a => tem(a, 'usuarios', /^Mais usuários de computador \(5\.000\) que funcionários \(1\.000\)\.$/));
caso('6b', 'Usuários até 1,2 vez os funcionários: nada', { usuarios: { v: 1200, o: 'oficial' } }, a => !a.some(x => x.campo === 'usuarios'));
caso(7, 'Menos usuários que profissionais de TI (T3)', { profTI: { v: 80, o: 'oficial' }, usuarios: { v: 50, o: 'oficial' } }, a => tem(a, 'usuarios', /^Menos usuários de computador \(50\) que profissionais de TI \(80\)\.$/));
caso(8, 'Salário abaixo do mínimo (T5)', { salarioTI: { v: 900, o: 'oficial' } }, a => tem(a, 'salarioTI', /^Salário de R\$ 900 por mês, abaixo do mínimo \(R\$ 1\.621\)\.$/));
caso(9, 'Salário 12 vezes a média de TI da UF (T6)', { salarioTI: { v: 90000, o: 'oficial' } }, a => tem(a, 'salarioTI', /12 vezes a média de TI em SP \(R\$ 7\.321\)\.$/));
caso('10a', 'Salário igual ao mínimo: nada', { salarioTI: { v: 1621, o: 'oficial' } }, a => !a.some(x => x.campo === 'salarioTI'));
caso('10b', 'Salário de 5 vezes a média: nada', { salarioTI: { v: 36605, o: 'oficial' } }, a => !a.some(x => x.campo === 'salarioTI'));
caso(11, 'Gasto de TI maior que a receita do mesmo ano (T7)', { gastosReais: [{ ano: 2025, v: 600e6, o: 'oficial' }] }, a => tem(a, 'reais', /^Gasto de TI de 2025 \(R\$ 600,00 mi\) maior que a receita de 2025 \(R\$ 500,00 mi\)\.$/));
caso(12, 'Gasto de 6 meses levado a 12 meses (T7)', { gastosReais: [{ ano: 2025, v: 300e6, meses: 6, o: 'oficial' }] }, a => tem(a, 'reais', /\(R\$ 600,00 mi\) maior que a receita/));
caso(13, 'Gasto de 2024 com receita só de 2025: sem T7, com T8', { gastosReais: [{ ano: 2024, v: 60e6, o: 'oficial' }] },
  a => !tem(a, 'reais', /maior que a receita/) && tem(a, 'reais', /^Gasto de TI = 13% da receita; no setor, cerca de 1,5%\.$/));
const c14 = caso(14, 'Gasto do ano 10 vezes a receita (T7)', { gastosReais: [{ ano: 2025, v: 5e9, o: 'oficial' }] }, a => tem(a, 'reais', /maior que a receita de 2025/));
ok('14b. Gasto do ano muito fora do modelo de mercado: o valor fica, a confiança cai pelo excesso', c14.r.F === 5e9 && c14.r.ic < 15 && c14.r.excessoE4 > 4, `confiança ${c14.r.ic}, excesso ${c14.r.excessoE4.toFixed(2)}`);
const c15 = caso(15, 'Gasto do ano normal (1% da receita): nada', { gastosReais: [{ ano: 2025, v: 5e6, o: 'oficial' }] }, a => a.length === 0);
ok('15b. Gasto do ano normal: confiança 100, sem excesso', c15.r.ic === 100 && c15.r.excessoE4 === 0, c15.r.ic);
caso(16, 'Gasto de ano futuro (T9)', { gastosReais: [{ ano: 2030, v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /^Gasto de TI de 2030, ano futuro\.$/));
caso('16b', 'Gasto sem ano: aviso (a conta não o usa)', { gastosReais: [{ ano: '', v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /sem ano\.$/));
caso('16c', 'Ano do gasto inválido', { gastosReais: [{ ano: '24', v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /^Ano do gasto de TI inválido \(24\)\.$/));
caso(17, 'Gasto antigo (T10)', { gastosReais: [{ ano: 2015, v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /^Gasto de TI de 2015, 10 anos antes de 2025\.$/));
caso(18, 'Dois valores do gasto no mesmo ano (T11)', { gastosReais: [{ ano: 2024, v: 8e6, o: 'oficial' }, { ano: 2024, v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /^Dois valores para 2024: R\$ 8,00 mi e R\$ 5,00 mi\.$/));
caso(19, 'Gasto 1.000 vezes maior de um ano para o outro (T12)', { gastosReais: [{ ano: 2023, v: 8000, o: 'oficial' }, { ano: 2024, v: 8e6, o: 'oficial' }] },
  a => tem(a, 'reais', /^Gasto de TI de 2023 \(R\$ 8\.000\) e de 2024 \(R\$ 8,00 mi\): 1\.000 vezes maior\.$/) && tem(a, 'reais', /a conta usa 50%\.$/));
caso(20, 'Custo da equipe maior que o gasto de TI (T13)', { profTI: { v: 100, o: 'oficial' }, salarioTI: { v: 10000, o: 'oficial' }, gastosReais: [{ ano: 2024, v: 10e6, o: 'oficial' }] },
  a => tem(a, 'profTI', /^Custo da equipe de TI \(R\$ 21,60 mi\) maior que o gasto de TI de 2024 \(R\$ 10,00 mi\)\.$/));
caso(21, 'Receita de ano futuro (R1)', { fatAno: '2031' }, a => tem(a, 'faturamento', /^Receita de 2031, ano futuro\.$/));
caso(22, 'Ano da receita inválido (R2)', { fatAno: '25' }, a => tem(a, 'faturamento', /^Ano da receita inválido \(25\)\.$/));
caso(23, 'Receita antiga (R3)', { fatAno: '2017' }, a => tem(a, 'faturamento', /^Receita de 2017, 8 anos antes de 2025\.$/));
caso(24, 'Dois valores da receita no mesmo ano (R4)', { faturamento: { v: 50e6, o: 'oficial' }, receitasAnos: [{ ano: '2025', v: 48e6, o: 'oficial', meses: 12 }] },
  a => tem(a, 'faturamento', /^Dois valores para 2025: R\$ 50,00 mi e R\$ 48,00 mi\.$/));
caso(25, 'Receita 1.000 vezes maior de um ano para o outro (R5)', { faturamento: { v: 5e9, o: 'oficial' }, receitasAnos: [{ ano: '2024', v: 5e6, o: 'oficial', meses: 12 }] },
  a => tem(a, 'faturamento', /^Receita de 2024 \(R\$ 5,00 mi\) e de 2025 \(R\$ 5,00 bi\): 1\.000 vezes maior\.$/));
caso('25b', 'Crescimento preso no limite, com a receita de outro ano em uso (R5)', { fatAno: '2023', faturamento: { v: 100e6, o: 'oficial' }, receitasAnos: [{ ano: '2021', v: 10e6, o: 'oficial', meses: 12 }] },
  a => tem(a, 'faturamento', /^Crescimento de 216% ao ano entre 2021 e 2023; a conta usa 50%\.$/));
caso(26, 'Receita 12 vezes a dos funcionários (R6)', { funcionarios: { v: 100, o: 'oficial' } }, a => tem(a, 'funcionarios', /^Receita de R\$ 5,00 mi por funcionário\. No segmento, cerca de R\$ [\d.,]+ mil\.$/));
caso(27, 'Receita abaixo de 12 salários mínimos por funcionário (R7)', { faturamento: { v: 8e6, o: 'oficial' } }, a => tem(a, 'funcionarios', /^Receita de R\$ 8\.000 por funcionário no ano, abaixo de 12 salários mínimos \(R\$ 19\.452\)\.$/));
caso(28, 'EPP acima do limite (R8)', { natureza: 'pequena', enquadramento: 'EPP', faturamento: { v: 12e6, o: 'oficial' }, funcionarios: { v: 40, o: 'oficial' } },
  a => tem(a, 'faturamento', /^Receita de R\$ 12,00 mi, acima do limite do EPP \(R\$ 4,80 mi\)\.$/));
caso(29, 'MEI com 12 funcionários (R9), sem R10', { natureza: 'pequena', enquadramento: 'MEI', faturamento: { v: 80000, o: 'oficial' }, funcionarios: { v: 12, o: 'oficial' } },
  a => tem(a, 'funcionarios', /^MEI com 12 funcionários; o limite é 1\.$/) && !tem(a, 'funcionarios', /^Pequena/));
caso(30, 'Pequena com 800 funcionários (R10)', { natureza: 'pequena', funcionarios: { v: 800, o: 'oficial' } }, a => tem(a, 'funcionarios', /^Pequena com 800 funcionários\.$/));
caso('30b', 'Mais funcionários que o maior empregador do mundo (R11)', { funcionarios: { v: 3e6, o: 'oficial' } }, a => tem(a, 'funcionarios', /^Mais funcionários \(3\.000\.000\) que o maior empregador do mundo \(2,1 milhões\)\.$/));
caso('30c', 'Número de pessoas com fração (R12)', { funcionarios: { v: 1000.5, o: 'oficial' } }, a => tem(a, 'funcionarios', /^Número de pessoas com fração \(1\.000,5\)\.$/));
const sub = x => Object.assign({ natureza: 'subsidiaria', globalRec: { v: 50e9, o: 'oficial' }, globalMoeda: 'USD', globalAno: '2025' }, x);
const c31 = caso(31, 'Participação acima de 100% (G1); a conta continua com 100%', sub({ faturamento: { v: '', o: '' }, globalPart: { v: 250, o: 'oficial' } }), a => tem(a, 'globalPart', /^Participação de 250%, acima de 100%\.$/));
ok('31b. Participação usada: 100%', c31.r.receita.global && c31.r.receita.global.share === 1);
caso(32, 'Receita global menor que a local (G2)', sub({ faturamento: { v: 5e9, o: 'oficial' }, globalRec: { v: 500e6, o: 'oficial' } }), a => tem(a, 'globalRec', /^Receita global \(R\$ [\d,]+ bi\) menor que a receita no Brasil \(R\$ 5,00 bi\)\.$/));
caso(33, 'Funcionários no mundo menos que no país (G3)', sub({ globalFunc: { v: 300, o: 'oficial' } }), a => tem(a, 'globalFunc', /^Funcionários no mundo \(300\) menos que no Brasil \(1\.000\)\.$/));
caso(34, 'Câmbio invertido (G6)', sub({ globalAno: '2024', globalTaxa: 0.18 }), a => tem(a, 'globalTaxa', /^Câmbio de 0,18; PTAX de 31\/12\/2024: 6,19\.$/));
caso('34b', 'Participação longe da razão das receitas (G4)', sub({ globalPart: { v: 40, o: 'oficial' } }), a => tem(a, 'globalPart', /^Receita no Brasil = [\d,]+% da global; participação informada: 40%\.$/));
caso('34c', 'Receita global de ano futuro (G5)', sub({ globalAno: '2030' }), a => tem(a, 'globalRec', /^Receita global de 2030, ano futuro\.$/));
caso(35, 'Adições maiores que a receita (T15)', { natureza: 'listada', adicoes: { v: 600e6, o: 'oficial' } }, a => tem(a, 'adicoes', /^Adições \(R\$ 600,00 mi\) maiores que a receita \(R\$ 500,00 mi\)\.$/));
caso('35b', 'Adições maiores que o gasto de TI (T16)', { natureza: 'listada', adicoes: { v: 9e6, o: 'oficial' }, gastosReais: [{ ano: 2024, v: 8e6, o: 'oficial' }] }, a => tem(a, 'adicoes', /maiores que o gasto de TI de 2024 \(R\$ 8,00 mi\)\.$/));
caso('35c', 'Custo da equipe maior que a receita (T14)', { profTI: { v: 900, o: 'oficial' }, salarioTI: { v: 30000, o: 'oficial' }, faturamento: { v: 50e6, o: 'oficial' } }, a => tem(a, 'profTI', /maior que a receita \(R\$ 50,00 mi\)\.$/));
caso('35d', 'Estatal: contratos maiores que a receita (T17)', { natureza: 'publico', tipoPublico: 'estatal', contratos: { v: 900e6, o: 'oficial' } }, a => tem(a, 'contratos', /^Contratos de TI \(R\$ 900,00 mi\) maiores que a receita/));
caso('35e', 'Gasto do ano em curso com 12 meses (T18)', { gastosReais: [{ ano: 2026, v: 5e6, o: 'oficial' }] }, a => tem(a, 'reais', /^2026 em curso com 12 meses\.$/));
caso(36, 'Órgão público: nenhuma regra com funcionários', { natureza: 'publico', setor: '', faturamento: { v: '', o: '' }, funcionarios: { v: 10, o: 'oficial' }, profTI: { v: 50, o: 'oficial' }, contratos: { v: 5e6, o: 'oficial' } },
  a => !a.some(x => /funcionários/.test(x.texto)));

// 37. empresas modelo (os mesmos dados de EMPRESA_MODELO e EMPRESAS_MODELO, no bloco ui-analise)
const modelos = (() => {
  const t = html.match(/<script id="ui-analise">([\s\S]*?)<\/script>/)[1];
  const um = t.match(/const EMPRESA_MODELO = (\{[\s\S]*?\n\});/), varios = t.match(/const EMPRESAS_MODELO = (\{[\s\S]*?\n\});/);
  const ev = s => new Function('ANO', 'return (' + s + ')')(HOJE);
  const out = [['BR', ev(um[1])]]; if (varios) for (const [p, x] of Object.entries(ev(varios[1].replace(/BR: EMPRESA_MODELO,?/, '')))) out.push([p, x]);
  return out;
})();
for (const [p, e] of modelos) {
  const d = Object.assign({ receitasAnos: [], gastosReais: [] }, copia(e.dados || e)), a = d.anoRef || HOJE - 1;
  const res = M.comPais(p, () => { const P = copia(M.CONFIG.paises[p].parametros), r = M.calcular(copia(d), P, { ano: +a }); return { r, av: M.consistencia(d, r, P, +a, HOJE) }; });
  ok(`37. Empresa modelo ${p}: sem avisos de consistência nem dado incoerente`, res.av.length === 0 && !(res.r.verificacao || []).length, textos(res.av));
}
// 38. salário abaixo do mínimo em cada país, na moeda dele
for (const [p, re] of [['MX', /\(MX\$ 9\.582\)/], ['CL', /\(CL\$ 539,0 mil\)/], ['CO', /\(COL\$ 1,75 mi\)/], ['PE', /\(S\/ 1\.230\)/], ['AR', /\(AR\$ 341,0 mil\)/], ['US', /\(US\$ 1\.257\)/]]) {
  const { avisos } = rodar({ pais: p, uf: '', setor: 'leve', salarioTI: { v: 100, o: 'oficial' } }, p);
  ok(`38. ${p}: salário abaixo do mínimo do país`, tem(avisos, 'salarioTI', re), textos(avisos));
}
// 39. tom dos textos: sem segunda pessoa, ordem ou exclamação; fato e número
{
  const todos = [];
  for (const mud of [{ profTI: { v: 2000, o: 'oficial' } }, { salarioTI: { v: 900, o: 'oficial' } }, { fatAno: '2031' }, { gastosReais: [{ ano: 2025, v: 600e6, o: 'oficial' }] }]) todos.push(...rodar(mud).avisos);
  ok('39. Textos secos: sem "você", sem exclamação, sem ordem, com número', todos.length > 0 && todos.every(x => !/você|!|\bConfira\b|\bInforme\b|\bVerifique\b/.test(x.texto) && /\d/.test(x.texto)));
}

// Casos adversariais: a verificação dos dados antes de juntar os caminhos
const adv = (nome, mud, cond) => { const d = Object.assign({ natureza: 'privada', uf: 'SP', fatEstimar: true, receitasAnos: [], gastosReais: [] }, mud);
  const r = M.calcular(copia(d), copia(M.PAIS.parametros), { ano: ANO }); ok(nome, cond(r), `${(r.F / 1e6).toFixed(2)} mi, confiança ${r.ic}; ${(r.verificacao || []).map(v => v.texto).join(' / ')}`); return r; };
const coerente = adv('Comércio, receita oficial de R$ 1 bi e 3.000 funcionários: sem verificação', { setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' } }, r => !r.verificacao.length);
adv('Funcionários absurdos (3.000.000) com receita oficial: o resultado fica no da receita e a confiança não cai', { setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3e6, o: 'oficial' } },
  r => Math.abs(r.F / coerente.F - 1) < 0.02 && r.ic === coerente.ic && r.verificacao.some(v => v.campo === 'funcionarios' && v.caminho === 'E2' && /^Funcionários \(3\.000\.000\)/.test(v.texto)));
adv('Receita digitada em mil (R$ 1 mi) com 3.000 funcionários: a receita perde precisão e o resultado segue os funcionários', { setor: 'comercio', faturamento: { v: 1e6, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' } },
  r => r.F > 20e6 && r.verificacao.some(v => v.campo === 'faturamento' && v.caminho === 'E1') && r.reducoes.some(x => x.id === 'incoerentes'));
adv('1.000 funcionários e 2.000 profissionais de TI: a equipe perde precisão', { setor: 'comercio', faturamento: { v: 5e8, o: 'oficial' }, funcionarios: { v: 1000, o: 'oficial' }, profTI: { v: 2000, o: 'oficial' } },
  r => r.F < 15e6 && r.ic >= 40 && r.ests.find(e => e.cod === 'E3').sVerif > 1);
adv('Adições de R$ 300 mi para receita de R$ 1 bi: sem o piso das adições', { natureza: 'listada', setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' }, adicoes: { v: 3e8, o: 'oficial' } },
  r => r.F < 50e6 && !r.pisoAdicoes && r.verificacao.some(v => v.campo === 'adicoes'));
adv('Adições plausíveis continuam como piso', { natureza: 'listada', setor: 'comercio', faturamento: { v: 1e9, o: 'oficial' }, funcionarios: { v: 3000, o: 'oficial' }, adicoes: { v: 60e6, o: 'oficial' } },
  r => r.pisoAdicoes && r.F === 60e6);
adv('Gasto de TI do ano ×1.000: o valor fica, a confiança cai e o resultado diz o dado', { setor: 'comercio', faturamento: { v: 5e8, o: 'oficial' }, funcionarios: { v: 1000, o: 'oficial' }, gastosReais: [{ ano: 2025, v: 9e9, o: 'oficial' }] },
  r => r.F === 9e9 && r.ic < 15 && r.verificacao.some(v => v.campo === 'reais' && /^Gasto de TI de 2025/.test(v.texto)));
adv('Confiança nunca chega a 0', { setor: 'comercio', funcionarios: { v: 20, o: 'palpite' } }, r => r.ic >= 1);

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exitCode = falhas ? 1 : 0;
