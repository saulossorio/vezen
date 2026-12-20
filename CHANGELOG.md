# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versionamento semântico.

## [4.53.0] - 2026-12-20

### Adicionado
- Grin 3.34. Na tabela de uma lista, o botão direito numa célula abre um menu: abrir a análise da empresa e copiar as células marcadas. A linha do clique fica com um fundo leve enquanto o menu está aberto.

## [4.52.4] - 2026-12-20

### Corrigido
- Grin 3.33. Depois da cópia de células, os traços da borda correm em volta do retângulo marcado, como no Excel.

## [4.52.3] - 2026-12-19

### Corrigido
- Grin 3.32. Na tabela de uma lista com várias páginas, o clique no título marca a coluna sem mudar para a última página.

## [4.52.2] - 2026-12-19

### Corrigido
- Grin 3.31, a mesma versão do Laika e do Canis. Na tabela de uma lista, as setas e Ctrl+C funcionam também depois de uma busca: o clique na célula tira o foco do campo. Com as setas, a tabela rola até a célula marcada.

## [4.52.1] - 2026-12-18

### Mudado
- Grin 3.29. As células marcadas da lista passam a ser as do Grin (`table[data-cells]`, `components/table/cells.js`): o Vezen só escreve o pé com a soma em reais e a cópia de todas as linhas filtradas (`grin:cellselect`, `grin:cellcopy`, `grin:cellrow`). Nada muda na tela.

## [4.52.0] - 2026-12-18

### Mudado
- A tabela de uma lista segue a do Laika: uma linha por empresa, com a coluna Empresa fixa à esquerda e o cabeçalho fixo. O quadro cresce até a altura da tela e depois rola por dentro, com o pé (contagem, páginas, seleção) sempre visível. Nomes longos terminam em "…", com o nome inteiro na dica. Colunas: Empresa, Setor, Cidade, Receita, Funcionários, Investimento em TI, Confiança, CNPJ e Conservadora; o nome abre a análise (sai o botão Abrir). A origem da receita fica na dica da célula.
- A ordem é escolhida no cabeçalho (o ícone ao lado do título; números do maior para o menor, textos de A a Z, o terceiro clique volta à ordem da lista; sem estimativa no fim). Sai o seletor Ordem da lista.
- A largura de cada coluna muda pela borda do título (Grin › Tabela, `data-resizable`) e fica enquanto a lista está aberta.

### Adicionado
- Células marcadas como no Excel (pedido do dono do produto, primeiro no Vezen, depois no Grin): clique, arraste ou Shift+clique para um retângulo; o título marca a coluna inteira (todas as linhas filtradas); Shift+Espaço, as linhas; Ctrl+A, tudo; setas e Shift+setas; Esc limpa. Ctrl+C copia em tabulações, com os números crus e o título da coluna quando a coluna inteira está marcada; a borda fica tracejada e um aviso diz quantas células foram copiadas. Com uma coluna de números marcada, o pé mostra a soma e a média.

## [4.51.1] - 2026-12-18

### Corrigido
- **Listas novas no Vezen BR:** a lista colada ou importada começava no CR1, um padrão herdado da 1.2.0 (quando o CR era o método padrão), nunca decidido pelo dono do produto. Agora começa no Vezen BR, o primeiro; o método continua trocável na lista. Listas já salvas mantêm o método delas.
- **Lista sem painel de resumo:** saíram os quatro indicadores (com estimativa, investimento somado, mediana, confiança) e as contagens por base da receita; a tela mostra só a lista.
- Linha sem estimativa diz o motivo do método (por exemplo, órgão público no Vezen BR: faltam gasto real, equipe de TI ou contratos), não sempre "Faltam os funcionários".

## [4.51.0] - 2026-12-18

### Alterado
- **Uma lista refeita (versão escolhida pelo dono do produto entre três):** o país vem antes (a tela do país não tem mais as abas Uma empresa e Uma lista; Uma lista só no Brasil). A entrada é um cartão com o seletor Digitar | Arquivo (antes, uma segunda barra de abas "Colar colunas"). Em Digitar: a caixa do CNPJ e a de Funcionários, com as linhas numeradas e listradas, que rolam juntas; Receita, Profissionais de TI e Gasto de TI entram pelos botões + e saem pelo ×. Cada caixa mostra quantas linhas tem. A entrada não marca erros nem mostra resumo: o resultado vem depois da busca. Buscar N empresas fica no rodapé do cartão. Pelas abas, o cabeçalho é o da análise nova, com o país ao lado do título.

## [4.50.0] - 2026-12-18

### Adicionado
- **Uma empresa ou Uma lista:** Receita e Investimento em TI abrem com as abas Uma empresa e Uma lista no alto (como no Webb), enquanto a análise não está salva. Uma lista abre a entrada da lista com a ferramenta marcada na barra lateral. Listas, no grupo Salvo, continua com as listas já estimadas e o botão Analisar uma lista.
- **Colar colunas:** a entrada da lista tem uma caixa por coluna do Excel, lado a lado: CNPJ (obrigatório), Funcionários, Receita, Profissionais de TI e Gasto de TI (do último ano fechado). A linha de cada caixa é da empresa da mesma linha da caixa do CNPJ; o cabeçalho copiado fica de fora, as caixas rolam juntas e a contagem avisa coluna com mais linhas que a do CNPJ. Números no formato do Excel (1.234.567,89, R$, 1234567.89). O CNPJ com os funcionários na mesma linha continua valendo.

### Alterado
- **Dados colados valem no lugar dos oficiais** (regra do dono do produto: vale o que a pessoa informa): funcionários colados no lugar dos da CVM, receita colada no lugar da oficial (o resumo conta "com receita informada"). O rótulo da lista passa a "Origem dos dados informados".
- Ajuda, Listas: o texto descreve a entrada nova.

## [4.49.2] - 2026-12-18

### Corrigido
- **Listas:** o resultado abre na ordem em que as empresas foram coladas ou estão no arquivo (nova opção "Ordem da lista", a primeira do seletor). Antes abria sempre por "Maior investimento", sem pedido. As outras ordens seguem no seletor.

## [4.49.1] - 2026-12-18

### Alterado
- **Logo:** troca com o Canis, pedido do dono do produto: o Vezen usa os três triângulos que eram do Canis, e o Canis (0.8.48) os quatro que eram do Vezen; na barra lateral, no ícone da aba do navegador e na boas-vindas do tour.

## [4.49.0] - 2026-12-18

### Alterado
- **Grin 3.28.** Ajuda deixa de ser um painel e vira uma página (`#/ajuda`), último item do rodapé da barra lateral, depois de Aparência. Texto de documentação com o índice à esquerda: visão geral, Receita, Investimento em TI, Resultado, Listas, Empresas, Personalizado, países, confiança, Métodos, Glossário e Sobre (tour guiado, versão, autor, Grin, Código e documentação, Limpar cache). Métodos e Glossário continuam como telas próprias, abertas daqui.
- Tour: os passos que apontavam para o painel Ajuda apontam para o item Ajuda.

## [4.48.0] - 2026-12-14

### Alterado
- **Receita e Investimento em TI são duas ferramentas.** A Receita termina em **Ver receita**, num resultado próprio (`#/analise/<id>/receita/resultado`: valor, faixa, base da conta, confiança, receita por ano, ajustes, Copiar resumo, Editar dados) com o Investimento em TI como card opcional embaixo. O Investimento em TI termina em **Ver investimento** e ganhou as etapas Empresa (a mesma da Receita) e Porte (só sem receita). Análise só de receita não calcula nem guarda investimento em TI: Empresas, Recentes, Comparação e Excel mostram "Não estimado" (ou a célula vazia).
- **Etapas:** Continuar leva à próxima etapa incompleta; com o resto completo, a ação do fim já aparece na etapa aberta (com a busca completa, Empresa → Ver receita é um clique). A análise, nova ou salva, abre na primeira etapa incompleta. Sai a caixa da estimativa da receita. A estimativa da receita só é obrigatória quando a receita em uso não é a oficial.
- **Campo que falta** (âmbar tracejado) só depois de tocado: ao sair do campo ou no Continuar, como o Grin valida. O nome vazio segue a mesma regra, em âmbar.
- **Início** com o cabeçalho das outras telas, os cards Receita e Investimento em TI (sempre uma análise nova) e Recentes (a análise não salva e até 5 salvas).
- **Rascunho:** a análise não salva fica no navegador (`vezen.rascunho`) e volta ao recarregar, na mesma etapa. Endereço desconhecido ou análise inexistente abre o Início (nunca Empresas); rota antiga vira o endereço novo também ao abrir a página. Sai o aviso do navegador ao fechar.
- **Selo de fonte** (Grin 3.25): um botão por fonte em cada etapa ("via Receita Federal", "via CVM", "via IF.data", "via ANS", "via SUSEP", "via SII", "via RUES", "via Supersociedades", "via Superfinanciera"), com o popover do que é a fonte, os campos preenchidos, a data da consulta ou o ano do documento e o link do registro oficial. No campo, só um ponto. Sai o link solto do documento embaixo da receita.
- **Cartão:** a receita mostra o valor, a faixa (fora a oficial), a base da conta ("Pelos funcionários (1.000) e o segmento Comércio", "Valor informado · Palpite" ou o selo "DRE 2025 · CVM") e a confiança; saem "Estimada pela ferramenta", a escada da origem, o ano e Detalhes. O investimento mostra o valor, a faixa, a parte da receita (link ao resultado da receita), a confiança (a frase na dica), o alerta crítico como link ao campo, o método com o que estimar e Como aumentar a confiança, com Pesquisar com IA no fim; saem a régua, o resumo Geral/Conservadora, o ano e Copiar resumo. No celular, o cartão preso embaixo fica só com o valor, a confiança e o método.
- **Cabeçalho:** o título acompanha o nome digitado; ao lado, o país e o ano de referência (que inclui o ano salvo, mesmo antigo); ações só ⋮ (com Pesquisar com IA e Copiar resumo) e Salvar. A barra lateral mostra também a análise não salva; Receita e Investimento em TI começam uma análise nova quando a aberta está salva e sem alterações.
- **Resultado do investimento:** o método como texto e botão (sem escolher de novo) e sem o ano; a receita com o link Ver receita.
- **Empresas:** estado vazio "Sem empresas salvas" / "As análises salvas aparecem aqui."; sem "Analisar uma lista" no cabeçalho e sem o aviso de revisão de dados (fica em Métodos); a linha abre no resultado da última ferramenta. **Listas › Analisar uma lista:** trilha de navegação, Buscar no cabeçalho, sem barra de etapas, sem aviso prévio e sem "Nenhum CNPJ colado.". **Personalizado:** texto do cabeçalho numa frase. **Métodos:** sem o botão Testes de aceitação no cabeçalho.
- **Busca:** não sobrescreve o que a pessoa digitou (só preenche o vazio ou o que ela mesma preencheu); uma consulta por vez, com a lupa ocupada (spinner do Grin), e a resposta de um CNPJ trocado durante a consulta é descartada (também na busca do Chile e da Colômbia); receita oficial de ANS, SUSEP e IF.data sempre líquida (antes, com "Faturamento bruto" marcado, era reduzida); sai o registro de início de atividade e capital social.
- **Números:** "1,000.50" (Estados Unidos e México), símbolos US$, MX$, COL$, S/ e "millones", "mil millones", "M" e "MM" são lidos; o campo mostra até 4 casas.
- Um nome por origem em toda a tela (Oficial, Estimativa de terceiros, Palpite, Estimativa). Ajuda da receita fora do Brasil sem o texto do México; câmbio do grupo com a moeda do país (antes "pesos" nos Estados Unidos).
- Ajuda na ordem das outras ferramentas: Tour, Métodos, Glossário, Código e documentação, Limpar cache (sem segunda linha) e a assinatura.
- Movimento: troca de tela e de etapa pelo `Grin.swapView` (o cabeçalho fica parado); valor do cartão que muda marcado com `Grin.markChanged`, selos que chegam com `Grin.appear`.
- Tour: segue o fluxo novo (Ver receita, o card Investimento em TI) e não depende mais do ano do calendário.
- Análises antigas sem ano de referência recebem o ano da receita (ou o ano antes da criação), para não mudarem de ano sozinhas.
- Interface: siglas dos países alinhadas, título que quebra a linha (sem reticências a 768 px), ponto âmbar também no Gasto de TI real, "Sem dado?" da altura de Adicionar ano, Setor e lugar em até duas linhas na tabela de Empresas, o gasto real pendente sem mudar de tamanho.

### Removido
- Código sem uso: importação antiga do Personalizado (`#arq-base`, `lerBaseNova`, `secaoBaseNova`), `calMinhaAntiga`, `seletorModo`, `escadaReceita`, `caixaReceitaEst`, `estadoAtual`, `chipEstado`, `secao`, `campoGrupo`, `avisoManutencao`, as ações `voltar-metodo`, `pers-editar`, `digital-alta` e `cartao-abrir`, e o CSS que só eles usavam (`.estado`, `.modo-op`, `.escada-rec`, `.calc-caixa`, `.dica-acao`, `.cal-form`, `.vazio-cal`, `.lat-dados`, `.lembrete`...). Sobreposições ao Grin: a regra da lupa de 24 px, o `aria-busy` próprio, `.segmented { flex-wrap }` e o título com reticências.

### Grin
- Grin 3.26, a mesma versão do Laika. O verificador de tom é o do Grin (`tools/check-tone.cjs`; `tools/checar-tom.cjs` fica como o nome chamado pelo gancho de pre-commit) e recusa também "estimada pela ferramenta" e "só para comparação"; o texto enviado à IA fica entre os marcadores `tom-ia`.

