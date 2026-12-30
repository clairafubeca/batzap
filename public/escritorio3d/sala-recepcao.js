// Recepção: por onde o lead entra. Porta verde, balcão, painel de azulejo com a lua e bengaleiro.
import { D, W } from './planta.js';
export default function recepcao(kit, P) {
  const { COR } = kit, fundo = -D;
  // lambrim de azulejo com friso
  kit.painel(0, 0.2, fundo + 0.03, W, 1.4, { mat: 'azulejo', uv: [W / 0.9, 1.4 / 0.9], seg: 1 }); kit.caixa(0, 1.6, fundo + 0.05, W, 0.07, 0.1, { cor: COR.cobaltoFundo, mat: 'liso', r: 0.02 });
  // porta da rua, com bandeira em leque
  kit.em(-4.75, 0, fundo + 0.08, () => {
    kit.caixa(0, 0, 0, 1.75, 2.35, 0.12, { cor: COR.pedra }); kit.caixa(0, 0, 0.05, 1.42, 2.2, 0.1, { cor: '#ffd894', mat: 'luz', r: 0 });
    for (const d of [-1, 1]) {
      kit.caixa(d * 0.35, 0.02, 0.12, 0.66, 2.1, 0.08, { cor: COR.garrafa, mat: 'liso' });
      for (const [y, h] of [[0.18, 0.62], [0.95, 1]]) { kit.caixa(d * 0.35, y, 0.17, 0.46, h, 0.03, { cor: '#2a6b5c', mat: 'liso', r: 0.012 }); if (h === 1) kit.caixa(d * 0.35, y + 0.08, 0.19, 0.32, 0.84, 0.02, { cor: '#ffdf9e', mat: 'luz', r: 0 }); }
      kit.esfera(d * 0.08, 1.05, 0.22, 0.045, { cor: COR.latao, mat: 'metal' });
    }
    kit.recorte(0, 2.35, -0.05, (s) => { s.absarc(0, 0, 0.87, 0, Math.PI); }, 0.12, { cor: COR.pedra }); kit.recorte(0, 2.38, 0.08, (s) => { s.absarc(0, 0, 0.66, 0, Math.PI); }, 0.01, { cor: '#ffd894', mat: 'luz' });
    for (let i = 1; i < 6; i++) { const a = i * Math.PI / 6; kit.tubo([[0, 2.38, 0.11], [Math.cos(a) * 0.68, 2.38 + Math.sin(a) * 0.68, 0.11]], 0.018, { cor: COR.ferro, mat: 'metal', seg: 1, lados: 5 }); }
  });
  kit.caixa(-4.75, 0.004, -3.95, 1.5, 0.03, 0.85, { cor: COR.vinho, r: 0.01 }); kit.caixa(-4.75, 0.02, -3.95, 1.3, 0.025, 0.65, { cor: '#a24458', r: 0.01 });
  // balcão curvo de nogueira com tampo e frente almofadada
  kit.em(3.3, 0, -3.55, () => {
    kit.caixa(0, 0, 0, 3.3, 1.02, 0.7, { cor: COR.nogueira, mat: 'madeira', uv: [1.4, 0.6] }); kit.caixa(0, 1.02, 0.03, 3.55, 0.09, 0.9, { cor: '#8a5638', mat: 'liso' }); kit.caixa(0, 0, 0.03, 3.4, 0.14, 0.78, { cor: '#3c2219' });
    for (let i = 0; i < 4; i++) { const x = -1.2 + i * 0.8; kit.caixa(x, 0.24, 0.36, 0.64, 0.66, 0.04, { cor: '#6f4530', r: 0.015 }); kit.painel(x, 0.33, 0.386, 0.46, 0.46, { mat: 'azulejo', uv: 0.5 }); }
    kit.torno(-1.25, 1.11, 0.15, [[0.13, 0], [0.13, 0.03], [0.09, 0.1], [0.02, 0.13]], { cor: COR.latao, mat: 'metal' }); kit.esfera(-1.25, 1.26, 0.15, 0.022, { cor: COR.latao, mat: 'metal' }); // sineta
    kit.caixa(-0.55, 1.11, 0.12, 0.62, 0.05, 0.42, { cor: COR.vinho, r: 0.01 }); kit.caixa(-0.55, 1.15, 0.12, 0.56, 0.03, 0.38, { cor: COR.carta, r: 0.01 }); // livro de visitas
    kit.torno(1.3, 1.11, 0, [[0.16, 0], [0.16, 0.03], [0.03, 0.07], [0.03, 0.42]], { cor: COR.latao, mat: 'metal' }); kit.torno(1.3, 1.5, 0, [[0.27, 0], [0.13, 0.3]], { cor: '#ffcf87', mat: 'luz' }); kit.lampada(1.3, 1.62, 0.1, { r: 0, int: 1.15, halo: 0.85 });
    kit.torno(0.45, 1.11, 0, [[0.1, 0], [0.14, 0.14], [0.07, 0.28], [0.09, 0.32]], { cor: COR.cobalto, mat: 'liso' }); for (let i = 0; i < 7; i++) kit.esfera(0.45 + Math.cos(i * 2.4) * 0.13, 1.55 + (i % 3) * 0.09, Math.sin(i * 2.4) * 0.12, 0.085, { cor: i % 2 ? '#e7c9d8' : '#c8638c', lados: 8 });
  });
  // painel de azulejo: a lua sobre a colina
  kit.em(3.3, 1.78, fundo + 0.06, () => {
    kit.caixa(0, 0, 0, 2.7, 1.04, 0.07, { cor: COR.latao, mat: 'metal' }); kit.caixa(0, 0.05, 0.02, 2.58, 0.94, 0.07, { cor: '#dfe8f5', mat: 'liso', r: 0 });
    kit.recorte(0.55, 0.56, 0.06, (s) => { s.absarc(0, 0, 0.3, 0.6, 5.68, false); s.absarc(0.17, 0, 0.245, 5.3, 0.98, true); }, 0.02, { cor: COR.cobalto, mat: 'liso' });
    kit.recorte(-1.29, 0.05, 0.06, (s) => { s.moveTo(0, 0); s.lineTo(0, 0.22); s.quadraticCurveTo(0.6, 0.62, 1.2, 0.26); s.quadraticCurveTo(1.9, 0.02, 2.58, 0.3); s.lineTo(2.58, 0); }, 0.015, { cor: '#3f6fb8', mat: 'liso' });
    for (let i = 0; i < 9; i++) { const h = 0.12 + kit.sorte(i) * 0.14; kit.caixa(-1.12 + i * 0.2, 0.2 + Math.sin(i * 0.8) * 0.07, 0.085, 0.15, h, 0.02, { cor: i % 3 ? COR.cobaltoFundo : COR.cobalto, mat: 'liso', r: 0 }); }
    for (let i = 0; i < 7; i++) kit.esfera(-1.1 + i * 0.36, 0.66 + kit.sorte(i + 5) * 0.25, 0.08, 0.018, { cor: COR.cobaltoFundo, lados: 6 });
  });
  // bengaleiro com casaco, chapéu e guarda-chuvas
  kit.em(-2.75, 0, -4.35, () => {
    kit.torno(0, 0, 0, [[0.3, 0], [0.28, 0.05], [0.05, 0.12], [0.04, 2.05], [0.07, 2.12], [0, 2.18]], { cor: COR.nogueira, mat: 'liso' });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5; kit.tubo([[0, 1.8, 0], [Math.cos(a) * 0.2, 1.82, Math.sin(a) * 0.2], [Math.cos(a) * 0.3, 1.98, Math.sin(a) * 0.3]], 0.022, { cor: COR.latao, mat: 'metal', lados: 6 }); }
    kit.torno(0.26, 0.95, 0.15, [[0.24, 0], [0.2, 0.5], [0.13, 0.85], [0.04, 0.93]], { cor: COR.cobalto }); kit.cilindro(-0.26, 1.96, 0.12, 0.22, 0.02, { cor: '#4a3a30' }); kit.cilindro(-0.26, 1.97, 0.12, 0.13, 0.15, { cor: '#4a3a30', r2: 0.11 });
  });
  kit.torno(-1.75, 0, -4.4, [[0.17, 0], [0.2, 0.5], [0.22, 0.52], [0.19, 0.5], [0.16, 0.06]], { cor: COR.cobalto, mat: 'liso' }); for (const [i, c] of [COR.vermelho, COR.garrafa, COR.eletrico].entries()) kit.cilindro(-1.82 + i * 0.07, 0.2, -4.42 + (i % 2) * 0.08, 0.05, 0.75, { cor: c, r2: 0.015, lados: 8, rz: (i - 1) * 0.12 });
  // quadros e arandelas
  for (const [x, n] of [[-0.6, 0], [0.55, 2]]) { kit.caixa(x, 1.86, fundo + 0.05, 0.62, 0.95, 0.06, { cor: COR.latao, mat: 'metal' }); kit.carta(n, x, 1.92, fundo + 0.09, 0.48, 0.83); }
  for (const x of [-3.45, 1.5]) { kit.tubo([[x, 2.0, fundo + 0.02], [x, 1.95, fundo + 0.2], [x, 2.12, fundo + 0.26]], 0.022, { cor: COR.latao, mat: 'metal', lados: 6 }); kit.torno(x, 2.1, fundo + 0.26, [[0.06, 0], [0.13, 0.22]], { cor: '#ffd08a', mat: 'luz' }); kit.lampada(x, 2.2, fundo + 0.3, { r: 0, int: 0.95, halo: 0.6 }); }
  kit.caixa(1.2, 0.004, -2.1, 6.2, 0.02, 2.2, { cor: '#8b2f3f', r: 0.008 }); kit.caixa(1.2, 0.012, -2.1, 5.9, 0.02, 1.9, { cor: '#c98a52', r: 0.008 }); kit.caixa(1.2, 0.02, -2.1, 5.6, 0.02, 1.6, { cor: '#8b2f3f', r: 0.008 }); // passadeira
}
