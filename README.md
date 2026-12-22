# Criador de vídeos: skill para o Claude

Cria vídeos curtos verticais de animação em português do Brasil (Reels, Shorts e TikTok): roteiro, narração, música, efeitos e legendas palavra por palavra, até o MP4 pronto.

## Como instalar
1. Clique em **criador-de-videos.skill**, na lista de arquivos acima.
2. Clique na seta para baixo, à direita, para baixar.
3. No Claude, pelo computador, envie o arquivo em **Plugins > Add > Upload plugin** (ou em **Customize > Skills > + > Create skill > Upload a skill**).

Não use o botão verde "Code" para baixar: ele traz o projeto inteiro, e esse arquivo não serve para instalar.

## Como testar
Na aba Code do aplicativo do Claude, escreva:

    /criador-de-videos Faça o teste de instalação e me mostre a imagem.

Funcionou se aparecer uma cena com dois vermes marinhos de desenho animado.

## Requisitos
- Plano do Claude com acesso ao Claude Code
- Node 20+, Python 3.10+, FFmpeg e Google Chrome ou Edge (a skill avisa o que faltar)
- Narração: ElevenLabs ou a voz gratuita [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)

Créditos e licenças de terceiros: `criador-de-videos/CREDITOS.txt`.
