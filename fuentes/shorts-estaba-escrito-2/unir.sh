#!/bin/bash
# unir.sh <id>: une gancho + tramos con la mezcla a -14 LUFS. No hace nada si todavía falta algo.
cd "$(dirname "$0")/trabajo/$1"; N=$(python3 -c "import json,math;print(math.ceil(round(json.load(open('plan.json'))['dur']*24)/240))")
[ -f mezcla.ok ] && [ -f pre/part_000000.mp4 ] && [ "$(ls part_??????.mp4 | wc -l)" = $N ] || { rmdir uniendo 2>/dev/null; exit 0; }
[ -f ../../entrega/$1.mp4 ] && exit 0
G=$(ffmpeg -hide_banner -i mezcla.wav -af ebur128=peak=true -f null - 2>&1 | awk '/I:/{i=$2} /Peak:/{p=$2} END{g=-14-i; m=-1.2-p; if(g>m)g=m; print g}')
(echo "file 'pre/part_000000.mp4'"; ls part_??????.mp4 | sed "s/.*/file '&'/") > l.txt
ffmpeg -y -v error -f concat -safe 0 -i l.txt -i mezcla.wav -map 0:v -map 1:a -af "volume=${G}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000" -c:v libx264 -preset medium -crf 18 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -g 48 -c:a aac -b:a 192k -ar 48000 -movflags +faststart /tmp/$1.mp4 && mv /tmp/$1.mp4 ../../entrega/$1.mp4 && echo "LISTO $1 ganancia $G dB"
