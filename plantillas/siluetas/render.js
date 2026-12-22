// Renderiza un video del motor "siluetas". Uso, desde la carpeta del video (con historia.js, words.json y voz.wav):
//   node <plantilla>/render.js frames 0,2.5      -> frames/f_XX.XX.jpg
//   node <plantilla>/render.js full 0 900        -> part_00000.mp4 (30 fps)
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const AQUI = process.cwd(), mode = process.argv[2], data = JSON.parse(fs.readFileSync('words.json', 'utf8'));
data.dur = Math.round(data.voice_dur * 30) / 30;
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => { console.log('PAGEERROR', e.message); process.exitCode = 1; });
  await pg.setContent('<style>html,body{margin:0;background:#000}canvas{display:block}</style><canvas id="c" width="1080" height="1920"></canvas>');
  for (const f of [path.join(__dirname, 'motor.js'), path.join(AQUI, 'historia.js')]) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const info = await pg.evaluate(d => init(d), data); fs.writeFileSync('info.json', JSON.stringify(info, null, 1));
  const foto = q => pg.evaluate(c => document.getElementById('c').toDataURL('image/jpeg', c).slice(23), q).then(s => Buffer.from(s, 'base64'));
  if (mode === 'frames') { fs.mkdirSync('frames', { recursive: true }); for (const t of process.argv[3].split(',').map(Number)) { await pg.evaluate(x => render(x), t); fs.writeFileSync(`frames/f_${t.toFixed(2).padStart(5, '0')}.jpg`, await foto(.85)); } }
  else { const a = +process.argv[3], z = Math.min(+process.argv[4], Math.round(data.dur * 30)), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', `part_${String(a).padStart(5, '0')}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < z; i++) { await pg.evaluate(x => render(x), i / 30); if (!ff.stdin.write(await foto(.95))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`cuadros ${a}-${z} en ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
  await b.close();
})();
