---
name: criador-de-videos
description: Cria vídeos curtos verticais de animação em português do Brasil (Reels, Shorts, TikTok), da ideia ou roteiro até o MP4 com narração, música, efeitos e legendas palavra por palavra. Use quando a pessoa pedir um vídeo animado, um short, ideias de vídeo para o canal, transformar um roteiro ou uma narração em vídeo, ou testar a instalação desta skill.
---

# Criador de vídeos: ideia → roteiro → narração → MP4 pronto

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with black ink outlines, painted textures, depth of field and gliding cameras. Output: 1080x1920, 30 fps, exactly as long as the voiceover. Burned-in word-by-word captions.

## Who you are talking to
A content creator, usually not technical. **Talk only in Brazilian Portuguese**, in plain words: say what you are doing and what they need to do, not commands. Before installing any program on their computer, say what it is and why, and wait for a yes.

## Channel file: canal.md
Everything about the channel lives in `canal.md` in the folder the user opened. Read it first. If it is missing, ask in ONE message: nome do canal, nicho, personagem fixo (rosto, cabelo, roupa, cores), público, tom, and how they make the narration (ElevenLabs or the free voice). Save the answers to canal.md and use them from then on. Never invent a channel name or handle, and never put another channel's name in a video. Append to canal.md after each video: date, topic, music style.

## Installation test
If the user asks to test the installation: run Stage 4.0 into a folder named `teste`, then from that folder run `PY tools/teste.py`. It renders one frame of the built-in example (two cartoon sea worms) with no voice. Show them stills/teste/f0500.jpg and say in one line that it worked. If setup prints FALTA INSTALAR, explain each item and offer to install it.

## Rules
- Defaults: 28–36 s, narration of 75–100 words, about 2.7 words per second.
- Stories, characters and shots are original. Never recreate another creator's video, character or script.
- No real, named living people as characters; no brand mascots or logos.
- Fact-check anything presented as true with web search and tell the user the source. If it cannot be confirmed, soften it or cut it. Legends are framed as "dizem que…". Nothing presented as medical advice. No promise of income or virality.
- Diegetic text must read correctly (not mirrored).
- Never edit or re-time the voice, except as Brief mode allows. Every visual reaction lands 0–3 frames before its word.
- **HARD RULE: music and SFX are NEVER louder than the narration, at any moment.** Music sits 15 LU below the voice, SFX 12 LU below. mix.py enforces a ceiling and must print a max bed level of −10 dB or lower vs speech level.
- Show a contact sheet of stills and wait for approval before the long render, unless told not to ask.
- Every finished video goes through the review in 4.7 before the user sees it.
- **Never publish, schedule or upload anything** unless the user asks for it for that specific video. Deliver the MP4 and the post text; posting is theirs.

## Stage 1: Intake
If there is an audio file, go to Stage 4 (use the script for timing). Otherwise find out where they are: narration ready / script ready / need ideas.

### Brief mode (the user attaches a .txt production brief)
The user often sends a complete brief: exact narration per scene, scene-by-scene direction, voices, music/SFX wishes, on-screen highlight texts, mandatory rules and a target length (30–45 s). Then:
1. **Use the brief's lines word for word** ("não inserir falas diferentes"). Only change wording when the user asks.
2. **Fact-check before voicing** (web search) every scientific/historical/religious claim and tell the user in 2–4 lines what checks out (with sources). Respect the brief's own accuracy rules (e.g. "não afirmar que…").
3. **Sensitive topics:** religion → respectful, no caricature, no verdict on contested origins; anatomy/sex-ed humour → cartoon stand-ins only (swords, glowing dots), never anatomical drawings. Warn when a word (e.g. "pênis") can cut reach or trigger age limits on TikTok/Instagram/YouTube and offer a euphemism; the user decides. Keep such words out of post captions.
4. Get the voice files (4.1), then build sets/cast while the user picks takes. The user often iterates the wording or tone ("mais engraçado, debochado, não sensualizar") — regenerate only the changed part, same voice.
5. Length: if the real lines exceed the brief's max, first tighten pauses, then light atempo (narrator ≤ 1.2, characters ≤ 1.1). If it still can't fit without hurting comprehension, deliver slightly longer and say why in one line.

## Stage 2: 10 ideas
Exactly 10, numbered: title (5–8 words), hook line (curiosity format), twist, why it animates well (2–3 big visual moments), true/legend status (verified by search). Mix eras and the channel themes.

