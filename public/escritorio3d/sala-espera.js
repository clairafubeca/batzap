// Sala de espera: café lisboeta à espera de resposta. Banco de elétrico, relógio com a hora de Lisboa, janela para o Tejo e o gato no parapeito.
import { D, W } from './planta.js';
/** Tinta da vista por turno: [céu de baixo, céu de cima, tom das casas, janelas acesas, lua]. */
const VISTA = { dia: ['#f3e3c2', '#6fb0dc', '#ffffff', '#4a6f94', '#a9cfe6'], tarde: ['#f7a766', '#6d5a99', '#eaa58c', '#ffd98a', '#f8e2c0'], noite: ['#3d3f78', '#101a42', '#59629c', '#ffce6b', '#fbf0d2'] };
const LISBOA = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });

/** Peças enxutas (a central também usa): canto chanfrado, aro de 3 faces, caixa sem fundo nem costas e cilindro sem a tampa de baixo; mesmo aspecto com um terço dos triângulos. */
export function enxuta(kit) {
  const { T } = kit;
  const so = (geo, tris) => { const g = geo.toNonIndexed(), a = g.attributes; for (const k in a) { const n = a[k].itemSize, v = tris.flatMap(([de, ate]) => [...a[k].array.subarray(de * 3 * n, ate * 3 * n)]); g.setAttribute(k, new T.BufferAttribute(new Float32Array(v), n)); } return g; };
  const rolo = (x, y, z, r1, h, o = {}) => { const l = o.lados || 16; kit.peca(so(new T.CylinderGeometry(o.r2 ?? r1, r1, h, l), [[0, l * 3]]), { ...o, x, y: y + h / 2, z }); };
  const bloco = (x, y, z, w, h, d, o = {}) => { const m = Math.min(w, h, d), b = Math.min(o.r ?? (m < 0.07 ? 0 : 0.02), m * 0.3); if (o.r >= 0.04 || o.mat === 'madeira') return kit.caixa(x, y, z, w, h, d, o); if (!b) return kit.peca(so(new T.BoxGeometry(w, h, d), [[0, 6], [8, 10]]), { ...o, x, y: y + h / 2, z }); kit.recorte(x, y, z - d / 2 + b, (s) => { const a = w / 2 - b; s.moveTo(-a, b); s.lineTo(a, b); s.lineTo(a, h - b); s.lineTo(-a, h - b); }, d - 2 * b, { ...o, bisel: b }); };
  const anel = (x, y, z, r, tubo, o = {}) => kit.peca(new T.TorusGeometry(r, tubo, 3, Math.min(o.lados || 14, 16)), { ...o, x, y, z });
  return { rolo, bloco, anel };
}

