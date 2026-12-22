// Escultor: arma figuras como campos de distancia (SDF), las funde con pliegues de tela y las convierte en malla.
import * as THREE from 'three';
const H = Math.hypot, mn = Math.min, mx = Math.max, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smin = (a, b, k) => { const h = mx(k - Math.abs(a - b), 0) / k; return mn(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const cap = (x, y, z, a, b, ra, rb = ra) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9)); return H(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
};
export const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = H(a, b, d), k1 = H(a / r[0], b / r[1], d / r[2]); return k1 < 1e-9 ? -mn(...r) : k0 * (k0 - 1) / k1; };
export const caja = (x, y, z, c, s, r = .01) => { const a = Math.abs(x - c[0]) - s[0] + r, b = Math.abs(y - c[1]) - s[1] + r, d = Math.abs(z - c[2]) - s[2] + r; return H(mx(a, 0), mx(b, 0), mx(d, 0)) + mn(mx(a, b, d), 0) - r; };
// ruido suave 3D
const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483647); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
export const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = t => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), L = (p, q, t) => p + (q - p) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c); };
export const fbm = (x, y, z) => ruido(x, y, z) * .55 + ruido(x * 2.1, y * 2.1, z * 2.1) * .28 + ruido(x * 4.3, y * 4.3, z * 4.3) * .17;

/** Malla por "surface nets" con oclusión horneada en el color de cada vértice. */
export function malla(f, a, b, h = .014) {
  const nx = Math.ceil((b[0] - a[0]) / h) + 1, ny = Math.ceil((b[1] - a[1]) / h) + 1, nz = Math.ceil((b[2] - a[2]) / h) + 1, sx = 1, sy = nx, sz = nx * ny;
  const g = new Float32Array(nx * ny * nz).fill(1), B = 6, R = B * h * .9;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(a[0] + (i + B / 2) * h, a[1] + (j + B / 2) * h, a[2] + (k + B / 2) * h);
    if (Math.abs(c) > R * 2.2) { if (c < 0) for (let K = k; K < mn(nz, k + B); K++) for (let J = j; J < mn(ny, j + B); J++) g.fill(-1, J * sy + K * sz + i, J * sy + K * sz + mn(nx, i + B)); continue; }
    for (let K = k; K < mn(nz, k + B); K++) for (let J = j; J < mn(ny, j + B); J++) for (let I = i; I < mn(nx, i + B); I++) g[I + J * sy + K * sz] = f(a[0] + I * h, a[1] + J * h, a[2] + K * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], ix = [], off = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz; let m = 0; for (let q = 0; q < 8; q++) if (g[o + off[q]] < 0) m |= 1 << q; if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of E) { const A = g[o + off[p]], C = g[o + off[q]]; if (A < 0 === C < 0) continue; const t = A / (A - C); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; }
    id[o] = P.length / 3; P.push(a[0] + (i + x / n) * h, a[1] + (j + y / n) * h, a[2] + (k + z / n) * h);
  }
  const quad = (p, q, r, s, inv) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; inv ? ix.push(p, r, q, q, r, s) : ix.push(p, q, r, q, s, r); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * sy + k * sz, s = g[o] < 0;
    if (s !== g[o + sx] < 0) quad(id[o - sy - sz], id[o - sz], id[o - sy], id[o], !s); if (s !== g[o + sy] < 0) quad(id[o - sx - sz], id[o - sx], id[o - sz], id[o], !s); if (s !== g[o + sz] < 0) quad(id[o - sx - sy], id[o - sy], id[o - sx], id[o], !s); }
  const N = new Float32Array(P.length), C = new Float32Array(P.length), e = h * .6;
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; let u = f(x + e, y, z) - f(x - e, y, z), v = f(x, y + e, z) - f(x, y - e, z), w = f(x, y, z + e) - f(x, y, z - e); const l = H(u, v, w) || 1; u /= l; v /= l; w /= l; N[i] = u; N[i + 1] = v; N[i + 2] = w;
    let oc = 0, s = 1; for (const d of [.02, .05, .1, .18]) { oc += mx(0, d - f(x + u * d, y + v * d, z + w * d)) * s / d * .34; s *= .8; } const q = Math.pow(cl(1 - oc), 1.3); C[i] = C[i + 1] = C[i + 2] = .16 + .84 * q; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.setIndex(ix); if (f.parte) { const q = new Uint8Array(P.length / 3); for (let i = 0; i < q.length; i++) q[i] = f.parte(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); G.userData.parte = q; } return G;
}

