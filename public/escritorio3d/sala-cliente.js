// Clientes: a sala da leitura. Mesa de veludo, bola de cristal, trono da taróloga e uma carta acesa na parede por venda do mês.
import { D } from './planta.js';
const COLUNAS = 6, CARTAS = COLUNAS * 4; // dois blocos de 6 x 2

/** Moldura vazada: y na base, b é a largura do perfil. */
export function moldura(kit, x, y, z, w, h, b, o = {}) {
  const ret = (s, a, c) => { s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath(); };
  kit.recorte(x, y + h / 2, z, (s) => { ret(s, w / 2, h / 2); const f = new kit.T.Shape(); ret(f, w / 2 - b, h / 2 - b); s.holes.push(f); }, 0.03, { cor: kit.COR.latao, mat: 'metal', bisel: 0.012, ...o });
}
/** Traçados: arco de volta perfeita (w = meia largura), estrela de n pontas e lua crescente. */
export const arco = (w, h) => (s) => { s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI); s.lineTo(-w, 0); };
export const estrela = (n, r1, r2) => (s) => { for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = i * Math.PI / n + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); };
export const lua = (r) => (s) => { const x = r * 0.73, y = r * 0.68, d = r * 0.4, b = Math.atan2(y, x - d); s.absarc(0, 0, r, Math.atan2(y, x), Math.PI * 2 - Math.atan2(y, x)); s.absarc(d, 0, Math.hypot(x - d, y), Math.PI * 2 - b, b, true); };

/** Aro leve (5 lados no tubo em vez de 8): os pequenos não mostram a diferença. */
export const anel = (kit, x, y, z, r, tubo, o = {}) => kit.peca(new kit.T.TorusGeometry(r, tubo, o.fios || 5, o.lados || 20, o.arco || Math.PI * 2), { ...o, x, y, z });

