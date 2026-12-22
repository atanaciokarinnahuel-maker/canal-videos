import { escena, plano, son, clima, en, rotulo, refe, sua, cl, T } from 'motor3d';
import { camaraDavid, golgota } from '../escenarios.js';
export function guion() {
  escena('david', camaraDavid); escena('golgota', golgota); const G = 'golgota', D = 'david', esc = t => cl((t - en('Dios mio')) / (en('desamparado', 1, true) - en('Dios mio') + .3));
  const c1 = 0, c2 = en('unos mil') - .1, c3 = en('Y empezo') - .1, c4 = en('por que me') - .15, c5 = en('Es el Salmo') - .1, c6 = en('Siglos') - .1, c7 = en('Sale') - .12, c8 = en('Y el salmo') - .1, c9 = en('Todos') - .05, c10 = en('estiran') - .1, c11 = en('Se encomendo') - .12;
  plano(c1, G, { cam: [[-5.2, 1.5, 11], [0, 3.1, 0], [-3.6, 1.7, 9.4], [0, 3.2, 0]], tras: [.0, 3.95, 0], fov: 34 });
  plano(c2, D, { cam: [[2.7, 1.75, 2.9], [0, .95, .3], [2.0, 1.55, 2.6], [0, .95, .3]], fov: 34, texto: s => { rotulo('MIL AÑOS', 270, 112, sua(.25, .8, s), '#ffe7bd', { al: 'left', x: 150 }); rotulo('ANTES', 390, 112, sua(.5, 1.05, s), '#ffe7bd', { al: 'left', x: 150 }); } });
  plano(c3, D, { cam: [[-2.3, 1.25, 1.75], [.05, 1.0, .3], [-1.95, 1.2, 1.55], [.05, 1.0, .3]], fov: 30, escribe: esc });
  plano(en('Dios mio') - .1, D, { cam: [[.12, 1.42, .47], [.0, .77, .74], [0, 1.32, .5], [0, .77, .73]], fov: 34, sinMano: 1, escribe: esc, texto: s => refe('SALMO 22:1', sua(.2, .6, s)) });
  plano(c4, D, { cam: [[-1.75, 1.0, .95], [.08, 1.12, .2], [-1.5, .98, .9], [.08, 1.16, .18]], fov: 30, escribe: esc, alza: t => .85 * sua(c4, c4 + 1.5, t), texto: () => refe('SALMO 22:1', 1) });
  plano(c5, D, { cam: [[-2.6, 2.2, 3.5], [.1, 1.05, 0], [-3.3, 1.8, 2.9], [.1, 1.1, 0]], fov: 38, escribe: () => 1, texto: s => rotulo('SALMO 22', 270, 120, sua(.2, .8, s), '#ffe7bd', { al: 'right', x: 1770 }) });
  plano(c6, G, { cam: [[.6, 1.9, 10.6], [0, 2.4, 0], [.2, 3.6, 7.6], [0, 3.6, 0]], tras: [0, 3.9, 0], fov: 36, niega: () => .3 });
  plano(c7, G, { cam: [[1.05, 2.35, 2.6], [.1, 4.0, 0], [.7, 2.3, 2.3], [.05, 4.1, 0]], tras: [0.02, 4.15, 0], fov: 38, alza: t => .3 * sua(c7, c7 + 1.6, t), acabado: { fr: .55 }, texto: s => refe('MATEO 27:46', sua(.2, .6, s)) });
  plano(c8, G, { cam: [[-3.4, 2.6, 2.2], [.9, 2.4, 4.6], [-2.6, 2.6, 1.7], [.9, 2.5, 4.6]], tras: [2.2, 3.1, 5], fov: 36, niega: () => .4 });
  plano(c9, G, { cam: [[2.6, 2.9, 8.4], [-.4, 3.0, 0], [1.7, 2.9, 7.9], [-.3, 3.1, 0]], tras: [0, 3.9, 0], fov: 33, niega: t => sua(c9, c9 + 1.5, t), texto: s => refe('SALMO 22:7-8', sua(.2, .6, s)) });
  plano(c10, G, { cam: [[.3, 2.9, 1.6], [1.3, 2.75, 4.4], [.0, 2.9, 1.8], [1.2, 2.8, 4.4]], tras: [2.6, 3.9, 6], fov: 34, niega: () => 1, texto: () => refe('SALMO 22:7-8', 1) });
  plano(c11, G, { cam: [[-.5, 3.0, 4.9], [.1, 3.6, 0], [-.35, 3.1, 4.3], [.05, 3.75, 0]], tras: [0, 3.95, 0], fov: 34, niega: t => 1 - sua(c11, c11 + 1.5, t), texto: () => refe('SALMO 22:7-8', 1) });
  clima('misterio', 0); clima('vacio', c6); son(0, 'trueno', .8); son(0, 'viento', .6); son(c2, 'soplo', .5); son(c3 + .5, 'papel', .6); son(c4, 'golpe', .4); son(c6, 'viento', .8); son(c6, 'soplo2', .5); son(c7, 'trueno', .7); son(c8, 'viento', .5); son(c10, 'latido', .5); son(c11, 'trueno', .5);
}
