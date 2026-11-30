# 2026-11-11-bases-daniel-verticales — tráiler para TikTok + 4 Shorts de "Daniel: una noche entre leones"
Pedido directo de Karin (11 nov 2026). Todo en 1080×1920, 30 fps, con mención al canal de YouTube Bases Bíblicas (marca arriba, tarjeta final y voz).

| Pieza | Duración | Contenido (narración del largo) | Cierre |
|---|---|---|---|
| `trailer` | 0:40 | 6 frases de la apertura + tarjeta "DANIEL" | "La historia completa está en YouTube. Buscá: Bases Bíblicas." |
| `short1-conspiracion` | 0:58 | Capítulo "La conspiración" (Daniel 6:4-5) | "…en YouTube, en el canal Bases Bíblicas." |
| `short2-oracion` | 1:00 | Capítulo "Daniel no cambió su costumbre" (6:10) | ídem |
| `short3-foso` | 0:57 | Capítulo "Hacia el foso de los leones" (6:16-17), termina en suspenso | "¿Qué pasó esa noche? Mirá el final en YouTube…" |
| `short4-ensenanza` | 0:46 | Enseñanza final + "Los imperios pasan…" | ídem short1 |

- **Voz:** se reutiliza `insumos-voz/2026-11-11-bases-largo-daniel-leones/voz-final.mp3` (0 créditos) cortada por frase con `data.json`, ritmo ×1,06. Solo se generaron 3 frases de cierre nuevas (Salvatore, eleven_v4): **226 créditos** → `insumos-voz/2026-11-11-bases-daniel-verticales/cta1-3.mp3`.
- **Archivos:** `armar.py <carpeta>` (voz + configuración por pieza) → `short.html` + `render_v.py` → `musica_short.py` → `mezclar_v.sh`. Las imágenes y fuentes son las del largo (`img`, `fonts` son enlaces).
- **Entrega:** los 5 mp4 finales se enviaron a Karin por el chat; no se publicaron ni se programaron. Textos en `paquetes/2026-11-11-bases-daniel-verticales.json`.

## Serie de 5 Shorts con gancho (30 nov 2026) — reemplaza short1–short4
Pedido de Karin: Shorts del largo de Daniel con gancho, de 1 a 2:30. Análisis del canal en `ideas/analisis-bases-2026-11-30.md`.
- `serie.py <carpeta>`: 2 capítulos del largo por Short (bloques 2+3, 4+5, 6+7, 8+9, 10+11+12) → 1:53, 1:55, 1:53, 2:01, 2:26. Marca "DANIEL 6 · PARTE N DE 5".
- **Gancho:** la frase más fuerte del tramo, ya narrada por Salvatore en el largo, va primero (y no se repite después) con el texto grande arriba. Las frases de gancho nuevas con voz (9, ≈740 créditos) **fallaron**: ElevenLabs avisó "pago fallido o incompleto" en la suscripción. No se generó nada. Cuando se pague, se pueden poner delante de cada Short (flujo `Q6NpL1WR7WnWi9Y3Zo4q`).
- `musica_serie.py`: música por bloque del largo, golpe en el gancho y efectos en momentos clave (sello, piedra, ángel, "Daniel estaba vivo").
- Textos: `paquetes/2026-11-30-bases-daniel-serie.json`. Render y mezcla: `render_v.py` + `mezclar_v.sh` (igual que antes).
