#!/usr/bin/env python3
"""Revisor de retención: mide un Short terminado antes de entregarlo.
Uso: python3 revisar.py video.mp4 [words.json]
Es un control de ritmo y sonido hecho por nosotros; no predice vistas. La retención real está en YouTube Studio."""
import json, re, subprocess, sys
import numpy as np
v = sys.argv[1]; w = json.load(open(sys.argv[2]))['words'] if len(sys.argv) > 2 else None
sh = lambda *a: subprocess.run(a, capture_output=True)
pr = json.loads(sh('ffprobe', '-v', 'error', '-show_entries', 'stream=width,height,codec_type:format=duration,size', '-of', 'json', v).stdout)
vs = next(s for s in pr['streams'] if s['codec_type'] == 'video'); dur = float(pr['format']['duration'])
F = 10; raw = sh('ffmpeg', '-v', 'error', '-i', v, '-vf', f'fps={F},scale=54:96,format=gray', '-f', 'rawvideo', '-').stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(np.float32)
zona = f[:, :66]                                     # sin la franja de subtítulos: que cambie la imagen, no solo el texto
d = np.abs(np.diff(zona, axis=0)).mean((1, 2))
corte = np.flatnonzero(d > 9) / F                    # corte o golpe fuerte
cortes = [c for i, c in enumerate(corte) if i == 0 or c - corte[i - 1] > .25]
def quieto(k):                                       # tramo más largo sin cambio visible (comparando con 0,5 s antes)
    m = np.abs(zona[5:] - zona[:-5]).mean((1, 2)); best = cur = 0; fin = 0
    for i, x in enumerate(m):
        cur = cur + 1 if x < k else 0
        if cur > best: best, fin = cur, i
    return best / F, fin / F
q, qf = quieto(1.0); marcas = [0] + [float(c) for c in cortes] + [dur]; hueco = max((b - a, a) for a, b in zip(marcas, marcas[1:]))
ln = sh('ffmpeg', '-i', v, '-af', 'loudnorm=print_format=json', '-f', 'null', '-').stderr.decode(); L = json.loads(ln[ln.rindex('{'):ln.rindex('}') + 1])
sil = [float(x) for x in re.findall(r'silence_duration: ([\d.]+)', sh('ffmpeg', '-i', v, '-af', 'silencedetect=n=-42dB:d=0.4', '-f', 'null', '-').stderr.decode())]
R = [('Vertical 1080x1920', vs['width'] == 1080 and vs['height'] == 1920, f"{vs['width']}x{vs['height']}"),
     ('Dura menos de 3 min', dur <= 180, f'{dur:.1f} s'),
     ('Movimiento en el primer segundo', d[:F].mean() > 1.2, f'{d[:F].mean():.1f} (mínimo 1,2)'),
     ('Primer cambio fuerte antes de 3 s', bool(cortes) and cortes[0] <= 3, f'{cortes[0]:.1f} s' if cortes else 'ninguno'),
     ('Cambio fuerte cada 2,5 s o menos (promedio)', dur / (len(cortes) + 1) <= 2.5, f'cada {dur / (len(cortes) + 1):.1f} s ({len(cortes)} cambios)'),
     ('Ningún plano pasa de 4 s sin cambio fuerte', hueco[0] <= 4, f'{hueco[0]:.1f} s desde {hueco[1]:.1f} s'),
     ('Imagen nunca congelada más de 1 s', q <= 1, f'{q:.1f} s cerca de {qf:.1f} s'),
     ('Sin silencios de más de 0,8 s', not sil or max(sil) <= .8, f'{max(sil):.1f} s' if sil else 'ninguno'),
     ('Volumen entre -16 y -12 LUFS', -16 <= float(L['input_i']) <= -12, f"{L['input_i']} LUFS, pico {L['input_tp']} dB")]
if w: R += [('La voz empieza antes de 0,3 s', w[0]['start'] <= .3, f"{w[0]['start']:.2f} s"), ('Voz: 2,3 palabras por segundo o más', len(w) / w[-1]['end'] >= 2.3, f"{len(w) / w[-1]['end']:.2f}"), ('El final corta a menos de 1,3 s de la última palabra', dur - w[-1]['end'] <= 1.3, f"{dur - w[-1]['end']:.1f} s")]
for n, ok, x in R: print(('OK    ' if ok else 'FALLA ') + n + ': ' + x)
print(f'{sum(bool(r[1]) for r in R)} de {len(R)}')