### Testes
- Novos: rascunho que volta ao recarregar (Receita e TI), rota desconhecida e análise inexistente no Início, selo de fonte com o popover, fluxo só de receita até o resultado e "Não estimado" em Empresas e no Excel, busca que não sobrescreve o digitado e corrida da busca, tour com o relógio em 2027, folga igual da lupa nas duas densidades, números no formato de cada país.

## [4.47.0] - 2026-12-14

### Alterado
- **Junção dos caminhos (GLS).** E1 e E2 dividem o erro do setor: a covariância entra na junção (ρ = σE1/σE2), no lugar de ρ = 0,5. Equipe de TI e gasto pela equipe dividem o erro do número de profissionais. Caminho com peso negativo sai e a conta é refeita.
- **Teste de coerência.** O máximo entre σF e a dispersão dos caminhos sai. Um teste χ² a 99% verifica se os caminhos concordam; só quando falha, a faixa abre até 2 vezes e, com três caminhos ou mais, o caminho isolado perde peso (t de Student, ν = 4).
- **Verificação dos dados antes da junção.** Receita contra funcionários (mais de 5,8 vezes fora da receita por funcionário do segmento), profissionais de TI contra funcionários e adições contra receita. O dado suspeito continua na conta; o caminho dele perde precisão na medida do excesso, e o resultado diz qual é o dado.
- **Confiança** = 100 × probabilidade de o valor real ficar a ±50% do central, entre 1 e 100. O resultado lista o que baixa a confiança.
- **Gasto de TI do ano** muito fora da faixa de 99% do modelo de mercado: só o excesso entra na incerteza; o valor continua o informado.
- **Avisos de consistência** em cada campo, com o fato e o número (por exemplo, mais profissionais de TI que funcionários, usuários acima de 1,2 vez os funcionários, salário abaixo do mínimo, gasto de TI maior que a receita do ano, ano futuro ou inválido, participação acima de 100%). Correções que antes eram silenciosas agora avisam. Salário mínimo dos 7 países com fonte.
- Aviso de receita fora da faixa estimada na faixa de 99%.
- Intensidade digital automática média em todos os setores (antes, alta em Tecnologia e startups, contada duas vezes). Adições acima de 15% da receita deixam de servir de piso. Incertezas somadas em quadratura. Texto do caminho por usuários com o custo por usuário usado na conta. Estados Unidos com o nível internacional do setor.
- Métodos reescrito com a junção, o teste de coerência e a confiança.

### Casos de aceitação (valores novos)
| Caso | Item | Antes | Agora |
|---|---|---|---|
| A | F | 9,59 mi | 9,46 mi |
| A | P10 / P90 | 4,50 / 20,44 mi | 4,28 / 20,88 mi |
| A | Confiança | 53 | 49 |
| B | P10 / P90 | 763 / 11.406 | 939 / 9.272 |
| B | Confiança | 13 | 35 |
| C | F | 92,95 mi | 92,67 mi |
| C | P10 / P90 | 68,60 / 124,49 mi | 80,79 / 106,30 mi |
| C | Confiança | 84 | 100 |
| D | Receita estimada | 763,63 mi | 767,90 mi |
| D | F | 11,03 mi | 11,05 mi |
| D | Confiança | 40 | 42 |
| E | F | 11,87 mi | 9,68 mi |
| E | Conservadora (P25) | 7,90 mi | 6,25 mi |
| E | Confiança | 52 | 47 |
| F | Confiança | 0 | 24 |

E cai 19% porque, com receita oficial, o caminho pelos usuários (que repete a receita estimada pelos funcionários) perde peso de 43% para 15%.

## [4.46.0] - 2026-12-13

### Alterado
- **Uma etapa por vez.** Cada passo mostra só a etapa aberta, com Voltar e Continuar. Saem as etapas feitas empilhadas, a lista das etapas seguintes, Concluir e Pular as opcionais. A ação do passo (Investimento em TI, Ver resultado) fica no pé da última etapa obrigatória. A troca de etapa usa a transição do Grin (grin-slide-in, para a direita ao avançar e para a esquerda ao voltar), sem rolagem animada. Etapa X de N conta só as obrigatórias.
- **Método escolhido uma vez.** Sai a etapa Método do passo Investimento em TI. O método se troca num menu no cartão do resultado, com o valor de cada um; CAPEX, OPEX ou os dois ficam no mesmo cartão.
- **Valor da busca alterado à mão** perde o selo da base e a origem Oficial.
- Usuários de computador e salário da equipe de TI vazios usam o padrão e não aparecem como dado que falta. O padrão do salário aparece no campo.
- Textos da tela revistos: saem explicações do cálculo, avisos prévios e frases de confirmação. Avisos com o fato e o número.
- Transições de tela com as durações do Grin (320 ms).

### Corrigido
- Botão de busca dentro do campo do documento com a mesma folga nos quatro lados.
- Ícones alinhados ao texto (receita estimada, link da DRE, cartões de Métodos, celular). O ícone do link da DRE com a cor do link.
- Valores e faixas sem quebra no meio. Siglas das fontes sem minúscula.

### Removido
- Lembrete de backup na tela Empresas e menções a backup nos avisos e no apagar dados.
- Aviso do custo da equipe contra a fatia Equipe interna: a fatia sai do próprio resultado.
- Início de atividade e capital social abaixo do CNPJ.
- Botões repetidos do passo seguinte no cartão do resultado.

## [4.45.0] - 2026-12-13

### Alterado
- **Sem barra de passos.** Receita e Investimento em TI são ferramentas separadas: saem os passos 1, 2 e 3 embaixo do título e a linha de dados da empresa (situação, segmento, local, CNPJ, data de gravação, campos que faltam). O país fica ao lado do título.
- **Busca pelo documento sem textos longos.** Sai o aviso prévio da etapa Empresa. Cada campo preenchido mostra a base de onde veio no selo (via Receita Federal, via CVM, via SII, via RUES, via Supersociedades). A mensagem abaixo do documento aparece só quando a busca falha.
- **Receita oficial sem aviso de faixa.** A receita da CVM, do Banco Central, da ANS ou da SUSEP não recebe mais o aviso de fora da faixa estimada pelos funcionários.
- Aba do navegador só com o nome, Vezen, como Laika, Webb e Canis.

- **Limpar cache apaga tudo** o que o Vezen guardou neste navegador, inclusive empresas, listas e a lista do Personalizado, com confirmação quando há dados salvos. Grin 3.24, a mesma versão do Laika.

### Adicionado
- Funcionários entram na conta como digitados; com a receita mais de 10 vezes acima ou abaixo da estimada por eles, o campo mostra uma advertência.

## [4.44.0] - 2026-12-10

### Adicionado
- **Lista a partir dos CNPJs.** Em Listas, Analisar uma lista abre em duas abas, Colar CNPJs e Arquivo. Na primeira, os CNPJs vão um por linha, com ou sem máscara (os zeros do começo cortados pelo Excel voltam); um número depois do CNPJ, como numa segunda coluna copiada do Excel, são os funcionários. Repetidos e linhas sem CNPJ válido ficam de fora, com a contagem antes da busca. Até 500 CNPJs por busca.
- Cada CNPJ é buscado como na análise de uma empresa: a ficha da Receita Federal (BrasilAPI, com Minha Receita e OpenCNPJ de reserva) dá nome, estado, município, natureza e segmento; a receita oficial vem da CVM, do IF.data, da ANS ou da SUSEP, e os funcionários do Formulário de Referência da CVM. Três consultas ao mesmo tempo, com barra de progresso e Cancelar.
- Na lista de CNPJs, cada linha diz a base da receita (oficial com a base, ou estimada) e a situação quando a empresa não está ativa; um resumo conta as empresas com receita oficial, as estimadas pelos funcionários, as sem base para estimar e os CNPJs não encontrados. Os funcionários podem ser digitados na própria tabela, e a estimativa sai na hora. Sem receita oficial e sem funcionários, a empresa fica sem estimativa: nenhum número é inventado.
- Excel e CSV das listas com a coluna Situação; na lista de CNPJs, a origem da receita diz a base (por exemplo, Oficial (CVM)).

### Removido
- **Parquet.** O formato não se edita, então não serve para listas nem bases com colunas pedidas. Sai dos arquivos aceitos em Listas e no Personalizado, junto com o leitor embutido e o verbete do glossário.

## [4.43.1] - 2026-12-10

### Removido
- Código sem uso do Personalizado anterior à 4.38.0: o formulário de empresa digitada, os percentuais digitados por setor e estado, as tabelas de empresas da calibração antiga e as ações deles. Nenhuma tela os mostrava. Com eles sai o seletor de estado que listava os estados dos sete países juntos. Os dados antigos continuam lidos para o aviso de formato anterior e a exportação.

## [4.43.0] - 2026-12-09

### Alterado
- **País no cabeçalho.** Na análise não salva, o país sai do cartão no alto do passo Receita e passa a um botão pequeno no cabeçalho, ao lado da situação; ele abre o mapa numa janela, com o país atual marcado. A troca guarda o que já foi digitado; saem o estado, o município e o documento.
- **País lembrado.** O país escolhido fica guardado neste navegador: as análises novas seguintes já começam nele, sem o mapa. O tour continua pedindo o mapa.
- **Ver empresa modelo** passa ao menu Mais ações da análise nova.
- **Rodapé do passo só com as etapas fechadas.** Com uma etapa aberta, o Salvar e o botão do passo seguinte no fim do formulário não aparecem: a ação é o Continuar da etapa, e a etapa cabe na tela sem rolagem.
- Tour guiado: passo novo, Concluir o investimento, antes do Resultado.

## [4.42.0] - 2026-12-09

### Adicionado
- **Início, como no Webb** (`#/inicio`, pedido do dono do produto): a tela de opções do Grin, com o nome, uma linha sobre a ferramenta e um card por passo da escada, Receita e Investimento em TI, cada um levando à mesma entrada da barra lateral. É a primeira tela, e o logo da barra lateral leva a ela (antes abria uma análise nova).

## [4.41.1] - 2026-12-09

### Alterado
- **Hierarquia das ações: um botão principal (verde) por vez.** Com uma etapa aberta, é o Continuar dela; com todas fechadas, o botão do passo seguinte no fim do formulário (Investimento em TI, Ver resultado). O Salvar do cabeçalho e o botão do cartão da receita ficam secundários nos passos Receita e Investimento em TI; no Resultado, o Salvar volta a ser o principal.

## [4.41.0] - 2026-12-09

### Alterado
- **Etapas dentro de cada passo, uma aberta por vez.** O passo Receita (Empresa, Receita, Estimativa da receita e, nas subsidiárias, Receita global do grupo) e o passo Investimento em TI (Método, Gasto de TI conhecido, Equipe de TI, Usuários de computador e Ajustes do perfil) deixam de mostrar todas as seções de uma vez. Só a etapa em uso fica aberta, com "Etapa N de M"; Continuar passa à seguinte quando a etapa está preenchida ou com o motivo da falta (o aviso diz o que falta e o cursor vai ao campo). As etapas feitas viram uma linha com o resumo e Editar; as que faltam não aparecem, e uma linha diz quais vêm.
- **Opcionais por último:** Receita global do grupo e Ajustes do perfil (intensidade digital, TI na matriz), com o selo Opcional e o botão Pular as opcionais.
- **Transições:** a etapa nova surge com a entrada do Grin e a tela desce até ela; com menos animação pedida, troca direto.
- Análise nova abre na primeira etapa; análise salva reabre na primeira etapa incompleta ou, completa, com todas fechadas. Como aumentar a confiança e Faltam N campos abrem a etapa do campo.
- Tour guiado com os Continuar das etapas.

### Adicionado
- Teste `tela-etapas`; `tests/etapas.cjs` abre a etapa de um campo nos outros testes de tela.

## [4.40.0] - 2026-12-09

### Adicionado
- **Situação da empresa antes de qualquer número.** A busca pelo CNPJ junta a situação na Receita Federal (ativa, suspensa, inapta, baixada, nula, com a data), a situação especial, o nome ("em recuperação judicial", "massa falida") e a situação do emissor na CVM (a Receita quase nunca registra a recuperação judicial); vale a pior. O selo fica no cabeçalho da análise e na lista de Empresas, e uma empresa que não opera normalmente ganha um aviso no alto do passo Receita: vermelho para baixada, nula, falência e liquidação; amarelo para suspensa, inapta, recuperação judicial e paralisada. Na Colômbia, a matrícula no RUES e o nome (em liquidação, em reorganização). O Excel das empresas ganha a coluna Situação.
- `tools/situacao-cvm.cjs` (o método do Webb, com script e arquivo próprios do Vezen) gera `dados/situacao-cvm.json` na tarefa semanal que já existia.

## [4.39.0] - 2026-12-09