/** Pinta una malla con una paleta [tela, manto, piel, pelo, paño, extra] respetando las sombras de contacto. */
export function pintar(G, pal) { const q = G.userData.parte, a = G.attributes.color.array, c = new Float32Array(a.length), L = pal.map(h => new THREE.Color(h)); for (let i = 0; i < q.length; i++) { const k = L[q[i]] ?? L[0], v = a[i * 3]; c[i * 3] = k.r * v; c[i * 3 + 1] = k.g * v; c[i * 3 + 2] = k.b * v; } const g = new THREE.BufferGeometry(); g.setAttribute('position', G.attributes.position); g.setAttribute('normal', G.attributes.normal); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(G.index); return g; }
const mano = (x, y, z, m, u, lado, cierra) => { const s = [u[2] * lado, 0, -u[0] * lado], l = H(...s) || 1; s[0] /= l; s[2] /= l; const n = [u[1] * s[2] * lado, (u[2] * s[0] - u[0] * s[2]) * lado, -u[1] * s[0] * lado]; let d = smin(cap(x, y, z, suma(m, u, -.03), suma(m, u, .02), .026, .027), elip(x, y, z, suma(m, u, .045), [.032, .026, .036]), .02);
  for (let i = 0; i < 4; i++) { const b = suma(suma(m, u, .062), s, (i - 1.5) * .0165), c = suma(suma(b, u, .036), n, -.008 - cierra * .014), e = suma(suma(c, u, .03 * (1 - cierra * .8) - Math.abs(i - 1.3) * .004), n, -.012 - cierra * .024); d = smin(d, mn(cap(x, y, z, b, c, .0098, .0092), cap(x, y, z, c, e, .0092, .0072)), .007); }
  const t0 = suma(suma(m, u, .025), s, -.028), t1 = suma(suma(suma(m, u, .062), s, -.046 + cierra * .02), n, -.012); return smin(d, cap(x, y, z, t0, t1, .0125, .009), .012); };
