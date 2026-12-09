// Gera dados/situacao-cvm.json: a situação do emissor das companhias registradas na CVM que não estão em fase operacional normal
// (recuperação judicial ou extrajudicial, falência, liquidação, paralisada). A Receita Federal quase nunca registra a recuperação
// judicial no CNPJ; a CVM registra. O site da CVM não aceita leitura pelo navegador (sem CORS), por isso o arquivo é gerado aqui,
// na tarefa semanal (.github/workflows/receitas-cvm.yml), e publicado junto do Vezen. O mesmo método do Webb, com script e arquivo próprios.
// Fonte: https://dados.cvm.gov.br/dados/CIA_ABERTA/CAD/DADOS/cad_cia_aberta.csv. Formato: empresas[raiz do CNPJ] = [situação, desde, razão social]
// Uso: node tools/situacao-cvm.cjs
const fs = require('fs'), path = require('path');
const URL_CVM = 'https://dados.cvm.gov.br/dados/CIA_ABERTA/CAD/DADOS/cad_cia_aberta.csv', NORMAL = ['FASE OPERACIONAL', 'FASE PRÉ-OPERACIONAL', ''];
const saida = path.join(__dirname, '..', 'dados', 'situacao-cvm.json');
(async () => {
  const r = await fetch(URL_CVM);
  if (!r.ok) throw new Error(`CVM respondeu ${r.status}`);
  const linhas = new TextDecoder('latin1').decode(await r.arrayBuffer()).split(/\r?\n/).filter(Boolean), cab = linhas[0].split(';');
  const col = n => { const i = cab.indexOf(n); if (i < 0) throw new Error(`Coluna ${n} sumiu do arquivo da CVM`); return i; };
  const C = { cnpj: col('CNPJ_CIA'), nome: col('DENOM_SOCIAL'), sit: col('SIT'), emissor: col('SIT_EMISSOR'), desde: col('DT_INI_SIT_EMISSOR') };
  const empresas = {};
  for (const l of linhas.slice(1)) {
    const c = l.split(';'), cnpj = (c[C.cnpj] || '').replace(/\D/g, ''), emissor = (c[C.emissor] || '').trim();
    if (cnpj.length !== 14 || NORMAL.includes(emissor) || c[C.sit] === 'CANCELADA') continue;
    const raiz = cnpj.slice(0, 8), atual = empresas[raiz]; // pela raiz: vale para a matriz e as filiais
    if (!atual || (c[C.desde] || '') > atual[1]) empresas[raiz] = [emissor, c[C.desde] || '', (c[C.nome] || '').trim()];
  }
  let antes = null; try { antes = JSON.parse(fs.readFileSync(saida, 'utf8')); } catch (e) { /* primeira vez */ }
  const igual = antes && JSON.stringify(antes.empresas) === JSON.stringify(empresas);
  fs.writeFileSync(saida, JSON.stringify({ fonte: URL_CVM, atualizado: igual ? antes.atualizado : new Date().toISOString().slice(0, 10), empresas }) + '\n');
  console.log(`${Object.keys(empresas).length} companhias fora da fase operacional normal`);
})().catch(e => { console.error(e.message); process.exit(1); });