### Alterado
- **A análise virou uma escada de passos: Receita, Investimento em TI e Resultado.** Sai Dados financeiros da barra lateral; no lugar, a escada, na ordem em que se faz: **Receita** e **Investimento em TI**. Cada item abre o passo da análise aberta ou, sem análise aberta, começa uma nova pelo país. Os passos aparecem embaixo do cabeçalho (componente de passos do Grin), com o atual e os já feitos marcados, e cada formulário termina com o botão do passo seguinte.
- **Passo Receita.** A empresa (a busca pelo CNPJ preenche a identificação e a receita oficial), a receita publicada por ano e, sem ela, a estimativa pelos funcionários. O cartão mostra só a receita líquida do ano de referência, com a confiança dela (a mesma escala do investimento: a DRE dá 100, a estimativa pelos funcionários fica baixa) e a escada da origem: busca oficial, valor informado ou estimativa, com o degrau em uso marcado. O país fica num cartão no alto, com Trocar país, enquanto a análise não é salva.
- **Passo Investimento em TI.** O método é escolhido aqui, em cartões, e depois numa seção do próprio passo, com o valor de cada método para a empresa. Os dados de TI vêm do mais confiável ao menos: gasto de TI conhecido, equipe de TI e uso de tecnologia. Nos métodos por tabela (CR1, FGV, Personalizado), o passo mostra o percentual que a análise usa. O cartão mostra o investimento e quanto ele é da receita do passo anterior.
- **O que estimar: CAPEX e OPEX, só CAPEX ou só OPEX.** No Vezen BR e no FGV, pela parte de investimento da FGV (32%) e da FEBRABAN nos bancos (36%). O CR1 é só CAPEX, o Personalizado é o tipo da lista e o Vezen dos outros países fica no total, sem fonte local para separar. Os nomes passam a ser Investimento em TI (CAPEX e OPEX), (CAPEX) e (OPEX), também no Personalizado.
- **Confiança do Vezen BR revista.** Com receita e funcionários, a confiança ficava sempre perto de 40 ou abaixo, porque cada média de mercado levava uma incerteza fixa, chutada, e a equipe de TI e o balanço eram tratados como mais uma média correlacionada. Agora:
  - a incerteza dos caminhos de mercado de cada setor junta a variação entre empresas do mesmo setor (0,60, pelos quartis publicados do gasto de TI ÷ receita: Avasant e ISV Co-Sell) e a dúvida sobre o nível do setor, pela distância entre a referência internacional e a brasileira. Bancos, tecnologia, comércio e indústria ficam mais precisos; serviços, com referências de 0,8% a 5,2% da receita, continua incerto, e o resultado diz isso;
  - só os dois caminhos de mercado (receita e usuários) erram juntos; equipe de TI, adições do balanço e gasto real medem a própria empresa e entram como independentes, e por isso sobem a confiança;
  - uma empresa típica com receita e funcionários oficiais fica com confiança média, perto de 53; com a equipe de TI, perto de 60; com as adições do balanço, quase alta; com o gasto real, alta;
  - o CR1, o FGV e o Personalizado com menos de 10 empresas usam a mesma variação entre empresas no lugar do 0,5 fixo (o CR1 e o FGV com receita oficial passam de 61 para 52).
- **Receita por funcionário medida nas companhias abertas.** Oito segmentos ganham a receita por funcionário medida em 329 companhias abertas (receita da DFP ÷ empregados do Formulário de Referência da CVM): Utility (energia, cerca de 5 vezes a da indústria), Finanças, Trânsito, Comércio, Saúde, Indústria Leve e Têxtil; Saneamento e Alimentos ficam com a da linha. O gasto por usuário do segmento acompanha. `tools/calibrar-rpe.cjs` refaz a medida todo ano.
- **Casos de aceitação A a E** com os valores da revisão (por exemplo, o caso A passa de confiança 36 para 53, e o C de 90 para 84, com a faixa um pouco maior pela distância entre o gasto real e as médias).
- Empresas: coluna Receita líquida, com a origem; o Excel ganha a confiança da receita e o tipo do investimento.
- Tour guiado na ordem da escada: Receita pela barra lateral, país, CNPJ, receita e funcionários; Investimento em TI pelo botão do formulário, método e gasto real; Resultado.

### Adicionado
- **Busca pelo CNPJ com mais fontes**, do estudo de APIs do Webb (cada uma com script e arquivo do próprio Vezen):
  - reservas da Receita Federal: Minha Receita e OpenCNPJ, quando a BrasilAPI falha (a mensagem diz a base usada);
  - funcionários das companhias abertas, do Formulário de Referência da CVM, com o selo via CVM;
  - receita das operadoras de planos de saúde (ANS, receitas com operações de assistência à saúde) e prêmios das seguradoras (SUSEP, SES), com selo e link, quando a CVM e o IF.data não têm a empresa.
  A tarefa semanal que já atualizava a CVM e o IF.data passa a rodar também `tools/receitas-ans.cjs` e `tools/receitas-susep.cjs`, e avisa quando uma fonte falha.
- Métodos: a incerteza dos caminhos de mercado por setor (Setores), a correlação só entre E1 e E2 (Média ponderada), a receita por funcionário dos segmentos e a receita oficial pela busca, base por base (Receita); Atualização dos dados com os funcionários, a ANS, a SUSEP, a receita por funcionário dos segmentos e a variação entre empresas.
- Glossário: DFP, Formulário de Referência e SES.
- Teste `motor-confianca`.

### Removido
- A tela de opções Dados financeiros (`#/financeiro` abre o passo Receita).

## [4.38.0] - 2026-12-08

### Adicionado
- **Segmentos oficiais.** Os 20 segmentos da família, cada um com subsegmentos, trocam os 15 de antes em toda a ferramenta: análise, pedido à IA, listas e Personalizado. O campo Segmento mostra um grupo por segmento e os subsegmentos dentro.
- **Segmento pelo CNPJ.** A busca escolhe segmento e subsegmento pela atividade (CNAE, ou CIIU na Colômbia) e, no órgão público, pela natureza jurídica (Legislativo, Judiciário, prefeituras) e pelo nome (tribunais de contas, Ministério Público, defensorias).
- **Personalizado com tela própria.** Item na barra lateral. Uma lista de empresas de um país (segmento, receita líquida, gasto de TI e funcionários obrigatórios; estado, cidade, ano, nome e país opcionais) dá os percentuais por segmento e estado. O envio confere o país (pela coluna País), o tipo do gasto (CAPEX, OPEX ou total), os segmentos fora da lista oficial (com sugestão) e mostra a prévia. A lista em uso mostra os percentuais, as atípicas e o que ficou fora da conta, com Excel e planilha modelo.
- **Métodos.** O CR1 e o FGV mostram quais segmentos oficiais cada segmento deles cobre.

### Alterado
- **Personalizado.** Um grupo tem percentual próprio com 3 empresas (antes 5); sem isso, cai para o segmento, o estado e o geral da lista. Valores muito fora do padrão ficam na conta, marcados. A receita que falta sai da receita por funcionário da lista. Saem os percentuais digitados, as empresas uma a uma e a caixa “Usar esta empresa no Personalizado”; os dados nesse formato podem ser baixados em Excel ou descartados.
- **CR1.** Os textos não citam mais o nome da autora do estudo.
- As análises salvas passam aos segmentos novos sozinhas, sem mudar o valor das estimativas do Vezen, do CR1 e do FGV. As do Personalizado usam a lista enviada; sem lista do país, ficam com o Vezen do país.

## [4.37.2] - 2026-12-06

### Alterado
- **Nova análise.** Sai o Voltar do cabeçalho. Para mudar o país, o botão Trocar país fica dentro do cartão do país, como no Webb.

## [4.37.1] - 2026-12-06

### Alterado
- **Grin 3.23.** Dados financeiros passa a usar a tela de opções do Grin (a mesma do início do Webb), sem CSS próprio.

## [4.37.0] - 2026-12-06

### Adicionado
- **Dados financeiros.** Novo item no alto da barra lateral. A tela, no centro, oferece dois caminhos: Empresa (abre Nova análise, com o mapa) e Lista (abre Analisar uma lista).

### Alterado
- **Barra lateral.** Listas volta a ser um item próprio, abaixo de Empresas, no grupo Salvo. Exportar sai da barra lateral: fica nas telas Empresas (Baixar Excel e menu Mais) e Listas (botão Exportar, com Excel e backup).

## [4.36.2] - 2026-12-06

### Alterado
- **Grin 3.22.** Limpar cache avisa a ferramenta antes de recarregar (evento para dados de exemplo). O Vezen não tem dados de exemplo: nada muda nos dados salvos.

## [4.36.1] - 2026-12-06

### Alterado
- **Grin 3.21.** O logo da barra lateral (Nova análise) reage ao mouse como um botão.

## [4.36.0] - 2026-12-06

### Alterado
- **Barra lateral reorganizada.** O logo do Vezen abre uma análise nova (sai o botão Nova análise da barra). Acima de Empresas, o título Salvo; Listas fica dentro de Empresas, junto da análise aberta. Métodos e Glossário passam para o menu Ajuda. Saem da barra o aviso "Sem backup exportado" e o botão Apagar dados (Ajuda > Limpar cache cuida da cópia da página; os dados salvos continuam no Exportar).

## [4.35.7] - 2026-12-06
### Alterado
- Grin 3.19 → 3.20: barras de rolagem finas, em cinza de baixo contraste e sem trilho. O cartão do resultado deixa de pedir a barra própria (`scrollbar-width: thin`) e usa a do Grin.

## [4.35.6] - 2026-12-05

### Adicionado
- **Ajuda > Limpar cache (Grin 3.19).** Apaga a cópia da página guardada pelo navegador e recarrega; as análises salvas ficam.

## [4.35.5] - 2026-12-05

### Alterado
- **Grin 3.18, a mesma versão do Laika e do Canis.** Diálogos e gavetas do Grin fecham com movimento.

## [4.35.4] - 2026-12-05

### Alterado
- **Grin 3.17, a mesma versão do Laika e do Canis.** Nível de saúde Observação por extenso. A tela do Vezen não muda.

## [4.35.3] - 2026-12-05

### Alterado
- **Grin 3.16, a mesma versão do Laika e do Canis.** Nível de saúde Obs e indicadores da linha à esquerda do nome. A tela do Vezen não muda.

## [4.35.2] - 2026-12-05

### Alterado
- **Grin 3.15, a mesma versão do Laika e do Canis.** As regras novas do Grin (Colunas só com ícone, sem escopo fixo de status, bloqueio sempre em vermelho, sem códigos internos na tela) já valem no Vezen. A tela não muda.

## [4.35.1] - 2026-12-04

### Alterado
- **Grin 3.14, a mesma versão do Laika.** Traz os componentes novos do Grin (campo de data, campo com máscara, filtro por campo, indicador de saúde, opção Criar no combobox e o script da tabela, que só atua nas tabelas com `data-sortable` ou `data-resizable`). A tela do Vezen não muda.

## [4.35.0] - 2026-12-01

### Corrigido
- **Grin 3.8, a mesma versão do Laika.** Janelas Aparência e Ajuda, menus e etiquetas saem animados (antes sumiam de uma vez). Nas tabelas, a célula com avatar e duas linhas cabe na linha: avatar menor, linha com respiro e segunda linha em cinza.

### Alterado
- **Empresas sem empresas volta a ser um estado vazio igual ao de Listas** (ícone, uma frase, Nova análise e Ver empresa modelo), como pedido, no lugar dos cards de início da 4.34.0. A escolha do país e do método fica só em Nova análise.

## [4.34.0] - 2026-12-01

### Alterado
- **Grin 3.6, a mesma versão do Laika.** Mais espaço em todas as telas: margens de 48 px em cima e 56 px dos lados, título em 32 px, barra lateral com mais respiro em cima.
- **Tela inicial com cards de início.** Sem empresas, Empresas mostra a descrição da ferramenta e três cards: Nova análise, Analisar uma lista e Ver empresa modelo, no lugar do estado vazio.

## [4.33.0] - 2026-12-01

### Alterado
- **Grin 3.4, a mesma versão do Laika.** A área de soltar a planilha em Listas segue o novo upload: formatos no título, uma linha de apoio e o botão separado.
- **Fonte de cada valor nas letras dos métodos.** Nos métodos dos outros países, o salário de TI, o custo do empregador, a parte de equipe, a parte de investimento e os crescimentos mostram a fonte embaixo (por exemplo, US$ 10.000 = BLS, OEWS maio de 2025, média anual de US$ 120.080 ÷ 12).
- **Tabela das letras sem quebra palavra por palavra.** A coluna do valor quebra em linhas quando o texto é longo, em vez de espremer a descrição.
- **Um só Voltar na escolha do método.** Sai o botão Trocar país; o Voltar do cabeçalho volta ao mapa quando há país escolhido, e às empresas quando não há. O título fica a 24px do cartão do país, como nas outras telas.
- **Estados vazios curtos.** Empresas e Listas: título, uma frase e os botões, sem os três passos.

## [4.32.0] - 2026-12-01

### Adicionado
- **Aviso de revisão dos dados.** Na data de revisão de um dado com ano (`rev` em `MANUTENCAO`), a tela Empresas mostra um aviso com os dados vencidos e o link para Métodos › Atualização dos dados. Cada dado com revisão marcada tem "Copiar instruções": os passos da revisão, com os termos de busca no código, prontos para quem mantém o Vezen ou para um agente de IA. Os valores não são corrigidos pela inflação de forma automática.

### Alterado
- **Regra de tom mais estrita.** O verificador recusa qualquer "ainda" e "empresas suas"; 15 textos reescritos ("Sem backup exportado", "Sem dados", "A análise não foi salva e será perdida").

## [4.31.0] - 2026-12-01

### Alterado
- **Grin 3.3, a mesma versão do Laika.**
- **Regra dura de tom.** `tools/checar-tom.cjs` confere todos os textos da tela e falha com segunda pessoa, ordens, "ainda", "dá para" e exclamação; roda no começo do `npm test` e está no AGENTS.md. Os últimos textos fora da regra foram reescritos ("Sem dados cadastrados", "Empresas ou percentuais são informados em Métodos", "Comparação de 2 a 4 empresas").

## [4.30.0] - 2026-12-01

### Alterado
- **Grin 3.2, a mesma versão do Laika.**
- **Tom dos textos, na ferramenta inteira.** Avisos, validações, mensagens da busca pelo CNPJ, cartão do resultado, pendências, câmbio, listas e Métodos deixam de dar ordens ("Confira", "Informe", "Preencha", "Digite", "Use", "Arraste") e passam a dizer o que falta ou o que acontece, por exemplo "Falta a receita líquida", "Os valores podem ser corrigidos" e "A estimativa precisa da receita, dos funcionários ou de um gasto real". Os títulos da escolha viram "País da empresa" e "Método". O texto enviado à IA continua com instruções para a IA, e o quadro de ação do tour continua dizendo o gesto do exercício.

