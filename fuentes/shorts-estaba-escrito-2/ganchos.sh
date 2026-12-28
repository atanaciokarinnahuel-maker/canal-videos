#!/bin/bash
# Render de los ganchos (pre/) y de cualquier primer tramo que falte; une cada Short que quede completo
cd "$(dirname "$0")"; mkdir -p entrega; R="nice node ../../plantillas/escultura3d/render.js full ../largo-02-estaba-escrito/video 0"; export R
ls trabajo | xargs -P2 -I{} sh -c 'export VERT=1; [ -f trabajo/{}/pre/part_000000.mp4 ] || PLAN=trabajo/{}/pre/plan.json $R 240 | tail -1; case {} in 01*|02*) [ -f trabajo/{}/part_000000.mp4 ] || PLAN=trabajo/{}/plan.json $R 240 | tail -1;; esac; ./unir.sh {}'
