#!/usr/bin/env python3
"""Sonido del motor "siluetas": música por climas, efectos anclados a cada golpe y mezcla con la voz.
Todo se genera acá (sin música de terceros). Lee info.json y voz.wav; escribe mezcla.wav a -14 LUFS aprox."""
import json, sys
import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR = 48000; I = json.load(open('info.json')); dur = I['dur']; n = int(dur * SR); rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, fc, tipo='low', o=2): return sg.sosfilt(sg.butter(o, np.array(fc) / (SR / 2), tipo, output='sos'), x)
def pon(bus, s, t, g=1, pan=0):
    i = int(t * SR)
    if i < 0: s = s[-i:]; i = 0
    j = min(n, i + len(s))
    if j > i: bus[i:j, 0] += s[:j - i] * g * np.sqrt(.5 * (1 - pan)); bus[i:j, 1] += s[:j - i] * g * np.sqrt(.5 * (1 + pan))
R = lambda d: rng.standard_normal(int(d * SR))
def barrido(d, f0, f1, q=.5):      # ruido con filtro que se mueve
    x = R(d); k = 24; L = len(x) // k + 1; out = np.zeros(len(x) + L)
    for i in range(k):
        f = f0 * (f1 / f0) ** (i / k); a = i * L; seg = x[max(0, a - L):a + 2 * L]; y = filt(seg, [f * (1 - q * .6), min(f * (1 + q), 20000)], 'band'); w = np.hanning(2 * L); z = y[min(a, L):][:2 * L]; out[a:a + len(z)][:len(z)] += (z * w[:len(z)])[:len(out[a:a + len(z)])]
    return out[:len(x)]
