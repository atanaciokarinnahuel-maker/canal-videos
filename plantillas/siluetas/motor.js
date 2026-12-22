/* Motor "siluetas": figuras recortadas en papel con luz de contorno, vertical 1080x1920.
   Cada video trae su historia.js con la lista PLANOS. Todo depende solo del tiempo t: el mismo t da siempre el mismo cuadro. */
const W = 1080, H = 1920, TAU = Math.PI * 2;
const lienzo = document.getElementById('c'), X = lienzo.getContext('2d');
const nuevo = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, p) => a + (b - a) * p;
const sua = p => { p = cl(p); return p * p * (3 - 2 * p); }, sale = p => 1 - Math.pow(1 - cl(p), 3), entra = p => Math.pow(cl(p), 3);
const rebote = p => { p = cl(p); return p === 1 ? 1 : 1 + Math.pow(2, -9 * p) * Math.sin((p * 9 - .75) * TAU / 3) * -1; };
const az = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = x => { const i = Math.floor(x), f = sua(x - i); return lerp(az(i), az(i + 1), f); };
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const mez = (a, b, p) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(p))).toString(16).padStart(2, '0')).join(''); };
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
let D, DUR, G = 0;                       // datos, duración y tiempo global
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '');
/* tiempo de una palabra o frase: en('el cordero') o en('abraham', 2) para la 2.ª vez */
function en(frase, vez = 1, fin = false) {
  const q = norm(frase).split(/\s+/), N = D.words.map(w => norm(w.text));
  for (let i = 0; i <= N.length - q.length; i++) if (q.every((p, k) => N[i + k] === p) && --vez === 0) return fin ? D.words[i + q.length - 1].end : D.words[i].start;
  throw new Error('ANCLA no encontrada: ' + frase);
}
/* ---------- cámara y capas ---------- */
let CAM = { x: 0, y: 0, z: 1, r: 0 }, LUZ = { x: -.6, y: -.8, c: '#ffd58a', f: 1 };
const golpes = [];                       // sacudidas y destellos: {t, fuerza, flash, color}
function camara(x, y, z, r = 0) {
  let sx = 0, sy = 0;
  for (const g of golpes) { const d = G - g.t; if (d >= 0 && d < .5) { const a = (g.fuerza || 0) * Math.pow(1 - d / .5, 2); sx += Math.sin(d * 71) * a; sy += Math.cos(d * 83) * a; z *= 1 + a * .0012; } }
  CAM = { x: x + Math.sin(G * .9) * 5 + sx, y: y + Math.cos(G * .7) * 5 + sy, z, r: r + sx * .0004 };
}
function capa(prof, fn, ctx = X) {       // prof 0 = cielo fijo, 1 = sujeto, >1 = primer plano
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(CAM.r * Math.min(1, prof)); const z = Math.pow(CAM.z, prof); ctx.scale(z, z);
  ctx.translate(-W / 2 - CAM.x * prof, -H / 2 - CAM.y * prof); fn(ctx); ctx.restore();
}
/* capa con luz de contorno: el borde que mira a la luz se enciende */
const L1 = nuevo(), L2 = nuevo(), l1 = L1.getContext('2d'), l2 = L2.getContext('2d');
function figuras(prof, fn, { borde = 7, fuerza = .95, vol = .26, alfa = 1 } = {}) {
  l1.clearRect(0, 0, W, H); capa(prof, fn, l1);
  X.globalAlpha = alfa; X.drawImage(L1, 0, 0);
  for (const [d, a] of [[borde * 6, vol], [borde, fuerza]]) {
    l2.globalCompositeOperation = 'source-over'; l2.clearRect(0, 0, W, H); l2.drawImage(L1, 0, 0);
    l2.globalCompositeOperation = 'destination-out'; l2.drawImage(L1, -LUZ.x * d, -LUZ.y * d);
    { const ex = Math.abs(LUZ.x * d) + 1, ey = Math.abs(LUZ.y * d) + 1; l2.fillRect(LUZ.x < 0 ? 0 : W - ex, 0, ex, H); l2.fillRect(0, LUZ.y < 0 ? 0 : H - ey, W, ey); }
    l2.globalCompositeOperation = 'source-in'; l2.fillStyle = LUZ.c; l2.fillRect(0, 0, W, H);
    X.globalCompositeOperation = d === borde ? 'source-over' : 'overlay'; X.globalAlpha = a * LUZ.f * alfa; X.drawImage(L2, 0, 0);
  }
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
}
/* ---------- cielo, luz y atmósfera ---------- */
function cielo(cols) { const g = X.createLinearGradient(0, 0, 0, H); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); X.fillStyle = g; X.fillRect(0, 0, W, H); }
function resplandor(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.35, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function disco(ctx, x, y, r, col, halo = 3.2) { resplandor(ctx, x, y, r * halo, col, .75); ctx.fillStyle = mez(col, '#ffffff', .45); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function estrellas(n = 130, a = 1, giro = 0) {
  capa(.06, c => { c.save(); c.translate(W / 2, 700); c.rotate(giro); c.translate(-W / 2, -700);
    for (let i = 0; i < n; i++) { const x = az(i) * 1700 - 310, y = az(i + 500) * 1500 - 300, tw = .45 + .55 * Math.sin(G * (1.5 + az(i + 9) * 3) + i); c.globalAlpha = a * tw; c.fillStyle = '#fff3d6'; const r = 1.2 + az(i + 77) * 2.6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.restore(); });
}
function rayos(x, y, col, a = .3, n = 11, largo = 2400, desde = 0, hasta = TAU, vel = .05) {
  X.save(); X.globalCompositeOperation = 'lighter'; X.translate(x, y);
  for (let i = 0; i < n; i++) {
    const an = desde + (hasta - desde) * ((i + .5 + .3 * Math.sin(G * .6 + i * 2)) / n) + G * vel, an2 = (hasta - desde) / n * (.16 + .2 * az(i + 3));
    const g = X.createRadialGradient(0, 0, 0, 0, 0, largo); g.addColorStop(0, rgba(col, a * (.6 + .4 * Math.sin(G * 1.3 + i * 1.7)))); g.addColorStop(1, rgba(col, 0));
    X.fillStyle = g; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.cos(an - an2) * largo, Math.sin(an - an2) * largo); X.lineTo(Math.cos(an + an2) * largo, Math.sin(an + an2) * largo); X.fill();
  }
  X.restore();
}
function haz(x, y0, y1, w0, w1, col, a) {   // columna de luz desde el cielo
  X.save(); X.globalCompositeOperation = 'lighter';
  for (const [k, al] of [[1, .35], [.62, .4], [.3, .55]]) { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, a * al)); g.addColorStop(1, rgba(col, a * al * .25)); X.fillStyle = g; X.beginPath(); X.moveTo(x - w0 * k, y0); X.lineTo(x + w0 * k, y0); X.lineTo(x + w1 * k, y1); X.lineTo(x - w1 * k, y1); X.fill(); }
  X.restore();
}
function niebla(y, alto, col, a) { const g = X.createLinearGradient(0, y - alto, 0, y + alto); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); X.fillStyle = g; X.fillRect(0, y - alto, W, alto * 2); }
function polvo(n, col, a = .8, vel = 1, sube = 1, tam = 1) {
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const p = .5 + az(i + 21) * 1.7, T = G * vel * (22 + az(i) * 60) * p;
    const x = ((az(i + 41) * W * 1.2 + Math.sin(G * .7 + i) * 40 - CAM.x * p * .6) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1, y = ((az(i + 61) * H - T * sube - CAM.y * p * .6) % (H + 80) + H + 80) % (H + 80) - 40;
    const r = (1.6 + az(i + 81) * 3.6) * p * tam; X.globalAlpha = a * (.35 + .65 * Math.abs(Math.sin(G * 1.4 + i * 2.1)));
    const g = X.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.35, rgba(col, .5)); g.addColorStop(1, rgba(col, 0)); X.fillStyle = g; X.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  }
  X.restore();
}
function montes(prof, base, alto, col, sem, paso = 60, pico = 1) {
  capa(prof, c => { c.fillStyle = col; c.beginPath(); c.moveTo(-900, 2900); for (let x = -900; x <= 2000; x += paso) { const u = x / 420 + sem * 10; c.lineTo(x, base - alto * (Math.pow(ruido(u), pico) * .75 + ruido(u * 2.7 + 5) * .25)); } c.lineTo(2000, 2900); c.fill(); });
}
function suelo(prof, y, col, onda = 26, sem = 1) { capa(prof, c => { c.fillStyle = col; c.beginPath(); c.moveTo(-900, 3200); for (let x = -900; x <= 2000; x += 40) c.lineTo(x, y - onda * ruido(x / 260 + sem * 7)); c.lineTo(2000, 3200); c.fill(); }); }
function hierba(prof, y, col, n = 40, alto = 90, sem = 0) { capa(prof, c => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = az(i + sem) * 1900 - 400, h = alto * (.4 + az(i + sem + 7)), v = Math.sin(G * 1.8 + x * .01) * 14; c.lineWidth = 4 + az(i + 3) * 5; c.beginPath(); c.moveTo(x, y + 20); c.quadraticCurveTo(x + v * .3, y - h * .5, x + v + (az(i + 5) - .5) * 50, y - h); c.stroke(); } }); }
/* ---------- personajes: títeres articulados, sin rasgos de cara a propósito ---------- */
const ROPA = {
  abraham: { tunica: '#6d2a3a', manto: '#c9822f', piel: '#a8683f', pelo: '#d9d2c4', barba: 1.5, panuelo: '#e8dcc0' },
  isaac: { tunica: '#1f7a78', manto: null, cinto: '#e9b44c', piel: '#b5744a', pelo: '#2b1a17', barba: 0 },
  juan: { tunica: '#6b4a2b', manto: '#3d2a1d', cinto: '#c9822f', piel: '#9c5f3a', pelo: '#2a1812', barba: 1.1, melena: 1 },
  jesus: { tunica: '#f4ead2', manto: '#b8433a', piel: '#a8683f', pelo: '#3a2219', barba: .7, melena: 1 },
  sombra: { tunica: '#1a1230', manto: null, piel: '#1a1230', pelo: '#1a1230', barba: 1, panuelo: '#1a1230' },
};
function hueso(c, x, y, a, l, w0, w1, col) { const x2 = x + Math.sin(a) * l, y2 = y + Math.cos(a) * l, nx = Math.cos(a), ny = -Math.sin(a); c.fillStyle = col; c.beginPath(); c.arc(x, y, w0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - nx * w0, y - ny * w0); c.lineTo(x + nx * w0, y + ny * w0); c.lineTo(x2 + nx * w1, y2 + ny * w1); c.lineTo(x2 - nx * w1, y2 - ny * w1); c.fill(); c.beginPath(); c.arc(x2, y2, w1, 0, TAU); c.fill(); return [x2, y2]; }
/* o: {quien,x,y,h,dir,paso,marcha,torso,bA:[hombro,codo],bB:[..],cab,lleva,viento,rodilla}. Ángulos: 0 = brazo abajo, + = hacia adelante */
function persona(c, o) {
  const R = { ...ROPA[o.quien], ...(o.ropa || {}) }, s = o.h / 100, f = o.paso || 0, m = o.marcha || 0, osc = mez(R.tunica, '#0a0618', .45), v = (o.viento || 0) + Math.sin(G * 2.3 + o.x * .01) * 1.1;
  c.save(); c.translate(o.x, o.y - Math.abs(Math.sin(f)) * 1.6 * m * s); c.scale(s * (o.dir || 1), s); if (o.gira) c.rotate(o.gira);
  const k = o.rodilla || 0; c.translate(0, k * 20); const sw = Math.sin(f) * 11 * m;
  // piernas
  if (k < .5) for (const q of [-1, 1]) { const a = q * sw * .035, r = hueso(c, q * 2.5, -30, a, 27, 3.4, 2.4, mez(R.piel, '#0a0618', q < 0 ? .5 : .15)); c.fillStyle = '#3a2219'; c.beginPath(); c.ellipse(r[0] + 2.2, r[1] + 1.4, 5.4, 2, q * sw * .012, 0, TAU); c.fill(); }
  else { c.fillStyle = osc; c.beginPath(); c.ellipse(-9, -20, 19, 7, .1, 0, TAU); c.fill(); }
  c.translate(0, -44); c.rotate((o.torso || 0)); c.translate(0, 44);
  const brazo = (b, atras) => { const col = atras ? osc : R.manga || mez(R.tunica, '#ffffff', .07), x0 = atras ? -1.5 : 0, y0 = -73; const [a1, a2] = b; const p = hueso(c, x0, y0, a1, 16, 5, 4.6, col); const q = hueso(c, p[0], p[1], a2, 13.5, 3, 2.3, mez(R.piel, '#0a0618', atras ? .4 : 0)); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], 4.75, 0, TAU); c.fill(); c.beginPath(); const nx = Math.cos(a2), ny = -Math.sin(a2), dx = Math.sin(a2), dy = Math.cos(a2); c.moveTo(p[0] - nx * 4.6, p[1] - ny * 4.6); c.lineTo(p[0] + nx * 4.6, p[1] + ny * 4.6); c.lineTo(p[0] + dx * 6 + nx * 5.4, p[1] + dy * 6 + ny * 5.4); c.lineTo(p[0] + dx * 5 - nx * 6.2, p[1] + dy * 5 - ny * 6.2); c.fill(); c.fillStyle = mez(R.piel, '#0a0618', atras ? .4 : 0); c.beginPath(); c.arc(q[0], q[1], 3.1, 0, TAU); c.fill(); if (b[2]) { c.save(); c.translate(q[0], q[1]); b[2](c); c.restore(); } };
  brazo(o.bB || [-.15 - sw * .03, -.05 - sw * .03], true);
  if (o.lleva) { c.save(); o.lleva(c); c.restore(); }
  // melena por detrás
  const cab = o.cab || 0;
  c.save(); c.translate(1.5, -80); c.rotate(cab); if (R.melena) { c.fillStyle = mez(R.pelo, '#000000', .25); c.beginPath(); c.moveTo(-3, -17); c.quadraticCurveTo(-12, -14, -9.5, 0); c.quadraticCurveTo(-9 + v * .5, 8, -5 + v * .3, 9); c.lineTo(3, 3); c.fill(); } c.restore();
  // túnica
  const yb = k > .5 ? -12 : -9, an = k > .5 ? 17 : 13;
  c.fillStyle = R.tunica; c.beginPath(); c.moveTo(-7.5, -77); c.quadraticCurveTo(0, -82, 7, -77); c.quadraticCurveTo(10.5, -62, 8.5, -48); c.quadraticCurveTo(11, -28, an + sw * .35 + v * .2, yb); c.quadraticCurveTo(0, yb + 4, -an + sw * .25 + v, yb - 1); c.quadraticCurveTo(-10, -30, -8.5, -48); c.quadraticCurveTo(-11, -64, -7.5, -77); c.fill();
  c.strokeStyle = rgba('#0a0618', .28); c.lineWidth = 1.1; for (const q of [-5, 0, 5]) { c.beginPath(); c.moveTo(q * .8, -46); c.quadraticCurveTo(q * 1.2, -28, q * 1.9 + sw * .3 + v * .5, yb); c.stroke(); }
  c.fillStyle = R.cinto || mez(R.tunica, '#0a0618', .5); c.fillRect(-9, -50.5, 18, 3.6);
  // manto cruzado
  if (R.manto) { c.fillStyle = R.manto; c.beginPath(); c.moveTo(-8.5, -76.5); c.quadraticCurveTo(-1, -82, 5, -78.5); c.quadraticCurveTo(2, -60, -4, -46); c.quadraticCurveTo(-7, -26, -8 + v * 1.4, yb - 6); c.quadraticCurveTo(-14 + v * 2, yb - 8, -17 + v * 2.2, yb - 4); c.quadraticCurveTo(-13, -50, -8.5, -76.5); c.fill(); }
  // cabeza de perfil
  c.save(); c.translate(1.5, -80); c.rotate(cab); c.fillStyle = mez(R.piel, '#0a0618', .2); c.fillRect(-2.8, -4, 6, 8); c.fillStyle = R.piel;
  c.beginPath(); c.ellipse(1, -9.5, 6.9, 8.3, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(6.8, -12.5); c.quadraticCurveTo(10.6, -8.6, 9.7, -7.7); c.lineTo(6.5, -6.2); c.fill();
  c.fillStyle = R.pelo; c.beginPath(); c.moveTo(6.4, -15.2); c.quadraticCurveTo(3, -20.6, -3.5, -18.4); c.quadraticCurveTo(-9.6, -15, -6.8, -4); c.quadraticCurveTo(-4, -2.5, -2.4, -4.5); c.quadraticCurveTo(-.8, -11, 1.6, -13.6); c.quadraticCurveTo(4, -14.8, 6.4, -15.2); c.fill();
  if (R.barba) { c.beginPath(); c.moveTo(-1.6, -8.6); c.quadraticCurveTo(1.2, -5, 6.6, -5.9); c.quadraticCurveTo(9.4, -3.6, 7.6, 1); c.quadraticCurveTo(5.8, 4 + R.barba * 5 + v * .2, 3.4, 3 + R.barba * 5); c.quadraticCurveTo(-1.8, 1.5, -2.4, -5); c.fill(); }
  if (R.panuelo) { c.fillStyle = R.panuelo; c.beginPath(); c.moveTo(6.9, -14.4); c.quadraticCurveTo(3, -22, -4, -19.6); c.quadraticCurveTo(-11, -16, -9, -4); c.quadraticCurveTo(-9.5 + v * .6, 5, -12 + v, 9); c.lineTo(-3 + v * .3, 6.5); c.quadraticCurveTo(-1, -4, -.6, -10.5); c.fill(); c.fillStyle = mez(R.panuelo, '#5a2a1a', .75); c.save(); c.translate(-1, -15); c.rotate(-.18); c.fillRect(-7, -1.5, 14.6, 2.6); c.restore(); }
  c.restore();
  brazo(o.bA || [.12 + sw * .035, .3 + sw * .03], false);
  c.restore();
}
const antorcha = c => { c.save(); c.rotate(.15); c.fillStyle = '#5b371f'; c.fillRect(-1.3, -20, 2.6, 26); llama(c, 0, -20, 11); c.restore(); };
const baston = c => { c.strokeStyle = '#6b4526'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, -36); c.lineTo(-1, 46); c.stroke(); };
const cuchillo = c => { c.save(); c.rotate(Math.PI); c.fillStyle = '#5b371f'; c.fillRect(-1.6, -3, 3.2, 8); c.fillStyle = '#e8eef5'; c.beginPath(); c.moveTo(-2.4, 5); c.lineTo(2, 5); c.quadraticCurveTo(3, 17, -.6, 25); c.fill(); c.restore(); };
function llama(c, x, y, h) { c.save(); c.translate(x, y); for (const [k, col] of [[1, '#ff6a1f'], [.68, '#ffb02e'], [.36, '#fff1b8']]) { const a = Math.sin(G * 13 + x) * h * .1, b = Math.cos(G * 9 + x) * h * .08; c.fillStyle = col; c.beginPath(); c.moveTo(-h * .3 * k, 0); c.quadraticCurveTo(-h * .42 * k, -h * .45 * k, a, -h * k + b); c.quadraticCurveTo(h * .44 * k, -h * .4 * k, h * .3 * k, 0); c.quadraticCurveTo(0, h * .22 * k, -h * .3 * k, 0); c.fill(); } c.restore(); }
function lena(c, x, y, l, n = 6, esc = 1, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); for (let i = 0; i < n; i++) { const f = Math.floor(i / 3), yy = (f * -4.4 + (i % 3) * 3.1) * esc, xx = (az(i + 4) - .5) * 5 * esc; c.fillStyle = ['#7a4a26', '#5f3719', '#93602f'][i % 3]; c.beginPath(); c.roundRect(-l / 2 + xx, yy, l, 3.4 * esc, 1.6 * esc); c.fill(); c.fillStyle = '#d9a566'; c.beginPath(); c.ellipse(l / 2 + xx, yy + 1.7 * esc, 1 * esc, 1.7 * esc, 0, 0, TAU); c.fill(); } c.fillStyle = '#e9d3a0'; for (const q of [-.25, .22]) c.fillRect(l * q, -5 * esc, 1.5 * esc, 15 * esc); c.restore(); }
/* ---------- animales ---------- */
function oveja(c, x, y, h, { dir = 1, carnero = false, cab = 0, lana = '#f6ecd8', cara = '#4a3226', brinco = 0 } = {}) {
  const s = h / 100; c.save(); c.translate(x, y); c.scale(s * dir, s); c.rotate(brinco);
  for (const [px, k] of [[-26, .5], [18, .5], [-18, 0], [27, 0]]) { c.fillStyle = mez(cara, '#0a0618', k); c.beginPath(); c.moveTo(px - 5, -38); c.lineTo(px + 5, -38); c.lineTo(px + 3, -2); c.lineTo(px - 3, -2); c.fill(); c.fillRect(px - 3.6, -4, 8, 4); }
  const nub = (col, dy, g) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, r = 12 * g; c.moveTo(Math.cos(a) * 33 + r, -55 + dy + Math.sin(a) * 18); c.arc(Math.cos(a) * 33, -55 + dy + Math.sin(a) * 18, r, 0, TAU); } c.ellipse(0, -55 + dy, 36, 22, 0, 0, TAU); c.fill(); };
  nub(mez(lana, '#5a3a5a', .35), 5, 1); nub(lana, -1, .98);
  c.strokeStyle = rgba('#5a3a4a', .22); c.lineWidth = 1.8; for (let i = 0; i < 9; i++) { const a = -28 + (i % 5) * 13 + (i > 4 ? 6 : 0), b = i > 4 ? -48 : -61; c.beginPath(); c.arc(a, b, 5, .2, 2.6); c.stroke(); }
  c.fillStyle = lana; c.beginPath(); c.ellipse(-46, -58, 8, 6, .5, 0, TAU); c.fill();
  c.save(); c.translate(36, -72); c.rotate(cab);
  c.fillStyle = mez(cara, '#0a0618', .3); c.beginPath(); c.ellipse(-3, -5, 11, 4, -.35 + Math.PI, 0, TAU); c.fill();
  c.fillStyle = cara; c.beginPath(); c.moveTo(-6, -14); c.quadraticCurveTo(6, -19, 13, -9); c.quadraticCurveTo(23, 1, 25, 7); c.quadraticCurveTo(24, 13, 16, 12); c.quadraticCurveTo(3, 11, -5, 7); c.fill();
  c.fillStyle = '#160d10'; c.beginPath(); c.arc(9, -5, 1.9, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(9.6, -5.6, .7, 0, TAU); c.fill();
  c.fillStyle = lana; for (const [a, b, r] of [[-5, -15, 7], [2, -17, 6], [-10, -9, 7]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
  if (carnero) { c.lineCap = 'round'; for (const [col, w] of [['#6b4a2b', 9], ['#c79a5b', 6]]) { c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = -1.9 - i / 26 * 5.4, r = 17 - i * .47, px = -7 + Math.cos(a) * r, py = -5 + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = w; c.stroke(); } c.strokeStyle = '#8a6233'; c.lineWidth = 1.2; for (let i = 0; i < 18; i++) { const a = -1.9 - i / 18 * 4.8, r = 17 - i * .65; c.beginPath(); c.moveTo(-7 + Math.cos(a) * (r - 2.6), -5 + Math.sin(a) * (r - 2.6)); c.lineTo(-7 + Math.cos(a) * (r + 2.6), -5 + Math.sin(a) * (r + 2.6)); c.stroke(); } }
  else { c.fillStyle = mez(cara, '#e8a090', .25); c.beginPath(); c.ellipse(-8, -4, 9, 4, 2.5, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}
/* contorno del cordero en puntos: el hueco que la historia tiene que llenar */
const camCordero = (() => { const p = new Path2D(); p.moveTo(-40, -36); p.lineTo(-38, 0); p.lineTo(-30, 0); p.lineTo(-27, -34); p.lineTo(14, -34); p.lineTo(17, 0); p.lineTo(25, 0); p.lineTo(28, -38); p.quadraticCurveTo(42, -46, 40, -62); p.quadraticCurveTo(58, -58, 62, -66); p.quadraticCurveTo(60, -76, 48, -84); p.quadraticCurveTo(38, -98, 26, -88); p.quadraticCurveTo(20, -80, 12, -82); p.quadraticCurveTo(2, -90, -8, -82); p.quadraticCurveTo(-20, -90, -30, -80); p.quadraticCurveTo(-46, -80, -46, -66); p.quadraticCurveTo(-58, -62, -50, -52); p.quadraticCurveTo(-50, -40, -40, -36); p.closePath(); return p; })();
function hueco(c, x, y, h, { lleno = 0, a = 1, col = '#ffe2a0', trazo = 1 } = {}) {
  const s = h / 100; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; if (lleno) { resplandor(c, 0, -48, 130, col, .7 * lleno); c.fillStyle = rgba('#fff6dc', lleno); c.fill(camCordero); }
  c.strokeStyle = col; c.lineWidth = 3.4 * trazo; c.lineCap = 'round'; c.setLineDash(lleno > .9 ? [] : [7, 7]); c.lineDashOffset = -G * 16; c.stroke(camCordero); c.restore();
}
/* ---------- escenario ---------- */
function altar(c, x, y, n = 14, w = 330, caida = null) {   // caida(i) -> 0..1 para armarlo piedra por piedra
  let i = 0; for (let f = 0; i < n; f++) { const k = f % 2 ? 4 : 5; for (let q = 0; q < k && i < n; q++, i++) { const p = caida ? caida(i) : 1; if (p <= 0) continue; const ww = w / 5, xx = x - w / 2 + ww * (q + (f % 2 ? 1 : .5)), yy = y - 34 - f * 58 - (1 - entra(p)) * 700; c.save(); c.translate(xx, yy); c.rotate((az(i + 2) - .5) * .12 + (1 - p) * 1.2); c.fillStyle = mez(['#6f5a78', '#5c4a68', '#806a80'][i % 3], '#0a0618', .12); c.beginPath(); c.roundRect(-ww * .52, -32, ww * 1.04, 64, 15); c.fill(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.roundRect(-ww * .42, -27, ww * .7, 13, 6); c.fill(); c.restore(); } }
}
function zarza(c, x, y, r, col = '#2b1a2e', sac = 0) { c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const a = -Math.PI * (i + .5) / 34 + (az(i) - .5) * .5, l = r * (.6 + az(i + 9) * .55), v = Math.sin(G * 2 + i) * 6 + sac * Math.sin(G * 40 + i) * 10, x0 = x + (az(i + 5) - .5) * r * .9, x2 = x0 + Math.cos(a) * l + v, y2 = y + Math.sin(a) * l; c.strokeStyle = i % 4 ? col : mez(col, '#8a5a3a', .4); c.lineWidth = 5 + az(i + 2) * 6; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + Math.cos(a) * l * .3 + 30 * (az(i + 1) - .5), y + Math.sin(a) * l * .7, x2, y2); c.stroke(); c.lineWidth = 3; for (let k = 1; k < 5; k++) { const p = k / 5, tx = lerp(x0, x2, p), ty = lerp(y, y2, p * .95), d = a + (k % 2 ? .9 : -.9); c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.cos(d) * 20, ty + Math.sin(d) * 20); c.stroke(); } } }
function cruz(c, x, y, h, col) { const w = h * .062; c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .5, y); c.lineTo(x - w * .44, y - h); c.lineTo(x + w * .44, y - h); c.lineTo(x + w * .5, y); c.fill(); c.save(); c.translate(x, y - h * .74); c.rotate(-.012); c.fillRect(-h * .29, -w * .46, h * .58, w * .92); c.restore(); }
function tienda(c, x, y, s) { c.fillStyle = '#3a2147'; c.beginPath(); c.moveTo(x - 230 * s, y); c.quadraticCurveTo(x - 110 * s, y - 130 * s, x - 20 * s, y - 250 * s); c.quadraticCurveTo(x + 90 * s, y - 150 * s, x + 260 * s, y); c.fill(); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x - 60 * s, y); c.quadraticCurveTo(x - 30 * s, y - 90 * s, x - 16 * s, y - 190 * s); c.quadraticCurveTo(x + 20 * s, y - 90 * s, x + 54 * s, y); c.fill(); }
function agua(y, colA, colB, reflejo) { const g = X.createLinearGradient(0, y, 0, H); g.addColorStop(0, colA); g.addColorStop(1, colB); X.fillStyle = g; X.fillRect(0, y, W, H - y); X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const p = i / 46, yy = y + 8 + Math.pow(p, 1.6) * (H - y), an = 30 + 210 * p, xx = W / 2 - CAM.x * .5 + (az(i) - .5) * (160 + 1100 * p) + Math.sin(G * 1.6 + i * 1.9) * 26; X.globalAlpha = .1 + .34 * Math.abs(Math.sin(G * 2 + i * 2.7)); X.fillStyle = reflejo; X.beginPath(); X.ellipse(xx, yy, an, 2 + 5 * p, 0, 0, TAU); X.fill(); } X.restore(); }
/* ---------- texto ---------- */
const FT = '"Inter Display","Inter",sans-serif';
function titulo(txt, y, tam, { col = '#ffffff', p = 1, x = W / 2, caja = null, giro = 0, peso = 900, a = 1 } = {}) {
  if (p <= 0) return; const e = rebote(p); X.save(); X.translate(x, y); X.rotate(giro); X.scale(lerp(1.7, 1, sale(p * 2)) * lerp(.96, 1, e), lerp(1.7, 1, sale(p * 2)) * lerp(.96, 1, e)); X.globalAlpha = cl(p * 6) * a; X.font = `${peso} ${tam}px ${FT}`; X.textAlign = 'center'; X.textBaseline = 'middle';
  const w = X.measureText(txt).width; if (w > 980) X.scale(980 / w, 980 / w);
  if (caja) { X.fillStyle = caja; X.beginPath(); X.roundRect(-w / 2 - tam * .3, -tam * .64, w + tam * .6, tam * 1.26, tam * .2); X.fill(); } else { X.shadowColor = 'rgba(8,3,20,.85)'; X.shadowBlur = tam * .34; X.shadowOffsetY = tam * .05; X.lineJoin = 'round'; X.strokeStyle = 'rgba(12,6,28,.9)'; X.lineWidth = tam * .14; X.strokeText(txt, 0, 0); }
  X.fillStyle = col; X.fillText(txt, 0, 0); X.restore();
}
let GRUPOS = [];
function armarGrupos() {                 // subtítulos de hasta 3 palabras; se cortan en la puntuación
  let g = []; const cierra = () => { if (g.length) GRUPOS.push({ w: g, ini: g[0].start, fin: g[g.length - 1].end }); g = []; };
  D.words.forEach((w, i) => { const l = g.reduce((s, q) => s + q.text.length + 1, 0); if (g.length === 3 || l + w.text.length > 17) cierra(); g.push(w); const n = D.words[i + 1]; if (/[.,…:?!]$/.test(w.text) || (n && n.start - w.end > .35)) cierra(); }); cierra();
  GRUPOS.forEach((q, i) => { q.hasta = GRUPOS[i + 1] ? Math.min(GRUPOS[i + 1].ini, q.fin + .5) : q.fin + .4; });
}
function subtitulos(y = 1395) {
  const g = GRUPOS.find(q => G >= q.ini - .03 && G < q.hasta); if (!g) return;
  const dios = g.w[0].dios, tam = 92, e = g === GRUPOS[0] ? 1 : sale((G - g.ini + .03) / .14); X.save(); X.font = `900 ${tam}px ${FT}`; X.textBaseline = 'middle'; X.textAlign = 'left'; X.lineJoin = 'round';
  const T = g.w.map(w => w.text.replace(/[.,…:]+$/, '').toUpperCase()), A = T.map(t => X.measureText(t).width), esp = 36, tot = A.reduce((a, b) => a + b, 0) + esp * (T.length - 1), k = Math.min(1, 940 / tot);
  X.translate(W / 2, y + (1 - e) * 26); X.scale(k * lerp(.86, 1, e), k * lerp(.86, 1, e)); X.globalAlpha = e; let x = -tot / 2;
  T.forEach((t, i) => { const w = g.w[i], sig = g.w[i + 1], act = G >= w.start - .02 && G < (sig ? sig.start - .02 : g.hasta), q = act ? sale((G - w.start + .02) / .1) : 0;
    X.save(); X.translate(x + A[i] / 2, 0); if (act) { X.scale(lerp(1, 1.07, q), lerp(1, 1.07, q)); X.fillStyle = dios ? '#fff4cf' : '#ffc531'; X.beginPath(); X.roundRect(-A[i] / 2 - 16, -tam * .6, A[i] + 32, tam * 1.17, 20); X.fill(); X.fillStyle = '#1a0c2e'; X.fillText(t, -A[i] / 2, 2); }
    else { X.strokeStyle = 'rgba(12,6,28,.95)'; X.lineWidth = 17; X.strokeText(t, -A[i] / 2, 2); X.fillStyle = dios ? '#ffe9ab' : '#ffffff'; X.globalAlpha = e * (G < w.start ? .8 : 1); X.fillText(t, -A[i] / 2, 2); } X.restore(); x += A[i] + esp; });
  X.restore();
}
function cita(txt, p) { if (p <= 0) return; X.save(); X.globalAlpha = sua(p * 4); X.font = `700 36px ${FT}`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width; X.fillStyle = 'rgba(16,8,34,.72)'; X.beginPath(); X.roundRect(W / 2 - w / 2 - 28, 1487, w + 56, 62, 31); X.fill(); X.fillStyle = '#ffe2a0'; X.fillText(txt, W / 2, 1519); X.restore(); }
/* ---------- acabado ---------- */
const vin = nuevo(), grano = []; { const v = vin.getContext('2d'), g = v.createRadialGradient(W / 2, H * .46, 520, W / 2, H * .46, 1240); g.addColorStop(0, 'rgba(8,3,22,0)'); g.addColorStop(1, 'rgba(8,3,22,.72)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) { const c = nuevo(270, 480), q = c.getContext('2d'), im = q.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const n = az(i * .37 + k * 91) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 15; } q.putImageData(im, 0, 0); grano.push(c); } }
function acabado() {
  X.drawImage(vin, 0, 0); X.save(); X.imageSmoothingEnabled = false; X.globalCompositeOperation = 'overlay'; X.drawImage(grano[Math.floor(G * 12) % 4], 0, 0, W, H); X.restore();
  for (const g of golpes) { const d = G - g.t; if (g.flash && d >= 0 && d < .32) { X.globalAlpha = g.flash * Math.pow(1 - d / .32, 2); X.fillStyle = g.color || '#fff4d6'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; } }
}
let PL = [];
function init(datos) {
  D = datos; DUR = D.dur; armarGrupos(); const h = historia(); PL = h.planos; (h.golpes || []).forEach(g => golpes.push(g));
  PL.forEach((p, i) => { p.fin = PL[i + 1] ? PL[i + 1].en : DUR; }); golpes.sort((a, b) => a.t - b.t);
  return { dur: DUR, planos: PL.map(p => [p.id, +p.en.toFixed(3), +(p.fin - p.en).toFixed(3)]), golpes, sonidos: h.sonidos || [], climas: h.climas || [], frases: D.frases };
}
function render(t) {
  G = t; const i = Math.max(0, PL.findIndex(p => t < p.fin)), p = PL[t >= DUR ? PL.length - 1 : i], q = cl((t - p.en) / (p.fin - p.en));
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none'; CAM = { x: 0, y: 0, z: 1, r: 0 };
  p.dibuja(t - p.en, q, p.fin - p.en); acabado(); if (p.encima) p.encima(t - p.en, q); if (typeof interfaz === 'function') interfaz(t, p); if (!(typeof p.sinSub === 'function' ? p.sinSub() : p.sinSub)) subtitulos(p.subY); return p.id;
}
/* ---------- piezas agregadas con "Las treinta monedas" ---------- */
Object.assign(ROPA, {
  judas: { tunica: '#5b6b2f', manto: '#2f3a24', cinto: '#c9b27a', piel: '#a06a42', pelo: '#1d1412', barba: .8, melena: 1 },
  sacerdote: { tunica: '#e9e2d0', manto: '#2c4a8a', cinto: '#d9a441', piel: '#a8683f', pelo: '#cfc7b8', barba: 1.5, panuelo: '#f2ecdc' },
  zacarias: { tunica: '#8a5a34', manto: '#3f6f6a', piel: '#a8683f', pelo: '#8f8576', barba: 1.3, panuelo: '#d8b77a' },
  siervo: { tunica: '#8d7b66', manto: null, cinto: '#5e4c3c', piel: '#8f5733', pelo: '#1d1412', barba: 0 },
  soldado: { tunica: '#7a1f2c', manto: '#4a1020', cinto: '#c79a4a', piel: '#a8683f', pelo: '#b98a3c', barba: 0 },
});
function moneda(c, x, y, r, giro = 0, col = '#cfd8e6', inc = 0) {
  const k = Math.max(.06, Math.abs(Math.cos(giro))), osc = mez(col, '#0a0618', .5); c.save(); c.translate(x, y); c.rotate(inc);
  c.fillStyle = osc; c.beginPath(); c.ellipse(r * .11 * Math.sign(Math.sin(giro) || 1) * (1 - k * .6), r * .05, r * k, r, 0, 0, TAU); c.fill();
  c.scale(k, 1); c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = r * .07; c.strokeStyle = mez(col, '#0a0618', .28); c.beginPath(); c.arc(0, 0, r * .82, 0, TAU); c.stroke();
  c.lineCap = 'round'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(0, r * .52); c.quadraticCurveTo(r * .06, 0, 0, -r * .52); c.stroke(); c.fillStyle = mez(col, '#0a0618', .28); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .23, r * (.34 - i * .25), r * .2, r * .085, s * -.6, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.arc(0, 0, r * .95, -2.7, -1.7); c.arc(0, 0, r * .62, -1.7, -2.7, true); c.fill(); c.restore();
}
/* monedas que salen de un punto y caen: seg = segundos desde que se tiran */
function tirada(c, x, y, seg, { n = 30, vx = 260, vy = -700, piso = 1300, r = 26, col = '#cfd8e6', sem = 0, disp = 1 } = {}) {
  for (let i = 0; i < n; i++) { const s = seg - i * .012; if (s <= 0) continue; const ux = vx * (.35 + az(i + sem) * 1.3) + (az(i + sem + 40) - .5) * 260 * disp, uy = vy * (.55 + az(i + sem + 80) * .7), g = 2400, py = piso + (az(i + sem + 20) - .5) * 70, tc = (-uy + Math.sqrt(uy * uy + 2 * g * (py - y))) / g; let xx, yy, gi;
    if (s < tc) { xx = x + ux * s; yy = y + uy * s + g * s * s / 2; gi = s * (9 + az(i) * 9); } else { const q = s - tc, v2 = 420 * (.4 + az(i + 3) * .6), t2 = 2 * v2 / g; xx = x + ux * tc + ux * .35 * Math.min(q, .6); yy = q < t2 ? py - v2 * q + g * q * q / 2 : py; gi = q < t2 ? s * 12 : 1.35; }
    moneda(c, xx, yy, r * (.8 + az(i + 6) * .4), gi, col, gi === 1.35 ? Math.PI / 2 : az(i) * 2); }
}
function lluvia(t, n = 26, col = '#cfd8e6', vel = 1, r = 34) { X.save(); for (let i = 0; i < n; i++) { const p = .5 + az(i + 2) * 1.2, y = ((az(i + 7) * 2300 + t * 900 * vel * p) % 2300) - 180; moneda(X, az(i + 13) * W, y, r * p, t * (4 + az(i) * 6) + i, mez(col, '#0a0618', p < .8 ? .4 : 0), az(i + 4) * 3); } X.restore(); }
function pergamino(c, x, y, w, h, abre = 1) { const hh = h * abre; c.fillStyle = '#ecd3a0'; c.fillRect(x - w / 2, y - hh / 2, w, hh); c.fillStyle = 'rgba(120,70,30,.13)'; for (let i = 0; i < 7; i++) c.fillRect(x - w / 2, y - hh / 2 + hh * az(i + 2), w, 5); for (const s of [-1, 1]) { const yy = y + s * hh / 2; c.fillStyle = '#c99d5e'; c.beginPath(); c.roundRect(x - w / 2 - 14, yy - 30, w + 28, 60, 28); c.fill(); c.fillStyle = 'rgba(80,40,20,.25)'; c.fillRect(x - w / 2 - 14, yy + 6, w + 28, 10); c.fillStyle = '#5b371f'; for (const q of [-1, 1]) { c.beginPath(); c.roundRect(x + q * (w / 2 + 34) - 24, yy - 17, 48, 34, 14); c.fill(); } } }
function renglones(c, x, y, w, n, alto = 52) { c.fillStyle = 'rgba(80,42,22,.5)'; for (let i = 0; i < n; i++) { let q = -w / 2, k = 0; const fin = w / 2 - (i === n - 1 ? w * .4 : 0); while (q < fin) { const a = 22 + az(i * 9 + k++) * 58; c.beginPath(); c.roundRect(x + q, y + i * alto, Math.min(a, fin - q), 13, 6); c.fill(); q += a + 17; } } }
function buey(c, x, y, h, { dir = 1, paso = 0, cab = 0 } = {}) {
  const s = h / 100; c.save(); c.translate(x, y); c.scale(s * dir, s); const col = '#4a2a20', osc = '#2b1716';
  for (const [px, f, k] of [[-44, 0, 1], [30, 2.2, 1], [-34, 3.1, 0], [40, 5, 0]]) { const a = Math.sin(paso + f) * .5; const p = hueso(c, px, -40, a, 20, 7, 4.6, k ? osc : col), q = hueso(c, p[0], p[1], a * .3 - .25 * Math.max(0, Math.cos(paso + f)), 18, 4.2, 3.2, k ? osc : col); c.fillStyle = '#160b0c'; c.fillRect(q[0] - 4, q[1] - 1, 9, 5); }
  c.fillStyle = col; c.beginPath(); c.moveTo(-58, -66); c.quadraticCurveTo(-20, -80, 18, -82); c.quadraticCurveTo(38, -98, 58, -82); c.quadraticCurveTo(68, -56, 48, -34); c.quadraticCurveTo(0, -26, -46, -36); c.quadraticCurveTo(-62, -46, -58, -66); c.fill();
  c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-57, -64); c.quadraticCurveTo(-78, -70 + Math.sin(paso) * 8, -82, -50 + Math.sin(paso) * 12); c.stroke();
  c.save(); c.translate(58, -72); c.rotate(cab); c.fillStyle = mez(col, '#ffffff', .06); c.beginPath(); c.moveTo(-10, -16); c.quadraticCurveTo(12, -20, 20, -8); c.lineTo(34, 12); c.quadraticCurveTo(34, 24, 22, 22); c.quadraticCurveTo(2, 18, -10, 8); c.fill(); c.fillStyle = osc; c.beginPath(); c.ellipse(30, 17, 5, 6, .4, 0, TAU); c.fill(); c.fillStyle = '#ff6a3c'; c.beginPath(); c.arc(14, -5, 2.2, 0, TAU); c.fill(); c.strokeStyle = '#eadfc4'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -17); c.quadraticCurveTo(12, -36, 32, -34); c.stroke(); c.fillStyle = osc; c.beginPath(); c.ellipse(-8, -12, 10, 4.4, 2.7, 0, TAU); c.fill(); c.restore(); c.restore();
}
function balanza(c, x, y, s, inc = 0, n = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#b8863b'; c.fillRect(-9, -520, 18, 520); c.beginPath(); c.roundRect(-120, -26, 240, 26, 10); c.fill(); c.beginPath(); c.arc(0, -530, 20, 0, TAU); c.fill(); c.save(); c.translate(0, -510); c.rotate(inc); c.fillRect(-270, -9, 540, 18); c.restore();
  for (const q of [-1, 1]) { const px = q * 262 * Math.cos(inc), py = -510 + q * 262 * Math.sin(inc); c.strokeStyle = '#8a6233'; c.lineWidth = 5; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + k * 100, py + 210); c.stroke(); } if (q > 0) for (let i = 0; i < n; i++) { const f = Math.floor(i / 6); moneda(c, px - 70 + (i % 6) * 27 + (f % 2) * 9, py + 204 - f * 15, 21, 1.38, '#cfd8e6', Math.PI / 2); } else { c.fillStyle = '#7d8796'; c.beginPath(); c.roundRect(px - 42, py + 140, 84, 72, 14); c.fill(); } c.fillStyle = '#d9a441'; c.beginPath(); c.moveTo(px - 112, py + 208); c.quadraticCurveTo(px, py + 292, px + 112, py + 208); c.fill(); } c.restore(); }
