#!/usr/bin/env python3
"""Ganchos con voz de los 10 Shorts → ganchos_lineas.json. Después: python3 scripts/generar_dialogo.py fuentes/shorts-estaba-escrito-2/ganchos_lineas.json insumos-voz/shorts-estaba-escrito-2"""
import json, os
G = ["[curious] ¿Te alcanza con ser buena persona… para ir al cielo?",
     "[warmly] Jesús le prometió el paraíso a un ladrón… [softly] que no tenía nada para ofrecer.",
     "[curious] Esta crucifixión… no la escribió un testigo.",
     "[curious] Si Jesús era inocente… ¿por qué tenía que morir?",
     "[curious] Dios dijo que lo traspasarían. ¿Cuándo pasó? [softly] En la cruz…",
     "[warmly] Setecientos años antes de la tumba vacía… [softly] esto ya estaba escrito.",
     "[curious] El Mesías tenía que morir… y había una fecha límite.",
     "[curious] ¿Qué clase de rey… llega montado en un burro?",
     "[curious] Un emperador romano ayudó a cumplir una profecía sobre Jesús… [softly] sin saberlo.",
     "[amazed] ¿Un niño… llamado Dios Fuerte?"]
D = os.path.dirname(os.path.abspath(__file__))
json.dump({"modelo": "eleven_v4", "grave": 1.0, "voces": {"narrador": "t3eeeqhBjrUqcrPvDqUn"}, "lineas": [{"v": "narrador", "t": t, "pausa": 1.0} for t in G]}, open(D + "/ganchos_lineas.json", "w"), ensure_ascii=False, indent=1)
print(sum(map(len, G)), "caracteres")
