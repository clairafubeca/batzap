// Quem vive na casa: leads, elevador e morcegos. Uma malha instanciada por peça; o movimento é só conta de matriz, sem criar objeto por quadro.
import * as T from '../vendor/three.js';
import { H, VAGAS, CORREDOR } from './planta.js';
import { COR, comLuz } from './kit.js';

const V = 2.5, VIAJANTES = 6, SENTA = 0.16, SAI = CORREDOR + 0.2, ENTRA = CORREDOR - 0.35, TAU = Math.PI * 2;
const PELE = ['#f3cfae', '#d9a47a', '#a8714b', '#74492f'], CABELO = ['#3a2620', '#6b4226', '#a8622c', '#c98f3c', '#8f3b2a'], GRISALHO = ['#c3c6ce', '#9a9da6', '#e6e2d8'];
const ROUPA = [['#b03050', '#c94a66', '#8f2a4e'], ['#2f6fd6', '#2590cf', '#4b5fdc'], ['#2f9870', '#6aa53f', '#2a9393'], ['#f0ae28', '#f2893a', '#ecc944'], ['#ecd6a6', '#dcb886', '#d3d2b4']], CALCA = ['#4a5170', '#70614f', '#3f6272'];
const hash = (s) => { let x = 7; for (const c of s) x = Math.imul(x ^ c.codePointAt(0), 16777619); x = Math.imul(x ^ (x >>> 15), 2246822519); return (x ^ (x >>> 13)) >>> 0; };
const suave = (u) => u * u * (3 - 2 * u), prende = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ---------- oficina: junta peças numa geometria com cor por vértice ---------- */
const O = new T.Object3D();
/** o: { t: 1 pele, 2 roupa, 3 cabelo (cor da instância multiplica a do vértice); p: só aparece na instância com esse tipo; x, y, z, rx, ry, rz, s } */
function pc(geo, cor, o = {}) {
  if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
  geo.deleteAttribute('uv');
  O.position.set(o.x || 0, o.y || 0, o.z || 0); O.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); O.scale.set(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1])); O.updateMatrix(); geo.applyMatrix4(O.matrix);
  const n = geo.attributes.position.count, c = new T.Color(cor), cores = new Float32Array(n * 3), marca = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const k = o.liso ? 1 : 0.84 + 0.16 * (geo.attributes.normal.getY(i) * 0.5 + 0.5); cores.set([c.r * k, c.g * k, c.b * k], i * 3); marca.set([o.t || 0, o.p || 0], i * 2); } // por baixo mais escuro: dá volume mesmo na sombra
  geo.setAttribute('color', new T.BufferAttribute(cores, 3)); geo.setAttribute('marca', new T.BufferAttribute(marca, 2)); return geo;
}
const bola = (r, a = 12, b = 9) => new T.SphereGeometry(r, a, b), cx = (w, h, d) => new T.BoxGeometry(w, h, d), torno = (pts, n = 9, a = 0, l = TAU) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n, a, l);
const cil = (r1, r2, h, n = 8, aberto = false) => new T.CylinderGeometry(r2, r1, h, n, 1, aberto), aro = (r, t, n = 12, m = 4, arco = TAU) => new T.TorusGeometry(r, t, m, n, arco), disco = (r, n = 10) => new T.CircleGeometry(r, n);
/** Tufo de caracóis: poucas faces, mas com luz de bolinha. */
const tufo = (r) => { const g = new T.IcosahedronGeometry(r, 0), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); return g; };

