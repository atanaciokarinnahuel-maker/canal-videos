#!/usr/bin/env python3
"""Arma la voz de un Short a partir de una grabación con tiempos por palabra.
Elige frases, saca las pausas muertas y deja words.json con los tiempos nuevos.
Uso (desde la carpeta del video): python3 apretar_voz.py corte.json
corte.json: {"voz":"ruta.mp3","palabras":"ruta words.json","pausa_max":0.2,"entre_frases":0.28,"velocidad":1.06,
             "frases":[{"t":"texto exacto","dios":true,"pausa":0.5}]}"""
import json, subprocess, sys, re, unicodedata
import numpy as np, scipy.io.wavfile as wf
SR = 48000
c = json.load(open(sys.argv[1]))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', c['voz'], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).copy()
W = json.load(open(c['palabras']))['words']
norm = lambda s: re.sub(r'[^a-z0-9ñ]', '', unicodedata.normalize('NFD', s.lower().replace('ñ', '\1')).encode('ascii', 'ignore').decode().replace('\1', 'n'))
N = [norm(w['text']) for w in W]
pmax = c.get('pausa_max', .2); entre = c.get('entre_frases', .28)
vel = c.get('velocidad', 1.0)
# volumen cada 5 ms para encontrar el silencio real (los tiempos por palabra traen silencio adentro)
H = int(.005 * SR); env = np.sqrt(np.convolve(x ** 2, np.ones(H * 4) / (H * 4), 'same'))[::H]
mudo = env < np.percentile(env, 95) * .035
fade = int(.006 * SR); out = []; words = []; frases = []; pos = 0; desde = 0
for f in c['frases']:
    q = [norm(p) for p in f['t'].split()]
    i = next((i for i in range(desde, len(N) - len(q) + 1) if N[i:i + len(q)] == q), None)
    if i is None: sys.exit('No encuentro la frase: ' + f['t'])
    j = i + len(q); desde = j; ini = pos / SR
    a = int(max(W[i]['start'] - .03, 0) / .005); b = int(min(W[j - 1]['end'] + .12, W[j]['start'] - .01 if j < len(W) else 1e9, len(x) / SR) / .005)
    while a < b and mudo[a]: a += 1
    while b > a and mudo[b - 1]: b -= 1
    a = max(0, a - 6); b = min(len(mudo), b + 14)
    # tramos con sonido; cada silencio interior se acorta a pausa_max
    tramos = []; k = a; ini_tr = a
    while k < b:
        if mudo[k]:
            m = k
            while m < b and mudo[m]: m += 1
            if (m - k) * .005 > pmax and m < b:
                mitad = int(pmax / .005 / 2); tramos.append((ini_tr, k + mitad)); ini_tr = m - mitad
            k = m
        else: k += 1
    tramos.append((ini_tr, b)); mapa = []
    for (u, v) in tramos:
        sig = x[u * H:v * H].copy(); k = min(fade, len(sig) // 2); sig[:k] *= np.linspace(0, 1, k); sig[-k:] *= np.linspace(1, 0, k)
        mapa.append((u * .005, v * .005, pos / SR)); out.append(sig); pos += len(sig)
    def nuevo(t):
        for (u, v, p) in mapa:
            if t < u: return p
            if t <= v: return p + t - u
        return pos / SR
    for w in W[i:j]: words.append({'text': w['text'], 'start': nuevo(w['start']), 'end': max(nuevo(w['end']), nuevo(w['start']) + .08), **({'dios': 1} if f.get('dios') else {})})
    frases.append({'t': f['t'], 'ini': ini, 'fin': pos / SR, 'dios': bool(f.get('dios'))})
    k = int(f.get('pausa', entre) * SR * vel); out.append(np.zeros(k, np.float32)); pos += k
y = np.concatenate(out)
if vel != 1:                           # acelera sin cambiar el tono
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={vel}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(r, np.float32)
    for o in words: o['start'] /= vel; o['end'] /= vel
    for o in frases: o['ini'] /= vel; o['fin'] /= vel
for o in words: o['start'] = round(o['start'], 3); o['end'] = round(o['end'], 3)
for o in frases: o['ini'] = round(o['ini'], 3); o['fin'] = round(o['fin'], 3)
wf.write('voz.wav', SR, y)
json.dump({'words': words, 'frases': frases, 'voice_dur': round(len(y) / SR, 3)}, open('words.json', 'w'), ensure_ascii=False, indent=0)
print(f'voz.wav {len(y)/SR:.2f} s · {len(words)} palabras · {len(words)/(len(y)/SR):.2f} palabras por segundo')