def fx(s):
    if s in ('soplo', 'soplo2'):
        d = .42; t = T(d); y = barrido(d, 400, 5200) if s == 'soplo' else barrido(d, 4200, 500); return y * np.exp(-((t - .17) / .085) ** 2) * 1.6
    if s == 'golpe': t = T(.9); return np.sin(TAU * np.cumsum(44 + 95 * np.exp(-t * 26)) / SR) * np.exp(-t * 5) * 1.1 + filt(R(.9), 1800) * np.exp(-t * 30) * .7
    if s == 'trueno': t = T(2.4); return np.sin(TAU * np.cumsum(34 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 2.3) * 1.2 + filt(R(2.4), 420) * np.exp(-t * 3) * 1.6 + filt(R(2.4), 3500) * np.exp(-t * 22) * .5
    if s == 'latido': t = T(.7); u = np.maximum(t - .19, 0); return np.sin(TAU * np.cumsum(40 + 45 * np.exp(-t * 30)) / SR) * np.exp(-t * 11) * 1.2 + np.sin(TAU * np.cumsum(38 + 40 * np.exp(-u * 30)) / SR) * np.exp(-u * 12) * (t > .19) * .9
    if s == 'campana': t = T(2.6); return sum(a * np.sin(TAU * f * t) * np.exp(-t * k) for f, a, k in [(587, .5, 1.6), (1174, .3, 2.4), (1762, .16, 3.4), (2959, .08, 5)]) * np.minimum(1, t * 300)
    if s == 'chispa': t = T(.5); return np.sin(TAU * rng.choice([1174, 1397, 1760, 2093]) * t) * np.exp(-t * 11) * np.minimum(1, t * 300)
    if s == 'sube': d = 2.3; t = T(d); return (barrido(d, 200, 6000) * 1.1 + .25 * np.sin(TAU * np.cumsum(110 * 2 ** (t / d * 2)) / SR)) * (t / d) ** 2.2
    if s == 'tension': d = 1.0; t = T(d); return (np.sin(TAU * nota(81) * t) + np.sin(TAU * nota(82) * t) + .7 * np.sin(TAU * nota(75) * t)) * (.6 + .4 * np.sin(TAU * 11 * t)) * (t / d) ** 1.6 * .4
    if s == 'filo': t = T(1.5); return sum(np.sin(TAU * f * t + i) * a for i, (f, a) in enumerate([(3120, .3), (4630, .22), (6210, .14), (7850, .1)])) * np.exp(-t * 4) * np.minimum(1, t * 60) + barrido(1.5, 2500, 9000)[:len(t)] * np.exp(-((t - .1) / .07) ** 2)
    if s == 'madera': t = T(.4); return sum(np.sin(TAU * f * t) * np.exp(-t * k) for f, k in [(210, 24), (340, 34), (560, 48)]) * .7 + filt(R(.4), 2500) * np.exp(-t * 45) * .8
    if s == 'piedra': t = T(.35); f = rng.uniform(90, 150); return np.sin(TAU * f * t) * np.exp(-t * 24) + filt(R(.35), [300, 2600], 'band') * np.exp(-t * 32) * 1.3
    if s == 'paso': t = T(.22); return filt(R(.22), [150, 1800], 'band') * np.exp(-t * 26) * np.minimum(1, t * 120)
    if s == 'soga': t = T(.9); return filt(R(.9), [700, 3600], 'band') * np.abs(np.sin(TAU * 3.4 * t)) ** 5 * .8
    if s == 'ramas': t = T(1.1); c = np.zeros(len(t)); 
    if s == 'ramas':
        for _ in range(16): i = rng.integers(0, len(t) - 2500); c[i:i + 2400] += rng.standard_normal(2400) * np.exp(-np.arange(2400) / 260) * rng.uniform(.3, 1)
        return filt(c, [900, 6000], 'band')
    if s == 'fuego': d = 1.9; t = T(d); c = (rng.random(len(t)) > .9994) * rng.uniform(1, 5, len(t)); return (filt(R(d), 500) * 1.5 + filt(sg.lfilter([1], [1, -.96], c), 1500, 'high') * .5) * np.minimum(1, t * 8) * np.minimum(1, (d - t) * 2)
    if s == 'viento': d = 2.6; t = T(d); return filt(R(d), [180, 900], 'band') * (.5 + .5 * np.sin(TAU * .4 * t - 1)) * np.minimum(1, t * 2) * np.minimum(1, (d - t) * 1.5) * 1.3
    if s == 'rio': d = 4.4; t = T(d); return filt(R(d), [500, 3800], 'band') * (.6 + .25 * np.sin(TAU * 1.7 * t) + .15 * np.sin(TAU * 4.3 * t)) * np.minimum(1, t * 2) * np.minimum(1, (d - t)) * .5
    if s == 'brillo': d = 2.8; t = T(d); return sum(np.sin(TAU * nota(m) * t + m) * (.6 + .4 * np.sin(TAU * (3 + i) * t)) for i, m in enumerate((74, 78, 81, 86, 90))) * np.minimum(1, t * 3) * np.exp(-t * 1.1) * .32
    if s == 'coro': d = 4.2; t = T(d); y = sum(sg.sawtooth(TAU * nota(m) * (1 + e) * t + m) for m in (50, 57, 62, 66, 69) for e in (-.004, .0, .005)); return filt(y, 1500) * np.minimum(1, t * 5) * np.minimum(1, (d - t) / 2) * .16
    if s == 'moneda': t = T(.7); b = rng.uniform(.9, 1.15); return sum(g * np.sin(TAU * f * b * t) * np.exp(-t * k) for f, g, k in [(2850, .3, 11), (4410, .26, 13), (6730, .16, 18), (9120, .08, 26)]) * np.minimum(1, t * 900)
    if s == 'pezuna': t = T(.25); return np.sin(TAU * np.cumsum(60 + 70 * np.exp(-t * 40)) / SR) * np.exp(-t * 19) + filt(R(.25), 900) * np.exp(-t * 32) * .6
    if s == 'papel': t = T(.55); return filt(R(.55), [1400, 8000], 'band') * np.exp(-((t - .2) / .13) ** 2) * (.55 + .45 * np.sin(TAU * 27 * t)) * .9
    raise SystemExit('Sonido desconocido: ' + s)
TAU = 2 * np.pi
FX = np.zeros((n, 2)); cache = {}
for k, q in enumerate(I['sonidos']): pon(FX, fx(q['s']), q['t'], q['g'], [-.3, .3, 0][k % 3] if q['s'] not in ('golpe', 'trueno', 'latido') else 0)
# música: acordes largos + pulso según el clima
CL = {'misterio': ([50, 57, 62, 65], [46, 53, 58, 62], .55, 1.2), 'ternura': ([50, 57, 62, 66], [43, 55, 59, 62], .7, .8), 'camino': ([50, 57, 62, 65], [48, 55, 60, 64], .7, .55), 'vacio': ([38, 50, 57], [38, 50, 58], .35, 0), 'tension': ([38, 50, 53, 56], [37, 49, 52, 56], .9, .42), 'gloria': ([50, 57, 62, 66, 69], [43, 55, 59, 62, 67], .95, .6)}
MU = np.zeros((n, 2)); cl = I['climas']
for i, (c, a) in enumerate(cl):
    z = cl[i + 1][1] if i + 1 < len(cl) else dur; A, B, g, pulso = CL[c]; t0 = a; j = 0
    while t0 < z - .05:
        d = min(2.6, z - t0); t = T(d + .9); env = np.minimum(1, t / .35) * np.minimum(1, (d + .9 - t) / .85); y = np.zeros(len(t))
        for m in (A if j % 2 == 0 else B): f = nota(m); y += .5 * np.sin(TAU * f * t) + .22 * sg.sawtooth(TAU * f * 1.003 * t) + .22 * sg.sawtooth(TAU * f * .997 * t)
        y = filt(y, 900 if c != 'gloria' else 1900) * env * g * .16; pon(MU, y, t0, 1, -.25); pon(MU, np.roll(y, 500), t0, 1, .25); t0 += d; j += 1
    if pulso:
        k = 0; t0 = a
        while t0 < z - .1:
            t = T(.5); pon(MU, np.sin(TAU * np.cumsum(48 + 40 * np.exp(-t * 32)) / SR) * np.exp(-t * 9), t0, .34 * g * (1 if k % 2 == 0 else .6))
            if c in ('camino', 'gloria', 'ternura'): t = T(1.4); f = nota([62, 69, 66 if c != 'camino' else 65, 74][k % 4]); pon(MU, (np.sin(TAU * f * t) + .4 * np.sin(TAU * 2 * f * t) * np.exp(-t * 3)) * np.exp(-t * 3.2) * np.minimum(1, t * 300), t0, .11, .35 * (-1) ** k)
            t0 += pulso; k += 1
# voz: cuerpo, presencia y sala en lo que dice Dios
sr, v = wf.read('voz.wav'); v = v.astype(np.float64); v = v[:n] if len(v) >= n else np.pad(v, (0, n - len(v)))
v = filt(v, 70, 'high'); v += .35 * filt(v, [2600, 6000], 'band'); v /= np.percentile(np.abs(v), 99.7) / .55; v = np.tanh(v * 1.25) / 1.1
ir = R(1.6) * np.exp(-T(1.6) * 3.6); ir = filt(ir, 3600); ir /= np.sqrt((ir ** 2).sum()); VZ = np.stack([v, v], 1)
for f in I['frases']:
    if f['dios']: a, b = int(f['ini'] * SR), int(f['fin'] * SR); w = sg.fftconvolve(v[a:b], ir)[: n - a] * .4; VZ[a:a + len(w), 0] += w; VZ[a:a + len(w), 1] += np.roll(w, 700)
env = filt(np.abs(v), 6); env = np.clip(env / (np.percentile(env, 90) + 1e-9), 0, 1)[:, None]
import os; fondo = (MU * (1 - .5 * env) * .8 + FX * (1 - .35 * env) * .34) * float(os.environ.get('FONDO', 1))  # FONDO=.7 baja música y efectos
# control: la voz tiene que quedar unos 8 dB sobre el fondo (banda del habla) en cada frase; si no, baja el fondo ahí
hv, hf = filt(v, [300, 4000], 'band'), filt(fondo.mean(1), [300, 4000], 'band'); gan = np.ones(n); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); peor = 99
paso = int(.4 * SR); nivel = db(hv[np.abs(hv) > .02])
for a in range(0, n - paso, paso // 2):
    s_ = hv[a:a + paso]; vz = db(s_)
    if vz < nivel - 9: continue             # colas de palabra y pausas: ahí pueden sonar los efectos
    r = vz - db(hf[a:a + paso]); peor = min(peor, r)
    if r < 8: gan[a:a + paso] = np.minimum(gan[a:a + paso], max(.22, 10 ** ((r - 8) / 20)))
gan = np.convolve(np.pad(gan, 2400, 'edge'), np.ones(4800) / 4800, 'same')[2400:-2400]; fondo *= gan[:, None]
print(f'voz sobre fondo, peor tramo: {peor:.1f} dB antes de corregir; fondo bajado en {(gan < .98).mean() * 100:.0f} % del tiempo (máximo {20 * np.log10(gan.min()):.1f} dB)')
tr = [(db(hv[a:a + paso]), db(filt(fondo.mean(1), [300, 4000], 'band')[a:a + paso])) for a in range(0, n - paso, paso * 3)]; tr = [x - y for x, y in tr if x >= nivel - 9]
print(f'después: mediana {np.median(tr):.1f} dB, peor {min(tr):.1f} dB')
mz = VZ + fondo
fin = np.minimum(1, (dur - np.arange(n) / SR) / .35)[:, None]; mz *= np.clip(fin, 0, 1)
mz = np.tanh(mz * .95 / max(1, np.percentile(np.abs(mz), 99.95) / .95)); wf.write('mezcla.wav', SR, (mz * .93 * 32767).astype(np.int16)); print('mezcla.wav', round(dur, 2), 's')