## [4.29.0] - 2026-12-01

### Alterado
- **Grin 3.1, a mesma versão do Laika.**
- **Sai "Mais sobre a empresa".** Os campos da seção (vagas de TI, grupo econômico e os extras por natureza e setor) eram só registro e não mudavam o valor. O que já estava salvo continua nos dados.
- **Título da análise parado.** O título mostra o nome da empresa salva; antes de salvar fica "Nova análise" e não acompanha a digitação do nome.
- **Análise sem salvar fora da barra lateral.** A análise aberta só aparece embaixo de Empresas depois de salva.
- **Mais espaço no cabeçalho da análise** entre os botões e a linha de dados da empresa.

### Corrigido
- **Nome trocado pela busca do CNPJ.** Atualizar o CNPJ não troca mais um nome já escrito. Sem nome, a busca usa a razão social quando o nome fantasia é genérico, como "Direção geral", "Matriz" ou "Sede" (o Banco do Brasil vinha como "DIRECAO GERAL").

## [4.28.1] - 2026-12-01

### Corrigido
- **Tom dos textos.** Estados vazios de Empresas, Listas e Comparação reescritos em tom impessoal ("Sem empresas analisadas", "Sem listas importadas"), sem "ainda", sem segunda pessoa e sem ordens. Em toda a tela saem "você", "suas empresas", "seus dados" e "dá para": por exemplo "a receita precisa ser informada", "percentuais informados", "empresas cadastradas" e "A exclusão não pode ser desfeita". O texto enviado à IA continua falando com a IA.

## [4.28.0] - 2026-12-01

### Adicionado
- **Apagar dados, na barra lateral.** Aparece abaixo de Exportar quando há empresas ou listas guardadas. Abre uma confirmação que diz o que sai (empresas, listas, parâmetros e dados do Personalizado), avisa se há alterações sem backup e oferece Cancelar, Exportar backup e Apagar dados. Depois de apagar, o navegador fica sem os dados do Vezen e a tela volta para Empresas. Tema, aparência e o aviso do tour ficam.

## [4.27.0] - 2026-12-01

### Adicionado
- **Atualização dos dados, na tela Métodos.** Uma seção nova diz, para cada dado, onde é usado, de que ano é, como se atualiza e quando é a próxima revisão. Quatro grupos: atualizados sozinhos (CVM, IF.data, SII do Chile, BrasilAPI), revisão anual (câmbio de fim de ano, FGV, CR1, FEBRABAN, salários de TI, nível por setor, crescimento da economia, Techaisle, salários dos outros países, Estados Unidos, municípios), os que mudam quando a lei ou o censo muda, e os que não envelhecem (fórmulas e suposições iniciais). Passada a data de revisão, o dado aparece como "Revisar agora".
- **Busca na tela Métodos.** Campo no topo do índice: mostra só as seções com todas as palavras digitadas, sem acento nem maiúscula, e esconde do índice as que não aparecem.

## [4.26.0] - 2026-12-01

### Alterado
- **Grin 3.0, a mesma versão do Laika.** Densidade compacta como padrão: controles de 32 px e texto de 14 px. A confortável continua no painel Aparência. Títulos das telas com 24 px.
- **Cabeçalho da análise parado.** O título e os botões ficam na primeira linha, e os dados da empresa (setor, lugar, identificação fiscal) numa linha só embaixo, na largura toda. Preencher o CNPJ, buscar os dados ou mudar o nome não move os botões nem o resto da tela. Nome longo e segmento longo terminam em reticências.
- **Sai "Não salva".** O cabeçalho e o rodapé do formulário não mostram mais o estado de uma análise sem gravar; o botão Salvar já indica se há o que salvar. Depois de salvar, a linha de dados mostra "Salva em" com a data.

## [4.25.0] - 2026-11-29

### Alterado
- **Ajuda volta a ser a janelinha da barra lateral**, só com o Tour guiado e a versão. Sai a tela Ajuda da 4.24.0.
- **Empresas sem empresas é um estado vazio, como Listas.** Diz o que é uma análise, os três passos e oferece Nova análise e Ver empresa modelo; a escolha do país e do método fica só em Nova análise, e as duas telas deixam de parecer iguais. A empresa modelo de cada país fica embaixo dos métodos do país, em Nova análise.

## [4.24.0] - 2026-11-29

### Alterado
- **Ajuda é uma tela.** Sai a janelinha; Ajuda abre uma tela como as outras (`#/ajuda`), com o caminho em seis passos (país, método, dados, resultado, listas e dados guardados), o botão do tour guiado e a versão. Sem os atalhos para Métodos e Glossário, que já estão na barra lateral.

### Corrigido
- **Celular: links do rodapé fecham a gaveta.** Métodos, Glossário e Ajuda trocam de tela e fecham a barra lateral, como os itens do menu principal.

## [4.23.0] - 2026-11-29

### Alterado
- **Métodos e Glossário no rodapé da barra lateral.** São consulta, não trabalho do dia a dia: saem do menu principal (que fica com Empresas e Listas) e vão para o rodapé, no estilo pequeno de Ajuda, Tema e Aparência, logo acima deles. O passo do tour aponta o novo lugar.

## [4.22.0] - 2026-11-29

### Alterado
- **Escolha do país cabe na tela.** Cada país vira uma linha baixa com a sigla, o nome e quantos métodos tem (os nomes dos métodos ficam no tooltip e no leitor de tela); o mapa se limita à altura da janela. Numa janela de 1320×740 a tela inteira aparece sem rolar. No celular, o mapa fica menor.

## [4.21.0] - 2026-11-29

### Adicionado
- **Empresa modelo no Chile e no Peru.** Banco de Chile (ingressos operacionais de 2025 CL$ 3.026.043 mi e 11.156 empregados, Financial Management Review 4Q25) e Credicorp (margem financeira mais outras receitas de 2025, S/ 21.537,8 mi, e 51.005 empregados, grupo consolidado; o BCP sozinho não aparece no documento). Agora os sete países têm empresa modelo.

## [4.20.0] - 2026-11-29

### Adicionado
- **Empresa modelo por país.** Além do Banco do Brasil: BBVA México (ingresos totales MX$ 294.654 mi e 44.718 empregados, press release do 4T25), Bancolombia (receita de 2025 pelo CUIF, COL$ 23,45 bilhões; 23.447 empregados, Informe de gestión 2025; investimento em tecnologia de COL$ 786 mil milhões em 2025, carta do presidente), Banco Galicia (ingresso operacional líquido AR$ 4.305.952 mi em moeda constante e 6.302 empregados, 6-K do 4T25) e JPMorganChase (receita gerenciada US$ 185,6 bi e mais de 320.000 empregados, carta aos acionistas de 2025). Cada uma abre pelo link Ver empresa modelo na escolha do método do país, com as fontes na nota da análise. Chile e Peru ainda sem empresa modelo.

## [4.19.0] - 2026-11-29

### Adicionado
- **Ajuda com Como funciona.** O painel Ajuda explica o caminho em três passos (país e método, dados, resultado) e leva ao tour, a Métodos e ao Glossário.

### Alterado
- **Tour com os países.** O passo País diz o que o país define (métodos, moeda, regiões e busca); um passo novo, País escolhido, mostra o cartão do país e o Trocar país e diz quais métodos há em cada país. O passo Método pede o Vezen BR.

## [4.18.0] - 2026-11-29

### Adicionado
- **Métodos por país na documentação.** A visão geral de Métodos abre com uma tabela dos sete países: métodos, identificação fiscal, o que a busca consulta e moeda.

### Alterado
- **Escolha do método.** O cartão do país vem primeiro; o título “Escolha o método” fica logo acima dos métodos.
- **Tour.** A boas-vindas diz que o Vezen vale em sete países das Américas, não só para empresas brasileiras.

## [4.17.1] - 2026-11-29

### Alterado
- **Menos texto na receita.** Embaixo do campo fica só o link para o documento (por exemplo, “DRE de 2025”), sem repetir a fonte, que já está no selo. A dica de qual linha do balanço usar nos bancos só aparece com o campo vazio, e a linha “Receita líquida de …” só aparece quando a conta mudou o valor digitado (bruta para líquida, meses, outro ano).
- **Países em ordem alfabética** na escolha do país e nas listas de estados.

### Corrigido
- **Ir ao campo a partir do Resultado** espera a aba Dados terminar de entrar antes de pôr o foco.

## [4.17.0] - 2026-11-29

### Alterado
- **Transição em fundido, da direita para a esquerda.** Ao trocar de tela ou de passo, o conteúdo velho se apaga indo um pouco para a esquerda enquanto o novo aparece vindo da direita, ao mesmo tempo (0,45 s). O título da tela e a barra lateral ficam parados. Sai o mapa que encolhia até o cartão do país e a entrada dos cartões um a um. Sem View Transitions no navegador, só a entrada do conteúdo novo.

### Corrigido
- **Rolagem lateral durante a entrada.** A área principal corta o que passa da borda (`overflow-x: clip`).

## [4.16.1] - 2026-11-29

### Documentação
- **README atualizado.** Vale para os sete países; a análise nova começa pelo país (mapa ou lista) e depois o método; tabela de métodos e de busca por país; busca da Colômbia com a Superfinanciera para bancos; países sem busca e por quê; empresa modelo só no Brasil; nível de TI dos bancos por país; arquivos de `dados/` e as tarefas que os atualizam.

## [4.16.0] - 2026-11-29

### Alterado
- **Transições suaves.** Trocar de tela, escolher o país, trocar de país, escolher o método e voltar aos métodos usam View Transitions: a tela velha some enquanto a nova aparece, e o mapa grande dos países encolhe até o mapa pequeno do cartão (e volta). Os cartões de países e de métodos entram um depois do outro. Com menos animação pedida no sistema, tudo troca direto.

### Corrigido
- **Barra lateral piscava a cada troca.** Os nomes dos itens repetiam a entrada (grin-fade) toda vez que a tela era redesenhada; agora a barra só é redesenhada quando muda.
- **Clique rápido durante a troca de tela.** Um segundo endereço pedido enquanto a tela trocava era ignorado; agora a tela segue para o último.

## [4.15.0] - 2026-11-29

### Alterado
- **País escolhido no mapa.** A escolha do país mostra a lista e um mapa das Américas (Natural Earth 1:110m, domínio público); o país sob o mouse acende nos dois, e o clique no mapa ou na lista escolhe. Nos métodos, o país fica num cartão com o mapa pequeno marcando o país e o botão Trocar país (antes, Outro país). O passo País do tour aponta o Brasil no mapa.
- **Empresa modelo só no Brasil.** O link Ver empresa modelo (Banco do Brasil) some quando o país escolhido é outro.

## [4.14.0] - 2026-11-29

### Alterado
- **Análise nova começa pelo país.** Primeiro os sete países, cada um com os métodos que valem nele; depois só os métodos do país escolhido (o Vezen do país primeiro, o Personalizado por último), com o país no título e o botão Outro país. Sai o filtro por país com os dez métodos juntos. O tour ganhou o passo País.

## [4.13.0] - 2026-11-29

### Adicionado
- **Receita dos bancos pelo NIT (Vezen CO).** Bancos, corporações financeiras, financeiras e cooperativas financeiras trazem a receita do balanço na Superfinanciera (CUIF): juros recebidos menos juros pagos, mais valorização, câmbio, derivativos e comissões. Selo via Superfinanciera. Bancolombia 2025: COL$ 23,4 bilhões.

### Alterado
- **Nível de TI dos bancos calibrado no Chile, na Colômbia e na Argentina.** Antes era o do Brasil ajustado pelo mercado de TI do país; agora vem do gasto observado nos bancos de cada país, somada a equipe de TI (36% do gasto): Chile 7,5% da receita (CMF, 4,79% ÷ 0,64), Colômbia 5,2% (CUIF, 3,33% ÷ 0,64), Argentina 5,0% (Grupo Galicia, piso de 5% a 7%).

### Corrigido
- **Vezen AR, outros setores.** A receita por funcionário de “outros” incluía a seção K (finanças) do IVA. Sem ela: AR$ 204,6 mi (antes 211,3 mi).

## [4.12.0] - 2026-11-29

### Adicionado
- **Busca pelo RUT (Vezen CL).** A lupa no campo RUT preenche nome, região, segmento, natureza e funcionários pela nómina de empresas personas jurídicas do SII (ano comercial 2025, cerca de 526.000 empresas ativas), com o selo via RUT, e mostra a faixa de vendas. A nómina é compilada todo mês por uma tarefa do GitHub (`tools/empresas-cl.cjs`) em blocos de 10.000 RUTs, e o navegador baixa só o bloco do RUT buscado.

## [4.11.0] - 2026-11-29

### Adicionado
- **Busca pelo NIT (Vezen CO).** A lupa no campo NIT preenche o nome e o segmento (RUES), o departamento (Supersociedades ou câmara de comércio), a natureza quando a forma jurídica a diz, e a receita dos anos publicados na Supersociedades, o consolidado quando existe. Cada campo leva o selo via NIT, e a receita, via Supersociedades. Bancos e seguradoras ficam sem receita: prestam contas à Superfinanciera.

### Alterado
- **Natureza e setor pelo CNPJ entram direto.** Não há mais “Usar sugestão”: a busca preenche os dois, com o selo via CNPJ, como o nome e o estado.
- **Grupo econômico pelo CNPJ.** Com o campo vazio, a busca o preenche com o primeiro sócio que é empresa, com o selo via CNPJ; os outros sócios-empresa ficam listados embaixo.

## [4.10.2] - 2026-11-29

### Adicionado
- **Vezen US, seguros.** Receita por funcionário de seguradoras e corretoras: US$ 1,114 mi (Census Bureau, SUSB 2022, NAICS 524). Antes era preciso digitar a receita. Bancos continuam sem valor, porque a receita do Census para eles é a de juros brutos.

