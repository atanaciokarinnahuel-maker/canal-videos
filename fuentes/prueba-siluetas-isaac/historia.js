/* Isaac y el Cordero (Génesis 22 → Juan 1:29). Cada plano se ancla a una palabra de la voz. */
const NOCHE = ['#0d0a2b', '#2a1a5e', '#6b2f7a', '#d9663f'], ORO = ['#3a1a4f', '#a83c4a', '#f08a3c', '#ffd27a'], SANGRE = ['#12061c', '#3d0c2a', '#8f1d2c', '#e8552f'], AZUL = ['#070a24', '#142056', '#2d3f8f', '#6f7fd0'], ALBA = ['#1f4b7a', '#3f8fa8', '#f2b56b', '#ffe9b0'], NEGRO = ['#05030f', '#0d0820', '#1c1038', '#2a1648'];
const luz = (x, y, c, f = 1) => { const n = Math.hypot(x, y); LUZ = { x: x / n, y: y / n, c, f }; };
const sombraPie = (c, x, y, w) => { c.fillStyle = 'rgba(8,3,20,.42)'; c.beginPath(); c.ellipse(x, y + 4, w, w * .13, 0, 0, TAU); c.fill(); };
const cargaLena = c => lena(c, -10, -66, 34, 8, 1.15, .5);
function historia() {
  const w = en, planos = [], P = (id, t, dibuja, extra = {}) => planos.push({ id, en: t, dibuja, ...extra });
  const tHuesos = w('cordero'), tHeAqui = w('he aqui'), tCord = w('cordero de dios'), tNo = w('no lo detuvo');
  /* ---- 1. GANCHO ---- */
  P('hijo', 0, (t, p) => {
    luz(.1, -1, '#ffd98a'); camara(lerp(-20, 30, p), lerp(-60, -10, p), lerp(1.32, 1.12, sale(p)));
    cielo(ORO); rayos(540, 800, '#ffd98a', .3, 13); capa(.15, c => disco(c, 540, 800, 300, '#ffc45e', 2.6));
    montes(.35, 1240, 420, '#9c3f52', 1); niebla(1180, 200, '#ffb56b', .35); montes(.6, 1330, 240, '#5a2350', 4);
    suelo(1, 1290, '#24103a');
    figuras(1, c => { persona(c, { quien: 'abraham', x: 330, y: 1290, h: 720, dir: 1, torso: .06, cab: .22, bA: [.5 + .1 * Math.sin(t * 2), .9], bB: [-.1, .1, baston] }); persona(c, { quien: 'isaac', x: 770, y: 1290, h: 500, dir: -1, cab: -.34, bA: [lerp(.4, 1.5, sale(t / .8)), lerp(.8, 2.2, sale(t / .8))] }); });
    hierba(1.5, 1560, '#12071f', 34, 150, 3); polvo(46, '#ffd98a', .8);
  }, { encima: t => { titulo('LA PREGUNTA', 330, 118, { p: (t + .25) / .3 }); titulo('QUE TARDÓ UNOS 2.000 AÑOS', 452, 74, { p: (t + .2) / .3, col: '#1a0c2e', caja: '#ffc531' }); } });
  P('pregunta', w('una pregunta'), (t, p) => {
    luz(-1, -.35, '#ffd98a'); camara(lerp(170, 120, p), lerp(-150, -190, p), lerp(1.7, 1.95, sua(p)), .02);
    cielo(NOCHE); capa(.15, c => resplandor(c, 200, 800, 900, '#ff9a4a', .8)); montes(.5, 1300, 330, '#3b1a55', 2);
    figuras(1, c => persona(c, { quien: 'isaac', x: 700, y: 1400, h: 900, dir: -1, cab: -.3 + .05 * Math.sin(t * 5), bA: [1.3, 2.3] })); polvo(40, '#ffcf80', .8);
  }, { encima: t => { X.save(); X.translate(215, 560); X.rotate(-.12 + .05 * Math.sin(t * 4)); X.translate(-215, -560); titulo('?', 560, 400, { x: 215, p: t / .3, col: '#ffc531' }); X.restore(); } });
  const t2 = w('y la respuesta');
  P('dosmil', t2, (t, p, dur) => {          // el sol y la luna corren: pasan 2.000 años
    const q = Math.pow(cl(t / (dur * .92)), 1.7), an = q * TAU * 5.25, dia = .5 + .5 * Math.sin(an);
    luz(Math.cos(an), -Math.abs(Math.sin(an)) - .15, dia > .5 ? '#ffd98a' : '#a9b8ff'); camara(lerp(-160, 160, q), lerp(20, -50, p), lerp(1, 1.16, p));
    cielo(NOCHE.map((c, i) => mez(AZUL[i], ORO[i], dia))); estrellas(120, 1 - dia, an * .4);
    capa(.15, c => { const cx = 540, cy = 1180, r = 720; disco(c, cx + Math.cos(-an) * r * .7, cy + Math.sin(-an) * r, 110, '#ffc45e'); disco(c, cx - Math.cos(-an) * r * .7, cy - Math.sin(-an) * r, 78, '#cdd6ff', 2.2); });
    montes(.35, 1230, 460, mez('#231a55', '#a2465a', dia), 8); montes(.6, 1330, 260, mez('#17103d', '#5d2653', dia), 4);
    figuras(1, c => { c.fillStyle = '#170b2c'; c.beginPath(); c.moveTo(-500, 2400); c.lineTo(-500, 1330); c.quadraticCurveTo(300, 1240, 540, 1200); c.quadraticCurveTo(800, 1240, 1600, 1330); c.lineTo(1600, 2400); c.fill(); const s = sale((q - .02) / .25) * (1 - sua((q - .5) / .2)); if (s > .02) altar(c, 540, 1225, 14, 300 * s); const k = sale((q - .62) / .3); if (k > .01) cruz(c, 540, 1240 + (1 - k) * 560, 540, '#170b2c'); });
    polvo(60, dia > .5 ? '#ffd98a' : '#b9c6ff', .8, 3);
  }, { encima: (t, p) => { const n = Math.round(2000 * Math.pow(cl(t / 2.75), 1.5) / 10) * 10; titulo(n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, '0')}` : String(n), 400, 260, { col: '#ffc531', p: t / .25 }); titulo('AÑOS', 575, 96, { p: (t - .1) / .25 }); } });
  /* ---- 2. LA ESPERA Y EL PEDIDO ---- */
  const tAb = w('abraham habia');
  P('espera', tAb, (t, p) => {
    luz(.8, -.5, '#ffbe6b'); camara(lerp(-60, 20, p), lerp(-120, -40, p), lerp(1.24, 1.08, p)); cielo(AZUL); estrellas(170, .55); 
    const n = Math.floor(cl((G - w('veinticinco') + .35) / 1.1) * 25); capa(.1, c => { for (let i = 0; i < n; i++) { const a = i / 25 * 2.6 - 2.87, r = 470 + (i % 2) * 90, x = 540 + Math.cos(a) * r * .86, y = 1010 + Math.sin(a) * r; resplandor(c, x, y, 46, '#ffe2a0', .9); c.fillStyle = '#fff6da'; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); } });
    montes(.4, 1240, 260, '#1b1f57', 6); suelo(1, 1290, '#120a2c'); figuras(1, c => { tienda(c, 860, 1300, 1.25); persona(c, { quien: 'abraham', x: 400, y: 1290, h: 640, cab: -.32, bA: [.3, .5], bB: [-.1, .1, baston] }); }); capa(1, c => resplandor(c, 860, 1200, 330, '#ff9a3c', .55)); polvo(26, '#ffd98a', .6);
  }, { encima: t => titulo('25 AÑOS', 330, 170, { p: (G - w('veinticinco')) / .3, col: '#ffc531' }) });
  P('abrazo', w('a ese hijo'), (t, p) => {
    luz(.5, -.8, '#ffd98a'); camara(lerp(10, -10, p), lerp(-110, -140, p), lerp(1.38, 1.55, sale(p))); cielo(ORO); rayos(700, 760, '#ffe2a0', .32, 12); capa(.15, c => disco(c, 700, 760, 210, '#ffd27a', 3)); montes(.4, 1240, 250, '#8f3a55', 6); suelo(1, 1290, '#2a1240');
    figuras(1, c => { persona(c, { quien: 'abraham', x: 430, y: 1290, h: 660, torso: .16, cab: .25, bA: [.95, 1.5], bB: [.7, 1.2] }); persona(c, { quien: 'isaac', x: 640, y: 1290, h: 400, dir: -1, cab: -.3, bA: [1.6, 2.1], bB: [1.3, 1.8] }); }); polvo(50, '#ffe2a0', .9);
  });
  P('undia', w('hasta que un dia'), (t, p) => {
    const k = sua(t / .9); luz(0, -1, '#cfd8ff', 1); camara(0, lerp(-20, -90, p), lerp(1.02, 1.12, p)); cielo(AZUL.map(c => mez(c, '#05030f', k * .55))); estrellas(150, 1 - k * .6); montes(.4, 1240, 300, '#141a4a', 9); suelo(1, 1290, '#0b0720');
    figuras(1, c => persona(c, { quien: 'abraham', x: 540, y: 1290, h: 560, cab: -.1, bB: [-.1, .1, baston] })); polvo(30, '#b9c6ff', .6, .6);
  });
  P('voz', w('dios le hablo'), (t, p) => {
    const k = sale(t / .3); luz(.05, -1, '#fff0c0', 1.1); camara(0, lerp(-160, -60, sale(p)), lerp(.98, 1.1, p)); cielo(NEGRO); rayos(540, -60, '#ffe2a0', .4 * k, 9, 2300, .9, 2.24, .02); haz(540 - CAM.x, -40, 1330, 120 * k, 330 * k, '#ffe9b8', .75); montes(.4, 1240, 300, '#1c1444', 9); suelo(1, 1290, '#0f0826');
    figuras(1, c => persona(c, { quien: 'abraham', x: 540, y: 1290, h: 560, cab: -.5, torso: -.1, bA: [lerp(.2, 2, k), lerp(.3, 2.5, k)], bB: [lerp(0, 1.7, k), lerp(.1, 2.2, k)] })); polvo(60, '#ffe9b8', 1, 1.4, -1);
  });
  P('tuhijo', w('toma ahora'), (t, p) => {
    luz(.1, -1, '#fff0c0', 1.1); camara(lerp(20, 60, p), lerp(-300, -330, p), lerp(1.75, 2, p), -.02); cielo(NEGRO); haz(560, -40, 1700, 260, 520, '#ffe2a0', .55 + .12 * Math.sin(t * 9)); montes(.4, 1300, 300, '#1c1444', 9);
    figuras(1, c => persona(c, { quien: 'abraham', x: 540, y: 1290, h: 700, cab: lerp(-.45, -.1, sua(p)), torso: -.06, bA: [lerp(1.6, .9, p), lerp(2.4, 2.1, p)] })); polvo(50, '#ffe9b8', 1, 1.2, -1);
  });
  P('unico', w('tu unico'), (t, p) => {
    luz(-.7, -.7, '#ffd98a'); camara(lerp(-40, 40, p), -60, lerp(1.06, 1.25, p)); cielo(ORO); capa(.15, c => disco(c, 300, 820, 190, '#ffd27a', 3)); montes(.35, 1240, 300, '#b14d55', 12); suelo(1, 1290, '#3a1748'); hierba(1, 1290, '#5a2350', 46, 80, 2);
    figuras(1, c => persona(c, { quien: 'isaac', x: 420 + p * 220, y: 1290, h: 520, paso: t * 11, marcha: 1.5, torso: .1, bA: [1.9, 2.4], bB: [-1, -.7] })); polvo(40, '#ffe2a0', .9);
  }, { encima: t => titulo('TU ÚNICO', 420, 150, { p: t / .28 }) });
  P('amas', w('isaac a quien'), (t, p) => {
    luz(0, -1, '#ffd98a'); camara(0, lerp(-190, -230, p), lerp(1.75, 1.95, p), .015); cielo(ORO); rayos(540, 760, '#ffe2a0', .34, 14); capa(.15, c => disco(c, 540, 760, 260, '#ffd27a', 3)); montes(.4, 1300, 200, '#8f3a55', 6);
    figuras(1, c => { persona(c, { quien: 'abraham', x: 440, y: 1290, h: 660, torso: .2, cab: .3, bA: [1.05, 1.7], bB: [.8, 1.5] }); persona(c, { quien: 'isaac', x: 655, y: 1290, h: 430, dir: -1, cab: -.12, torso: .1, bA: [1.15, 1.5], bB: [1, 1.3] }); }); polvo(50, '#fff0c0', .9);
  });
  P('holocausto', w('y ofrecelo'), (t, p) => {
    const f = 1 + .12 * Math.sin(t * 17) + .08 * Math.sin(t * 29); luz(0, .6, '#ff8a3c', f); camara(0, lerp(40, -20, p), lerp(1.5, 1.15, sale(p))); cielo(SANGRE); montes(.4, 1240, 420, '#2c0a24', 14); capa(1, c => resplandor(c, 540, 1000, 760, '#ff5a1f', .7 * f)); suelo(1, 1290, '#14050f');
    figuras(1, c => { altar(c, 540, 1300, 14, 420); lena(c, 540, 1075, 380, 9, 7); }); capa(1, c => { for (let i = 0; i < 5; i++) llama(c, 400 + i * 70, 1080, (250 + az(i) * 170) * sale(t / .35)); }); polvo(90, '#ff9a3c', 1, 4, 1, 1.2);
  });
  P('moriah', w('sobre uno'), (t, p) => {
    luz(.3, -1, '#ffb06b'); camara(0, lerp(420, -120, sua(p * 1.15)), lerp(1.3, 1.02, sua(p))); cielo(NOCHE); estrellas(120, .7); capa(.15, c => disco(c, 700, 560, 120, '#ffc98a', 3.4)); 
    figuras(.45, c => { c.fillStyle = '#4a2060'; c.beginPath(); c.moveTo(-700, 2300); c.lineTo(-200, 1420); c.lineTo(120, 1210); c.lineTo(330, 900); c.lineTo(450, 820); c.lineTo(560, 640); c.lineTo(640, 760); c.lineTo(760, 860); c.lineTo(930, 1180); c.lineTo(1300, 1440); c.lineTo(1800, 2300); c.fill(); }); niebla(1250, 260, '#d9663f', .4); montes(.75, 1420, 300, '#22103f', 3); suelo(1, 1420, '#120826', 60);
    figuras(1, c => persona(c, { quien: 'abraham', x: 330, y: 1400, h: 210, cab: -.3, bB: [-.1, .1, baston] })); polvo(30, '#ffc98a', .6);
  }, { encima: t => titulo('MORIAH', 330, 190, { p: (G - w('moriah') + .1) / .3 }) });
  /* ---- 3. EL CAMINO ---- */
  P('carga', w('entonces pone'), (t, p) => {
    const k = sale((G - w('la lena')) / .3), q = lerp(-520, 0, k); luz(-.8, -.6, '#ffb870'); camara(lerp(30, 80, p), lerp(-150, -200, p), lerp(1.4, 1.55, p)); cielo(NOCHE); capa(.15, c => resplandor(c, 160, 900, 900, '#ff9a4a', .75)); montes(.45, 1260, 320, '#3b1a55', 2); suelo(1, 1290, '#160a2a');
    figuras(1, c => { persona(c, { quien: 'abraham', x: 330, y: 1290, h: 650, torso: .1, cab: .15, bA: [lerp(2.4, 1.45, k), lerp(2.7, 1.7, k)], bB: [lerp(2.2, 1.3, k), lerp(2.5, 1.5, k)] }); persona(c, { quien: 'isaac', x: 700, y: 1290, h: 540, torso: .12 * k + .1 * Math.max(0, 1 - Math.abs(G - w('la lena') - .3) * 5), cab: .1, lleva: q => { q.translate(0, lerp(-90, 0, k)); cargaLena(q); }, bA: [.5, 2.1] }); }); polvo(40, '#ffcf80', .7);
  });
  P('suben', w('y suben juntos'), (t, p) => {
    luz(.5, -.7, '#ffd98a'); camara(lerp(-40, 50, p), lerp(20, -60, p), 1.06); cielo(ORO); capa(.12, c => disco(c, 620, 830, 340, '#ffb85a', 2.2)); montes(.3, 1330, 200, '#a84452', 3);
    figuras(1, c => { c.fillStyle = '#1d0c33'; c.beginPath(); c.moveTo(-600, 2500); c.lineTo(-600, 1500); c.lineTo(1700, 900); c.lineTo(1700, 2500); c.fill(); const y = x => 1500 - (x + 600) * 600 / 2300 + 8, d = p * 150; persona(c, { quien: 'abraham', x: 330 + d, y: y(330 + d), h: 430, paso: t * 7, marcha: 1, torso: .12, bB: [-.1, .1, baston], bA: [.9, 1.3, antorcha] }); persona(c, { quien: 'isaac', x: 640 + d, y: y(640 + d), h: 360, paso: t * 7 + 2, marcha: 1, torso: .26, lleva: cargaLena, bA: [.4, 1.9] }); }); hierba(1.6, 1640, '#12071f', 26, 190, 5); polvo(46, '#ffe2a0', .8);
  });
  P('isaacmira', w('y en el camino'), (t, p) => {
    const k = sua((G - w('isaac pregunta')) / .4); luz(-.9, -.4, '#ffb870'); camara(lerp(60, 90, p), lerp(-210, -250, p), lerp(1.45, 1.75, sua(p))); cielo(NOCHE); capa(.15, c => resplandor(c, 100, 800, 900, '#ff8a4a', .7)); montes(.5, 1300, 380, '#33174f', 5);
    figuras(1, c => persona(c, { quien: 'isaac', x: 640, y: 1330 , h: 780, dir: k > .5 ? -1 : 1, paso: k > .5 ? 0 : t * 7, marcha: 1 - k, cab: -.28 * k, torso: .1, lleva: cargaLena, bA: [lerp(.4, 1.5, k), lerp(1.9, 2.3, k)] })); polvo(36, '#ffcf80', .7);
  });
  P('fuego', w('padre aqui'), (t, p) => {
    const f = 1 + .14 * Math.sin(t * 15); luz(-.3, -.8, '#ff9a3c', f); camara(lerp(-20, 10, p), lerp(-40, 0, p), lerp(1.1, 1.3, p)); cielo(NEGRO); capa(1, c => resplandor(c, 540, 700, 820, '#ff6a1f', .75 * f)); montes(.5, 1320, 300, '#1d0f38', 5);
    figuras(1, c => { c.fillStyle = '#5b371f'; c.save(); c.translate(540, 800); c.rotate(.08); c.fillRect(-26, 0, 52, 900); c.fillStyle = '#a8683f'; c.beginPath(); c.roundRect(-75, 330, 150, 150, 55); c.fill(); c.fillStyle = '#6d2a3a'; c.beginPath(); c.moveTo(-70, 440); c.lineTo(80, 430); c.lineTo(420, 1300); c.lineTo(-60, 1300); c.fill(); c.restore(); }); capa(1, c => llama(c, 545, 830, 470 * (.94 + .06 * f))); polvo(70, '#ffb04a', 1, 4);
  }, { encima: t => titulo('EL FUEGO', 330, 150, { p: (G - w('fuego') + .05) / .25, col: '#ffb02e' }) });
  P('lena', w('la lena', 2), (t, p) => {
    luz(-.7, -.8, '#ffb870'); camara(lerp(-60, 60, p), 0, lerp(1.35, 1.1, sale(p))); cielo(NOCHE); capa(.2, c => resplandor(c, 150, 700, 900, '#ff9a4a', .7)); figuras(1, c => lena(c, 540, 1000, 850, 12, 19, -.12), { borde: 9 }); polvo(40, '#ffcf80', .8);
  }, { encima: t => titulo('LA LEÑA', 330, 150, { p: (t + .05) / .25 }) });
  P('donde', w('pero donde'), (t, p) => {          // plano general vacío: falta algo
    const k = sale((G - w('donde esta')) / .35); luz(0, -1, '#ffe2a0', .8); camara(0, lerp(-80, -30, p), lerp(1.5, 1, sale(t / .7))); cielo(NEGRO); estrellas(120, .6); montes(.4, 1240, 330, '#1a1040', 9); suelo(1, 1290, '#0d0722');
    figuras(1, c => { persona(c, { quien: 'abraham', x: 180, y: 1290, h: 480, cab: .15, bB: [-.1, .1, baston], bA: [.8, 1.2, antorcha] }); persona(c, { quien: 'isaac', x: 905, y: 1290, h: 400, dir: -1, cab: -.15, lleva: cargaLena, bA: [1.3, 1.7] }); }); capa(1, c => { resplandor(c, 540, 1130, 420 * k, '#ffd98a', .35 + .1 * Math.sin(t * 5)); hueco(c, 540, 1270, 330 * lerp(.6, 1, rebote(t / .6)), { a: k }); }); polvo(30, '#ffe2a0', .7);
  }, { encima: t => { titulo('¿DÓNDE ESTÁ', 360, 124, { p: (G - w('donde esta')) / .3 }); titulo('EL CORDERO?', 510, 146, { p: (G - w('el cordero')) / .3, col: '#1a0c2e', caja: '#ffc531' }); } });
  /* ---- 4. EL ALTAR ---- */
  P('arriba', w('llegan arriba'), (t, p) => {
    luz(-.4, -.8, '#ff9a6b'); camara(lerp(60, -20, p), lerp(120, -30, sale(p)), lerp(.98, 1.1, p)); cielo(SANGRE); capa(.12, c => disco(c, 300, 760, 170, '#ff9a5a', 3)); montes(.3, 1380, 160, '#5a1530', 3); niebla(1320, 200, '#e8552f', .35);
    figuras(1, c => { c.fillStyle = '#180720'; c.beginPath(); c.moveTo(-500, 2400); c.lineTo(100, 1420); c.quadraticCurveTo(540, 1230, 980, 1420); c.lineTo(1600, 2400); c.fill(); const q = sale(t / .8) * 120; persona(c, { quien: 'abraham', x: 330 + q, y: 1322, h: 430, paso: t * 8, marcha: 1 - p * .8, bB: [-.1, .1, baston] }); persona(c, { quien: 'isaac', x: 560 + q, y: 1322, h: 360, paso: t * 8 + 2, marcha: 1 - p * .8, lleva: cargaLena, torso: .2 }); }); polvo(50, '#ff9a5a', .8, 2);
  });
  const piedra = i => (G - w('abraham edifica') - .1 - i * .092) / .26;
  P('altar', w('abraham edifica'), (t, p) => {
    luz(-.5, -.8, '#ffa36b'); camara(0, lerp(-10, -60, p), lerp(1.2, 1.32, p)); cielo(SANGRE); capa(.15, c => resplandor(c, 250, 760, 900, '#ff6a3c', .55)); montes(.4, 1300, 240, '#3a0c28', 5); suelo(1, 1300, '#14050f');
    figuras(1, c => { persona(c, { quien: 'abraham', x: 175, y: 1300, h: 560, torso: .22 + .1 * Math.sin(t * 16), cab: .2, bA: [1.2 + .4 * Math.sin(t * 16), 1.5], bB: [1.1, 1.4] }); altar(c, 610, 1310, 14, 470, piedra); }); polvo(50, '#ff9a5a', .8, 2);
  });
  const enAltar = (c, x, y, h) => persona(c, { quien: 'isaac', x: x + h * .47, y: y, h, gira: -Math.PI / 2 + .02, bA: [.1, .15], bB: [.05, .1], cab: -.05 });
  P('ata', w('ata a su hijo'), (t, p) => {
    luz(-.3, -1, '#ffa36b'); camara(lerp(-30, 40, p), lerp(-60, -90, p), lerp(1.3, 1.5, p)); cielo(SANGRE); capa(.15, c => resplandor(c, 250, 700, 900, '#ff6a3c', .5)); montes(.4, 1300, 240, '#3a0c28', 5); suelo(1, 1310, '#14050f');
    figuras(1, c => { altar(c, 590, 1320, 14, 520); lena(c, 590, 1095, 470, 6, 6); enAltar(c, 590, 1040, 420); c.strokeStyle = '#e9d3a0'; c.lineWidth = 9; for (let i = 0; i < 4; i++) { const k = sale((t - i * .13) / .2); if (k > 0) { c.beginPath(); c.moveTo(500 + i * 62, 975); c.lineTo(500 + i * 62 + 12 * k, 975 + 105 * k); c.stroke(); } } persona(c, { quien: 'abraham', x: 200, y: 1310, h: 620, torso: .2, cab: .3, bA: [1.1, 1.4], bB: [1, 1.3] }); }); polvo(40, '#ff9a5a', .7);
  });
  P('levanta', w('y levanta'), (t, p) => {
    const k = sua(t / .85); luz(.4, -1, '#ff8a5a'); camara(lerp(-60, -30, p), lerp(-170, -270, p), lerp(1.25, 1.42, p), -.03); cielo(SANGRE); capa(.12, c => disco(c, 660, 620, 200, '#ff7a4a', 3)); montes(.4, 1330, 240, '#3a0c28', 5); suelo(1, 1310, '#14050f');
    figuras(1, c => { altar(c, 650, 1320, 14, 520); lena(c, 650, 1095, 470, 6, 6); enAltar(c, 650, 1040, 420); persona(c, { quien: 'abraham', x: 250, y: 1310, h: 660, torso: lerp(.1, -.1, k), cab: lerp(.3, .12, k), bA: [lerp(.9, 2.75, k), lerp(1.1, 2.95, k), cuchillo], bB: [.9, 1.2] }); }); polvo(40, '#ff7a4a', .8, 2);
  });
  P('filo', w('cuchillo'), (t, p) => {     // primer plano del filo con el latido
    const k = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8); luz(-.4, -1, '#ffb08a'); camara(0, 0, lerp(1.12, 1.28, p) + k * .03, -.06); cielo(SANGRE); capa(.2, c => resplandor(c, 540, 700, 900, '#ff4a2c', .7 + .2 * k));
    figuras(1, c => { c.save(); c.translate(540, 820); c.rotate(.42); c.fillStyle = '#c9d3df'; c.beginPath(); c.moveTo(-58, 180); c.lineTo(56, 180); c.quadraticCurveTo(84, -250, -26, -480); c.quadraticCurveTo(-60, -200, -58, 180); c.fill(); c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(-58, 180); c.lineTo(-8, 180); c.quadraticCurveTo(8, -200, -26, -480); c.quadraticCurveTo(-60, -200, -58, 180); c.fill(); c.fillStyle = '#5b371f'; c.beginPath(); c.roundRect(-46, 176, 92, 330, 26); c.fill(); c.fillStyle = '#a8683f'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-82, 216 + i * 62, 164, 58, 29); c.fill(); } c.fillStyle = '#6d2a3a'; c.beginPath(); c.moveTo(-80, 470); c.lineTo(80, 470); c.lineTo(210, 1200); c.lineTo(-180, 1200); c.fill(); c.restore(); }, { borde: 9 });
    const b = cl((t - .12) / .3); if (b > 0 && b < 1) { X.save(); X.translate(540, 820); X.rotate(.42); resplandor(X, -20, lerp(160, -460, b), 190, '#ffffff', Math.sin(b * Math.PI)); X.restore(); } polvo(50, '#ff7a4a', .9, 3);
  });
  const manos = (t, k) => { figuras(1, c => { altar(c, 650, 1320, 14, 520); lena(c, 650, 1095, 470, 6, 6); enAltar(c, 650, 1040, 420); persona(c, { quien: 'abraham', x: 250, y: 1310, h: 660, torso: lerp(-.1, .04, k), cab: lerp(-.1, -.5, sale(t / .4)), bA: [lerp(2.75, .5, k), lerp(2.95, .5, k), k > .6 ? null : cuchillo], bB: [lerp(.9, 1.9, sale(t / .5)), lerp(1.2, 2.3, sale(t / .5))] }); }); };
  P('cielo', w('una voz'), (t, p) => {
    const k = sale(t / .45); luz(.1, -1, '#fff0c0', 1.1); camara(-10, lerp(-420, -110, sua(t / 1.2)), lerp(1.12, 1.02, p)); cielo(SANGRE.map((c, i) => mez(c, AZUL[i], k * .75))); rayos(600, -80, '#ffe9b8', .42 * k, 10, 2500, .8, 2.3, .02); haz(560 - CAM.x, -60, 1340, 170 * k, 480 * k, '#fff0c8', .7); montes(.4, 1330, 240, mez('#3a0c28', '#1c1a55', k), 5); suelo(1, 1310, '#0f0720'); manos(t * .5, 0); polvo(70, '#fff0c8', 1, 1.5, -1);
  });
  const eco = (t, y) => { X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const q = cl((t - i * .12) / .8); if (q <= 0 || q >= 1) continue; X.globalAlpha = (1 - q) * .8; X.strokeStyle = '#ffe9b8'; X.lineWidth = 26 * (1 - q) + 2; X.beginPath(); X.arc(540, y, 60 + q * 1200, 0, TAU); X.stroke(); } X.restore(); };
  for (const v of [1, 2]) P('abraham' + v, w('abraham', v === 1 ? 3 : 4) - .02, (t, p) => {
    luz(.1, -1, '#fff0c0', 1.2); camara(v === 1 ? -120 : -150, -370, (v === 1 ? 1.75 : 2.25) + p * .08, v === 1 ? .02 : -.03); cielo(NEGRO.map((c, i) => mez(c, AZUL[i], .5))); rayos(500, -80, '#ffe9b8', .5, 10, 2500, .8, 2.3, .02); haz(520, -60, 1900, 320, 700, '#fff0c8', .5); manos(9, 0); eco(t, 420); polvo(70, '#fff0c8', 1, 1.5, -1);
  }, { encima: t => titulo(v === 1 ? '¡ABRAHAM!' : '¡ABRAHAM!', 380 + (v - 1) * 40, 150 + v * 26, { p: t / .2, col: '#ffe9ab', giro: v === 1 ? -.03 : .03 }), sinSub: true });
  P('noextiendas', w('no extiendas'), (t, p) => {
    luz(.1, -1, '#fff0c0', 1.1); camara(lerp(0, 40, p), lerp(-60, -90, p), lerp(1.02, 1.18, p)); cielo(AZUL); rayos(600, -80, '#ffe9b8', .4, 10, 2500, .8, 2.3, .02); haz(560 - CAM.x, -60, 1340, 170, 480, '#fff0c8', .65); montes(.4, 1330, 240, '#1c1a55', 5); suelo(1, 1310, '#0f0720'); manos(9, sua((t - .1) / 1)); 
    const c0 = cl((t - .55) / .6); figuras(1, c => { if (c0 > 0 && c0 < 1) { c.save(); c.translate(400, lerp(900, 1290, entra(c0))); c.rotate(c0 * 7); c.scale(6, 6); cuchillo(c); c.restore(); } }); polvo(60, '#fff0c8', 1, 1.2, -1);
  });
  /* ---- 5. EL CARNERO ---- */
  P('alza', w('abraham alza'), (t, p) => {
    luz(1, -.4, '#ffd98a'); camara(lerp(-30, 130, entra(p)), lerp(-300, -320, p), lerp(1.9, 2.05, p)); cielo(ALBA); capa(.15, c => resplandor(c, 1000, 800, 900, '#ffd27a', .7)); montes(.5, 1320, 300, '#3f6f8f', 6);
    figuras(1, c => persona(c, { quien: 'abraham', x: 480, y: 1290, h: 680, cab: lerp(.25, -.12, sua(t / .5)), bA: [.3, .4] })); polvo(40, '#fff0c0', .8);
  });
  const tVe = w('y ve un carnero');
  P('carnero', tVe, (t, p) => {
    const s = Math.sin(t * 23) * Math.max(0, Math.sin(t * 3.4)); luz(-.7, -.8, '#ffe2a0'); camara(lerp(-300, 0, sale(t / .35)), lerp(-20, -50, p), lerp(1.1, 1.28, p)); cielo(ALBA); capa(.15, c => disco(c, 260, 760, 130, '#ffe9b0', 3.4)); montes(.4, 1270, 330, '#4f8296', 6); suelo(1, 1290, '#1c3a4a');
    capa(1, c => zarza(c, 800, 1300, 420, '#3a2434', s)); figuras(1, c => oveja(c, 500, 1292, 560, { carnero: true, cab: s * .12 + .05, lana: '#e0c9a0', cara: '#4a3226', brinco: s * .025 })); figuras(1, c => zarza(c, 830, 1310, 300, '#241626', s), { fuerza: .5 }); polvo(40, '#fff0c0', .8);
  }, { encima: t => titulo('UN CARNERO', 420, 140, { p: (G - w('carnero')) / .3 }) });
  P('cuernos', w('por los cuernos'), (t, p) => {
    const s = Math.sin(t * 25) * (.5 + .5 * Math.sin(t * 6)); luz(-.6, -.9, '#ffe2a0'); camara(lerp(230, 260, p), lerp(-90, -70, p), lerp(2, 2.3, p), .03); cielo(ALBA); montes(.5, 1320, 330, '#4f8296', 6); capa(1, c => zarza(c, 800, 1300, 420, '#3a2434', s)); figuras(1, c => oveja(c, 500, 1292, 560, { carnero: true, cab: s * .14 + .05, lana: '#e0c9a0', brinco: s * .02 })); figuras(1, c => zarza(c, 850, 1310, 300, '#241626', s), { fuerza: .5 }); polvo(40, '#fff0c0', .8);
  });
  P('fijate', w('pero fijate'), (t, p) => {
    luz(0, -1, '#ffd98a'); camara(0, -40, lerp(1.2, 1.05, sale(p))); cielo(NEGRO); estrellas(90, .5); figuras(1, c => persona(c, { quien: 'isaac', x: 540, y: 1290, h: 560, cab: -.1, bA: [1.6, 2.6] })); suelo(1, 1290, '#0d0722'); polvo(30, '#ffe2a0', .7);
  }, { encima: t => titulo('PERO FÍJATE…', 380, 130, { p: t / .25, col: '#ffc531' }), sinSub: true });
  P('contraste', w('isaac pregunto'), (t, p) => {
    const kc = sale((G - w('un cordero')) / .3), kr = sale((G - w('un carnero', 2)) / .3); luz(0, -1, '#ffe2a0'); camara(0, 0, lerp(1, 1.06, p)); cielo(NEGRO); capa(1, c => { c.fillStyle = 'rgba(255,197,49,.10)'; c.fillRect(-200, 290, 1500, 540); hueco(c, 540, 775, 350, { a: Math.max(.25, kc) }); });
    X.fillStyle = rgba('#3f8fa8', .3 * kr); X.fillRect(0, 830, W, 480); figuras(1, c => { if (kr > 0) oveja(c, lerp(1500, 540, kr), 1290, 400, { carnero: true, lana: '#e0c9a0', dir: -1 }); }); polvo(30, '#ffe2a0', .6);
  }, { encima: t => { titulo('PIDIÓ', 365, 84, { p: (G - w('por un cordero')) / .25, col: '#ffc531' }); titulo('APARECIÓ', 895, 84, { p: (G - w('aparecio')) / .25, col: '#8fd8ea' }); titulo('≠', 805, 210, { p: (G - w('un carnero', 2) - .25) / .25, col: '#ff5a3c' }); } });
  P('abierta', w('la pregunta quedo'), (t, p) => {
    luz(0, -1, '#ffe2a0', .7); camara(0, lerp(0, -30, p), lerp(1.35, 1.05, sua(p))); cielo(NEGRO.map(c => mez(c, '#000000', p * .5))); estrellas(130, .8, p * .2); capa(1, c => { resplandor(c, 540, 850, 560, '#ffd98a', .2 + .12 * Math.sin(t * 6)); hueco(c, 540, 1010, 560, { a: .8 + .2 * Math.sin(t * 6) }); }); polvo(30, '#ffe2a0', .6);
  });
  /* ---- 6. LA RESPUESTA ---- */
  P('siglos', w('siglos despues'), (t, p) => {
    const q = Math.pow(p, .8), an = q * TAU * 6, dia = .5 + .5 * Math.sin(an); luz(Math.cos(an), -.6, '#ffd98a'); camara(lerp(-300, 300, q), 0, lerp(1, 1.2, p)); cielo(AZUL.map((c, i) => mez(c, ORO[i], dia))); estrellas(120, 1 - dia, an * .3); capa(.15, c => disco(c, 540 + Math.cos(-an) * 520, 1180 + Math.sin(-an) * 720, 110, '#ffc45e'));
    montes(.35, 1230, 420, mez('#231a55', '#a2465a', dia), 8); montes(.6, 1330, 200, mez('#17103d', '#5d2653', dia), 4); figuras(1, c => { c.fillStyle = '#170b2c'; c.fillRect(-900, 1290, 3000, 1400);
      for (let i = 0; i < 15; i++) { const k = Math.max(0, rebote((p - .08 - Math.abs(i - 7) * .035) / .3)), h = (70 + az(i + 3) * 95) * k, x = -130 + i * 90; c.fillStyle = i % 2 ? '#2b1746' : '#35204f'; c.fillRect(x, 1295 - h, 104, h + 4); c.fillStyle = '#ffb84d'; if (k > .8) { c.beginPath(); c.roundRect(x + 36, 1295 - h * .62, 18, 28, [9, 9, 0, 0]); c.fill(); } }
      const k = Math.max(0, rebote((p - .2) / .35)), h = 330 * k; c.fillStyle = '#43295e'; c.fillRect(330, 1300 - h * .34, 420, h * .34); c.fillRect(420, 1300 - h, 240, h); c.fillStyle = '#1d0f36'; c.fillRect(505, 1300 - h * .72, 70, h * .72); c.fillStyle = '#e0b46a'; for (const x of [436, 472, 588, 624]) c.fillRect(x, 1300 - h * .86, 20, h * .86); c.fillRect(408, 1300 - h, 264, 22 * k); c.fillStyle = '#1d0f36'; c.beginPath(); c.moveTo(-300, 1700); for (let x = -300; x < 1500; x += 60) { c.lineTo(x, 1262); c.lineTo(x + 34, 1262); c.lineTo(x + 34, 1284); c.lineTo(x + 60, 1284); } c.lineTo(1500, 1700); c.fill(); }); polvo(70, '#ffd98a', .8, 5);
  }, { encima: t => titulo('SIGLOS DESPUÉS', 380, 124, { p: t / .25 }), sinSub: true });
  const jordan = (t, avance, k = 0) => {
    luz(.25, -1, '#fff0c0', 1); cielo(ALBA); capa(.12, c => { disco(c, 700, 800, 150 + 20 * k, '#ffe2a0', 2.6); }); rayos(700 - CAM.x * .12, 800, '#ffe2a0', .2 + .1 * k, 14); montes(.3, 1150, 250, '#7fa9ab', 6); montes(.5, 1200, 150, '#3f7f8f', 3); agua(1175, '#e8b878', '#123a5a', '#fff0c0');
    capa(.8, c => { for (const [x, d] of [[-150, 1], [1190, -1]]) for (let i = 0; i < 16; i++) { const a = x + (az(i + x) - .5) * 260, h = 300 + az(i + 4) * 330, v = Math.sin(t * 1.6 + i) * 18; c.strokeStyle = i % 3 ? '#0f3a48' : '#1d5a5e'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, 1420); c.quadraticCurveTo(a, 1420 - h * .6, a + v + d * 40, 1420 - h); c.stroke(); } });
  };
  P('jordan', w('junto al rio'), (t, p) => { camara(lerp(-90, 10, p), lerp(-60, 0, p), lerp(1.15, 1.02, p)); jordan(t, 0); figuras(1, c => persona(c, { quien: 'juan', x: 300, y: 1360, h: 560, bA: [.9, 1.5], cab: .1 })); polvo(40, '#fff0c0', .8); }, { encima: t => titulo('RÍO JORDÁN', 360, 130, { p: (t - .1) / .3 }) });
  P('juan', w('juan el bautista'), (t, p) => { camara(lerp(-120, -80, p), lerp(-250, -280, p), lerp(1.7, 1.9, p)); jordan(t, 0); figuras(1, c => persona(c, { quien: 'juan', x: 380, y: 1360, h: 680, bA: [.7, 1.4], cab: lerp(.3, 0, sua((t - .4) / .3)) })); polvo(40, '#fff0c0', .8); });
  const viene = (t, k, senala, lleno) => { const x = lerp(760, 700, k), h = lerp(250, 520, k), y = lerp(1215, 1330, k); capa(1, c => resplandor(c, x, y - h * .55, h * (.9 + lleno * .2), '#ffe2a0', .35 + .15 * lleno)); figuras(1, c => { persona(c, { quien: 'jesus', x, y, h, dir: -1, paso: t * 5.5, marcha: k < .98 ? .8 : 0, bA: [.25, .4] }); }); figuras(1, c => persona(c, { quien: 'juan', x: 215, y: 1370, h: 570, bA: [lerp(.3, 1.72, senala), lerp(.5, 1.7, senala)], cab: 0 })); };
  const tViene = w('ve venir'), avance = () => sua((G - tViene) / (tCord - tViene));
  P('venir', tViene, (t, p) => { camara(lerp(50, 20, p), lerp(-50, -20, p), lerp(1.2, 1.08, p)); jordan(t, 0); viene(t, avance(), 0, 0); polvo(50, '#fff0c0', .9); });
  P('heaqui', tHeAqui, (t, p) => { const l = sale((G - tCord - .25) / .5); camara(lerp(30, 60, p), lerp(-20, -50, p), lerp(1.1, 1.24, p)); jordan(t, 0, l); viene(t, avance(), sale(t / .3), l); polvo(60, '#fff0c0', 1); }, { encima: t => titulo('EL CORDERO DE DIOS', 400, 118, { p: (G - tCord) / .3, col: '#1a0c2e', caja: '#ffc531' }) });
  P('pecado', w('que quita'), (t, p) => {     // la sombra se deshace en luz
    const k = sua((G - w('el pecado') + .1) / 1), x = 540; luz(0, -1, '#fff6dc', 1.2); camara(0, lerp(-150, -80, p), lerp(1.3, 1.08, p)); cielo(NEGRO.map((c, i) => mez(c, ALBA[i], k))); X.save(); rayos(540, 820, '#ffe2a0', .32 * k + .1, 16); X.restore(); capa(.6, c => resplandor(c, 540, 900, 300 + 500 * k, '#ffe2a0', .6)); suelo(1, 1310, mez('#0d0722', '#c98a5a', k));
    figuras(1, c => persona(c, { quien: 'jesus', x, y: 1310, h: 640, dir: -1, bA: [lerp(.2, 1.5, k), lerp(.3, 1.7, k)], bB: [lerp(-.2, -1.5, k), lerp(-.2, -1.7, k)] }));
    X.save(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 430 + 900 * k + 60 * Math.sin(G * 2 + i * 3), xx = 540 + Math.cos(a) * r, yy = 950 + Math.sin(a) * r * 1.35, g = X.createRadialGradient(xx, yy, 0, xx, yy, 330); g.addColorStop(0, `rgba(6,2,16,${.85 * (1 - k)})`); g.addColorStop(1, 'rgba(6,2,16,0)'); X.fillStyle = g; X.fillRect(xx - 330, yy - 330, 660, 660); } X.restore(); polvo(80, '#fff0c0', 1, 2);
  });
  /* ---- 7. EL REMATE ---- */
  P('detuvo', w('en moriah'), (t, p) => {
    const f = sale((G - w('detuvo')) / .15); luz(.1, -1, '#fff0c0', 1.1); camara(-60, lerp(-170, -200, p), lerp(1.25, 1.42, p)); cielo(AZUL); haz(560 - CAM.x, -60, 1340, 170, 480, '#fff0c8', .3 + .5 * f); montes(.4, 1330, 240, '#1c1a55', 5); suelo(1, 1310, '#0f0720'); figuras(1, c => { altar(c, 650, 1320, 14, 520); lena(c, 650, 1095, 470, 6, 6); enAltar(c, 650, 1040, 420); const b = lerp(2.4 + .18 * Math.sin(t * 5), 2.75, f); persona(c, { quien: 'abraham', x: 250, y: 1310, h: 660, torso: -.1, cab: lerp(.1, -.45, f), bA: [b, b + .2, cuchillo], bB: [.9, 1.2] }); }); polvo(60, '#fff0c8', 1, 1.2, -1);
  }, { encima: t => titulo('LO DETUVO', 380, 150, { p: (G - w('detuvo')) / .25, col: '#ffe9ab' }) });
  P('cruz', w('en la cruz'), (t, p, dur) => {
    const k = sale((G - tNo) / .4); luz(0, -1, mez('#ff8a5a', '#ffe2a0', k), 1); camara(0, lerp(180, -30, sale(t / 1.1)), lerp(1.5, 1.04, sale(t / 1.4)) + t * .012); cielo(SANGRE.map((c, i) => mez(c, ORO[i], sua((G - tNo - .35) / .8) * .75))); estrellas(80, .5 * (1 - k)); capa(.15, c => { resplandor(c, 540, 820, 900, '#ff7a3c', .55); disco(c, 540, 860, 230 + 40 * k, '#ffb06b', 3); }); rayos(540, 860, '#ffd98a', .12 + .34 * k, 16);
    montes(.35, 1330, 190, '#6a1a34', 3); figuras(1, c => { c.fillStyle = '#12061c'; c.beginPath(); c.moveTo(-600, 2500); c.lineTo(-300, 1520); c.quadraticCurveTo(200, 1230, 540, 1215); c.quadraticCurveTo(880, 1230, 1400, 1520); c.lineTo(1700, 2500); c.fill(); cruz(c, 540, 1235, 760, '#12061c'); }); hierba(1.5, 1680, '#0a0312', 30, 170, 8); polvo(80, '#ffb06b', 1, 2.4);
  }, { encima: t => titulo('NO LO DETUVO', 330, 134, { p: (G - tNo) / .22, col: '#ffffff' }), sinSub: () => G > tNo - .05 });
  const golpes = [
    { t: t2, flash: .5 }, { t: w('llegar') + .1, fuerza: 26, flash: .7 }, { t: w('dios le hablo'), fuerza: 16, flash: .8 }, { t: w('y ofrecelo'), fuerza: 22, flash: .45, color: '#ff5a1f' }, { t: w('la lena') + .28, fuerza: 24 },
    { t: w('fuego'), flash: .35, color: '#ffb02e' }, { t: w('la lena', 2), fuerza: 14 }, { t: w('cordero'), fuerza: 18, flash: .3 }, ...[0, 3, 6, 9, 13].map(i => ({ t: w('abraham edifica') + .1 + i * .092 + .24, fuerza: 12 })), { t: w('una voz'), flash: .75, fuerza: 10 },
    { t: w('abraham', 3), fuerza: 34, flash: .55 }, { t: w('abraham', 4), fuerza: 46, flash: .7 }, { t: tVe, flash: .25 }, { t: w('un carnero', 2) + .25, fuerza: 20 }, { t: w('siglos despues'), flash: .4 }, { t: tCord, fuerza: 18, flash: .6 }, { t: w('detuvo'), fuerza: 30, flash: .5 }, { t: w('en la cruz'), flash: .5, color: '#1a0508' }, { t: tNo, fuerza: 38, flash: .6 }];
  const S = (t, s, g = 1) => ({ t, s, g });
  const cambios = planos.filter(p => p.en > .3 && !/abraham|filo|cuernos/.test(p.id)).map((p, i) => S(p.en - .12, i % 2 ? 'soplo' : 'soplo2', .55));
  const sonidos = [...cambios, S(0, 'golpe', .8), S(w('pregunta'), 'campana', .5), S(t2, 'sube', .8), S(w('llegar') + .1, 'trueno', 1), ...Array.from({ length: 12 }, (_, i) => S(w('veinticinco') - .3 + i * .095, 'chispa', .25 + i * .012)), S(w('dios le hablo'), 'trueno', .9), S(w('dios le hablo'), 'brillo', .7), S(w('y ofrecelo'), 'fuego', .9), S(w('moriah'), 'golpe', .8), S(w('la lena') + .28, 'madera', 1), ...[0, 1, 2, 3].map(i => S(w('y suben juntos') + .1 + i * .3, 'paso', .5)), S(w('padre aqui'), 'fuego', .8), S(w('la lena', 2), 'madera', .9), S(w('pero donde'), 'viento', .8), S(w('cordero'), 'campana', .8),
    ...Array.from({ length: 14 }, (_, i) => S(w('abraham edifica') + .1 + i * .092 + .24, 'piedra', .55 + .3 * az(i))), S(w('ata a su'), 'soga', .7), S(w('y levanta'), 'tension', 1), S(w('cuchillo'), 'filo', .8), S(w('cuchillo') + .1, 'latido', 1), S(w('cuchillo') + .75, 'latido', 1), S(w('una voz'), 'brillo', .8), S(w('abraham', 3), 'trueno', 1), S(w('abraham', 4), 'trueno', 1.1), S(w('no extiendas') + 1.1, 'filo', .5), S(w('carnero'), 'ramas', .8), S(w('por los cuernos'), 'ramas', .8), S(w('un carnero', 2) + .25, 'golpe', .9), S(w('la pregunta quedo'), 'viento', .8), S(w('siglos despues') - .1, 'sube', .6), S(w('junto al rio'), 'rio', .8), S(w('ve venir'), 'brillo', .5), S(tCord, 'golpe', .8), S(tCord, 'coro', 1), S(w('en moriah'), 'latido', 1), S(w('en moriah') + .5, 'latido', 1), S(w('detuvo'), 'golpe', 1), S(w('en la cruz'), 'viento', .7), S(tNo, 'trueno', 1.2), S(tNo + .1, 'coro', .8)];
  const climas = [['misterio', 0], ['ternura', tAb], ['misterio', w('hasta que un dia')], ['camino', w('entonces pone')], ['vacio', w('pero donde')], ['tension', w('llegan arriba')], ['ternura', w('abraham alza')], ['vacio', w('pero fijate')], ['gloria', w('junto al rio')], ['tension', w('en moriah')], ['gloria', tNo]];
  window.interfaz = t => {                // el hueco del cordero acompaña arriba hasta que se llena
    const a = w('llegan arriba'), z = tCord; if (t > a && t < w('pero fijate')) { const k = sale((t - a) / .4); hueco(X, 540, 262, 92, { a: k * .9, trazo: 1.7 }); }
    if (t > tHeAqui && t < w('que quita')) { const q = sua((t - tHeAqui - .1) / (z - tHeAqui)); hueco(X, lerp(540, 655, q), lerp(262, 735, q), lerp(92, 210, q), { lleno: sale((t - z) / .4), a: 1 - sua((t - w('que quita') + .35) / .33), trazo: lerp(1.7, 1, q) }); }
    const C = [['Génesis 22:2', w('toma ahora'), w('moriah', 1, true)], ['Génesis 22:7', w('padre aqui'), w('cordero', 1, true) + .3], ['Génesis 22:11-12', w('no extiendas'), w('muchacho', 1, true)], ['Génesis 22:13', tVe, w('zarzal', 1, true)], ['Juan 1:29', tHeAqui, w('mundo', 1, true)]]; for (const [s, i, f] of C) if (t > i && t < f) cita(s + ' · RVR1960', Math.min((t - i) / 1, (f - t) / 1));
  };
  return { planos, golpes, sonidos, climas };
}
