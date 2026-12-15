#!/bin/bash
# finish.sh "Title" : loudness gain to -14 LUFS + -1 dBFS limiter, H.264 CRF 17 + AAC, QA
set -e
cd "$(dirname "$0")/.."; mkdir -p out
T="$1"; SLUG=$(echo "$T" | iconv -f utf8 -t ascii//TRANSLIT | tr -cd 'A-Za-z0-9 _-' | tr ' ' '_')
I=$(ffmpeg -hide_banner -i work/mix.wav -af loudnorm=print_format=json -f null - 2>&1 | grep '"input_i"' | grep -oE '[-0-9.]+')
G=$(python3 -c "print(round(-14-($I)+${LIMCOMP:-0},2))")
echo "mix integrated $I LUFS -> gain $G dB"
ffmpeg -v error -y -framerate 30 -i ${FRAMES:-frames}/f%04d.jpg -i work/mix.wav -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.891:level=false:attack=2:release=60,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart "out/${SLUG}${SUFFIX}.mp4"
echo "--- QA"
ffprobe -v error -show_entries format=duration -of csv=p=0 "out/${SLUG}${SUFFIX}.mp4"
ffmpeg -hide_banner -i "out/${SLUG}${SUFFIX}.mp4" -af loudnorm=print_format=json -f null - 2>&1 | grep -E '"input_(i|tp)"'
ffmpeg -hide_banner -i "out/${SLUG}${SUFFIX}.mp4" -vf "freezedetect=n=0.001:d=0.4,blackdetect=d=0.05:pix_th=0.05" -an -f null - 2>&1 | grep -E "freeze_|black_" || echo "no freezes >=0.4s, no black frames"
ffmpeg -v error -y -i "out/${SLUG}${SUFFIX}.mp4" -vf "fps=1,scale=180:-1,tile=9x4" -frames:v 1 out/qa_sheet.jpg
echo "out/${SLUG}${SUFFIX}.mp4"
