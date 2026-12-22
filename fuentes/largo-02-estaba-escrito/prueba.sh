#!/bin/bash
# prueba.sh SALIDA "ancla1|ancla2|…" : un cuadro (al 60 %) de los planos cuyo inicio cae en cada segundo dado, en 4 procesos
cd "$(dirname "$0")/video"; S=$1; rm -rf $S frames; mkdir -p $S
python3 - "$2" > $S/t.txt <<'P'
import json,sys
i=json.load(open('info.json'));p=i['planos']+[i['dur']];o=set()
for q in map(float,sys.argv[1].split(',')):
    k=min(range(len(p)-1),key=lambda k:0 if p[k]<=q<p[k+1] else 9e9);o.add(round(p[k]+(p[k+1]-p[k])*.6,2))
print(*sorted(o),sep='\n')
P
for k in 0 1 2 3; do T=$(awk "NR%4==$k" $S/t.txt | paste -sd,); [ -n "$T" ] && node ../../../plantillas/escultura3d/render.js frames . $T 2>&1 | grep -iv " ms" & done; wait; mv frames/*.jpg $S/
ffmpeg -y -v error -pattern_type glob -i "$S/*.jpg" -vf "scale=640:-1,tile=4x${3:-8}:padding=4" -frames:v 1 $S.jpg
