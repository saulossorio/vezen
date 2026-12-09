// Mede a receita líquida por funcionário das companhias abertas, por segmento oficial, para PAIS.rpeSeg (Vezen BR, Métodos › Receita).
// Receita: DRE da DFP do último ano fechado (a mesma conta de tools/receitas-cvm.cjs). Empregados: o Formulário de Referência (FRE)
// mais recente. Setor: o cadastro de companhias da CVM (SETOR_ATIV), levado aos segmentos oficiais pela tabela SETORES abaixo.
// Ficam de fora holdings (Emp. Adm. Part.), securitizadoras, companhias sem setor e com menos de 50 empregados.
// Um segmento ganha valor próprio com 8 companhias ou mais e diferença em relação à linha de parâmetros maior que 2 erros-padrão da mediana.
// O valor é a mediana ÷ o ajuste de porte das empresas grandes (porte[2].fr), porque as companhias abertas são grandes.
// Uso: node tools/calibrar-rpe.cjs   (só mostra o resultado; a linha rpeSeg do index.html é trocada à mão, com o CHANGELOG e MANUTENCAO)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const CVM = 'https://dados.cvm.gov.br/dados/CIA_ABERTA/';
const hoje = new Date(), ano = hoje.getFullYear() - 1;
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mod = { exports: {} }; new Function('module', html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1])(mod);
const P = mod.exports.PAIS.parametros, FR = P.porte[P.porte.length - 1].fr, MIN = 8;

// setor da CVM -> [segmento, subsegmento ou '', linha de parâmetros]
const SETORES = [[/bancos|intermediacao|arrendamento|credito imob|bolsas/, 'financas', '', 'bancos'], [/segurad/, 'financas', 'financeiras', 'seguros'],
  [/telecom/, 'infocom', 'telecom', 'tecnologia'], [/comunicacao e informatica/, 'tecnologia', '', 'tecnologia'], [/servicos medicos/, 'saude', 'hospitais', 'saude'],
  [/educacao/, 'educacao', '', 'educacao'], [/comercio/, 'comercio', '', 'comercio'], [/transporte e logistica/, 'transito', '', 'logistica'],
  [/hospedagem/, 'turismo', '', 'servicos'], [/brinquedos/, 'esportes', '', 'servicos'], [/energia eletrica/, 'utility', '', 'industria'],
  [/saneamento/, 'utility', 'saneamento', 'industria'], [/petroleo e gas|extracao mineral/, 'oleo', '', 'industria'], [/petroquim/, 'pesada', 'quimica', 'industria'],
  [/metalurg/, 'pesada', 'metalurgia', 'industria'], [/maquinas|maqs/, 'pesada', 'automotiva', 'industria'], [/construcao|const\. civil/, 'pesada', 'construcao', 'industria'],
  [/textil/, 'leve', 'textil', 'industria'], [/alimentos|bebidas/, 'leve', 'alimentos', 'industria'], [/farmac/, 'leve', 'farma', 'industria'],
  [/agricultura|reflorest/, 'agro', '', 'industria'], [/papel|embalagens/, 'leve', 'moveis', 'industria']];

