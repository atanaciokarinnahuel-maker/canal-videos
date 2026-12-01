#!/usr/bin/env bash
# Corta los 8 Shorts del largo "Estaba escrito (Parte 1)" ya terminado (con voz y música), sin voces nuevas.
# Formato vertical 1080x1920: el video del largo al centro, fondo difuminado del mismo video,
# arriba el capítulo y abajo el aviso del video completo.
# Uso: fuentes/shorts-estaba-escrito/cortar.sh <video_largo_final.mp4> <carpeta_salida>
set -e
src="$1"; sal="$2"; mkdir -p "$sal"
F=/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf
python3 - "$src" "$sal" > /tmp/cortes_$$.txt <<'PY'
import json, re, sys, unicodedata
sys.path.insert(0, 'fuentes/shorts-estaba-escrito'); from shorts import SHORTS, LARGO
norm = lambda s: re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn'))
W = json.load(open(LARGO + '/words.json'))['words']; T = [norm(w['text']) for w in W]
def find(ph, t):
    k = ph.split()
    for i in range(len(T) - len(k)):
        if W[i]['start'] >= t - 1 and T[i:i + len(k)] == k: return i, i + len(k) - 1
for n, s in enumerate(SHORTS, 1):
    a, _ = find(s['ini'], s['desde']); _, b = find(s['fin'], s['desde'])
    print(f"{n:02d}-{s['id']}|{W[a]['start'] - 0.3:.2f}|{W[b]['end'] + 0.9:.2f}|{s['cap'][0]}|{s['cap'][1]}")
PY
while IFS='|' read -r id t0 t1 capa capb; do
  d=$(python3 -c "print(round($t1-$t0,2))"); fo=$(python3 -c "print(round($t1-$t0-0.6,2))")
  ffmpeg -nostdin -y -v error -ss "$t0" -t "$d" -i "$src" -filter_complex "
    [0:v]split=2[a][b];
    [a]crop=iw:ih*0.74:0:0,scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=12:2,scale=1080:1920,eq=brightness=-0.12:saturation=0.8[bg];
    [b]scale=1080:608[fg];
    [bg][fg]overlay=0:656,
    drawtext=fontfile=$F:text='$capa':fontsize=44:fontcolor=0xf0cf86:x=(w-text_w)/2:y=420:shadowcolor=black@0.8:shadowx=2:shadowy=3,
    drawtext=fontfile=$F:text='$capb':fontsize=66:fontcolor=0xf6e9c8:x=(w-text_w)/2:y=490:shadowcolor=black@0.8:shadowx=3:shadowy=4,
    drawtext=fontfile=$F:text='Video completo en el canal\:':fontsize=40:fontcolor=0xf6e9c8:x=(w-text_w)/2:y=1330:shadowcolor=black@0.8:shadowx=2:shadowy=3,
    drawtext=fontfile=$F:text='ESTABA ESCRITO':fontsize=72:fontcolor=0xf0cf86:x=(w-text_w)/2:y=1390:shadowcolor=black@0.8:shadowx=3:shadowy=4,
    fade=in:st=0:d=0.3,fade=out:st=$fo:d=0.6[v];
    [0:a]afade=in:st=0:d=0.2,afade=out:st=$fo:d=0.6[au]" \
    -map "[v]" -map "[au]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$sal/$id.mp4"
  echo "$id: $d s, $(du -h "$sal/$id.mp4" | cut -f1)"
done < /tmp/cortes_$$.txt
rm -f /tmp/cortes_$$.txt
