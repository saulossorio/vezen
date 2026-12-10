# Vezen

Estima a receita líquida de uma empresa e quanto ela investe em TI (CAPEX, OPEX ou os dois), no último ano fechado (ou no ano que você escolher), em dois passos: primeiro a receita, depois o investimento em TI. Vale para empresas do Brasil, do México, da Argentina, do Chile, da Colômbia, do Peru e dos Estados Unidos. É um único arquivo HTML: abre no navegador, não precisa instalar nada e **os dados ficam só no seu computador**.

O nome vem de Wezen, uma estrela da constelação do Cão Maior. Em árabe, Wezen quer dizer "o peso", e o Vezen pesa cada empresa em TI. Faz parte da família do Canis:

| Ferramenta | O que faz |
|---|---|
| Sirius | O CRM atual |
| Canis | O sistema novo |
| Laika | Limpa as planilhas antes de entrarem no Canis |
| Vezen | Estima a receita líquida e o investimento em TI de cada empresa |

## Como usar

1. Abra **https://saulossorio.github.io/vezen/**. Ou baixe o `index.html` e abra com duplo clique: funciona igual, até sem internet.
2. **Uma empresa, em passos:** a barra lateral começa pela escada da análise, **Receita** e **Investimento em TI**, nessa ordem. A primeira tela, o **Início** (também pelo logo do Vezen), tem um card para cada passo. Sem análise aberta, **Receita** começa uma nova: primeiro o país da empresa, no mapa das Américas ou na lista ao lado. Enquanto a análise não é salva, o país fica num botão no cabeçalho, que abre o mapa numa janela para a troca; o país escolhido fica lembrado no navegador, e as análises novas seguintes já começam nele.
3. **Passo Receita:** a empresa e a receita líquida. Digite o CNPJ e clique na lupa dentro do campo (ou aperte Enter): a busca traz nome, estado, município, natureza e segmento (Receita Federal), a receita oficial (CVM, Banco Central, ANS ou SUSEP) e, nas companhias abertas, os funcionários (Formulário de Referência da CVM). Sem receita publicada, informe o valor de um documento (com o ano e o período: 12, 9, 6 ou 3 meses) ou deixe a ferramenta estimar pelos funcionários. O cartão ao lado mostra a receita do ano de referência, a confiança dela e de onde veio, numa escada: busca oficial, valor informado ou estimativa. **Investimento em TI**, no fim do formulário, leva ao passo seguinte.
   Cada passo mostra **uma etapa por vez** (no Receita: Empresa, Receita e Estimativa da receita): Continuar passa à seguinte quando a etapa está preenchida ou com o motivo da falta, as feitas ficam numa linha com Editar, e as opcionais vêm por último.
4. **Passo Investimento em TI:** primeiro o método (cada país mostra os dele; o Brasil tem Vezen BR, CR1, FGV e Personalizado) e o que estimar: CAPEX e OPEX, só CAPEX ou só OPEX. Depois os dados de TI da empresa, do mais confiável ao menos: gasto de TI conhecido, equipe de TI e uso de tecnologia. O cartão mostra o investimento, a faixa provável, a confiança e, em **Como aumentar a confiança**, os dados que mais ajudariam (clique para ir ao campo). Nenhum campo é opcional: ou tem valor, ou você diz por quê (botão **Sem dado?**). Em telas estreitas o cartão fica preso embaixo, só com o valor, e **Detalhes** abre o resto.
5. **Passo Resultado:** a explicação completa: os caminhos do cálculo, a faixa, a receita, os ajustes e a projeção. Dali, ou do cartão, dá para copiar um resumo pronto.
6. **Uma lista:** em **Listas**, cole os CNPJs (um por linha, com os funcionários ao lado quando conhecidos) ou escolha uma planilha (relatório do CRM, Excel ou CSV). Os CNPJs são buscados na Receita Federal, na CVM, no IF.data, na ANS e na SUSEP; a planilha pede conferir o que cada coluna é. Depois, todas as empresas aparecem estimadas. Filtre, baixe os resultados em Excel (ou CSV), abra qualquer empresa como análise ou salve as escolhidas em Empresas.
7. Em **Empresas**, baixe as empresas em Excel para ler e compartilhar. Faça também o backup (.json) de vez em quando: se os dados do navegador forem apagados, as análises e as listas se perdem, e é o backup que as traz de volta.

