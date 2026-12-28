#!/bin/bash
# Render de los 10 Shorts en 4 procesos (tramos de 240 cuadros; saltea los hechos) y unión con el sonido en entrega/<id>.mp4
cd "$(dirname "$0")"; mkdir -p entrega
for d in trabajo/*/; do i=$(basename $d); N=$(python3 -c "import json;print(round(json.load(open('$d/plan.json'))['dur']*24))"); for a in $(seq 0 240 $((N-1))); do echo "$i $a"; done; done | xargs -P4 -L1 sh -c 'f=$(printf "trabajo/%s/part_%06d.mp4" $0 $1); [ -f $f ] || VERT=1 PLAN=trabajo/$0/plan.json nice node ../../plantillas/escultura3d/render.js full ../largo-02-estaba-escrito/video $1 $(($1+240)) 2>&1 | tail -1
  D=trabajo/$0; N=$(python3 -c "import json,math;print(math.ceil(round(json.load(open(\"$D/plan.json\"))[\"dur\"]*24)/240))"); [ $(ls $D/part_??????.mp4 | wc -l) = $N ] && mkdir $D/uniendo 2>/dev/null && ./unir.sh $0'
