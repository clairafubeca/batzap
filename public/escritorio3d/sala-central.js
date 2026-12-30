// Central de envios: o correio dos morcegos. Cada mesa tem um mostrador de latão com o progresso do funil; a luz da mensagem sobe pelo tubo até a máquina da lua.
import { D, W, PE, MESAS } from './planta.js';
import { enxuta } from './sala-espera.js';
const GOMOS = 24, RAIO = 0.188;
const FRONTEIRA = [[-8.87, 41.87], [-8.65, 42.05], [-8.2, 42.15], [-8.17, 41.82], [-7.9, 41.9], [-7.2, 41.88], [-6.95, 41.96], [-6.6, 41.95], [-6.55, 41.68], [-6.19, 41.58], [-6.48, 41.3], [-6.93, 41.03], [-6.8, 40.85], [-6.85, 40.3], [-7.03, 40.18], [-6.87, 40], [-7.02, 39.67], [-7.53, 39.66], [-7.3, 39.45], [-7.25, 39.2], [-6.97, 39.02], [-7.03, 38.85], [-7.3, 38.45], [-7.1, 38.2], [-6.95, 38.2], [-7.05, 38], [-7.5, 37.55], [-7.4, 37.18],
  [-7.9, 36.97], [-8.3, 37.08], [-8.67, 37.08], [-8.99, 37.02], [-8.8, 37.4], [-8.8, 37.9], [-8.78, 38.35], [-8.9, 38.48], [-9.2, 38.41], [-9.22, 38.65], [-9.48, 38.7], [-9.4, 39], [-9.36, 39.35], [-9.08, 39.6], [-8.9, 40.1], [-8.75, 40.6], [-8.65, 41], [-8.78, 41.4]];
const CIDADES = [[-9.14, 38.72], [-8.61, 41.15], [-8.41, 40.2], [-8.42, 41.55], [-7.93, 37.02], [-7.9, 38.57], [-8.65, 40.64], [-7.91, 40.66], [-8.8, 39.74], [-6.76, 41.8], [-7.49, 39.82], [-7.86, 38.01], [-7.74, 41.3], [-8.68, 39.23], [-7.43, 39.29]]; // a primeira é Lisboa