/* ---------- os cinco visuais ---------- */
const corpos = () => {
  const C = '#ffffff', L = COR.latao, creme = '#f6e8c9';
  return [
    [ // vestido vinho com barra clara e xaile
      pc(torno([[0.27, 0.19], [0.245, 0.34], [0.185, 0.58], [0.165, 0.72], [0.1, 0.95]]), C, { t: 2 }), pc(torno([[0.277, 0.19], [0.265, 0.245]]), creme),
      pc(torno([[0.295, 0.63], [0.262, 0.76], [0.15, 0.93], [0.085, 0.97]]), creme, { s: [1, 1, 0.94] }), pc(torno([[0.301, 0.628], [0.291, 0.665]]), '#c98a52', { s: [1, 1, 0.94] }),
      pc(cx(0.085, 0.24, 0.03), creme, { x: -0.045, y: 0.68, z: 0.255, rx: -0.2, rz: -0.2 }), pc(cx(0.085, 0.2, 0.03), '#ead7ae', { x: 0.05, y: 0.7, z: 0.252, rx: -0.2, rz: 0.25 }), pc(bola(0.036, 6, 4), L, { y: 0.795, z: 0.236 }),
    ],
    [ // casaco cobalto, gola de malha e mala a tiracolo
      pc(torno([[0.235, 0.19], [0.215, 0.42], [0.195, 0.66], [0.165, 0.86], [0.09, 0.95]]), C, { t: 2 }), pc(torno([[0.15, 0.85], [0.165, 0.91], [0.11, 0.98]]), creme), pc(cx(0.018, 0.6, 0.012), '#1b2c55', { y: 0.52, z: 0.205, rx: -0.09 }),
      ...[0.4, 0.55, 0.7].map((y) => pc(disco(0.02, 6), '#f3cd84', { x: 0.045, y, z: 0.222 - (y - 0.4) * 0.1 })),
      pc(cx(0.2, 0.17, 0.085), '#d0673f', { x: -0.17, y: 0.37, z: 0.17, ry: -0.6 }), pc(cx(0.21, 0.085, 0.095), '#a94a2b', { x: -0.17, y: 0.42, z: 0.172, ry: -0.6 }), pc(cx(0.03, 0.035, 0.105), L, { x: -0.172, y: 0.385, z: 0.176, ry: -0.6 }),
      pc(cx(0.026, 0.62, 0.012), '#a94a2b', { x: -0.015, y: 0.66, z: 0.2, rx: -0.12, rz: -0.55 }),
    ],
    [ // camisa, colete e laço
      pc(torno([[0.165, 0.27], [0.19, 0.4], [0.19, 0.62], [0.165, 0.85], [0.08, 0.95]]), creme), pc(torno([[0.2, 0.29], [0.206, 0.45], [0.204, 0.63], [0.178, 0.86], [0.12, 0.925]], 10, 0.36, TAU - 0.72), C, { t: 2 }),
      ...[0.36, 0.48, 0.6].map((y) => pc(disco(0.017, 6), L, { x: 0.035, y, z: 0.205 })), ...[-1, 1].map((d) => pc(new T.ConeGeometry(0.045, 0.08, 5), '#c23b3b', { x: d * 0.045, y: 0.885, z: 0.16, rz: d * Math.PI / 2 })), pc(cx(0.03, 0.03, 0.03), '#8f2626', { y: 0.885, z: 0.165 }),
      pc(torno([[0.172, 0.27], [0.196, 0.31]]), '#5a3524'),
    ],
    [ // camisola de gola alta com riscas de malha
      pc(torno([[0.18, 0.27], [0.208, 0.35], [0.205, 0.6], [0.17, 0.86], [0.09, 0.94]]), C, { t: 2 }), pc(torno([[0.19, 0.265], [0.2, 0.33]]), '#c9c2b4', { t: 2 }), pc(torno([[0.112, 0.89], [0.12, 0.93], [0.1, 0.975]]), '#dcd4c4', { t: 2 }),
      pc(torno([[0.211, 0.5], [0.209, 0.55]]), creme), pc(torno([[0.208, 0.6], [0.2, 0.65]]), '#b8432f'), pc(torno([[0.198, 0.7], [0.188, 0.75]]), creme),
    ],
    [ // gabardina com cinto, botões e guarda-chuva fechado
      pc(torno([[0.255, 0.19], [0.2, 0.52], [0.2, 0.62], [0.17, 0.86], [0.09, 0.95]]), C, { t: 2 }), pc(torno([[0.213, 0.505], [0.208, 0.565]]), '#7a4a2c'), pc(cx(0.07, 0.075, 0.02), L, { y: 0.535, z: 0.208 }),
      ...[-1, 1].flatMap((d) => [pc(cx(0.1, 0.17, 0.02), '#d8d0c0', { t: 2, x: d * 0.068, y: 0.84, z: 0.158, rx: -0.3, rz: d * 0.5 }), ...[0.65, 0.75].map((y) => pc(disco(0.016, 6), '#5a3524', { x: d * 0.055, y, z: 0.206 - (y - 0.65) * 0.14 }))]), pc(torno([[0.13, 0.9], [0.14, 0.965]]), '#cfc6b4', { t: 2 }),
      pc(cil(0.014, 0.062, 0.52, 6), '#d2413a', { x: -0.3, y: 0.31, z: 0.08, rz: 0.06 }), pc(cil(0.016, 0.016, 0.18, 5, true), COR.nogueira, { x: -0.318, y: 0.64, z: 0.08, rz: 0.06 }), pc(aro(0.04, 0.016, 6, 4, Math.PI), COR.nogueira, { x: -0.283, y: 0.725, z: 0.08 }),
    ],
  ].map((l) => T.mergeGeometries(l));
};
const cabecas = () => { // origem no centro da cabeça, raio 0,23
  const C = '#ffffff', L = COR.latao, lados = [-1, 1];
  const cara = (orelha) => [pc(new T.SphereGeometry(0.23, 12, 7, 0, TAU, 0.45, Math.PI - 0.45), C, { t: 1, s: [1.02, 0.98, 0.96] }), ...lados.map((d) => pc(disco(0.043, 7), '#ff9f92', { t: 1, liso: 1, x: d * 0.138, y: -0.062, z: 0.183, ry: d * 0.68, rx: 0.24 })), pc(aro(0.03, 0.007, 4, 3, 2.2), '#8f3f38', { t: 1, y: -0.05, z: 0.217, rz: Math.PI + 0.47, rx: 0.15 }), ...(orelha ? lados.map((d) => pc(bola(0.05, 5, 3), '#ffe0d4', { t: 1, x: d * 0.232, y: -0.03, s: [0.55, 1, 0.8] })) : [])];
  const calota = (incl = -0.56) => pc(new T.SphereGeometry(0.247, 11, 4, 0, TAU, 0, 1.72), C, { t: 3, rx: incl, s: [1.03, 1, 1] });
  return [
    [...cara(1), calota(), pc(bola(0.1, 7, 5), C, { t: 3, y: 0.235, z: -0.08, s: [1.1, 0.85, 1] }), pc(cx(0.34, 0.016, 0.016), L, { y: 0.25, z: -0.06, rz: 0.4 }), pc(tufo(0.026), COR.vermelho, { x: 0.157, y: 0.317, z: -0.06 }), ...lados.map((d) => pc(tufo(0.021), L, { x: d * 0.236, y: -0.095, z: 0.02 }))],
    [...cara(0), calota(-0.5), pc(bola(0.25, 9, 6), C, { t: 3, y: -0.13, z: -0.085, s: [1.04, 1.05, 0.66] }), ...lados.map((d) => pc(bola(0.075, 5, 5), C, { t: 3, x: d * 0.212, y: -0.13, z: 0.04, s: [0.7, 2.3, 0.9] })), pc(cx(0.075, 0.03, 0.02), '#f3cd84', { x: 0.17, y: 0.1, z: 0.178, ry: 0.75, rz: -0.5 })],
    [...cara(1), pc(new T.SphereGeometry(0.245, 9, 3, Math.PI * 0.92, Math.PI * 1.16, 0.9, 1.15), C, { t: 3, s: [1.03, 1, 1] }), pc(bola(0.265, 12, 5), C, { t: 2, y: 0.17, z: -0.02, s: [1.08, 0.36, 1.04], rz: -0.14, rx: -0.12 }), pc(torno([[0.226, 0], [0.222, 0.045]], 12), '#9aa09a', { t: 2, y: 0.092, z: -0.01, rx: -0.16 }), pc(cil(0.014, 0.008, 0.05, 4, true), '#d8d8d0', { t: 2, y: 0.275, x: 0.02 }), ...lados.map((d) => pc(new T.ConeGeometry(0.026, 0.1, 4), C, { t: 3, x: d * 0.045, y: -0.052, z: 0.218, rz: -d * 1.85, s: [1, 1, 0.7] })), ...lados.map((d) => pc(cx(0.06, 0.016, 0.012), C, { t: 3, x: d * 0.09, y: 0.062, z: 0.212, ry: d * 0.4, rz: -d * 0.16 }))],
    [...cara(0), pc(new T.SphereGeometry(0.24, 8, 3, 0, TAU, 0, 1.9), C, { t: 3, rx: -0.62 }), ...[[0, 0.235, 0.04, 0.12], [0.135, 0.2, 0.07, 0.112], [-0.135, 0.2, 0.07, 0.112], [0.22, 0.085, 0.02, 0.105], [-0.22, 0.085, 0.02, 0.105], [0.235, -0.05, -0.04, 0.1], [-0.235, -0.05, -0.04, 0.1], [0.07, 0.175, 0.165, 0.09], [-0.07, 0.175, 0.165, 0.09], [0.1, 0.17, -0.14, 0.12], [-0.1, 0.17, -0.14, 0.12]].map(([x, y, z, r], i) => pc(tufo(r), C, { t: 3, x, y, z, rx: i * 1.7, ry: i })), ...lados.map((d) => pc(torno([[0.068, 0], [0.052, 0]], 10), '#7a2f22', { liso: 1, x: d * 0.085, y: 0.002, z: 0.234, rx: Math.PI / 2 })), pc(cx(0.045, 0.012, 0.01), '#7a2f22', { y: 0.012, z: 0.244 })],
    [...cara(1), calota(-0.5), pc(new T.SphereGeometry(0.253, 8, 2, Math.PI * 0.18, Math.PI * 0.64, 0.75, 0.52), C, { t: 3 }), pc(bola(0.09, 6, 5), C, { t: 3, x: 0.27, y: 0.05, z: -0.13, s: [0.85, 1.95, 0.85], rz: 0.35 }), pc(tufo(0.05), COR.vermelho, { x: 0.2, y: 0.17, z: -0.11 })],
  ].map((l) => T.mergeGeometries(l));
};
const olhosG = () => T.mergeGeometries([-1, 1].flatMap((d) => [pc(disco(0.034, 9), '#1c1420', { liso: 1, x: d * 0.085, z: 0.212, ry: d * 0.36, s: [0.82, 1.28, 1] }), pc(disco(0.011, 4), '#ffffff', { liso: 1, x: d * 0.085 + 0.009, y: 0.018, z: 0.216, ry: d * 0.36 })]));
const bracoG = () => T.mergeGeometries([pc(torno([[0.058, -0.275], [0.05, -0.12], [0.046, 0], [0.012, 0.025]], 6), '#ffffff', { t: 2 }), pc(bola(0.056, 5, 4), '#ffffff', { t: 1, y: -0.315 })]);
const pernaG = () => T.mergeGeometries([pc(torno([[0.058, -0.27], [0.07, 0.02]], 6), '#ffffff', { t: 2 }), pc(bola(0.08, 6, 4), '#3a2420', { y: -0.272, z: 0.03, s: [0.88, 0.62, 1.3] })]);

