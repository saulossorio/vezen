// Gera dados/receitas-susep.json: os prêmios diretos de seguros de cada seguradora, por CNPJ e por ano, do SES da SUSEP
// (Ses_seguros.csv, valores mensais por ramo, somados nos 12 meses). A API de dados cadastrais da SUSEP liga o código FIP ao CNPJ.
// O SES vem num ZIP de ~580 MB; por isso a tarefa semanal do GitHub (.github/workflows/receitas-cvm.yml) roda este script e publica
// o arquivo pequeno junto do Vezen. Formato: empresas[cnpj] = { n, fip, r: { ano: prêmios em reais } }
// Uso: node tools/receitas-susep.cjs [anos]   (padrão: os 3 últimos anos fechados). Precisa do comando unzip.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), os = require('os'), readline = require('readline');
const SES = 'https://www2.susep.gov.br/download/estatisticas/BaseCompleta.zip';
const CADASTRO = 'https://dados.susep.gov.br/olinda/servico/empresas/versao/v1/odata/DadosCadastrais?$format=json';
const nAnos = +process.argv[2] || 3, hoje = new Date(), ultimo = hoje.getFullYear() - 1;
const saida = path.join(__dirname, '..', 'dados', 'receitas-susep.json');

async function baixar(url, dest) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const { Readable } = require('stream'), { pipeline } = require('stream/promises');
  await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(dest));
}
// linhas de um arquivo do ZIP, uma a uma, em latin1
async function* linhasDoZip(zip, nome) {
  const p = spawn('unzip', ['-p', zip, nome]);
  p.stdout.setEncoding('latin1');
  yield* readline.createInterface({ input: p.stdout, crlfDelay: Infinity });
}
const num = s => +String(s || '0').replace(',', '.');

(async () => {
  const r = await fetch(CADASTRO);
  if (!r.ok) throw new Error('cadastro da SUSEP: HTTP ' + r.status);
  const ents = {};
  for (const x of (await r.json()).value) {
    const cnpj = String(x.entcgc || '').replace(/\D/g, '').padStart(14, '0');
    if (x.entcodigofip && cnpj !== '00000000000000') ents[String(x.entcodigofip).trim().padStart(5, '0')] = { cnpj, n: (x.entnome || '').trim() };
  }
  console.log('cadastro :', Object.keys(ents).length, 'entidades');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'susep-')), zip = path.join(tmp, 'ses.zip'), soma = {}, meses = {};
  const anos = new Set(Array.from({ length: nAnos }, (_, i) => String(ultimo - i)));
  try {
    await baixar(SES, zip);
    for await (const l of linhasDoZip(zip, 'Ses_seguros.csv')) {
      const c = l.split(';'), ano = c[0].slice(0, 4);
      if (!anos.has(ano)) continue;
      const e = c[1].trim().padStart(5, '0'); if (!ents[e]) continue;
      const k = e + '|' + ano;
      soma[k] = (soma[k] || 0) + num(c[4]); // prêmio direto do mês, somado nos ramos
      (meses[k] = meses[k] || new Set()).add(c[0]);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const empresas = {};
  for (const [k, v] of Object.entries(soma)) {
    const [e, ano] = k.split('|');
    if (meses[k].size < 12 || !(v > 0)) continue; // só anos com os 12 meses
    const x = ents[e], o = empresas[x.cnpj] = empresas[x.cnpj] || { n: x.n, fip: e, r: {} };
    o.r[ano] = (o.r[ano] || 0) + Math.round(v);
  }
  console.log('anos :', [...anos].join(', '), '·', Object.keys(empresas).length, 'seguradoras com prêmios');
  if (!Object.keys(empresas).length) { console.error('Nenhum prêmio lido: o arquivo não foi alterado.'); process.exit(1); }
  let antes = null; try { antes = JSON.parse(fs.readFileSync(saida, 'utf8')); } catch (e) { /* primeira vez */ }
  const igual = antes && JSON.stringify(antes.empresas) === JSON.stringify(empresas);
  const json = { fonte: 'SUSEP: SES (prêmios diretos de seguros, Ses_seguros) e dados cadastrais', atualizado: igual ? antes.atualizado : hoje.toISOString().slice(0, 10), empresas };
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, JSON.stringify(json) + '\n');
  console.log('gravado:', Object.keys(empresas).length, 'seguradoras,', (fs.statSync(saida).size / 1024).toFixed(0), 'KB');
})().catch(e => { console.error(e); process.exit(1); });
