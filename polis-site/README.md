# POLIS — landing page

Página única da POLIS (inteligência legislativa sistêmica), com a cena 3D do deck
"Interactive 3D POLIS Presentation" portada para a rolagem: 31 estados (1a–7c),
7 cenas, paleta exclusiva da Palantir Gotham (grafite, preto, branco e cinzas).

Versão publicada: https://claude.ai/artifact/1b6bHoXuW3PJJnS5U9xhvZ

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `index.html` | **Página final**, autocontida (HTML, CSS, JS e three.js embutidos). Abra direto no navegador ou hospede como arquivo estático. |
| `src.html` | Esqueleto da página: tokens de cor, CSS, cabeçalho, menu, rodapé, trilho e dock. |
| `build.js` | Gerador: capítulos com os 31 passos, pôsteres SVG por cena, telas do app, gráfico estático; monta `index.html`. |
| `screens.js` | As sete telas reais do aplicativo (HTML), usadas pelo `build.js`. |
| `engine.js` | Motor 3D: porte do `init3D`/`loop`/`cfg` do deck (anéis, rede de 72 nós, cidade com orla e 240 carros, plenário e telão). |
| `main.js` | Interações: cabeçalho, menu, passos por rolagem → `engine.setStep`, simulação compartilhada, abas do produto, formulário. |
| `vendor/three.r128.min.js` | three.js r128 (licença MIT, cabeçalho preservado no arquivo). |
| `DESIGN_REFERENCE.md` | Decomposição da página de referência e a tradução para a POLIS. |
| `*_v1.*` | Primeira versão (paleta do handoff, cena 3D simplificada), guardada para comparação. |

## Gerar

```bash
cd polis-site
node build.js
```

Requer só Node.js (sem dependências). O `package.json` local marca a pasta como
CommonJS, porque o `package.json` da raiz do repositório usa `"type": "module"`.

## Comportamento da cena 3D

- Desktop (≥1024 px): palco fixo em tela cheia atrás das placas de texto.
- Mobile e painéis estreitos: palco sticky de 40svh por capítulo.
- Movimento reduzido: a mesma cena, parada (cada passo no estado final, sem giro).
- Sem WebGL, com economia de dados, 2G ou memória declarada < 2 GB: pôsteres SVG da mesma cena.
- Sem JavaScript: todo o conteúdo legível, reflow em 320 px.

## Verificação feita

axe-core (WCAG 2.1 AA + boas práticas) sem violações em 1440 e 390 px; nenhuma
rolagem horizontal em 320, 390, 834, 1024 e 1440 px; um único `h1`; ordem de foco
correta com foco visível; zero erros de console; cena 3D carregando sem CDN.

## Publicar na Cloudflare

`node build.js` também gera `dist/` (só `index.html` e `_headers`), que é o que vai
ao ar como Worker de assets estáticos (`wrangler.toml`, sem código de servidor).

- **Automático:** o workflow `.github/workflows/polis-site.yml` publica a prévia em
  workers.dev a cada push na `main` que toque `polis-site/`. Precisa dos segredos
  `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no repositório; sem eles, o job
  só avisa e não falha.
- **Produção:** em Actions → *Publish POLIS site* → *Run workflow*, escolha
  `production`. Para um domínio próprio, descomente `routes` em `[env.production]`.
- **Manual:** `npx wrangler deploy` (prévia) ou `npx wrangler deploy --env production`,
  dentro de `polis-site/`.

`cloudflare/_headers` define cabeçalhos de segurança e uma CSP compatível com a
página (scripts inline, fontes do Google, three.js do cdnjs como reserva).