/* ---------- morcegos ---------- */
const morcegoG = () => { // o corpo, comum a todos
  const A = '#6b4c96', E = '#53397a', creme = COR.creme, rosa = '#e39a98', L = COR.latao, lados = [-1, 1];
  return T.mergeGeometries([
    pc(bola(1, 10, 7), A, { y: 0.27, s: [0.2, 0.245, 0.18] }), pc(bola(1, 9, 6), creme, { y: 0.26, z: 0.078, s: [0.148, 0.185, 0.125] }), pc(bola(0.2, 12, 8), A, { y: 0.6, s: [1.06, 0.94, 0.95] }),
    pc(bola(0.09, 7, 4), creme, { y: 0.545, z: 0.135, s: [1.25, 0.75, 0.75] }), pc(tufo(0.021), '#c9606a', { y: 0.578, z: 0.198, s: [1.3, 0.8, 0.8] }),
    ...lados.flatMap((d) => [
      pc(new T.ConeGeometry(0.105, 0.27, 7), A, { x: d * 0.135, y: 0.8, rz: -d * 0.32, s: [1, 1, 0.5] }), pc(new T.ConeGeometry(0.07, 0.2, 5, 1, true), rosa, { liso: 1, x: d * 0.133, y: 0.785, z: 0.034, rz: -d * 0.32, s: [1, 1, 0.4] }),
      pc(bola(0.065, 6, 4), E, { x: d * 0.09, y: 0.035, z: 0.06, s: [1, 0.6, 1.35] }), pc(new T.ConeGeometry(0.013, 0.036, 4, 1, true), '#ffffff', { liso: 1, x: d * 0.036, y: 0.512, z: 0.19, rx: Math.PI }), pc(disco(0.03, 6), '#d9808a', { liso: 1, x: d * 0.145, y: 0.55, z: 0.135, ry: d * 0.75 }),
      pc(bola(0.046, 5, 4), A, { x: d * 0.185, y: 0.33, z: 0.06, s: [0.8, 1.3, 1] }),
    ]),
    pc(aro(0.135, 0.022, 12, 4), L, { y: 0.455, rx: Math.PI / 2, s: [1, 0.95, 1] }), pc(tufo(0.038), '#f3cd84', { y: 0.425, z: 0.143 }),
  ]);
};
/** Um enfeite por posto: 1 cartola, 2 auscultador, 3 laço, 4 viseira, 5 véu; só aparece o do tipo da instância. À parte, o boné dos carteiros. */
const enfeitesG = () => {
  const L = COR.latao, lados = [-1, 1];
  return [T.mergeGeometries([
    pc(cil(0.205, 0.205, 0.022, 12), '#2a2540', { p: 1, y: 0.782, rz: 0.1 }), pc(cil(0.118, 0.135, 0.2, 10), '#322c4d', { p: 1, x: -0.01, y: 0.885, rz: 0.1 }), pc(cil(0.125, 0.129, 0.05, 10, true), '#c0392f', { p: 1, x: -0.003, y: 0.818, rz: 0.1 }), pc(tufo(0.025), L, { p: 1, x: 0.05, y: 0.823, z: 0.115 }),
    pc(aro(0.216, 0.02, 12, 4, Math.PI), '#f3ecda', { p: 2, y: 0.6 }), ...lados.map((d) => pc(cil(0.078, 0.068, 0.06, 9), '#e0473d', { p: 2, x: d * 0.222, y: 0.6, rz: d * -Math.PI / 2 })), pc(new T.TubeGeometry(new T.CatmullRomCurve3([[0.225, 0.57, 0.03], [0.2, 0.5, 0.15], [0.085, 0.495, 0.225]].map((q) => new T.Vector3(...q))), 5, 0.011, 3), '#f3ecda', { p: 2 }), pc(tufo(0.032), '#2a2540', { p: 2, x: 0.075, y: 0.495, z: 0.228 }),
    ...lados.flatMap((d) => [pc(new T.ConeGeometry(0.085, 0.16, 6), '#ffcf52', { p: 3, x: d * 0.088, y: 0.455, z: 0.16, rz: d * Math.PI / 2, s: [1, 1, 0.55] }), pc(cx(0.055, 0.15, 0.018), '#e9ae34', { p: 3, x: d * 0.042, y: 0.36, z: 0.195, rz: d * 0.3 })]), pc(bola(0.042, 6, 4), '#fbe08a', { p: 3, y: 0.455, z: 0.19 }),
    pc(torno([[0.17, 0], [0.33, -0.035]], 9, -1.25, 2.5), '#35b67d', { p: 4, liso: 1, y: 0.705, z: 0.02, rx: 0.12 }), pc(torno([[0.33, -0.047], [0.17, -0.012]], 9, -1.25, 2.5), '#1c7a55', { p: 4, liso: 1, y: 0.705, z: 0.02, rx: 0.12 }), pc(torno([[0.207, -0.028], [0.2, 0.028]], 12), '#1f6b4c', { p: 4, y: 0.69 }),
    pc(new T.SphereGeometry(0.222, 11, 5, 0, TAU, 0, 1.85), '#a3479c', { p: 5, y: 0.585, rx: -0.62, s: [1.06, 1, 1] }), pc(torno([[0.245, 0.3], [0.205, 0.45], [0.19, 0.6]], 8, Math.PI * 0.42, Math.PI * 1.16), '#8a3a88', { p: 5, z: -0.01 }), pc(aro(0.222, 0.013, 12, 3, Math.PI), '#f3cd84', { p: 5, y: 0.592, z: 0.06, rx: -0.42 }), pc(cil(0.04, 0.04, 0.014, 9), '#ffd970', { p: 5, y: 0.745, z: 0.165, rx: 1.15 }), ...lados.map((d) => pc(aro(0.042, 0.011, 9, 3), '#ffd970', { p: 5, x: d * 0.2, y: 0.475, z: 0.09, ry: d * 0.5 })),
  ]), T.mergeGeometries([
    pc(cil(0.165, 0.2, 0.1, 10), '#2f6fd6', { y: 0.795, z: -0.01, rx: -0.08 }), pc(cil(0.171, 0.169, 0.04, 10, true), '#16336b', { y: 0.76, z: -0.005, rx: -0.08 }), pc(torno([[0.15, 0], [0.265, -0.03]], 6, -0.85, 1.7), '#16336b', { y: 0.745, z: 0.02 }), pc(torno([[0.265, -0.036], [0.15, -0.008]], 6, -0.85, 1.7), '#16336b', { y: 0.745, z: 0.02 }), pc(disco(0.034, 7), '#ffd970', { liso: 1, y: 0.805, z: 0.188 }),
  ])];
};
/** Asa direita, com dedos. A esquerda é a mesma, virada 180°: espelhar inverteria as faces. */
const asaG = () => {
  const s = new T.Shape(); s.moveTo(0, 0.05); s.quadraticCurveTo(0.12, 0.2, 0.26, 0.24); s.quadraticCurveTo(0.4, 0.24, 0.52, 0.12); s.quadraticCurveTo(0.42, 0.1, 0.4, -0.06); s.quadraticCurveTo(0.31, 0.02, 0.25, -0.14); s.quadraticCurveTo(0.16, -0.04, 0.09, -0.17); s.lineTo(0, -0.12);
  const dedo = (x, y) => { const l = Math.hypot(x - 0.02, y - 0.04); return pc(cx(l, 0.018, 0.03), '#54387a', { x: (x + 0.02) / 2, y: (y + 0.04) / 2, rz: Math.atan2(y - 0.04, x - 0.02) }); };
  return T.mergeGeometries([pc(new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 4 }), '#9470bc', { z: -0.006 }), dedo(0.26, 0.225), dedo(0.5, 0.12), dedo(0.39, -0.05), dedo(0.245, -0.12)]);
};
const olhosMG = () => T.mergeGeometries([-1, 1].flatMap((d) => { const o = { liso: 1, x: d * 0.083, z: 0.166, ry: d * 0.42 }; return [pc(bola(0.066, 8, 5), '#fffaf0', { ...o, p: 1, z: 0.146, s: [0.92, 1.12, 0.6] }), pc(disco(0.041, 9), '#1c1420', { ...o, p: 1, x: d * 0.079, z: 0.1885, ry: d * 0.2, s: [0.9, 1.15, 1] }), pc(disco(0.014, 5), '#ffffff', { ...o, p: 1, x: d * 0.079 + 0.013, y: 0.02, z: 0.1905, ry: d * 0.2 }), pc(aro(0.04, 0.009, 5, 3, Math.PI), '#1c1420', { ...o, p: 2, z: 0.184, rz: Math.PI })]; }));

