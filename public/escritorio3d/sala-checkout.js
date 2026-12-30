// Checkout: a bilheteira da casa. Grade de latão em arco, caixa registradora, cofre e a ampulheta do pagamento pendente.
import { D } from './planta.js';
import { anel, moldura, arco, estrela, lua } from './sala-cliente.js';

export default function checkout(kit, P) {
  const { COR, T } = kit, lado = P.salas.checkout.lado, fundo = -D, ouro = { cor: COR.latao, mat: 'metal' }, nog = { cor: COR.nogueira, mat: 'madeira', uv: 0.6 }, escuro = '#143d34', cobre = { cor: '#c07a4a', mat: 'metal' };
  /** Luminária de banqueiro: cúpula de vidro verde em calha, com a lâmpada à vista por baixo. */
  const banqueiro = (x, y, z) => kit.em(x, y, z, () => {
    kit.torno(0, 0, 0, [[0.12, 0], [0.11, 0.025], [0.03, 0.05], [0.018, 0.1], [0.018, 0.34]], { ...ouro, lados: 10 }); kit.tubo([[0, 0.32, 0], [0, 0.46, -0.03], [0, 0.47, 0.04]], 0.012, { ...ouro, seg: 4, lados: 5 });
    kit.peca(new T.CylinderGeometry(0.1, 0.1, 0.42, 10, 1, false, 0, Math.PI), { cor: '#37a578', mat: 'liso', rz: Math.PI / 2, y: 0.36, z: 0.04 }); for (const d of [-1, 1]) kit.esfera(d * 0.215, 0.4, 0.04, 0.02, { ...ouro, lados: 5 });
    kit.caixa(0, 0.325, 0.04, 0.4, 0.035, 0.17, { cor: '#ffe6ac', mat: 'luz', r: 0.015 }); kit.lampada(0, 0.3, 0.16, { r: 0, int: 1.05, halo: 0.55, alcance: 2.4 });
  });

  // lambrim almofadado
  kit.painel(0, 0.2, fundo + 0.02, 12, 1, { cor: COR.garrafa, mat: 'liso', seg: 2 }); kit.caixa(0, 1.2, fundo + 0.04, 12, 0.06, 0.09, { cor: COR.nogueira, mat: 'liso', r: 0.015 }); kit.caixa(0, 1.27, fundo + 0.03, 12, 0.015, 0.05, ouro);
  for (const i of [0, 1, 2, 3, 5, 8]) moldura(kit, -5.2 + i * 1.3, 0.3, fundo + 0.02, 1.1, 0.78, 0.03, { cor: '#2c6a5a', mat: 'liso' });

  // bilheteira
  kit.em(3, 0, -3.6, () => {
    kit.caixa(0, 0, 0, 3.24, 0.12, 0.72, { cor: '#3c2219', r: 0 }); kit.caixa(0, 0.12, 0, 3.16, 0.9, 0.64, { ...nog, r: 0 }); kit.caixa(0, 1.02, 0.005, 3.34, 0.08, 0.76, { cor: COR.pedra, mat: 'liso', r: 0.025 });
    kit.painel(0, 0.2, 0.33, 3.0, 0.75, { mat: 'azulejo', uv: [6, 1.5] }); for (const y of [0.15, 0.95]) kit.caixa(0, y, 0.33, 3.12, 0.05, 0.03, { ...ouro, r: 0 });
    for (const x of [-1.52, -0.75, 0.75, 1.52]) { kit.caixa(x, 0.12, 0.335, 0.14, 0.88, 0.05, { ...nog, r: 0 }); kit.recorte(x, 0.56, 0.36, estrela(4, 0.055, 0.02), 0.008, ouro); }
    // grade: painéis de varas nos lados, arco em leque no meio, vão livre para o morcego
    const z = -0.24, vara = (x, y0, y1, r = 0.012) => kit.cilindro(x, y0, z, r, y1 - y0, { ...ouro, lados: 6 });
    for (const d of [-1, 1]) {
      for (const x of [0.74, 1.56]) { vara(d * x, 1.1, 2.06, 0.032); kit.torno(d * x, 2.04, z, x > 1 ? [[0.05, 0], [0.03, 0.04], [0.065, 0.11], [0, 0.22]] : [[0.055, 0], [0.055, 0.05]], { ...ouro, lados: 10 }); }
      for (let i = 1; i < 7; i++) vara(d * (0.74 + i * 0.117), 1.12, 2.02); for (const y of [1.13, 1.55, 1.74, 2.0]) kit.caixa(d * 1.15, y, z, 0.82, 0.03, 0.03, { ...ouro, r: 0 });
      for (let i = 0; i < 4; i++) anel(kit, d * (0.857 + i * 0.196), 1.66, z + 0.01, 0.07, 0.011, { ...ouro, lados: 10, fios: 3 });
      kit.recorte(d * 1.15, 2.03, z - 0.015, (s) => { s.moveTo(-0.38, 0); s.quadraticCurveTo(-0.1, 0.05, 0, 0.24); s.quadraticCurveTo(0.1, 0.05, 0.38, 0); s.lineTo(-0.38, 0); }, 0.03, ouro);
    }
    anel(kit, 0, 2.03, z, 0.72, 0.036, { ...ouro, arco: Math.PI, lados: 18 }); anel(kit, 0, 2.03, z, 0.6, 0.014, { ...ouro, arco: Math.PI, lados: 16, fios: 3 }); kit.caixa(0, 2.0, z, 1.44, 0.045, 0.045, { ...ouro, r: 0 });
    for (let i = 0; i < 9; i++) { const a = (i + 0.5) * Math.PI / 9; kit.tubo([[Math.cos(a) * 0.28, 2.03 + Math.sin(a) * 0.28, z], [Math.cos(a) * 0.72, 2.03 + Math.sin(a) * 0.72, z]], 0.012, { ...ouro, seg: 1, lados: 5 }); }
    kit.recorte(0, 2.03, z - 0.02, (s) => { s.absarc(0, 0, 0.29, 0, Math.PI); s.closePath(); }, 0.04, { cor: COR.vinho, mat: 'liso', bisel: 0.01 }); anel(kit, 0, 2.03, z + 0.03, 0.29, 0.016, { ...ouro, arco: Math.PI, lados: 12, fios: 4 }); kit.recorte(0, 2.17, z + 0.035, lua(0.095), 0.012, { ...ouro, rz: 0.5 });
    // caixa registradora
    kit.em(-1.1, 1.1, 0.13, () => {
      kit.caixa(0, 0, 0, 0.62, 0.15, 0.44, { ...nog, r: 0 }); kit.caixa(0, 0.025, 0.215, 0.54, 0.1, 0.02, { cor: '#7a4a33', mat: 'liso', r: 0 }); kit.esfera(0, 0.075, 0.24, 0.02, { ...ouro, lados: 8 });
      kit.recorte(-0.27, 0.15, 0, (s) => { s.moveTo(0.19, 0); s.lineTo(-0.2, 0); s.lineTo(-0.2, 0.05); s.lineTo(0, 0.28); s.quadraticCurveTo(0.02, 0.36, 0.05, 0.36); s.lineTo(0.19, 0.36); s.closePath(); }, 0.54, { ...ouro, ry: Math.PI / 2, bisel: 0.012 });
      for (let i = 0; i < 20; i++) { const q = 0.18 + Math.floor(i / 5) * 0.22; kit.caixa((i % 5 - 2) * 0.095, 0.2 + 0.23 * q - 0.004, 0.208 - 0.2 * q, 0.056, 0.035, 0.05, { cor: i % 5 === 4 ? COR.vermelho : COR.carta, mat: 'liso', r: 0, rx: 0.85 }); }
      kit.caixa(0, 0.51, -0.11, 0.5, 0.18, 0.13, { ...ouro, r: 0.03 }); kit.painel(0, 0.54, -0.04, 0.4, 0.12, { cor: '#fff0c4', mat: 'luz' }); for (let i = 0; i < 3; i++) kit.caixa(-0.1 + i * 0.1, 0.56, -0.038, [0.05, 0.025, 0.05][i], 0.08, 0.01, { cor: COR.vinho, r: 0 });
      kit.recorte(0, 0.69, -0.13, (s) => { s.absarc(0, 0, 0.13, 0, Math.PI); s.closePath(); }, 0.03, { ...ouro, bisel: 0.01 }); kit.esfera(0, 0.75, -0.08, 0.03, { cor: COR.vermelho, mat: 'liso', lados: 8 });
      kit.tubo([[0.28, 0.3, -0.02], [0.35, 0.3, -0.02], [0.36, 0.38, 0.04], [0.36, 0.48, 0.09]], 0.014, { ...cobre, lados: 6 }); kit.esfera(0.36, 0.51, 0.1, 0.032, { cor: COR.nogueira, mat: 'liso', lados: 8 });
    });
    // terminal de cartão, inclinado para quem paga
    kit.em(0.5, 1.1, 0.2, () => {
      const a = 0.75, no = (s, n) => [Math.sin(a) * n + Math.cos(a) * -s, 0.12 + Math.cos(a) * n + Math.sin(a) * s]; // s sobe pela face, n sai dela
      kit.caixa(0, 0, -0.03, 0.12, 0.1, 0.1, { cor: COR.ferro, mat: 'liso', r: 0 });
      const face = (x, s, n, w, h, d, o) => { const [pz, py] = no(s, n); kit.caixa(x, py - d / 2, pz, w, d, h, { r: 0, ...o, rx: a }); };
      face(0, 0, 0, 0.19, 0.32, 0.05, { cor: COR.ferro, mat: 'liso', r: 0.02 }); face(0, 0.08, 0.028, 0.15, 0.11, 0.008, { cor: '#bff0d8', mat: 'luz' });
      for (let i = 0; i < 9; i++) face((i % 3 - 1) * 0.05, -0.02 - Math.floor(i / 3) * 0.035, 0.028, 0.036, 0.022, 0.012, { cor: i === 8 ? COR.folha : COR.pedra });
      face(0, -0.16, 0, 0.11, 0.1, 0.008, { cor: COR.eletrico }); // cartão enfiado
    });
    for (const [i, [x, zz, h]] of [[-0.5, 0.18, 0.05], [-0.4, 0.24, 0.03], [-0.4, 0.1, 0.09], [-0.5, 0.18, 0], [-0.4, 0.1, 0]].entries()) kit.cilindro(x, i < 3 ? 1.1 : 1.15 + (i - 3) * 0.04, zz, 0.042, i < 3 ? h : 0.03, { ...(i < 3 ? ouro : cobre), lados: 10 });
    banqueiro(1.15, 1.1, 0.12);
  });
  kit.torno(3, 0, -4.25, [[0.2, 0], [0.18, 0.03], [0.03, 0.08], [0.03, 0.6], [0.12, 0.64]], { ...ouro, lados: 9 }); kit.torno(3, 0.63, -4.25, [[0.19, 0], [0.21, 0.04], [0.18, 0.09], [0, 0.09]], { cor: COR.vinho, lados: 12 }); // banquinho
  // escaninho de cartas atrás do morcego
  kit.em(3, 1.32, fundo + 0.03, () => {
    kit.painel(0, 0, 0.005, 3.1, 1.3, { cor: '#2c1913' }); kit.caixa(0, 1.29, 0.1, 3.3, 0.06, 0.24, { ...nog, r: 0 }); kit.caixa(0, -0.03, 0.09, 3.22, 0.05, 0.2, { ...nog, r: 0 });
    for (let i = 0; i < 9; i++) kit.caixa(-1.55 + i * 0.3875, 0, 0.09, 0.03, 1.3, 0.17, { ...nog, r: 0 }); for (let i = 1; i < 4; i++) kit.caixa(0, i * 0.325, 0.09, 3.1, 0.022, 0.16, { ...nog, r: 0 });
    for (let i = 0; i < 32; i++) { const c = i % 8, f = i >> 3, s = kit.sorte(i + 70); if (s < 0.3 || (f < 2 && (c === 3 || c === 4))) continue; const x = -1.356 + c * 0.3875, y = f * 0.325 + 0.012; // atrás da cabeça do morcego fica escuro
      kit.caixa(x + (s - 0.6) * 0.1, y, 0.08, 0.24, 0.13 + s * 0.08, 0.05, { cor: s > 0.75 ? '#a88d63' : '#c9b58e', r: 0, rz: (s - 0.65) * 0.25 }); if (s > 0.55) kit.cilindro(x + (s - 0.6) * 0.1, y + 0.08, 0.108, 0.028, 0.012, { cor: COR.vermelho, mat: 'liso', lados: 6, rx: Math.PI / 2 }); }
  });
  kit.cilindro(3, 2.7, -4.45, 0.008, 0.4, { cor: COR.ferro, lados: 5 }); kit.torno(3, 2.5, -4.45, [[0.2, 0], [0.17, 0.08], [0.05, 0.17], [0.03, 0.22]], { cor: '#37a578', mat: 'liso', lados: 12 }); kit.esfera(3, 2.48, -4.45, 0.07, { mat: 'luz', cor: '#ffe9bf', lados: 8 }); kit.lampada(3, 2.48, -4.42, { r: 0, int: 1.5, halo: 0.75 });

  // nicho e ampulheta: o tempo que resta para pagar
  let relogio;
  kit.recorte(-0.1, 0.2, fundo + 0.02, arco(0.74, 2.5), 0.04, { ...ouro, bisel: 0.012 }); kit.recorte(-0.1, 0.24, fundo + 0.08, arco(0.67, 2.39), 0.01, { cor: escuro });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; kit.peca(new T.CircleGeometry(i % 3 ? 0.02 : 0.038, 8), { ...ouro, x: -0.1 + Math.sin(a) * 0.56, y: 1.73 + Math.cos(a) * 0.56, z: fundo + 0.1 }); } // doze horas em volta
  kit.em(-0.1, 0, -4.38, () => {
    kit.caixa(0, 0, 0, 0.62, 0.12, 0.56, { cor: COR.pedra, r: 0 }); kit.caixa(0, 0.12, 0, 0.52, 0.06, 0.46, { cor: '#c9bca2', r: 0 }); kit.torno(0, 0.18, 0, [[0.21, 0], [0.17, 0.06], [0.155, 0.75], [0.2, 0.84]], { cor: COR.pedra, lados: 14 }); anel(kit, 0, 0.98, 0, 0.18, 0.022, { ...ouro, rx: Math.PI / 2, lados: 14, fios: 4 }); kit.caixa(0, 1.02, 0, 0.56, 0.1, 0.6, { cor: COR.pedra, r: 0 });
    kit.torno(0, 1.12, -0.23, [[0.07, 0], [0.06, 0.03], [0.025, 0.07], [0.025, 0.62]], { ...ouro, lados: 10 }); kit.cilindro(0, 1.61, -0.1, 0.022, 0.26, { ...ouro, lados: 8, rx: Math.PI / 2 });
    relogio = kit.solto(0, 1.74, 0.07, () => {
      for (const d of [-1, 1]) { kit.cilindro(0, d * 0.43 - 0.025, 0, 0.26, 0.05, { cor: '#6b3f2a', mat: 'liso', lados: 22 }); anel(kit, 0, d * 0.4, 0, 0.2, 0.018, { ...ouro, rx: Math.PI / 2, lados: 14, fios: 3 }); }
      for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.8, -Math.PI * 0.8]) kit.torno(Math.sin(a) * 0.225, -0.41, Math.cos(a) * 0.225, [[0.022, 0], [0.012, 0.1], [0.02, 0.41], [0.012, 0.72], [0.022, 0.82]], { ...ouro, lados: 5 });
      anel(kit, 0, 0, 0, 0.042, 0.016, { ...ouro, rx: Math.PI / 2, lados: 14 }); kit.torno(0, 0, 0, [[0.16, -0.4], [0.185, -0.28], [0.16, -0.16], [0.03, -0.02], [0.03, 0.02], [0.16, 0.16], [0.185, 0.28], [0.16, 0.4]], { mat: 'vidro', cor: '#7fae9f', lados: 14 });
      const grao = { cor: '#c87408', lados: AREIA }; kit.torno(0, 0, 0, MONTE, grao); kit.torno(0, 0, 0, FUNIL.map(([r, y]) => [r, -y]).reverse(), grao); kit.cilindro(0, -0.39, 0, 0.007, 0.39, { ...grao, lados: 5 });
    });
  });
  // areia: na malha vêm, nesta ordem, o monte de baixo, o funil de cima e o fio
  const volta = (pts) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(Math.max(r, 0.001), y)), AREIA).toNonIndexed().attributes.position, monte = volta(MONTE), virado = volta(FUNIL), n = monte.count;
  let areia, base;
  function escorre(t) {
    if (!areia) { areia = relogio.children.find((m) => m.name === 'fosco').geometry.attributes.position; base = areia.array.slice(); }
    const q = ((t + 9) % 24) / 21, f = Math.min(1, q), v = Math.max(0, (q - 1) * 7), g = v * v * (3 - 2 * v), a = areia.array; relogio.rotation.z = g * Math.PI; // 21 s caindo, 3 s virando
    const alto = f, larg = Math.min(1, 0.25 + f * 1.5), sobra = Math.cbrt(1 - f), fio = f < 1 ? 1 : 0;
    for (let i = 0; i < n * 3; i += 3) { // enquanto vira, o monte escorrega até ter a forma do funil cheio
      a[i] = (monte.array[i] + (virado.array[i] - monte.array[i]) * g) * larg; a[i + 1] = -0.395 + (monte.array[i + 1] + (virado.array[i + 1] - monte.array[i + 1]) * g + 0.395) * alto; a[i + 2] = (monte.array[i + 2] + (virado.array[i + 2] - monte.array[i + 2]) * g) * larg;
    }
    for (let i = n * 3; i < n * 6; i++) a[i] = base[i] * sobra;
    for (let i = n * 6; i < a.length; i += 3) { a[i] = base[i] * fio; a[i + 2] = base[i + 2] * fio; }
    areia.needsUpdate = true;
  }
  for (const x of [-1.1, 0.9]) { kit.recorte(x, 2.0, fundo + 0.02, estrela(8, 0.11, 0.07), 0.02, ouro); kit.tubo([[x, 2.0, fundo + 0.03], [x, 1.92, fundo + 0.2], [x, 2.1, fundo + 0.27]], 0.02, { ...ouro, seg: 6, lados: 5 }); kit.torno(x, 2.1, fundo + 0.27, [[0.05, 0], [0.09, 0.02], [0.13, 0.2]], { cor: '#ffd08a', mat: 'luz', lados: 10 }); kit.lampada(x, 2.2, fundo + 0.32, { r: 0, cor: '#ffa35c', int: 1.6, halo: 0.6, alcance: 3 }); }

  // cofre, com sacos de moedas, livros de contas e luminária em cima
  kit.em(-3.7, 0, -4.46, () => {
    const aco = { cor: '#2f3b45', mat: 'liso' };
    for (const x of [-0.38, 0.38]) for (const z of [-0.36, 0.36]) kit.cilindro(x, 0, z, 0.06, 0.08, { ...ouro, lados: 6 });
    kit.caixa(0, 0.08, 0, 0.95, 0.95, 0.92, { ...aco, r: 0.05 }); moldura(kit, 0, 0.13, 0.462, 0.86, 0.85, 0.045); kit.caixa(0, 0.19, 0.46, 0.74, 0.73, 0.06, { cor: '#3d4d59', mat: 'liso', r: 0.025 }); moldura(kit, 0, 0.25, 0.515, 0.62, 0.61, 0.014);
    for (const y of [0.28, 0.72]) kit.cilindro(-0.39, y, 0.51, 0.03, 0.12, { ...ouro, lados: 8 });
    kit.cilindro(0.04, 0.475, 0.56, 0.05, 0.1, { ...ouro, lados: 12, rx: Math.PI / 2 }); anel(kit, 0.04, 0.525, 0.6, 0.17, 0.018, { ...ouro, lados: 18 }); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 + 0.3, c = Math.cos(a), s = Math.sin(a); kit.tubo([[0.04, 0.525, 0.6], [0.04 + c * 0.21, 0.525 + s * 0.21, 0.6]], 0.013, { ...ouro, seg: 1, lados: 5 }); kit.esfera(0.04 + c * 0.22, 0.525 + s * 0.22, 0.6, 0.024, { ...ouro, lados: 5 }); }
    kit.cilindro(0.04, 0.78, 0.53, 0.05, 0.03, { cor: COR.carta, mat: 'liso', lados: 14, rx: Math.PI / 2 }); kit.cilindro(0.04, 0.785, 0.55, 0.022, 0.03, { ...ouro, lados: 10, rx: Math.PI / 2 });
    banqueiro(-0.22, 1.03, 0.1);
    for (const [x, z, k] of [[0.28, 0.05, 1], [0.08, -0.22, 0.85]]) { kit.torno(x, 1.03, z, [[0.12 * k, 0], [0.17 * k, 0.08], [0.13 * k, 0.2 * k], [0.05, 0.25 * k], [0.09, 0.32 * k]], { cor: '#b08a57', lados: 10 }); anel(kit, x, 1.03 + 0.255 * k, z, 0.055, 0.012, { cor: COR.vermelho, rx: Math.PI / 2, lados: 8, fios: 3 }); }
  });
  for (const [i, c] of [COR.vinho, COR.garrafa, COR.cobalto, COR.vinho].entries()) kit.caixa(-2.72 + (i % 2) * 0.03, i * 0.085, -4.6, 0.46, 0.08, 0.34, { cor: c, r: 0, ry: (i % 3 - 1) * 0.12 }); kit.torno(-2.72, 0.34, -4.6, [[0.06, 0], [0.1, 0.1], [0.05, 0.22], [0.07, 0.25]], { cor: COR.vidrado, mat: 'liso', lados: 10 });
  // quadro de moedas sobre veludo
  kit.painel(-3.7, 1.68, fundo + 0.02, 1.8, 0.92, { cor: '#6d2033' }); moldura(kit, -3.7, 1.64, fundo + 0.02, 1.9, 1, 0.07);
  for (let i = 0; i < 15; i++) { const x = -3.7 + (i % 5 - 2) * 0.335, y = 1.87 + Math.floor(i / 5) * 0.27, r = [0.105, 0.085, 0.115, 0.095][i % 4], o = i % 3 === 1 ? cobre : i % 5 === 3 ? { cor: '#c9cdd2', mat: 'metal' } : ouro; kit.peca(new T.LatheGeometry([[r, 0], [r * 0.95, 0.024], [r * 0.8, 0.012], [0.001, 0.012]].map(([a, b]) => new T.Vector2(a, b)), 10), { ...o, x, y, z: fundo + 0.03, rx: Math.PI / 2 }); kit.recorte(x, y, fundo + 0.05, i % 7 ? estrela(4 + i % 2, r * 0.55, r * 0.22) : lua(r * 0.5), 0.008, { ...o, cor: '#8a5a2c' }); }
  // contrato com fita e lacre
  kit.painel(-1.88, 1.66, fundo + 0.02, 0.62, 0.92, { cor: '#dccdab', seg: 3 }); moldura(kit, -1.88, 1.62, fundo + 0.02, 0.72, 1, 0.06, nog);
  for (let i = 0; i < 6; i++) kit.painel(-1.88 - (i === 5 ? 0.08 : 0), 2.42 - i * 0.08, fundo + 0.026, i === 5 ? 0.26 : i ? 0.44 : 0.24, i ? 0.018 : 0.035, { cor: '#6b5238' });
  for (const d of [-1, 1]) kit.caixa(-1.75 + d * 0.04, 1.71, fundo + 0.035, 0.05, 0.17, 0.008, { cor: COR.vinho, r: 0, rz: d * 0.25 }); kit.cilindro(-1.75, 1.85, fundo + 0.05, 0.085, 0.03, { cor: COR.vermelho, mat: 'liso', lados: 14, rx: Math.PI / 2 }); kit.recorte(-1.75, 1.865, fundo + 0.066, estrela(5, 0.05, 0.022), 0.008, { cor: '#8e211b', mat: 'liso' });

  // fila: balizas de latão com cordão de veludo
  for (let i = 0; i < 4; i++) { const x = -2.75 + i * 1.2, z = -3.42; kit.torno(x, 0, z, [[0.16, 0], [0.15, 0.03], [0.04, 0.06], [0.026, 0.1], [0.026, 0.86], [0.05, 0.91], [0.02, 0.95], [0.055, 1.0], [0, 1.05]], { ...ouro, lados: 8 }); if (i < 3) kit.tubo([[x + 0.04, 0.9, z], [x + 0.3, 0.7, z], [x + 0.6, 0.63, z], [x + 0.9, 0.7, z], [x + 1.16, 0.9, z]], 0.032, { cor: '#a5324c', seg: 12, lados: 6 }); }
  // planta num vaso de azulejo, no canto
  kit.em(5.02, 0, -4.62, () => { kit.torno(0, 0, 0, [[0.14, 0], [0.21, 0.3], [0.23, 0.42], [0.19, 0.42], [0, 0.38]], { cor: COR.cobalto, mat: 'liso' }); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = 0.12 + (i % 3) * 0.05, h = 0.75 + (i % 4) * 0.28; kit.tubo([[0, 0.38, 0], [Math.cos(a) * k * 0.5, 0.38 + h * 0.6, Math.sin(a) * k * 0.5], [Math.cos(a) * k * 1.5, 0.38 + h, Math.sin(a) * k]], 0.01, { cor: COR.folha, seg: 3, lados: 3 }); kit.esfera(Math.cos(a) * k * 1.5, 0.42 + h, Math.sin(a) * k, 0.13, { cor: i % 2 ? '#4d7a4a' : '#6a9a56', lados: 6, s: [0.75, 1.35, 0.25], rz: -Math.cos(a) * 0.7, ry: a * 0.3 }); } });
  for (const d of [-1, 1]) for (const z of d === lado ? [-3.4] : [-3.6, -2.35, -1.1]) kit.em(d * 5.97, 1.4, z, () => { if (z < -2.8 || z > -2) { moldura(kit, 0, 0.12, 0.02, 0.8, 0.8, 0.07); kit.painel(0, 0.16, 0.02, 0.7, 0.7, { mat: 'azulejo', uv: 1 }); } else { moldura(kit, 0, 0, 0.02, 0.66, 1.05, 0.06, nog); kit.carta(5, 0, 0.055, 0.02, 0.54, 0.94); } }, -d * Math.PI / 2);
  // passadeira que leva ao balcão
  for (const [i, [w, h, c]] of [[8.6, 2, '#2a6b5c'], [8.35, 1.75, COR.latao], [8.25, 1.65, '#2a6b5c'], [7.7, 1.1, '#8b2f3f']].entries()) kit.caixa(0.2, 0.004 + i * 0.008, -1.85, w, 0.012, h, { cor: c, r: 0 });
  return { tick: escorre };
}
const AREIA = 16;
/** Perfis da areia [raio, altura], com o mesmo número de pontos: monte assentado no fundo e funil cheio (de cabeça para baixo). */
const MONTE = [[0, -0.395], [0.158, -0.395], [0.13, -0.27], [0.06, -0.19], [0, -0.16]], FUNIL = [[0, -0.27], [0.165, -0.25], [0.142, -0.16], [0.06, -0.065], [0, -0.015]];
