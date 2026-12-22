#!/bin/bash
# Renderiza el video completo por tramos (4 procesos). Si se corta, volver a correrlo: saltea los tramos ya hechos.
cd "$(dirname "$0")/video"; N=$(python3 -c "import json;print(round(json.load(open('words.json'))['voice_dur']*24))")
seq 0 540 $((N-1)) | xargs -P4 -I{} sh -c 'f=$(printf "part_%06d.mp4" {}); [ -f $f ] || node ../../../plantillas/escultura3d/render.js full . {} $(({}+540)) 2>&1 | tail -1'
echo "tramos: $(ls part_??????.mp4 | wc -l)  cuadros: $N"