/* ---------- miudezas ---------- */
const iconeG = () => { // 1 alerta, 2 relógio
  const calota = (c, p) => pc(new T.SphereGeometry(0.105, 10, 2, 0, TAU, 0, Math.PI / 2), c, { p, liso: 1, rx: Math.PI / 2, s: [1, 0.45, 1] }), q = (w, h, c, o) => pc(new T.PlaneGeometry(w, h), c, { liso: 1, z: 0.052, ...o });
  return T.mergeGeometries([pc(disco(0.122, 11), '#fff3e2', { p: 1, liso: 1 }), calota('#e0352f', 1), q(0.03, 0.08, '#ffffff', { p: 1, y: 0.022 }), q(0.03, 0.028, '#ffffff', { p: 1, y: -0.048 }), calota('#eeb33c', 2), pc(disco(0.075, 10), '#fff8e6', { p: 2, liso: 1, z: 0.05 }), q(0.014, 0.055, '#2a2540', { p: 2, y: 0.026, z: 0.054 }), q(0.042, 0.014, '#2a2540', { p: 2, x: 0.017, z: 0.054 })]);
};
const papelG = () => { // 1 cartão, 2 carta de tarot, 3 confete, 4 z do cochilo
  const q = (w, h, c, o) => pc(new T.PlaneGeometry(w, h), c, { liso: 1, ...o }), l = [q(0.24, 0.155, '#6a48b8', { p: 1, z: 0.006 }), q(0.24, 0.155, '#4a3288', { p: 1, ry: Math.PI }), q(0.24, 0.034, '#241a44', { p: 1, y: 0.045, z: 0.008 }), q(0.05, 0.036, '#ffd970', { p: 1, x: -0.07, y: -0.02, z: 0.008 }), q(0.08, 0.014, '#cbb8f0', { p: 1, x: 0.05, y: -0.045, z: 0.008 })];
  l.push(q(0.19, 0.3, '#fff6de', { p: 2, z: 0.006 }), q(0.19, 0.3, '#fff6de', { p: 2, z: -0.006, ry: Math.PI }), q(0.158, 0.266, '#6a2f86', { p: 2, z: 0.0075 }), pc(disco(0.05, 9), '#ffd970', { p: 2, liso: 1, y: 0.03, z: 0.009 }), pc(disco(0.042, 9), '#6a2f86', { p: 2, liso: 1, x: 0.022, y: 0.038, z: 0.0105 }), ...[-0.045, 0, 0.045].map((x) => pc(disco(0.012, 4), '#ffd970', { p: 2, liso: 1, x, y: -0.075 - (x ? 0 : 0.02), z: 0.009 })), q(0.158, 0.266, '#a8415f', { p: 2, z: -0.0075, ry: Math.PI }));
  l.push(q(0.07, 0.045, '#ffffff', { p: 3, t: 2 }), q(0.07, 0.045, '#e0d0a0', { p: 3, t: 2, ry: Math.PI }), q(0.11, 0.024, '#ffffff', { p: 4, y: 0.055 }), q(0.11, 0.024, '#ffffff', { p: 4, y: -0.055 }), q(0.14, 0.024, '#ffffff', { p: 4, rz: 0.83 })); return T.mergeGeometries(l);
};
const latoesG = () => T.mergeGeometries([ // 1 cápsula (deitada em z), 2 carimbo
  pc(new T.CapsuleGeometry(0.075, 0.17, 3, 10), COR.latao, { p: 1, rx: Math.PI / 2 }), pc(cil(0.081, 0.081, 0.09, 10, true), COR.vinho, { p: 1, rx: Math.PI / 2 }), ...[-0.055, 0.055].map((z) => pc(aro(0.08, 0.012, 10, 4), '#fbe0a0', { p: 1, z })),
  pc(torno([[0.075, 0], [0.075, 0.035], [0.02, 0.055], [0.022, 0.12], [0.045, 0.155], [0.001, 0.19]], 9), COR.latao, { p: 2 }),
]);
/** Cabine aberta dos lados: as portas dos andares ficam à esquerda e à direita. Origem no centro do piso. */
function cabineG() {
  const L = COR.latao, F = '#59586a', m = [], f = [], X = 0.93, Z = 0.78, A = 2.42;
  for (const x of [-X, X]) for (const z of [-Z, Z]) { m.push(pc(cx(0.055, A, 0.055), L, { x, y: A / 2, z }), pc(bola(0.05, 8, 6), L, { x, y: A * 0.36, z }), pc(cx(0.09, 0.09, 0.09), F, { x, y: 0.045, z })); }
  for (const z of [-Z, Z]) { for (const y of [0.05, 0.86, A - 0.05]) m.push(pc(cx(X * 2, 0.045, 0.045), y === 0.86 ? L : F, { y, z })); }
  for (const x of [-X, X]) { m.push(pc(cx(0.045, 0.045, Z * 2), F, { x, y: A - 0.05 }), pc(aro(0.62, 0.02, 14, 5, Math.PI), L, { x, y: A - 0.42, ry: Math.PI / 2, s: [1.12, 0.55, 1] })); }
  for (let i = 0; i < 7; i++) m.push(pc(cil(0.013, 0.013, A - 0.9, 5, true), F, { x: -0.72 + i * 0.24, y: (A + 0.86) / 2, z: -Z })); // grade do fundo
  for (let i = 0; i < 5; i++) { const x = -0.744 + i * 0.372; m.push(...[-1, 1].map((d) => pc(cx(0.018, 0.86, 0.016), F, { x, y: 0.455, z: Z + d * 0.006, rz: d * 0.44 })), pc(aro(0.095, 0.014, 10, 3), L, { x, y: 0.455, z: Z + 0.012 }), pc(bola(0.028, 6, 5), L, { x, y: 0.455, z: Z + 0.02 })); } // guarda da frente
  for (const d of [-1, 1]) m.push(pc(aro(0.3, 0.018, 12, 4, Math.PI * 0.95), L, { x: d * 0.6, y: A - 0.1, z: Z, rz: Math.PI, s: [1, 0.75, 1] }));
  m.push(pc(torno([[1.04, 0], [1.06, 0.05], [0.92, 0.09], [0.6, 0.17], [0.16, 0.22], [0.1, 0.27], [0.001, 0.28]], 24), L, { y: A, s: [0.93, 1, 0.8] }), pc(bola(0.055, 8, 6), L, { y: A + 0.3 }), pc(torno([[0.16, 0], [0.05, 0.1], [0.015, 0.17]], 12), L, { y: A - 0.24 }));
  f.push(pc(cx(1.9, 0.09, 1.6), COR.nogueira, { y: -0.05 })); for (let i = 0; i < 6; i++) f.push(pc(cx(0.3, 0.02, 1.52), i % 2 ? '#b87d4b' : '#96603a', { x: -0.77 + i * 0.308, y: 0.005 }));
  f.push(pc(cx(1.76, 0.74, 0.03), '#7a4a30', { y: 0.45, z: -Z + 0.03 }), ...[-0.58, 0, 0.58].map((x) => pc(cx(0.46, 0.52, 0.03), '#96603a', { x, y: 0.45, z: -Z + 0.045 })), pc(cx(1.1, 0.025, 0.9), COR.vinho, { y: 0.02 }));
  return [T.mergeGeometries(m), T.mergeGeometries(f)];
}