export default function cliente(kit, P) {
  const { COR, T } = kit, lado = P.salas.cliente.lado, fundo = -D, seda = '#8c2b46', ouro = { cor: COR.latao, mat: 'metal' }, nog = { cor: COR.nogueira, mat: 'madeira', uv: 0.6 };
  const chama = (x, y, z) => kit.torno(x, y, z, [[0, 0], [0.026, 0.04], [0, 0.115]], { cor: '#ffdc8c', mat: 'luz', lados: 6 });
  const vela = (x, y, z, h, r = 0.03) => { kit.torno(x, y, z, [[r * 0.8, 0], [r * 2, 0.03], [r, 0.045]], { ...ouro, lados: 6 }); kit.cilindro(x, y + 0.045, z, r, h, { cor: COR.creme, mat: 'liso', lados: 7 }); chama(x, y + 0.05 + h, z); };

  // lambrim baixo com frisos de latão
  kit.painel(0, 0.2, fundo + 0.02, 12, 1.06, { cor: '#54347a', mat: 'liso', seg: 2 }); kit.caixa(0, 1.26, fundo + 0.04, 12, 0.05, 0.08, { cor: COR.nogueira, mat: 'liso', r: 0.015 }); kit.caixa(0, 1.32, fundo + 0.03, 12, 0.015, 0.05, ouro);

  // tapeçaria em arco: noite de cobalto com um sol de raios atrás do trono
  kit.recorte(0, 0.2, fundo + 0.02, arco(1.06, 2.53), 0.03, { ...ouro, bisel: 0.012 }); kit.recorte(0, 0.24, fundo + 0.075, arco(0.98, 2.41), 0.01, { cor: '#24468c' });
  for (let i = 0; i < 15; i++) { const a = (i - 7) * Math.PI / 15, r = i % 2 ? 0.17 : 0.27; kit.recorte(-Math.sin(a) * 0.6, 1.67 + Math.cos(a) * 0.6, fundo + 0.09, (s) => { s.moveTo(-0.035, 0); s.lineTo(0.035, 0); s.lineTo(0, r); s.closePath(); }, 0.012, { ...ouro, rz: a }); }
  for (const [x, y, r] of [[-0.8, 1.3, 0.06], [0.8, 1.3, 0.06], [-0.66, 0.95, 0.045], [0.66, 0.95, 0.045], [-0.84, 0.7, 0.05], [0.84, 0.7, 0.05]]) kit.recorte(x, y, fundo + 0.09, estrela(4, r, r * 0.3), 0.012, ouro);

  // trono da taróloga: o assento fica na altura do posto
  kit.em(0, 0, -4.32, () => {
    for (const x of [-0.34, 0.34]) { for (const z of [-0.2, 0.22]) kit.caixa(x, 0, z, 0.06, 0.29, 0.06, { ...ouro, r: 0 }); kit.caixa(x * 1.2, 0.72, 0, 0.1, 0.07, 0.5, nog); kit.cilindro(x * 1.2, 0.46, 0.18, 0.03, 0.27, { ...ouro, lados: 8 }); }
    kit.caixa(0, 0.28, 0, 0.84, 0.1, 0.56, nog); kit.caixa(0, 0.37, 0.01, 0.74, 0.13, 0.5, { cor: seda, r: 0.05 });
    kit.recorte(0, 0.36, -0.36, arco(0.46, 1.62), 0.08, { ...nog, bisel: 0.02 }); kit.recorte(0, 0.5, -0.26, arco(0.37, 1.39), 0.03, { cor: seda, bisel: 0.025 });
    for (let i = 0; i < 8; i++) kit.esfera((i % 3 - 1) * 0.2 + (i > 5 ? 0.1 : 0), 1.72 - Math.floor(i / 3) * 0.2, -0.2, 0.018, { ...ouro, lados: 5 });
    for (const x of [-0.46, 0.46]) kit.torno(x, 1.54, -0.32, [[0.035, 0], [0.02, 0.05], [0.05, 0.11], [0, 0.18]], { ...ouro, lados: 8 });
    kit.recorte(0, 2.12, -0.33, lua(0.15), 0.03, { ...ouro, rz: 0.5, bisel: 0.01 });
  });

  // mesa redonda vista de frente: elipse, para não atravessar o morcego nem o lead da segunda fileira
  const bola = [-0.46, 1.14, 0.04]; let brilho;
  kit.em(0, 0, -3.67, () => {
    const pano = (pts, cor, o) => { // toalha: as pregas crescem para baixo
      const g = new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 60, Math.PI), p = g.attributes.position; // a emenda fica atrás
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + Math.cos(Math.atan2(x, z) * 15) * Math.max(0, 0.76 - p.getY(i)) * 0.055; p.setX(i, x * k); p.setZ(i, z * k); }
      g.computeVertexNormals(); kit.peca(g, { cor, s: [1, 1, 0.45], ...o });
    };
    pano([[0.965, 0.03], [0.955, 0.3], [0.94, 0.6]], seda); pano([[0.972, 0.03], [0.971, 0.1]], COR.latao, { mat: 'metal' });
    pano([[0.955, 0.56], [0.945, 0.74], [0.91, 0.812], [0.001, 0.812]], '#24468c'); pano([[0.962, 0.55], [0.96, 0.595]], COR.latao, { mat: 'metal' });
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; kit.recorte(Math.sin(a) * 0.985, 0.68, Math.cos(a) * 0.985 * 0.45, estrela(i % 2 ? 4 : 8, 0.05, 0.02), 0.006, { ...ouro, ry: a * 0.7 }); }
    const [bx, by, bz] = bola; kit.torno(bx, 0.812, bz, [[0.15, 0], [0.16, 0.025], [0.06, 0.05], [0.08, 0.08], [0.15, 0.14]], ouro);
    kit.esfera(bx, by, bz, 0.22, { mat: 'vidro', cor: '#efe4ff', lados: 16 }); kit.esfera(bx - 0.07, by + 0.1, bz + 0.17, 0.022, { mat: 'luz', cor: '#ffffff', lados: 8, s: [1.5, 0.8, 0.4] });
    brilho = kit.solto(bx, by, bz, () => { kit.esfera(0, 0, 0, 0.13, { mat: 'luz', cor: '#c9a6ff', lados: 12 }); kit.esfera(-0.02, 0.02, 0.05, 0.085, { mat: 'luz', cor: '#f3e6ff', lados: 9 }); kit.painel(0, -0.5, 0.24, 1, 1, { mat: 'halo', cor: '#b48cff', forca: 0.55 }); });
    kit.lampada(bx, by, bz + 0.1, { r: 0, cor: '#c7a2ff', int: 0.4, halo: 0.01, alcance: 1.2 });
    kit.caixa(0.45, 0.812, 0.12, 0.34, 0.05, 0.12, { ...ouro, r: 0.015 }); for (let i = 0; i < 5; i++) { const a = (2 - i) * 0.3; kit.carta([0, 4, 1, 3, 2][i], 0.45 - Math.sin(a) * 0.23, 0.9 + Math.cos(a) * 0.23 - 0.19, 0.1 + i * 0.009, 0.22, 0.38, { rz: a, rx: -0.12 }); }
    vela(0.8, 0.812, -0.02, 0.17); vela(-0.8, 0.812, 0, 0.1); vela(-0.72, 0.812, -0.12, 0.2);
  });

  // candelabros de pé, um de cada lado do arco
  for (const d of [-1, 1]) kit.em(d * 1.4, 0, -4.6, () => {
    kit.torno(0, 0, 0, [[0.2, 0], [0.19, 0.04], [0.06, 0.1], [0.03, 0.2], [0.05, 0.75], [0.025, 0.82], [0.025, 1.5], [0.05, 1.56], [0.02, 1.62], [0.02, 1.85]], { ...ouro, lados: 10 });
    for (const r of [0.13, 0.26]) { anel(kit, 0, 1.76, 0, r, 0.014, { ...ouro, arco: Math.PI, rz: Math.PI, lados: 9 }); for (const e of [-1, 1]) vela(e * r, 1.75, 0, 0.12, 0.024); }
    vela(0, 1.84, 0, 0.14, 0.026); kit.lampada(0, 2.0, 0.08, { r: 0, int: 2.1, halo: 0.85, alcance: 3.4 });
  });

  // vinte e quatro molduras; a ordem vai do centro para fora, fileira de cima primeiro, e assim qualquer número fica equilibrado
  const lugar = (i) => { const c = Math.floor((i % 12) / 2); return [(i % 2 ? 1 : -1) * (2.04 + c * 0.525), i < 12 ? 2.1 : 1.42]; };
  for (let i = 0; i < CARTAS; i++) { const [x, y] = lugar(i); moldura(kit, x, y, fundo + 0.02, 0.43, 0.6, 0.045); kit.painel(x, y + 0.03, fundo + 0.014, 0.37, 0.54, { cor: '#2b1a3e' }); }
  const ganhas = kit.solto(0, 0, 0, () => { for (let i = 0; i < CARTAS; i++) { // mesma conta de vértices por carta em cada material: aplica() corta a lista
    const [x, y] = lugar(i); kit.carta(i * 3 % 8, x, y + 0.055, fundo + 0.03, 0.32, 0.49, { cor: new T.Color(1.15, 1.08, 0.98) });
    kit.painel(x, y - 0.2, fundo + 0.012, 0.8, 1, { mat: 'halo', cor: '#ffc878', forca: 0.95 }); kit.painel(x, y + 0.562, fundo + 0.066, 0.2, 0.024, { mat: 'luz', cor: '#fff0c8' });
  } });

  // armário de boticário: gavetas, frascos, almofariz e velas
  kit.em(-3.3, 0, -4.68, () => {
    kit.caixa(0, 0, 0, 2.5, 0.1, 0.5, { cor: '#3c2219', r: 0 }); kit.caixa(0, 0.1, 0, 2.4, 0.84, 0.46, nog); kit.caixa(0, 0.94, 0.02, 2.54, 0.06, 0.54, { cor: COR.carvalho, mat: 'liso', r: 0.02 });
    for (let i = 0; i < 15; i++) { const x = (i % 5 - 2) * 0.46, y = 0.16 + Math.floor(i / 5) * 0.255; kit.caixa(x, y, 0.235, 0.41, 0.215, 0.03, { cor: i % 4 ? '#7a4a33' : '#8a5638', mat: 'liso', r: 0 }); kit.esfera(x, y + 0.11, 0.262, 0.022, { ...ouro, lados: 5 }); }
    for (const [i, c] of ['#3a8f7a', '#c4623f', '#4d78c4', '#b98a2c', '#9a3b63', '#4d7a4a'].entries()) {
      const x = -0.75 + i * 0.27, h = [0.24, 0.32, 0.2, 0.28, 0.22, 0.34][i], r = i % 2 ? 0.075 : 0.1;
      kit.torno(x, 1, 0, [[r, 0], [r, h * 0.62], [0.04, h * 0.8], [0.04, h], [0.055, h + 0.01]], { mat: 'vidro', cor: '#ffffff', lados: 8 }); kit.torno(x, 1.008, 0, [[r * 0.9, 0], [r * 0.9, h * 0.5], [0, h * 0.5]], { cor: c, mat: 'liso', lados: 7 }); kit.cilindro(x, 1 + h - 0.02, 0, 0.036, 0.07, { cor: COR.carvalho, lados: 8 });
    }
    kit.torno(0.95, 1, 0.02, [[0.07, 0], [0.05, 0.04], [0.12, 0.17], [0.1, 0.17], [0, 0.06]], { ...ouro, lados: 14 }); kit.cilindro(1.0, 1.08, 0.02, 0.018, 0.24, { cor: COR.pedra, lados: 7, rz: -0.5 });
    vela(-1.12, 1, 0.08, 0.16, 0.035); vela(-1.0, 1, -0.06, 0.28, 0.035); kit.lampada(-1.06, 1.45, 0.1, { r: 0, int: 1.35, halo: 0.6, alcance: 3 });
  });
  // estante baixa: livros, esfera armilar, mocho de latão e velas
  kit.em(3.3, 0, -4.7, () => {
    kit.caixa(0, 0, 0, 2.5, 0.1, 0.46, { cor: '#3c2219', r: 0 }); kit.painel(0, 0.1, -0.18, 2.4, 0.86, { cor: '#2a1712' }); kit.caixa(0, 0.94, 0.02, 2.54, 0.06, 0.5, { cor: COR.carvalho, mat: 'liso', r: 0.02 }); kit.caixa(0, 0.5, 0, 2.4, 0.035, 0.4, { ...nog, r: 0 });
    for (const x of [-1.2, -0.4, 0.4, 1.2]) kit.caixa(x, 0.1, 0, 0.07, 0.85, 0.42, { ...nog, r: 0 });
    for (let f = 0; f < 2; f++) for (let q = 0; q < 3; q++) { let x = -1.14 + q * 0.8; for (let i = 0; i < 9; i++) { const n = f * 40 + q * 12 + i, w = 0.05 + kit.sorte(n) * 0.035, h = 0.27 + kit.sorte(n + 500) * 0.1; if (x + w > -0.46 + q * 0.8) break; kit.caixa(x + w / 2, f ? 0.54 : 0.1, 0.02, w - 0.004, h, 0.26, { r: 0, cor: [COR.vinho, COR.cobalto, COR.garrafa, COR.latao, '#5b3a7d', '#a3563a', '#c9b48c'][Math.floor(kit.sorte(n + 900) * 7)] }); x += w; } }
    kit.torno(-0.55, 1, 0, [[0.11, 0], [0.1, 0.02], [0.02, 0.05], [0.02, 0.16]], { ...ouro, lados: 12 }); kit.esfera(-0.55, 1.33, 0, 0.06, { cor: '#2f5cab', mat: 'liso', lados: 9 }); for (const [rx, ry] of [[0, 0.3], [1.3, 0], [0.4, 1.3]]) anel(kit, -0.55, 1.33, 0, 0.17, 0.01, { ...ouro, rx, ry, lados: 16, fios: 4 }); // esfera armilar
    for (const [i, c] of [COR.garrafa, COR.vinho, COR.cobalto].entries()) kit.caixa(0.15 + i * 0.02, 1 + i * 0.06, 0, 0.42 - i * 0.05, 0.055, 0.28, { cor: c, r: 0, ry: i * 0.12 }); kit.torno(0.17, 1.18, 0, [[0.05, 0], [0.09, 0.05], [0.08, 0.13], [0, 0.18]], { cor: '#dcd2f2', mat: 'liso', lados: 8 });
    vela(1.12, 1, 0.08, 0.14, 0.035); vela(0.99, 1, -0.05, 0.26, 0.035); vela(0.84, 1, 0.06, 0.1, 0.035); kit.lampada(1.02, 1.45, 0.1, { r: 0, int: 1.35, halo: 0.6, alcance: 3 });
  });

  // cortinas de veludo com cintura na braçadeira, varão e barra dourada
  const veludo = (d, y0, y1, n, z, o) => {
    const g = new T.PlaneGeometry(1, 1, 28, n), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, y = y0 + (p.getY(i) + 0.5) * (y1 - y0), w = 0.78 + y * 0.12 - 0.55 * Math.exp(-(((y - 1.2) / 0.42) ** 2)); p.setXYZ(i, d * 5.96 + (d < 0 ? u : u - 1) * w, y, z + Math.sin(u * Math.PI * 14) * 0.05); }
    g.computeVertexNormals(); kit.peca(g, o);
  };
  for (const d of [-1, 1]) {
    veludo(d, 0.03, 2.72, 8, -4.72, { cor: seda }); veludo(d, 0.03, 0.11, 1, -4.708, ouro); kit.caixa(d * 5.77, 1.16, -4.71, 0.4, 0.07, 0.16, { ...ouro, r: 0.03 }); kit.esfera(d * 5.52, 1.19, -4.66, 0.045, { ...ouro, lados: 10 });
    kit.torno(d * 5.52, 0.84, -4.64, [[0.045, 0], [0.03, 0.2], [0.035, 0.24], [0, 0.3]], { ...ouro, lados: 8 }); // borla
    kit.cilindro(d * 5.42, 2.2, -4.72, 0.025, 1.1, { ...ouro, lados: 8, rz: Math.PI / 2 }); kit.esfera(d * 4.86, 2.75, -4.72, 0.055, { ...ouro, lados: 8 });
    for (const z of d === lado ? [-2.9] : [-3.5, -2.3, -1.1]) kit.em(d * 5.97, 1.35, z, () => { moldura(kit, 0, 0, 0.02, 0.62, 1, 0.06); kit.carta(z < -3 ? 5 : z < -2 ? 6 : 1, 0, 0.055, 0.02, 0.5, 0.88); }, -d * Math.PI / 2);
  }

  // tapete oval: noite com um sol
  for (const [i, [r, c]] of [[2.75, seda], [2.6, COR.latao], [2.54, '#27427f']].entries()) kit.peca(new T.CircleGeometry(r, 44), { cor: c, y: 0.012 + i * 0.008, z: -1.75, rx: -Math.PI / 2, s: [1, 0.42, 1] });
  kit.recorte(0, 0.034, -1.75, estrela(12, 0.85, 0.42), 0.004, { cor: COR.latao, rx: -Math.PI / 2, s: [1.6, 0.85, 1] }); kit.peca(new T.CircleGeometry(0.42, 28), { cor: seda, y: 0.046, z: -1.75, rx: -Math.PI / 2, s: [1.5, 0.8, 1] });

  return {
    aplica(M) { const n = Math.min(CARTAS, M.mes || 0); for (const m of ganhas.children) m.geometry.setDrawRange(0, m.geometry.attributes.position.count / CARTAS * n); },
    tick(t) { brilho.scale.setScalar(1 + Math.sin(t * 1.3) * 0.07 + Math.sin(t * 3.1) * 0.025); },
  };
}
