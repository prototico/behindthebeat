# BehindTheBeat — contexto para o Claude Code

App de letras para Windows (Electron 33) que detecta o que está tocando em qualquer player (Spotify, YouTube Music, SoundCloud…) e mostra a letra sincronizada. Uso pessoal, **sem anúncios**. Versão atual: 1.3.0. O usuário fala português (Brasil) — responda em português.

## Regras do produto (não quebrar)
- **Nunca mostrar letra dessincronizada.** Só exibe letra sincronizada se a duração bater (±2 s, `MAX_DIFF` em `lyrics.js`). Versão com duração diferente só aparece por escolha do usuário ("usar mesmo assim").
- Sem anúncios, sem telemetria. A chave do DeepL fica criptografada (`safeStorage`) e nunca vai para o renderer.
- Fontes sempre legíveis. Tema automático por banda/gênero.

## Arquitetura
- `main.js` — janela sem moldura e transparente (redimensionar/maximizar/encaixar feitos à mão com `setBounds`), leitor de mídia (`smtc.ps1` via PowerShell, JSON a cada 250 ms), encaixe nas bordas com preview (janela-overlay), **bandeja**, **modo mini ("só a linha atual")**, posição/tamanho salvos (`bounds`/`miniBounds` em `cache.json`), IPC, log em `userData/behindthebeat.log`.
- `lyrics.js` — busca de letras: **LRCLIB** (principal) + **NetEase** (2ª fonte, sem chave), cache em `userData/cache.json` (versão `v` = 4; mudar a versão zera letras/misses), gêneros via MusicBrainz (1 req/s), capa via iTunes Search (`findCover`).
- `translate.js` — DeepL linha a linha.
- `snap.js` — geometria do encaixe estilo Windows 11 (bordas = metade/maximizar, cantos = 1/4, menu de layouts no alto ao centro). Sem Electron; testado em `test/snap.test.js` (`npm test`). O desenho fica em `renderer/snap-preview.html` (janela do tamanho do monitor, atrás da janela arrastada; cresce a partir do cursor) e `renderer/snap-menu.html` (janela pequena, sempre por cima). As duas janelas ignoram o mouse: quem decide a área sob o cursor é o `main.js` (`snap.pick`), a cada evento `move`.
- `preload.js` — ponte IPC (`window.api`).
- `renderer/` — `app.js` (UI), `themes.js` + `artists.js` (≈3.550 bandas, 34 temas), `fonts.js` (27 fontes), `style.css`, `index.html`.
- `scripts/copy-fonts.js` (gera `renderer/fonts.css` a partir do `@fontsource/*`), `scripts/make-icons.js` (gera `assets/icon.png` e `tray.png`).

## Armadilhas já resolvidas (cuidado ao mexer)
- Em Electron, `-webkit-app-region: no-drag` só vale se o elemento vier **depois** da área `drag` no DOM. No modo mini a barra de botões é movida para o fim de `#app` por JS (`applyWindowMode`). Áreas `drag` também **não recebem `:hover`** — não esconder botões "até passar o mouse".
- O Windows não maximiza/redimensiona janelas transparentes: tudo manual. `markProgrammatic()` evita que nossos `setBounds` disparem o preview de encaixe.
- O SMTC pode mandar `NaN` na posição → JSON inválido; `smtc.ps1` e `parseMedia` tratam isso.
- Letra "ok" mas vazia deixava a tela em branco → guarda em `showResult` + validação do cache em `findLyrics`.
- `electron-builder`: `translate.js`, `snap.js` e `assets/**/*` precisam estar em `build.files` (todo `.js` novo na raiz precisa entrar lá).
- Restaurar o tamanho ao arrastar uma janela encaixada usa `snappedRect` (a área em que nós a encaixamos), não a altura da tela: zere `snappedRect` junto com `restoreBounds`.
- Elementos que encostam no canto da janela precisam seguir o `border-radius` dela (10 px) e cortar o conteúdo, senão aparecem por fora no hover (bug do X vermelho).

## Rodar / gerar
```
npm install
npm start          # roda o app
npm run dist       # instalador NSIS em dist/ (BehindTheBeat-Setup-<versão>.exe)
npm run dist:zip   # alternativa sem NSIS (dist/BehindTheBeat-<versão>-win.zip)
npm run dist:dir   # só a pasta dist/win-unpacked (rápido, para testar o empacotamento)
```
Releases: `.github/workflows/release.yml` roda num Windows do GitHub. Ao **publicar** um release (tag `vX.Y.Z` igual à versão do `package.json`, senão falha de propósito), gera o Setup .exe e o .zip e anexa ao release. Também dá para rodar à mão (Actions → "Gerar app para Windows") e baixar em Artifacts. Antes de um release: subir a versão (`npm version X.Y.Z --no-git-tag-version`) e dar push. A sessão de nuvem do Claude não consegue criar releases nem enviar tags: quem publica é o usuário, pelo site.
Se `dist/` ficar sem o `Setup .exe` (só `win-unpacked` + `.nsis.7z`), a etapa do makensis falhou (suspeita: antivírus apagando o exe, ainda não confirmado). `dist\win-unpacked\BehindTheBeat.exe` funciona sem instalar.
Como o NSIS funciona (observado no build pelo Linux): o electron-builder compila um .exe pequeno (~150 KB) **no mesmo caminho do instalador final** (`dist/BehindTheBeat-Setup-<versão>.exe`) e o **executa** para extrair o desinstalador; só depois empacota o app (`.nsis.7z`) e roda o makensis final, que sobrescreve esse .exe. Um antivírus que bloqueie/apague esse .exe recém-criado ou o final explicaria o sintoma, mas isso não foi confirmado. No Linux essa execução exige `wine` (no contêiner de nuvem o wine trava, então lá só dá `dist:zip`).

## O que NÃO foi verificado em Windows real
Já confirmado pelo usuário no Windows (dez/2026): modo mini (botões clicáveis), bandeja, posição/tamanho salvos, capa (iTunes), NetEase como 2ª fonte.
Ainda falta confirmar no Windows: o novo encaixe estilo Windows 11 (cantos, menu de layouts, animação, cor de destaque e tema claro/escuro do sistema, z-order das janelas auxiliares). Para diagnóstico: painel ⚙ → Diagnóstico (linha "Letra: …") e o arquivo de log.

## Ideias combinadas / pendentes
- Descobrir por que o instalador NSIS não é gerado no PC do usuário (pedir a saída do `npm run dist`).
- Testes automatizados para `lyrics.js` (parser LRC, verificação de duração, cache) — `npm test` já existe (node --test), hoje só cobre o `snap.js`.
- Atualização automática (`electron-updater`), assinatura do instalador (SmartScreen), `npm audit fix` (alertas são de ferramentas de build).
- Importar `.lrc` manual por música; histórico/favoritas; versão Android (objetivo original do projeto, exigiria refazer a detecção).
