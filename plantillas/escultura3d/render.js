// node render.js frames <carpeta> 0,2.5   |   node render.js full <carpeta> 0 900 [fps]
// La carpeta tiene historia.js (exporta guion()), words.json y voz.wav.
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import { createRequire } from 'module'; import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright');
const YO = path.dirname(fileURLToPath(import.meta.url)), [, , modo, dir, a1, a2, a3] = process.argv, FPS = +(a3 ?? 24), VERT = process.env.VERT === '1', CF = VERT ? 'frames-vert' : 'frames', D = path.resolve(dir), h = process.env.HISTORIA ?? 'historia.js';
const datos = JSON.parse(fs.readFileSync(path.join(D, 'words.json'))); datos.dur = Math.round(datos.voice_dur * FPS) / FPS;
// PLAN=plan.json (Shorts): el tiempo del Short se traduce al segundo del largo, y los archivos van a la carpeta del plan.
const PL = process.env.PLAN && JSON.parse(fs.readFileSync(process.env.PLAN)), SAL = PL ? path.dirname(path.resolve(process.env.PLAN)) : D; if (PL) datos.cortes = PL.seg.map(g => g.t - .02);
const f64 = f => fs.readFileSync(path.join(YO, 'fuentes', f)).toString('base64');
const js = (await build({ stdin: { contents: `import {guion} from ${JSON.stringify(path.join(D, h))}; import {iniciar,dibujar} from ${JSON.stringify(path.join(YO, 'motor.js'))}; window.ini = d => iniciar(d, guion); window.dib = dibujar;`, resolveDir: YO }, bundle: true, write: false, format: 'iife', alias: { motor3d: path.join(YO, 'motor.js') }, nodePaths: [path.join(YO, 'node_modules')], minify: true })).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 640, height: 360 } });
pg.on('pageerror', e => { console.log('ERROR', e.message, e.stack?.slice(0, 400)); process.exitCode = 1; }); pg.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /THREE|shader/i.test(m.text()))) console.log(m.text().slice(0, 900)); });
await pg.setContent(`<canvas id="c" width="${VERT ? 1080 : 1920}" height="${VERT ? 1920 : 1080}"></canvas>`);
await pg.addScriptTag({ content: `globalThis.VERT=${VERT}; const FU=${JSON.stringify({ c6: f64('cormorant-garamond-latin-600-normal.woff2'), c5: f64('cormorant-garamond-latin-500-normal.woff2'), ci: f64('cormorant-garamond-latin-500-italic.woff2'), i5: f64('inter-latin-500-normal.woff2') })};` + js });
const info = await pg.evaluate(d => ini(d), datos); fs.writeFileSync(path.join(D, VERT ? 'info-vert.json' : 'info.json'), JSON.stringify(info));
const sua = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sh = t => { const g = PL.seg.findLast(g => t >= g.s - 1e-4) ?? PL.seg[0]; return [Math.min(g.t + (t - g.s) * (g.r ?? 1), g.tope), PL.subs ? { gancho: PL.gancho, ag: 1, subs: PL.subs, tt: t } : { gancho: PL.gancho, ag: PL.gancho.length ? 1 - sua(2.7, 3.1, t) : 0, negro: sua(PL.dur - .3, PL.dur, t) }]; };
const foto = async (t, q) => Buffer.from((await pg.evaluate(([t, q, o]) => { dib(t, o); return document.getElementById('c').toDataURL('image/jpeg', q).slice(23); }, [...(PL ? [sh(t)[0], q, sh(t)[1]] : [t, q])])), 'base64');
if (modo === 'frames') { fs.mkdirSync(path.join(SAL, CF), { recursive: true }); for (const t of a1.split(',').map(Number)) { const t0 = Date.now(); fs.writeFileSync(path.join(SAL, CF, `f_${t.toFixed(2).padStart(6, '0')}.jpg`), await foto(t, .88)); console.log(t, Date.now() - t0, 'ms'); } }
else { const a = +a1, z = Math.min(+a2, Math.round((PL?.dur ?? datos.dur) * FPS)), t0 = Date.now(), sal = path.join(SAL, `part_${String(a).padStart(6, '0')}.mp4`), ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', sal + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < z; i++) if (!ff.stdin.write(await foto(i / FPS, .94))) await new Promise(r => ff.stdin.once('drain', r)); ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.renameSync(sal + '.tmp.mp4', sal); console.log(`cuadros ${a}-${z} en ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
await b.close();
