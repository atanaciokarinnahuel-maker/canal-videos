"""Arma lineas.json de cada Short y genera su voz con scripts/generar_dialogo.py (gancho + tramo del largo + cierre).
El cierre es igual en todos: se paga una vez y se copia la caché a las demás carpetas. Uso: python3 fuentes/shorts-estaba-escrito/voces.py"""
import json, os, re, shutil, subprocess, sys, unicodedata, glob
sys.path.insert(0, os.path.dirname(__file__)); from shorts import SHORTS, LARGO, CTA
norm = lambda s: re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn'))
W = json.load(open(LARGO + '/words.json'))['words']; T = [norm(w['text']) for w in W]
def find(ph, t):
    k = ph.split()
    for i in range(len(T) - len(k)):
        if W[i]['start'] >= t - 1 and T[i:i + len(k)] == k: return i, i + len(k) - 1
    sys.exit('no encuentro: ' + ph)
cfg0 = json.load(open('fuentes/largo-01-estaba-escrito/parte1_lineas.json'))
cache_cta = None
for s in SHORTS:
    a, _ = find(s['ini'], s['desde']); _, b = find(s['fin'], s['desde']); s['a'], s['b'] = a, b
    out = f"insumos-voz/shorts-estaba-escrito/{s['id']}"; os.makedirs(out + '/lineas', exist_ok=True)
    cfg = {"modelo": cfg0["modelo"], "grave": cfg0["grave"], "voces": {"narrador": cfg0["voces"]["narrador"]},
           "lineas": [{"v": "narrador", "t": s['gancho'], "pausa": 0.7},
                      {"reusar": LARGO, "desde": a, "hasta": b, "pausa": 0.9},
                      {"v": "narrador", "t": CTA, "pausa": 0.3}]}
    json.dump(cfg, open(out + '/lineas.json', 'w'), ensure_ascii=False, indent=1)
    if cache_cta:
        for f in glob.glob(cache_cta + '/*'): shutil.copy(f, out + '/lineas/')
    r = subprocess.run(['python3', 'scripts/generar_dialogo.py', out + '/lineas.json', out], capture_output=True, text=True)
    print(s['id'], r.stdout.strip(), r.stderr.strip()[-300:])
    if r.returncode: sys.exit(1)
    if not cache_cta:   # guardar solo la línea del cierre para reusarla
        import hashlib
        h = hashlib.sha1(f"{cfg0['voces']['narrador']}|{cfg0['modelo']}|{CTA}".encode()).hexdigest()[:16]
        cache_cta = 'insumos-voz/shorts-estaba-escrito/_cierre'; os.makedirs(cache_cta, exist_ok=True)
        for ext in ('.mp3', '.json'): shutil.copy(f"{out}/lineas/{h}{ext}", cache_cta)
json.dump({s['id']: [s['a'], s['b']] for s in SHORTS}, open('insumos-voz/shorts-estaba-escrito/tramos.json', 'w'))
