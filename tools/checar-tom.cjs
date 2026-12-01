#!/usr/bin/env node
// Regra dura de tom: os textos da tela são impessoais. Falha se algum texto do index.html fala com a pessoa
// ("você", "seu dado"), dá ordem ("Confira", "Informe", "Use", "Clique"...) ou usa tom de conversa ("dá para", "ainda").
// Fica de fora: o bloco do Grin (tem o próprio teste), comentários, o texto enviado à IA (fala com a IA) e o quadro
// de ação do tour (acao: diz o gesto do exercício). Uso: node tools/checar-tom.cjs [arquivo]
'use strict';
const fs = require('fs');
const path = require('path');
const arq = process.argv[2] || path.join(__dirname, '..', 'index.html');
const src = fs.readFileSync(arq, 'utf8');

// partes que não contam: os blocos do Grin embutidos (começam por "/* Grin "; o Grin tem a própria regra) e o texto
// para a IA (entre os marcadores tom-ia:inicio e tom-ia:fim)
const linhas = src.split('\n');
const pular = new Set();
for (let i = 0; i < linhas.length; i++) {
  if (/^<(script|style)\b/.test(linhas[i]) && /^\/\* Grin /.test(linhas[i + 1] || '')) {
    const fecha = linhas[i].startsWith('<script') ? '</script>' : '</style>';
    let j = i; while (j < linhas.length && !linhas[j].includes(fecha)) pular.add(j++); pular.add(j); i = j;
  }
}

const VERBOS = 'Confira|Corrija|Informe|Preencha|Digite|Use|Escolha|Clique|Abra|Salve|Exporte|Importe|Arraste|Tente|Copie|Cole|Volte|Selecione|Prefira|Marque|Troque|Exclua|Remova|Baixe|Veja|Busque|Mapeie|Mescle|Separe|Apague|Revise|Confirme|Adicione|Mude|Leia|Procure|Diga|Crie|Feche|Verifique|Aguarde|Recarregue|Evite|Lembre|Note|Considere|Toque|Pule|Siga|Faça|Calibre|Compare|Pesquise';
const REGRAS = [
  [new RegExp(`(^|[>'"\`]\\s*|[.!?:;]\\s+)(${VERBOS})\\b`), 'ordem no imperativo'],
  [new RegExp(`[:;,]\\s+(${VERBOS.toLowerCase()})\\b`), 'ordem no imperativo'],
  [/(?<![\wà-ú])[Vv]ocês?(?![\wà-ú])/, 'fala com a pessoa ("você")'],
  [/\b([Ss]eus? dados|[Ss]uas? empresas|[Ss]eu histórico|[Ss]eu gasto)\b/, 'fala com a pessoa ("seu", "sua")'],
  [/\b[Dd]á para\b/, 'tom de conversa ("dá para")'],
  [/\bainda<\/h\d>|ainda\.?<\/b>|\b[Nn]enhum[a]? \w+ ainda\b/, 'tom de conversa ("ainda")'],
  [/\b(se não achar|se não souber|se quiser|se precisar)\b/i, 'tom de conversa'],
  [/\b(Ops|Oba|Que bom)\b|!\s*['"`<]/, 'exclamação ou interjeição'],
];
// texto de interface: só o que está entre aspas, crases ou dentro de tags
const textos = l => [...l.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}]+)</g)].map(m => m[1] ?? m[2] ?? m[3] ?? m[4]).filter(t => t && /[a-zà-ú]{3,}\s+[a-zà-ú]/i.test(t));

let dentroIA = false;
const erros = [];
linhas.forEach((l, i) => {
  const n = i + 1, t = l.trim();
  if (/tom-ia:inicio/.test(l)) dentroIA = true;
  if (/tom-ia:fim/.test(l)) { dentroIA = false; return; }
  if (dentroIA || pular.has(i)) return;
  if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('*') || t.startsWith('<!--')) return;
  if (/Informe de gestión/.test(l)) return; // nome de documento em espanhol, não é ordem
  const semAcao = l.replace(/\bacao:\s*(['`])(?:[^\\]|\\.)*?\1/g, '').replace(/\/\/.*$/, '');
  for (const texto of textos(semAcao)) {
    for (const [re, motivo] of REGRAS) {
      const m = texto.match(re);
      if (m) { erros.push(`${path.basename(arq)}:${n}  ${motivo}  →  …${texto.slice(Math.max(0, m.index - 30), m.index + 60)}…`); break; }
    }
  }
});
if (erros.length) {
  console.error(`Tom: ${erros.length} texto(s) fora da regra (impessoal, sem ordens, sem "você", sem tom de conversa):\n` + erros.join('\n'));
  process.exit(1);
}
console.log('Tom: todos os textos da tela impessoais.');
