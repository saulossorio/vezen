// Ajuda dos testes de tela: cada passo da análise mostra uma etapa por vez (as outras ficam fechadas ou ainda não aparecem).
// Os testes que não são das etapas mexem em campos de qualquer etapa; antes de usar um seletor que não está na tela,
// a etapa que tem o campo é aberta, como a pessoa faria pelo Editar. O teste próprio das etapas (tela-etapas) não usa isto.
async function abrirOnde(p, sel) {
  if (typeof sel !== 'string') return;
  await p.evaluate(s => {
    if (!UI.atual || UI.rota.tela !== 'analise' || document.querySelector(s)) return;
    const passo = etapaDe(UI.rota), st = UI.etapasForm[chaveEtapas(passo)]; if (!st || !st.todas) return;
    const antes = st.atual;
    for (const id of st.todas) { abrirEtapaForm(passo, id, false); if (document.querySelector(s)) return; }
    abrirEtapaForm(passo, antes, false);
  }, sel).catch(() => {});
}
function abrirEtapas(p) {
  for (const m of ['fill', 'selectOption', 'click', 'inputValue', 'textContent', 'isChecked', 'press', 'getAttribute', 'focus', 'hover']) {
    const orig = p[m].bind(p);
    p[m] = async (sel, ...r) => { await abrirOnde(p, sel); return orig(sel, ...r); };
  }
  const loc = p.locator.bind(p);
  p.abrir = sel => abrirOnde(p, sel);
  p.locatorAberto = async sel => { await abrirOnde(p, sel); return loc(sel); };
  return p;
}
module.exports = { abrirEtapas };