## [4.10.1] - 2026-11-29

### Corrigido
- **Vezen CL, outros setores.** A receita por funcionário de “outros” incluía as vendas do rubro financeiro no SII, que não são receita econômica (cerca de 21 vezes os ingressos dos bancos, 27% de todas as vendas). Sem esse rubro, passa de CL$ 214,1 mi para CL$ 159,9 mi por funcionário em tempo integral.

## [4.10.0] - 2026-11-29

### Adicionado
- **Vezen AR, CL, CO, PE e US.** Um método para cada país novo (Argentina, Chile, Colômbia, Peru e Estados Unidos), com o desenho do Vezen MX: as mesmas fórmulas, com os parâmetros, as fontes, a moeda e os termos do país. O nível do gasto de TI é o do Brasil ajustado pelo tamanho do mercado de TI de cada país (IDC, gasto de TI ÷ PIB): Argentina 0,40, Chile 0,67, Colômbia 0,70, Peru 0,52 e Estados Unidos 1,00, contra 0,69 no Brasil. A receita por funcionário vem da estatística oficial (ARCA e SIPA; SII; DANE; INEI; Census Bureau), o custo do empregador e o salário de TI de fontes de cada país, e o câmbio de fim de ano do banco central ou do supervisor. Cada país tem a identificação fiscal com o dígito verificador conferido (CUIT, RUT, NIT, RUC; no EIN, o formato), as suas regiões e a sua seção em Métodos, com as fontes e os limites. Parâmetros sem fonte local aparecem como aproximados.
- **Personalizado em todos os países.** O cartão mostra “Todos os países”.
- **Glossário.** As siglas dos cinco países (ARCA, SII, DANE, INEI, SUSB e outras).

### Alterado
- **Escolha do método.** O filtro por país tem os sete países. Ajudas, câmbio, pedido à IA e resumo usam a identificação fiscal, a taxa de câmbio e as unidades do país da análise.

## [4.9.0] - 2026-11-29

### Removido
- **Campo Tecnologias.** A lista de tecnologias que a empresa usa saiu de “Mais sobre a empresa”, com as dicas que vinham dela. Era só registro, não mudava o valor e é um dado que não se confirma com segurança. Análises salvas guardam o que já estava marcado, mas a tela não mostra mais.

## [4.8.0] - 2026-11-26

### Alterado
- **Painel Ajuda (Grin 2.55, a mesma versão do Laika).** O botão Tour guiado da barra lateral virou o botão Ajuda, que abre um painel com o Tour guiado e, no fim, a versão do Vezen, o autor e a versão do Grin. A assinatura saiu do fim de Empresas, Métodos e Glossário. O último passo do tour aponta para Ajuda.

## [4.7.0] - 2026-11-26

### Alterado
- **Filtro por país na escolha do método.** A lista com rótulo deu lugar a um controle segmentado do Grin (Todos, Brasil, México), na mesma linha do título: a escolha ocupa uma linha a menos. Trocar o país não redesenha a tela: os cartões de outro país saem e os do país escolhido entram, com as durações do Grin (sem animação para quem pede menos movimento).
- **País de cada método mais visível.** O selo do país, no pé do cartão, tem o ícone de globo e o texto na cor principal.
- Saíram do filtro os países sem método (Argentina, Chile, Colômbia, Estados Unidos e Peru).

## [4.6.1] - 2026-11-26

### Corrigido
- **México sem termos do Brasil.** O campo de câmbio da receita global não mostra mais "Buscar PTAX" no México (a busca é só do Banco Central do Brasil e traria reais por dólar); a dica diz "o FIX da tabela". A ajuda do setor não cita o CNPJ, a da despesa de TI do setor público fala de Cuenta Pública, Transparencia Presupuestaria e das etapas mexicanas (devengada, comprometida, aprovada), e "Onde a TI é gerida" oferece "No México".
- **"Como entra na conta"** na ajuda dos campos leva, no México, à seção do Vezen MX em Métodos, e não à do Vezen BR.
- README e instruções para agentes: cinco métodos, e o México com o Vezen MX e o Personalizado.

## [4.6.0] - 2026-11-26

### Alterado
- **Nomes sem "Método":** Vezen BR, Vezen MX, CR1, FGV e Personalizado, em todas as telas, na documentação e no glossário.
- **Personalizado no Brasil e no México.** O cartão mostra os dois países. As contas são proporções (gasto de TI ÷ receita), sem moeda: na análise, o campo País, no topo do formulário, define a moeda e a lista de estados e cidades. Os formulários de empresas e de percentuais oferecem os estados dos dois países, e a leitura de planilhas reconhece os estados mexicanos.
- **Como aumentar a confiança** não sugere mais o gasto de TI da empresa: é justamente o que a análise quer estimar. As sugestões ficam entre receita, funcionários, profissionais de TI e, nas listadas, adições. O caso de aceitação C deixa de esperar o gasto de TI nas sugestões.
- Avisos que mandam usar o Vezen dizem o do país da análise (Vezen BR ou Vezen MX).

## [4.5.0] - 2026-11-26

### Alterado
- **O país vem do método.** Saiu o campo País da análise. Na escolha do método, cada cartão mostra o país em que o método vale, e um filtro mostra os métodos de um país. Argentina, Chile, Colômbia, Estados Unidos e Peru aparecem no filtro como "em breve", desabilitados.
- **Método Vezen México**, um método próprio, revisto do começo: termos do México (estado de resultados, ingresos, RFC, devengado), sem faturamento bruto, sem enquadramento e sem a opção só CAPEX (a parte de investimento não tem fonte mexicana). Porte pelas quatro faixas de pessoas do Censo Económico (receita por pessoa de 0,23 a 1,03 da das unidades com 51 ou mais), sem as faixas da pesquisa da FGV; parte de investimento de 20% (entre 13% e 32% das referências), com incerteza maior; fontes próprias. Resumo, pedido à IA e origem do dado com os documentos do México.
- Métodos: o grupo "Método Vezen México" explica o método inteiro sem depender do Método Vezen do Brasil (fórmula completa, receita, caminhos, ajustes, incerteza e confiança, parâmetros por setor, fontes, câmbio e limites). A Visão geral mostra os cinco métodos com o país.
- **Segmentos numa lista só.** A análise, o pedido à IA e os métodos usam a mesma lista de segmentos; cada um aponta a linha do Método Vezen, o segmento do estudo do CR1 e o setor da FGV. Saíram os campos de segmento próprios do CR1 e do FGV. Novos segmentos: Agronegócio, Óleo, gás e mineração, Energia, água e saneamento e Construção (no Método Vezen, a linha da indústria). No órgão público, o segmento é Administração pública, Justiça e segurança pública ou PRODs. Análises salvas passam o segmento antigo para a lista nova.
- Glossário: BIVA e IMMEX.

## [4.4.0] - 2026-11-26

### Adicionado
- **México.** Cada análise tem o campo País. No México vale só o Método Vezen, com parâmetros mexicanos, em pesos (MX$):
  - % da receita gasto com TI: o do Brasil × 0,50 ÷ 0,69. Os dois fatores comparam o gasto de TI de cada país com o PIB (IDC, Black Book do 1º trimestre de 2026, pela ABES; PIB de 2025 do FMI). Bancos: 4,7%.
  - Receita por funcionário: INEGI, Censos Económicos 2024 (ano 2023), nas unidades com 51 ou mais pessoas, levada ao ano de referência a 5% ao ano. Gasto por usuário pela mesma regra do Brasil (% × receita por funcionário ÷ usuários).
  - Receita sem desconto de impostos sobre vendas (no México o IVA já fica fora); custo total da equipe 1,4 vez o salário; salário médio de TI MX$ 16,5 mil (Cidade do México MX$ 20 mil); gasto de TI cresce 4% ao ano; câmbio pelo FIX do Banco de México; etapa devengada como a liquidada.
  - Mais incerteza no caminho pela receita e no por usuários: sem empresas mexicanas com gasto conhecido, a confiança fica mais baixa.
  - RFC no lugar do CNPJ, com conferência do formato e da data, sem busca (o RFC não tem consulta pública); estados mexicanos; sem enquadramento.
- Métodos: grupo "Outros países" com a seção México (nível, parâmetros por setor, outros parâmetros, câmbio e o que não existe no México). Glossário: INEGI, Censos Económicos, DENUE, SCIAN, RFC, IMSS, INFONAVIT, FIX, DOF, IDC, FMI, IVA, BMV, CNBV e CNAE.
- Testes `motor-paises` e `tela-paises`.

### Alterado
- Lista de empresas, comparação e Excel mostram cada empresa na sua moeda. O Excel ganhou as colunas País e Moeda; com empresas de outro país, os valores saem sem o formato de reais. A comparação de empresas de países diferentes mostra só a tabela.
- O Método Personalizado usa só empresas do Brasil.

## [4.3.24] - 2026-11-25

### Corrigido
- Grin 2.54, a mesma versão do Laika. No tour, quando a ação abre algo por cima do alvo, o destaque some em vez de atravessar o que abriu.

## [4.3.23] - 2026-11-25

### Alterado
- Grin 2.53, a mesma versão do Laika. O tour começa com a janela de boas-vindas do Grin, com o logo: o que o Vezen faz e a oferta do tour com o Banco do Brasil.
- `tools/atualizar-grin.cjs` avisa quando um documento não cita a versão nova.

## [4.3.22] - 2026-11-25

### Adicionado
- `tools/atualizar-grin.cjs`: troca o Grin embutido por outra versão publicada, atualiza a versão nos documentos e confere as fontes.
- `AGENTS.md`: seção “Grin” (o Grin decide primeiro, Vezen e Laika na mesma versão, perguntar antes de ir além do pedido, como atualizar) e, ao terminar uma mudança, versão nova, documentos junto, push e conferência no site antes de dizer “publicado”, com a tela conferida em 1366, 925 e 375 px.

## [4.3.21] - 2026-11-25

### Alterado
- Grin 2.51, a mesma versão do Laika.

## [4.3.20] - 2026-11-25

### Alterado
- Grin 2.50, a mesma versão do Laika. No celular, o cartão do tour não cobre mais um alvo no pé da tela.
- Documentação: README, `AGENTS.md` e `docs/migracao-grin.md` descrevem a busca pelo CNPJ (só no clique, lupa verde, mensagens), o tour que ensina a busca e espera o Próximo, o campo que falta em âmbar tracejado, os indicadores sem ajuste próprio e a tela inicial sem preencher o espaço livre.

## [4.3.19] - 2026-11-25

### Alterado
- Grin 2.49, a mesma versão do Laika. A tela inicial continua sem preencher o espaço livre.

## [4.3.18] - 2026-11-25

### Alterado
- Empresas: saiu a frase "Os dados ficam só neste navegador." do cabeçalho; com empresas salvas, fica só a contagem.

## [4.3.17] - 2026-11-25

### Alterado
- Tour: ensina a busca pelo CNPJ em vez de pedir para digitar o que ela preenche. A pessoa digita o CNPJ do Banco do Brasil, clica na lupa verde, vê o que veio (nome, estado, município e receita, com o selo via CNPJ), usa a sugestão de natureza e setor e confere a receita. Funcionários continua à mão, e a origem do dado é ensinada nele. Se a busca falha, os passos pedem o preenchimento à mão.

## [4.3.16] - 2026-11-25

### Alterado
- Grin 2.48. No tour, feita a ação do passo, o cartão não avança sozinho: mostra "Feito. Clique em Próximo para continuar." e libera Próximo.

## [4.3.15] - 2026-11-25

### Alterado
- CNPJ: os campos só são preenchidos quando a pessoa clica na lupa. A lupa fica discreta até o CNPJ estar completo e válido; aí fica verde (botão primário só com ícone, o nome no tooltip), sem cobrir o número.
- A busca diz o que preencheu, e avisa quando a Receita não achou o CNPJ, quando não houve conexão ou quando só parte dos dados veio. O tour ganhou o passo "Preenchimento pelo CNPJ", com os campos que podem ser preenchidos.

## [4.3.14] - 2026-11-25

### Alterado
- Grin 2.47, a mesma versão do Laika.

## [4.3.13] - 2026-11-25

### Alterado
- Grin 2.46, a mesma versão do Laika.

## [4.3.12] - 2026-11-25

### Alterado
- Grin 2.45, a mesma versão do Laika.

## [4.3.11] - 2026-11-25

### Alterado
- Grin 2.44, a mesma versão do Laika.

## [4.3.10] - 2026-11-24

### Alterado
- Grin 2.43. O tour guiado passa a ser o `startTour` do Grin, que ganhou os passos que esperam a pessoa agir (clique no alvo ou tarefa feita), os cliques segurados fora do recorte e a folha no celular. O Vezen guarda só os passos e a lembrança de que o tour foi visto; o código e o CSS próprios do tour saíram.
- Indicadores da lista seguem o `.stat` do Grin, sem tamanhos próprios. O valor fica numa linha e diminui com a largura do card.

## [4.3.9] - 2026-11-24

### Alterado
- Campo que entra na conta e está vazio, sem motivo, fica âmbar com borda tracejada, como o `data-state="missing"` do Grin, em vez de vermelho. O dado que falta não é erro: salvar e copiar o resumo continuam liberados. O mesmo vale para o quadro do resumo e para o aviso "Faltam N campos" no topo. Vermelho fica só para erro, como o nome vazio.

## [4.3.8] - 2026-11-24

### Alterado
- Grin 2.42, a mesma versão do Laika.

## [4.3.7] - 2026-11-24

### Alterado
- Grin 2.41, a mesma versão do Laika.

## [4.3.6] - 2026-11-24