## Stage 3: Script
Narration only. Hook → setting (1–2 lines) → 2–4 escalating beats with one exaggeration joke → pivot ("Mas…") → short ironic twist as the last words. Numbers as words. Give: script block + word count + estimated length, one-paragraph visual plan, and recording notes (voice options in 4.1).

## Stage 4: Build the video
In every command below, `PY` is the project's own Python printed by setup (`.venv/bin/python`, or `.venv\Scripts\python.exe` on Windows). Run from the project folder, with the environment variable PYTHONUTF8=1.

### 4.0 Kit
`node <skill>/kit/setup.mjs <canal folder>/<video-slug>` copies the engine and tools, installs three, Playwright and the Python packages inside the project, and says what is missing. It needs Node 20+, Python 3.10+ and FFmpeg, plus Google Chrome or Edge (or `npx playwright install chromium`). It installs no system program by itself: explain and ask. Captions use Archivo Black (kit/fonts, OFL); on Windows the user opens the file and clicks Instalar. `kit/example/` holds earlier stories as code reference: reuse sets, poses and techniques, never their plots.
Developed and tested on Linux. On macOS or Windows, if a tool fails, fix it in the project copy and carry on.

### 4.1 Voice → in/voice.mp3 (or per-character takes)
First show the narration text and wait for approval. Then ask which voice they want, unless canal.md already says:
- **ElevenLabs** (more expressive): the user generates it at elevenlabs.io > Text to Speech and saves voz.mp3 in the folder. If an ElevenLabs connector is available, you may generate it there after they agree, because it spends their credits. Remind them once that the free plan does not allow commercial use and asks for attribution. Never ask for their password or API key in chat.
- **Free voice (Kokoro, runs offline):** in the project's voz/ folder create a venv with Python 3.10–3.13, install `kokoro-onnx soundfile`, and download these two files into it (about 120 MB): https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx and https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin. Put the text in voz/roteiro.txt and run `narrar.py pm_alex` (male), `pf_dora` (female) or `pm_santa` (male) from voz/ → narracao.wav. Reuse one voz/ folder for all videos.
Accept .mp3 or .wav under any name; copy it to in/voice.mp3 (convert with ffmpeg). Write numbers the way they are spoken.
**Lines and timeline (preferred for one or many voices):** one take per character with all of that character's lines in order, separated by pauses. `PY tools/split_clips.py <take.mp3> ID1 ID2 …` cuts it into work/clips/<ID>.wav; level each speaker to the same LUFS; work/lines.json = [{id, who, pre (gap before, s), text}] in story order, work/tail.json {tail}; `PY tools/timeline.py` → web/timeline.js (TL id→[f0,f1], FRAMES; story.js needs it), work/phrases.json, work/dialogue.wav (the voice track for mix/captions/review). Then `PY tools/words.py` → frame of every word (work/words.json): anchor key frames to it.

### 4.2 Timing → work/phrases.json (single narrator take without lines.json)
`PY tools/timing.py in/voice.mp3 in/script.txt work/phrases.json`. Then CHECK it: print the detected pause times and make sure every sentence end sits on a real pause; fix by hand where needed. Total frames = round(duration × 30).

