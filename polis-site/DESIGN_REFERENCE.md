# DESIGN_REFERENCE — Palantir Gotham → POLIS

Observado em 10/12/2026 em Chromium, 1440×900 e 390×844, página inteira (≈13 760 px em desktop, ≈12 860 px em mobile). Nenhum código, texto, imagem ou fonte da referência é reutilizado: só a lógica observável de composição e movimento.

## 1. Sequência observada (desktop)

| # | Bloco da referência | Composição | Movimento |
|---|---|---|---|
| R1 | Entrada | Marca-palavra gigante (≈ 30 % da altura, largura total) sobre mídia escura em tela cheia; quatro colunas de metadados pequenos, cada uma com fio vertical à esquerda ("você está entrando", "tempo: 3 min de rolagem", descrição, copyright) | Mídia em `position: fixed`; a palavra entra antes de tudo; o texto pequeno vem depois |
| R2 | Capítulos A–D | Fundo grafite contínuo. Por capítulo: barra superior em três pontas (categoria · [produto] · CTA), manchete centrada de 120 px peso 400, subtítulo curto, mídia larga abaixo | Índice de letras fixo à esquerda (`[A] B C D`), a letra atual entre colchetes; cabeçalhos de capítulo `sticky` |
| R3 | Virada para o claro | Fundo branco; subnavegação de produto `sticky` sob o cabeçalho | Corte seco de escuro para claro: a mudança de superfície marca a mudança de assunto (narrativa → prova) |
| R4 | Capítulos numerados | Régua de progresso `[0.1] —— 0.2 —— 0.3`; título de 72 px à esquerda (4 col.), corpo cinza de 24 px à direita; botão pílula `VÍDEO / DETALHES`; mídia com raio | A régua avança conforme o capítulo; mídia em `autoplay muted` |
| R5 | Prova | Cartão escuro grande com citação em cinza de 50 px; rótulos entre colchetes nas pontas (`[ REAL PEOPLE   REAL RESULTS ]`) | Revelação por opacidade |
| R6 | CTA final | Faixa escura, pergunta curta de 72 px, símbolo, frase longa em cinza, um botão | Revelação **letra a letra** |
| R7 | Rodapé | Grafite, denso: 5 colunas de links pequenos, pílulas de redes, copyright | — |

Mobile: mesma ordem; a marca-palavra gira 90° e ocupa a altura; os controles (menu, busca, CTA) descem para uma barra fixa no rodapé da tela; a régua `[0.1]` se mantém; colunas viram pilha.

## 2. Princípios extraídos

1. **Uma ideia por tela.** Cada viewport tem uma única manchete ou um único objeto. Espaço negativo grande, nunca vazio acidental.
2. **Escala em dois extremos.** Display enorme + rótulos pequenos em caixa-alta com colchetes. Quase nada no meio.
3. **Superfície como capítulo.** Escuro = narrativa/cena; claro = produto/prova; escuro = convite/rodapé.
4. **Índice sempre visível.** Letras ou números entre colchetes mostram onde se está.
5. **Movimento só de entrada.** Fade + subida curta, letra a letra no fecho; nada gira, nada escala.
6. **Um acento só.** A referência é quase monocromática.

## 3. Tradução para o POLIS (o handoff continua sendo o contrato)

| Princípio | Na referência | No POLIS |
|---|---|---|
| Entrada | Marca-palavra sobre vídeo | "POLIS" em IBM Plex Sans 600 em largura total **sob** a cena 3D, em superfície sólida; manchete serifada sobre placa `surface-brand` 92 % (o texto nunca fica sobre a cena) |
| Metadados | 4 colunas com fio | 4 colunas mono: "Você está entrando no POLIS", "Tempo: 3 min de rolagem", proposta, "Dados ilustrativos" |
| Capítulos A–D | Grafite + índice de letras | S2 em `surface-ink` + S3 em `surface-scene` com índice `[A] B C` fixo e cena `sticky` (desktop); blocos alternados sem sticky (mobile) |
| Virada para o claro | Corte para branco | S4 Produto em branco |
| Régua `[0.1]` | Progresso de capítulo | Faixa de 7 abas `[01]…[07]` (`role="tablist"`) acima da moldura do aparelho |
| Pílula VÍDEO/DETALHES | Alterna mídia | Não usada: no POLIS a alternância real é o segmentado A/B da simulação |
| Cartão de citação | Depoimento | **Prova de método** (não há piloto; nenhum depoimento inventado), com rótulos `[ FONTES CITADAS   LIMITES DECLARADOS ]` |
| CTA letra a letra | "Are you ready?" | "Pronto para a próxima sessão?" com revelação por letra só em opacidade + formulário de demonstração |
| Índice global | Letras por capítulo | Trilho fixo à esquerda em ≥ 1280 px (A–F) e barra de progresso de 2 px em mobile |
| Barra inferior mobile | Menu + CTA no polegar | CTA fixo no rodapé da tela em mobile, depois do hero, oculto no S8 |

## 4. Onde o POLIS diverge de propósito

- Paleta (v2, por decisão do cliente): exclusivamente a da Palantir Gotham, medida na página ao vivo. Grafite #1E2124 / #202426, preto #000, branco #FFF e cinzas #595959, #767676, #AAAAAA, #B9B9B9, #D8D8D8, #E5E5E5, #F9F9F9. Sem azul nem vermelho: o erro de formulário usa borda branca de 2px + ícone + texto; o cenário B se distingue do A por traço contínuo × tracejado e pelo tom, nunca só pela cor.

## Porte do slide 3D (v2)
- `engine.js` é o porte do `init3D`/`loop`/`cfg` do deck "Interactive 3D POLIS Presentation", com os mesmos objetos (7 anéis-fita com morph em celular, núcleo, rede de 72 nós em 4 layouts, lacuna, conectores, cidade com prédios, vias, orla, mar, corredor e 240 carros, plenário com 5 bancadas, telão, tribuna e mão) e os mesmos 31 estados (1a–7c).
- O clique do deck vira rolagem: cada bloco `[data-step]` da página chama `setStep`. Desktop (≥1024): palco fixo em tela cheia atrás das placas. Mobile: palco sticky de 40svh por capítulo.
- O telão (6c) é uma textura de canvas desenhada com os dados da sessão; a simulação do passo 3e, a tela 04 e o gráfico de evidência compartilham um só estado e atualizam a cena.
- No produto, o celular é o HTML real; a câmera se ajusta para o anel interno coincidir com a moldura.
- Manchetes em Source Serif 4 600 (handoff `font-display`), não grotesca 400.
- Display máximo 64 px (`type-display-xl`), exceto a marca-palavra, que é gráfica (`aria-hidden`).
- Mídia: cena three.js com pôster SVG e carga tardia, em vez de vídeo em autoplay.
- Rótulos pequenos nunca abaixo de 12 px (a referência usa 10 px).
