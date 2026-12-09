# BehindTheBeat

Letras sincronizadas para qualquer música que esteja tocando no Windows (Spotify, YouTube Music, SoundCloud, navegador, players locais…).

## Rodar
1. Instale o Node.js (LTS): https://nodejs.org
2. Na pasta do projeto: `npm install` (baixa o Electron e as fontes — na primeira vez demora mais)
3. `npm start`

## Gerar o instalador (.exe)
`npm run dist` → o instalador fica em `dist/` (`BehindTheBeat-Setup-1.0.0.exe`), com atalho na área de trabalho.

## Recursos
- **Botões de janela** no padrão Windows: minimizar, maximizar/restaurar e fechar. F11 = tela cheia.
- **Gradiente transparente** (esquerda → direita): o lado da letra fica escuro e o lado vazio fica transparente. Dá para desligar no painel ⚙.
- **Temas** (34) escolhidos automaticamente pela banda e, se ela não for conhecida, pelo gênero. Painel ⚙: escolha o tema manualmente ou volte para "Automático".
- **Fontes** (27, todas legíveis): cada tema tem a sua, e você pode escolher outra no painel ⚙.
- **Busca de letras** em qualquer idioma/alfabeto: variantes de título e artista, comparação sem acento/pontuação, letra estática quando não há versão sincronizada.
- **Tradução** em sublinha (DeepL): ⚙ → Tradução. Crie uma chave grátis em deepl.com/pro-api (plano API Free, 500 mil caracteres/mês), cole no painel e escolha o idioma. A chave fica criptografada no PC; as letras são enviadas ao DeepL só para traduzir.
- **Encaixe nas bordas do monitor:** solte a janela no topo da tela para maximizar, ou na esquerda/direita para ocupar metade. Arraste de volta para o tamanho anterior.
- **Diagnóstico** no ⚙: mostra o que o Windows informou (app, título, artista) e o caminho do arquivo de log. Se uma música não for identificada, o app explica o motivo.
- Ajuste fino da sincronia: `]` adianta 0,1s, `[` atrasa 0,1s (Shift = 0,5s), `0` zera. Fica salvo por faixa.

## Sincronia
Só mostra letra sincronizada se a duração bater (±2s) com a faixa tocando. Se só houver versão com duração diferente, aparece o botão "Usar mesmo assim" (você decide).

## Adicionar sua banda ou criar um estilo
- `renderer/artists.js`: coloque o nome na lista do tema desejado (`BAND_DB`) ou crie um visual exclusivo em `BAND_STYLES`.
- `renderer/themes.js`: cores, fonte e efeito de cada tema.

## Observações
- O app não remove anúncios dos serviços de música (com Premium não aparecem).
- Letras vêm do LRCLIB (gratuito); gêneros, do MusicBrainz.
- Somente Windows 10/11.

## Novidades da 1.1.1
- **Pré-visualização de encaixe**: ao arrastar a janela até o topo (tela cheia) ou até a borda esquerda/direita (metade da tela), aparece um retângulo translúcido mostrando onde ela vai encaixar, como no Windows.
- **Painel ⚙ fecha ao clicar fora** (também com Esc ou ao trocar de app).
- **Letra em branco**: o cache antigo é zerado na primeira abertura (seus ajustes são mantidos), entradas vazias são descartadas, e se vier letra vazia aparece uma mensagem com "Tentar de novo". O painel ⚙ → Diagnóstico mostra a linha "Letra: …" e o caminho do arquivo de log.

## Novidades da 1.2.0
- **Segunda fonte de letras (NetEase)**: quando o LRCLIB não tem letra sincronizada confiável, o app tenta o NetEase Cloud Music (sem chave nem cadastro). A regra anti-dessincronia é a mesma: a duração tem que bater (±2 s) e a letra não pode passar do fim da música. A fonte aparece na barra de status.
- **Ícone na bandeja**: clique alterna mostrar/esconder. Menu (botão direito): sempre no topo, modo "só a linha atual", "Fechar (X) manda para a bandeja", iniciar com o Windows (só no app instalado) e sair. Só abre uma cópia do app por vez.
- **Modo "só a linha atual"** (botão ▬ da barra ou menu da bandeja): faixa fina, sempre por cima, só a linha cantada (e a tradução). Arraste por qualquer ponto; passe o mouse para ver os botões.
- **Lembra posição e tamanho** (normal e mini, separados). Se o monitor sumir, a janela volta para um lugar visível.
- **Capa do álbum** (iTunes, sem chave) ao lado do título e **tema com as cores da capa** (escolha "Cores da capa" ou deixe o Automático usar quando a banda não tem tema).
- **Pré-visualização**: passe o mouse sobre um tema ou fonte para ver ao vivo; sair restaura.
- **Tema próprio**: 4 cores + fonte, salvar, atualizar e excluir.
- **Sliders**: força do gradiente e opacidade do fundo. **Borda preta fina** (liga/desliga).
- Ícone próprio do app (`assets/`, gerado por `scripts/make-icons.js`).
