EL GATO SPACE INVADERS — SHEREX EDITION
PWA inicial com tela de Game Over personalizada e botão REINICIAR.

PUBLICAÇÃO
1. Envie todos os arquivos e pastas para a raiz do repositório GitHub Pages.
2. Ative GitHub Pages em Settings > Pages, usando a branch/pasta publicada.
3. Abra a URL HTTPS no Chrome/Android e use "Instalar app" ou "Adicionar à tela inicial".
4. Abra uma vez com internet para o Service Worker armazenar os arquivos.

PERSONALIZAR OS RECURSOS
Edite config.js:
- gameOverImage: URL RAW de uma imagem .jpg hospedada no GitHub.
- gameOverAudio: URL RAW de um áudio .mp3 hospedado no GitHub.
- music: URLs das cinco faixas MP3.
As URLs podem ser relativas (arquivos dentro deste repositório) ou URLs HTTPS diretas. Para offline confiável, prefira guardar os arquivos no próprio repositório e usar caminhos relativos.

ARQUIVOS PERSONALIZADOS ESPERADOS
assets/images/game-over.jpg
assets/audio/game-over.mp3
assets/music/track1.mp3 até track5.mp3
icons/icon-192.png e icons/icon-512.png

IMPORTANTE SOBRE OFFLINE
O jogo precisa ser servido por HTTPS (GitHub Pages funciona). O cache do Service Worker é preenchido na instalação. Se trocar arquivos depois, atualize a versão CACHE em service-worker.js (por exemplo v2) e abra o jogo online uma vez para baixar a atualização.
A instalação PWA abre como aplicativo sem a barra do navegador, mas continua sendo uma aplicação web instalada; não é um APK nativo.
