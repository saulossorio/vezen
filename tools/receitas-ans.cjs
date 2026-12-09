// Gera dados/receitas-ans.json: a receita das operadoras de planos de saúde, por CNPJ, das demonstrações contábeis da ANS
// (dados abertos): conta 31, receitas com operações de assistência à saúde (contraprestações), acumulada no ano até o 4º trimestre.
// O cadastro de operadoras (ativas e canceladas) liga o registro na ANS ao CNPJ. Cada trimestre tem uns 80 MB; por isso a tarefa
// semanal do GitHub (.github/workflows/receitas-cvm.yml) roda este script e publica o arquivo pequeno junto do Vezen.
// Formato: empresas[cnpj] = { n, reg, r: { ano: receita em reais } }
// Uso: node tools/receitas-ans.cjs [anos]   (padrão: os 3 últimos anos fechados). Precisa do comando unzip.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const PDA = 'https://dadosabertos.ans.gov.br/FTP/PDA/';
const nAnos = +process.argv[2] || 3, hoje = new Date(), ultimo = hoje.getFullYear() - 1;
const saida = path.join(__dirname, '..', 'dados', 'receitas-ans.json');

// CSV da ANS: ponto e vírgula, aspas, UTF-8, decimal com vírgula
const campos = l => l.split(';').map(c => c.replace(/^"|"$/g, ''));
function csv(texto) {
  const t = texto.replace(/^﻿/, '').split(/\r?\n/).filter(Boolean), cab = campos(t[0]);
  return t.slice(1).map(l => { const c = campos(l), o = {}; cab.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const num = s => +String(s || '0').replace(/\./g, '').replace(',', '.');
async function texto(url) { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.text(); }
async function baixar(url, dest) {
  const r = await fetch(url);
  if (!r.ok) return false;
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return true;
}

(async () => {
  const ops = {};
  for (const arq of ['operadoras_de_plano_de_saude_canceladas/Relatorio_cadop_canceladas.csv', 'operadoras_de_plano_de_saude_ativas/Relatorio_cadop.csv']) {
    for (const l of csv(await texto(PDA + arq))) {
      const cnpj = String(l.CNPJ || '').replace(/\D/g, '').padStart(14, '0');
      if (l.REGISTRO_OPERADORA && cnpj !== '00000000000000') ops[l.REGISTRO_OPERADORA] = { cnpj, n: (l.RAZAO_SOCIAL || '').trim() };
    }
  }
  console.log('cadastro :', Object.keys(ops).length, 'operadoras');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ans-')), empresas = {};
  try {
    for (let ano = ultimo; ano > ultimo - nAnos; ano--) {
      const zip = path.join(tmp, `4T${ano}.zip`);
      if (!(await baixar(`${PDA}demonstracoes_contabeis/${ano}/4T${ano}.zip`, zip))) { console.log(ano, ': sem o 4º trimestre na ANS'); continue; }
      let n = 0;
      // só as linhas da conta 31 (o arquivo inteiro tem uns 80 MB; os anos mais antigos vêm sem aspas)
      for (const l of execFileSync('unzip', ['-p', zip], { maxBuffer: 1 << 30 }).toString('utf8').split(/\r?\n/)) {
        if (!/;"?31"?;/.test(l)) continue;
        const [, reg, cd, , , fim] = campos(l), op = ops[reg];
        if (cd !== '31' || !op) continue;
        const v = Math.round(num(fim)); if (!(v > 0)) continue;
        const e = empresas[op.cnpj] = empresas[op.cnpj] || { n: op.n, reg, r: {} };
        e.r[ano] = (e.r[ano] || 0) + v; n++;
      }
      console.log(ano, ':', n, 'operadoras com receita');
      fs.rmSync(zip);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  if (!Object.keys(empresas).length) { console.error('Nenhuma receita lida: o arquivo não foi alterado.'); process.exit(1); }
  // a data só muda quando os números mudam: assim a tarefa semanal não grava nada à toa
  let antes = null; try { antes = JSON.parse(fs.readFileSync(saida, 'utf8')); } catch (e) { /* primeira vez */ }
  const igual = antes && JSON.stringify(antes.empresas) === JSON.stringify(empresas);
  const json = { fonte: 'ANS, dados abertos: demonstrações contábeis (conta 31, 4º trimestre) e cadastro de operadoras', atualizado: igual ? antes.atualizado : hoje.toISOString().slice(0, 10), empresas };
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, JSON.stringify(json) + '\n');
  console.log('gravado:', Object.keys(empresas).length, 'operadoras,', (fs.statSync(saida).size / 1024).toFixed(0), 'KB');
})().catch(e => { console.error(e); process.exit(1); });
