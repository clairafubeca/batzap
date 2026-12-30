// Tudo que fica fora das salas: telhado, terraço, céu, colina de Lisboa ao fundo e a rua com o elétrico 28.
import { criaKit, comLuz, COR } from './kit.js';
import { D, H } from './planta.js';

const G = Math.PI / 180, NEVOA = '#b4c3d3', YR = -1.2, ZE = 3.9; // chão da rua e linha do elétrico
/** Pedra da rua: fiadas desencontradas de paralelepípedos. */
function paralelos(T, sorte) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#37343a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const v = 92 + sorte(((x + 5) % 5) * 13 + y * 41 + 7) * 48; g.fillStyle = `rgb(${v},${v * 0.96},${v * 0.98})`; g.beginPath(); g.roundRect(x * 51.2 + (y % 2) * 25.6 + 2, y * 32 + 2, 47, 28, 6); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}

export function criaRua(P) {
  const kit = criaKit(), { T, sorte } = kit, soltos = {}, k0 = { r: 0 };
  const tom = (a, b, q) => '#' + new T.Color(a).lerp(new T.Color(b), q).getHexString();
  /* Câmera de casa: o fundo é desenhado como aparece no quadro (u, v no plano da fachada) e levado à profundidade z. */
  const dist = P.retrato ? 92 : 52, az = -13 * G, el = 4.5 * G, C = [Math.sin(az) * Math.cos(el) * dist, (P.topo + 1.7) / 2 + Math.sin(el) * dist, -2.2 + Math.cos(az) * Math.cos(el) * dist];
  const esc = C[1] / 11.8, longe = (z) => (z - C[2]) / -C[2], Q = (u, v, z) => { const t = longe(z); return [C[0] + (u - C[0]) * t, C[1] + (v - C[1]) * t, z]; };

  /* ---------- telhado ---------- */
  const TELHA = ['#c4623f', '#b95a39', '#cc6d47', '#b0522f', '#c9744f'];
  /** Uma água de telha lusa virada para +z: base larga, cumeeira de largura topo; cada fiada pousa sobre a de baixo. */
  function agua(base, topo, prof, alt, fiadas, passo = 0.46) {
    const n = Math.ceil(base / passo), perfil = [[0, 0], [0.16, 0.075], [0.42, 0.075], [0.6, 0]];
    for (let f = 0; f < fiadas; f++) for (let a = 0; a < n; a += 4) {
      const pos = [], idx = [], b = Math.min(n, a + 4), us = []; for (let i = a; i < b; i++) for (const [u, h] of perfil) us.push([(i + u) * passo - base / 2, h]); us.push([b * passo - base / 2, 0]);
      for (const [q, sobe] of [[f, -0.02], [f, 0.06], [f + 1, 0]]) { const m = q / fiadas, lim = (base + (topo - base) * m) / 2; for (const [x, h] of us) pos.push(Math.max(-lim, Math.min(lim, x)), alt * m + (h + sobe) * 0.86, prof * (1 - m) + (h + sobe) * 0.5); }
      const w = us.length; for (let r = 0; r < 2; r++) for (let i = 0; i < w - 1; i++) { const p = r * w + i; idx.push(p, p + 1, p + w + 1, p, p + w + 1, p + w); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
      kit.peca(g, { cor: TELHA[Math.floor(sorte(f * 17 + a * 5 + n) * 5)] });
    }
  }
  /** Telhas de remate em fila entre dois pontos. */
  function remate(a, b) {
    const va = new T.Vector3(...a), vb = new T.Vector3(...b), n = Math.max(2, Math.round(va.distanceTo(vb) / 0.42)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize()), e = new T.Euler().setFromQuaternion(q);
    for (let i = 0; i < n; i++) { const p = va.clone().lerp(vb, (i + 0.5) / n); kit.peca(new T.CylinderGeometry(0.1, 0.135, 0.46, 6, 1, true), { cor: TELHA[i % 5], x: p.x, y: p.y, z: p.z, rx: e.x, ry: e.y, rz: e.z }); }
  }
  const flores = (x, y, z, w, n, cores) => { // floreira com gerânios
    kit.caixa(x, y, z, w, 0.17, 0.2, { cor: '#a9502f', r: 0.02 });
    for (let i = 0; i < n; i++) { const px = x + ((i + 0.5) / n - 0.5) * w * 0.94, h = sorte(i + x * 9) * 0.09; kit.esfera(px, y + 0.21 + h * 0.5, z, 0.1, { cor: i % 2 ? COR.folha : '#3d6a43', lados: 5 }); kit.esfera(px, y + 0.3 + h, z + 0.05, 0.066, { cor: cores[i % cores.length], lados: 4 }); }
  };
  const VERM = ['#d2433a', '#e37a86', '#f0b9c0'];
  const x0 = P.esq - 0.35, x1 = P.retrato ? P.dir + 0.35 : P.poco.x + 1.45, cx = (x0 + x1) / 2, larg = x1 - x0;
  const TB = 0.24, TA = 1.6, TP = 3.0; // beiral, altura até a cumeeira e meia profundidade
  kit.em(cx, P.topo, 0, () => {
    // cornija de pedra em três degraus, com cachorros e uma fita de azulejo
    for (const [y, h, s] of [[-0.04, 0.1, 0.1], [0.05, 0.08, 0.2], [0.17, 0.08, 0.34]]) { kit.caixa(0, y, -D / 2, larg + s * 2, h, D + s * 2, { cor: tom(COR.pedra, '#fff6e2', 0.3), r: 0.02 }); }
    kit.painel(0, -0.26, 0.075, larg - 0.2, 0.18, { mat: 'azulejo', uv: [larg / 0.36, 0.5] });
    for (let i = 0, n = Math.round(larg / 0.52); i <= n; i++) kit.caixa(-larg / 2 + 0.05 + i * (larg - 0.1) / n, 0.02, 0.17, 0.13, 0.15, 0.24, { cor: COR.pedra, ...k0 });
    kit.em(0, 0, -D / 2, () => {
      const b = larg + 0.76, c = b - TP * 1.9;
      kit.em(0, TB, 0, () => agua(b, c, TP, TA, 8));
      for (const d of [-1, 1]) kit.em(d * (b / 2 - TP * 0.95), TB, 0, () => { kit.em(0, 0, 0, () => agua(TP * 2, 0, TP * 0.95, TA, 6, 0.6), d * Math.PI / 2); });
      kit.em(0, TB, 0, () => agua(b, c, TP, TA, 1, 2), Math.PI); // água de trás: ninguém vê
      remate([-c / 2, TB + TA + 0.05, 0], [c / 2, TB + TA + 0.05, 0]); for (const d of [-1, 1]) { remate([d * b / 2, TB + 0.1, TP], [d * c / 2, TB + TA + 0.05, 0]); kit.esfera(d * c / 2, TB + TA + 0.12, 0, 0.13, { cor: '#b0522f', lados: 8 }); }
    });
    // mansardas: a do meio maior, com varandim
    const claro = '#f4ead6';
    for (const [x, w, z] of [[0, 1.55, -0.3], [-larg * 0.235, 1.05, -0.5], [larg * 0.235, 1.05, -0.5]]) kit.em(x, 0.52, z, () => {
      const h = w > 1.2 ? 1.0 : 0.84, t = w > 1.2 ? 0.42 : 0.32;
      kit.caixa(0, -0.1, -0.85, w, h + 0.1, 1.7, { cor: claro, r: 0.02 }); kit.recorte(0, h, -1.6, (s) => { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, t); }, 1.6, { cor: claro });
      for (const d of [-1, 1]) { const c = Math.hypot(w / 2 + 0.14, t + 0.08); kit.peca(new T.BoxGeometry(c, 0.09, 1.95), { cor: TELHA[d + 1], x: d * (w / 4 + 0.05), y: h + t / 2 + 0.05, z: -0.78, rz: -d * Math.atan2(t + 0.08, w / 2 + 0.14) }); }
      kit.caixa(0, h + t + 0.02, -0.78, 0.17, 0.09, 1.97, { cor: '#a94f2f', r: 0.03 });
      kit.caixa(0, 0.04, 0.02, w * 0.72, h - 0.12, 0.05, { cor: COR.pedra, r: 0.015 }); kit.painel(0, 0.12, 0.052, w * 0.58, h - 0.28, { mat: 'luz', cor: '#ff9d42' });
      kit.painel(0, 0.12, 0.055, w * 0.58, 0.16, { mat: 'luz', cor: '#dd6f2c' });
      for (const i of w > 1.2 ? [-0.5, 0, 0.5] : [0]) kit.caixa(i * w * 0.58, 0.12, 0.07, 0.04, h - 0.28, 0.03, { cor: COR.garrafa, ...k0 }); for (const y of [0.32, 0.6]) kit.caixa(0, 0.12 + (h - 0.28) * y, 0.07, w * 0.58, 0.03, 0.03, { cor: COR.garrafa, ...k0 });
      if (w > 1.2) { kit.peca(new T.TorusGeometry(0.1, 0.025, 4, 14), { cor: COR.latao, mat: 'metal', y: h + 0.15, z: 0.02 }); kit.peca(new T.CircleGeometry(0.09, 12), { cor: COR.cobalto, mat: 'liso', y: h + 0.15, z: 0.015 }); }
      flores(0, -0.02, 0.17, w * 0.84, w > 1.2 ? 7 : 5, VERM); kit.painel(0, -0.35, 0.3, 2, 2, { mat: 'halo', seg: 0.001, cor: COR.vela, forca: 0.32 });
    });
    // chaminés: corpo caiado, faixa cobalto e lanternim rendilhado
    for (const q of P.retrato ? [-0.12, 0.36] : [-0.36, 0.36]) kit.em(q * larg - 0.25, 1.0, q > -0.2 && q < 0 ? -2.5 : -2.05, () => { // em retrato a ponta esquerda fica livre para a lua
      kit.caixa(0, -0.3, 0, 0.92, 1.2, 0.62, { cor: '#f6eedd', r: 0.02 }); kit.caixa(0, 0.62, 0, 0.95, 0.1, 0.65, { cor: COR.cobalto, ...k0 }); kit.caixa(0, 0.88, 0, 1.08, 0.08, 0.78, { cor: '#e9dcc2', r: 0.02 });
      kit.caixa(0, 0.96, 0, 0.7, 0.3, 0.42, { cor: '#3a2c30', ...k0 }); for (let i = 0; i < 5; i++) kit.caixa((i - 2) * 0.18, 0.96, 0.2, 0.075, 0.3, 0.1, { cor: '#f6eedd', ...k0 });
      kit.caixa(0, 1.24, 0, 0.94, 0.06, 0.64, { cor: '#e9dcc2', r: 0.02 }); const g = new T.CylinderGeometry(0.3, 0.63, 0.2, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); kit.peca(g, { cor: '#b95a39', y: 1.4, s: [1, 1, 0.7] });
      kit.caixa(0, 1.5, 0, 0.3, 0.07, 0.2, { cor: '#a94f2f', ...k0 });
    });
    // antena em espinha
    const ax = larg * 0.12, ay = TB + TA; kit.cilindro(ax, ay - 0.1, -2.3, 0.028, 0.72, { cor: '#5a5d68', mat: 'metal', lados: 6 }); kit.caixa(ax + 0.22, ay + 0.42, -2.3, 1.0, 0.025, 0.025, { cor: '#5a5d68', mat: 'metal', ...k0 });
    for (let i = 0; i < 6; i++) kit.caixa(ax - 0.22 + i * 0.18, ay + 0.43 - (0.32 - i * 0.035) / 2, -2.3, 0.02, 0.32 - i * 0.035, 0.02, { cor: '#6c7080', mat: 'metal', ...k0 });
    for (const [n, cor, miolo] of [['verde', '#22c55e', '#4ff08e'], ['vermelha', '#ff2412', '#ff4a36']]) soltos[n] = kit.solto(ax, ay + 0.67, -2.28, () => { kit.esfera(0, 0, 0, 0.085, { mat: 'luz', cor: miolo, lados: 8 }); kit.painel(0, -0.55, 0.1, 1.1, 1.1, { mat: 'halo', seg: 0.001, cor, forca: 0.95 }); });
  });

  /* ---------- peças de ferro e luz ---------- */
  const lanterna = (x, y, z) => { // corpo de vidro de quatro faces, chapéu e pináculo; o brilho só existe à noite
    kit.cilindro(x, y, z, 0.12, 0.34, { cor: '#ffd48c', mat: 'luz', r2: 0.19, lados: 4, ry: Math.PI / 4 }); kit.cilindro(x, y - 0.05, z, 0.07, 0.06, { cor: COR.ferro, mat: 'metal', r2: 0.14, lados: 4, ry: Math.PI / 4 });
    kit.cilindro(x, y + 0.34, z, 0.24, 0.13, { cor: COR.ferro, mat: 'metal', r2: 0.08, lados: 4, ry: Math.PI / 4 }); kit.esfera(x, y + 0.52, z, 0.05, { cor: COR.latao, mat: 'metal', lados: 6 });
    for (const a of [-1, 1]) kit.peca(new T.BoxGeometry(0.025, 0.36, 0.025), { cor: COR.ferro, x: x + a * 0.112, y: y + 0.17, z: z + 0.115, rz: -a * 0.14 });
    kit.painel(x, y - 1.05, z + 0.2, 2.5, 2.5, { mat: 'halo', seg: 0.001, cor: COR.vela, forca: 0.6 });
  };
  const poca = (x, y, z, r) => kit.peca(new T.PlaneGeometry(r * 2, r * 1.5), { mat: 'halo', seg: 0.001, cor: '#ff9c48', forca: 0.42, x, y, z, rx: -Math.PI / 2 });
  const poste = (x, y, z) => {
    kit.torno(x, y, z, [[0.24, 0], [0.24, 0.12], [0.15, 0.2], [0.17, 0.42], [0.09, 0.56], [0.055, 0.7], [0.045, 2.5], [0.09, 2.56], [0.04, 2.64]], { cor: '#26313a', mat: 'liso', lados: 9 });
    kit.peca(new T.TorusGeometry(0.075, 0.03, 4, 9), { cor: COR.latao, mat: 'metal', x, y: y + 0.62, z, rx: Math.PI / 2 }); kit.caixa(x, y + 2.3, z, 0.62, 0.035, 0.035, { cor: '#26313a', ...k0 });
    lanterna(x, y + 2.72, z); poca(x, y + 0.02, z + 0.3, 1.7);
  };
  /** Grade de ferro ao longo de x, com barrotes e volutas. */
  const grade = (x, y, z, w, h, o = {}) => {
    const cor = '#1d2a33', n = Math.round(w / (o.passo || 0.18)); for (const [yy, e] of [[y + 0.06, 0.03], [y + h * 0.72, 0.025], [y + h, 0.05]]) kit.caixa(x, yy, z, w, e, e, { cor, ...k0 });
    for (let i = 0; i <= n; i++) kit.caixa(x - w / 2 + i * w / n, y, z, 0.02, h, 0.02, { cor, ...k0 });
    for (let i = 0, m = Math.max(1, Math.round(w / 0.75)); i < m; i++) { const px = x - w / 2 + (i + 0.5) * w / m; for (const d of [-1, 1]) kit.peca(new T.TorusGeometry(0.1, 0.014, 3, 8, 5), { cor: COR.latao, mat: 'metal', x: px + d * 0.12, y: y + h * 0.38, z: z + 0.02, rz: d < 0 ? 1 : -1.6 }); }
  };
  const vaso = (x, y, z, s, cor) => kit.torno(x, y, z, [[0.13 * s, 0], [0.2 * s, 0.3 * s], [0.23 * s, 0.32 * s], [0.23 * s, 0.38 * s], [0.18 * s, 0.38 * s], [0.02, 0.33 * s]], { cor, mat: 'liso', lados: 10 });
  const cordao = (a, b, cai, n, f) => { const p = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * cai, a[2] + (b[2] - a[2]) * q]; kit.tubo([p(0), p(0.25), p(0.5), p(0.75), p(1)], 0.012, { cor: '#3a3340', lados: 3, seg: 12 }); for (let i = 0; i < n; i++) f(...p((i + 0.5) / n), i); };

  /* ---------- terraço: a leitura ao ar livre ---------- */
  if (P.terraco) kit.em(P.terraco.x, P.terraco.y, 0, () => {
    kit.peca(new T.PlaneGeometry(12, D - 0.1), { mat: 'madeira', cor: '#b98557', uv: [4, 1.6], rx: -Math.PI / 2, y: 0.012, z: -D / 2 });
    kit.caixa(0, -0.05, 0.05, 12.4, 0.09, 0.24, { cor: tom(COR.pedra, '#fff6e2', 0.3), r: 0.02 }); grade(0.15, 0.04, 0.04, 11.8, 0.82);
    kit.caixa(0.1, 0, -D + 0.12, 12.1, 0.5, 0.22, { cor: '#f1e6d0', r: 0.02 }); kit.caixa(0.1, 0.5, -D + 0.12, 12.2, 0.07, 0.32, { cor: '#b95a39', r: 0.02 }); kit.caixa(6.1, 0, -D / 2, 0.22, 0.5, D, { cor: '#f1e6d0', r: 0.02 });
    kit.caixa(-5.86, 0, -D / 2, 0.24, H - 0.3, D - 0.12, { cor: '#f1e6d0', r: 0.02 }); // parede do poço, que ficava aberta para o terraço
    for (const x of [-5.35, 0.4, 6.0]) { kit.cilindro(x, 0, -0.32, 0.035, 2.15, { cor: '#1d2a33', lados: 6 }); kit.esfera(x, 2.19, -0.32, 0.06, { cor: COR.latao, mat: 'metal', lados: 6 }); }
    for (const [a, b] of [[-5.35, 0.4], [0.4, 6.0]]) cordao([a, 2.1, -0.32], [b, 2.1, -0.32], 0.42, 11, (x, y, z) => { kit.esfera(x, y - 0.07, z, 0.055, { mat: 'luz', cor: '#ffd488', lados: 5 }); kit.painel(x, y - 0.4, z + 0.05, 0.66, 0.66, { mat: 'halo', seg: 0.001, cor: COR.vela, forca: 0.42 }); });
    kit.em(-1.7, 0.012, -2.3, () => { // mesa de tarot, toalha com barra dourada, três cartas, vela e guarda-sol fechado
      kit.torno(0, 0, 0, [[0.7, 0.02], [0.62, 0.35], [0.6, 0.72], [0.55, 0.76], [0, 0.76]], { cor: COR.vinho, lados: 16 }); kit.torno(0, 0, 0, [[0.715, 0.05], [0.695, 0.13]], { cor: COR.latao, mat: 'metal', lados: 16 });
      for (let i = 0; i < 3; i++) kit.carta(i, -0.26 + i * 0.26, 0.77, 0.28, 0.21, 0.34, { rx: -0.5 }); kit.cilindro(0.42, 0.76, 0.05, 0.045, 0.16, { cor: COR.creme, lados: 7 }); kit.esfera(0.42, 0.97, 0.05, 0.035, { mat: 'luz', cor: '#ffc561', lados: 6, s: [1, 1.7, 1] });
      kit.cilindro(0, 0.7, -0.1, 0.03, 1.75, { cor: COR.nogueira, lados: 6 }); kit.torno(0, 1.15, -0.1, [[0.1, 0], [0.2, 0.18], [0.13, 0.75], [0.03, 1.2]], { cor: COR.creme, lados: 8 }); kit.torno(0, 1.42, -0.1, [[0.19, 0], [0.175, 0.09]], { cor: COR.cobalto, lados: 8 });
      for (const d of [-1, 1]) kit.em(d * 1.15, 0, 0.1, () => { kit.cilindro(0, 0.42, 0, 0.26, 0.06, { cor: COR.garrafa, mat: 'liso', lados: 12 }); for (let i = 0; i < 4; i++) kit.caixa(i % 2 ? 0.17 : -0.17, 0, i > 1 ? 0.15 : -0.15, 0.03, 0.43, 0.03, { cor: '#1d2a33', ...k0 }); kit.peca(new T.TorusGeometry(0.24, 0.022, 5, 14, Math.PI), { cor: '#1d2a33', x: d * 0.24, y: 0.62, ry: Math.PI / 2 }); for (const q of [-0.23, 0, 0.23]) kit.caixa(d * 0.24, 0.45, q, 0.025, q ? 0.2 : 0.4, 0.025, { cor: '#1d2a33', ...k0 }); });
    });
    for (const [x, z, s] of [[-4.3, -3.6, 1.15], [1.9, -3.7, 1], [4.7, -2.6, 1.2]]) kit.em(x, 0.012, z, () => { // limoeiros
      vaso(0, 0, 0, 1.35, x > 2 ? COR.cobalto : '#b95a39'); kit.cilindro(0, 0.4, 0, 0.045, 0.7, { cor: '#6e4b34', lados: 6 });
      for (let i = 0; i < 4; i++) kit.peca(new T.IcosahedronGeometry(0.33 + sorte(i) * 0.08, 1), { cor: ['#3f7046', '#4d7f49', '#355f3e'][i % 3], x: Math.cos(i * 2.4) * 0.22, y: 1.2 + (i % 3) * 0.17, z: Math.sin(i * 2.4) * 0.2 });
      for (let i = 0; i < 7; i++) kit.esfera(Math.cos(i * 1.1 + 0.6) * 0.43, 1.05 + sorte(i + 30) * 0.6, 0.22 + sorte(i) * 0.2, 0.062, { cor: '#f4cf3a', lados: 5 });
    }, 0, s);
    flores(3.2, 0.012, -0.35, 1.5, 9, VERM); flores(-3.9, 0.012, -0.35, 1.2, 7, ['#8d6bc4', '#b99be0']);
  });

  /* ---------- parede de fora, à esquerda: varandas e estendal ---------- */
  for (let i = 1; i < P.linhas; i++) kit.em(P.esq - 0.36, i * H, -2.4, () => {
    if (i % 2) {
      kit.caixa(0, 0.02, 0.02, 1.5, 2.5, 0.06, { cor: COR.pedra, r: 0.02 }); kit.painel(0, 0.1, 0.056, 1.1, 2.25, { mat: 'luz', cor: '#f7b564' }); for (const x of [-0.55, 0, 0.55]) kit.caixa(x, 0.1, 0.07, 0.05, 2.25, 0.04, { cor: COR.garrafa, ...k0 }); for (const y of [0.1, 0.85, 1.6]) kit.caixa(0, y, 0.07, 1.1, y < 0.2 ? 0.45 : 0.05, 0.04, { cor: COR.garrafa, ...k0 });
      kit.caixa(0, -0.08, 0.27, 2.2, 0.12, 0.54, { cor: COR.pedra, r: 0.02 }); grade(0, 0.04, 0.5, 2.1, 0.9); for (const d of [-1, 1]) for (let j = 0; j < 3; j++) kit.caixa(d * 1.05, 0.04, 0.08 + j * 0.15, 0.02, 0.9, 0.02, { cor: '#1d2a33', ...k0 }); flores(0, 0.7, 0.6, 1.5, 7, VERM);
    } else {
      kit.caixa(0, 0.7, 0.02, 1.2, 1.4, 0.06, { cor: COR.pedra, r: 0.02 }); kit.painel(0, 0.8, 0.056, 0.95, 1.2, { mat: 'luz', cor: '#e79a4a' }); kit.caixa(0, 0.8, 0.07, 0.05, 1.2, 0.04, { cor: COR.vidrado, ...k0 }); kit.caixa(0, 1.38, 0.07, 0.95, 0.05, 0.04, { cor: COR.vidrado, ...k0 });
      for (const d of [-1, 1]) kit.caixa(d * 1.45, 0.62, 0.2, 0.03, 0.03, 0.4, { cor: '#1d2a33', ...k0 }); cordao([-1.45, 0.63, 0.36], [1.45, 0.63, 0.36], 0.05, 6, (x, y, z, j) => { const h = [0.62, 0.34, 0.7, 0.4, 0.55, 0.3][j]; kit.caixa(x, y - h, z, [0.42, 0.2, 0.4, 0.3, 0.42, 0.16][j], h, 0.02, { cor: ['#f3efe4', '#c4623f', '#6f9ad6', '#f3efe4', '#e6c25a', '#7a2438'][j], ...k0 }); });
    }
  }, -Math.PI / 2);

  /* ---------- rua: passeio em ondas, escadinha corrida, pedra e carris ---------- */
  const L = 150, mx = (P.esq + P.dir) / 2, pedra = tom(COR.pedra, '#a99c88', 0.25);
  const chao = (x, y, z0, z1, w, o = {}) => kit.peca(new T.PlaneGeometry(w, z1 - z0), { mat: 'calcada', cor: '#d3c7b3', uv: [w / 1.15, (z1 - z0) / 1.15], rx: -Math.PI / 2, x, y, z: (z0 + z1) / 2, ...o });
  chao(mx, -0.3, -8, 1.72, L); // gente.js anda a -0,3 na faixa z = 1,6: nada pode ficar ali
  for (const [y, z, d] of [[-0.3, 1.85, 0.3], [-0.6, 2.13, 0.36], [-0.9, 2.42, 0.36]]) kit.caixa(mx, y - 0.32, z, L, 0.325, d, { cor: pedra, ...k0 }), kit.painel(mx, y - 0.27, z + d / 2 + 0.006, L, 0.21, { mat: 'azulejo', seg: 0.001, cor: '#d8d0c2', uv: [L / 0.42, 0.5] }); // degraus de lioz com espelho de azulejo
  chao(mx, -1.04, 5.7, 10.2, L); kit.caixa(mx, YR - 0.2, 5.55, L, 0.165 + 0.2, 0.3, { cor: pedra, ...k0 }); kit.caixa(mx, YR - 0.2, 10.35, L, 0.365, 0.3, { cor: pedra, ...k0 });
  soltos.rua = kit.solto(0, 0, 0, () => { for (const [a, b] of [[2.6, 5.4], [10.5, 46]]) chao(mx, YR, a, b, L, { mat: 'fosco', cor: '#cfc6c4', uv: [L / 1.3, (b - a) / 1.3] }); });
  for (const d of [-0.5, 0.5]) { kit.caixa(mx, YR, ZE + d, L, 0.012, 0.2, { cor: '#4a464c', ...k0 }); kit.caixa(mx, YR, ZE + d, L, 0.028, 0.06, { cor: '#c9ced6', mat: 'metal', ...k0 }); }
  // candeeiros de parede nos cunhais, postes só fora da casa
  for (const [x, d] of [[P.esq - 0.18, -1], [P.dir + 0.18, 1]]) { kit.tubo([[x, 1.95, 0.06], [x, 2.05, 0.4], [x, 2.38, 0.56], [x, 2.3, 0.66]], 0.028, { cor: '#1d2a33', lados: 5 }); kit.peca(new T.TorusGeometry(0.12, 0.018, 4, 10), { cor: '#1d2a33', x, y: 2.12, z: 0.24, ry: Math.PI / 2 }); lanterna(x, 1.78, 0.68); poca(x + d * 0.3, -0.28, 1.1, 1.5); }
  const pe = P.esq - 5.4, pd = P.dir + 5.6; poste(P.esq - 1.75, -0.3, 0.42); poste(pe, -0.3, 0.42); poste(P.dir + 1.9, -0.3, 0.5); poste(pd, -0.3, 0.5);
  const FESTA = [COR.vermelho, COR.eletrico, COR.cobalto, '#4d9a63', '#e37a86'], festao = (a, b) => cordao(a, b, 0.45, 13, (x, y, z, i) => { const s = new T.Shape(); s.moveTo(-0.13, 0); s.lineTo(0, -0.3); s.lineTo(0.13, 0); kit.peca(new T.ShapeGeometry(s), { cor: FESTA[i % 5], x, y, z: z + 0.01 }); });
  festao([P.esq - 0.4, 3.1, 0.3], [P.esq - 1.75, 2.32, 0.42]); festao([P.esq - 1.75, 2.32, 0.42], [pe, 2.32, 0.42]); festao([P.dir + 0.4, 3.1, 0.3], [P.dir + 1.9, 2.32, 0.5]); festao([P.dir + 1.9, 2.32, 0.5], [pd, 2.32, 0.5]);
  kit.em(P.dir + 0.55, -0.3, 1.15, () => { // marco do correio: o Arquivo
    kit.cilindro(0, 0, 0, 0.37, 0.16, { cor: '#1d1b20', lados: 18 }); kit.cilindro(0, 0.16, 0, 0.31, 1.12, { cor: COR.vermelho, mat: 'liso', lados: 20 }); kit.torno(0, 1.26, 0, [[0.31, 0], [0.39, 0.03], [0.39, 0.1], [0.3, 0.19], [0.12, 0.27], [0, 0.29]], { cor: '#c93a30', mat: 'liso', lados: 20 });
    kit.caixa(0, 1.02, 0.285, 0.34, 0.055, 0.06, { cor: '#140f12', ...k0 }); kit.caixa(0, 1.085, 0.3, 0.38, 0.03, 0.09, { cor: COR.latao, mat: 'metal', ...k0 }); kit.caixa(0, 0.52, 0.295, 0.27, 0.36, 0.035, { cor: COR.vidrado, r: 0.01 }); for (let i = 0; i < 3; i++) kit.caixa(0, 0.6 + i * 0.09, 0.315, 0.18, 0.025, 0.006, { cor: COR.cobalto, ...k0 });
    kit.peca(new T.TorusGeometry(0.315, 0.018, 4, 20), { cor: COR.latao, mat: 'metal', y: 0.36, rx: Math.PI / 2 });
  });
  const banco = (x, y, z, ry) => kit.em(x, y, z, () => { for (let i = 0; i < 3; i++) kit.caixa(0, 0.44, -0.16 + i * 0.16, 1.7, 0.045, 0.13, { cor: '#8a4f2c', ...k0 }); for (let i = 0; i < 3; i++) kit.caixa(0, 0.58 + i * 0.15, -0.27 - i * 0.03, 1.7, 0.11, 0.04, { cor: '#8a4f2c', ...k0 }); for (const d of [-0.7, 0.7]) { kit.caixa(d, 0, -0.27, 0.06, 0.95, 0.06, { cor: '#1d2a33', ...k0 }); kit.caixa(d, 0, 0.16, 0.06, 0.44, 0.06, { cor: '#1d2a33', ...k0 }); kit.caixa(d, 0.64, -0.05, 0.06, 0.04, 0.5, { cor: '#1d2a33', ...k0 }); } }, ry);
  banco(P.dir + 3.6, -0.3, 0.5, 0); banco(P.retrato ? -3.4 : -7, -1.04, 7.3, 0); banco(P.retrato ? 3.6 : 7, -1.04, 7.3, 0);
  const canteiro = (x, y, z, s = 1) => kit.em(x, y, z, () => { vaso(0, 0, 0, 1.5, '#b95a39'); for (let i = 0; i < 5; i++) kit.esfera(Math.cos(i * 2.4) * 0.2, 0.66 + (i % 3) * 0.1, Math.sin(i * 2.4) * 0.19, 0.15, { cor: i % 2 ? COR.folha : '#3d6a43', lados: 5 }); for (let i = 0; i < 8; i++) kit.esfera(Math.cos(i * 2.1) * 0.24, 0.74 + (i % 3) * 0.1, 0.1 + Math.sin(i * 2.1) * 0.18, 0.07, { cor: VERM[i % 3], lados: 4 }); }, 0, s);
  canteiro(P.dir + 2.55, -0.3, 0.6); canteiro(P.poco.x - 0.7, -0.3, 0.42, 0.62); canteiro(P.poco.x + 0.7, -0.3, 0.42, 0.62); for (const x of P.retrato ? [-6.4, 0, 6.6] : [-13, -3.4, 3.4, 12.6]) canteiro(x, -1.04, 7.2, 1.1);
  for (let x = P.esq - 8, i = 0; x < P.dir + 9; x += 2.8, i++) { kit.torno(x, -1.04, 5.95, [[0.1, 0], [0.06, 0.1], [0.06, 0.5], [0.095, 0.55], [0, 0.68]], { cor: '#26313a', mat: 'liso', lados: 6 }); } // pilaretes

  /* ---------- colina de Lisboa ---------- */
  const suave = (pts, u) => { let i = 1; while (i < pts.length - 1 && u > pts[i][0]) i++; const [a, va] = pts[i - 1], [b, vb] = pts[i], q = Math.max(0, Math.min(1, (u - a) / (b - a))); return va + (vb - va) * q * q * (3 - 2 * q); };
  const CAL = ['#f0e4cc', '#e8c987', '#e3a99a', '#a9c3d4', '#f0e4cc', '#b9cfae', '#dd9e74', '#efdcc0'], acesas = [];
  const piramide = () => { const g = new T.CylinderGeometry(0.12, 0.76, 1, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g; };
  const predio = () => { const g = new T.BoxGeometry(1, 1, 1), i = [...g.index.array]; g.setIndex([...i.slice(0, 12), ...i.slice(24, 30)]); return g; }; // só frente e lados
  const camadas = [ // z, crista da colina em (u, v), névoa, largura das casas, fileiras, cor do mato, trechos com casas
    { z: -15, c: [[-60, 3], [-24, 5.2], [-15, 4.4], [-11, 1.5], [11, 1.5], [15, 3.2], [24, 4.4], [60, 3]], q: 0.2, w: 3.3, f: 2, mato: '#6f8264', tem: (u) => Math.abs(u) > 11 },
    { z: -34, c: [[-70, 5], [-30, 7.4], [-17, 7.9], [-8, 6], [6, 6.6], [13, 5.8], [22, 5.6], [34, 7.2], [70, 5]], q: 0.36, w: 3.8, f: 2, mato: '#75896f', tem: (u) => u > -36 && u < 44 && (u < -9 || u > 0) },
    { z: -58, c: [[-80, 7], [-30, 9], [-14, 8.4], [-4, 9.4], [4.6, 11.3], [8, 10.9], [11, 8.6], [15, 6], [22, 0], [80, 0]], q: 0.46, w: 4.4, f: 3, mato: '#7f9379', tem: (u) => u > -34 && u < 14.5 && (u < -9 || u > 0) },
  ];
  soltos.fundo = kit.solto(0, 0, 0, () => {
    kit.peca(new T.PlaneGeometry(420, 12), { cor: tom('#8f8a72', NEVOA, 0.2), rx: -Math.PI / 2, y: -0.5, z: -12.5 });
    for (const [n, k] of camadas.entries()) {
      const t = longe(k.z), v = (u) => suave(k.c, u) * esc; let s = n * 1000;
      kit.recorte(0, 0, k.z - 3, (f) => { const p = (u, w) => Q(u, w, k.z - 3); f.moveTo(...p(-80, -14).slice(0, 2)); for (let u = -80; u <= 80; u += 4) f.lineTo(...p(u, v(u)).slice(0, 2)); f.lineTo(...p(80, -14).slice(0, 2)); }, 0.2, { cor: tom(k.mato, NEVOA, k.q) });
      for (let r = 0; r < k.f; r++) for (let u = -40 + r * 0.6; u < 46; u += k.w / t * (0.92 + sorte(++s) * 0.22)) {
        if (!k.tem(u) || sorte(s + 500) < 0.06) continue;
        const z = k.z + r * 1.1, w = k.w * (0.8 + sorte(s + 1) * 0.3), h = k.w * (1.15 + sorte(s + 2) * 0.75), [x, y] = Q(u, v(u) - r * (n === 2 ? 0.95 : 1.9) - 0.5, z), yb = y - h * 0.45, cor = tom(CAL[Math.floor(sorte(s + 3) * 8)], NEVOA, k.q);
        kit.peca(predio(), { cor, x, y: yb + h / 2 - 1, z, s: [w, h + 2, 2.2] }); kit.peca(piramide(), { cor: tom(TELHA[s % 5], NEVOA, k.q), x, y: yb + h + w * 0.13, z, s: [w * 1.08, w * 0.28, 2.6] });
        const col = n ? 2 : 3; for (let j = 0; j < col * 2; j++) { const jx = x + ((j % col) - (col - 1) / 2) * w * 0.28, jy = yb + h * (j < col ? 0.62 : 0.24); if (sorte(s * 7 + j) < 0.5) acesas.push([jx, jy, z + 1.16, w * 0.13, h * 0.2]); kit.painel(jx, jy, z + 1.13, w * 0.13, h * 0.2, { seg: 0.001, cor: tom('#4c5c74', NEVOA, k.q * 0.9) }); }
      }
    }
    const cipreste = (u, z, h, q) => { const n = camadas.find((c) => c.z === z), [x, y] = Q(u, suave(n.c, u) * esc, z + 2.6); kit.peca(new T.SphereGeometry(1, 6, 5), { cor: tom('#2f5340', NEVOA, q), x, y: y + h * 0.3, z: z + 2.6, s: [h * 0.15, h * 0.55, h * 0.15] }); };
    for (const u of [-19.5, -18.8, -13.9, 14.3, 15.1, 18.6, 25]) cipreste(u, -15, 3.4, 0.25); for (const u of [-23, -18.4, -14.2, 16.4, 27, 28]) cipreste(u, -34, 4, 0.42); for (const u of [1.4, 2.0, 8.6, 9.1, -9, -14]) cipreste(u, -58, 4.6, 0.55);
    const pb = tom('#d3b98c', NEVOA, 0.4), pe2 = tom('#b79a6c', NEVOA, 0.42); let q = Q(5.2, 10.95 * esc, -58.6); // Castelo de São Jorge
    const torre = (x, y, w, h, z) => { kit.caixa(x, y, z, w, h, 0.6, { cor: x % 2 ? pb : pe2, ...k0 }); for (let i = 0, n = Math.round(w / 0.17); i < n; i += 2) kit.caixa(x - w / 2 + (i + 0.5) * w / n, y + h, z + 0.24, w / n, 0.13, 0.1, { cor: pb, ...k0 }); };
    kit.em(...q, () => { torre(0, -0.6, 5, 1.15, 0); torre(-2.3, -0.6, 0.72, 1.75, 0.2); torre(-1.05, -0.6, 0.62, 1.95, 0.1); torre(0.35, -0.6, 0.95, 2.5, 0.1); torre(1.5, -0.6, 0.6, 1.8, 0.2); torre(2.4, -0.6, 0.66, 1.5, 0.2); kit.caixa(0.35, 1.9, 0.1, 0.03, 0.75, 0.03, { cor: pe2, ...k0 }); kit.caixa(0.55, 2.38, 0.1, 0.4, 0.25, 0.02, { cor: tom(COR.vermelho, NEVOA, 0.25), ...k0 }); for (const x of [-1.7, -0.35, 0.95, 1.95]) kit.caixa(x, -0.1, 0.32, 0.07, 0.24, 0.02, { cor: tom('#4c3f3a', NEVOA, 0.35), ...k0 }); }, 0, longe(-58.6));
    q = Q(-15.4, 7.2 * esc, -32); const br = tom('#f3eee2', NEVOA, 0.3), so = tom('#cdbf9f', NEVOA, 0.35); // Basílica da Estrela
    kit.em(...q, () => { kit.caixa(0, -1.5, 0, 2.6, 2.1, 0.8, { cor: br, ...k0 }); kit.recorte(0, 0.6, 0.3, (s) => { s.moveTo(-0.8, 0); s.lineTo(0.8, 0); s.lineTo(0, 0.4); }, 0.1, { cor: so }); kit.torno(0, 0.6, -0.1, [[0.62, 0], [0.62, 0.6], [0.7, 0.62], [0.62, 0.7], [0.56, 1.0], [0.36, 1.32], [0.14, 1.46], [0.14, 1.72], [0.02, 1.95]], { cor: br, lados: 12 }); for (const d of [-1, 1]) { kit.caixa(d * 1.12, 0.5, 0.1, 0.42, 0.95, 0.42, { cor: br, ...k0 }); kit.torno(d * 1.12, 1.45, 0.1, [[0.26, 0], [0.2, 0.16], [0.05, 0.36], [0.01, 0.6]], { cor: so, lados: 8 }); kit.caixa(d * 1.12, 0.9, 0.32, 0.14, 0.34, 0.02, { cor: tom('#4c5c74', NEVOA, 0.3), ...k0 }); } }, 0, longe(-32));
    // Tejo, a outra margem com o Cristo Rei e a ponte
    const agua0 = Q(40, 6.4 * esc, -60)[1]; kit.peca(new T.PlaneGeometry(420, 190), { mat: 'liso', cor: '#7fa6bd', rx: -Math.PI / 2, x: 190, y: agua0, z: -150 });
    const ZM = -104, tm = longe(ZM), marg = [[8, 9.2], [16, 10.1], [26, 10.6], [40, 10.0], [90, 9.2]]; kit.recorte(0, 0, ZM, (f) => { f.moveTo(...Q(6, 5 * esc, ZM).slice(0, 2)); for (let u = 6; u <= 90; u += 3) f.lineTo(...Q(u, suave(marg, u) * esc, ZM).slice(0, 2)); f.lineTo(...Q(90, 5 * esc, ZM).slice(0, 2)); }, 0.2, { cor: tom('#7f9488', NEVOA, 0.55) });
    kit.em(...Q(15.6, 10 * esc, ZM + 1), () => { kit.caixa(0, 0, 0, 0.3, 0.75, 0.1, { cor: br, ...k0 }); kit.caixa(0, 0.75, 0, 0.12, 0.42, 0.06, { cor: br, ...k0 }); kit.caixa(0, 0.98, 0, 0.5, 0.08, 0.06, { cor: br, ...k0 }); }, 0, tm);
    const verm = tom('#c2402f', NEVOA, 0.22), ZP = -70, tp = longe(ZP);
    kit.em(...Q(0, 10.35 * esc, ZP), () => {
      const T1 = 13.3, T2 = 25, alt = 2.5; kit.caixa(24, 0, 0, 34, 0.13, 0.2, { cor: verm, ...k0 }); kit.caixa(24, -0.16, 0, 34, 0.04, 0.16, { cor: verm, ...k0 });
      for (const x of [T1, T2]) { for (const d of [-0.2, 0.2]) kit.caixa(x + d, -4.5, 0, 0.11, alt + 4.5, 0.14, { cor: verm, ...k0 }); for (const y of [0.6, 1.3, 2.0, 2.42]) kit.caixa(x, y, 0, 0.4, 0.08, 0.1, { cor: verm, ...k0 }); for (const y of [0.98, 1.68]) for (const d of [-1, 1]) kit.peca(new T.BoxGeometry(0.7, 0.05, 0.06), { cor: verm, x, y, rz: d * 0.98 }); }
      const cabo = (a, b, ya, yb, f) => { const p = []; for (let i = 0; i <= 8; i++) { const m = i / 8; p.push([a + (b - a) * m, ya + (yb - ya) * m - Math.sin(m * Math.PI) * f, 0.1]); } kit.tubo(p, 0.035, { cor: verm, lados: 3, seg: 14 }); for (let i = 1; i < 16; i++) { const m = i / 16, y = ya + (yb - ya) * m - Math.sin(m * Math.PI) * f; if (y > 0.2) kit.caixa(a + (b - a) * m, 0.1, 0.1, 0.018, y - 0.1, 0.018, { cor: verm, ...k0 }); } };
      cabo(T1, T2, alt, alt, 2.15); cabo(7.6, T1, 0.2, alt, 0.55); cabo(T2, 36, alt, 0.2, 0.55);
    }, 0, tp);
  });
  soltos.janelas = kit.solto(0, 0, 0, () => {
    for (const [x, y, z, w, h] of acesas) kit.painel(x, y, z, w, h, { mat: 'luz', seg: 0.001, cor: sorte(x * 9) < 0.7 ? '#ffbe66' : '#ef9a4a' });
    for (let i = 0; i < 16; i++) { const [x, y, z] = Q(8.5 + i * 1.1, 10.55 * esc, -69.5); kit.painel(x, y, z, 0.22, 0.22, { mat: 'luz', cor: '#ffd9a0' }); }
  });

  /* ---------- céu ---------- */
  // no celular o cabeçalho começa em P.topo + 2,6: a lua cabe abaixo disso, por trás da ponta do telhado
  const [lu, lv, lr] = P.retrato ? [-6.2, P.topo + 1.6, 1.15] : [9.3, P.topo + 0.55, 1.65], ZL = -11, tl = longe(ZL), disco = (r, cor, lados = 40) => kit.peca(new T.CircleGeometry(r, lados), { mat: 'luz', cor });
  soltos.lua = kit.solto(...Q(lu, lv, ZL), () => {
    const R = lr * tl; kit.recorte(0, 0, 0, (s) => { s.absarc(0, 0, R, 0.62, Math.PI * 2 - 0.62, false); s.absarc(R * 0.44, 0, R * 0.69, -0.995, 0.995, true); }, 0.01, { mat: 'luz', cor: '#ffeec4', rz: 0.42 });
    for (const [a, b, r] of [[-0.62, 0.36, 0.1], [-0.76, -0.12, 0.07], [-0.45, -0.62, 0.085], [-0.42, 0.68, 0.055]]) kit.peca(new T.CircleGeometry(r * R, 14), { mat: 'luz', cor: '#f0d49a', x: a * R, y: b * R, z: 0.03 });
    kit.painel(0, -R * 2.7, -0.4, R * 5.4, R * 5.4, { mat: 'halo', seg: 0.001, cor: '#ffdf9e', forca: 0.42 });
  });
  soltos.estrelas = kit.solto(0, 0, 0, () => {
    const v0 = C[1] - 1.5, v1 = P.topo + 10; for (let i = 0; i < 150; i++) { const [x, y, z] = Q(-38 + sorte(i + 1) * 80, v0 + Math.sqrt(sorte(i + 400)) * (v1 - v0), -230), s = 0.3 + sorte(i + 800) ** 3 * 0.55; kit.painel(x, y, z, s, s, { mat: 'luz', cor: ['#fff6dd', '#c9d3ff', '#ffe3ae'][i % 3], rz: Math.PI / 4 }); }
    for (const [u, w] of P.retrato ? [[-2.2, 2.55], [1.2, 3.2], [6.6, 2.2], [3.4, 2.9], [-8.6, 0.4]] : [[3.4, 1.6], [6.6, 2.6], [12.6, 2.1], [-10.5, 2.6], [-3, 3], [15, -0.4], [13.6, -1.2]]) { const s = new T.Shape(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 0.3 : 1.15, a = j * Math.PI / 4; s[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const [x, y, z] = Q(u, P.topo + w, -228); kit.peca(new T.ShapeGeometry(s), { mat: 'luz', cor: '#ffdc93', x, y, z, s: P.retrato ? 0.75 : 1 }); }
  });
  soltos.sol = kit.solto(...Q(P.retrato ? -5.9 : 10.6, P.topo + (P.retrato ? 1.8 : 1.2), ZL), () => { disco(0.72 * tl, '#fff0bf'); kit.painel(0, -2.4, -0.3, 4.8, 4.8, { mat: 'halo', seg: 0.001, cor: '#ffdf8f', forca: 0.4 }); });
  const zt = P.retrato ? ZL : -120, tt = longe(zt); soltos.poente = kit.solto(...Q(P.retrato ? -5.7 : 8.9, P.retrato ? P.topo + 1.2 : 12.5, zt), () => { disco(1.35 * tt, '#ffb45c'); kit.painel(0, -4.4 * tt, -0.3, 8.8 * tt, 8.8 * tt, { mat: 'halo', seg: 0.001, cor: '#ff8a3c', forca: 0.42 }); });
  soltos.nuvens = kit.solto(0, 0, 0, () => {
    for (const [u, w, s] of P.retrato ? [[4.6, 2.6, 0.75], [-1.2, 3.5, 0.6], [8.6, -0.8, 0.7]] : [[5, 1.9, 0.95], [-8.4, 3.0, 0.9], [14.2, -0.3, 0.8]]) kit.em(...Q(u, P.topo + w, -24), () => { for (const [a, b, r] of [[0, 0.16, 0.62], [-0.75, 0, 0.44], [0.78, 0.02, 0.5], [-1.35, -0.1, 0.27], [1.42, -0.1, 0.3]]) kit.peca(new T.SphereGeometry(r, 10, 5), { cor: '#fffaf0', x: a, y: b, s: [1.25, 0.72, 0.5] }); }, 0, s * longe(-24));
  });
  const ps = P.retrato ? [lu - 0.15, lv + 0.27, 1.25] : [lu, lv, 2.3]; // o sinal nasce no lugar da lua
  soltos.sinal = kit.solto(...Q(ps[0], ps[1], ZL + 0.6), () => {
    const R = ps[2] * tl; disco(R, '#fff3cc'); kit.peca(new T.TorusGeometry(R * 0.965, R * 0.022, 4, 40), { mat: 'luz', cor: '#e9b65d' }); kit.painel(0, -R * 2, -0.3, R * 4, R * 4, { mat: 'halo', seg: 0.001, cor: '#ffe2a0', forca: 0.6 });
    kit.peca(new T.ShapeGeometry((() => { const s = new T.Shape(), m = [[0.055, 0.25], [0.12, 0.4], [0.17, 0.2], [0.27, 0.13], [0.42, 0.36, 0.62, 0.42], [0.8, 0.4, 0.9, 0.16], [0.74, 0.2, 0.66, -0.04], [0.54, 0.06, 0.45, -0.17], [0.32, -0.06, 0.24, -0.24], [0.1, -0.24, 0, -0.52]], e = []; s.moveTo(0, 0.25); let a = [0, 0.25]; for (const p of m) { p[2] === undefined ? s.lineTo(...p) : s.quadraticCurveTo(...p); e.push([a, p]); a = p.slice(-2); } for (const [o, p] of e.reverse()) p[2] === undefined ? s.lineTo(-o[0], o[1]) : s.quadraticCurveTo(-p[0], p[1], -o[0], o[1]); return s; })(), 8), { mat: 'luz', cor: '#141a3a', s: R, z: 0.12, y: R * 0.03 });
  });

  /* ---------- elétrico 28 ---------- */
  const FORA = P.dir + 17, dois8 = (x, y, z, e, cor) => { kit.tubo([[x - 0.17 * e, y + 0.09 * e, z], [x - 0.1 * e, y + 0.17 * e, z], [x - 0.03 * e, y + 0.08 * e, z], [x - 0.17 * e, y - 0.15 * e, z], [x - 0.02 * e, y - 0.15 * e, z]], 0.024 * e, { cor, lados: 4, seg: 14 }); for (const [yy, r] of [[0.085, 0.065], [-0.075, 0.08]]) kit.peca(new T.TorusGeometry(r * e, 0.024 * e, 4, 12), { cor, x: x + 0.12 * e, y: y + yy * e, z }); };
  soltos.eletrico = kit.solto(-FORA, YR, ZE, () => {
    const am = '#f6b915', bc = '#fff6e2', esc2 = '#2a2730', win = '#ffd894'; kit.caixa(0, 0.012, 0.05, 3.8, 0.012, 2.0, { cor: '#29262c', ...k0 }); kit.caixa(0, 0.2, 0, 3.0, 0.3, 1.5, { cor: esc2, r: 0.03 });
    for (const x of [-0.78, 0.78]) { for (const z of [-0.6, 0.72]) { kit.peca(new T.CylinderGeometry(0.25, 0.25, 0.1, 16), { cor: '#4b4a55', mat: 'metal', x, y: 0.27, z, rx: Math.PI / 2 }); kit.peca(new T.CylinderGeometry(0.09, 0.09, 0.13, 8), { cor: COR.latao, mat: 'metal', x, y: 0.27, z, rx: Math.PI / 2 }); } } kit.caixa(0, 0.34, 0.76, 2.2, 0.08, 0.08, { cor: '#3b3842', ...k0 });
    kit.caixa(0, 0.42, 0, 3.8, 0.86, 1.86, { cor: am, mat: 'liso', r: 0.16 }); kit.caixa(0, 1.2, 0, 3.7, 0.88, 1.8, { cor: bc, mat: 'liso', r: 0.12 }); // caixa amarela, cintura branca, tejadilho
    for (const [y, h] of [[0.52, 0.035], [1.14, 0.07], [1.25, 0.025]]) kit.caixa(0, y, 0, 3.72, h, 1.9, { cor: bc, mat: 'liso', ...k0 }); for (const x of [-1.18, -0.4, 0.4, 1.18]) { kit.caixa(x, 0.63, 0.94, 0.62, 0.025, 0.012, { cor: bc, ...k0 }); kit.caixa(x, 1.05, 0.94, 0.62, 0.025, 0.012, { cor: bc, ...k0 }); for (const d of [-1, 1]) kit.caixa(x + d * 0.31, 0.63, 0.94, 0.025, 0.44, 0.012, { cor: bc, ...k0 }); }
    for (let i = 0; i < 6; i++) { const x = -1.3 + i * 0.52; kit.caixa(x, 1.36, 0.9, 0.44, 0.6, 0.025, { cor: '#8a4f2c', r: 0.01 }); kit.painel(x, 1.395, 0.916, 0.37, 0.53, { mat: 'luz', cor: win }); kit.caixa(x, 1.75, 0.918, 0.37, 0.02, 0.01, { cor: '#8a4f2c', ...k0 }); }
    for (const [i, c] of [[1, '#3d2a4a'], [3, '#2d4b52'], [4, '#6a2f36']]) { const x = -1.3 + i * 0.52; kit.peca(new T.CircleGeometry(0.085, 10), { cor: '#5b3a2e', x, y: 1.67, z: 0.921 }); kit.peca(new T.CircleGeometry(0.15, 10, 0, Math.PI), { cor: c, x, y: 1.4, z: 0.921 }); } // passageiros
    for (const d of [-1, 1]) kit.em(d * 1.86, 0, 0, () => { // testeiras
      for (const x of [-0.56, 0, 0.56]) { kit.caixa(x, 1.34, 0, x ? 0.44 : 0.52, 0.6, 0.03, { cor: '#8a4f2c', r: 0.01 }); kit.painel(x, 1.38, 0.02, x ? 0.36 : 0.44, 0.52, { mat: 'luz', cor: win }); }
      kit.peca(new T.CylinderGeometry(0.16, 0.13, 0.1, 14), { cor: bc, mat: 'liso', y: 0.86, z: 0.07, rx: Math.PI / 2 }); kit.peca(new T.CircleGeometry(0.115, 14), { mat: 'luz', cor: d > 0 ? '#fff4cf' : '#ff7a55', y: 0.86, z: 0.125 }); kit.caixa(0, 0.3, 0.08, 1.5, 0.12, 0.14, { cor: esc2, r: 0.02 }); kit.caixa(0, 2.06, 0.05, 0.62, 0.3, 0.06, { cor: esc2, r: 0.02 }); dois8(0, 2.21, 0.09, 0.62, '#ffe9a8');
    }, d * Math.PI / 2);
    kit.caixa(0, 2.06, 0, 3.9, 0.1, 1.98, { cor: am, mat: 'liso', r: 0.045 }); kit.caixa(0, 2.15, 0, 3.5, 0.1, 1.6, { cor: '#e9e2d2', r: 0.045 }); kit.caixa(0, 2.23, 0, 2.3, 0.12, 0.95, { cor: '#d8cfbc', r: 0.04 });
    kit.caixa(-0.1, 2.14, 0.9, 1.0, 0.34, 0.06, { cor: COR.cobaltoFundo, r: 0.02 }); dois8(-0.1, 2.31, 0.945, 0.78, '#ffe9a8');
    for (const z of [-0.3, 0.3]) { kit.tubo([[-0.35, 2.34, z], [0.35, 2.5, z], [0, 2.64, z]], 0.018, { cor: '#3b3842', lados: 4, seg: 6, tensao: 0 }); } kit.caixa(0, 2.63, 0, 0.09, 0.03, 1.1, { cor: COR.latao, mat: 'metal', ...k0 });
    kit.painel(2.3, 0.1, 0.4, 1.7, 1.5, { mat: 'halo', seg: 0.001, cor: '#ffdb92', forca: 0.7 }); kit.painel(0, 0.6, 1.0, 4.4, 2.1, { mat: 'halo', seg: 0.001, cor: COR.vela, forca: 0.24 });
  });

  /* ---------- monta ---------- */
  const { grupo, tri, mats, descarta } = kit.fecha();
  const vivo = mats.luz.clone(), brilho = mats.halo.clone(), pedraRua = comLuz(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, map: paralelos(T, sorte) })); vivo.fog = vivo.toneMapped = false; // luas e lâmpadas de aviso: sem névoa e sem depender da hora
  soltos.rua.children[0].material = pedraRua;
  for (const n of ['lua', 'estrelas', 'sol', 'poente', 'sinal', 'verde', 'vermelha']) for (const m of soltos[n].children) m.material = m.name === 'halo' ? brilho : vivo;
  for (const n of ['fundo', 'nuvens', 'eletrico']) for (const m of soltos[n].children) { m.castShadow = false; if (n !== 'eletrico') m.receiveShadow = false; } // o mapa de sombra é fixo: o que anda não pode deixar rasto
  const S = soltos; let online = true, turno = 'dia', sinal = 0;
  const mostra = () => {
    const escuro = turno === 'noite'; S.lua.visible = escuro && sinal <= 0; S.estrelas.visible = escuro; S.sol.visible = turno === 'dia' && sinal <= 0; S.poente.visible = turno === 'tarde' && sinal <= 0;
    S.nuvens.visible = !escuro; S.janelas.visible = turno !== 'dia'; S.sinal.visible = sinal > 0; S.verde.visible = online; S.vermelha.visible = !online;
  };
  S.eletrico.visible = false; mostra();
  return {
    grupo, tri,
    aplica(M) { online = M.online; mostra(); },
    ambiente(a) { online = a.online; turno = a.turno; mats.luz.color.setScalar(0.74 + 0.26 * a.noite); mats.halo.color.setScalar(a.noite); mostra(); },
    /** Venda: a lua vira o morcego-sinal por 6 s. */
    evento(e) { if (e.tipo === 'venda') { sinal = 6; mostra(); } },
    /** Devolve true enquanto o elétrico passa. perto: câmera numa sala; ele não pode tapar a recepção. */
    tick(t, dt, perto) {
      const x = -FORA + (t % 42) * 2.6 * (P.retrato ? 1 : 1.25); S.eletrico.visible = t > 0 && x < FORA && !perto; S.eletrico.position.x = x; // t = 0 é a cena parada: sem elétrico
      if (!online) S.vermelha.visible = t % 1.4 < 0.8;
      S.nuvens.position.x = Math.sin(t * 0.03) * 1.5;
      if (sinal > 0) { sinal -= dt; const q = Math.min(1, (6 - sinal) / 0.45, sinal / 0.45); S.sinal.scale.setScalar(Math.max(0.001, q * q * (3 - 2 * q))); if (sinal <= 0) mostra(); }
      return S.eletrico.visible;
    },
    descarta() { pedraRua.map.dispose(); for (const m of [vivo, brilho, pedraRua]) m.dispose(); descarta(); },
  };
}
