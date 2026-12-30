// Negociação: conversa íntima de quem quer comprar. A balança pesa o preço (moedas) e a vontade (coração), entre duas mesas de tarot.
import { D, W } from './planta.js';
export default function negociacao(kit) {
  const { COR, T } = kit, fundo = -D, PI = Math.PI, ouro = '#e8b45c', verde = '#2f7a64', camel = '#b98544';
  const losango = (x, y, z, r, cor, o = {}) => kit.peca(new T.CircleGeometry(r, o.n || 4), { x, y, z, cor, ...o });
  // papel de parede listrado com losangos dourados, sobre lambrim de nogueira
  for (let i = 0; i < 24; i++) {
    const x = -5.75 + i * 0.5; kit.painel(x, 0.98, fundo + 0.012, 0.25, 1.88, { cor: '#83283d', seg: 2 });
    for (let j = 0; j < 4; j++) losango(x + 0.25, 1.22 + j * 0.44 + (i % 2) * 0.22, fundo + 0.014, 0.035, '#d39a5c', { s: [0.7, 1, 1] });
  }
  kit.caixa(0, 0.2, fundo + 0.03, W, 0.72, 0.05, { cor: COR.nogueira, mat: 'madeira', uv: [4, 0.4], r: 0 }); kit.caixa(0, 0.9, fundo + 0.05, W, 0.08, 0.1, { cor: '#7d4a30', mat: 'liso', r: 0.02 });
  for (let i = 0; i < 15; i++) { kit.caixa(-5.6 + i * 0.8, 0.29, fundo + 0.06, 0.62, 0.52, 0.03, { cor: '#6d4230', r: 0 }); kit.painel(-5.6 + i * 0.8, 0.36, fundo + 0.077, 0.46, 0.38, { cor: '#7d4d37' }); }

  /** Cortina com pregas, apanhada a 45 % da altura; puxa: para que lado a barra é presa. */
  const cortina = (x, y, w, h, puxa, cor) => {
    const g = new T.PlaneGeometry(1, 1, 18, 7), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getY(i) + 0.5, a = Math.exp(-(((v - 0.42) / 0.2) ** 2)) * 0.52;
      p.setXYZ(i, u * w * (1 - a) + puxa * w * a * 0.5, v * h, 0.045 * Math.sin((u + 0.5) * PI * 8) * (1 - a * 0.5) + a * 0.05);
    }
    g.computeVertexNormals(); kit.peca(g, { x, y, z: fundo + 0.2, cor });
    kit.tubo([[x + puxa * w * 0.5, y + h * 0.45, fundo + 0.12], [x + puxa * w * 0.26, y + h * 0.4, fundo + 0.33], [x + puxa * w * 0.02, y + h * 0.43, fundo + 0.2]], 0.022, { cor: ouro, mat: 'metal', lados: 5, seg: 8 });
    kit.cone(x + puxa * w * 0.3, y + h * 0.27, fundo + 0.31, 0.05, 0.2, { cor: ouro, lados: 7 });
  };
  const varao = (x, w) => { kit.cilindro(x, 2.66 - w / 2, fundo + 0.2, 0.028, w, { cor: COR.latao, mat: 'metal', rz: PI / 2, lados: 8 }); for (const d of [-1, 1]) kit.esfera(x + d * w / 2, 2.66, fundo + 0.2, 0.06, { cor: COR.latao, mat: 'metal', lados: 6 }); };
  cortina(-5.55, 0.04, 0.75, 2.64, -1, COR.garrafa); varao(-5.5, 0.9);

  /** Bergère de veludo, com a frente para +z. */
  const bergere = (x, z, ry, cor, claro) => kit.em(x, 0, z, () => {
    kit.caixa(0, 0.19, 0, 0.74, 0.17, 0.66, { cor, r: 0 }); kit.caixa(0, 0.35, 0.05, 0.56, 0.15, 0.6, { cor: claro, r: 0.06 }); kit.caixa(0, 0.185, 0.335, 0.72, 0.03, 0.02, { cor: COR.latao, mat: 'metal', r: 0 });
    kit.recorte(0, 0.34, -0.34, (s) => { for (const [a, b] of [[-0.29, 0], [-0.31, 0.7], [-0.22, 0.79], [-0.1, 0.87], [0, 0.9], [0.1, 0.87], [0.22, 0.79], [0.31, 0.7], [0.29, 0]]) s[b || a > 0 ? 'lineTo' : 'moveTo'](a, b); }, 0.12, { cor, bisel: 0.025, rx: -0.1 });
    for (const [bx, by] of [[-0.14, 0.72], [0.14, 0.72], [0, 0.86], [-0.14, 1], [0.14, 1]]) losango(bx, by, -0.188 - (by - 0.34) * 0.1, 0.022, ouro, { n: 6 });
    for (const d of [-1, 1]) {
      kit.recorte(d * 0.35 - 0.035, 0.55, -0.02, (s) => { s.moveTo(0.36, 0); for (const [a, b] of [[0.4, 0.5], [0.24, 0.53], [0.13, 0.46], [0.08, 0.32], [0.04, 0.15], [-0.06, 0]]) s.lineTo(a, b); }, 0.07, { cor, ry: PI / 2 });
      kit.caixa(d * 0.36, 0.3, 0.03, 0.12, 0.26, 0.6, { cor, r: 0 }); kit.cilindro(d * 0.37, 0.28, 0.03, 0.075, 0.62, { cor: claro, rx: PI / 2, lados: 10 }); kit.cilindro(d * 0.37, 0.58, 0.345, 0.04, 0.02, { cor: COR.latao, mat: 'metal', rx: PI / 2, lados: 8 });
      for (const f of [-0.26, 0.28]) kit.cilindro(d * 0.3, 0, f, 0.022, 0.2, { r2: 0.042, cor: COR.latao, mat: 'metal', lados: 5 });
    }
  }, ry);
  /** Mesa de tarot: toalha até o chão com barra dourada, cartas na mesa e candeeiro de vidro verde. */
  const mesinha = (x, z, n) => kit.em(x, 0, z, () => {
    kit.torno(0, 0, 0, [[0.47, 0.02], [0.43, 0.3], [0.4, 0.66], [0.38, 0.71], [0, 0.72]], { cor: '#33377a', lados: 16 }); kit.torno(0, 0, 0, [[0.477, 0.03], [0.467, 0.1]], { cor: ouro, lados: 16 }); kit.torno(0, 0, 0, [[0.43, 0.36], [0.418, 0.5], [0.408, 0.66], [0.39, 0.725], [0, 0.732]], { cor: '#454a9c', lados: 8 });
    for (let i = 0; i < 5; i++) losango(Math.sin(i * 0.6 - 1.2) * 0.45, 0.24, Math.cos(i * 0.6 - 1.2) * 0.45, 0.05, ouro, { ry: i * 0.6 - 1.2 });
    for (const [i, a] of [-0.24, 0, 0.24].entries()) kit.carta((n + i * 3) % 8, a, 0.741 - 0.11, 0.2 - Math.abs(a) * 0.35, 0.14, 0.22, { rx: -PI / 2, rz: -a });
    for (const [a, b] of [[-0.24, -0.06], [0.24, -0.06]]) { kit.caixa(a, 0.734, b, 0.13, 0.016, 0.2, { cor: COR.carta, r: 0 }); kit.caixa(a, 0.75, b, 0.105, 0.004, 0.17, { cor: COR.vinho, r: 0 }); }
    kit.carta(n, 0.02, 0.75, 0.04, 0.22, 0.38, { rx: -0.22 }); kit.caixa(0.02, 0.735, 0.1, 0.18, 0.03, 0.05, { cor: COR.latao, mat: 'metal' });
    kit.torno(0, 0.735, -0.17, [[0.12, 0], [0.12, 0.025], [0.03, 0.06], [0.022, 0.3], [0.04, 0.36], [0.02, 0.42], [0.02, 0.62]], { cor: COR.latao, mat: 'metal', lados: 12 });
    kit.torno(0, 1.27, -0.17, [[0.25, 0], [0.24, 0.05], [0.17, 0.17], [0.06, 0.23], [0, 0.24]], { cor: '#3fa67c', mat: 'luz', lados: 18 }); kit.torno(0, 1.255, -0.17, [[0.257, 0], [0.257, 0.025]], { cor: COR.latao, mat: 'metal' }); kit.esfera(0, 1.53, -0.17, 0.03, { cor: COR.latao, mat: 'metal', lados: 8 });
    kit.cilindro(0, 1.235, -0.17, 0.2, 0.02, { cor: '#ffe3a3', mat: 'luz' }); kit.lampada(0, 1.25, -0.02, { r: 0, int: 1.05, halo: 0.75 });
  });
  bergere(-4.75, -4.2, 0.75, verde, '#3d9479'); mesinha(-3.85, -4.05, 4); bergere(-2.95, -4.2, -0.75, verde, '#3d9479');
  bergere(3.18, -4.2, 0.75, camel, '#d09c58'); mesinha(4.08, -4.05, 1); bergere(4.98, -4.2, -0.75, camel, '#d09c58');

  // guitarra portuguesa entre dois pratos de faiança
  kit.em(-3.85, 1.62, fundo + 0.05, () => {
    const pera = (e) => (s) => { s.moveTo(0, 0.36 * e); s.bezierCurveTo(0.12 * e, 0.3 * e, 0.29 * e, 0.12 * e, 0.27 * e, -0.06 * e); s.bezierCurveTo(0.25 * e, -0.28 * e, -0.25 * e, -0.28 * e, -0.27 * e, -0.06 * e); s.bezierCurveTo(-0.29 * e, 0.12 * e, -0.12 * e, 0.3 * e, 0, 0.36 * e); };
    kit.recorte(0, 0, 0, pera(1.06), 0.07, { cor: COR.nogueira, mat: 'liso' }); kit.recorte(0, 0, 0.075, pera(1), 0.015, { cor: '#dda055', mat: 'liso' });
    kit.cilindro(0, 0.05, 0.1, 0.075, 0.02, { cor: '#2a1712', rx: PI / 2 }); kit.aro(0, 0.06, 0.1, 0.085, 0.012, { cor: COR.latao, mat: 'metal', lados: 12 }); kit.caixa(0, -0.13, 0.1, 0.2, 0.025, 0.02, { cor: '#2a1712' });
    kit.caixa(0, 0.2, 0.07, 0.065, 0.62, 0.05, { cor: '#3a2018', mat: 'liso' }); for (let i = 0; i < 7; i++) kit.caixa(0, 0.26 + i * 0.075, 0.1, 0.06, 0.007, 0.006, { cor: COR.latao, mat: 'metal' });
    for (const d of [-1, 0, 1]) kit.caixa(d * 0.018, -0.12, 0.113, 0.005, 0.94, 0.004, { cor: '#f3e3bd' });
    kit.recorte(0, 0.82, 0.06, (s) => { s.moveTo(-0.035, 0); s.lineTo(-0.15, 0.17); s.quadraticCurveTo(0, 0.27, 0.15, 0.17); s.lineTo(0.035, 0); }, 0.04, { cor: COR.latao, mat: 'metal' }); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.26; kit.esfera(Math.sin(a) * 0.2, 0.8 + Math.cos(a) * 0.23, 0.115, 0.016, { cor: '#fff1c9', lados: 5 }); }
  });
  for (const x of [-4.62, -3.08]) {
    const disco = (r, z, cor) => kit.cilindro(x, 2.02, fundo + z, r, 0.02, { cor, mat: 'liso', rx: PI / 2, lados: 16 });
    disco(0.26, 0.05, COR.vidrado); disco(0.225, 0.064, COR.cobalto); disco(0.195, 0.078, COR.vidrado);
    for (let i = 0; i < 6; i++) losango(x + Math.sin(i * PI / 3) * 0.1, 2.03 + Math.cos(i * PI / 3) * 0.1, fundo + 0.1, 0.07, i % 2 ? '#6f9ad6' : COR.cobalto, { rz: -i * PI / 3, s: [0.5, 1, 1] }); losango(x, 2.03, fundo + 0.105, 0.04, ouro);
  }

  // tiragem em cruz: cinco cartas grandes em moldura dourada, sobre o aparador
  kit.em(-1.4, 0, fundo, () => {
    kit.caixa(0, 0.93, 0.05, 1.56, 1.82, 0.07, { cor: COR.latao, mat: 'metal' }); kit.caixa(0, 0.985, 0.08, 1.44, 1.71, 0.05, { cor: '#8a5a2c', r: 0 }); kit.caixa(0, 1.0, 0.09, 1.4, 1.68, 0.05, { cor: '#2c1d45', r: 0 });
    for (const [n, a, b] of [[1, 0, 2.115], [0, -0.43, 1.565], [4, 0, 1.565], [2, 0.43, 1.565], [5, 0, 1.015]]) { kit.caixa(a, b, 0.12, 0.35, 0.535, 0.02, { cor: ouro, r: 0 }); kit.carta(n, a, b + 0.01, 0.135, 0.33, 0.515); }
    for (const [a, b] of [[-0.46, 2.4], [0.46, 2.4], [-0.46, 1.27], [0.46, 1.27]]) { losango(a, b, 0.12, 0.14, ouro, { s: [0.45, 1, 1] }); losango(a, b, 0.122, 0.14, ouro, { s: [1, 0.45, 1] }); }
    kit.caixa(0, 0.14, 0.3, 1.4, 0.6, 0.42, { cor: '#6b3f2a', mat: 'madeira', uv: [1, 0.5] }); kit.caixa(0, 0.74, 0.31, 1.52, 0.05, 0.5, { cor: '#eadcc0', mat: 'liso', r: 0.02 }); kit.caixa(0, 0.68, 0.31, 1.44, 0.03, 0.45, { cor: COR.latao, mat: 'metal' });
    for (const d of [-1, 0, 1]) { kit.caixa(d * 0.45, 0.2, 0.52, 0.38, 0.44, 0.025, { cor: '#8a5538', r: 0 }); losango(d * 0.45, 0.42, 0.535, 0.12, '#5a3222'); kit.esfera(d * 0.45, 0.42, 0.545, 0.025, { cor: COR.latao, mat: 'metal', lados: 7 }); }
    for (const a of [-0.62, 0.62]) for (const b of [0.15, 0.46]) kit.cilindro(a, 0, b, 0.025, 0.15, { r2: 0.05, cor: '#4a2a1c', lados: 8 });
    kit.torno(-0.5, 0.79, 0.34, [[0.07, 0], [0.13, 0.08], [0.13, 0.17], [0.06, 0.28], [0.055, 0.33], [0.085, 0.39], [0.07, 0.385]], { cor: COR.cobalto, mat: 'liso', lados: 16 }); kit.torno(-0.5, 0.79, 0.34, [[0.134, 0.1], [0.134, 0.14]], { cor: COR.vidrado, mat: 'liso', lados: 16 }); kit.tubo([[-0.44, 1.13, 0.34], [-0.33, 1.1, 0.34], [-0.33, 0.98, 0.34], [-0.38, 0.92, 0.34]], 0.016, { cor: COR.cobalto, mat: 'liso', lados: 6, seg: 9 });
    kit.cilindro(0.3, 0.79, 0.36, 0.22, 0.015, { cor: COR.latao, mat: 'metal' });
    for (const [a, b] of [[0.18, 0.32], [0.3, 0.44], [0.41, 0.33]]) { kit.torno(a, 0.805, b, [[0.045, 0], [0.008, 0.015], [0.008, 0.1], [0.05, 0.14], [0.055, 0.22]], { cor: '#dff0ee', mat: 'vidro', lados: 10 }); kit.torno(a, 0.905, b, [[0, 0], [0.044, 0.035], [0.047, 0.075], [0, 0.076]], { cor: '#a32139', mat: 'liso', lados: 10 }); }
  });

  // nicho em arco: pano de fundo escuro para a balança
  const arco = (r, y) => (s) => { s.moveTo(-r, 0); s.lineTo(-r, y); s.absarc(0, y, r, PI, 0, true); s.lineTo(r, 0); };
  kit.recorte(1.2, 0.2, fundo + 0.05, arco(0.92, 1.62), 0.06, { cor: COR.latao, mat: 'metal' }); kit.recorte(1.2, 0.2, fundo + 0.08, arco(0.87, 1.62), 0.045, { cor: '#8a3a4a' }); kit.recorte(1.2, 0.2, fundo + 0.09, arco(0.82, 1.62), 0.045, { cor: '#3a2352' });
  for (let i = 0; i < 9; i++) { const a = PI * (0.08 + i * 0.105); losango(1.2 + Math.cos(a) * 0.7, 1.82 + Math.sin(a) * 0.7, fundo + 0.14, 0.04, ouro); }
  let fiel; const bz = -4.25;
  kit.em(1.2, 0, bz, () => {
    kit.cilindro(0, 0, 0, 0.42, 0.12, { cor: '#4a2a1c', mat: 'liso', lados: 8 }); kit.cilindro(0, 0.12, 0, 0.35, 0.3, { cor: '#eadcc0', mat: 'liso', lados: 8, r2: 0.32 }); kit.cilindro(0, 0.42, 0, 0.38, 0.06, { cor: '#4a2a1c', mat: 'liso', lados: 8 });
    kit.torno(0, 0.48, 0, [[0.26, 0], [0.26, 0.05], [0.12, 0.12], [0.07, 0.22], [0.12, 0.34], [0.12, 0.42], [0.055, 0.52], [0.05, 1.2], [0.1, 1.28], [0.1, 1.33], [0.045, 1.4], [0.04, 1.8], [0.08, 1.86], [0.08, 1.92], [0, 1.96]], { cor: ouro, mat: 'metal', lados: 16 });
    kit.recorte(0, 2.56, -0.02, (s) => { s.absarc(0, 0, 0.13, 0.9, 5.38, false); s.absarc(0.07, 0, 0.105, 5, 1.28, true); }, 0.04, { cor: ouro, mat: 'metal', rz: PI / 2 });
    kit.recorte(0, 1.8, 0.07, (s) => { s.moveTo(-0.2, 0); s.absarc(0, 0, 0.2, PI, 2 * PI, false); }, 0.02, { cor: COR.creme, mat: 'liso' }); for (let i = 0; i < 7; i++) { const a = PI * (1.14 + i * 0.12); kit.caixa(Math.cos(a) * 0.165, 1.8 + Math.sin(a) * 0.165 - 0.02, 0.095, 0.012, 0.04, 0.006, { cor: COR.vinho, rz: a - PI / 2 }); }
    fiel = kit.solto(0, 2.26, 0.13, () => {
      kit.recorte(0, 0, -0.02, (s) => { s.moveTo(-0.7, 0.03); s.quadraticCurveTo(-0.35, 0.09, -0.1, 0.05); s.quadraticCurveTo(0, 0.13, 0.1, 0.05); s.quadraticCurveTo(0.35, 0.09, 0.7, 0.03); s.lineTo(0.7, -0.03); s.quadraticCurveTo(0.35, 0, 0.1, -0.05); s.lineTo(-0.1, -0.05); s.quadraticCurveTo(-0.35, 0, -0.7, -0.03); }, 0.04, { cor: ouro, mat: 'metal' });
      kit.cilindro(0, -0.03, 0.03, 0.06, 0.06, { cor: '#fbd98a', mat: 'metal', rx: PI / 2, lados: 12 }); kit.cone(0, -0.6, 0.02, 0.022, 0.56, { cor: COR.vermelho, mat: 'liso', lados: 6, rx: PI });
      for (const d of [-1, 1]) {
        const x = d * 0.68; kit.esfera(x, 0, 0, 0.05, { cor: ouro, mat: 'metal', lados: 9 }); kit.torno(x, -0.68, 0, [[0, 0], [0.16, 0.02], [0.27, 0.07], [0.31, 0.13], [0.32, 0.13], [0.3, 0.115], [0.16, 0.045], [0, 0.04]], { cor: ouro, mat: 'metal', lados: 20 });
        for (const a of [0.5, 2.6, 4.7]) kit.tubo([[x, -0.03, 0], [x + Math.cos(a) * 0.3, -0.55, Math.sin(a) * 0.3]], 0.011, { cor: ouro, mat: 'metal', seg: 1, lados: 4 });
      }
      for (const [a, b, n] of [[-0.78, 0.06, 3], [-0.64, 0.1, 5], [-0.7, -0.08, 6], [-0.55, -0.04, 2]]) for (let i = 0; i < n; i++) kit.cilindro(a + (i % 2) * 0.008, -0.62 + i * 0.032, b, 0.072, 0.026, { cor: i % 2 ? '#ffd56e' : '#f0b63c', mat: 'metal', lados: 8 });
      kit.recorte(0.68, -0.6, -0.04, (s) => { s.moveTo(0, 0); s.bezierCurveTo(-0.26, 0.17, -0.15, 0.36, 0, 0.25); s.bezierCurveTo(0.15, 0.36, 0.26, 0.17, 0, 0); }, 0.07, { cor: '#d8433a', mat: 'liso', bisel: 0.025 });
    });
  });
  for (const x of [-0.16, 2.56]) { // arandelas de dois braços
    kit.cilindro(x, 1.84, fundo + 0.05, 0.08, 0.05, { cor: COR.latao, mat: 'metal', rx: PI / 2, lados: 12 });
    for (const d of [-1, 1]) { kit.tubo([[x, 1.86, fundo + 0.06], [x + d * 0.1, 1.8, fundo + 0.2], [x + d * 0.15, 1.95, fundo + 0.22]], 0.016, { cor: COR.latao, mat: 'metal', lados: 5, seg: 5 }); kit.torno(x + d * 0.15, 1.95, fundo + 0.22, [[0.05, 0], [0.085, 0.06], [0.1, 0.18]], { cor: '#ffcf87', mat: 'luz', lados: 12 }); }
    kit.lampada(x, 2.08, fundo + 0.34, { r: 0, int: 0.85, halo: 0.6 });
  }

  // vitral da lua, entre reposteiros
  kit.em(4.08, 0.98, fundo, () => {
    const arcoG = (r, y) => (s) => { s.moveTo(-r, 0); s.lineTo(-r, y); s.absarc(0, y, r, PI, 0, true); s.lineTo(r, 0); }, cx = 0, cy = 1.02;
    kit.recorte(0, 0, 0.03, arcoG(0.68, 1), 0.08, { cor: '#6b3f2a', mat: 'liso' }); kit.recorte(0, 0.06, 0.06, arcoG(0.6, 0.94), 0.06, { cor: '#2d57a8', mat: 'luz' });
    kit.recorte(0, 0.06, 0.125, (s) => { s.moveTo(-0.6, 0); s.lineTo(-0.6, 0.2); s.quadraticCurveTo(-0.3, 0.46, 0, 0.24); s.quadraticCurveTo(0.3, 0.06, 0.6, 0.32); s.lineTo(0.6, 0); }, 0.004, { cor: '#2c7a66', mat: 'luz' });
    kit.cilindro(cx, cy - 0.005, 0.125, 0.4, 0.01, { cor: '#4a78c9', mat: 'luz', rx: PI / 2, lados: 24 }); kit.recorte(cx, cy, 0.135, (s) => { s.absarc(0, 0, 0.29, 0.75, 5.53, false); s.absarc(0.15, 0, 0.225, 5, 1.28, true); }, 0.01, { cor: '#ffdf94', mat: 'luz' });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; kit.caixa(cx + Math.cos(a) * 0.49, cy + Math.sin(a) * 0.49 - 0.09, 0.135, 0.016, 0.18, 0.012, { cor: COR.ferro, rz: a - PI / 2 }); if (i % 2 && Math.sin(a) > -0.6) losango(cx + Math.cos(a + 0.26) * 0.49, cy + Math.sin(a + 0.26) * 0.49, 0.135, 0.05, '#f2b85a', { mat: 'luz' }); }
    kit.aro(cx, cy, 0.135, 0.4, 0.014, { cor: COR.ferro, lados: 20 }); kit.caixa(0, 0.06, 0.135, 0.016, 0.56, 0.012, { cor: COR.ferro }); losango(0.17, cy + 0.02, 0.15, 0.09, '#ffdf94', { mat: 'luz' });
    kit.caixa(0, -0.05, 0.1, 1.5, 0.06, 0.18, { cor: '#7d4a30', mat: 'liso', r: 0.02 });
  });
  cortina(3.21, 0.04, 0.62, 2.64, -1, '#2a6b5c'); cortina(4.95, 0.04, 0.62, 2.64, 1, '#2a6b5c'); varao(4.08, 2.4);
  kit.caixa(5.62, 1.4, fundo + 0.05, 0.46, 0.76, 0.05, { cor: COR.latao, mat: 'metal' }); kit.carta(3, 5.62, 1.44, fundo + 0.085, 0.38, 0.68);

  for (const [d, n] of [[-1, 7], [1, 6]]) kit.em(d * 5.95, 0, -3.6, () => { kit.caixa(0, 1.3, 0, 0.56, 0.95, 0.05, { cor: COR.latao, mat: 'metal', r: 0 }); kit.carta(n, 0, 1.35, 0.036, 0.46, 0.85); }, -d * PI / 2); // cartas nas paredes do lado
  // tapete persa: moldura, medalhão e franjas
  kit.em(0, 0, -1.85, () => {
    for (const [i, [w, d, c]] of [[6.4, 2.3, '#1f3566'], [6.15, 2.05, '#c98f4e'], [6.02, 1.92, '#7a2438'], [5.5, 1.4, '#d8b27a'], [5.4, 1.3, '#27427c']].entries()) kit.caixa(0, 0.004, 0, w, 0.012 + i * 0.008, d, { cor: c, r: 0 });
    const chao = (x, z, r, cor, y, sx = 1, sz = 1) => losango(x, y, z, r, cor, { rx: -PI / 2, s: [sx, sz, 1] });
    for (let i = 0; i < 15; i++) for (const d of [-1, 1]) chao(-2.8 + i * 0.4, d * 0.83, 0.09, i % 2 ? '#e2b873' : '#3f6fb8', 0.046, 1.3); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) chao(d * 2.88, -0.48 + i * 0.32, 0.09, i % 2 ? '#e2b873' : '#3f6fb8', 0.046);
    for (const [r, c, y] of [[0.6, '#d8b27a', 0.058], [0.52, '#8f2f42', 0.068], [0.34, '#e2b873', 0.078], [0.22, '#27427c', 0.088]]) chao(0, 0, r, c, y, 1.9); for (const d of [-1, 1]) for (const [x, r, c, y] of [[1.75, 0.3, '#d8b27a', 0.058], [1.75, 0.22, '#8f2f42', 0.068], [2.4, 0.14, '#e2b873', 0.058]]) chao(d * x, 0, r, c, y, 1.3);
    for (let i = 0; i < 13; i++) for (const d of [-1, 1]) kit.caixa(d * 3.25, 0.004, -1.1 + i * 0.183, 0.12, 0.01, 0.07, { cor: '#ead9b5' });
  });
  return { tick(t) { fiel.rotation.z = Math.sin(t * 0.9) * 0.05 * (0.65 + 0.35 * Math.sin(t * 0.23)); } }; // t = 0 (pausada): pratos nivelados
}