const BASE = { pel: [0, .96, 0], pec: [0, 1.3, 0], cue: [0, 1.5, .0], hI: [.185, 1.42, 0], hD: [-.185, 1.42, 0], cI: [.27, 1.15, .02], cD: [-.27, 1.15, .02], mI: [.2, .95, .17], mD: [-.2, .95, .17], roI: [.1, .5, .04], roD: [-.1, .5, .04], pI: [.11, .04, .03], pD: [-.11, .04, .03], falda: 'pie', manto: 1, sem: 1, torso: 1 };
const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], uni = a => { const l = H(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Cuerpo con túnica. `o` mueve las articulaciones; falda: 'pie' (hasta el suelo), 'piernas' (arrodillado o sentado), 'pano' (crucificado). */
export function cuerpo(o = {}, h = .013) {
  const p = { ...BASE, ...o }, S = p.sem * 7.13, eje = resta(p.pel, p.pec), dI = uni(resta(p.mI, p.cI)), dD = uni(resta(p.mD, p.cD)), piso = p.piso ?? 0;
  const base = p.dob ?? [(p.pI[0] + p.pD[0]) / 2, piso + .02, (p.pI[2] + p.pD[2]) / 2 - .02];
  let piel = 0, sash = 0;
  const f = (x, y, z) => {
    const ang = Math.atan2(x - p.pel[0], z - p.pel[2]), baj = cl((p.pec[1] - y) / (p.pec[1] - piso + .01));
    const pl = Math.sin(ang * 8 + 1.6 * Math.sin(y * 3.1 + S) + S) * .55 + Math.sin(ang * 15 + 2.2 * Math.sin(y * 4.7 + S * 2)) * .3 + (ruido(x * 5 + S, y * 2.2, z * 5) - .5) * .8;
    let d; piel = 0; sash = 0;
    const gr = p.gr ?? 1; if (p.falda === 'pano') {
      d = smin(cap(x, y, z * 1.15, p.pel, p.pec, .115, .15), cap(x, y, z, p.hD, p.hI, .06), .1);
      const cos = Math.sin((y - p.pec[1]) * 95) * .0024 * cl((z + .02) * 12) * cl(1 - Math.abs(y - p.pec[1] + .03) * 7); d += cos;
      for (const [r, q] of [[p.roI, p.pI], [p.roD, p.pD]]) d = smin(d, mn(cap(x, y, z, p.pel, r, .085, .058), cap(x, y, z, r, q, .056, .034)), .06);
      for (const [a, c, m2] of [[p.hI, p.cI, p.mI], [p.hD, p.cD, p.mD]]) d = smin(d, mn(cap(x, y, z, a, c, .052, .042), cap(x, y, z, c, m2, .042, .028)), .04);
    } else {
      d = smin(cap(x, y, z * 1.12, p.pel, p.pec, .165, .175), cap(x, y, z, p.hD, p.hI, .085), .13) + pl * .007;
      if (p.falda === 'pie') d = smin(d, cap(x, y, z, p.pel, base, .17, .27) * .92 + pl * (.008 + .024 * baj), .1);
      else { for (const [r, q] of [[p.roI, p.pI], [p.roD, p.pD]]) d = smin(d, smin(cap(x, y, z, p.pel, r, .15 * gr, .125 * gr), cap(x, y, z, r, q, .12 * gr, .1 * gr), .08) + pl * .012, .11);
        const m = [(p.roI[0] + p.roD[0]) / 2, (p.roI[1] + p.roD[1]) / 2, (p.roI[2] + p.roD[2]) / 2], q = [(p.pI[0] + p.pD[0]) / 2, (p.pI[1] + p.pD[1]) / 2, (p.pI[2] + p.pD[2]) / 2]; d = smin(d, cap(x, y, z, p.pel, m, .13, .12) + pl * .012, .1); d = smin(d, cap(x, y, z, m, q, .12, .13) + pl * .016, .1); }
      for (const [a, c, m, u] of [[p.hI, p.cI, p.mI, dI], [p.hD, p.cD, p.mD, dD]]) {      // mangas anchas y manos
        const pm = Math.sin((x * u[2] - z * u[0] + y * .6) * 60 + S) * .007 + Math.sin((x * u[0] + y * u[1] + z * u[2]) * 46 + 2.4 * Math.sin((x + y) * 13 + S)) * .0022 + (ruido(x * 9, y * 9, z * 9 + S) - .5) * .014;
        d = smin(d, cap(x, y, z, a, c, .076, .068) + pm, .07); if (p.sinD && c === p.cD) continue; const L = H(...resta(m, c)), hh = cl(((x - c[0]) * u[0] + (y - c[1]) * u[1] + (z - c[2]) * u[2]) / L);
        d = smin(d, cap(x, y - .03 * hh * hh * -1, z, c, suma(m, u, -(p.mang ?? .03)), .06, p.mang ? .07 : .08) + pm * 1.2, .02);
        let ma = mano(x, y, z, m, u, m === p.mI ? 1 : -1, m === p.mI ? p.cierraI ?? .25 : p.cierraD ?? .25); if (p.mang) ma = smin(ma, cap(x, y, z, c, suma(m, u, .01), .04, .029), .015); if (ma < d) { d = ma; piel = 1; } }
      if (p.manto) { d += Math.sin(((x - p.pec[0]) * .55 - (y - p.pec[1])) * 62 + z * 9 + 1.5 * Math.sin(x * 14 + S)) * .0045 * cl((y - p.pel[1]) * 5); const n = uni([.75, 1, .0]), w = (x - p.pec[0]) * n[0] + (y - p.pec[1] + .02) * n[1], b = Math.exp(-w * w * 90); if (b > .42 || (p.manto === 2 && w > 0 && x * n[0] > -.3)) sash = 1; d -= b * .02 * (.8 + .5 * Math.sin(w * 130 + x * 12)); }
      if (p.cinto !== 0 && p.falda === 'pie') { const w = y - p.pel[1] - .1; d -= Math.exp(-w * w * 3200) * .014; d += Math.exp(-(w - .05) * (w - .05) * 900) * .008; }
    }
    d = smin(d, cap(x, y, z, p.cue, suma(p.cue, uni(eje), -.1), .055), .05);
    return mx(d, piso - y);
  };
  f.parte = (x, y, z) => { f(x, y, z); return p.falda === 'pano' || piel ? 2 : sash ? 1 : 0; };
  const pts = Object.entries(p).filter(([k, v]) => Array.isArray(v)).map(e => e[1]), a = [0, 1, 2].map(i => mn(...pts.map(q => q[i])) - .34), b = [0, 1, 2].map(i => mx(...pts.map(q => q[i])) + .34); a[1] = mx(a[1], piso - .03);
  return malla(f, a, b, h);
}
/** Antebrazo suelto con la mano cerrada (codo en el origen, apunta a +z, 0,30 hasta la muñeca). */
export function antebrazo(lado = -1, cierra = .85, h = .0065) { let piel = 0; const f = (x, y, z) => { const an = Math.atan2(x, y); let d = smin(cap(x, y, z, [0, 0, 0], [0, -.012, .25], .064, .078) + Math.sin(an * 7 + z * 16) * .005 + Math.sin(z * 46 + 2 * Math.sin(an * 2)) * .0025, 9, .01); d = smax(d, -cap(x, y, z, [0, -.012, .24], [0, -.012, .34], .058, .07), .008); piel = 0; const m = mn(mano(x, y, z, [0, 0, .3], [0, -.1, .995], lado, cierra), cap(x, y, z, [0, 0, .1], [0, 0, .3], .034, .026)); if (m < d) { piel = 2; d = m; } return d; }; f.parte = (x, y, z) => { f(x, y, z); return piel; }; return malla(f, [-.13, -.16, -.1], [.13, .13, .5], h); }
/** Lienzo de lino a la cintura, hasta las rodillas, para el crucificado. */
export function lienzo(p, h = .01) { const m = [(p.roI[0] + p.roD[0]) / 2, p.roI[1] + .02, (p.roI[2] + p.roD[2]) / 2 + .01], a0 = suma(p.pel, [0, .09, 0]);
  return malla((x, y, z) => { const an = Math.atan2(x - p.pel[0], z - p.pel[2]), b = cl((a0[1] - y) / (a0[1] - m[1])), pl = Math.sin(an * 9 + 1.3 * Math.sin(y * 9) + b * 2.2) * .6 + Math.sin(an * 19 + y * 6) * .3; let d = cap(x, y, z, a0, m, .128, .165) + pl * (.004 + .017 * b); d = mx(d, m[1] - .03 - y + Math.sin(an * 5) * .025); d = mx(d, y - a0[1] - .035); d = smin(d, H(H(x - a0[0], z - a0[2]) - .128 , (y - a0[1] - .01 - x * .12) * .8) - .024 + Math.sin(an * 7 + y * 160) * .004, .02);
    d = smin(d, mx(cap(x, y, z, [a0[0] + .13, a0[1], .06], [a0[0] + .17, a0[1] - .42, .06], .03, .055) + Math.sin(x * 120 + y * 7) * .007, a0[1] - .43 - y), .015); return d; }, [-.3, m[1] - .1, -.25], [.34, a0[1] + .1, .34], h); }
/** Cabeza (origen en el cuello, mira a +z). tipo: 'pano' (profeta), 'pelo' (pelo largo, sin rostro), 'mujer', 'casco', 'mitra'. */
export function cabeza(tipo = 'pano', sem = 1, h = .0085, corona = 0) {
  const S = sem * 3.7, barba = tipo === 'pano' || tipo === 'mitra' || tipo === 'pelo';
  let parte = 2;
  const f = (x, y, z) => {
    parte = 2; let c = smin(elip(x, y, z, [0, .165, .012], [.082, .105, .1]), elip(x, y, z, [0, .1, .045], [.056, .07, .062]), .05);
    if (tipo !== 'pelo') { c = smin(c, cap(x, y, z, [0, .165, .108], [0, .128, .127], .011, .016), .018); const ax = Math.abs(x); c = smax(c, -elip(ax, y, z, [.034, .163, .118], [.022, .013, .02]), .016); c = smin(c, cap(ax, y, z, [.012, .183, .108], [.055, .179, .088], .009), .014); c = smin(c, elip(ax, y, z, [.046, .125, .078], [.02, .02, .02]), .03); }
    const c0 = c; if (barba) { const g = Math.sin(x * 210 + Math.sin(y * 60 + S) * 1.5) * .0035; c = smin(c, elip(x, y, z, [0, .05, .072], [.055, .085 + .02 * Math.sin(S), .05]) + g, .025); if (tipo !== 'pelo') c = smin(c, cap(Math.abs(x), y, z, [.006, .108, .116], [.036, .09, .1], .009) + g, .01); }
    if (c0 - c > .0022) parte = 3; c = smin(c, cap(x, y, z, [0, .08, 0], [0, -.05, -.01], .056, .066), .03);
    const an = Math.atan2(x, -z - .02), pl = Math.sin(an * 9 + Math.sin(y * 17 + S) * 1.2) * .5 + (ruido(x * 16 + S, y * 7, z * 16) - .5);
    let t = 9;
    if (tipo === 'pano' || tipo === 'mujer') { t = smin(elip(x, y, z, [0, .178, -.018], [.114, .13, .128]), cap(x, y, z, [0, .12, -.035], [0, -.09, -.05], .108, .145), .08) + pl * .012 * cl((.2 - y) * 6 + .3); t = smax(t, -mn(elip(x, y, z, [0, .1, .155], [.098, .165, .14]), cap(x, y, z, [0, .06, .15], [0, -.2, .2], .092, .11)), .018);
      if (tipo === 'pano') { const w = y - .215 + z * .12; t -= Math.exp(-w * w * 5200) * .011 * (.85 + .15 * Math.sin(an * 60 + y * 260)); } }
    if (tipo === 'pelo') { const g = Math.sin(an * 34 + Math.sin(y * 22) * 1.8) * .0045; t = smin(elip(x, y, z, [0, .178, -.008], [.1, .118, .118]), cap(x, y, z, [0, .12, -.045], [0, -.085, -.06], .088, .105), .06) + g; t = smax(t, -elip(x, y, z, [0, .1, .15], [.07, .15, .1]), .02); }
    if (tipo === 'mitra') { t = mx(cap(x, y, z, [0, .21, -.01], [0, .36, -.03], .112, .13) + pl * .006, y - .35 + x * x * 1.2); t = smin(t, smax(cap(x, y, z, [0, .15, -.05], [0, -.08, -.06], .1, .14) + pl * .012, -elip(x, y, z, [0, .1, .14], [.085, .16, .115]), .02), .02); }
    if (tipo === 'casco') { t = smax(elip(x, y, z, [0, .18, 0], [.108, .125, .125]), -elip(x, y, z, [0, .1, .15], [.075, .1, .13]), .012); t = mn(t, mx(Math.abs(x) - .017 - .004 * Math.sin(Math.atan2(y - .19, z) * 46), Math.abs(H(y - .19, z + .005) - .15) - .034, .2 - y)); t = smin(t, cap(Math.abs(x), y, z, [.075, .13, .075], [.062, .06, .085], .016), .015); }
    if (corona) { const r = H(x, z + .008), a = Math.atan2(x, z), tw = Math.sin(a * 13) * .008; let q = H(r - .108 - tw * .6, y - .215 - Math.cos(a * 13) * .008 + z * .12) - .0062; q = mn(q, H(r - .108 + tw * .6, y - .215 + Math.cos(a * 11) * .009 + z * .12) - .0055); const n = 17, b = (Math.round(a / 6.2832 * n)) / n * 6.2832, sg = Math.round(a / 6.2832 * n) % 2 ? 1 : -1, bx = Math.sin(b), bz = Math.cos(b); q = mn(q, cap(x, y, z, [bx * .108, .215 - bz * .013, bz * .108 - .008], [bx * .142, .215 + sg * .026, bz * .142 - .008], .0055, .001)); if (q < t && q < c) { parte = 5; return q; } }
    if (t < c) parte = tipo === 'pelo' ? 3 : tipo === 'mitra' || tipo === 'casco' ? 5 : 4; return smin(c, t, .008);
  };
  f.parte = (x, y, z) => { f(x, y, z); return parte; };
  return malla(f, [-.24, -.2, -.26], [.24, tipo === 'mitra' ? .44 : .36, .24], h);
}