/* interior del templo: columnas con profundidad, piso y lámparas */
function templo({ fondo = ['#1a0f33', '#3b1f55', '#8a4a4a'], col = '#c99a55', piso = '#2a1638', lamp = '#ffb84d' } = {}) {
  cielo(fondo); capa(.3, c => { resplandor(c, 540, 820, 700, lamp, .5); c.fillStyle = mez(col, '#1a0f33', .72); for (const x of [180, 360, 720, 900]) c.fillRect(x - 32, 200, 64, 1050); c.fillStyle = mez(col, '#1a0f33', .8); c.beginPath(); c.roundRect(420, 620, 240, 700, [120, 120, 0, 0]); c.fill(); c.fillStyle = rgba(lamp, .55); c.beginPath(); c.roundRect(450, 660, 180, 700, [90, 90, 0, 0]); c.fill(); });
  suelo(.8, 1270, piso, 0); capa(.8, c => { c.strokeStyle = rgba(lamp, .13); c.lineWidth = 4; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(540 + i * 90, 1270); c.lineTo(540 + i * 330, 2300); c.stroke(); } for (const y of [1310, 1370, 1460, 1600, 1800]) { c.beginPath(); c.moveTo(-600, y); c.lineTo(1700, y); c.stroke(); } });
  figuras(.8, c => { for (const x of [-10, 1090]) { c.fillStyle = mez(col, '#1a0f33', .35); c.fillRect(x - 70, -300, 140, 1600); c.fillStyle = mez(col, '#1a0f33', .5); for (let i = -2; i < 3; i++) c.fillRect(x + i * 27 - 4, -300, 8, 1560); c.fillStyle = mez(col, '#1a0f33', .15); c.fillRect(x - 95, 1235, 190, 75); } });
  capa(.8, c => { for (const x of [150, 930]) { c.fillStyle = '#d9a441'; c.fillRect(x - 5, 420, 10, 180); c.beginPath(); c.ellipse(x, 610, 44, 18, 0, 0, TAU); c.fill(); llama(c, x, 600, 66); resplandor(c, x, 570, 260, lamp, .55 + .1 * Math.sin(G * 11 + x)); } });
}
/* etiqueta de precio que cuelga arriba y cambia de dueño */
function etiqueta(x, y, s, l1, l2, { giro = 0, a = 1, col = '#ecd3a0', tinta = '#2a1420', hilo = true } = {}) { X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(giro); X.scale(s, s); if (hilo) { X.strokeStyle = '#e9d3a0'; X.lineWidth = 5; X.beginPath(); X.moveTo(0, -30); X.quadraticCurveTo(10, -220, 0, -500); X.stroke(); } X.shadowColor = 'rgba(8,3,20,.6)'; X.shadowBlur = 24; X.fillStyle = col; X.beginPath(); X.moveTo(-60, -52); X.lineTo(60, -52); X.lineTo(150, 14); X.lineTo(150, 170); X.quadraticCurveTo(150, 186, 134, 186); X.lineTo(-134, 186); X.quadraticCurveTo(-150, 186, -150, 170); X.lineTo(-150, 14); X.closePath(); X.fill(); X.shadowBlur = 0; X.fillStyle = '#1a0f26'; X.beginPath(); X.arc(0, -20, 14, 0, TAU); X.fill(); X.fillStyle = tinta; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = `900 104px ${FT}`; X.fillText(l1, 0, 66); X.font = `800 40px ${FT}`; const w = X.measureText(l2).width; if (w > 270) X.font = `800 ${40 * 270 / w}px ${FT}`; X.fillText(l2, 0, 146); X.restore(); }
function cuerda(c, x, y, w) { c.strokeStyle = '#e0c48a'; c.lineCap = 'round'; c.lineWidth = w * .2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - w * .5, y + i * w * .2); c.lineTo(x + w * .5, y + i * w * .2 + w * .1); c.stroke(); } }
/* ---------- piezas agregadas con "El regreso del monte" ---------- */
Object.assign(ROPA, {
  mozo: { tunica: '#4f6a8a', manto: null, cinto: '#c9b27a', piel: '#9c5f3a', pelo: '#241613', barba: .3 },
  mozo2: { tunica: '#8a6a3a', manto: null, cinto: '#4a2f22', piel: '#8f5733', pelo: '#241613', barba: .6, panuelo: '#d9c39a' },
  rebeca: { tunica: '#c9557a', manto: '#f3dfe4', cinto: '#e9b44c', piel: '#b5744a', pelo: '#2b1a17', barba: 0, melena: 1, panuelo: '#f3dfe4' },
  novia: { tunica: '#fbf3e4', manto: '#fffaf0', cinto: '#e9c46a', piel: '#a8683f', pelo: '#2b1a17', barba: 0, melena: 1, panuelo: '#fffaf0' },
});
/* silueta punteada: el lugar del que falta. lleno 0..1 la completa con luz */
const camAusente = (() => { const p = new Path2D(); p.moveTo(-13, -3); p.quadraticCurveTo(-10, -30, -9, -50); p.quadraticCurveTo(-13, -68, -6, -77); p.quadraticCurveTo(-9, -84, -7, -92); p.quadraticCurveTo(-2, -101, 6, -97); p.quadraticCurveTo(11, -92, 10, -87); p.quadraticCurveTo(9, -80, 6, -77); p.quadraticCurveTo(13, -68, 9, -50); p.quadraticCurveTo(10, -30, 13, -3); p.quadraticCurveTo(0, 1, -13, -3); p.closePath(); return p; })();
function ausente(c, x, y, h, { lleno = 0, a = 1, col = '#ffe2a0', trazo = 1, dir = 1 } = {}) {
  const s = h / 100; c.save(); c.translate(x, y); c.scale(s * dir, s); c.globalAlpha = a; if (lleno > 0) { resplandor(c, 0, -50, 80, col, .6 * lleno); c.fillStyle = rgba('#fff6dc', lleno); c.fill(camAusente); }
  c.strokeStyle = col; c.lineWidth = 1.9 * trazo; c.lineCap = 'round'; c.setLineDash(lleno > .9 ? [] : [4.4, 4.4]); c.lineDashOffset = -G * 10; c.stroke(camAusente); c.restore();
}
function patas(c, xs, y, l, paso, m, col, osc, w = 4) { for (const [px, f, k] of xs) { const a = Math.sin(paso + f) * .4 * m, p = hueso(c, px, y, a, l * .52, w * 1.5, w * .9, k ? osc : col); hueso(c, p[0], p[1], a * .4 - .3 * m * Math.max(0, Math.cos(paso + f)), l * .48, w * .9, w * .7, k ? osc : col); } }
function asno(c, x, y, h, { dir = 1, paso = 0, marcha = 0, cab = 0 } = {}) {
  const s = h / 100, col = '#8b7a80', osc = '#54474f'; c.save(); c.translate(x, y); c.scale(s * dir, s);
  patas(c, [[-34, 0, 1], [24, 2.2, 1], [-28, 3.1, 0], [31, 5, 0]], -40, 40, paso, marcha, col, osc, 3.4);
  c.fillStyle = col; c.beginPath(); c.moveTo(-42, -60); c.quadraticCurveTo(-10, -66, 22, -64); c.lineTo(44, -92); c.lineTo(56, -80); c.quadraticCurveTo(46, -56, 38, -38); c.quadraticCurveTo(0, -28, -36, -36); c.quadraticCurveTo(-46, -46, -42, -60); c.fill();
  c.strokeStyle = osc; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-41, -58); c.quadraticCurveTo(-52, -44, -48, -28); c.stroke();
  c.fillStyle = '#b8433a'; c.beginPath(); c.roundRect(-22, -70, 34, 24, 5); c.fill(); c.fillStyle = '#e9b44c'; c.fillRect(-22, -52, 34, 3);
  c.save(); c.translate(48, -86); c.rotate(cab); for (const q of [-9, -2]) { c.fillStyle = q < -5 ? osc : col; c.beginPath(); c.ellipse(q, -18, 3.6, 14, -.25 - q * .02, 0, TAU); c.fill(); } c.fillStyle = col; c.beginPath(); c.moveTo(-10, -9); c.quadraticCurveTo(4, -15, 12, -4); c.lineTo(27, 12); c.quadraticCurveTo(28, 21, 19, 20); c.quadraticCurveTo(2, 14, -8, 9); c.fill(); c.fillStyle = '#d8ccca'; c.beginPath(); c.ellipse(23, 16, 5.4, 4.6, .6, 0, TAU); c.fill(); c.fillStyle = '#160d10'; c.beginPath(); c.arc(7, -2, 1.7, 0, TAU); c.fill(); c.restore(); c.restore();
}
function camello(c, x, y, h, { dir = 1, paso = 0, marcha = 1, carga = '#b8433a', col = '#c08a4e' } = {}) {
  const s = h / 100, osc = mez(col, '#0a0618', .45); c.save(); c.translate(x, y - Math.abs(Math.sin(paso)) * h * .012); c.scale(s * dir, s);
  patas(c, [[-24, 0, 1], [18, 2.4, 1], [-19, 3.1, 0], [23, 5.4, 0]], -46, 46, paso, marcha * .8, col, osc, 2.8);
  c.fillStyle = col; c.beginPath(); c.moveTo(-31, -58); c.quadraticCurveTo(-20, -68, -12, -68); c.quadraticCurveTo(-3, -90, 7, -68); c.quadraticCurveTo(18, -66, 26, -62); c.quadraticCurveTo(38, -58, 41, -76); c.quadraticCurveTo(42, -92, 50, -95); c.quadraticCurveTo(58, -97, 66, -89); c.quadraticCurveTo(67, -84, 61, -84); c.quadraticCurveTo(53, -85, 51, -78); c.quadraticCurveTo(50, -50, 28, -42); c.quadraticCurveTo(0, -36, -26, -42); c.quadraticCurveTo(-34, -48, -31, -58); c.fill();
  c.strokeStyle = col; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-31, -56); c.quadraticCurveTo(-37, -46, -34, -34); c.stroke(); c.fillStyle = osc; c.beginPath(); c.ellipse(49, -96, 2, 4, -.5, 0, TAU); c.fill(); c.fillStyle = '#160d10'; c.beginPath(); c.arc(57, -91, 1.1, 0, TAU); c.fill();
  if (carga) { c.fillStyle = carga; c.beginPath(); c.moveTo(-15, -68); c.quadraticCurveTo(-3, -90, 10, -68); c.lineTo(12, -47); c.lineTo(-17, -47); c.fill(); c.fillStyle = '#e9b44c'; c.fillRect(-17, -51, 29, 2.4); for (let i = 0; i < 6; i++) c.fillRect(-16 + i * 5.2, -47, 1.4, 4); }
  c.restore();
}
/* sepulcro en la roca; abre 0..1 corre la piedra */
function sepulcro(c, x, y, s, abre = 0, luzc = '#fff0c8') { c.fillStyle = '#4a3558'; c.beginPath(); c.moveTo(x - 620 * s, y + 20); c.quadraticCurveTo(x - 520 * s, y - 430 * s, x - 160 * s, y - 520 * s); c.quadraticCurveTo(x + 220 * s, y - 600 * s, x + 420 * s, y - 330 * s); c.quadraticCurveTo(x + 600 * s, y - 220 * s, x + 700 * s, y + 20); c.fill(); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(x + (az(i) - .5) * 900 * s, y - 120 * s - az(i + 4) * 280 * s, 90 * s, 16 * s, -.2, 0, TAU); c.fill(); }
  c.fillStyle = mez('#0a0416', luzc, sua(abre * 1.4)); c.beginPath(); c.moveTo(x - 120 * s, y); c.lineTo(x - 120 * s, y - 180 * s); c.quadraticCurveTo(x, y - 330 * s, x + 120 * s, y - 180 * s); c.lineTo(x + 120 * s, y); c.fill(); if (abre > 0) resplandor(c, x, y - 140 * s, 620 * s, luzc, .9 * abre);
  c.save(); c.translate(x + abre * 330 * s, y - 158 * s); c.rotate(abre * 2.1); c.fillStyle = '#8a7590'; c.beginPath(); c.arc(0, 0, 168 * s, 0, TAU); c.fill(); c.clip(); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(20,8,32,.16)' : 'rgba(255,255,255,.09)'; c.beginPath(); c.ellipse((az(i) - .5) * 300 * s, (az(i + 30) - .5) * 300 * s, (16 + az(i + 7) * 34) * s, (9 + az(i + 3) * 16) * s, az(i) * 3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(20,8,32,.22)'; c.beginPath(); c.arc(0, 0, 168 * s, 0, TAU); c.arc(-26 * s, -30 * s, 160 * s, 0, TAU, true); c.fill(); c.restore(); }
/* nubes redondas de luz */
function nubes(y, col, n = 12, r = 150, vel = 14, prof = .5) { capa(prof, c => { for (let i = 0; i < n; i++) { const x = ((az(i) * 1700 + G * vel * (.5 + az(i + 3))) % 1700) - 310; c.fillStyle = mez(col, '#ffffff', az(i + 6) * .25); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + (k - 1.5) * r * .7, y + (az(i + 2) - .5) * 90 - (k % 3 ? r * .28 : 0), r * (.55 + az(i + k) * .35), 0, TAU); c.fill(); } } }); }
