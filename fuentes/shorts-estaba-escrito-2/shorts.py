#!/usr/bin/env python3
"""Los 10 Shorts de "Estaba escrito (Parte 2)": tramos del largo elegidos frase por frase, sin voz nueva.
Cada tramo: (primeras palabras, últimas palabras). El orden es el del Short, no el del largo.
Uso: python3 shorts.py   → crea trabajo/<id>/ con plan.json (qué segundo del largo va en cada momento), voz.wav e info.json."""
import json, os, re, unicodedata, wave
import numpy as np
L = '../largo-02-estaba-escrito/video/'
SHORTS = [
 ('01-tus-obras', ['¿ALCANZA CON SER', 'BUENA PERSONA?'], [('Tus obras nunca', 'Las mias tampoco'), ('La Biblia dice que la paga', 'no tenemos con que'), ('Por eso murio Jesus', 'El tomo tu lugar'), ('Por gracia sois', 'seras salvo')]),
 ('02-ladron', ['NO TENÍA NADA', 'PARA OFRECER'], [('Lo crucifican entre', 'hoy estaras conmigo en el paraiso'), ('Por eso Dios podia', 'Consumado es')]),
 ('03-salmo-22', ['NO LO ESCRIBIÓ', 'UN TESTIGO'], [('Un hombre conto', 'me has desamparado'), ('Siglos despues ese', 'Tal como estaba escrito')]),
 ('04-isaias-53', ['SI ERA INOCENTE', '¿POR QUÉ MURIÓ?'], [('Lo arrestan', 'y lo llevo el')]),
 ('05-traspasaron', ['¿CUÁNDO FUE', 'TRASPASADO DIOS?'], [('un soldado le abre', 'que fue traspasado'), ('Y Tomas dijo que', 'sino creyente'), ('Y Tomas solo', 'y Dios mio')]),
 ('06-murio-y-vivira', ['700 AÑOS ANTES', 'DE LA TUMBA VACÍA'], [('Isaias habia escrito algo', 'pues ha resucitado como dijo')]),
 ('07-daniel-9', ['EL MESÍAS TENÍA', 'FECHA LÍMITE'], [('En Babilonia', 'Y vino')]),
 ('08-burro', ['¿UN REY…', 'EN UN BURRO?'], [('Zacarias le anuncia', 'Crucificale')]),
 ('09-belen', ['CUMPLIÓ LA PROFECÍA', 'SIN SABERLO'], [('Y donde iba', 'Jesus nacio justo ahi')]),
 ('10-virgen', ['¿UN NIÑO LLAMADO', 'DIOS FUERTE?'], [('Isaias recibe una', 'llamado Dios Fuerte')]),
]
TOMAS = [(637, 645), (343.5, 335), (32, 45), (272, 292), (393.8, 398), (412, 469), (221, 231), (170, 177), (153, 155.5), (110, 112)]   # dos por gancho; cambia en la pausa
GV = '../../insumos-voz/shorts-estaba-escrito-2/'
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
    import subprocess
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', GV + 'voz.mp3', '-ar', str(SR), '-ac', '1', '/tmp/ganchos.wav'], check=True)
    g_ = wave.open('/tmp/ganchos.wav'); GA = np.frombuffer(g_.readframes(g_.getnframes()), np.int16).astype(float); GW = json.load(open(GV + 'words.json'))['words']
    gr = [[]]
    for i, w in enumerate(GW):
        if i and w['start'] - GW[i - 1]['end'] > .95: gr.append([])
        gr[-1].append(w)
    PLN = I['planos'] + [I['dur']]
    def antes(ng, gancho, D):
        """Gancho con voz: recorta las pausas internas a 0,28 s, reparte las dos tomas y escribe pre/plan.json."""
        ws = gr[ng]; a0 = max(0, ws[0]['start'] - .05); x = GA[int(a0 * SR):int((ws[-1]['end'] + .25) * SR)]; w = 480
        e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); mudo = e < 60; keep = np.ones(len(e), bool); i = 0; pausa = None
        while i < len(e):
            j = i
            while j < len(e) and mudo[j]: j += 1
            if j - i > 28 and i > 5 and j < len(e): keep[i + 14:j - 14] = False; pausa = pausa or i + 14
            i = max(j, i + 1)
        fin = len(e) - 1
        while mudo[fin]: fin -= 1
        keep[fin + 20:] = False; quit_ = np.concatenate([[0], np.cumsum(~keep)]) * w / SR; y = x[:len(e) * w].reshape(-1, w)[keep].ravel().copy()
        # une los recortes sin clic: ya caen en silencio
        nt = lambda t: round(t - a0 - quit_[min(len(quit_) - 1, max(0, int((t - a0) * SR / w)))], 3)
        W2 = [dict(text=q['text'], start=max(0, nt(q['start'])), end=nt(q['end'])) for q in ws]
        d = np.ceil(len(y) / SR * 24) / 24; y = np.pad(y, (0, int(round(d * SR)) - len(y)))
        c = next((q['start'] for p, q in zip(W2, W2[1:]) if p['text'][-1] in '…?.'), d * .5) - .06; c = round(c * 24) / 24
        seg = []
        for (s0, s1), t in zip([(0, c), (c, d)], TOMAS[ng]):
            k = max(i for i in range(len(PLN) - 1) if PLN[i] <= t); lar = PLN[k + 1] - PLN[k] - .06; seg.append(dict(s=float(s0), d=float(s1 - s0), t=PLN[k] + .02, r=round(min(1, lar / (s1 - s0)), 4), tope=PLN[k + 1] - .03))
        os.makedirs(D + '/pre', exist_ok=True); json.dump(dict(dur=float(d), gancho=gancho, seg=seg, subs=W2), open(D + '/pre/plan.json', 'w'), ensure_ascii=False)
        return y, float(d), c
    for ng, (id, gancho, tr) in enumerate(SHORTS):
        D = f'trabajo/{id}'; os.makedirs(D, exist_ok=True); seg = []; t = 0; voz = []
        for k, (a, b) in enumerate(tr):
            i, _ = busca(a); _, j = busca(b, i); ant = W[i - 1]['end'] if i else 0; sig = W[j + 1]['start'] if j + 1 < len(W) else I['dur']
            ult = k == len(tr) - 1; ini = inicio(W[i]['start'], ant); fin = final(W[j]['end'], min(sig + .1, W[j]['end'] + (.45 if not ult else .6))); d = int((fin - ini) * 24) / 24; cola = .55 if ult else 0
            x = V[int(ini * SR):int(ini * SR) + int(round(d * SR))].copy(); m = int(.02 * SR); x[:m] *= np.linspace(0, 1, m); m = int(.05 * SR); x[-m:] *= np.linspace(1, 0, m)
            x = np.pad(x, (0, int(round((round((d + cola) * 24) / 24) * SR)) - len(x))); dd = len(x) / SR
            seg.append(dict(s=round(t, 4), d=round(dd, 4), t=round(ini, 4), tope=round(sig - .14, 4), voz=round(d, 4), pausa=round(W[i]['start'] - ant, 2))); voz.append(x); t += dd
        dur = round(t * 24) / 24; x = np.concatenate(voz); y, dp, cp = antes(ng, gancho, D); y *= np.percentile(np.abs(V[np.abs(V) > 300]), 95) / np.percentile(np.abs(y[np.abs(y) > 300]), 95); x = np.concatenate([y, x]); w = wave.open(D + '/voz.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x, -32767, 32767).astype(np.int16).tobytes()); w.close()
        dentro = lambda u, s: s['t'] - .15 <= u < s['t'] + s['voz']; m = lambda u, s: max(0, round(u - s['t'] + s['s'], 3))
        cl = []
        for s in seg:
            c0 = [c for c in I['climas'] if c[1] <= s['t'] + .3][-1][0]
            for c, u in [[c0, s['t']]] + [c for c in I['climas'] if s['t'] + .3 < c[1] < s['t'] + s['voz']]:
                if not cl or cl[-1][0] != c: cl.append([c, m(u, s)])
        info = dict(dur=dur, climas=cl, sonidos=sorted([dict(q, t=m(q['t'], s)) for s in seg for q in I['sonidos'] if dentro(q['t'], s)] + [dict(t=0, s='soplo', g=.5)], key=lambda q: q['t']),
                    frases=[dict(f, ini=m(f['ini'], s), fin=m(min(f['fin'], s['t'] + s['voz']), s)) for s in seg for f in I['frases'] if dentro(f['ini'], s)],
                    planos=[m(p, s) for s in seg for p in I['planos'] if s['t'] < p < s['t'] + s['voz']])
        # todo el Short se corre lo que dura el gancho
        info['dur'] += dp; info['climas'] = [[c, u + dp if k else 0] for k, (c, u) in enumerate(info['climas'])]; info['planos'] = [cp, dp] + [round(p + dp, 3) for p in info['planos']]
        info['sonidos'] = [dict(t=0, s='golpe', g=.8), dict(t=max(0, cp - .1), s='soplo', g=.35)] + [dict(q, t=round(q['t'] + dp, 3)) for q in info['sonidos']]
        info['frases'] = [dict(f, ini=f['ini'] + dp, fin=f['fin'] + dp) for f in info['frases']]
        json.dump(info, open(D + '/info.json', 'w')); json.dump(dict(dur=dur, gancho=[], seg=seg), open(D + '/plan.json', 'w'), ensure_ascii=False)
        print(id, 'gancho', round(dp, 2), 's; total', round(dur + dp, 2), 's', round(dur * 24), 'cuadros', [(s['t'], s['voz'], s['pausa']) for s in seg]); print('   ', ' '.join(w['text'] for s in seg for w in W if s['t'] - .05 <= w['start'] < s['t'] + s['voz'] - .03))
