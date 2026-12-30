// Atendimento: central telefônica na portaria de um hotel antigo. A luz do quadro pisca e a sineta toca quando alguém espera por você.
import { D, W } from './planta.js';
export default function atendimento(kit) {
  const { COR, T } = kit, fundo = -D, PI = Math.PI, marinho = '#22406f', ouro = '#e8b45c';
  const losango = (x, y, z, r, cor, o = {}) => kit.peca(new T.CircleGeometry(r, o.n || 4), { x, y, z, cor, ...o });
  const disco = (x, y, z, r, prof, cor, o = {}) => kit.cilindro(x, y - prof / 2, z, r, prof, { cor, rx: PI / 2, ...o });
  // apainelado azul-marinho e papel com estrelas miúdas
  kit.caixa(0, 0.2, fundo + 0.03, W, 0.74, 0.05, { cor: '#1d3763', mat: 'liso', r: 0 }); kit.caixa(0, 0.92, fundo + 0.05, W, 0.08, 0.1, { cor: COR.latao, mat: 'metal', r: 0.02 });
  for (let i = 0; i < 15; i++) { kit.caixa(-5.6 + i * 0.8, 0.29, fundo + 0.06, 0.64, 0.54, 0.03, { cor: marinho, mat: 'liso', r: 0 }); kit.painel(-5.6 + i * 0.8, 0.36, fundo + 0.077, 0.48, 0.4, { cor: '#2b4d84', mat: 'liso' }); }
  for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) for (const s of [[0.4, 1, 1], [1, 0.4, 1]]) losango(-5.7 + i * 0.6, 1.25 + j * 0.56 + (i % 2) * 0.28, fundo + 0.012 + s[0] * 0.003, 0.045, '#79a9d6', { s });

  // biombo de três folhas: carta em cima, azulejo embaixo
  for (const [i, n] of [1, 0, 2].entries()) kit.em(-5.25 + i * 0.52, 0, -4.35, () => {
    kit.caixa(0, 0.08, 0, 0.58, 1.86, 0.05, { cor: '#7a4a30', mat: 'liso' }); kit.recorte(0, 1.94, -0.025, (s) => { s.moveTo(-0.29, 0); s.quadraticCurveTo(-0.16, 0.02, 0, 0.17); s.quadraticCurveTo(0.16, 0.02, 0.29, 0); }, 0.05, { cor: '#7a4a30', mat: 'liso' }); kit.esfera(0, 2.12, 0, 0.035, { cor: COR.latao, mat: 'metal', lados: 6 });
    kit.caixa(0, 1.07, 0.03, 0.48, 0.82, 0.015, { cor: COR.latao, mat: 'metal' }); kit.carta(n, 0, 1.09, 0.042, 0.44, 0.78); kit.caixa(0, 0.2, 0.03, 0.48, 0.78, 0.015, { cor: COR.latao, mat: 'metal' }); kit.painel(0, 0.22, 0.042, 0.44, 0.74, { mat: 'azulejo', uv: [0.5, 0.85] });
    for (const d of [-0.22, 0.22]) kit.cilindro(d, 0, 0, 0.025, 0.09, { cor: COR.latao, mat: 'metal', lados: 6 });
  }, i % 2 ? -0.45 : 0.45);

  // palmeira em vaso de faiança sobre banqueta
  kit.em(-3.35, 0, -4.4, () => {
    kit.cilindro(0, 0.26, 0, 0.27, 0.05, { cor: COR.nogueira, mat: 'liso' }); for (let i = 0; i < 3; i++) kit.cilindro(Math.sin(i * 2.1 + 0.5) * 0.18, 0, Math.cos(i * 2.1 + 0.5) * 0.18, 0.02, 0.27, { r2: 0.035, cor: COR.nogueira, mat: 'liso', lados: 5 });
    kit.torno(0, 0.31, 0, [[0.14, 0], [0.22, 0.12], [0.24, 0.26], [0.2, 0.36], [0.24, 0.4], [0.21, 0.4], [0.17, 0.34], [0, 0.34]], { cor: COR.vidrado, mat: 'liso' }); kit.torno(0, 0.31, 0, [[0.226, 0.12], [0.243, 0.17], [0.246, 0.22]], { cor: COR.cobalto, mat: 'liso' });
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, inc = 0.15 + (i % 5) * 0.2, c = 0.95 - (i % 5) * 0.09, g = new T.PlaneGeometry(0.18, c, 2, 4), p = g.attributes.position; // folha dobrada na nervura e caída na ponta
      for (let k = 0; k < p.count; k++) { const v = p.getY(k) / c + 0.5, u = p.getX(k); p.setXYZ(k, u * Math.sin(PI * Math.min(1, 0.12 + v * 0.88)) ** 0.7, v * c * (1 - inc * 0.25 * v), v * v * c * inc * 0.9 + Math.abs(u) * 0.35); }
      const tr = g.toNonIndexed(), verso = tr.clone(), q = verso.attributes.position; for (let k = 0; k < q.count; k += 3) { const [x, y, z] = [q.getX(k), q.getY(k), q.getZ(k)]; q.setXYZ(k, q.getX(k + 1), q.getY(k + 1), q.getZ(k + 1)); q.setXYZ(k + 1, x, y, z); }
      for (const f of [tr, verso]) { f.computeVertexNormals(); kit.peca(f, { x: Math.sin(a) * 0.05, y: 0.66, z: Math.cos(a) * 0.05, ry: a, cor: ['#4d7a4a', '#5f9457', '#3d6a47'][i % 3] }); }
    }
  });

  // relógio de parede e malas à espera do dono
  kit.em(-2.42, 2.14, fundo + 0.08, () => {
    disco(0, 0, 0, 0.36, 0.1, '#6b3f2a', { mat: 'liso', lados: 20 }); kit.aro(0, 0, 0.05, 0.31, 0.03, { cor: COR.latao, mat: 'metal', lados: 16 }); disco(0, 0, 0.05, 0.29, 0.02, COR.creme, { lados: 20 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6, h = i % 3 ? 0.035 : 0.065; kit.caixa(Math.sin(a) * 0.235, Math.cos(a) * 0.235 - h / 2, 0.065, i % 3 ? 0.012 : 0.022, h, 0.006, { cor: COR.cobaltoFundo, rz: -a }); }
    for (const [a, h, w] of [[-1.05, 0.15, 0.03], [1.05, 0.21, 0.02]]) kit.caixa(Math.sin(a) * h / 2, Math.cos(a) * h / 2 - h / 2, 0.075, w, h, 0.008, { cor: '#1b1e3c', rz: -a }); disco(0, 0, 0.08, 0.025, 0.02, COR.latao, { mat: 'metal', lados: 8 });
    kit.recorte(0, 0.33, -0.04, (s) => { s.moveTo(-0.2, 0); s.quadraticCurveTo(-0.08, 0.02, 0, 0.13); s.quadraticCurveTo(0.08, 0.02, 0.2, 0); }, 0.06, { cor: COR.latao, mat: 'metal' });
  });
  const mala = (x, y, z, w, h, d, cor, ry) => kit.em(x, y, z, () => {
    kit.caixa(0, 0, 0, w, h, d, { cor, r: 0.04 }); for (const f of [-0.28, 0.28]) { kit.caixa(f * w, -0.004, 0, 0.05, h + 0.012, d + 0.014, { cor: '#4a2a1c', r: 0 }); kit.caixa(f * w, h * 0.55, d / 2 + 0.012, 0.06, 0.05, 0.015, { cor: COR.latao, mat: 'metal' }); }
    kit.caixa(0, h * 0.5, d / 2 + 0.004, w, 0.014, 0.01, { cor: COR.latao, mat: 'metal' }); kit.tubo([[-0.08, h * 0.62, d / 2], [-0.05, h * 0.62, d / 2 + 0.05], [0.05, h * 0.62, d / 2 + 0.05], [0.08, h * 0.62, d / 2]], 0.012, { cor: '#4a2a1c', lados: 5, seg: 6 });
  }, ry);
  mala(-2.4, 0, -4.4, 0.86, 0.34, 0.42, '#a8693c', 0.08); mala(-2.44, 0.35, -4.42, 0.72, 0.28, 0.38, '#7a2f3c', -0.12); mala(-2.36, 0.64, -4.42, 0.5, 0.2, 0.3, '#c9a05e', 0.15);

  // quadro de ligações; à direita do centro para a etiqueta da sala não tapar a luz de chamada no telemóvel
  let chama, sino;
  kit.em(0.25, 0, fundo, () => {
    kit.caixa(0, 0.1, 0.42, 1.9, 0.62, 0.66, { cor: '#6b3f2a', mat: 'madeira', uv: [1, 0.5], r: 0 }); kit.caixa(0, 0, 0.4, 1.96, 0.12, 0.72, { cor: '#3c2219', r: 0 }); kit.caixa(0, 0.72, 0.45, 2, 0.06, 0.78, { cor: '#8a5538', mat: 'liso' });
    for (const d of [-0.62, 0, 0.62]) { kit.caixa(d, 0.2, 0.755, 0.52, 0.42, 0.03, { cor: '#8a5538', r: 0 }); kit.caixa(d, 0.27, 0.775, 0.38, 0.28, 0.02, { cor: '#5a3222', r: 0 }); }
    kit.caixa(0, 0.78, 0.18, 1.88, 1.68, 0.3, { cor: '#6b3f2a', mat: 'madeira', uv: [1, 0.8], r: 0 }); kit.caixa(0, 2.44, 0.2, 2.02, 0.08, 0.4, { cor: '#8a5538', mat: 'liso' }); kit.caixa(0, 0.9, 0.32, 1.7, 1.48, 0.04, { cor: COR.latao, mat: 'metal' }); kit.caixa(0, 0.925, 0.33, 1.65, 1.43, 0.04, { cor: '#1b2238', mat: 'liso', r: 0 });
    kit.recorte(0, 2.5, 0.12, (s) => { s.moveTo(-0.55, 0); s.quadraticCurveTo(-0.3, 0.02, -0.22, 0.12); s.quadraticCurveTo(0, 0.34, 0.22, 0.12); s.quadraticCurveTo(0.3, 0.02, 0.55, 0); }, 0.12, { cor: '#8a5538', mat: 'liso' });
    const px = (c) => -0.7 + c * 0.175, py = (l) => 1.06 + l * 0.235; // tomadas em grade, cada uma com a sua luzinha
    for (let l = 0; l < 6; l++) for (let c = 0; c < 9; c++) {
      losango(px(c), py(l), 0.375, 0.045, '#f0c06a', { n: 8, mat: 'metal' }); losango(px(c), py(l), 0.382, 0.022, '#0d0f1a', { n: 6 });
      const s = kit.sorte(l * 9 + c + 7); losango(px(c), py(l) + 0.088, 0.378, 0.024, s > 0.72 ? '#ffc65c' : s > 0.55 ? '#7fd08a' : '#5b3b3a', { n: 6, mat: s > 0.55 ? 'luz' : 'fosco' });
    }
    for (const [a, b, c, d, cor] of [[0, 5, 3, 4, COR.vermelho], [1, 3, 5, 5, COR.eletrico], [4, 4, 7, 3, '#69a96a'], [6, 5, 8, 4, COR.creme], [2, 2, 6, 2, '#e07a48'], [0, 2, 2, 4, '#6f9ad6'], [5, 1, 8, 2, COR.vermelho]]) { // cabos de tomada a tomada
      const x1 = px(a), y1 = py(b), x2 = px(c), y2 = py(d), cai = 0.2 + Math.abs(x2 - x1) * 0.2;
      kit.tubo([0, 0.04, 0.2, 0.4, 0.6, 0.8, 0.96, 1].map((u) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - cai * 4 * u * (1 - u), u % 1 ? 0.47 : 0.37]), 0.021, { cor, mat: 'liso', lados: 5, seg: 10 });
      for (const [x, y] of [[x1, y1], [x2, y2]]) kit.cilindro(x, y - 0.045, 0.41, 0.032, 0.09, { cor: '#f0d9a8', mat: 'metal', rx: PI / 2, lados: 6 });
    }
    for (let i = 0; i < 8; i++) { kit.cilindro(-0.7 + i * 0.2, 0.78, 0.62, 0.03, 0.02, { cor: COR.latao, mat: 'metal', lados: 6 }); kit.cilindro(-0.7 + i * 0.2, 0.8, 0.62, 0.012, 0.09, { r2: 0.022, cor: [COR.vermelho, COR.creme][i % 2], mat: 'liso', lados: 5 }); } // chaves da mesa
    disco(0, 2.6, 0.26, 0.145, 0.05, COR.latao, { mat: 'metal' }); disco(0, 2.6, 0.29, 0.12, 0.012, '#2a1512', { lados: 12 }); kit.esfera(0, 2.6, 0.29, 0.085, { cor: '#5e1f1c', mat: 'liso', lados: 9 });
    chama = kit.solto(0, 2.6, 0.29, () => {
      kit.esfera(0, 0, 0.004, 0.092, { cor: '#ffd7a0', mat: 'luz', lados: 12 }); kit.painel(0, -0.55, 0.2, 1.1, 1.1, { mat: 'halo', cor: '#ff4a2c', forca: 0.7 });
      for (const [c, l] of [[3, 4], [5, 5], [8, 4]]) { losango(px(c), py(l) + 0.088 - 2.6, 0.075, 0.034, '#ff8a5c', { n: 10, mat: 'luz' }); kit.painel(px(c), py(l) + 0.088 - 2.6 - 0.15, 0.09, 0.3, 0.3, { mat: 'halo', cor: '#ff5a38', forca: 0.8 }); }
    });
    kit.torno(0, 0, 1.12, [[0.2, 0], [0.18, 0.04], [0.04, 0.08], [0.035, 0.42], [0.08, 0.46]], { cor: COR.latao, mat: 'metal', lados: 12 }); kit.torno(0, 0.44, 1.12, [[0.2, 0], [0.22, 0.04], [0.21, 0.1], [0, 0.12]], { cor: COR.vinho, lados: 16 }); // banco do telefonista
  });

  // sineta de parede, com corda e borla
  kit.em(-1.18, 0, fundo, () => {
    kit.recorte(0, 2.36, 0.02, (s) => { s.moveTo(-0.1, -0.24); s.quadraticCurveTo(-0.16, 0, -0.1, 0.24); s.quadraticCurveTo(0, 0.32, 0.1, 0.24); s.quadraticCurveTo(0.16, 0, 0.1, -0.24); s.quadraticCurveTo(0, -0.32, -0.1, -0.24); }, 0.04, { cor: '#6b3f2a', mat: 'liso' });
    kit.tubo([[0, 2.2, 0.06], [0, 2.3, 0.2], [0, 2.52, 0.24], [0, 2.6, 0.34]], 0.025, { cor: COR.latao, mat: 'metal', lados: 6, seg: 10 });
    sino = kit.solto(0, 2.58, 0.34, () => {
      kit.torno(0, -0.52, 0, [[0.27, 0], [0.275, 0.03], [0.21, 0.1], [0.165, 0.24], [0.14, 0.36], [0.07, 0.44], [0.035, 0.46], [0.03, 0.52], [0, 0.53]], { cor: '#f0bb5a', mat: 'metal', lados: 20 }); kit.torno(0, -0.52, 0, [[0.277, 0.03], [0.225, 0.1]], { cor: '#b9813a', mat: 'metal', lados: 20 }); kit.esfera(0, -0.54, 0, 0.055, { cor: '#8a5a2c', mat: 'metal', lados: 8 });
      kit.cilindro(0, -1.18, 0, 0.014, 0.62, { cor: '#c0392f', mat: 'liso', lados: 6 }); kit.cone(0, -1.4, 0, 0.055, 0.22, { cor: '#c0392f', mat: 'liso', lados: 8 }); kit.esfera(0, -1.18, 0, 0.04, { cor: ouro, mat: 'metal', lados: 8 });
    });
  });

  // chaves e cartas dos hóspedes: 7 x 4 escaninhos
  kit.em(3.05, 1.08, fundo, () => {
    const lx = 0.44, ly = 0.375, n = 7; kit.caixa(0, 0, 0.04, n * lx + 0.12, 4 * ly + 0.08, 0.06, { cor: '#4a2a1c', r: 0 }); kit.painel(0, 0.03, 0.073, n * lx, 4 * ly, { cor: '#5d3825', seg: 2 });
    for (let c = 0; c <= n; c++) kit.caixa((c - n / 2) * lx, 0, 0.14, c % n ? 0.03 : 0.07, 4 * ly + 0.06, 0.22, { cor: '#8a5538', mat: 'madeira', uv: 0.3, r: 0 }); for (let l = 0; l <= 4; l++) kit.caixa(0, l * ly, 0.145, n * lx, 0.035, 0.23, { cor: '#9a6242', mat: 'madeira', uv: [1, 0.1], r: 0 });
    kit.caixa(0, 4 * ly + 0.04, 0.15, n * lx + 0.22, 0.07, 0.32, { cor: '#8a5538', mat: 'liso', r: 0.02 }); kit.caixa(0, -0.05, 0.15, n * lx + 0.18, 0.06, 0.3, { cor: '#8a5538', mat: 'liso', r: 0.02 });
    for (let l = 0; l < 4; l++) for (let c = 0; c < n; c++) {
      const x = (c - (n - 1) / 2) * lx, y = l * ly + 0.02, s = kit.sorte(l * 7 + c + 40);
      kit.painel(x, y - 0.012, 0.266, 0.08, 0.022, { cor: COR.latao, mat: 'metal' });
      if ((l + c) % 2) { // chave pendurada, com borla
        kit.cilindro(x, y + 0.285, 0.12, 0.012, 0.06, { cor: COR.latao, mat: 'metal', rx: PI / 2, lados: 5 }); kit.peca(new T.TorusGeometry(0.045, 0.016, 3, 8), { x, y: y + 0.26, z: 0.17, cor: '#ffd071', mat: 'metal' }); kit.caixa(x, y + 0.055, 0.17, 0.026, 0.165, 0.02, { cor: '#ffd071', mat: 'metal' });
        kit.caixa(x + 0.035, y + 0.06, 0.17, 0.055, 0.06, 0.018, { cor: '#ffd071', mat: 'metal' }); kit.cone(x - 0.06, y + 0.1, 0.17, 0.028, 0.12, { cor: s > 0.5 ? COR.vermelho : COR.garrafa, lados: 6 });
      } else if (l) for (let i = 0; i < 1 + Math.floor(s * 3.2); i++) { // cartas saindo do escaninho (a fila de baixo fica vazia: é o fundo dos telefones)
        const a = (kit.sorte(l * 31 + c * 7 + i) - 0.5) * 0.35, xx = x - 0.08 + i * 0.08, z = 0.2 + i * 0.022; kit.caixa(xx, y + 0.02 + (i % 2) * 0.02, z, 0.19, 0.27, 0.01, { cor: ['#f4e6c8', '#e9cfa8', '#c9d8ea'][(l + c + i) % 3], rz: a, r: 0 }); losango(xx, y + 0.155 + (i % 2) * 0.02, z + 0.012, 0.026, COR.vermelho, { n: 7 });
      }
    }
  });

  // balcão em arco, com frente de azulejo
  const R = 4.42, meio = 0.37;
  kit.em(3, 0, -3.4 - R, () => {
    /** Pedaço de anel deitado: raio de dentro, de fora, altura da base, espessura e meia abertura. */
    const anel = (a, b, y, h, q, o) => kit.recorte(0, y, 0, (s) => { for (let i = 0; i <= 10; i++) { const t = -q + i * q / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * b, -Math.cos(t) * b); } for (let i = 10; i >= 0; i--) { const t = -q + i * q / 5; s.lineTo(Math.sin(t) * a, -Math.cos(t) * a); } }, h, { ...o, rx: -PI / 2 });
    const arco = (r, y, h, q, o) => kit.peca(new T.CylinderGeometry(r, r, h, 10, 1, true, -q, 2 * q), { y: y + h / 2, ...o });
    anel(R - 0.5, R, 0, 0.98, meio, { cor: COR.nogueira, mat: 'madeira' }); anel(R - 0.52, R + 0.03, 0, 0.14, meio + 0.005, { cor: '#3c2219' }); anel(R - 0.55, R + 0.06, 0.98, 0.03, meio + 0.012, { cor: COR.latao, mat: 'metal' }); anel(R - 0.56, R + 0.08, 1.01, 0.07, meio + 0.016, { cor: '#8a5538', mat: 'liso' });
    arco(R + 0.012, 0.21, 0.68, meio - 0.02, { mat: 'azulejo', uv: [4.6, 1] }); for (const y of [0.18, 0.88]) arco(R + 0.022, y, 0.035, meio - 0.01, { cor: COR.latao, mat: 'metal' });
    for (let i = 0; i < 5; i++) { const t = (i / 2 - 1) * (meio - 0.012); kit.em(Math.sin(t) * R, 0, Math.cos(t) * R, () => { kit.caixa(0, 0.14, 0, 0.11, 0.84, 0.07, { cor: '#8a5538', mat: 'liso', r: 0 }); losango(0, 0.55, 0.045, 0.045, ouro, { mat: 'metal' }); }, t); }
    /** Telefone de disco com o fone no gancho. */
    const fone = (x, cor, claro, aro) => { const t = Math.asin(x / (R - 0.2)); kit.em(x, 1.08, Math.cos(t) * (R - 0.2), () => {
      kit.caixa(0, 0, 0, 0.27, 0.04, 0.23, { cor, mat: 'liso', r: 0 }); kit.cilindro(0, 0.035, 0, 0.175, 0.15, { cor, mat: 'liso', r2: 0.095, lados: 4, ry: PI / 4 }); kit.caixa(0, 0.18, -0.01, 0.16, 0.035, 0.1, { cor, mat: 'liso', r: 0 });
      kit.cilindro(0, 0.09, 0.098, 0.074, 0.016, { cor: aro, mat: 'metal', rx: PI / 2 - 0.45, lados: 12 }); kit.cilindro(0, 0.092, 0.106, 0.062, 0.016, { cor: claro, rx: PI / 2 - 0.45, lados: 12 }); for (let i = 0; i < 8; i++) { const a = i * 0.7 + 0.4; losango(Math.cos(a) * 0.043, 0.101 + Math.sin(a) * 0.039, 0.121 - Math.sin(a) * 0.019, 0.011, '#1b1e3c', { n: 6, rx: -0.45 }); }
      for (const d of [-1, 1]) { kit.caixa(d * 0.055, 0.205, -0.01, 0.02, 0.045, 0.07, { cor: aro, mat: 'metal' }); kit.cilindro(d * 0.15, 0.2, -0.01, 0.048, 0.05, { cor, mat: 'liso', r2: 0.036, lados: 9 }); }
      kit.tubo([[-0.15, 0.25, -0.01], [-0.1, 0.275, -0.01], [0.1, 0.275, -0.01], [0.15, 0.25, -0.01]], 0.027, { cor, mat: 'liso', lados: 7, seg: 6 }); kit.tubo([[-0.16, 0.2, -0.01], [-0.21, 0.08, 0.02], [-0.19, 0.012, 0.09], [-0.1, 0.012, 0.13]], 0.009, { cor: '#1b1e3c', lados: 3, seg: 8 });
    }, t, 1.4); };
    fone(-0.92, '#c9352b', COR.creme, ouro); fone(0.72, '#f1e2c2', '#8a5a2c', ouro); fone(1.28, '#23232b', COR.creme, ouro);
    kit.em(-1.4, 1.08, Math.cos(0.33) * (R - 0.25), () => { kit.torno(0, 0, 0, [[0.12, 0], [0.12, 0.025], [0.025, 0.06], [0.02, 0.36]], { cor: COR.latao, mat: 'metal', lados: 12 }); kit.torno(0, 0.3, 0, [[0.19, 0], [0.17, 0.08], [0.07, 0.2]], { cor: '#ffcf87', mat: 'luz' }); kit.torno(0, 0.29, 0, [[0.196, 0], [0.194, 0.025]], { cor: COR.latao, mat: 'metal' }); kit.lampada(0, 0.38, 0.1, { r: 0, int: 0.75, halo: 0.6 }); });
  });
  kit.torno(3, 0, -4.25, [[0.24, 0], [0.22, 0.04], [0.05, 0.08], [0.04, 0.58], [0.1, 0.63]], { cor: COR.latao, mat: 'metal', lados: 12 }); kit.torno(3, 0.61, -4.25, [[0.19, 0], [0.21, 0.04], [0.2, 0.09], [0, 0.105]], { cor: COR.vinho, lados: 16 }); // banco sob o morcego

  // pendente de vidro sobre o balcão
  kit.em(3, 0, -3.65, () => {
    kit.cilindro(0, 2.5, 0, 0.014, 0.6, { cor: COR.latao, mat: 'metal', lados: 6 }); kit.torno(0, 2.4, 0, [[0.13, 0], [0.12, 0.05], [0.04, 0.1], [0.03, 0.16]], { cor: COR.latao, mat: 'metal', lados: 14 });
    kit.torno(0, 2.08, 0, [[0.36, 0], [0.33, 0.12], [0.22, 0.26], [0.12, 0.33]], { cor: '#d7f0fa', mat: 'vidro', lados: 20 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.2, q = ([r, y]) => [Math.cos(a) * r, 2.08 + y, Math.sin(a) * r]; kit.tubo([[0.36, 0], [0.33, 0.12], [0.22, 0.26], [0.12, 0.33]].map(q), 0.011, { cor: COR.latao, mat: 'metal', lados: 4, seg: 4 }); } kit.torno(0, 2.07, 0, [[0.365, 0], [0.365, 0.03]], { cor: COR.latao, mat: 'metal', lados: 20 }); kit.torno(0, 2.14, 0, [[0.05, 0], [0.11, 0.06], [0.11, 0.14], [0.05, 0.26]], { cor: '#ffe6b0', mat: 'luz', lados: 12 }); kit.lampada(0, 2.2, 0.05, { r: 0, int: 1.15, halo: 0.9 });
  });
  for (const x of [-3.35, -1.82, 5.32]) { // arandelas
    disco(x, 1.96, fundo + 0.04, 0.07, 0.04, COR.latao, { mat: 'metal', lados: 12 }); kit.tubo([[x, 1.96, fundo + 0.05], [x, 1.9, fundo + 0.2], [x, 2.06, fundo + 0.26]], 0.02, { cor: COR.latao, mat: 'metal', lados: 6, seg: 8 }); kit.torno(x, 2.05, fundo + 0.26, [[0.05, 0], [0.09, 0.05], [0.12, 0.22]], { cor: '#ffd08a', mat: 'luz', lados: 14 }); kit.lampada(x, 2.17, fundo + 0.36, { r: 0, int: 0.85, halo: 0.6 });
  }
  kit.caixa(5.32, 1.04, fundo + 0.05, 0.46, 0.76, 0.05, { cor: COR.latao, mat: 'metal' }); kit.carta(7, 5.32, 1.08, fundo + 0.085, 0.38, 0.68);

  for (const [d, n] of [[-1, 6], [1, 3]]) kit.em(d * 5.95, 0, -3.6, () => { kit.caixa(0, 1.3, 0, 0.56, 0.95, 0.05, { cor: COR.latao, mat: 'metal', r: 0 }); kit.carta(n, 0, 1.35, 0.036, 0.46, 0.85); }, -d * PI / 2); // cartas nas paredes do lado
  // passadeira azul com barra de losangos
  kit.em(-0.2, 0, -1.9, () => {
    for (const [i, [w, d, c]] of [[7.6, 1.9, '#1b3161'], [7.4, 1.7, '#d9b06a'], [7.3, 1.6, '#2c579c'], [6.7, 1, '#d9b06a'], [6.62, 0.92, '#1f3d78']].entries()) kit.caixa(0, 0.004, 0, w, 0.012 + i * 0.008, d, { cor: c, r: 0 });
    for (let i = 0; i < 17; i++) for (const d of [-1, 1]) losango(-3.36 + i * 0.42, 0.046, d * 0.65, 0.08, i % 2 ? '#f0ddb0' : '#8fb6e2', { rx: -PI / 2, s: [1.4, 1, 1] }); for (let i = 0; i < 7; i++) { losango(-2.7 + i * 0.9, 0.056, 0, 0.32, '#d9b06a', { rx: -PI / 2, s: [1.3, 1, 1] }); losango(-2.7 + i * 0.9, 0.066, 0, 0.22, '#8b2f3f', { rx: -PI / 2, s: [1.3, 1, 1] }); }
  });
  let vez = false; chama.visible = false;
  return {
    aplica(M) { vez = M.people.some((p) => p.floor === 'atendimento' && p.vez); if (!vez) { chama.visible = false; sino.rotation.z = 0; } },
    tick(t) { if (!vez) return; chama.visible = t % 1.1 < 0.65; sino.rotation.z = Math.sin(t * 11) * 0.2 * Math.max(0, 1 - (t % 5) / 1.6); }, // t = 0 (pausada): acesa e parada
  };
}
