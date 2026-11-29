// Gera dados/cl/<bloco>.json: as empresas do Chile por RUT, da nómina de empresas personas jurídicas do SII (anual).
// O arquivo do SII tem uns 49 MB compactado e 400 MB aberto, sem acesso pelo navegador; por isso uma tarefa do GitHub
// (.github/workflows/empresas-cl.yml) roda este script todo mês e publica os blocos pequenos junto do Vezen.
// Cada bloco guarda 10.000 números de RUT (bloco = RUT ÷ 10.000), e o navegador baixa só o bloco do RUT buscado.
// Uso: node tools/empresas-cl.cjs [arquivo.zip ou .txt]   (sem argumento: baixa o ano comercial mais recente do SII)
// Precisa do comando unzip.
const fs = require('fs'), path = require('path'), os = require('os'), readline = require('readline'), { spawn } = require('child_process');
const saida = path.join(__dirname, '..', 'dados', 'cl');
const url = ano => `https://www.sii.cl/estadisticas/nominas/PUB_EMPRESAS_PJ_${ano}.zip`;

// rubro (seção da CIIU) → segmento do Vezen; o financeiro pelo subrubro (holdings e fundos ficam sem segmento)
const RUBROS = [['AGRICULTURA', 'agro'], ['EXPLOTACION DE MINAS', 'oleo'], ['INDUSTRIA MANUFACTURERA', 'industria'], ['SUMINISTRO DE ELECTRICIDAD', 'utilities'],
  ['SUMINISTRO DE AGUA', 'utilities'], ['CONSTRUCCION', 'construcao'], ['COMERCIO', 'varejo'], ['TRANSPORTE', 'logistica'], ['ALOJAMIENTO', 'servicos'],
  ['INFORMACION Y COMUNICACIONES', 'tecnologia'], ['ACTIVIDADES INMOBILIARIAS', 'servicos'], ['ACTIVIDADES PROFESIONALES', 'servicos'],
  ['SERVICIOS ADMINISTRATIVOS', 'servicos'], ['ADMINISTRACION PUBLICA', ''], ['ENSE', 'educacao'], ['SALUD HUMANA', 'saude'],
  ['ARTISTICAS', 'servicos'], ['OTRAS ACTIVIDADES DE SERVICIOS', 'servicos']];
const FINANC = [['INTERMEDIACION MONETARIA', 'banco'], ['REASEGUROS', 'seguradora'], ['SEGUROS', 'seguradora'], ['FONDOS DE PENSIONES', 'seguradora']];
const REGIOES = [['ARICA', 'CL-AP'], ['TARAPACA', 'CL-TA'], ['ANTOFAGASTA', 'CL-AN'], ['ATACAMA', 'CL-AT'], ['COQUIMBO', 'CL-CO'], ['VALPARAISO', 'CL-VS'],
  ['METROPOLITANA', 'CL-RM'], ['HIGGINS', 'CL-LI'], ['MAULE', 'CL-ML'], ['UBLE', 'CL-NB'], ['BIO BIO', 'CL-BI'], ['ARAUCANIA', 'CL-AR'], ['LOS RIOS', 'CL-LR'],
  ['LOS LAGOS', 'CL-LL'], ['AYSEN', 'CL-AI'], ['MAGALLANES', 'CL-MA']];
const achar = (t, xs) => (xs.find(([k]) => t.includes(k)) || [])[1];

function setor(rubro, sub) {
  if (rubro.includes('FINANCIERAS')) return achar(sub, FINANC) || '';
  return achar(rubro, RUBROS) || '';
}
// natureza pelo tipo de contribuinte; sem ele, pequena (até 50 pessoas e vendas até 100.000 UF) ou privada
function natureza(tipo, subtipo, rubro, trab, tramo) {
  if (tipo.includes('SIN FINES DE LUCRO')) return 'terceiro';
  if (tipo === 'MUNICIPALIDADES' || subtipo === 'MUNICIPALIDAD' || (subtipo === 'ORG. ADMINISTRACION PUBLICA' || tipo === 'INSTITUCIONES FISCALES') && rubro.includes('ADMINISTRACION PUBLICA')) return 'publico';
  if (tipo === 'INSTITUCIONES FISCALES') return 'estatal'; // empresas do Estado (Codelco, ENAP)
  if (tipo === 'SOCIEDADES EXTRANJERAS' || subtipo === 'AGENCIA') return 'subsidiaria';
  if (subtipo === 'SOCIEDADES ANONIMAS ABIERTAS') return 'listada';
  return trab <= 50 && tramo <= 9 ? 'pequena' : 'privada';
}

async function baixar(dest) {
  for (let ano = new Date().getFullYear(); ano >= new Date().getFullYear() - 2; ano--) {
    const r = await fetch(url(ano));
    if (!r.ok) { console.log(ano, ': sem arquivo no SII'); continue; }
    fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
    return ano;
  }
  return null;
}

(async () => {
  let arq = process.argv[2], ano = null;
  if (!arq) { arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sii-')), 'pj.zip'); ano = await baixar(arq); if (!ano) { console.error('Nenhum arquivo do SII.'); process.exit(1); } }
  const fonte = arq.endsWith('.zip') ? spawn('unzip', ['-p', arq]).stdout : fs.createReadStream(arq);
  const blocos = {}; let n = 0, lidas = 0, cab = true;
  for await (const l of readline.createInterface({ input: fonte, crlfDelay: Infinity })) {
    if (cab) { cab = false; continue; }
    const c = l.split('\t'); if (c.length < 20) continue;
    lidas++; ano = ano || +c[0];
    if (c[7].trim()) continue; // término de giro: empresa encerrada
    const rut = +c[1], tramo = +c[4] || 0, trab = +c[5] || 0;
    // micro sem trabalhadores fica fora: não tem orçamento de TI que valha a busca, e o arquivo cairia à metade
    if (!rut || (!trab && tramo < 4)) continue;
    const nat = natureza(c[10].trim(), c[11].trim(), c[14], trab, tramo);
    const r = [c[3].trim(), tramo, trab, nat === 'publico' ? '' : setor(c[14].trim(), c[15].trim()), achar(c[17], REGIOES) || '', nat];
    (blocos[Math.floor(rut / 1e4)] = blocos[Math.floor(rut / 1e4)] || {})[rut] = r;
    n++;
  }
  if (n < 100000) { console.error('Poucas empresas lidas (' + n + '): os arquivos não foram alterados.'); process.exit(1); }
  fs.mkdirSync(saida, { recursive: true });
  for (const [b, emp] of Object.entries(blocos)) fs.writeFileSync(path.join(saida, b + '.json'), JSON.stringify(emp));
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ ano, empresas: n, blocos: Object.keys(blocos).length, fonte: url(ano) }) + '\n');
  console.log('ano comercial', ano, ':', lidas, 'linhas,', n, 'empresas em', Object.keys(blocos).length, 'blocos');
})().catch(e => { console.error(e); process.exit(1); });
