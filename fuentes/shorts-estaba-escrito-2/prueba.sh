#!/bin/bash
# prueba.sh [ids…]: un cuadro por plano (más el gancho) de cada Short, en hojas de contacto trabajo/<id>/hoja.jpg
cd "$(dirname "$0")"; [ $# = 0 ] && set -- $(ls trabajo)
printf '%s\n' "$@" | xargs -P4 -I{} sh -c 'rm -rf trabajo/{}/frames-vert; T=$(python3 -c "
import json;i=json.load(open(\"trabajo/{}/info.json\"));p=json.load(open(\"trabajo/{}/plan.json\"));q=sorted({0,*i[\"planos\"],*[g[\"s\"] for g in p[\"seg\"]]})+[i[\"dur\"]]
print(*sorted({1.0,*[round(a+(b-a)*.6,2) for a,b in zip(q,q[1:]) if b-a>.3]}),sep=\",\")"); VERT=1 PLAN=trabajo/{}/plan.json node ../../plantillas/escultura3d/render.js frames ../largo-02-estaba-escrito/video $T | grep -v " ms"; ffmpeg -y -v error -pattern_type glob -i "trabajo/{}/frames-vert/*.jpg" -vf "scale=300:-1,tile=8x3:padding=4" -frames:v 1 trabajo/{}/hoja.jpg'