**Busca pelo CNPJ:** nada é preenchido sem o clique na lupa, dentro do campo CNPJ. A lupa fica discreta até o CNPJ estar completo e válido; aí fica verde. A busca preenche nome, estado, município, enquadramento, natureza, segmento e grupo econômico pela Receita Federal (BrasilAPI e, se ela falhar, as reservas Minha Receita e OpenCNPJ, que leem a mesma base) e marca esses campos com o selo via CNPJ. Abaixo do campo aparece o que foi preenchido, ou por que a busca falhou (CNPJ não encontrado, sem conexão, dados incompletos). A busca também traz a receita oficial, da primeira base que tem a empresa: a DRE das companhias abertas (CVM, com o link do documento), o balanço dos bancos, cooperativas e financeiras fora da CVM (IF.data do Banco Central), as demonstrações das operadoras de planos de saúde (ANS) e os prêmios das seguradoras (SUSEP). Nas companhias abertas, os funcionários vêm do Formulário de Referência da CVM, com o selo via CVM. A busca também mostra a **situação da empresa** antes de qualquer número: a da Receita Federal, a situação especial, o nome e a situação na CVM (recuperação judicial, falência, liquidação); empresa baixada ou em falência ganha um aviso vermelho no alto do passo Receita. Os arquivos com esses dados são atualizados toda semana por uma tarefa do GitHub (`tools/receitas-cvm.cjs`, `tools/receitas-ifdata.cjs`, `tools/receitas-ans.cjs` e `tools/receitas-susep.cjs`).

**Busca fora do Brasil:** no Chile, o RUT preenche nome, região, segmento, natureza e funcionários pela nómina de empresas do SII (`dados/cl/`, compilada todo mês por `tools/empresas-cl.cjs`). Na Colômbia, o NIT preenche nome, segmento, departamento e receita pelo RUES e pela Supersociedades; nos bancos, financeiras e cooperativas financeiras, a receita vem do balanço na Superfinanciera (CUIF). Tudo isso é consultado direto em datos.gov.co. Os campos levam o selo via RUT, via NIT, via Supersociedades ou via Superfinanciera. Na Argentina, no México, no Peru e nos Estados Unidos não há busca: nenhuma base aberta traz, pela identificação fiscal, mais que o nome (ou, nos Estados Unidos, só as empresas listadas na SEC). Os dados são digitados.

**Tour guiado:** na primeira visita, um passo a passo ensina o caminho básico fazendo: você abre o passo Receita, cria a análise do Banco do Brasil, digita o CNPJ e usa a busca para preencher o que ela traz, segue para o passo Investimento em TI, escolhe o método e informa o gasto de TI publicado pelo banco. Feita cada ação, o tour espera o **Próximo**. Pule quando quiser e reabra em **Ajuda**, na barra lateral, que também mostra a versão.

**Empresa modelo:** um banco por país, com dados oficiais: Banco do Brasil, BBVA México, Banco Galicia, Banco de Chile, Bancolombia, Credicorp (Peru, grupo consolidado) e JPMorganChase. Aparece no passo Receita de uma análise nova e vazia, embaixo do cartão do país, e na tela vazia e no menu de **Empresas** (o do Brasil). Só o Banco do Brasil e o Bancolombia publicam o gasto de TI; nos outros, a confiança fica menor.

**Métodos** explica como cada um dos dez métodos calcula, com os parâmetros em uso (só leitura no Vezen, no CR e no FGV) e, no fim, o Personalizado, que leva à tela da lista. **Glossário** explica as siglas e os termos da ferramenta (FGV, Brasscom, CNPJ, MEI, receita líquida...), com o significado, a utilidade e o site oficial, e filtro por letra, como num dicionário; no texto, o que aparece sublinhado abre a definição. O tema escuro fica no fim da barra lateral, e o botão ao lado do nome recolhe a barra, deixando só os ícones.

