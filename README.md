# juca — skills do Universo Curioso

## cartoon-audio-short
Skill do Claude que produz shorts verticais de animação (9:16, 1080x1920) para o canal **Universo Curioso** (@universo.curioso.ia):

- 10 ideias ou briefing completo (falas exatas, várias vozes, direção de cena, textos na tela);
- checagem dos fatos com fontes antes de gravar;
- narração e vozes na ElevenLabs (Marlon, Eduardo, Sofia, Daniel);
- personagens 2D em mundo 3D (three.js) com contorno de nanquim, câmera dinâmica e profundidade de campo;
- trilha e efeitos sintetizados (marcha, faroeste, mistério, quirky, lofi, aventura, natureza e medley), sempre **abaixo da narração** (trava automática de −10 dB);
- legendas dinâmicas palavra a palavra, títulos de destaque, letterbox e tela final;
- revisão obrigatória em 2 passadas (cortes x fala, cenas, legendas e áudio);
- aprovação do usuário antes de qualquer agendamento no Buffer (YouTube Shorts, TikTok, Instagram Reels), respeitando o limite diário do YouTube.

Estrutura:
- `cartoon-audio-short/SKILL.md` — instruções da skill
- `cartoon-audio-short/kit/web` — motor (main.js), elenco (cast.js, worms.js, toonbase.js), texturas (paint.js), história do último vídeo
- `cartoon-audio-short/kit/tools` — linha do tempo, cortes de voz, trilha, efeitos, mixagem, legendas, títulos, finalização e revisão
- `cartoon-audio-short/kit/example` — os 5 vídeos já feitos (barba, enjoo, aura, natal, vermes) com briefings, histórias e áudio

Para instalar no Claude: compacte a pasta `cartoon-audio-short` (ou use o arquivo `cartoon-audio-short.skill`) e adicione como skill.