const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function linhas(buf) {
  if (!buf) return [];
  const t = buf.toString('latin1').split(/\r?\n/).filter(Boolean), cab = t[0].split(';');
  return t.slice(1).map(l => { const c = l.split(';'), o = {}; cab.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const lerDoZip = (zip, nome) => { try { return execFileSync('unzip', ['-p', zip, nome], { maxBuffer: 1 << 30 }); } catch (e) { return null; } };
async function baixar(url, dest) { const r = await fetch(url); if (!r.ok) return false; fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer())); return true; }
const escala = e => e === 'MIL' ? 1e3 : 1, meses = (a, b) => (new Date(b) - new Date(a)) / 864e5 / 30.4;
function receitaDaDRE(c) {
  const r = c['3.01']; if (!r) return null;
  if (!/intermedia/.test(norm(r.ds))) return r.v;
  const bruto = c['3.03']; if (!bruto) return null;
  let v = bruto.v;
  for (const [k, x] of Object.entries(c)) {
    if (!/^3\.04\.\d+$/.test(k)) continue;
    const d = norm(x.ds);
    if ((/provis|perda esperada/.test(d) && /credito/.test(d)) || /prestacao de servic|tarifa/.test(d)) v += x.v;
  }
  return v;
}
const med = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mad = a => { const m = med(a); return 1.4826 * med(a.map(x => Math.abs(x - m))); };

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpe-')), rec = {}, emp = {}, cad = {};
  try {
    const dfp = path.join(tmp, 'dfp.zip');
    if (!(await baixar(`${CVM}DOC/DFP/DADOS/dfp_cia_aberta_${ano}.zip`, dfp))) throw new Error('DFP de ' + ano + ' não encontrada na CVM');
    const docs = {};
    for (const l of linhas(lerDoZip(dfp, `dfp_cia_aberta_${ano}.csv`))) { const k = (l.CNPJ_CIA || '').replace(/\D/g, ''); if (k.length === 14 && (!docs[k] || +l.VERSAO > docs[k])) docs[k] = +l.VERSAO; }
    for (const tipo of ['con', 'ind']) {
      const porCia = {};
      for (const l of linhas(lerDoZip(dfp, `dfp_cia_aberta_DRE_${tipo}_${ano}.csv`))) {
        const k = (l.CNPJ_CIA || '').replace(/\D/g, '');
        if (docs[k] !== +l.VERSAO || norm(l.ORDEM_EXERC) !== 'ultimo' || meses(l.DT_INI_EXERC, l.DT_FIM_EXERC) < 11.5) continue;
        (porCia[k] = porCia[k] || {})[l.CD_CONTA] = { ds: l.DS_CONTA, v: +l.VL_CONTA * escala(l.ESCALA_MOEDA) };
      }
      for (const [k, c] of Object.entries(porCia)) if (!rec[k]) { const v = receitaDaDRE(c); if (v > 0) rec[k] = v; }
    }
    for (const a of [ano + 1, ano]) {
      const z = path.join(tmp, `fre${a}.zip`); if (!(await baixar(`${CVM}DOC/FRE/DADOS/fre_cia_aberta_${a}.zip`, z))) continue;
      for (const l of linhas(lerDoZip(z, `fre_cia_aberta_empregado_posicao_local_${a}.csv`))) {
        const k = (l.CNPJ_Companhia || '').replace(/\D/g, ''), ref = l.Data_Referencia, v = +l.Versao;
        const n = ['Norte', 'Nordeste', 'Centro_Oeste', 'Sudeste', 'Sul', 'Exterior'].reduce((s, r) => s + (+l['Quantidade_' + r] || 0), 0), e = emp[k];
        if (!e || ref > e.ref || (ref === e.ref && v > e.v)) emp[k] = { ref, v, n, doc: l.ID_Documento };
        else if (ref === e.ref && v === e.v && l.ID_Documento === e.doc) e.n += n;
      }
    }
    const c = path.join(tmp, 'cad.csv'); await baixar(`${CVM}CAD/DADOS/cad_cia_aberta.csv`, c);
    for (const l of linhas(fs.readFileSync(c))) { const k = (l.CNPJ_CIA || '').replace(/\D/g, ''); if (l.SIT === 'ATIVO' || !cad[k]) cad[k] = norm(l.SETOR_ATIV); }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  const grupos = {};
  let n = 0;
  for (const [k, e] of Object.entries(emp)) {
    const setor = cad[k] || '', s = SETORES.find(([re]) => re.test(setor));
    if (!rec[k] || e.n < 50 || !s || /emp\. adm|securitiz|sem setor/.test(setor)) continue;
    const [, seg, sub, linha] = s, x = Math.log(rec[k] / e.n); n++;
    for (const g of [seg, sub ? seg + '/' + sub : null]) if (g) (grupos[g] = grupos[g] || { linha, xs: [] }).xs.push(x);
  }
  console.log(`Companhias usadas: ${n} (DFP de ${ano}, FRE mais recente). Ajuste de porte das grandes: ${FR}. Mínimo por segmento: ${MIN}.`);
  const mapa = {}, semDif = [];
  for (const [g, x] of Object.entries(grupos).sort()) {
    const k = x.xs.length, rpeL = P.setores[x.linha].rpe;
    if (k < MIN) { console.log(`${g.padEnd(20)} ${k} companhias: poucas`); continue; }
    const m = med(x.xs), ep = 1.2533 * mad(x.xs) / Math.sqrt(k), dif = m - Math.log(rpeL * FR), v = Math.round(Math.exp(m) / FR / 1e3) * 1e3;
    const difere = Math.abs(dif) > 2 * ep;
    console.log(`${g.padEnd(20)} ${String(k).padStart(3)} companhias  mediana R$ ${(Math.exp(m) / 1e3).toFixed(0)} mil  ÷ ${FR} = R$ ${(v / 1e3).toFixed(0)} mil  linha ${x.linha} R$ ${(rpeL / 1e3).toFixed(0)} mil  diferença ${dif.toFixed(2)} (2 erros-padrão ${(2 * ep).toFixed(2)})${difere ? '  <- valor próprio' : ''}`);
    if (difere) mapa[g] = [v, k];
    else if (g.includes('/') && grupos[g.split('/')[0]]) semDif.push(g);
  }
  // subsegmento medido, sem diferença, dentro de um segmento com valor próprio: null (vale a linha, não o valor do segmento)
  for (const g of semDif) if (mapa[g.split('/')[0]] && !mapa[g]) mapa[g] = null;
  for (const g of Object.keys(mapa)) if (g.includes('/') && mapa[g] && mapa[g.split('/')[0]] && mapa[g][0] === mapa[g.split('/')[0]][0]) delete mapa[g]; // igual ao do segmento
  const lin = Object.keys(mapa).sort().map(g => (g.includes('/') ? `'${g}'` : g) + ': ' + (mapa[g] ? `[${mapa[g][0]}, ${mapa[g][1]}]` : 'null')).join(', ');
  console.log(`\nrpeSeg: { ${lin} },\nrpeFonte: { fonte: 'CVM, dados abertos: DFP de ${ano} e Formulário de Referência de ${ano + 1}', ano: ${ano}, empresas: ${n} },`);
})().catch(e => { console.error(e); process.exit(1); });