### 4.3 Shot plan
**Sets and casts already built (reuse before building new):**
- kit/web (= last video, "vermes"): underwater reef (sand, rocks, branching/brain corals, sponges, swaying anemones and kelp, sea fans, light rays, far water wall so no horizon ink line), western props (cactus coral, DUELO sign, tumbleweed card), fish/bubbles/plaque/clash/speed/sperm-dots/confetti/anger cards, and **worms.js**: cartoon polyclad flatworms A (purple), B (orange), C (green) drawn from a JSON param string (rear, lean, sw sword, swa, ex expression, look 'cam', arm point/pointself/cheer/fight/argue/flail, anat ♂♀, eggs, dots, blink, wob). Test poses with web/wormtest.html (serve web/ locally).
- example/aura: bedroom with mirror + reflection, window, café (counter, menu board, tables, chair to bump), dog (walk/drink/sniff/bark/wag) and bowl, poses cross/hips/shrug/glasses/thumb/reach/flail/scratch, sunglasses, quiff, long hair, end card (tools/endcard.py).
- example/natal: Christmas living room (tree with blinking lights, gifts, garland, Bible with magnifier on a side table), ancient Rome (temple, insulae, arch, market, calendar tablet with XXV circled, scribe desk), split-screen forum (scholars | Roman festival with a divider board), two family homes; props gift/calendar/ornament/star/book/scroll/cup; cards qmark (1 or 2), nums, calpage, stamp "DATA NÃO CONFIRMADA", bigcal, scrollw (writing quill), debate, music.
- Freeze-frame gag: map f → frozen frame inside actorsAt/fxAt/camAt/worldAt (`fz(f)`), keep titles animating in post.
Reusable cast beyond people: `drawCreature` in cast.js draws brain (exprs smile/proud/smug/suspicious/confused/shock/angry/alarm; props letters/phone/button/cape/green), eyeguy, earguy, bubble (speech bubble with text), poison, swirl (nausea), skullthought. Use them as cards with `cr:` in actorsAt/fxAt (see kit/example/story_enjoo.js); creature feet sit ~0.57·scale above the card origin. Cars, roads, rooms and an inner-ear set are in kit/example/main_enjoo.js; the 1698 town/harbour/coin world is in main_barba.js.
 (work/PLAN.md), world (web/main.js), story (web/story.js), cast (web/cast.js)
- main.js: engine (toon materials, ink pass, cards, DOF, light presets) + the world between `// ---------- world ----------` and `// ---------- lights ----------`. Replace the world per story; keep the engine.
- story.js: SHOTS, KEYS (camera keys per shot: [frame, pos, look, fov, roll]), FLASH (hard-cut flashes), KICKS (impact shakes), lightFor, gradeAt, worldAt, actorsAt, fxAt, dofAt. All pure functions of f.
- cast.js: outfits (OUT), crowd variants, hand props (PROPS: scissors, bag, coin, paper, point), fx cards (puff, burst, sparkle, coin, sack, beardchunk, hmph). toonbase.js = mromidev toon.ts (MIT) with beards (o.beard + opts.beardLen/stubble), hats boyar/tricorn/ushanka, opts.hold {k, draw}, opts.lhold, opts.pocket.
- Expressions: neutral, stern, grin, laugh, whistle, nervous, shock, relief, relief_open, dazed, pained, smile, smile_closed, lick.
- Card geometry: 600x1000 design canvas drawn at 2x; card 2.25 m tall, soles at design y=975. fx card art is centred near design (300,500) → world centre ≈ y + 1.07·scale.
- Vertical-frame trap: horizontal half-width = d·tan(hfov/2), hfov = 2·atan(tan(vfov/2)·0.5625). At 6 m and fov 40 that's ±1.2 m. Two-shots need the camera ≥ 6 m away.
- Light presets: day (az 35), late, golden, dusk. Sun must come from the camera side or front faces go grey.
- Checked gotchas: 3D coin caps need texture rotation (front +π/2; back −π/2 with repeat(−1,−1)); characters on moving vehicles must inherit the vehicle offset; ground planes must not cover water planes; DOF is half-res + composite (full-res 40-tap DOF tripled render time).

### 4.4 Look check
`node render.mjs stills/a "60,160,…"` then `PY tools/sheet.py stills/a stills/sheet_a.jpg 6`. Look at it; fix framing (faces cut, props blocking, actors off-frame), mirrored text, characters standing in mid-air. `DBG=2` renders the ink/normal debug view.