export function criaGente(P) {
  const grupo = new T.Group(), CAP = VAGAS * Object.keys(P.salas).length + VIAJANTES + 2, NM = 13, PAPEIS = VAGAS * 2 + 40 + 24, R = 'recepcao';
  /* ---------- materiais: a cor vem do vértice e da instância; a luz da casa, de comLuz ---------- */
  const S = (o, luz) => {
    const m = comLuz(new T.MeshStandardMaterial({ vertexColors: true, ...o }), luz), antes = m.onBeforeCompile, chave = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => {
      antes(s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 marca; attribute vec3 iPele, iRoupa, iCabelo; attribute float iTipo;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= marca.x < .5 ? vec3(1.) : marca.x < 1.5 ? iPele : marca.x < 2.5 ? iRoupa : iCabelo;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (marca.y > .5 && abs(marca.y - iTipo) > .5) transformed *= 0.;');
    };
    m.customProgramCacheKey = () => 'gente' + chave; return m;
  };
  const boneco = S({ roughness: 0.72 }, [0.55, 0.42, 0.28]), claro = S({ roughness: 0.7 }, [0.8, 0.68, 0.5]), metal = S({ roughness: 0.32, metalness: 0.8 }, [0.75, 0.55, 0.3]);
  const sombraM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }), faiscaM = new T.MeshBasicMaterial({ color: '#ffdf90' });
  const lin = (c) => ({ value: new T.Color(c) });
  const barraM = new T.ShaderMaterial({ // sempre virada para a câmera e nunca fina demais na vista da casa toda
    transparent: true, depthWrite: false, uniforms: { fundo: lin('#1b1530'), a: lin('#45d38c'), b: lin('#ffc93c'), c: lin('#ff4b45') },
    vertexShader: 'attribute float iV; varying vec2 p; varying float v; void main(){ p = position.xy; v = iV; vec4 m = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float k = clamp(-m.z / 34., 1., 1.7); m.xy += position.xy * k; m.y += (k - 1.) * .05; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec2 p; varying float v; uniform vec3 fundo, a, b, c; float cx(vec2 q, vec2 h){ vec2 d = abs(q) - h + h.y; return length(max(d, 0.)) - h.y; } void main(){ float e = cx(p, vec2(.25, .04)), f = fwidth(e), g = fwidth(p.x), d = step(cx(p, vec2(.236, .026)), 0.) * smoothstep(g, -g, p.x + .236 - .472 * v); gl_FragColor = vec4(mix(fundo, v > .5 ? a : v > .2 ? b : c, d), smoothstep(f, -f, e)); \n#include <colorspace_fragment>\n}',
  });
  const malhas = [];
  const malha = (geo, mat, n) => {
    const m = new T.InstancedMesh(geo, mat, n), a = (nome, k) => { const b = new T.InstancedBufferAttribute(new Float32Array(n * k), k); b.setUsage(T.DynamicDrawUsage); geo.setAttribute(nome, b); return b; };
    m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.receiveShadow = mat === boneco || mat === metal; if (geo.attributes.marca) m.userData = { pele: a('iPele', 3), roupa: a('iRoupa', 3), cabelo: a('iCabelo', 3), tipo: a('iTipo', 1) };
    grupo.add(m); malhas.push(m); return m;
  };
  const corpo = corpos().map((g) => malha(g, boneco, CAP)), cabeca = cabecas().map((g) => malha(g, boneco, CAP)), olhos = malha(olhosG(), boneco, CAP), braco = malha(bracoG(), boneco, CAP * 2), perna = malha(pernaG(), boneco, CAP * 2);
  const sg = new T.CircleGeometry(0.33, 14), sc = new Float32Array(sg.attributes.position.count * 4); sc[3] = 0.55; sg.rotateX(-Math.PI / 2); sg.setAttribute('color', new T.BufferAttribute(sc, 4)); // escura no centro, some na borda
  const sombra = malha(sg, sombraM, CAP), bg = new T.PlaneGeometry(0.52, 0.1), iV = new T.InstancedBufferAttribute(new Float32Array(CAP), 1); iV.setUsage(T.DynamicDrawUsage); bg.setAttribute('iV', iV); const barra = malha(bg, barraM, CAP); sombra.renderOrder = 1; barra.renderOrder = 4;
  const icone = malha(iconeG(), claro, CAP), papel = malha(papelG(), claro, PAPEIS), latoes = malha(latoesG(), metal, 13), faisca = malha(new T.IcosahedronGeometry(0.05, 0), faiscaM, 66);
  const cab = new T.Group(), [gm, gf] = cabineG(), cabM = malha(gm, metal, 1), cabF = malha(gf, boneco, 1); cabM.count = cabF.count = 1; cabM.setMatrixAt(0, new T.Matrix4()); cabF.setMatrixAt(0, new T.Matrix4()); cab.add(cabM, cabF); cab.position.set(P.poco.x, P.salas[R].y, -0.95); grupo.add(cab);
  const bicho = malha(morcegoG(), boneco, NM), enfeites = enfeitesG().map((g) => malha(g, boneco, 5)), asa = malha(asaG(), boneco, NM * 2), olhosM = malha(olhosMG(), claro, NM);

  /* ---------- matrizes ---------- */
  const E = new T.Euler(), Q = new T.Quaternion(), p3 = new T.Vector3(), s3 = new T.Vector3(), B = new T.Matrix4(), C = new T.Matrix4(), Lo = new T.Matrix4(), X = new T.Matrix4();
  const monta = (m, x, y, z, rx, ry, rz, sx, sy, sz, ordem) => { E.set(rx, ry, rz, ordem); Q.setFromEuler(E); m.compose(p3.set(x, y, z), Q, s3.set(sx, sy, sz)); };
  const filho = (base, m, i, x, y, z, rx, ry, rz, sx, sy, sz) => { monta(Lo, x, y, z, rx, ry, rz, sx, sy, sz, 'XYZ'); X.multiplyMatrices(base, Lo).toArray(m.instanceMatrix.array, i * 16); };
  const solta1 = (m, i, x, y, z, rx, ry, rz, s) => { monta(X, x, y, z, rx, ry, rz, s, s, s, 'YXZ'); X.toArray(m.instanceMatrix.array, i * 16); };
  const suja = (m) => { m.instanceMatrix.needsUpdate = true; }, cor = new T.Color(), pinta = (b, i, c) => { cor.set(c).toArray(b.array, i * 3); b.needsUpdate = true; };

  /* ---------- quem está em cena ---------- */
  const atores = new Map(), lista = [], an = [], vagas = {}; let M = { online: true, jobs: [], people: [] }, mudou = false;
  for (const k in P.salas) vagas[k] = Array(VAGAS).fill(null);
  function novo(p) {
    const h = hash(p.k), a = { k: p.k, p, h, f: (h % 628) / 100, v: (h >>> 3) % 5, sala: '', slot: -1, onde: 'rua', x: P.rua.x, y: P.rua.y, z: P.rua.z, yaw: Math.PI / 2, yaw0: (((h >>> 9) % 100) / 100 - 0.5) * 0.7, rota: [], ri: 0, no: 'livre', para: '', viaja: false, fora: false, sentado: false, vel: 0, dist: 0, pulo: 9, pulos: 0, pousa: 9, festa: false, i: 0, iv: 0, mexia: true, anc: null };
    a.anc = { k: p.k, p, x: 0, y: 0, z: 0, parado: false }; atores.set(p.k, a); mudou = true; return a;
  }
  /** Renumera as instâncias e regrava as cores depois que alguém entra ou sai. */
  function arruma() {
    mudou = false; lista.length = an.length = 0; const n = [0, 0, 0, 0, 0];
    for (const a of atores.values()) {
      const { h, v } = a, i = (a.i = lista.length), j = (a.iv = n[v]++), pele = PELE[(h >>> 6) % 4], cab1 = v === 2 ? GRISALHO[(h >>> 12) % 3] : CABELO[(h >>> 12) % 5], roupa = a.p.guest ? '#aab2d0' : ROUPA[v][(h >>> 16) % 3];
      lista.push(a); an.push(a.anc); a.mexia = true;
      for (const m of [corpo[v], cabeca[v]]) { pinta(m.userData.pele, j, pele); pinta(m.userData.roupa, j, roupa); pinta(m.userData.cabelo, j, cab1); }
      for (const d of [0, 1]) { pinta(braco.userData.pele, i * 2 + d, pele); pinta(braco.userData.roupa, i * 2 + d, v === 2 ? '#f6e8c9' : roupa); pinta(perna.userData.roupa, i * 2 + d, v === 0 || v === 1 ? '#5a3a44' : CALCA[(h >>> 20) % 3]); }
    }
    corpo.forEach((m, v) => { m.count = cabeca[v].count = n[v]; }); olhos.count = sombra.count = lista.length; braco.count = perna.count = lista.length * 2;
  }

  /* ---------- elevador: um passageiro por vez; quem espera forma fila na porta ---------- */
  const fila = [], portas = {}, el = { y: P.salas[R].y, y0: 0, y1: 0, u: 1, T: 1, f: 'livre', pas: null }; for (const k in P.salas) portas[k] = P.porta(k);
  const vai = (y) => { el.y0 = el.y; el.y1 = y; el.u = 0; el.T = 0.25 + 0.6 * Math.abs(y - el.y) / H; };
  function tiraDaFila(a) { const i = fila.indexOf(a); if (i < 0) return; for (let j = i; j < fila.length - 1; j++) fila[j] = fila[j + 1]; fila.length--; }
  function larga(a) { tiraDaFila(a); if (el.pas === a) { el.pas = null; el.f = 'livre'; } a.no = 'livre'; }
  function tira(a) { larga(a); if (a.slot >= 0 && vagas[a.sala] && vagas[a.sala][a.slot] === a) vagas[a.sala][a.slot] = null; atores.delete(a.k); mudou = true; }

  /* ---------- caminhos ---------- */
  const viagens = (menos) => { let n = 0; for (const a of atores.values()) if (a.viaja && a !== menos) n++; return n; };
  function rota(a, dest) {
    const r = [], alvo = dest === 'rua' ? R : dest, ent = P.esq + 1.4, dentro = a.no === 'cabine';
    if (dentro && el.f !== 'sai' && a.para !== alvo) { a.para = alvo; if (el.f === 'leva') vai(P.salas[alvo].y); } // mudou de ideia dentro da cabine
    if (!dentro) larga(a);
    let de = dentro ? a.para : a.onde, x = a.x;
    if (de === 'rua' && dest !== 'rua') { x = ent; r.push({ x, z: P.rua.z }, { x, z: ENTRA }); de = R; } else if (!dentro && de !== 'rua' && a.z < -1.3) r.push({ x, z: SAI });
    if (de !== 'rua' && de !== alvo) { r.push({ x: portas[de].x, z: SAI, e: alvo }); de = alvo; x = NaN; }
    if (dest === 'rua') { if (de !== 'rua') r.push({ x: ent, z: SAI }, { x: ent, z: P.rua.z }); r.push({ x: P.rua.x, z: P.rua.z }); } else { if (x !== a.fx) r.push({ x: a.fx, z: ENTRA }); r.push({ x: a.fx, z: a.fz }); }
    a.rota = r; a.ri = 0;
  }
  function chega(a) { a.rota.length = a.ri = 0; a.viaja = false; a.vel = 0; if (a.fora) return tira(a); a.x = a.fx; a.z = a.fz; a.y = P.salas[a.sala].y; a.mexia = true; if (a.festa) comemora(a); else a.pousa = 0; }
  /** Dá um lugar a alguém: anda até lá ou, a seco ou com gente demais viajando, já aparece nele. */
  function poe(a, k, f, seco) {
    // espera cheia: a segunda leva de trás também cai no banco (o lugar 18 fica ao lado dele)
    const mesma = a.sala === k && a.fx === f.x && a.fz === f.z && !a.fora; a.sala = k; a.fora = false; a.fx = f.x; a.fz = f.z; a.sentado = !!f.sentado || (k === 'espera' && a.slot > 18); if (k === 'central') a.yaw0 = -0.45;
    if (mesma && !seco) return;
    const viaja = a.onde !== k || a.no !== 'livre';
    if (seco || (viaja && viagens(a) >= VIAJANTES)) { larga(a); a.onde = k; a.pousa = 9; a.yaw = a.yaw0; const festa = a.festa; a.festa = false; chega(a); a.pousa = 9; if (seco) a.pulo = 9; if (festa && !seco) comemora(a); return; }
    a.viaja = viaja; rota(a, k);
  }
  function aplica(m, seco) {
    M = m; const vivos = new Set(), planos = [];
    if (seco) { for (const c of capsulas) c.a = null; ttl.fill(0); fila.length = 0; el.pas = null; el.f = 'livre'; el.u = 1; el.y = P.salas[R].y; cab.position.y = el.y; for (const b of bats) b.pend = m.online ? 0 : b.alvo; }
    for (const k in P.salas) {
      const vs = vagas[k];
      if (k === 'central') { m.jobs.slice(0, 5).forEach((j, i) => { const p = m.people.find((q) => q.k === j.k && q.floor === k); if (p && !vivos.has(p.k)) { vivos.add(p.k); planos.push([p, k, i]); } }); continue; }
      const todos = m.people.filter((p) => p.floor === k), ps = todos.sort((a, b) => b.t - a.t).slice(0, VAGAS), lim = ps.length <= 12 ? 12 : VAGAS, sem = [], fica = new Set(ps.map((p) => p.k)); // com pouca gente, só as vagas espaçadas
      for (let i = 0; i < VAGAS; i++) if (vs[i] && (!fica.has(vs[i].k) || i >= lim)) vs[i] = null;
      for (const p of ps) { vivos.add(p.k); const a = atores.get(p.k); if (a && a.sala === k && vs[a.slot] === a) planos.push([p, k, a.slot]); else sem.push(p); }
      let i = 0; for (const p of sem) { while (vs[i] || planos.some((q) => q[1] === k && q[2] === i)) i++; planos.push([p, k, i]); }
    }
    const naRua = new Map(); for (const p of m.people) if (p.floor === 'rua') naRua.set(p.k, p);
    for (const a of [...atores.values()]) if (!vivos.has(a.k)) {
      const p = naRua.get(a.k); if (!p || seco || (!a.fora && viagens(a) >= VIAJANTES)) { tira(a); continue; }
      a.p = a.anc.p = p; if (a.fora) continue;
      if (vagas[a.sala] && vagas[a.sala][a.slot] === a) vagas[a.sala][a.slot] = null; a.slot = -1; a.sala = ''; a.fora = a.viaja = true; a.sentado = a.festa = false; rota(a, 'rua');
    }
    for (const [p, k, i] of planos) {
      const a = atores.get(p.k) || novo(p); a.p = a.anc.p = p; if (vagas[a.sala] && vagas[a.sala][a.slot] === a) vagas[a.sala][a.slot] = null; vagas[k][i] = a; a.slot = i;
      const d = k === 'central' && P.mesa(i); poe(a, k, d ? { x: d.x + 0.95, z: d.z + 0.9 } : P.vaga(k, i), seco);
    }
    if (mudou) arruma(); for (const a of lista) { a.mexia = true; ancora(a, 0); }
  }
  function ancora(a, pulo) { const c = a.anc; c.x = a.x; c.y = a.y + 1.42 + pulo + (a.sentado && !a.rota.length ? SENTA : 0); c.z = a.z; c.parado = !a.rota.length && a.no === 'livre'; }

  /** Um passo até (x, z). Devolve a distância que falta. */
  function passo(a, x, z, dt, freia) {
    const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz); a.vel += ((freia ? Math.min(V, 0.5 + 3.5 * d) : V) - a.vel) * Math.min(1, dt * 9); if (d < 1e-4) { a.vel = 0; return 0; }
    const s = Math.min(d, a.vel * dt); a.x += dx / d * s; a.z += dz / d * s; a.dist += s; if (d > 0.05) vira(a, Math.atan2(dx, dz), dt * 11); if (d - s < 0.02) a.vel = freia ? 0 : a.vel; return d - s;
  }
  function vira(a, para, k) { let d = (para - a.yaw) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; a.yaw += d * Math.min(1, k); }
  const antesDele = (a) => { let n = 0; for (const o of fila) { if (o === a) break; if (o.onde === a.onde) n++; } return n; };
  function anda(a, dt) {
    if (a.no === 'cabine') return;
    if (a.no === 'fila') { const l = P.salas[a.onde].lado, falta = passo(a, portas[a.onde].x - l * 0.6 * antesDele(a), SAI, dt, true); if (falta < 0.05) vira(a, l * 1.05, dt * 8); return; }
    const w = a.rota[a.ri]; if (!w) return chega(a);
    const fim = a.ri === a.rota.length - 1, falta = passo(a, w.x, w.z, dt, fim);
    if (w.e) { let n = 0; for (const o of fila) if (o.onde === a.onde) n++; if (falta < 0.3 + 0.6 * n) { a.no = 'fila'; a.para = w.e; a.ri++; fila.push(a); } } else if (falta < (fim ? 0.015 : 0.28)) { a.ri++; if (fim) return chega(a); } // corta a esquina: ninguém anda em ângulo reto
    if (a.onde === 'rua' || a.onde === R) a.onde = a.z > 0.05 ? 'rua' : R; // o patamar da rua fica no nível da recepção
  }
  function elevador(dt) {
    const a = el.pas, x = P.poco.x;
    if (el.u < 1) { el.u = Math.min(1, el.u + dt / el.T); el.y = el.y0 + (el.y1 - el.y0) * suave(el.u); if (el.f === 'leva' && a) a.y = el.y; }
    if (el.f === 'livre' || el.f === 'volta') {
      if (fila.length) { el.pas = fila[0]; el.f = 'busca'; vai(P.salas[el.pas.onde].y); } else if (el.f === 'livre' && Math.abs(el.y - P.salas[R].y) > 0.001) { el.f = 'volta'; vai(P.salas[R].y); } else if (el.u >= 1) el.f = 'livre';
    } else if (el.u < 1) { if (el.f === 'leva') vira(a, 0.1, dt * 5); } else if (el.f === 'busca') { if (Math.abs(a.x - portas[a.onde].x) < 0.12) { tiraDaFila(a); a.no = 'cabine'; el.f = 'entra'; } }
    else if (el.f === 'entra') { if (passo(a, x, -0.85, dt, true) < 0.03) { el.f = 'leva'; vai(P.salas[a.para].y); } }
    else if (el.f === 'leva') { a.onde = a.para; a.y = P.salas[a.para].y; a.vel = 0; el.f = 'sai'; }
    else if (el.f === 'sai' && passo(a, portas[a.para].x, ENTRA, dt, false) < 0.25) { a.no = 'livre'; el.pas = null; el.f = 'livre'; }
    cab.position.y = el.y;
  }

  /* ---------- festa da venda e cápsula da etapa ---------- */
  const NP = 40, ttl = new Float32Array(NP), par = Array.from({ length: NP }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, w: 0, chao: 0, carta: false })), capsulas = Array.from({ length: 6 }, () => ({ a: null, u: 0, x: 0, y: 0, z: 0 }));
  for (let i = 0; i < PAPEIS; i++) pinta(papel.userData.roupa, i, ['#ffd24a', '#ffe9a8', '#f0a92e', '#ff8a5c'][i % 4]);
  function comemora(a) {
    a.festa = false; a.pulo = 0; a.pulos = 3;
    par.forEach((q, i) => { const g = i * 2.4, f = 0.5 + 0.9 * ((i * 7) % 10) / 10; ttl[i] = 4; Object.assign(q, { x: a.x, y: a.y + 1.15, z: a.z + 0.1, vx: Math.cos(g) * f, vz: Math.sin(g) * f * 0.7 + 0.25, vy: 2.6 + ((i * 13) % 10) * 0.16, r: g, w: 3 + (i % 5) * 1.5, chao: a.y + 0.06, carta: i % 4 === 0 }); });
  }
  function evento(e) {
    const a = atores.get(e.k); if (!a || a.fora) return;
    if (e.tipo === 'venda') { if (a.rota.length || a.no !== 'livre') a.festa = true; else comemora(a); } // normalmente ainda está a caminho dos Clientes: a festa espera a chegada
    else if (e.tipo === 'etapa' && e.mesa >= 0 && e.mesa < 5) { const c = capsulas.find((q) => !q.a) || capsulas[0], d = P.mesa(e.mesa); Object.assign(c, { a, u: 0, x: d.x, y: d.y + 1.25, z: d.z - 0.1 }); }
  }
  const voo = (de, ate, u, arco) => de + (ate - de) * u + Math.sin(u * Math.PI) * arco, ALT = [0.42, 0.28, 0.14];
  function festas(t, dt, n) { // n: papéis já usados pelas mãos
    let vivo = false, nl = 0, nf = 1; const lamp = el.y + 2.13; solta1(faisca, 0, P.poco.x, lamp, -0.95, 0, 0, 0, 2.3);
    for (let i = 0; i < NP; i++) {
      if (ttl[i] <= 0) continue; const q = par[i]; ttl[i] -= dt; vivo = true;
      if (q.y > q.chao) { q.vy -= 4.2 * dt; if (q.vy < -0.9) q.vy = -0.9; const at = 1 - 0.9 * dt; q.vx *= at; q.vz *= at; q.x += q.vx * dt; q.y = Math.max(q.chao, q.y + q.vy * dt); q.z += q.vz * dt; q.r += q.w * dt; }
      const no = q.y <= q.chao; solta1(papel, n, q.x, q.y + (no ? i * 0.0004 : 0), q.z, no ? -Math.PI / 2 : q.r * 0.7, no ? 0 : q.r, no ? q.r : q.r * 0.3, prende(ttl[i] * 2.5, 0, 1) * (q.carta ? 0.8 : 1)); papel.userData.tipo.array[n++] = q.carta ? 2 : 3;
    }
    for (const c of capsulas) {
      if (!c.a) continue; const a = c.a; if (atores.get(a.k) !== a) { c.a = null; continue; }
      c.u += dt / 1.2; vivo = true; if (c.u >= 1) { c.a = null; if (!a.rota.length) { a.pulo = 0; a.pulos = 1; } continue; }
      const tx = a.x, ty = a.y + 0.85, tz = a.z + 0.3, arco = 0.35 + 0.1 * Math.hypot(tx - c.x, ty - c.y), u = suave(c.u);
      const x = voo(c.x, tx, u, 0), y = voo(c.y, ty, u, arco), z = voo(c.z, tz, u, 0.5), ux = voo(c.x, tx, u + 0.02, 0) - x, uy = voo(c.y, ty, u + 0.02, arco) - y, uz = voo(c.z, tz, u + 0.02, 0.5) - z;
      solta1(latoes, nl, x, y, z, -Math.atan2(uy, Math.hypot(ux, uz)), Math.atan2(ux, uz), 0, 1.15); latoes.userData.tipo.array[nl++] = 1;
      for (let i = 1; i <= 10; i++) { const w = u - i * 0.022; if (w > 0) solta1(faisca, nf++, voo(c.x, tx, w, 0), voo(c.y, ty, w, arco), voo(c.z, tz, w, 0.5), t * 5 + i, i, 0, 1.1 - i * 0.09); }
    }
    faisca.count = nf; suja(faisca); festas.n = n; festas.nl = nl; return vivo;
  }

  /* ---------- morcegos ---------- */
  const TIPO = { recepcao: 1, atendimento: 2, negociacao: 3, checkout: 4, cliente: 5 }, bats = [], cxT = (P.esq + P.dir) / 2, rxT = (P.dir - P.esq) / 2 + 1.2;
  for (const k in TIPO) { const q = P.salas[k] && P.posto(k); if (q) bats.push({ q, tipo: TIPO[k], job: -1, f: bats.length * 1.7, alvo: 0, pend: 0, susto: 0 }); }
  if (P.salas.central) for (let i = 0; i < 5; i++) { const d = P.mesa(i); bats.push({ q: { x: d.x, y: d.y + 0.5, z: d.z - 0.6 }, tipo: 6, job: i, f: i * 1.3 + 0.4, alvo: 1, pend: 0, susto: 0 }); }
  for (let i = 0; i < 3; i++) bats.push({ q: null, tipo: 0, job: -1, f: i * 2.1, i, alvo: 0, pend: 0, susto: 0 });
  const mexem = [bicho, ...enfeites, olhosM, asa, papel, latoes], tipam = [olhosM, papel, latoes], nPostos = bats.filter((b) => b.q && b.job < 0).length, nCart = bats.filter((b) => b.job >= 0).length;
  bats.forEach((b, i) => { if (b.tipo && b.job < 0) enfeites[0].userData.tipo.array[i] = b.tipo; });
  function morcegos(t, dt) {
    let n = 0, np = festas.n, nl = festas.nl; const on = M.online;
    for (const b of bats) {
      const f = b.f, j = b.job >= 0 ? M.jobs[b.job] : null, erro = !!j && j.state === 'error', lida = on && !!j && j.state === 'running' && !j.wait, dorme = !on || (b.job >= 0 && !j);
      let x, y, z, rx = 0, ry, rz = 0, batida, abre, s = 1;
      if (!b.q) { // ronda em volta do telhado
        if (!on) continue; const g = t * (0.16 + b.i * 0.03) + f; x = cxT + Math.cos(g) * rxT; z = -2.4 + Math.sin(g) * 4.6; y = P.topo + 1.5 + b.i * 0.5 + Math.sin(t * 0.8 + f) * 0.25; ry = Math.atan2(-Math.sin(g) * rxT, Math.cos(g) * 4.6); rx = 0.35; batida = Math.sin(t * 8 + f) * 0.75; abre = 0; s = 1.05;
      } else {
        const alvo = on ? 0 : b.alvo; b.pend = dt ? b.pend + (alvo - b.pend) * Math.min(1, dt * 3.5) : alvo; if (Math.abs(alvo - b.pend) < 0.004) b.pend = alvo; b.susto += ((erro ? 1 : 0) - b.susto) * (dt ? Math.min(1, dt * 8) : 1);
        const w = suave(b.pend), resp = Math.sin(t * (dorme ? 1.3 : 2) + f); x = b.q.x; z = b.q.z; y = b.q.y + resp * 0.008 * (1 - w); ry = dorme ? 0 : Math.sin(t * 0.5 + f * 3) * 0.28; rz = dorme ? 0.1 : resp * 0.025; batida = -0.62 + resp * 0.05; abre = 0.55;
        if (dorme && !w) rx = 0.12 + resp * 0.03;
        if (lida) { const c = Math.max(0, Math.sin(t * 9 + f)); y += 0.05 + c * 0.05; batida = Math.sin(t * 17 + f) * 0.6; abre = 0.2; rx = 0.12; ry *= 0.4; solta1(latoes, nl, x + 0.17, b.q.y + 0.24 + c * 0.16, z + 0.4, 0, 0, 0, 1); latoes.userData.tipo.array[nl++] = 2; }
        if (b.susto > 0.02) { x += Math.sin(t * 31) * 0.008 * b.susto; batida += 0.95 * b.susto; abre -= 0.4 * b.susto; rx -= 0.12 * b.susto; }
        if (w) { const teto = P.salas.central.y + 2.75; y += (teto - y) * w; rz = rz * (1 - w) + Math.PI * w + Math.sin(t * 0.9 + f) * 0.05 * w; rx *= 1 - w; abre += (-1.25 - abre) * w; batida += (-0.25 - batida) * w; }
        if (dorme && !b.pend) for (let i = 0; i < 2; i++) { const v = (t * 0.35 + f + i * 0.5) % 1; solta1(papel, np, x + 0.27 + v * 0.16, y + 0.72 + v * 0.42, z + 0.12, 0, 0, Math.sin(v * 7) * 0.2, 0.45 + v * 0.75); papel.userData.tipo.array[np++] = 4; }
      }
      monta(B, x, y, z, rx, ry, rz, s, s, s, 'YXZ'); B.toArray(bicho.instanceMatrix.array, n * 16); if (b.q) { const c = b.job < 0 ? 0 : 1; B.toArray(enfeites[c].instanceMatrix.array, (c ? b.job : n) * 16); }
      const fecha = dorme || (Math.sin(t * 0.8 + f * 5) > 0.98 && !erro), g = 1 + 0.32 * b.susto; olhosM.userData.tipo.array[n] = fecha ? 2 : 1; filho(B, olhosM, n, 0, 0.62, 0, 0, 0, 0, g, g, 1 + 0.12 * b.susto);
      const e = abre > 0 && b.q ? 0.86 : 1; filho(B, asa, n * 2, 0.14, 0.42, -0.06, 0, abre, batida, e, e, 1); filho(B, asa, n * 2 + 1, -0.14, 0.42, -0.06, 0, Math.PI - abre, batida, e, e, 1);
      n++;
    }
    bicho.count = olhosM.count = n; enfeites[0].count = nPostos; enfeites[1].count = nCart; asa.count = n * 2; papel.count = np; latoes.count = nl; mexem.forEach(suja); for (const m of tipam) m.userData.tipo.needsUpdate = true;
  }

  /* ---------- leads, quadro a quadro ---------- */
  function pessoas(t, dt) {
    let vivo = false, nb = 0, ni = 0, np = 0, fixo = false; const agora = Date.now();
    for (const a of lista) {
      const anda1 = a.rota.length > 0 || a.no !== 'livre'; a.pulo += dt; a.pousa += dt; let ph = 0, am = 0; const u = a.pulo / 0.42;
      if (u < a.pulos) { const w = u % 1; ph = (a.pulos === 1 ? 0.2 : ALT[u | 0]) * 4 * w * (1 - w); am = Math.max(0, 1 - Math.min(w, 1 - w) * 6); } else if (a.pousa < 0.24) am = Math.sin(a.pousa / 0.24 * Math.PI);
      const agita = anda1 || u < a.pulos || a.pousa < 0.24; const antes = a.yaw; if (!anda1) vira(a, a.yaw0, dt ? dt * 7 : 1); const gira = Math.abs(a.yaw - antes) > 1e-3;
      const sent = a.sentado && !anda1, e = a.onde === 'rua' ? Math.max(0.01, Math.min(1, (a.x - P.rua.x) / 0.9)) : 1, F = Math.min(1, a.vel / 1.3), sw = Math.sin(a.dist * 7.4) * 0.78 * F, quica = Math.abs(Math.sin(a.dist * 7.4)) * 0.035 * F, r = Math.sin(t * 1.8 + a.f);
      const y = a.y + ph + quica + (sent ? SENTA : 0), sy = (1 - 0.13 * am) * e, sx = (1 + 0.09 * am) * e; ancora(a, ph);
      monta(B, a.x, y, a.z + (sent ? 0.1 : 0), 0.13 * F, a.yaw, anda1 ? sw * 0.05 : Math.sin(t * 0.9 + a.f * 2) * 0.022, sx, sy, sx, 'YXZ');
      const curta = sent && a.v !== 2 && a.v !== 3; filho(B, corpo[a.v], a.iv, 0, curta ? 0.12 : 0, 0, 0, 0, 0, 1 - r * 0.008, (curta ? 0.86 : 1) + r * 0.01, 1 + r * 0.012); // sentado, a barra comprida para no assento
      monta(Lo, 0, 1.17 + r * 0.008, 0, anda1 ? -0.06 : Math.sin(t * 0.7 + a.f * 3) * 0.05, anda1 ? 0 : Math.sin(t * 0.43 + a.f * 5) * 0.24, Math.sin(t * 0.6 + a.f) * 0.06, 1, 1, 1, 'YXZ'); C.multiplyMatrices(B, Lo); C.toArray(cabeca[a.v].instanceMatrix.array, a.iv * 16);
      const pisca = Math.sin(t * 0.9 + a.f * 4) > 0.985; filho(C, olhos, a.i, 0, -0.005, 0, 0, 0, 0, 1, pisca ? 0.12 : 1, 1);
      const cartao = a.sala === 'checkout' && !anda1 ? 1 : a.sala === 'cliente' && !anda1 ? 2 : 0, festa = u < a.pulos && a.pulos === 3, chama = a.p.vez && !anda1 ? suave(prende(Math.sin(t * 1.3 + a.f) * 3 - 0.6, 0, 1)) : 0, livre = cartao ? 0 : 1; // com a mão ocupada, acena com a outra
      for (let d = 0; d < 2; d++) {
        const l = d ? 1 : -1; let bx = d ? -sw * 0.9 : sw * 0.9, bz = l * (0.2 + r * 0.02); if (sent) bx = -0.5;
        if (cartao && d) { bx = -1.12; bz = -0.3; } else if (d === livre && chama) { bz += l * chama * (2.35 + Math.sin(t * 9) * 0.2); bx *= 1 - chama; }
        if (festa) { bx = 0; bz = l * 2.5; }
        filho(B, braco, a.i * 2 + d, l * 0.158, 0.825, 0, bx, 0, bz, 1, 1, 1);
      }
      if (cartao && !festa) { filho(B, papel, np, 0.075, cartao === 2 ? 0.735 : 0.715, 0.335, -0.14, -0.1, 0.1, 1, 1, 1); papel.userData.tipo.array[np++] = cartao; }
      if (agita || gira || a.mexia || sent) { // em repouso, pernas e sombra não mudam; sentado, elas balançam à frente do banco
        for (let d = 0; d < 2; d++) { const q = sent ? -1.2 + Math.sin(t * 1.6 + a.f + d * 2.6) * 0.14 : d ? sw : -sw; filho(B, perna, a.i * 2 + d, d ? 0.085 : -0.085, sent ? 0.31 : 0.3, sent ? 0.17 : 0, q, 0, 0, 1, 1, 1); }
        const w = sent ? 0 : (1 - ph * 0.8) * e; solta1(sombra, a.i, a.x, a.y + 0.045, a.z, 0, 0, 0, w); fixo = true; // acima do tapete mais alto
      }
      a.mexia = agita || gira; vivo = vivo || agita;
      if (a.no === 'cabine') continue;
      const topo = a.anc.y, tem = a.p.vez && a.p.last;
      if (tem) { iV.array[nb] = prende(1 - (agora - a.p.last.t) / 7200e3, 0.07, 1); solta1(barra, nb++, a.x, topo + 0.16, a.z + 0.05, 0, 0, 0, 1); }
      const ic = a.p.alert ? 1 : Number.isFinite(a.p.next) ? 2 : 0; if (ic) { solta1(icone, ni, a.x + 0.33, topo - 0.04 + Math.sin(t * 2 + a.f) * 0.012, a.z + 0.18, 0, 0, 0, (ic === 1 ? 1.12 + Math.sin(t * 4 + a.f) * 0.06 : 1) * e); icone.userData.tipo.array[ni++] = ic; }
    }
    barra.count = nb; icone.count = ni; for (let v = 0; v < 5; v++) { suja(corpo[v]); suja(cabeca[v]); } suja(olhos); suja(braco); suja(barra); suja(icone); iV.needsUpdate = icone.userData.tipo.needsUpdate = true; if (fixo) { suja(perna); suja(sombra); }
    festas.n = np; return vivo;
  }
  return {
    grupo, aplica, evento,
    /** Devolve true só com gente andando, elevador, festa ou cápsula: respiração, aceno e asas vivem bem em 15 quadros. */
    tick(t, dt) {
      if (dt) { for (const a of lista) if (a.rota.length || a.no !== 'livre') anda(a, dt); elevador(dt); }
      if (mudou) arruma();
      const a = pessoas(t, dt), b = festas(t, dt, festas.n); morcegos(t, dt); return a || b || el.f !== 'livre';
    },
    ancoras: () => an,
    ambiente({ online }) { faiscaM.color.set(online ? '#ffdf90' : '#4a3a30'); },
    descarta() { for (const m of malhas) { m.geometry.dispose(); m.dispose(); } for (const m of [boneco, claro, metal, sombraM, faiscaM, barraM]) m.dispose(); },
  };
}
