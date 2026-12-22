#!/bin/bash
# Arma el Short completo. Uso, desde la carpeta del video: bash <plantilla>/armar.sh salida.mp4
set -e; AQUI="$(cd "$(dirname "$0")" && pwd)"; rm -f part_*.mp4
N=$(python3 -c "import json;print(round(json.load(open('words.json'))['voice_dur']*30))"); K=$(nproc); P=$(( (N + K - 1) / K ))
for i in $(seq 0 $((K-1))); do node "$AQUI/render.js" full $((i*P)) $(((i+1)*P)) & done; wait
python3 "$AQUI/sonido.py"; ls part_*.mp4 | sed "s/.*/file '&'/" > lista.txt
ffmpeg -y -v error -f concat -safe 0 -i lista.txt -i mezcla.wav -af loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.79:level=disabled -c:v libx264 -preset medium -crf 20 -maxrate 12M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$1"
rm -f part_*.mp4 lista.txt; ls -la "$1"