## Os métodos

Toda análise chega a dois números do ano de referência (por padrão, o último ano fechado), um em cada passo: a receita líquida e o investimento anual em TI, cada um com a origem e a confiança à vista. A receita aceita um valor por ano, como o gasto real; a conta usa o do ano de referência. O método escolhido no passo Investimento em TI decide como a estimativa é feita:

| Método | De onde vêm os números | Quem muda os parâmetros |
|---|---|---|
| Vezen BR | Referências públicas (medianas internacionais por setor, gasto declarado por empresas brasileiras, balanços, FGV, Brasscom, FEBRABAN): até sete caminhos de cálculo, juntados pela precisão, com índice de confiança. É o método das análises novas | Ninguém pela tela: só uma nova versão da ferramenta, com evidência |
| CR (CR1 em uso) | Receita líquida (ou despesa empenhada, no órgão público) × percentual de investimento em TI, só CAPEX, por segmento e estado, do estudo CR1 (2026). Sem valor no estado, a média nacional do segmento. A receita, quando falta, é estimada pelos funcionários, como no Vezen | Só o administrador, com uma nova versão (CR1.1, CR2) |
| FGV | Receita líquida × Índice G do setor na 36ª Pesquisa Anual do Uso de TI da FGV: a conta da [calculadora de benchmarking da PDCA TI](https://www.pdcati.com.br/benchmarking-ti/). Gasto total de TI, seis setores; os percentuais são bem maiores que os do Vezen, uma referência alta de mercado | Ninguém pela tela: só uma nova versão da ferramenta |
| Personalizado | Receita líquida × o percentual de TI medido numa lista de empresas enviada (segmento, receita, gasto de TI e funcionários obrigatórios), por segmento e estado. Uma lista só, de um país | Você, na tela Personalizado (barra lateral) |

O CR1 mede só investimento (CAPEX); o Vezen BR e o FGV medem o gasto total de TI (CAPEX e OPEX) ou, se escolhido no passo, só o CAPEX ou só o OPEX, pela parte de investimento da FGV (32%) e da FEBRABAN nos bancos (36%).

**Confiança.** Cada número tem um índice de 0 a 100 pela incerteza dele: alta de 70, média de 40. A receita da DRE tem confiança 100; a estimada pelos funcionários, baixa. No investimento em TI, só com médias de mercado (receita e funcionários) a confiança fica perto de 50: empresas do mesmo setor gastam de metade ao dobro da média, pelos quartis publicados (Avasant, ISV Co-Sell), e o nível de alguns setores é incerto (as referências internacional e brasileira de serviços vão de 0,8% a 5,2% da receita). A equipe de TI, as adições em software e equipamentos do balanço e o gasto real medem a própria empresa e levam a confiança a alta. A explicação completa está em **Métodos**, Setores e Média ponderada. No Personalizado, um grupo (segmento e estado, segmento ou estado) tem percentual próprio com 3 empresas ou mais; senão, vale o geral da lista.

## Outros países

Cada método vale num país. A análise nova começa pela escolha do país; o passo Investimento em TI mostra só os métodos desse país:

| País | Métodos | Busca pela identificação fiscal |
|---|---|---|
| Brasil | Vezen BR, CR1, FGV e Personalizado | CNPJ: Receita Federal, CVM, IF.data, ANS e SUSEP |
| México | Vezen MX e Personalizado | Não (RFC) |
| Argentina | Vezen AR e Personalizado | Não (CUIT) |
| Chile | Vezen CL e Personalizado | RUT: nómina do SII |
| Colômbia | Vezen CO e Personalizado | NIT: RUES, Supersociedades e Superfinanciera |
| Peru | Vezen PE e Personalizado | Não (RUC) |
| Estados Unidos | Vezen US e Personalizado | Não (EIN) |

O CR1 e o FGV são estudos do Brasil; o Personalizado vale em todos os países, porque as contas são proporções e a moeda e as regiões vêm do país da análise. O Vezen MX: em pesos, com o RFC no lugar do CNPJ (sem busca, porque o RFC não tem consulta pública), termos e parâmetros mexicanos (Censos Económicos do INEGI, FIX do Banco de México, nível do gasto de TI ajustado ao mercado mexicano). Ele está explicado inteiro em **Métodos**, Vezen MX. Os outros seguem o mesmo desenho, cada um com a identificação fiscal (CUIT, RUT, NIT, RUC, EIN, com o dígito verificador conferido), a moeda, as regiões e a estatística oficial do país, e cada um tem a sua seção em **Métodos**. O nível de TI dos bancos vem do gasto observado nos bancos de cada país no Chile (7,5% da receita, CMF), na Colômbia (5,2%, CUIF) e na Argentina (5,0%, Grupo Galicia); nos outros, do Brasil ajustado pelo mercado de TI do país.

Os segmentos são os 20 oficiais da família (desde a 4.38.0), com subsegmentos, os mesmos na análise, no pedido à IA, nas listas e no Personalizado. A busca pelo CNPJ escolhe o segmento pela CNAE e, no órgão público, pela natureza jurídica e pelo nome. O CR1 e o FGV mantêm os próprios segmentos, e a tela Métodos mostra quais segmentos oficiais cada um cobre.

## Privacidade

- Os dados ficam só no navegador de quem usa, mesmo na versão publicada: não há servidor guardando nada.
- A versão publicada e o arquivo baixado guardam os dados cada um no seu canto. Para passar as análises de um para o outro, exporte um backup em **Empresas** e importe no outro.
- A internet só é usada quando você pede: a busca pelo CNPJ (BrasilAPI, com as reservas Minha Receita e OpenCNPJ, e os arquivos de receita da CVM, do IF.data, da ANS e da SUSEP publicados por este repositório), pelo RUT (os blocos da nómina do SII publicados por este repositório), pelo NIT (datos.gov.co) e a cotação de moedas (BrasilAPI).
- A base do CR que vem no arquivo tem só os parâmetros que entram na conta e quantas empresas há em cada grupo. Não tem nome, CNPJ, contato nem nenhum valor de empresa, nem o nome do arquivo ou as colunas de origem.
- Não guarde neste repositório relatórios do CRM, planilhas nem backups com dados reais. O `.gitignore` bloqueia esses arquivos.

## Onde está cada coisa

| Caminho | O que é |
|---|---|
| `index.html` | O Vezen inteiro: estilos, motor de cálculo (`<script id="motor">`) e a interface em blocos, um por tela (`ui-base`, `ui-analise`, `ui-listas`, `ui-metodos`...) |
| `tests/` | Testes do motor e da tela, com dados fictícios. Veja [tests/README.md](tests/README.md) |
| `dados/` | Arquivos que a busca lê: receitas e funcionários da CVM, receitas do IF.data, da ANS e da SUSEP (Brasil) e a nómina de empresas do SII em blocos (`dados/cl/`) |
| `tools/receitas-cvm.cjs`, `tools/receitas-ifdata.cjs`, `tools/receitas-ans.cjs`, `tools/receitas-susep.cjs`, `tools/empresas-cl.cjs` | Geram esses arquivos; tarefas do GitHub (`.github/workflows/`) rodam toda semana (CVM, IF.data, ANS, SUSEP) e todo mês (SII) |
| `tools/calibrar-rpe.cjs` | Mede a receita por funcionário dos segmentos nas companhias abertas (CVM), para a revisão anual de `rpeSeg` |
| `tools/gerar-calibracao.cjs` | Gera uma versão do CR (os parâmetros embutidos) a partir de uma planilha de empresas |
| `tools/atualizar-grin.cjs` | Troca o Grin embutido no `index.html` por outra versão publicada |
| `AGENTS.md` | Instruções para agentes de IA que forem mudar o código. O `CLAUDE.md` aponta para ele |
| `CHANGELOG.md` | Histórico de versões |

## Testes

Os testes do motor precisam só do Node.js. Os de tela usam o Chrome instalado:

```sh
npm install         # só para os testes de tela
npm test            # motor
npm run test:tela   # tela
```