### Alterado
- Grin 2.40. A barra de empresas marcadas (Empresas e lista) é a `.bulk-bar` do Grin, no pé da lista, e não empurra mais a tabela. Excluir usa `.btn.xs.danger`.
- "Descartar alterações" usa `.btn.danger` do Grin. Sai a classe própria `.perigo`; os botões de remover das tabelas ficam com o estilo normal.
- O texto das células das tabelas volta à cor do Grin.

## [4.3.5] - 2026-11-24

### Alterado
- Grin 2.39, a mesma versão do Laika.

## [4.3.4] - 2026-11-24

### Alterado
- Grin 2.38. Listas vazia: "Analisar uma lista" fica só no estado vazio, sem repetir no cabeçalho.
- A escolha do método (Empresas vazia e Nova análise) deixa de usar `.empty-state`: é uma tela de escolha com `.action-card`. Em Nova análise, os cards passam a usar a largura da página, alinhados ao título, como em Empresas, e o título vira "Escolha o método".

## [4.3.3] - 2026-11-24

### Alterado
- Estados vazios (Listas, Comparar e Resultado sem dados) com o ícone do `.empty-state` do Grin, como no Laika.

## [4.3.2] - 2026-11-24

### Alterado
- Grin 2.37.
- Diálogos pela regra do modal do Grin: cabeçalho com o título e o botão Fechar, como no Laika. Antes o título ficava dentro do texto e não havia Fechar. O foco começa no primeiro campo ou em Cancelar.

## [4.3.1] - 2026-11-24

### Alterado
- Grin 2.35. As ações do cabeçalho ficam alinhadas pelo topo com o título em todas as telas. Antes, em Listas e nas outras telas, ficavam embaixo, e só em Empresas ficavam em cima.
- Campos, listas e botões com a altura do Grin: 44 px no modo confortável e 36 px no compacto, pelo painel Aparência. Antes o Vezen fixava 40 px.
- Avisos rápidos com o toast do Grin, com ícone e botão de fechar, como no Laika. Os avisos de problema usam o tom de atenção.
- Correção: uma regra `.ok` do Vezen pintava de verde o texto dos componentes do Grin com o tom ok, como o toast. Agora vale só para os elementos do Vezen.

## [4.3.0] - 2026-11-24

### Alterado
- Grin 2.32.
- Barra lateral do Grin: o `sidebar.js` recolhe, expande e abre o drawer no celular, e guarda a escolha. Saíram a casca própria, a barra do topo no celular e o menu próprio. No celular, a barra vira drawer a partir de 760 px, como no Grin (antes 960 px). Recolhida, a barra tem 72 px, a largura do Grin.
- "Nova análise" usa `.sidebar-action`, a ação principal da barra lateral do Grin.
- O botão de tema é o do Grin (`data-theme-toggle`).
- As dicas usam o tooltip do Grin (`data-tooltip`).
- Ícones: os de interface vêm do Grin. Antes o Vezen tinha 79 desenhos próprios, alguns diferentes dos do Grin e do Laika, como a lua do tema escuro. Os próprios que ficaram (setor, governo, nuvem, servidor e outros conceitos do Vezen) são desenhos do Lucide, o mesmo estilo do Grin.
- O Tour guiado usa o ícone de mapa, como no Grin.
- Logo em `.app-logo-mark`, com o espaço de 16 px do Grin embaixo (antes 12 px). A assinatura tem 20 px de espaço em cima e embaixo, como no Laika.

### Removido
- Com a barra recolhida, a análise aberta não aparece mais como ícone. O Grin esconde os subitens na barra recolhida.

## [4.2.3] - 2026-11-21

### Alterado
- Método Personalizado sem dados: volta a ser clicável e mostra "Sem dados ainda · Adicionar dados". No resultado detalhado, escolher o método leva à análise, onde estão os campos dele. A versão 4.2.2 o deixava desabilitado.
- Resultado detalhado, Dados usados: o rótulo é texto corrido, e um termo do glossário como "Gasto de TI" não se divide mais em colunas. A origem e o detalhe ficam na mesma linha. Os cartões se distribuem como o `.stat-grid` do Grin, sem um cartão sozinho numa linha.
- Resultado detalhado, Ajustes pelo perfil: o fator e o efeito (por exemplo "× 1,17 +17%") ficam na mesma linha, numa coluna de largura fixa.
- Resultado no celular: a origem de um dado (por exemplo "Terceiros") quebra dentro do cartão e não cria rolagem lateral.
- Gráficos do resultado: a largura desconta o índice lateral, e os gráficos não são mais reduzidos com texto menor. A projeção tem espaço para os valores do eixo e mostra só o valor de cada ano. A taxa, igual em todos os anos, aparece embaixo do gráfico.

## [4.2.2] - 2026-11-21

### Alterado
- Resultado detalhado: o índice "Nesta página" marca a seção que está no topo da tela, como o índice do Grin, e acompanha a rolagem e os cliques.
- Contas dos caminhos numa linha só. Os rótulos longos quebram dentro do próprio termo. No celular a conta continua quebrando em várias linhas.
- Resultado detalhado: o Método Personalizado sem dados fica desabilitado e não pode ser clicado, porque ali não há formulário para preencher os dados. Na análise ele continua clicável e abre os campos dele.

## [4.2.1] - 2026-11-21

### Alterado
- Grin 2.27. A tela inicial volta a ter o cabeçalho no mesmo lugar das outras telas, com as mesmas margens. Os quatro métodos ficam numa linha, na largura da página. A coluna centralizada da 4.2.0 mudava a posição do título ao passar para outra tela.
- Resultado detalhado: os números (receita, geral, conservadora, parte da receita, caminhos e projeção) ficam embaixo da régua, na coluna do valor. Antes ficavam embaixo do cartão inteiro, e a coluna do valor ficava vazia ao lado do painel de confiança e métodos.

## [4.2.0] - 2026-11-21

### Alterado
- Grin 2.26. Empresas sem nenhuma empresa usa o padrão Tela inicial do Grin, como o Laika. O conteúdo fica numa coluna centralizada de 680 px, no centro vertical da janela, os quatro métodos ficam em duas colunas e a assinatura fica no fim, na mesma largura. Com empresas, a tela continua sendo a lista.

## [4.1.2] - 2026-11-21

### Alterado
- Grin 2.25. Em Empresas, Métodos e Glossário a tela ocupa pelo menos a altura da janela. Com pouco conteúdo, a assinatura fica no fim da janela. Com mais conteúdo, fica depois dele e rola junto.

## [4.1.1] - 2026-11-21

### Alterado
- Grin 2.23. A assinatura aparece só em Empresas, a tela inicial, e na documentação (Métodos e Glossário). Fica logo depois do conteúdo e rola com ele. Saiu das telas de trabalho (análise, listas e testes).

## [4.1.0] - 2026-11-21

### Adicionado
- **Painel Aparência do Grin** no pé da barra lateral, logo abaixo do botão de tema, com tema, alto contraste, densidade e tamanho da fonte. O tema escolhido ali e o do botão ficam sempre iguais.
- **Assinatura** no fim de cada tela: "Vezen 4.1.0 · por Saúl Ossorio", com a versão do Grin usada.

### Alterado
- **Grin 2.22.** O botão de recolher a barra lateral passa a ser o do Grin, redondo na borda da barra, e a barra recolhida tem a largura do Grin (72 px).
- Corrigido o tema: o Grin 2.20 apagava o tema escolhido no Vezen ao carregar e a tela seguia o tema do sistema.

### Não mudou
- Cálculos, parâmetros, dados salvos no navegador, importação e exportação de arquivos e textos das telas.

## [4.0.1] - 2026-11-21

### Alterado
- **Grin 2.20.** O Grin embutido passa da 2.19 para a 2.20, que corrige os problemas encontrados na migração. Saem os dois ajustes que o Vezen fazia por conta própria: a linha entre as etapas horizontais e a proteção para eventos disparados no próprio `document`.

### Não mudou
- Cálculos, parâmetros, dados salvos no navegador, importação e exportação de arquivos, textos e telas. Todos os testes de motor e de tela passam como na 4.0.0.

## [4.0.0] - 2026-11-21

### Alterado
- **Design system Grin 2.19.** A interface inteira passa a usar o Grin, copiado da release v2.19 e embutido no `index.html`: fontes Geist e Geist Mono no lugar da Public Sans, tokens semânticos de cor nos temas claro e escuro, com alto contraste, e os componentes do Grin (barra lateral, botões, campos, tabelas, menus, popovers, diálogo, selos, avisos, cartões, abas, etapas, glossário e tour).
- Fórmulas da tela Métodos em Geist Mono, com as letras em itálico na cor da marca.
- Abas Dados e Resultado no formato das abas do Grin, sem ficar presas no topo.
- Tabela de equivalências entre as classes antigas e as do Grin, e as decisões da migração, em `docs/migracao-grin.md`.

### Não mudou
- Cálculos, parâmetros, dados salvos no navegador, importação e exportação de arquivos e textos das telas.

## [3.9.3] - 2026-11-20

### Alterado
- **Marca**: estrela de quatro pontas feita de quatro triângulos equiláteros, na cor do tema (também no ícone da aba).
- **Versão** num selo ao lado do nome Vezen, no topo do menu.

## [3.9.2] - 2026-11-20

### Alterado
- Versão do Vezen à vista no rodapé do menu lateral.

### Corrigido
- Nova análise pela tela de Empresas abria rolada até o nome da empresa: o foco no nome não rola mais a página.

## [3.9.1] - 2026-11-20

### Corrigido
- Escolher o método abre a análise do topo; o cursor vai ao percentual só quando o Personalizado ainda não tem dados (senão, ao nome da empresa).

## [3.9.0] - 2026-11-20

### Alterado
- **Personalizado**: na análise, a seção “Dados do Método Personalizado” vem primeiro, sempre aberta, com os percentuais prontos para editar. Sem nenhum percentual nem empresas suficientes, o resto do formulário fica bloqueado. O cartão do Personalizado na escolha do método abre a análise direto, e o método pode ser escolhido sem dados.
- Formulário dos percentuais: colunas alinhadas, “Adicionar linha” separado dos botões, “Remover percentuais” no lugar de “Voltar às empresas”.

## [3.8.3] - 2026-11-20

### Alterado
- **Personalizado na análise**: seção “Dados do Método Personalizado” no formulário e botão “Editar percentuais e empresas” no cartão do método, para ver e mudar os percentuais e as empresas sem sair da análise.

## [3.8.2] - 2026-11-20

### Corrigido
- Alinhamento da seta em “só registro” e do ícone dos avisos dentro da caixa da receita.

## [3.8.1] - 2026-11-20

### Alterado
- Estado da análise nova: “Não salva”.

## [3.8.0] - 2026-11-20

### Alterado
- **Método Personalizado**: os percentuais informados são por setor e estado (linhas setor × estado, com “todos” para o resto; vale a linha mais específica). O cartão do método, sem dados, abre ali mesmo as empresas, a planilha e os percentuais; com os percentuais salvos, a análise abre no método e mostra o percentual em uso.
- **Gasto de TI real** no formato da receita: a primeira linha já vem com o ano de referência, valor e período (o valor de menos de 12 meses é levado ao ano). O campo separado do gasto declarado saiu; o valor salvo nele vira a linha do ano de referência.
- **Análise nova** tem o botão Voltar, que volta à escolha do método; a escolha do método volta para Empresas.
- **Cartões dos métodos** sem o selo do que medem; **tour** com textos curtos.

## [3.7.2] - 2026-11-20

### Alterado
- **Cartões dos métodos** com texto curto e sem termos técnicos.
- **Personalizado sem dados**: o percentual da receita gasto com TI é informado no próprio cartão, que abre a análise com ele.
- **Tela vazia de Empresas**: embaixo dos métodos, só o link da empresa modelo.

## [3.7.1] - 2026-11-20

### Alterado
- **Tela vazia de Empresas** mostra os quatro métodos, com o que cada um mede; o cartão abre a análise já com o método. Lista, backup e empresa modelo ficam como links embaixo.

### Corrigido
- **Dados salvos que não abrem** não são mais apagados: o texto original fica guardado no navegador (`estimador-ti.v1.ilegivel`) e um aviso aparece no topo.

## [3.7.0] - 2026-11-20

### Adicionado
- **Escolha do método explicada.** Cada cartão mostra o que o método mede (gasto total, só CAPEX ou os dois) e uma frase sobre a conta e a fonte.

### Alterado
- **Personalizado sem dados:** o cartão leva para Métodos, Seus dados, onde se cadastram as empresas ou os percentuais, em vez de ficar desativado.
- **Tela vazia de Empresas:** só o link da empresa modelo; o tour fica na barra lateral.

## [3.6.1] - 2026-11-20

### Alterado
- **Tour reescrito em tom impessoal:** o primeiro passo diz o que o Vezen é (ferramenta para estimar dados financeiros de empresas no Brasil); sem saudação, exclamação, adjetivos nem a quantidade de passos no texto.

## [3.6.0] - 2026-11-20

### Adicionado
- **Receita pelo IF.data.** A busca do CNPJ traz a receita dos bancos, cooperativas e financeiras que não publicam DFP na CVM, do balanço no IF.data do Banco Central (três últimos anos fechados): resultado da intermediação financeira, já depois da perda esperada com crédito, mais tarifas e serviços, junho mais dezembro. A líder de um conglomerado prudencial leva a receita do conglomerado; as outras instituições, a individual. Selo “via IF.data” e link para o IF.data. A CVM continua na frente quando tem a empresa.
- **Tarefa semanal** gera também `dados/receitas-ifdata.json` (`tools/receitas-ifdata.cjs`).

## [3.5.0] - 2026-11-19