export default function espera(kit, P) {
  const { T, COR, sorte } = kit, fundo = -D, sx = P.salas.espera.x, plano = (x, y, z, w, h, o) => kit.painel(x, y, z, w, h, o), { rolo, bloco, anel } = enxuta(kit);
  const latao = { cor: COR.latao, mat: 'metal' }, ferro = { cor: COR.ferro, mat: 'metal' }, nog = { cor: COR.nogueira, mat: 'liso' };
  // parede: papel às riscas em cima, lambrim verde de café embaixo
  for (let i = 0; i < 20; i++) plano(-5.7 + i * 0.6, 1.2, fundo + 0.012, 0.2, 1.65, { cor: '#b9793a', seg: 2 });
  plano(0, 0.2, fundo + 0.03, W, 0.95, { cor: '#1d4a40', seg: 2 });
  for (let i = 0; i < 15; i++) { bloco(-5.6 + i * 0.8, 0.3, fundo + 0.045, 0.66, 0.7, 0.03, { cor: '#2a6253', r: 0 }); bloco(-5.6 + i * 0.8, 0.38, fundo + 0.06, 0.5, 0.54, 0.03, { cor: '#215247', r: 0 }); }
  for (let i = 0; i < 6; i++) { bloco(-5 + i * 2, 1.12, fundo + 0.06, 2, 0.06, 0.12, { ...nog, r: 0.015 }); bloco(-5 + i * 2, 1.08, fundo + 0.05, 2, 0.025, 0.07, latao); }
  // tapete: losangos sobre verde-garrafa
  for (const [y, w, d, cor] of [[0.012, 9.4, 1.9, COR.garrafa], [0.022, 9.1, 1.62, COR.latao], [0.032, 8.96, 1.48, '#8e3f33']]) kit.peca(new T.PlaneGeometry(w, d, 12, 2), { cor, rx: -Math.PI / 2, y, z: -1.38 });
  for (let i = 0; i < 9; i++) for (const [r, cor, y] of [[0.46, '#e0b06a', 0.042], [0.36, COR.garrafa, 0.052], [0.16, COR.creme, 0.062]]) kit.peca(new T.CircleGeometry(r, 4), { cor, rx: -Math.PI / 2, x: -3.92 + i * 0.98, y, z: -1.38, s: [1, 1.35, 1] });

  /* ---------- banco de elétrico: um módulo de ripas por lugar, pés de ferro fundido entre eles ---------- */
  const lug = [6, 7, 8, 9, 10, 11].map((i) => P.vaga('espera', i).x - sx).sort((a, b) => a - b), bordas = [lug[0] - 0.44, ...lug.slice(1).map((x, i) => (x + lug[i]) / 2), lug[5] + 0.3];
  for (let i = 0; i < 6; i++) {
    const a = bordas[i], w = bordas[i + 1] - a, x = a + w / 2;
    for (let j = 0; j < 5; j++) bloco(x, 0.425, -2.53 - j * 0.11, w - 0.015, 0.035, 0.095, { cor: j % 2 ? '#a8713f' : '#c08a50', mat: 'madeira', uv: [0.8, 0.1] });
    for (let j = 0; j < 4; j++) bloco(x, 0.57 + j * 0.095, -3.045 - j * 0.02, w - 0.015, 0.08, 0.03, { cor: j % 2 ? '#c08a50' : '#a8713f', mat: 'madeira', uv: [0.8, 0.1], rx: -0.2 });
    bloco(x, 0.425, -2.475, w, 0.04, 0.014, latao); bloco(x, 0.955, -3.125, w, 0.03, 0.045, latao); bloco(x, 0.385, -2.75, w, 0.03, 0.05, { ...ferro });
  }
  for (const x of bordas) {
    const q = { ...ferro, lados: 3, seg: 6 };
    kit.tubo([[x, 0.02, -2.46], [x, 0.16, -2.56], [x, 0.3, -2.5], [x, 0.4, -2.5]], 0.022, q); kit.tubo([[x, 0.02, -3.1], [x, 0.16, -2.98], [x, 0.42, -3.02], [x, 0.96, -3.14]], 0.022, q);
    kit.tubo([[x, 0.15, -2.56], [x, 0.24, -2.77], [x, 0.15, -2.98]], 0.016, q); bloco(x, 0.385, -2.76, 0.035, 0.035, 0.54, ferro);
  }
  for (const [x, p] of [[bordas[0] - 0.05, 0.05], [bordas[6], 0.035]]) { // cabeceiras amarelas, como as do 28
    kit.recorte(x, 0.1, -2.44, (s) => { s.moveTo(0.04, 0); s.lineTo(0, 0.3); s.quadraticCurveTo(0, 0.56, 0.26, 0.6); s.quadraticCurveTo(0.46, 0.64, 0.5, 0.9); s.lineTo(0.72, 0.92); s.lineTo(0.7, 0); }, p, { cor: COR.eletrico, mat: 'liso', ry: Math.PI / 2 });
    bloco(x + p / 2, 0.2, -2.8, p + 0.016, 0.07, 0.6, { cor: COR.carta, mat: 'liso', r: 0 }); kit.tubo([[x + p / 2, 0.42, -2.42], [x + p / 2, 0.66, -2.5], [x + p / 2, 0.73, -2.76], [x + p / 2, 0.99, -2.95], [x + p / 2, 1.05, -3.16]], 0.02, { ...latao, lados: 5, seg: 10 });
  }

  /* ---------- canto da oliveira e mesinha da bica ---------- */
  kit.em(-5.4, 0, -4.4, () => {
    kit.torno(0, 0, 0, [[0.2, 0], [0.27, 0.32], [0.31, 0.5], [0.35, 0.51], [0.35, 0.58], [0.29, 0.58], [0.28, 0.52]], { cor: COR.terracota, lados: 16 }); anel(0, 0.3, 0, 0.275, 0.012, { cor: '#e08a5c', rx: Math.PI / 2, lados: 14 }); rolo(0, 0.5, 0, 0.29, 0.03, { cor: '#3a2a20', lados: 12 });
    for (const r of [[[0, 0.5, 0], [0.07, 0.9, 0.02], [-0.03, 1.25, 0], [0.12, 1.75, 0.04]], [[0.02, 1.02, 0], [-0.16, 1.4, 0.05], [-0.22, 1.8, 0]], [[0, 1.2, 0], [0.24, 1.5, 0.12], [0.3, 1.8, 0.1]]]) kit.tubo(r, 0.04, { cor: '#8a7a64', lados: 5, seg: 6 });
    for (let i = 0; i < 17; i++) { const a = i * 2.4, e = Math.sqrt((i + 0.5) / 17), x = Math.cos(a) * e * 0.42, y = 1.85 + (sorte(i + 7) - 0.42) * 0.85 * (1.2 - e * 0.6), z = Math.sin(a) * e * 0.3 + 0.05; kit.esfera(x, y, z, 0.13 + sorte(i) * 0.07, { cor: ['#6f8558', '#8a9c6c', '#5b7350'][i % 3], lados: 5, s: [1, 0.8, 1] });
      for (let j = 0; j < 5; j++) { const b = j * 1.26 + i, c = sorte(i * 9 + j) * 2 - 0.8; kit.peca(new T.ConeGeometry(0.024, 0.15, 3, 1, true), { x: x + Math.cos(b) * 0.17, y: y + c * 0.12, z: z + Math.abs(Math.sin(b)) * 0.15, cor: j % 2 ? '#a9b78a' : '#738a5c', rz: b - 1.57, rx: c }); } if (i % 3 === 0) kit.esfera(x + 0.08, y - 0.13, z + 0.13, 0.026, { cor: COR.ameixa, mat: 'liso', lados: 6 }); }
  });
  kit.em(-4.93, 0, -3.7, () => {
    kit.torno(0, 0, 0, [[0.24, 0], [0.22, 0.03], [0.05, 0.09], [0.035, 0.3], [0.06, 0.36], [0.035, 0.42], [0.16, 0.8]], { ...ferro, lados: 10 }); rolo(0, 0.8, 0, 0.38, 0.035, { cor: COR.vidrado, mat: 'liso', lados: 24 }); anel(0, 0.815, 0, 0.385, 0.016, { ...latao, rx: Math.PI / 2, lados: 24 });
    rolo(-0.12, 0.837, 0.14, 0.12, 0.014, { cor: COR.vidrado, mat: 'liso', r2: 0.13 }); kit.torno(-0.12, 0.852, 0.14, [[0.035, 0], [0.065, 0.03], [0.078, 0.11], [0.068, 0.105]], { cor: COR.vidrado, mat: 'liso', lados: 14 }); rolo(-0.12, 0.93, 0.14, 0.07, 0.012, { cor: '#3a1d10', mat: 'liso', lados: 14 }); anel(-0.12, 0.945, 0.14, 0.076, 0.007, { cor: COR.cobalto, mat: 'liso', rx: Math.PI / 2, lados: 16 }); anel(-0.035, 0.905, 0.14, 0.03, 0.009, { cor: COR.vidrado, mat: 'liso', lados: 10 });
    rolo(0.16, 0.837, 0.17, 0.12, 0.014, { cor: COR.cobalto, mat: 'liso', r2: 0.13 }); nata(0.16, 0.852, 0.17, 1.2);
    for (let i = 0; i < 3; i++) bloco(0.02 + i * 0.008, 0.837 + i * 0.013, -0.15, 0.46, 0.011, 0.28, { cor: i % 2 ? '#d9cfb9' : '#f1ead9', ry: 0.16 + i * 0.03 }); for (let i = 0; i < 4; i++) bloco(-0.06 + (i % 2) * 0.2, 0.877, -0.22 + (i >> 1) * 0.13, 0.15, 0.003, 0.08, { cor: i ? '#8f8a80' : '#4b4a52', ry: 0.2 });
  });
  function nata(x, y, z, s = 1) { kit.torno(x, y, z, [[0.035 * s, 0], [0.06 * s, 0.05 * s], [0.052 * s, 0.05 * s]], { cor: '#d59a4a', lados: 10 }); rolo(x, y + 0.036 * s, z, 0.053 * s, 0.012 * s, { cor: '#f5c33f', mat: 'liso', lados: 10 }); rolo(x + 0.012 * s, y + 0.047 * s, z + 0.012 * s, 0.024 * s, 0.004, { cor: '#6d3413', lados: 6 }); }

  /* ---------- estante ---------- */
  kit.em(-3.62, 0, fundo + 0.24, () => {
    const cores = [COR.vinho, COR.cobalto, COR.garrafa, '#b98a3e', COR.ameixa, COR.terracota, '#d9c79c', '#31506e'];
    bloco(0, 0.06, -0.15, 1.46, 2.3, 0.04, { cor: '#3a2118', r: 0 }); for (const d of [-1, 1]) { bloco(d * 0.74, 0, 0, 0.07, 2.36, 0.38, nog); bloco(d * 0.74, 0.12, 0.195, 0.035, 2.1, 0.015, { cor: '#7c4c33', mat: 'liso' }); }
    bloco(0, 2.34, 0.01, 1.66, 0.08, 0.44, nog); bloco(0, 2.42, 0.01, 1.54, 0.04, 0.4, latao); bloco(0, 0, 0.01, 1.62, 0.1, 0.42, nog);
    for (let l = 0; l < 5; l++) {
      const y = 0.1 + l * 0.45; bloco(0, y, 0, 1.42, 0.035, 0.34, { cor: '#6b402b', mat: 'liso' });
      for (let x = -0.68, i = l * 40; x < 0.6; i++) {
        if ((l === 4 && x > -0.12 && x < 0.3) || (l === 3 && x > 0.12 && x < 0.55)) { x += 0.02; continue; }
        const w = 0.045 + sorte(i) * 0.045, h = 0.25 + sorte(i + 500) * 0.12, cor = cores[Math.floor(sorte(i + 900) * 8)]; bloco(x + w / 2, y + 0.037, 0.05 + sorte(i + 50) * 0.03, w - 0.006, h, 0.2, { cor, r: 0 });
        if (i % 2) plano(x + w / 2, y + 0.037 + h * 0.74, 0.153 + sorte(i + 50) * 0.03, w - 0.006, 0.022, { cor: '#e6bf74' }); x += w;
      }
    }
    kit.carta(1, 0.1, 1.95, 0.08, 0.2, 0.34, { rx: -0.12 }); kit.torno(0.34, 1.487, 0.05, [[0.05, 0], [0.09, 0.1], [0.04, 0.2], [0.055, 0.25]], { cor: COR.cobalto, mat: 'liso', lados: 12 });
  });

  /* ---------- janela para os telhados: tudo que muda com a hora mora numa peça só, junto dos ponteiros ---------- */
  const jx = -1.2, jy = 1.3, jw = 1.04, jh = 1.24, rx = 0.95, ry = 1.99, rz = fundo + 0.56, faixas = []; let nv = 0;
  const movel = kit.solto(rx, ry, rz, () => {
    const poe = (geo, tipo, x, y, z, cor, o = {}) => { const n = geo.index ? geo.index.count : geo.attributes.position.count; faixas.push({ tipo, de: nv, n, cor: new T.Color(cor) }); nv += n; kit.peca(geo, { mat: 'luz', x: x + jx - rx, y: y + jy - ry, z: fundo + z - rz, ...o }); };
    const ret = (tipo, x, y, z, w, h, cor) => poe(new T.PlaneGeometry(w, h), tipo, x, y + h / 2, z, cor), forma = (tipo, x, y, z, pts, cor) => { const s = new T.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); poe(new T.ShapeGeometry(s), tipo, x, y, z, cor); };
    ret('ceu', 0, 0, 0.02, jw, jh, '#fff');
    { const s = new T.Shape(); s.absarc(0, 0, 0.085, 0.6, 5.68, false); s.absarc(0.05, 0, 0.068, 5.3, 0.98, true); poe(new T.ShapeGeometry(s, 8), 'lua', -0.3, 1.04, 0.024, '#fff'); }
    forma('casa', 0, 0.6, 0.026, [[-0.52, 0], [-0.52, 0.09], [-0.3, 0.13], [-0.05, 0.08], [0.2, 0.12], [0.52, 0.07], [0.52, 0]], '#8ba6a4'); ret('casa', 0, 0.46, 0.028, jw, 0.16, '#5b93bd'); // outra margem e Tejo
    ret('casa', 0, 0.7, 0.032, jw, 0.016, '#c2412f'); for (const x of [-0.24, 0.24]) { ret('casa', x, 0.58, 0.034, 0.026, 0.36, '#c2412f'); for (const d of [-1, 1]) for (let i = 1; i < 5; i++) ret('casa', x + d * i * 0.048, 0.71, 0.033, 0.006, 0.2 * (1 - i / 5) ** 1.6, '#c2412f'); forma('casa', x, 0.71, 0.033, [[-0.24, 0.0], [-0.14, 0.05], [-0.06, 0.13], [0, 0.23], [0, 0.21], [-0.055, 0.115], [-0.135, 0.038], [-0.24, -0.012]], '#c2412f'); forma('casa', x, 0.71, 0.033, [[0.24, 0.0], [0.24, -0.012], [0.135, 0.038], [0.055, 0.115], [0, 0.21], [0, 0.23], [0.06, 0.13], [0.14, 0.05]], '#c2412f'); }
    const casa = (x, y, z, w, h, cor, telha, k) => { ret('casa', x, y, z, w, h, cor); forma('casa', x, y + h, z + 0.002, [[-w / 2 - 0.012, -0.012], [w / 2 + 0.012, -0.012], [w / 2 - 0.04, 0.075], [-w / 2 + 0.04, 0.075]], telha); for (let i = 0; i < 2; i++) ret(sorte(k + i) > 0.35 ? 'janela' : 'casa', x + (i - 0.5) * w * 0.44, y + h - 0.1, z + 0.004, 0.032, 0.055, '#56708c'); };
    const tons = ['#f4ead6', '#efc9a8', '#f2d98d', '#e9b3a4', '#dfe6ea', '#f7f0e2']; for (let i = 0; i < 6; i++) casa(-0.45 + i * 0.18, 0.1, 0.04, 0.17, 0.26 + sorte(i + 3) * 0.13, tons[i], i % 2 ? '#c4623f' : '#b5532f', i * 3);
    ret('casa', 0.36, 0.3, 0.038, 0.15, 0.3, '#fbf4e6'); poe(new T.CircleGeometry(0.075, 14, 0, Math.PI), 'casa', 0.36, 0.6, 0.038, '#eef0ea'); ret('casa', 0.36, 0.67, 0.038, 0.014, 0.07, '#d9a85b'); // cúpula branca
    for (let i = 0; i < 5; i++) casa(-0.42 + i * 0.22, 0, 0.05, 0.215, 0.2 + sorte(i + 31) * 0.1, tons[(i * 2 + 1) % 6], i % 2 ? '#d0704a' : '#bb5a36', i * 7 + 50);
    // ponteiros: um por material, para virarem duas malhas
    kit.recorte(0, 0, 0, (s) => { s.moveTo(-0.014, -0.04); s.lineTo(-0.024, 0.09); s.lineTo(0, 0.155); s.lineTo(0.024, 0.09); s.lineTo(0.014, -0.04); }, 0.006, { cor: '#1c1a26', mat: 'liso' });
    kit.recorte(0, 0, 0.012, (s) => { s.moveTo(-0.009, -0.05); s.lineTo(-0.015, 0.14); s.lineTo(0, 0.235); s.lineTo(0.015, 0.14); s.lineTo(0.009, -0.05); }, 0.006, { cor: '#1c1a26' });
  });
  kit.em(jx, jy, fundo, () => {
    const cal = { cor: COR.creme, mat: 'liso' }; for (const d of [-1, 1]) bloco(d * (jw / 2 + 0.05), -0.04, 0.07, 0.1, jh + 0.1, 0.14, cal); bloco(0, jh, 0.07, jw + 0.26, 0.11, 0.18, cal); bloco(0, jh + 0.11, 0.08, jw + 0.36, 0.035, 0.22, cal);
    bloco(0, 0, 0.085, 0.032, jh, 0.03, { ...cal, r: 0 }); bloco(0, 0.84, 0.085, jw, 0.03, 0.03, { ...cal, r: 0 }); plano(0, 0, 0.075, jw, jh, { mat: 'vidro', cor: '#dcecff' });
    bloco(0, -0.08, 0.2, jw + 0.44, 0.08, 0.42, { cor: COR.pedra, mat: 'liso' }); for (const d of [-1, 1]) kit.recorte(d * 0.5 - 0.03, -0.08, 0.04, (s) => { s.moveTo(0, 0); s.lineTo(-0.3, 0); s.quadraticCurveTo(-0.05, -0.05, 0, -0.26); }, 0.06, { cor: COR.pedra, ry: Math.PI / 2 });
    for (const d of [-1, 1]) kit.em(d * (jw / 2 + 0.32), 0, 0.05, () => { bloco(0, 0, 0, 0.4, jh, 0.05, { cor: '#1f5146', mat: 'liso' }); for (let i = 0; i < 12; i++) if (i !== 6) bloco(0, 0.07 + i * 0.092, 0.026, 0.31, 0.062, 0.02, { cor: '#3a7d69', mat: 'liso', r: 0, rx: 0.35 }); for (const y of [0.2, 1]) bloco(-d * 0.2, y, 0.03, 0.07, 0.05, 0.03, latao); }, d * -0.12);
    // manjerico com cravo de papel
    kit.torno(-0.36, 0, 0.24, [[0.075, 0], [0.1, 0.13], [0.115, 0.135], [0.11, 0.17], [0.09, 0.165]], { cor: COR.terracota, lados: 12 }); kit.esfera(-0.36, 0.26, 0.24, 0.135, { cor: '#4c8a45', lados: 9 }); for (let i = 0; i < 7; i++) kit.esfera(-0.36 + Math.cos(i * 2.4) * 0.1, 0.24 + (i % 4) * 0.045, 0.24 + Math.abs(Math.sin(i * 2.4)) * 0.1, 0.05, { cor: i % 2 ? '#5f9d50' : '#417a3c', lados: 5 }); rolo(-0.29, 0.3, 0.28, 0.006, 0.2, { cor: '#3d6b35', lados: 5 }); kit.esfera(-0.29, 0.51, 0.28, 0.045, { cor: COR.vermelho, lados: 8, s: [1, 0.8, 1] });
    // gato preto a dormir
    kit.em(0.27, 0, 0.25, () => {
      const pelo = { cor: '#1b1822', mat: 'liso' }; bloco(0, 0, 0, 0.56, 0.09, 0.32, { cor: '#a8344a', r: 0.04 }); for (const a of [-1, 1]) kit.esfera(a * 0.27, 0.045, 0.14, 0.024, { ...latao, lados: 6 }); kit.esfera(0.02, 0.17, 0, 0.2, { ...pelo, s: [1.06, 0.62, 0.7], lados: 12 }); kit.esfera(0.13, 0.17, 0, 0.13, { ...pelo, s: [1, 0.85, 0.95], lados: 9 });
      kit.esfera(-0.17, 0.165, 0.08, 0.09, { ...pelo, s: [1.05, 0.9, 1], lados: 10 }); for (const d of [-1, 1]) { kit.cone(-0.17 + d * 0.05, 0.22, 0.075, 0.034, 0.075, { ...pelo, lados: 4, rz: -d * 0.25 }); kit.tubo([[-0.17 + d * 0.045 - 0.018, 0.168, 0.165], [-0.17 + d * 0.045, 0.158, 0.17], [-0.17 + d * 0.045 + 0.018, 0.168, 0.165]], 0.005, { cor: COR.latao, lados: 4, seg: 4 }); } kit.esfera(-0.17, 0.145, 0.172, 0.01, { cor: '#c98a92', lados: 6 });
      kit.tubo([[0.2, 0.13, 0.05], [0.18, 0.11, 0.14], [0.02, 0.105, 0.17], [-0.08, 0.11, 0.17]], 0.026, { ...pelo, lados: 5, seg: 8 }); anel(-0.1, 0.16, 0.06, 0.075, 0.012, { cor: COR.vermelho, ry: 1.1, lados: 12 });
    });
  });

  /* ---------- quadro do elétrico e relógio de pêndulo ---------- */
  kit.em(0.17, 1.62, fundo + 0.04, () => {
    bloco(0, 0, 0, 0.66, 0.54, 0.05, latao); bloco(0, 0.04, 0.012, 0.58, 0.46, 0.04, { cor: COR.cobalto, r: 0 }); kit.recorte(-0.29, 0.04, 0.034, (s) => { s.moveTo(0, 0); s.lineTo(0, 0.12); s.lineTo(0.58, 0.05); s.lineTo(0.58, 0); }, 0.006, { cor: '#d8cdb8' });
    kit.em(-0.01, 0.115, 0.04, () => { const am = { cor: COR.eletrico, mat: 'liso' }; bloco(0, 0.03, 0, 0.4, 0.125, 0.03, { ...am, r: 0.01 }); bloco(0, 0.15, 0, 0.38, 0.085, 0.024, { cor: COR.carta, r: 0 }); for (let i = 0; i < 5; i++) bloco(-0.148 + i * 0.074, 0.158, 0.004, 0.056, 0.062, 0.024, { cor: '#2c4a72', mat: 'liso' }); bloco(0, 0.235, 0, 0.42, 0.024, 0.034, { cor: '#8a5a2c' }); bloco(0, 0.088, 0.003, 0.4, 0.012, 0.03, { cor: COR.carta }); for (const d of [-1, 1]) rolo(d * 0.12, 0.022, 0, 0.032, 0.02, { cor: '#22252f', rx: Math.PI / 2, lados: 10 }); kit.tubo([[0, 0.26, 0], [0.1, 0.33, 0]], 0.005, { ...ferro, lados: 4, seg: 1 }); kit.esfera(0.185, 0.08, 0.016, 0.014, { cor: '#ffe9bf', mat: 'luz', lados: 6 }); }, 0);
    kit.tubo([[0, 0.55, 0.02], [0, 0.66, 0.06], [0, 0.66, 0.2]], 0.012, { ...latao, lados: 6, seg: 6 }); rolo(0, 0.49, 0.2, 0.035, 0.34, { ...latao, rz: Math.PI / 2, lados: 8 });
  });
  kit.esfera(0.17, 2.21, fundo + 0.24, 0.028, { cor: '#ffe9bf', mat: 'luz', lados: 6 }); kit.lampada(0.17, 2.21, fundo + 0.26, { r: 0, int: 0.62, halo: 0.42, brilho: 0.35, alcance: 2.2 });
  kit.em(rx, 0, fundo + 0.29, () => {
    const vid = { cor: '#6b3d28', mat: 'liso' };
    bloco(0, 0, 0, 0.72, 0.1, 0.46, nog); bloco(0, 0.1, 0, 0.64, 0.6, 0.4, nog); bloco(0, 0.2, 0.195, 0.44, 0.38, 0.03, vid); bloco(0, 0.7, 0, 0.7, 0.05, 0.44, vid);
    bloco(0, 0.75, -0.12, 0.52, 0.9, 0.12, { cor: '#2c1912' }); for (const d of [-1, 1]) { bloco(d * 0.24, 0.75, 0.02, 0.09, 0.9, 0.34, nog); rolo(d * 0.24, 0.8, 0.2, 0.026, 0.8, { ...latao, lados: 8 }); } bloco(0, 1.57, 0.02, 0.52, 0.08, 0.34, nog); plano(0, 0.78, 0.17, 0.4, 0.8, { mat: 'vidro', cor: '#ffe9c4' });
    bloco(0, 1.64, 0, 0.75, 0.05, 0.46, vid); bloco(0, 1.69, 0, 0.68, 0.6, 0.42, nog); for (const d of [-1, 1]) kit.torno(d * 0.32, 1.69, 0.2, [[0.03, 0], [0.018, 0.04], [0.018, 0.56], [0.03, 0.6]], { ...latao, lados: 6 });
    bloco(0, 2.28, 0, 0.76, 0.05, 0.47, vid); kit.recorte(0, 2.33, -0.1, (s) => { s.moveTo(-0.34, 0); s.quadraticCurveTo(-0.26, 0.1, -0.12, 0.09); s.quadraticCurveTo(0, 0.2, 0.12, 0.09); s.quadraticCurveTo(0.26, 0.1, 0.34, 0); }, 0.28, nog); kit.esfera(0, 2.48, 0.04, 0.038, { ...latao, lados: 10 });
    rolo(0, ry - 0.012, 0.215, 0.285, 0.03, { ...latao, rx: Math.PI / 2, lados: 22 }); rolo(0, ry - 0.01, 0.228, 0.258, 0.02, { cor: '#fdf5e0', rx: Math.PI / 2, lados: 22 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, g = i % 3 ? 1 : 1.9; kit.peca(new T.PlaneGeometry(0.011 * g, 0.045), { cor: '#2b2030', x: Math.sin(a) * 0.218, y: ry + Math.cos(a) * 0.218, z: 0.245, rz: -a }); }
    rolo(0, ry - 0.015, 0.29, 0.02, 0.03, { ...latao, rx: Math.PI / 2, lados: 10 });
  });
  const pend = kit.solto(rx, 1.6, fundo + 0.4, () => { bloco(0, -0.42, 0, 0.018, 0.42, 0.01, latao); rolo(0, -0.46, 0, 0.095, 0.024, { ...latao, rx: Math.PI / 2, lados: 20 }); });

  /* ---------- carta emoldurada, balcão do café, rádio ---------- */
  bloco(1.76, 1.52, fundo + 0.05, 0.6, 0.94, 0.06, { ...nog }); bloco(1.76, 1.55, fundo + 0.056, 0.54, 0.88, 0.06, latao); kit.carta(0, 1.76, 1.59, fundo + 0.095, 0.46, 0.8);
  kit.em(3.72, 0, fundo + 0.34, () => {
    bloco(0, 0, 0, 2.3, 0.1, 0.5, { cor: '#3c2219' }); bloco(0, 0.1, 0, 2.34, 0.96, 0.52, { cor: COR.nogueira, mat: 'madeira', uv: [1, 0.5] }); for (let i = 0; i < 3; i++) { bloco(-0.76 + i * 0.76, 0.2, 0.255, 0.64, 0.72, 0.03, { cor: '#7a4a32', mat: 'liso' }); plano(-0.76 + i * 0.76, 0.31, 0.276, 0.5, 0.5, { mat: 'azulejo', uv: 0.5 }); }
    for (const d of [-1, 1]) bloco(d * 0.6, 1.06, 0.02, 1.21, 0.06, 0.62, { cor: '#e4dac6', mat: 'liso', r: 0.02 });
    kit.em(-0.68, 1.12, 0, () => { // máquina de café de coluna
      kit.torno(0, 0, 0, [[0.22, 0], [0.22, 0.05], [0.16, 0.08], [0.16, 0.13]], { ...latao, lados: 16 }); kit.torno(0, 0.13, 0, [[0.17, 0], [0.17, 0.4], [0.15, 0.43]], { cor: '#b8503a', mat: 'liso', lados: 16 }); for (const y of [0.15, 0.33, 0.52]) anel(0, y, 0, 0.172, 0.014, { ...latao, rx: Math.PI / 2, lados: 18 });
      kit.torno(0, 0.55, 0, [[0.18, 0], [0.16, 0.08], [0.08, 0.16], [0.025, 0.19], [0.02, 0.25], [0, 0.27]], { ...latao, lados: 16 }); for (const d of [-1, 0, 1]) { kit.tubo([[d * 0.12, 0.25, 0.12], [d * 0.2, 0.25, 0.22], [d * 0.2, 0.19, 0.23]], 0.018, { ...latao, lados: 6, seg: 5 }); rolo(d * 0.2, 0.0, 0.24, 0.035, 0.07, { cor: COR.vidrado, mat: 'liso', r2: 0.045, lados: 10 }); rolo(d * 0.22, 0.27, 0.2, 0.01, 0.12, { cor: '#22252f', lados: 5, rz: -d * 0.5 }); } rolo(0, 0.41, 0.165, 0.05, 0.02, { cor: COR.carta, rx: Math.PI / 2, lados: 12 });
    });
    kit.em(0.22, 1.12, 0, () => { // rádio de válvulas
      bloco(0, 0.02, 0, 0.72, 0.44, 0.28, { cor: '#8a4f2f', mat: 'liso', r: 0.09 }); bloco(-0.12, 0.09, 0.13, 0.36, 0.3, 0.02, { cor: '#caa468' }); for (let i = 0; i < 6; i++) bloco(-0.25 + i * 0.052, 0.09, 0.142, 0.016, 0.3, 0.014, { cor: '#6b3a22' });
      bloco(0.205, 0.24, 0.13, 0.2, 0.13, 0.022, { cor: '#ffd98f', mat: 'luz' }); bloco(0.2, 0.25, 0.144, 0.008, 0.11, 0.008, { cor: COR.vermelho }); for (const x of [0.15, 0.26]) rolo(x, 0.13, 0.15, 0.034, 0.03, { ...latao, rx: Math.PI / 2, lados: 10 }); for (const x of [-0.26, 0.26]) rolo(x, 0, 0, 0.03, 0.03, { cor: '#22252f', lados: 8 });
    });
    kit.torno(0.86, 1.12, 0.02, [[0.1, 0], [0.03, 0.03], [0.03, 0.09], [0.19, 0.11], [0.19, 0.125]], { cor: COR.vidrado, mat: 'liso', lados: 16 }); for (let i = 0; i < 6; i++) nata(0.86 + (i < 5 ? Math.cos(i * 1.257 + 0.3) * 0.105 : 0), 1.246 + (i < 5 ? 0 : 0.055), 0.02 + (i < 5 ? Math.sin(i * 1.257 + 0.3) * 0.105 : 0)); kit.torno(0.86, 1.25, 0.02, [[0.18, 0], [0.18, 0.13], [0.1, 0.22], [0, 0.24]], { mat: 'vidro', cor: '#e8f4ff', lados: 16 }); kit.esfera(0.86, 1.5, 0.02, 0.025, { ...latao, lados: 8 });
    // prateleira de chávenas e latas
    bloco(0, 1.92, -0.17, 2.1, 0.045, 0.3, nog); for (const d of [-1, 0, 1]) kit.tubo([[d * 0.9, 1.7, -0.31], [d * 0.9, 1.86, -0.24], [d * 0.9, 1.91, -0.06]], 0.014, { ...latao, lados: 5, seg: 5 });
    for (let i = 0; i < 6; i++) { const x = -0.92 + i * 0.17; for (let j = 0; j < 2; j++) kit.torno(x, 1.965 + j * 0.085, -0.15, [[0.038, 0], [0.068, 0.085], [0.058, 0.078]], { cor: i % 3 === 1 ? COR.cobalto : COR.vidrado, mat: 'liso', lados: 8 }); }
    for (const [i, c] of [COR.vinho, COR.garrafa, '#c98a3a', COR.cobalto].entries()) { rolo(0.22 + i * 0.22, 1.965, -0.16, 0.085, 0.25, { cor: c, mat: 'liso', lados: 12 }); rolo(0.22 + i * 0.22, 2.215, -0.16, 0.07, 0.03, { ...latao, lados: 12 }); rolo(0.22 + i * 0.22, 2.04, -0.16, 0.0865, 0.09, { cor: COR.creme, lados: 12 }); }
  });

  /* ---------- luzes ---------- */
  for (const x of [-4.62, -2.5, 2.32]) { bloco(x, 1.86, fundo + 0.03, 0.1, 0.24, 0.03, latao); kit.tubo([[x, 1.95, fundo + 0.04], [x, 1.9, fundo + 0.2], [x, 2.06, fundo + 0.25]], 0.018, { ...latao, lados: 6, seg: 8 }); kit.torno(x, 2.04, fundo + 0.25, [[0.05, 0], [0.12, 0.1], [0.11, 0.2]], { cor: '#ffcf87', mat: 'luz', lados: 14 }); kit.lampada(x, 2.16, fundo + 0.3, { r: 0, int: 0.78, halo: 0.55 }); }
  kit.em(5.5, 0, -4.35, () => {
    kit.torno(0, 0, 0, [[0.2, 0], [0.19, 0.03], [0.04, 0.08], [0.02, 0.2], [0.016, 1.75]], { ...latao, lados: 8 }); kit.torno(0, 1.62, 0, [[0.32, 0], [0.27, 0.08], [0.17, 0.36]], { cor: '#f0a24e', mat: 'luz', lados: 16 }); anel(0, 1.62, 0, 0.32, 0.016, { cor: COR.vinho, rx: Math.PI / 2, lados: 18 }); anel(0, 1.98, 0, 0.17, 0.014, { cor: COR.vinho, rx: Math.PI / 2, lados: 14 }); for (let i = 0; i < 12; i++) plano(Math.cos(i * 0.285) * 0.315, 1.55, Math.sin(i * 0.285) * 0.315, 0.02, 0.06, { cor: COR.vinho });
    kit.lampada(0, 1.78, 0.26, { r: 0, int: 0.85, halo: 0.75, alcance: 2.4 });
  });

  let malhas = null, lido = 0, minuto = -1;
  const m = (n) => (malhas ||= Object.fromEntries(movel.children.map((x) => [x.name, x])))[n];
  return {
    tick(t) {
      pend.rotation.z = Math.sin(t * Math.PI) * 0.17;
      const agora = Date.now(); if (agora - lido < 1000) return; lido = agora;
      const [h, mi] = LISBOA.format(agora).split(':').map(Number); if (mi === minuto) return; minuto = mi;
      for (const [n, a] of [['liso', (h % 12 + mi / 60) / 12], ['fosco', mi / 60]]) { m(n).rotation.z = -a * Math.PI * 2; m(n).updateMatrix(); }
    },
    ambiente({ noite }) {
      const luz = m('luz'), q = VISTA[noite > 0.9 ? 'noite' : noite > 0.3 ? 'tarde' : 'dia'].map((c) => new T.Color(c)), cor = luz.geometry.attributes.color, c = new T.Color();
      if (!luz.userData.sua) { luz.userData.sua = luz.material = new T.MeshBasicMaterial({ vertexColors: true }); luz.geometry.addEventListener('dispose', () => luz.userData.sua.dispose()); } // o céu não apaga com a luz da casa
      for (const f of faixas) for (let i = 0; i < f.n; i++) { if (f.tipo === 'ceu') c.copy(q[[1, 0, 1, 0, 0, 1][i]]); else if (f.tipo === 'lua') c.copy(q[4]); else if (f.tipo === 'janela') c.copy(q[3]); else c.copy(f.cor).multiply(q[2]); cor.setXYZ(f.de + i, c.r, c.g, c.b); }
      cor.needsUpdate = true;
    },
  };
}
