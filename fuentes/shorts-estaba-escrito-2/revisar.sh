#!/bin/bash
# revisar.sh <id>…: duración, sonoridad, negros, congelados, silencios y hoja de contacto (un cuadro cada 2 s) de cada Short terminado
cd "$(dirname "$0")"
for i in "$@"; do F=entrega/$i.mp4; echo "== $i $(du -h $F | cut -f1) $(ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv=p=0 $F | tr '\n' ' ') plan $(python3 -c "import json;print(round(json.load(open('trabajo/$i/info.json'))['dur'],3))")"
ffmpeg -hide_banner -i $F -vf "scale=270:-1,blackdetect=d=0.25:pix_th=0.05,freezedetect=n=0.0003:d=1.2" -af ebur128=peak=true,silencedetect=n=-45dB:d=1 -f null - 2>&1 | grep -E "black_start|freeze_s|silence_s|I: |Peak:" | grep -v "t: "; ffmpeg -y -v error -i $F -vf "fps=1/2,scale=230:-1,tile=10x4:padding=3" -frames:v 1 trabajo/$i/final.jpg; done