export default function central(kit, P) {
  const { T, COR, sorte } = kit, { rolo, bloco, anel } = enxuta(kit), fundo = -D, mesas = Array.from({ length: MESAS }, (_, i) => P.mesa(i).x - P.salas.central.x), mz = P.mesa(0).z;
  const latao = { cor: COR.latao, mat: 'metal' }, cobre = { cor: '#c97a4a', mat: 'metal' }, ferro = { cor: COR.ferro, mat: 'metal' }, nog = { cor: COR.nogueira, mat: 'liso' }, mogno = { cor: '#7d4630', mat: 'liso' };
  const chao = (geo, y, z, cor, o = {}) => kit.peca(geo, { cor, rx: -Math.PI / 2, y, z, ...o }), disco = (x, y, z, r, n, o) => kit.peca(new T.CircleGeometry(r, n), { x, y, z, ...o });

  /* ---------- parede: céu com constelações em cima, lambrim de nogueira embaixo; tapete com a rosa dos ventos ---------- */
  kit.painel(0, 0.2, fundo + 0.03, W, 0.92, { cor: '#4a2c22', seg: 2 }); for (let i = 0; i < 12; i++) bloco(-5.5 + i, 0.3, fundo + 0.045, 0.84, 0.68, 0.03, { cor: '#643c2b', r: 0 });
  for (let i = 0; i < 6; i++) { bloco(-5 + i * 2, 1.1, fundo + 0.06, 2, 0.06, 0.12, { ...mogno, r: 0.015 }); bloco(-5 + i * 2, 1.065, fundo + 0.05, 2, 0.022, 0.07, latao); }
  for (let i = 0; i < 32; i++) disco(-5.8 + i * 0.37, 1.25 + sorte(i * 3) * 1.5, fundo + 0.014, 0.014 + sorte(i) * 0.02, 4, { cor: i % 3 ? '#e8c987' : '#cfe0ff', rz: 0 });
  for (const [w, d, y, cor] of [[9.6, 1.94, 0.012, '#c99a50'], [9.46, 1.8, 0.022, '#22386f'], [9.2, 1.54, 0.032, '#c99a50'], [9.16, 1.5, 0.042, '#2c4a8c']]) chao(new T.PlaneGeometry(w, d, 12, 2), y, -1.36, cor);
  chao(new T.CircleGeometry(0.72, 28), 0.052, -1.36, '#c99a50'); chao(new T.CircleGeometry(0.68, 28), 0.062, -1.36, '#1d2f60');
  for (const [r, l, y, cores, giro] of [[0.46, 0.11, 0.072, ['#8fb0dc', '#6d92c6'], Math.PI / 4], [0.66, 0.14, 0.082, ['#f3dfae', '#c4703f'], 0]]) for (let i = 0; i < 4; i++) for (const d of [0, 1]) { const s = new T.Shape(); s.moveTo(0, 0); if (d) { s.lineTo(0, r); s.lineTo(-l, l); } else { s.lineTo(l, l); s.lineTo(0, r); } chao(new T.ShapeGeometry(s), y, -1.36, cores[d], { rz: giro + i * Math.PI / 2 }); }
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { chao(new T.CircleGeometry(0.24, 4), 0.052, -1.36, '#e0b56a', { x: d * (1.4 + i * 0.95), s: [1, 1.5, 1] }); chao(new T.CircleGeometry(0.15, 4), 0.062, -1.36, '#1d2f60', { x: d * (1.4 + i * 0.95), s: [1, 1.5, 1] }); }

  /* ---------- as cinco mesas ---------- */
  const bx = -0.36, by = 1.09, tubo = 0.54, colY = 2.56, parede = fundo + 0.24, maq = 1.38;
  mesas.forEach((x, i) => kit.em(x, 0, mz, () => {
    for (const d of [-1, 1]) {
      bloco(d * 0.41, 0, 0, 0.41, 0.07, 0.64, { cor: '#3c2219', r: 0 }); bloco(d * 0.41, 0.07, 0, 0.42, 0.59, 0.66, nog);
      for (let j = 0; j < 3; j++) { bloco(d * 0.41, 0.1 + j * 0.185, 0.335, 0.35, 0.165, 0.024, { cor: '#8a5036', mat: 'liso' }); disco(d * 0.41, 0.183 + j * 0.185, 0.36, 0.02, 7, latao); }
    }
    bloco(0, 0.2, 0.12, 0.42, 0.46, 0.03, mogno); kit.recorte(0, 0.43, 0.137, (s) => { s.absarc(0, 0, 0.1, 0.6, 5.68, false); s.absarc(0.055, 0, 0.082, 5.3, 0.98, true); }, 0.012, latao);
    bloco(0, 0.655, 0, 1.3, 0.065, 0.76, { ...mogno, r: 0.018 }); bloco(0, 0.668, 0.372, 1.2, 0.026, 0.02, latao); kit.peca(new T.PlaneGeometry(1.08, 0.56, 3, 2), { cor: '#24406f', rx: -Math.PI / 2, y: 0.7215, z: 0.03 });
    // mostrador redondo
    kit.torno(bx, 0.72, 0.02, [[0.15, 0], [0.14, 0.03], [0.045, 0.06], [0.045, 0.12]], { ...latao, lados: 10 }); rolo(bx, by - 0.09, 0.02, 0.235, 0.18, { ...latao, rx: Math.PI / 2, r2: 0.275, lados: 16 });
    kit.peca(new T.TorusGeometry(0.255, 0.024, 3, 22), { ...latao, x: bx, y: by, z: 0.115 }); disco(bx, by, 0.118, 0.245, 26, { cor: '#0b1430', mat: 'liso' }); for (let j = 0; j < 4; j++) disco(bx + Math.cos(j * 1.571 + 0.785) * 0.258, by + Math.sin(j * 1.571 + 0.785) * 0.258, 0.141, 0.012, 6, cobre);
    // candeeirinho de vidro verde
    kit.torno(0.34, 0.72, 0.02, [[0.085, 0], [0.014, 0.035], [0.012, 0.27]], { ...latao, lados: 7 }); rolo(0.34, 0.985 - 0.125, 0.05, 0.062, 0.25, { cor: '#2f8a66', mat: 'liso', rz: Math.PI / 2, lados: 12 }); bloco(0.34, 0.918, 0.05, 0.22, 0.014, 0.09, { cor: '#ffe3a6', mat: 'luz' });
    kit.painel(0.34, 0.68, 0.16, 0.44, 0.44, { mat: 'halo', cor: COR.vela, forca: 0.3 });
    // cartas lacradas, carimbo e almofada de tinta
    for (let j = 0; j < 3; j++) bloco(0.06 + j * 0.01, 0.722 + j * 0.014, 0.2, 0.26, 0.012, 0.18, { cor: j % 2 ? '#d8c9a6' : '#f2e6c8', ry: (sorte(i * 5 + j) - 0.5) * 0.5 }); disco(0.08, 0.765, 0.2, 0.026, 8, { cor: COR.vermelho, mat: 'liso', rx: -Math.PI / 2 });
    kit.torno(0.56, 0.72, 0.24, [[0.042, 0], [0.042, 0.03], [0.014, 0.045], [0.03, 0.1], [0, 0.13]], { cor: i % 2 ? COR.vinho : '#2a1a14', mat: 'liso', lados: 6 }); bloco(0.42, 0.72, 0.27, 0.12, 0.018, 0.09, { cor: '#2a2f45' }); bloco(0.42, 0.732, 0.27, 0.095, 0.01, 0.065, { cor: COR.vermelho });
    // banquinho do carteiro
    kit.torno(0, 0, -0.6, [[0.17, 0], [0.035, 0.07], [0.03, 0.4], [0.13, 0.44]], { ...ferro, lados: 8 }); kit.torno(0, 0.43, -0.6, [[0.17, 0], [0.195, 0.03], [0.17, 0.065], [0, 0.07]], { cor: COR.vinho, lados: 10 });
    // tubo pneumático
    const zp = parede - mz; kit.tubo([[tubo, 0.72, -0.26], [tubo, 1.02, -0.28], [tubo, 1.2, -0.5], [tubo, 1.28, -0.95], [tubo, 1.42, zp - 0.06], [tubo, 1.66, zp], [tubo, 2.5, zp]], 0.05, { ...latao, lados: 6, seg: 14 });
    kit.torno(tubo, 0.72, -0.26, [[0.095, 0], [0.095, 0.03], [0.062, 0.06]], { ...cobre, lados: 8 }); for (const y of [1.66, 2.2]) rolo(tubo, y, zp, 0.078, 0.06, { ...cobre, lados: 8 }); rolo(tubo, 1.7, zp, 0.07, 0.5, { mat: 'vidro', cor: '#cfe6ff', lados: 12 });
    // poleiro para quando o PC perde o sinal
    for (const d of [-1, 1]) { rolo(d * 0.2, 2.75, -0.6, 0.008, PE - 2.75, { ...latao, lados: 3 }); kit.esfera(d * 0.27, 2.75, -0.6, 0.026, { ...latao, lados: 5 }); } rolo(0, 2.75 - 0.26, -0.6, 0.014, 0.52, { ...latao, rz: Math.PI / 2, lados: 6 });
  }));

  /* ---------- coletor e máquina da lua ---------- */
  rolo((mesas[0] + mesas[4]) / 2 + tubo, colY - 4.6, parede, 0.085, 9.2, { ...latao, rz: Math.PI / 2, lados: 10 }); for (const x of mesas) { rolo(x + tubo, colY - 0.13, parede, 0.115, 0.26, { ...cobre, rz: Math.PI / 2, lados: 10 }); rolo(x + tubo, colY - 0.17, parede, 0.08, 0.08, { ...cobre, lados: 8 }); }
  for (const x of [mesas[0] + tubo - 0.12, mesas[4] + tubo + 0.12]) kit.esfera(x, colY, parede, 0.1, { ...cobre, lados: 8 });
  kit.em(maq, 0, fundo + 0.36, () => {
    kit.torno(0, 1.16, 0, [[0.05, 0], [0.16, 0.05], [0.3, 0.22], [0.36, 0.3], [0.36, 0.38], [0.34, 0.4], [0.34, 1.1], [0.36, 1.12], [0.36, 1.2], [0.26, 1.34], [0.13, 1.44]], { ...cobre, lados: 16 }); for (const y of [1.54, 2.28]) kit.peca(new T.TorusGeometry(0.352, 0.024, 4, 18), { ...latao, rx: Math.PI / 2, y }); 
    rolo(0, 1.93 - 0.03, 0.31, 0.285, 0.06, { ...latao, rx: Math.PI / 2, lados: 28 }); disco(0, 1.93, 0.345, 0.25, 28, { cor: '#101c42', mat: 'liso' }); for (let i = 0; i < 12; i++) disco(Math.cos(i * 0.5236) * 0.267, 1.93 + Math.sin(i * 0.5236) * 0.267, 0.346, 0.009, 5, cobre);
    for (const d of [-1, 1]) { kit.tubo([[d * 0.3, 1.42, 0.1], [d * 0.46, 1.42, 0.12], [d * 0.48, 1.6, 0.12]], 0.022, { ...latao, lados: 5, seg: 5 }); rolo(d * 0.48, 1.66, 0.12, 0.105, 0.06, { ...latao, rx: Math.PI / 2, lados: 12 }); disco(d * 0.48, 1.69, 0.155, 0.085, 12, { cor: '#f6ecd2' }); kit.peca(new T.PlaneGeometry(0.01, 0.07), { cor: COR.vermelho, x: d * 0.48 + 0.014, y: 1.71, z: 0.16, rz: -d * 0.6 }); }
    bloco(0, 1.2, 0.24, 0.34, 0.12, 0.12, latao); bloco(0, 1.235, 0.3, 0.26, 0.04, 0.02, { cor: '#17131c' }); kit.painel(0.03, 1.13, 0.318, 0.2, 0.12, { cor: '#f7ecd0', rx: 0.25, rz: 0.1 }); disco(0.03, 1.19, 0.33, 0.022, 7, { cor: COR.vermelho, rx: 0.25 });
  });

  /* ---------- mapa de Portugal em relevo ---------- */
  kit.em(-0.28, 1.2, fundo + 0.05, () => {
    const e = 0.198, X = (lo) => (lo + 7.95) * 0.7705 * e, Y = (la) => (la - 36.8) * e + 0.075;
    bloco(0, -0.03, 0, 1.0, 1.24, 0.06, { ...latao, r: 0.018 }); bloco(0, 0.02, 0.014, 0.9, 1.14, 0.06, { cor: '#1f5c92', mat: 'liso', r: 0 });
    for (let i = 0; i < 5; i++) kit.tubo([[-0.42, 0.18 + i * 0.2, 0.048], [-0.385, 0.2 + i * 0.2, 0.048], [-0.35, 0.18 + i * 0.2, 0.048], [-0.315, 0.2 + i * 0.2, 0.048]], 0.005, { cor: '#8fc0e2', lados: 3, seg: 8 });
    kit.recorte(0, 0, 0.044, (s) => { const espanha = [...FRONTEIRA.slice(2, 28)].reverse(); s.moveTo(0.45, 0.02); s.lineTo(0.45, 1.16); s.lineTo(X(-8.2), 1.16); for (const [a, b] of espanha.slice().reverse()) s.lineTo(X(a), Y(b)); s.lineTo(X(-7.1), 0.13); s.lineTo(X(-6.4), 0.02); }, 0.008, { cor: '#7c6a4c' });
    kit.recorte(0, 0, 0.044, (s) => FRONTEIRA.forEach(([a, b], i) => (i ? s.lineTo(X(a), Y(b)) : s.moveTo(X(a), Y(b)))), 0.034, { cor: '#4f7f55', mat: 'liso' });
    for (const [a, b, r] of [[-7.6, 40.33, 0.05], [-7.85, 40.12, 0.036], [-7.95, 41.65, 0.04], [-7.2, 41.4, 0.034], [-8.55, 37.32, 0.03], [-7.35, 38.95, 0.026]]) kit.cone(X(a), Y(b) - 0.018, 0.078 + 0.018, r, 0.036, { cor: '#86a765', rx: Math.PI / 2, lados: 6 });
    CIDADES.forEach(([a, b], i) => { disco(X(a), Y(b), 0.112, i ? 0.016 : 0.028, i ? 5 : 10, { cor: i ? '#ffd873' : '#fff6d6', mat: 'luz' }); if (i && i < 6) kit.tubo([[X(CIDADES[0][0]), Y(CIDADES[0][1]), 0.106], [X(a), Y(b), 0.106]], 0.0035, { cor: COR.vermelho, lados: 3, seg: 1 }); });
    kit.painel(X(-9.14), Y(38.72) - 0.13, 0.13, 0.26, 0.26, { mat: 'halo', cor: COR.vela, forca: 0.6 });
  });

  /* ---------- armário de gavetinhas ---------- */
  kit.em(-4.98, 0, fundo + 0.24, () => {
    bloco(0, 0, 0, 1.72, 0.12, 0.44, { cor: '#3c2219' }); bloco(0, 0.12, -0.02, 1.66, 2.12, 0.38, nog); bloco(0, 2.24, 0, 1.8, 0.07, 0.48, mogno); bloco(0, 2.3, 0, 1.68, 0.035, 0.42, latao);
    for (let l = 0; l < 9; l++) for (let c = 0; c < 6; c++) { const x = -0.665 + c * 0.266, y = 0.16 + l * 0.229, sai = (l === 6 && c === 3) || (l === 7 && c === 1) ? 0.13 : 0; bloco(x, y, 0.17 + sai / 2, 0.24, 0.205, 0.03 + sai, { cor: ['#8a5036', '#9a5f3f', '#7d4630'][Math.floor(sorte(l * 7 + c) * 3)], mat: 'liso', r: 0 }); kit.painel(x, y + 0.115, 0.188 + sai, 0.12, 0.05, { cor: '#f0dfb4' }); disco(x, y + 0.065, 0.194 + sai, 0.019, 6, latao); if (sai) for (let k = 0; k < 2; k++) kit.painel(x - 0.03 + k * 0.05, y + 0.13, 0.215 + k * 0.05, 0.16, 0.15, { cor: k ? '#f6ecd2' : '#dcc896', rz: 0.12 - k * 0.2 }); }
  });
  /* ---------- escaninho de cartas ---------- */
  kit.em(-2.86, 1.3, fundo + 0.17, () => {
    bloco(0, -0.03, -0.13, 1.56, 1.02, 0.03, { cor: '#2c1912', r: 0 }); for (let c = 0; c <= 5; c++) bloco(-0.76 + c * 0.304, -0.03, 0, 0.03, 1.02, 0.28, mogno); for (let l = 0; l <= 3; l++) bloco(0, -0.03 + l * 0.33, 0.004, 1.56, 0.032, 0.29, mogno); bloco(0, 0.99, 0.01, 1.66, 0.05, 0.34, { ...nog });
    for (let l = 0; l < 3; l++) for (let c = 0; c < 5; c++) { const n = Math.floor(sorte(l * 5 + c + 40) * 4); for (let k = 0; k < n; k++) { const x = -0.608 + c * 0.304 + (k - 1) * 0.02, z = -0.06 + k * 0.05, gira = (sorte(l * 31 + c * 7 + k) - 0.5) * 0.3; kit.painel(x, 0.01 + l * 0.33, z, 0.22, 0.15 + k * 0.012, { cor: ['#e6d6ae', '#cdb98c', '#9fb4d4'][k], rz: gira }); if (k === n - 1) disco(x, 0.085 + l * 0.33, z + 0.006, 0.024, 7, { cor: l % 2 ? '#c08a3a' : COR.vermelho, mat: 'liso' }); } }
  });
  for (const [x, s, cor] of [[-3.3, 1, '#b79a6a'], [-2.6, 0.85, '#a58758']]) { kit.torno(x, 0, -4.5, [[0.2 * s, 0], [0.3 * s, 0.12 * s], [0.29 * s, 0.6 * s], [0.13 * s, 0.86 * s], [0.18 * s, 1 * s], [0.12 * s, 0.98 * s]], { cor, lados: 10 }); anel(x, 0.86 * s, -4.5, 0.135 * s, 0.018, { cor: COR.vinho, rx: Math.PI / 2, lados: 10 }); }

  /* ---------- carta do Mago, carimbos, encomendas e marco do correio ---------- */
  bloco(-1.24, 1.42, fundo + 0.05, 0.58, 0.92, 0.06, { ...nog }); bloco(-1.24, 1.45, fundo + 0.056, 0.52, 0.86, 0.06, latao); kit.carta(7, -1.24, 1.49, fundo + 0.095, 0.44, 0.78);
  kit.em(2.35, 1.5, fundo + 0.05, () => { bloco(0, 0, 0, 0.6, 0.84, 0.04, { cor: '#6d3c29', mat: 'liso' }); for (const y of [0.1, 0.46]) { bloco(0, y, 0.09, 0.56, 0.03, 0.16, latao); for (let i = 0; i < 4; i++) { const x = -0.2 + i * 0.133; if (y < 0.3) kit.torno(x, y + 0.03, 0.09, [[0.045, 0], [0.045, 0.04], [0.016, 0.06], [0.016, 0.12], [0.036, 0.16], [0, 0.2]], { cor: ['#2a1a14', COR.vinho, '#8a5036', COR.garrafa][i], mat: 'liso', lados: 6 }); else rolo(x, y + 0.03, 0.09, 0.024, 0.2 + sorte(i) * 0.08, { cor: [COR.vermelho, '#c08a3a', '#2d5aa8', COR.vermelho][i], mat: 'liso', lados: 6 }); } } });
  kit.em(3.9, 0, fundo + 0.24, () => {
    for (const y of [1.3, 1.88]) { bloco(0, y, 0, 1.86, 0.05, 0.42, nog); bloco(0, y + 0.012, 0.212, 1.84, 0.024, 0.012, latao); for (const d of [-0.8, 0, 0.8]) kit.tubo([[d, y - 0.2, -0.21], [d, y - 0.04, -0.14], [d, y - 0.01, 0.12]], 0.015, { ...latao, lados: 3, seg: 4 }); }
    const kraft = ['#b98a5a', '#a4754a', '#6c84ac', '#c89f6c', '#8f3a45']; let k = 0;
    const pacote = (x, y, w, h, d) => { const cor = kraft[k++ % 5], z = 0.02; bloco(x, y, z, w, h, d, { cor, r: 0 }); const f = z + d / 2 + 0.004; kit.painel(x + w * 0.12, y, f, 0.016, h, { cor: '#f1e2bd' }); kit.painel(x, y + h * 0.45, f + 0.001, w, 0.016, { cor: '#f1e2bd' }); disco(x + w * 0.12, y + h * 0.45 + 0.008, f + 0.006, 0.032, 8, { cor: COR.vermelho, mat: 'liso' }); };
    pacote(-0.7, 1.35, 0.36, 0.26, 0.3); pacote(-0.72, 1.61, 0.26, 0.15, 0.24); pacote(-0.32, 1.35, 0.28, 0.36, 0.28); pacote(0.72, 1.35, 0.34, 0.22, 0.3); pacote(0.7, 1.57, 0.24, 0.17, 0.22); pacote(-0.6, 1.93, 0.44, 0.24, 0.3); pacote(-0.12, 1.93, 0.3, 0.32, 0.28); pacote(0.28, 1.93, 0.34, 0.2, 0.3); pacote(0.74, 1.93, 0.28, 0.28, 0.26); pacote(0.3, 2.13, 0.22, 0.12, 0.2);
    kit.torno(0.2, 1.35, 0.02, [[0.15, 0], [0.13, 0.03], [0.025, 0.06], [0.02, 0.32], [0.035, 0.34], [0, 0.37]], { ...latao, lados: 10 }); kit.tubo([[-0.02, 1.6, 0.02], [0.2, 1.67, 0.02], [0.42, 1.63, 0.02]], 0.012, { ...latao, lados: 5, seg: 4 }); for (const [x, y] of [[-0.02, 1.47], [0.42, 1.5]]) { kit.torno(x, y, 0.02, [[0.02, 0], [0.095, 0.03]], { ...latao, lados: 12 }); for (const d of [-1, 1]) kit.tubo([[x, y + 0.13, 0.02], [x + d * 0.085, y + 0.03, 0.02]], 0.004, { ...latao, lados: 3, seg: 1 }); } // balança
  });
  kit.em(5.5, 0, -4.4, () => { // marco do correio português
    const verm = { cor: '#b52c28', mat: 'liso', lados: 14 }; rolo(0, 0, 0, 0.29, 0.14, { cor: '#1f2230', mat: 'liso', lados: 18 }); rolo(0, 0.14, 0, 0.245, 1.12, verm); kit.torno(0, 1.26, 0, [[0.29, 0], [0.3, 0.05], [0.27, 0.09], [0.24, 0.16], [0.12, 0.25], [0.03, 0.28], [0.03, 0.33], [0, 0.35]], verm); for (const y of [0.16, 1.2]) anel(0, y + 0.02, 0, 0.25, 0.022, { cor: '#8e1f1e', mat: 'liso', rx: Math.PI / 2, lados: 16 });
    bloco(0, 1.02, 0.235, 0.27, 0.05, 0.04, { cor: '#17131c' }); bloco(0, 1.07, 0.24, 0.31, 0.022, 0.07, verm); bloco(0, 0.5, 0.232, 0.25, 0.38, 0.03, { cor: '#9c2422', mat: 'liso', r: 0.01 }); kit.painel(0, 0.74, 0.252, 0.15, 0.1, { cor: '#f6ecd2' }); disco(0.09, 0.6, 0.255, 0.015, 7, latao);
  });
  bloco(5.5, 1.78, fundo + 0.05, 0.46, 0.7, 0.05, latao); kit.carta(5, 5.5, 1.82, fundo + 0.085, 0.36, 0.62);

  /* ---------- luzes: candeeiros de oficina e a lua da máquina ---------- */
  for (const x of mesas.slice(0, 4).map((x) => x + tubo)) { // na frente das juntas dos tubos, para não tapar mapa nem lua
    rolo(x, 2.6, -2.55, 0.008, PE - 2.6, { ...ferro, lados: 5 }); kit.torno(x, 2.44, -2.55, [[0.225, 0], [0.2, 0.05], [0.075, 0.13], [0.035, 0.17], [0.03, 0.2]], { cor: '#246650', mat: 'liso', lados: 12 }); anel(x, 2.44, -2.55, 0.225, 0.012, { ...latao, rx: Math.PI / 2, lados: 12 }); kit.esfera(x, 2.42, -2.55, 0.06, { cor: '#ffe9bf', mat: 'luz', lados: 7 }); kit.lampada(x, 2.42, -2.55, { r: 0, cor: '#ffd9a0', int: 1.25, halo: 0.42, alcance: 4.2, brilho: 0.4 }); }
  kit.lampada(maq, 1.93, fundo + 0.95, { r: 0, cor: '#a9c8ff', int: 1.3, halo: 0.5, alcance: 4, brilho: 0.25 });

  /* ---------- tudo que acende com os envios: uma peça só, pintada por faixas de vértices ---------- */
  const faixa = {}; let nv = 0;
  const vivo = kit.solto(0, 0, 0, () => {
    const poe = (nome, geo, o) => { const n = geo.index ? geo.index.count : geo.attributes.position.count; faixa[nome] = [nv, n]; nv += n; kit.peca(geo, { mat: 'luz', cor: '#1b2a4e', ...o }); }, z = mz + 0.13, tri = (a) => { const s = new T.Shape(); a.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new T.ShapeGeometry(s); };
    mesas.forEach((x, i) => {
      for (let j = 0; j < GOMOS; j++) { const a = (j + 0.5) / GOMOS * Math.PI * 2, d = Math.PI / GOMOS * 0.8, p = (r, q) => [Math.sin(q) * r, Math.cos(q) * r]; poe(`g${i}.${j}`, tri([p(RAIO - 0.036, a - d), p(RAIO - 0.036, a + d), p(RAIO + 0.036, a + d), p(RAIO + 0.036, a - d)].reverse()), { x: x + bx, y: by, z }); }
      poe(`c${i}`, new T.PlaneGeometry(0.17, 0.115), { x: x + bx, y: by, z }); poe(`a${i}`, tri([[-0.085, 0.0575], [0, -0.012], [0.085, 0.0575]]), { x: x + bx, y: by, z: z + 0.004 });
      for (let k = 0; k < 4; k++) poe(`t${i}.${k}`, new T.PlaneGeometry(0.062, 0.085), { x: x + tubo, y: 1.775 + k * 0.12, z: parede + 0.053 });
    });
    for (let m = 0; m < 20; m++) poe(`l${m}`, new T.PlaneGeometry(0.12, 0.06), { x: xl(m), y: colY, z: parede + 0.09 });
    const s = new T.Shape(); s.absarc(0, 0, 0.16, 0.6, 5.68, false); s.absarc(0.09, 0, 0.13, 5.3, 0.98, true); poe('lua', new T.ShapeGeometry(s, 10), { x: maq - 0.03, y: 1.93, z: fundo + 0.36 + 0.352 });
  });
  function xl(m) { return mesas[0] + tubo + 0.225 + m * 0.4505; }
  const TOM = Object.fromEntries(Object.entries({ apagado: '#1b2a4e', carta: '#2b3f70', trilho: '#1c4676', azul: '#8adcff', claro: '#dcf4ff', brasa: '#6b1f1e', vermelho: '#ff4a38', rosado: '#ff9a86', vidro: '#23365f', lua: '#8fa6d8', luaCheia: '#fff1c4' }).map(([k, c]) => [k, new T.Color(c)]));
  let jobs = [], passo = -1;
  const pinta = (nome, tom) => { const [de, n] = faixa[nome], a = vivo.children[0].geometry.attributes.color, c = TOM[tom]; for (let i = de; i < de + n; i++) a.setXYZ(i, c.r, c.g, c.b); a.needsUpdate = true; };
  const anda = (j) => !!j && j.state === 'running' && !j.wait, feitos = (j) => (j && j.total > 0 ? Math.min(GOMOS, Math.max(j.done > 0 ? 1 : 0, Math.round(j.done / j.total * GOMOS))) : 0);
  /** A luz sobe pelos tubos e corre pelo coletor até a máquina; o gomo seguinte do mostrador pisca devagar. */
  function corre() {
    mesas.forEach((x, i) => { const j = jobs[i], n = feitos(j); for (let k = 0; k < 4; k++) pinta(`t${i}.${k}`, anda(j) ? ((passo - k) % 4 ? 'trilho' : 'claro') : 'vidro'); if (anda(j) && n < GOMOS) pinta(`g${i}.${n}`, passo % 6 < 3 ? 'azul' : 'trilho'); });
    for (let m = 0; m < 20; m++) { const x = xl(m), passa = mesas.some((q, i) => anda(jobs[i]) && (q + tubo - x) * (x - maq) > 0), d = Math.round(Math.abs(x - maq) / 0.45); pinta(`l${m}`, passa ? ((passo + d) % 4 ? 'trilho' : 'claro') : 'vidro'); }
  }
  return {
    aplica(M) {
      jobs = (M.jobs || []).slice(0, MESAS);
      for (let i = 0; i < MESAS; i++) {
        const j = jobs[i], ruim = j && j.state === 'error', n = feitos(j);
        for (let k = 0; k < GOMOS; k++) pinta(`g${i}.${k}`, !j ? 'apagado' : k < n ? (ruim ? 'vermelho' : 'azul') : ruim ? 'brasa' : 'trilho');
        pinta(`c${i}`, !j ? 'carta' : ruim ? 'vermelho' : 'azul'); pinta(`a${i}`, !j ? 'trilho' : ruim ? 'rosado' : 'claro');
      }
      pinta('lua', jobs.some(anda) ? 'luaCheia' : 'lua'); corre();
    },
    tick(t) { const p = Math.floor(t * 5); if (p !== passo) { passo = p; if (jobs.some(anda)) corre(); } },
  };
}