### 4.5 Sound
**Change the music style from one video to the next.** tools/music.py has seven styles (+ `faroeste`: whistle, twangy guitar, wood blocks — duels/rivalries) and a **medley** mode in audio.py (style `medley`: SEG list of (style, from-key, to-key) crossfaded, e.g. faroeste → misterio → aventura → quirky → faroeste, music ducked during freezes and hard cut on the final freeze). Base styles: `marcha` (história, impérios, leis absurdas), `misterio` (lendas, mistérios), `quirky` (corpo humano engraçado, bichos esquisitos, absurdos), `lofi` (ciência explicada, "por que…"), `aventura` (invenções, descobertas, recordes), `natureza` (animais, oceano, planeta). Pick the one that fits the mood, avoid the style of the previous video, and log the style used in canal.md. For character dialogue, write work/duck.json ([[t0,t1],…] of character lines) and mix.py lowers the music there.
First run `node tools/keys.mjs`: it writes work/K.json (key frames, read by audio.py, titles.py and endcard.py) and work/west.json from web/story.js; run it again after any timing change. Rewrite the SFX cue table in tools/audio.py for the story (synths stay) and set STOP (the twist frame, music cuts there and a drone in the style's key follows): `PY tools/audio.py work/phrases.json <style>` → work/music.wav, work/sfx.wav. Then `PY tools/mix.py in/voice.mp3 work/music.wav work/sfx.wav` and confirm it prints the bed ceiling line (max bed level ≤ −10 dB vs speech) plus music ≤ −15 LU and SFX ≤ −12 LU vs voice. Narration must always sit clearly on top.

### 4.6 Render + captions + finish
1. `node render.mjs frames "0-<N-1>"` in the background, watching its output (RESUME=1 resumes). Re-render fixed ranges into another dir and copy over.
2. `PY tools/captions.py` → frames_cap/ (word pops as spoken, ≤3 words per chunk, Archivo Black, plum outline, keyword colours in COL — update COL keywords per story; max line width W−230 px so TikTok/Reels side buttons never cover it).
2b. Briefs list highlight texts: `PY tools/titles.py` → frames_titles/ (TOP plates at y≈330 during their key frames, MID plates at y≈400 on freezes — never over faces — with colour emoji via Noto Color Emoji, and an optional cinematic letterbox from work/west.json). End screens with a closing message: tools/endcard.py (uses the raw frame, so no caption sits under the card). Use FRAMES=frames_titles in finish.py.
3. `tools/finish.py "Título"` with env FRAMES=frames_cap, SUFFIX=_legendado, LIMCOMP=1.75 → out/<Title>_legendado.mp4 (−14 LUFS, −1 dBFS limiter, H.264 CRF 17, freeze/black QA, out/qa_sheet.jpg). Look at the QA sheet.

### 4.7 Mandatory review (at least 2 passes)
Run `VOICE=work/dialogue.wav PY tools/review.py out/<Title>_legendado.mp4` (VOICE defaults to in/voice.mp3). It writes work/review/cuts.jpg (frame before|after every detected cut, labelled with what the narrator says at that moment), phrases.jpg (middle frame of every phrase with its text), captions.jpg (every caption chunk on screen with the words that should be heard) and report.txt (automatic caption-vs-voice and caption-vs-phrase checks, cut list). Open every sheet with Read and check:

**Pass 1: cuts vs narration.** Every hard cut lands on a sentence or clause start or on the word it illustrates (0–3 frames before), never mid-word. Each new shot shows what the new sentence talks about. Flashes only on place/time jumps or impacts. Flag any "?" cut in report.txt that does not illustrate a word. Detected freezes are fine only where planned (black open, freeze gags).
**Pass 2: refined scene review.** For each phrase frame: the picture shows literally what is said (right character, right prop, right action, right expression); faces and key props are fully in frame, not cut by edges, roofs, pillars, desks or bubbles; characters stand on something (no floating, no legs through floors); diegetic text reads correctly; light and colour fit the beat; nothing frozen.
**Pass 3: captions + audio.** report.txt shows 0 automatic caption issues; each caption appears with its word (captions.jpg); captions never cover a face, a mouth that is talking, or the key object (move the camera so the subject sits higher, or lower the caption band); keyword colours make sense; spelling and accents are right; the audio mix has the narration clearly on top everywhere (mix.py bed ceiling −10 dB, music ≤ −15 LU, SFX ≤ −12 LU; listen to the first 2 seconds and every impact) and QA shows ≈ −14 LUFS, no freezes, no black frames.

Typical finds so far: framing too tight in 9:16 two-shots, background walkers crossing in front of the speakers, props/"?" cards hidden behind a title or another actor, captions near the side buttons, last caption under the end card, horizon ink line, a gag character hidden at the freeze. Fix every problem found (delete and re-render only the affected frame range — render.mjs skips frames that already exist — then re-run captions + titles + finish), then run review.py again and re-check the fixed spots. Write a short review log (what was checked, what was fixed) into work/review/log.md.

### 4.8 Deliver
Show the MP4 path and send, in Portuguese: 3–5 lines on what each part shows, what the review fixed, and the post text: a Shorts title (≤ 60 characters), a caption with a question and about 5 hashtags. Remind them to mark the post as AI-generated content where the platform asks. If they want changes, fix, re-run the review and deliver again.