### Adicionado
- **Método FGV**, o quarto método: a conta exata da [calculadora de benchmarking de TI da PDCA TI](https://www.pdcati.com.br/benchmarking-ti/) (Gustavo de Castro Rafael), receita líquida × Índice G do setor na 36ª Pesquisa Anual do Uso de TI da FGVcia (2025). Gasto total de TI. Seis setores, como na calculadora: Agro 5%, Indústria 5,5%, Serviços 14,5%, Comércio 4,8%, Financeiro 21% e Geral 10%; o CAPU de cada setor aparece só para comparar. Campo “Setor (FGV)”; sem escolha, vale o mais próximo do setor da ferramenta, e sem setor, Geral. Não vale para órgão público. Em Métodos, “Fórmula e fonte”, com os links da calculadora e da pesquisa, e “Parâmetros em uso”; no glossário, Método FGV e PDCA TI.

### Alterado
- **Métodos por tabela** (CR1 e FGV) usam o mesmo motor: cada tabela diz o campo do segmento, o segmento de cada setor, a linha do setor para estimar a receita e se mede só CAPEX.
- **Escolha do método** com quatro opções.

## [3.4.1] - 2026-11-19

### Adicionado
- **Índice G e CAPU na documentação.** Em Métodos, Caminhos: de onde vêm as fórmulas dos dois primeiros caminhos (os indicadores da Pesquisa Anual do Uso de TI da FGV), por que somam CAPEX e OPEX e por que o nível dos percentuais não vem da FGV. Índice G no glossário; o CAPU ganha a origem.
- **Índice G no resultado.** O percentual da receita do valor geral, no gasto total com salários, aparece como o Índice G estimado da empresa.

## [3.4.0] - 2026-11-19

### Adicionado
- **Método CR1, a primeira versão oficial do CR.** Tabela do estudo de Carol Rocha (2026): percentual de investimento em TI, só CAPEX, sobre a receita líquida, ou sobre a despesa empenhada no órgão público, por segmento e estado. Sem valor no estado, vale a média nacional do segmento. Os 12 segmentos do estudo, mais PRODs (5,14%, a mediana das empresas de processamento de dados do governo no estudo) e Serviços e outros (3%, prestação de serviços na pesquisa de tendências). Administração direta no Amapá (0%) conta como sem valor.
- **Campo Segmento no CR1**, com a lista do estudo, no lugar do setor; sem escolha, vale o segmento mais próximo do setor. O órgão público informa a despesa empenhada total e o estado.
- **Método Vezen só com CAPEX.** No painel, “O que estimar”: gasto total de TI (como antes) ou só investimento (CAPEX), que é o total, e cada caminho, vezes a parte de investimento do gasto de TI (32%, FGV; 36% nos bancos, FEBRABAN).

### Alterado
- **O CR1 substitui o CR0** (dados modelo). O CR1 não tem cidade nem ajuste por lugar, e gasto real, gasto declarado e despesa de TI não entram nele, porque são gasto total. O resultado se chama “Investimento em TI (CAPEX)”.
- **Teste da lupa do CNPJ** espera a resposta em vez de um tempo fixo: a consulta da CVM às vezes demora mais.

## [3.3.0] - 2026-11-18

### Adicionado
- **Receita da DRE pelo CNPJ.** O botão de buscar ou atualizar o CNPJ também procura a DRE da empresa na CVM. Nas companhias abertas, preenche a receita do ano de referência (ou do último publicado), com origem DRE, período de 12 meses e os anos anteriores como histórico, e mostra o selo “via CVM” com o link para o documento. Editar a receita tira o selo. Empresa fora da CVM fica como estava.
- **Arquivo semanal da CVM.** `tools/receitas-cvm.cjs` lê os dados abertos da CVM (DFP dos três últimos anos, DRE consolidada ou, sem ela, a individual) e grava `dados/receitas-cvm.json`, com cerca de 700 companhias. A tarefa “Receitas da CVM” do GitHub roda toda segunda e publica o arquivo se os números mudarem. Nos bancos, a receita é o resultado da intermediação financeira depois da perda esperada com crédito, mais as receitas de serviços e tarifas.

## [3.2.1] - 2026-11-18

### Alterado
- **Valores abreviados.** Receita, gasto real e os demais campos de valor aceitam “73,9 bi”, “250 mi” e “300 mil”; ao sair do campo, aparece o número inteiro. O tour usa a forma abreviada.

## [3.2.0] - 2026-11-18

### Alterado
- **Tour guiado como exercício.** A pessoa cria a análise do Banco do Brasil e preenche, ela mesma, os dados oficiais da empresa modelo: método, nome, natureza, tipo de órgão, setor, receita, origem (DRE), funcionários, um dado marcado como não encontrado e o gasto de TI real. O tour nunca troca de tela nem de aba sozinho: cada mudança é um clique da pessoa, e o Próximo espera a tarefa ser feita, com aviso de acerto. Saiu o passo que só mostrava o aviso da empresa modelo.
- **Textos do tour.** Tom mais acolhedor, e cada passo explica o porquê: por que o método vem antes, por que a origem pesa, por que marcar um dado que falta, qual a vantagem do pedido pronto para a IA em vez de perguntar direto.
- **No celular**, a página rola para o campo do passo não ficar embaixo do quadro do tour.
- **Fonte.** Texto corrido em 16px (antes 15px), no novo token `--texto`; tamanhos entre 15 e 16px passaram a 16px.

## [3.1.0] - 2026-11-17

### Adicionado
- **Tour guiado.** Passo a passo pelo caminho básico: Empresas, nova análise e método, empresa modelo, natureza, receita, origem do dado, campo sem valor, resultado ao vivo, pesquisa com IA, salvar, aba Resultado, Listas, Métodos e glossário. Abre sozinho na primeira visita, pode ser pulado (Agora não, Pular tour, Esc) e reaberto pela barra lateral (Tour guiado) ou pela tela vazia de Empresas. Destaca cada parte com um recorte que desliza de um passo para o outro; nos passos de clique, o clique no destaque avança. Clique fora do destaque balança o cartão e diz o que fazer; parte que não aparece mostra o aviso com Tentar de novo. Teclado: setas, Tab dentro do cartão e Esc. Nada é salvo durante o tour.

## [3.0.1] - 2026-11-17

### Alterado
- **Prompt para IA.** Pede só os dados que entram na conta do método e da natureza da análise, e a resposta vem numa tabela (Dado, Valor, Ano, Fonte, Tipo), com valores com ponto de milhar, mais uma linha com o que não foi encontrado e no máximo três observações.
- **Etapa da despesa pública.** No órgão público, a despesa de TI do ano vem com a etapa: liquidada (padrão), paga, empenhada ou dotação. O valor entra como está; paga, empenhada e dotação somam incerteza ao caminho (0,05, 0,10 e 0,25, suposições iniciais) e baixam a confiança. O resumo e os dados usados dizem a etapa, e o prompt para IA pede as quatro.
- **Origem do dado: três opções.** “Oficial via outro site” saiu: o documento vale igual, venha de onde vier, e conta como Oficial. Na receita, Oficial aparece como **DRE**. Análises e listas salvas com a origem antiga passam a Oficial (incerteza 0,05 em vez de 0,10).
- Copiar o resumo não é mais bloqueado por campo vazio: o resumo lista os campos que faltam em “Dados ainda não informados”.

## [3.0.0] - 2026-11-16

### Alterado
- **Nível do Método Vezen.** O % da receita gasto com TI e o gasto por usuário de cada setor deixaram de vir da pesquisa da FGV, que ficava de 2 a 5 vezes acima do gasto real. O valor central agora é a média geométrica entre a mediana internacional do setor e a mediana do gasto declarado por empresas brasileiras; nos bancos entram também os balanços do Banco do Brasil e do Santander Brasil. As estimativas pelo Método Vezen ficam, em geral, de 60% a 85% menores.
- O gasto por usuário (CAPU) de cada setor passou a ser coerente com o % da receita: % × receita por funcionário ÷ usuários por funcionário. Os dois caminhos de mercado dão valores próximos numa empresa típica.
- Incerteza dos caminhos de mercado maior (0,80 a 0,95 pela receita; 0,90 a 1,05 por usuários; 0,85 pela equipe), porque as referências divergem entre si. A confiança das análises sem gasto real cai cerca de 10 pontos.
- Métodos, Setores: nova parte “Nível”, com a fórmula, as fontes e a conferência com o tamanho do mercado brasileiro de TI (ABES e IDC) e a receita dos setores (IBGE).
- **CR0 no lugar do CR1 provisório.** O método por percentual vem com dados modelo, fictícios, com a segmentação completa: segmento, estado, cidade e segmento na cidade. O nome do método segue a versão; o CR1 será a primeira versão oficial.
- **Só os campos que entram na conta.** A análise mostra e pede só os campos que mudam o resultado no método escolhido. Com gasto de TI do ano de referência informado, equipe, usuários e unidades saem do formulário em qualquer método. O que já foi digitado fica guardado.
- **Método antes dos dados.** A análise nova começa pela escolha do método; o formulário abre depois, só com os campos daquele método. O método continua podendo ser trocado no painel.
- **Formulário por natureza.** Órgão público: seção “Execução orçamentária”, com a despesa de TI do ano (empenhada ou liquidada), servidores de TI e gasto real; sem receita, funcionários, setor nem usuários. Estatal: contratos de TI do ano. Pequena e terceiro setor sem usuários; terceiro setor sem setor. Município só nos métodos por percentual. A caixa do Método Personalizado só aparece com gasto real informado.
- Empresas, sem nenhuma análise: três cartões clicáveis (Nova análise, Analisar uma lista, Importar backup) no lugar do texto e das caixas; o cabeçalho não repete os botões.
- Métodos, Os três métodos: nova linha “Dados da empresa”, com o que cada método usa.
- Casos de aceitação A a E com os valores do novo nível. No caso C, o gasto real fica longe das referências do setor e o alerta de divergência aparece.

### Removido
- Ajustes por número de unidades e por crescimento de funcionários (até 10%, sem fonte) e os campos deles; % de vendas online e % de alunos a distância. A projeção sem histórico usa a média de mercado. Caso de aceitação A com a nova projeção.
- O ajuste especial de bancos muito grandes: com o novo nível, os dois bancos conferidos ficam a menos de 1,2 vez do gasto real sem ele.

## [2.2.0] - 2026-11-16

### Adicionado
- **Receita por ano**, como o gasto real: uma linha por ano, com valor, período e origem. A conta usa a linha do ano de referência; sem ela, a mais recente antes dele. Com dois anos fechados ou mais, a receita vai ao ano de referência pelo crescimento da própria empresa.
- **Ano de referência** em cada análise, no cartão e no resultado. Por padrão, o último ano fechado; receita líquida e investimento em TI são desse ano.
- Teste `motor-receitas` e o verbete Ano de referência no glossário.

### Alterado
- A receita do último ano fechado entra como foi informada: não é mais levada ao ano em curso.
- O valor de receita informado é usado como está, de qualquer origem. A origem muda só a incerteza, e a estimativa pelos funcionários fica para comparação. Antes, um valor não oficial era juntado com a estimativa.
- Gasto real do próprio ano de referência vale como o gasto do ano e vira o resultado; o de outros anos segue no caminho E0.
- Salvar nunca é bloqueado: salva, o aviso diz quantos campos faltam, e eles continuam em vermelho, inclusive o nome. Copiar o resumo continua pedindo os campos.
- “Usar esta empresa no Método Personalizado” começa desmarcado; análises salvas antes ficam fora até serem marcadas.
- **Métodos reescrita.** Títulos dizem o que a seção contém. Cada fórmula fica em bloco, alinhada pelo sinal de igual, com a legenda das letras e o valor em uso. Notas curtas no lugar dos parágrafos. Tabelas com as colunas numéricas da mesma largura e a unidade embaixo do título. A Fórmula completa do Vezen vem em cinco passos.
- Nas listadas, “Receita líquida, ano anterior” e “dois anos antes” viraram linhas da receita.
- Excel das empresas: coluna Ano de referência; em Dados e motivos, uma linha por ano de receita e de gasto real.

## [2.1.0] - 2026-11-15

### Alterado
- **Os dois resultados sempre à vista.** O passo “O que esta análise vai estimar” saiu: toda análise mostra a receita líquida e o investimento em TI, no cartão, no resultado e no resumo, cada um com a origem (valor informado com a origem do dado, estimada pela ferramenta, informada e estimada, ou meio da faixa do enquadramento). A receita é estimada sempre que falta; no Método Vezen, um valor não oficial é juntado à estimativa, como a Metodologia já descrevia. Análises que estavam “só investimento em TI” podem mudar de valor por isso.
- Nas listas, a opção “Estimar a receita quando faltar” saiu: ela é sempre estimada.
- O rótulo “Tipo de estimativa” virou “Método” no cartão, no resultado, nas listas e nas planilhas baixadas.

## [2.0.0] - 2026-11-15

Reorganização das três telas de documentação e parâmetros em uma só, e os três tipos de estimativa redefinidos como métodos. Análises salvas com “Calibração padrão” ou “Minha calibração” mudam de valor, porque esses métodos passaram a calcular por percentual da receita.

### Adicionado
- **Tela Métodos**, no lugar de Calibração, Parâmetros e Metodologia: a visão geral (os dois resultados e os três métodos lado a lado), a documentação do Método Vezen com os parâmetros em tabelas de só leitura e as fontes, a documentação e os parâmetros do Método CR1 (com a versão, a data e quantas empresas há em cada grupo), e a documentação do Método Personalizado com a única área de entrada de dados, marcada como tal. As rotas antigas continuam abrindo, nas seções certas.
- **Método CR1** (Carol Rocha): investimento em TI = receita líquida × percentual do setor, ajustado por estado e cidade, medido numa base de empresas reais; a receita, quando falta, é estimada pela receita por funcionário da mesma base. Os percentuais em uso são provisórios, calculados pela ferramenta com as empresas da base que declararam o gasto de TI, e ficam fixos até uma nova versão (CR1.1, CR2) gerada pelo administrador com `tools/gerar-calibracao.cjs`.
- **Método Personalizado** com um terceiro caminho de entrada: percentuais digitados (geral e por setor), sem informar empresas. Os outros dois (planilha e empresas digitadas) continuam; o mínimo caiu para 5 empresas.
- Caminho `EP` (receita × percentual) nos métodos por percentual, com a incerteza medida na própria base e o acerto do CR1 e do Vezen nas mesmas empresas.
- Glossário: Método Vezen, CR1, Método Personalizado e EP.

### Alterado
- “Fórmulas base” virou **Método Vezen**, com parâmetros fixos: o editor de Parâmetros saiu (importar, exportar, editar e voltar ao padrão), assim como a troca da base padrão pela tela. Uma mudança de parâmetro é uma versão nova da ferramenta.
- Nos métodos por percentual, a receita informada vale como está e só é estimada quando falta; gasto real da empresa continua tendo prioridade em todos os métodos.
- O teste de aceitação F passou a conferir o método por percentual.
- A versão pública da base do CR1 guarda as contagens por grupo (liberadas pelo dono do produto); nome do arquivo, colunas, segmentos e linhas de empresa continuam fora.

### Removido
- As telas Calibração, Parâmetros e Metodologia como itens do menu, o editor de parâmetros e a importação de parâmetros por arquivo.

## [1.8.1] - 2026-11-14

### Alterado
- **Metodologia:** a Visão geral traz a conta inteira em cinco passos (receita, caminhos com médias de mercado, caminhos com dados reais, junção e resultado), cada um com o link para a seção que detalha. E1 e E2 passaram a mostrar o ajuste dos bancos muito grandes (f esc), que antes só aparecia em “Porte, região e ajustes”. A receita vem antes dos caminhos, e o próximo melhor dado depois dos resultados. No celular, as fórmulas quebram em linhas em vez de ficar cortadas.

## [1.8.0] - 2026-11-14

### Adicionado
- **Período do valor da receita:** ao lado do ano, o campo **Período** diz quantos meses o valor cobre: 12 (ano fechado), 9, 6 ou 3, como nos balanços trimestrais e semestrais e no IF.data. A ferramenta leva o valor a 12 meses (multiplica por 12 e divide pelos meses, sem ajuste de sazonalidade) antes do crescimento até o ano da estimativa, e cada mês que falta soma 0,02 à incerteza da receita (parâmetro `receita.sMeses`, editável em Parâmetros). Antes, um valor de 3 ou 6 meses entrava como se fosse de um ano inteiro. As análises salvas ficam em 12 meses e não mudam de valor.
- **Filtro por letra no Glossário**, como num dicionário: Todas e A a Z, combinado com a busca e a categoria. As letras sem termo ficam apagadas, e a barra fica à vista ao rolar a lista.
- Teste `motor-periodo`.

### Alterado
- Os rótulos da receita não falam mais em “último ano fechado” (“Receita (IF.data)”, “Receita líquida”, “Prêmios emitidos”...), e o aviso do ano atual deixou de mandar usar o último ano fechado: agora manda marcar o período.
- A Metodologia, o resultado, o resumo e a ajuda da receita contam a conversão para 12 meses.

## [1.7.0] - 2026-11-14

### Adicionado
- **Glossário**, na barra lateral: as siglas e os termos da ferramenta em ordem alfabética, cada um com o significado, a utilidade e o site oficial, com busca e filtro por categoria. No texto, as siglas e os termos sublinhados (FGV, Brasscom, CNPJ, MEI, receita líquida...) abrem uma janelinha com a mesma definição do glossário, e dali dá para ir ao verbete. Funciona pelo teclado.
- **Excel (.xlsx)** como formato principal para baixar, gerado sem biblioteca: as empresas (abas “Empresas” e “Dados e motivos”) e cada lista importada. Os valores saem como número, com formato de reais. O CSV passa para o menu de opções, e o backup em JSON fica como arquivo técnico para restaurar o Vezen.
- **Nova análise** no alto da barra lateral, de qualquer tela. Com a barra recolhida, vira só o ícone.
- **Transições curtas** nas janelinhas, nos diálogos, na troca de tela e nas mudanças de estado (cor do campo, marcas das tecnologias, categorias). Quem pede menos animação recebe tudo na hora.
- **Ajuste de tamanho para bancos muito grandes** (parâmetro `escala.bancos`, explicado na Metodologia): o gasto por usuário e por receita cai conforme o banco cresce. Foi calibrado com os documentos oficiais do Banco do Brasil (2025) e do Santander Brasil (2024). Bancos médios, outros setores e o parâmetro zerado seguem como antes.
- Testes `motor-bancos`, `tela-glossario` e `tela-transicoes`.

### Alterado
- O campo que falta informar muda de cor no próprio campo, com fundo e borda vermelhos. O botão embaixo dele fica neutro, “Sem dado?”.
- Quando uma média de mercado se afasta de um dado real, o aviso só diz qual é e quanto dá, e que o resultado segue o dado real. Ele não manda mais conferir os dados.
- A busca de tecnologias é em camadas: primeiro a categoria, depois as tecnologias dela. Digitar busca em todas de uma vez, com a categoria ao lado do resultado, sem subtítulos dentro da lista.
- Os textos não usam primeira pessoa: “Não encontrei” virou “Não encontrado”, e “Não sei” virou “Sem informação”. O motivo salvo antes como “não achei” passa para “não encontrado” sozinho.
- A empresa modelo (Banco do Brasil) fica com confiança 95 e sem alerta de divergência. A nota sobre o alerta saiu da lista de fontes.

## [1.6.0] - 2026-11-14

### Alterado
- **Nenhum campo que entra na conta é opcional:** ou tem valor, ou a pessoa diz por quê. O campo vazio sem motivo mostra “Falta informar”, em vermelho, e o topo da análise conta quantos faltam. Enquanto faltar algum, não dá para salvar nem copiar o resumo. Saiu o “Salvar assim mesmo”.
- As cores dos motivos seguem o sentido: vermelho é falta informar, âmbar é “Não encontrado” e “Não divulga”, verde é “Não se aplica”.
- As ajudas dos campos dizem o que o campo é e o que informar. Fórmulas e multiplicadores ficam na Metodologia, e a ajuda tem o link “Como entra na conta”, que abre a seção certa (`#/metodologia/<seção>`).
- A empresa modelo ficou completa: receita (resultado da intermediação financeira mais receita de serviços) e agências com os valores oficiais, e motivo no que os documentos do banco não trazem. A confiança é 85, com o alerta de estimativas divergentes, esperado em bancos.

## [1.5.0] - 2026-11-14

### Alterado
- **Tecnologias:** no lugar de 36 marcações abertas, uma busca com lista de seleção múltipla. A lista só abre quando a pessoa pede, a busca vale também para os exemplos (SAP, Salesforce...) e as escolhidas ficam como marcas que se removem com um clique. Funciona pelo teclado.
- Os motivos “Não encontrado”, “Não divulga” e “Não se aplica” ganharam cores próprias, como os botões de origem, no botão, no menu e em Dados usados.
- A receita pede o último ano fechado: listadas, bancos, seguradoras e operadoras deixam de falar em “ano”, e o IF.data traz a dica de usar o acumulado de 12 meses. Um valor com o ano em curso avisa que pode ser parcial.
- O Porte perdeu o texto explicativo abaixo do título.

## [1.4.0] - 2026-11-14

### Adicionado
- **Campo sem valor:** em vez de ficar em branco, cada campo que entra na conta ganha o botão “Sem dado?”, no lugar do botão de origem. A pessoa diz por quê: não encontrei, a empresa não divulga ou não se aplica. O motivo fica salvo com a empresa, aparece em Dados usados e no resumo, e o cartão deixa de sugerir esse dado. Não muda a estimativa.
- **Verificador ao salvar:** lista os campos vazios sem motivo. Dá para revisar, com os pendentes destacados, ou salvar assim mesmo.

### Alterado
- A empresa modelo traz o motivo dos dados que os documentos do banco não têm. Receita e agências ficam pendentes de propósito.

## [1.3.0] - 2026-11-14

### Adicionado
- **Empresa modelo:** o Banco do Brasil, com dados públicos e confiança alta, para ver a ferramenta funcionando. Abre pelo menu de Empresas ou pelo link na tela vazia, como uma análise nova que só é salva se a pessoa quiser. Funcionários e gasto de TI de 2024 e 2025 vêm dos documentos oficiais do banco, citados no aviso no topo da análise.

## [1.2.0] - 2026-11-12

Ajustes de uso pedidos depois do redesenho, e a calibração embutida passa a ser só parâmetros. As estimativas não mudaram.

### Adicionado
- **O que estimar** é a primeira escolha de cada análise: só o investimento em TI, ou a receita líquida e o investimento em TI. Salvar pede a escolha. Análises antigas ficam como estavam.
- Com a receita na análise, o cartão mostra a receita líquida acima do investimento em TI, e a aba Resultado a traz no topo.
- Barra lateral recolhível, só com os ícones e o nome de cada tela ao passar o mouse. Fica como a pessoa deixou.
- Em área estreita, o cartão fica preso embaixo da tela com os valores, e **Detalhes** abre o resto. No celular ele ocupa uma faixa baixa, com um valor por linha.

### Alterado
- A consulta do CNPJ só acontece quando a pessoa pede, pela lupa dentro do campo ou pelo Enter. Depois da primeira consulta, a lupa vira o botão de atualizar.
- As dicas para aumentar a confiança ficam num acordeão fechado no cartão, em vez de uma lista sempre aberta.
- Campos, listas, seletores e botões com a mesma altura. As listas ganharam seta própria.
- No computador, o cartão acompanha a rolagem sem passar da altura da tela; o que não cabe rola dentro dele.
- A calibração padrão embutida passou a ser a versão pública: só os parâmetros que entram na conta, sem o tamanho, o nome, as colunas, os segmentos ou a origem da base e sem contagens por grupo. A tela de calibração, o cartão, o resumo e a Metodologia deixaram de mostrar essas informações; o acerto aparece em porcentagem.
- `tools/gerar-calibracao.cjs` grava sempre a versão pública.

### Removido
- A caixa “Estimar a receita pela ferramenta”, substituída pela escolha do que estimar.

## [1.1.0] - 2026-11-12

Redesenho da interface inteira, pensado para quem analisa empresas em detalhe. O cálculo não mudou.

### Adicionado
- **Listas:** uma planilha (relatório do CRM, Excel, CSV ou Parquet) estimada de uma vez, com conferência das colunas, indicadores, busca, filtros, resultados em CSV e cada empresa podendo virar uma análise ou ser salva em Empresas.
- Barra lateral, como no Canis e no Laika, com a análise aberta e o aviso de backup.
- Tema escuro, guardado no navegador.
- Endereço próprio para cada tela e cada análise: o voltar do navegador funciona e recarregar a página reabre a análise salva.
- Empresas: busca por nome, CNPJ ou cidade, filtros por setor e confiança, ordem, seleção para comparar, baixar ou excluir, e a régua da faixa provável em cada linha.
- Tipo de estimativa com o valor que cada opção daria para a empresa.
- Ajuda de cada campo, com o que ele é, como entra na conta e onde encontrar.
- Teste de tela `tela-listas` e os testes de tela reescritos para a nova interface.

### Alterado
- Identidade visual do Canis e do Laika: fonte Public Sans, verde da 4Network e neutros levemente esverdeados.
- Análise em duas abas, Dados e Resultado. O formulário fica em seções (Identificação, Porte, Equipe e sinais de TI, Gasto de TI conhecido, Mais sobre a empresa), sem os códigos internos dos caminhos.
- A origem do dado virou um botão embaixo do campo, que só aparece quando há valor.
- O cartão do resultado mostra o valor, a faixa, a confiança, as estimativas do resumo, o tipo de estimativa e os dados que mais aumentam a confiança. Clicar num dado leva ao campo.
- O Resultado conta a história em ordem, com índice ao lado. Os caminhos ficam numa lista só, com a conta de cada um ao abrir.
- Calibração com os três tipos lado a lado. Parâmetros e Metodologia com índice fixo, e Parâmetros com busca.
- O código da interface foi separado em blocos por tela (`ui-base`, `ui-analise`, `ui-listas`...), com ações por nome (`data-acao`).

### Removido
- Animações disparadas pela rolagem e o gráfico de fluxo dos pesos, que repetia a lista dos caminhos.

## [1.0.0] - 2026-11-12

Primeira versão publicada. Antes se chamava Estimador de TI e não tinha repositório.

### Adicionado
- Estimativa do investimento em TI de uma empresa e, se pedido, da receita líquida, com faixa provável e a conta passo a passo.
- Três tipos de estimativa por análise: Fórmulas base (o tipo das análises novas), Calibração padrão e Minha calibração.
- Calibração padrão embutida, feita com uma base de empresas de 10/11/2026. Tem só números agregados.
- Ajuste por cidade com os 5.571 municípios do IBGE: estado, cidade (as pequenas juntas em "demais cidades") e setor dentro da cidade. Cada valor vem de pelo menos 5 empresas.
- Testes do motor e da tela em `tests/` e o script `tools/gerar-calibracao.cjs`.
- `AGENTS.md`, com as instruções para agentes de IA.
- Publicação no GitHub Pages: https://saulossorio.github.io/vezen/.
- Ícone na aba do navegador, com a mesma marca do cabeçalho.

### Alterado
- O nome passou de Estimador de TI para Vezen no título, no cabeçalho, na assinatura do resumo e nos nomes dos arquivos baixados. A chave de armazenamento do navegador continua `estimador-ti.v1`, para não perder o que já está salvo.
