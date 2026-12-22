import re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
VOZ = sys.argv[1] if len(sys.argv) > 1 else "pm_alex"
texto = open("roteiro.txt", encoding="utf-8").read()
k = Kokoro("kokoro-v1.0.int8.onnx", "voices-v1.0.bin")
partes, sr = [], 24000
for frase in re.split(r"(?<=[.!?…])\s+", texto.strip()):
    audio, sr = k.create(frase, voice=VOZ, speed=1.0, lang="pt-br")
    partes += [audio, np.zeros(int(sr * 0.25), dtype=np.float32)]
sf.write("narracao.wav", np.concatenate(partes), sr)
print("Pronto: narracao.wav,", round(sum(map(len, partes)) / sr, 1), "segundos")
