#!/bin/bash
# Hoja de contacto: un cuadro por plano (al 60 %). Uso, desde la carpeta del video: bash <plantilla>/hoja.sh [desde] [hasta]
AQUI="$(cd "$(dirname "$0")" && pwd)"; rm -rf frames
[ -f info.json ] || node "$AQUI/render.js" frames 0; rm -rf frames
T=$(node -e "const p=require('$PWD/info.json').planos.slice(${1:-0},${2:-999});console.log(p.map(x=>(x[1]+x[2]*.6).toFixed(2)).join(','))")
node "$AQUI/render.js" frames "$T" && ffmpeg -y -v error -pattern_type glob -i 'frames/*.jpg' -vf "scale=330:-1,tile=7x2" -frames:v 1 hoja.jpg
