#!/usr/bin/env python3
"""Los 10 Shorts de "Estaba escrito (Parte 2)": tramos del largo elegidos frase por frase, sin voz nueva.
Cada tramo: (primeras palabras, últimas palabras). El orden es el del Short, no el del largo.
Uso: python3 shorts.py   → crea trabajo/<id>/ con plan.json (qué segundo del largo va en cada momento), voz.wav e info.json."""
import json, os, re, unicodedata, wave
import numpy as np
L = '../largo-02-estaba-escrito/video/'
SHORTS = [
 ('01-tus-obras', ['TUS OBRAS', 'NO ALCANZAN'], [('Tus obras nunca', 'Las mias tampoco'), ('La Biblia dice que la paga', 'no tenemos con que'), ('Por eso murio Jesus', 'El tomo tu lugar'), ('Por gracia sois', 'seras salvo')]),
 ('02-ladron', ['NO TENÍA NADA', 'PARA OFRECER'], [('Lo crucifican entre', 'hoy estaras conmigo en el paraiso'), ('Por eso Dios podia', 'Consumado es')]),
 ('03-salmo-22', ['NO LO ESCRIBIÓ', 'UN TESTIGO'], [('Un hombre conto', 'me has desamparado'), ('Siglos despues ese', 'Tal como estaba escrito')]),
 ('04-isaias-53', ['SI ERA INOCENTE', '¿POR QUÉ MURIÓ?'], [('Lo arrestan', 'y lo llevo el')]),
 ('05-traspasaron', ['¿CUÁNDO FUE', 'TRASPASADO DIOS?'], [('un soldado le abre', 'que fue traspasado'), ('Y Tomas dijo que', 'sino creyente'), ('Y Tomas solo', 'y Dios mio')]),
 ('06-murio-y-vivira', ['PRIMERO MUERE…', 'Y DESPUÉS VIVE'], [('Isaias habia escrito algo', 'pues ha resucitado como dijo')]),
 ('07-daniel-9', ['EL MESÍAS', 'TENÍA QUE MORIR'], [('En Babilonia', 'Y vino')]),
 ('08-burro', ['UN REY…', 'EN UN BURRO'], [('Zacarias le anuncia', 'Crucificale')]),
 ('09-belen', ['700 AÑOS ANTES', 'DIJO DÓNDE NACERÍA'], [('Y donde iba', 'Jesus nacio justo ahi')]),
 ('10-virgen', ['UNA SEÑAL', 'IMPOSIBLE'], [('Isaias recibe una', 'llamado Dios Fuerte')]),
]
n_ = lambda s: re.sub(r'[^a-z0-9ñ ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('ñ', '\1')) if unicodedata.category(c) != 'Mn').replace('\1', 'ñ')).strip()
W = json.load(open(L + 'words.json'))['words']; T = [n_(w['text']) for w in W]; I = json.load(open(L + 'info.json'))
def busca(f, desde=0):
    k = n_(f).split()
    for i in range(desde, len(T) - len(k) + 1):
        if T[i:i + len(k)] == k: return i, i + len(k) - 1
    raise SystemExit('No está: ' + f)
if __name__ == '__main__':
    r = wave.open(L + 'voz.wav'); SR = r.getframerate(); V = np.frombuffer(r.readframes(r.getnframes()), np.int16).astype(float)
    # cortes en el silencio real: las marcas de palabra se corren hasta 0,15 s
    E = np.sqrt((V[:len(V) // 480 * 480].reshape(-1, 480) ** 2).mean(1)); calla = lambda k: E[max(0, k - 4):k + 1].max() < 90
    def inicio(t, ant):
        k = int(t * 100) + 1; tope = max(0, int((ant - .1) * 100))
        q = next((x for x in range(k, tope, -1) if calla(x)), None)
        return max(0, q / 100 - .03) if q else (tope + int(np.argmin(E[tope:k + 2]))) / 100
    def final(t, tope):
        q = next((x for x in range(int(t * 100) - 3, int(tope * 100)) if E[x:x + 5].max() < 90), None)
        if q is None: a = int(t * 100) - 3; return (a + int(np.argmin(E[a:int(tope * 100)]))) / 100
        while q < tope * 100 and E[q] < 90: q += 1
        return q / 100 - .02
    # duración redondeada al cuadro (24 por segundo) para que imagen y voz no se corran
    for id, gancho, tr in SHORTS:
        D = f'trabajo/{id}'; os.makedirs(D, exist_ok=True); seg = []; t = 0; voz = []
        for k, (a, b) in enumerate(tr):
            i, _ = busca(a); _, j = busca(b, i); ant = W[i - 1]['end'] if i else 0; sig = W[j + 1]['start'] if j + 1 < len(W) else I['dur']
            ult = k == len(tr) - 1; ini = inicio(W[i]['start'], ant); fin = final(W[j]['end'], min(sig + .1, W[j]['end'] + (.45 if not ult else .6))); d = int((fin - ini) * 24) / 24; cola = .55 if ult else 0
            x = V[int(ini * SR):int(ini * SR) + int(round(d * SR))].copy(); m = int(.02 * SR); x[:m] *= np.linspace(0, 1, m); m = int(.05 * SR); x[-m:] *= np.linspace(1, 0, m)
            x = np.pad(x, (0, int(round((round((d + cola) * 24) / 24) * SR)) - len(x))); dd = len(x) / SR
            seg.append(dict(s=round(t, 4), d=round(dd, 4), t=round(ini, 4), tope=round(sig - .14, 4), voz=round(d, 4), pausa=round(W[i]['start'] - ant, 2))); voz.append(x); t += dd
        dur = round(t * 24) / 24; x = np.concatenate(voz); w = wave.open(D + '/voz.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x, -32767, 32767).astype(np.int16).tobytes()); w.close()
        dentro = lambda u, s: s['t'] - .15 <= u < s['t'] + s['voz']; m = lambda u, s: max(0, round(u - s['t'] + s['s'], 3))
        cl = []
        for s in seg:
            c0 = [c for c in I['climas'] if c[1] <= s['t'] + .3][-1][0]
            for c, u in [[c0, s['t']]] + [c for c in I['climas'] if s['t'] + .3 < c[1] < s['t'] + s['voz']]:
                if not cl or cl[-1][0] != c: cl.append([c, m(u, s)])
        info = dict(dur=dur, climas=cl, sonidos=sorted([dict(q, t=m(q['t'], s)) for s in seg for q in I['sonidos'] if dentro(q['t'], s)] + [dict(t=0, s='golpe', g=.8)], key=lambda q: q['t']),
                    frases=[dict(f, ini=m(f['ini'], s), fin=m(min(f['fin'], s['t'] + s['voz']), s)) for s in seg for f in I['frases'] if dentro(f['ini'], s)],
                    planos=[m(p, s) for s in seg for p in I['planos'] if s['t'] < p < s['t'] + s['voz']])
        json.dump(info, open(D + '/info.json', 'w')); json.dump(dict(dur=dur, gancho=gancho, seg=seg), open(D + '/plan.json', 'w'), ensure_ascii=False)
        print(id, dur, 's', round(dur * 24), 'cuadros', [(s['t'], s['voz'], s['pausa']) for s in seg]); print('   ', ' '.join(w['text'] for s in seg for w in W if s['t'] - .05 <= w['start'] < s['t'] + s['voz'] - .03))
