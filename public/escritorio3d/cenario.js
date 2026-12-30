// A casa: casca (paredes, pisos, poço do elevador) e a montagem das salas, uma por arquivo.
import * as T from '../vendor/three.js';
import { W, H, D, LAJE, PE } from './planta.js';
import { criaKit, COR, PAREDE, acesa } from './kit.js';
import cliente from './sala-cliente.js';
import checkout from './sala-checkout.js';
import negociacao from './sala-negociacao.js';
import atendimento from './sala-atendimento.js';
import espera from './sala-espera.js';
import central from './sala-central.js';
import recepcao from './sala-recepcao.js';

const SALAS = { cliente, checkout, negociacao, atendimento, espera, central, recepcao };

/** Paredes, piso, teto, rodapé e sanca de uma sala. Origem no centro do piso. */
function casca(kit, k, lado) {
  const cor = PAREDE[k], claro = '#f1e4cd';
  kit.painel(0, 0, -D, W, PE, { cor, seg: 2.2 });
  for (const d of [-1, 1]) { const p = d === lado ? D - 1.7 : D; kit.painel(d * W / 2, 0, -D + p / 2, p, PE, { cor, seg: 2.2, ry: -d * Math.PI / 2 }); } // do lado do elevador fica o vão de passagem
  kit.caixa(lado * (W / 2 - 0.02), 0, -1.64, 0.14, PE, 0.14, { cor: COR.nogueira, mat: 'liso' });
  kit.peca(new T.PlaneGeometry(W, D, 24, 10), { mat: 'madeira', cor: k === 'recepcao' ? '#c79a6c' : '#a8714a', uv: [3, 1.25], rx: -Math.PI / 2, y: 0.002, z: -D / 2 });
  kit.peca(new T.PlaneGeometry(W, D, 24, 10), { cor: claro, rx: Math.PI / 2, y: PE - 0.012, z: -D / 2 });
  kit.caixa(0, 0, -D + 0.04, W, 0.2, 0.08, { cor: claro, r: 0.02 }); kit.caixa(0, PE - 0.16, -D + 0.06, W, 0.16, 0.12, { cor: claro, r: 0.04 }); // rodapé e sanca
  kit.caixa(0, PE - 0.24, -D + 0.03, W, 0.04, 0.06, { cor: COR.latao, mat: 'metal', r: 0 });
}
/** Estrutura: lajes com friso de azulejo na frente, paredes externas e o poço do elevador. */
function estrutura(kit, P) {
  const larg = P.dir - P.esq, cx = (P.dir + P.esq) / 2, sobe = P.terraco ? P.topo - H : P.topo;
  for (let i = 0; i <= P.linhas; i++) {
    const y = i * H, meia = P.terraco && i === P.linhas, w = meia ? P.poco.x + 1.1 - P.esq : larg, x = meia ? P.esq + w / 2 : cx;
    if (i === P.linhas) { kit.caixa(x, y - LAJE, -D / 2, w + 0.7, LAJE, D + 0.1, { cor: COR.pedra, r: 0.04 }); continue; }
    // a laje pula o poço, para a cabine passar
    for (const [a, b] of [[P.esq, P.poco.x - 1.1], [P.poco.x + 1.1, P.dir]]) if (b - a > 0.1) {
      kit.caixa((a + b) / 2, y - LAJE, -D / 2, b - a, LAJE - 0.01, D, { cor: COR.pedra, r: 0.03 });
      kit.painel((a + b) / 2, y - LAJE + 0.05, 0.012, b - a - 0.1, 0.2, { mat: 'azulejo', uv: [(b - a) / 0.4, 0.5] });
    }
  }
  for (const [x, h] of [[P.esq - 0.18, P.topo], [P.dir + 0.18, sobe]]) { // paredes de fora: azulejo com cunhal de pedra
    kit.caixa(x, -LAJE, -D / 2, 0.34, h + LAJE, D, { cor: COR.pedra, r: 0.03 });
    kit.painel(x + Math.sign(x - cx) * 0.175, 0, -D / 2, D - 0.5, h - 0.2, { mat: 'azulejo', uv: [(D - 0.5) / 0.8, h / 0.8], ry: Math.sign(x - cx) * Math.PI / 2 });
    for (let y = 0; y < h - 0.3; y += 0.68) kit.caixa(x, y, 0.02, 0.42, 0.6, 0.1, { cor: COR.vidrado, r: 0.03 });
  }
  // poço: fundo de tijolo caiado, guias de latão e grade
  const p = P.poco; kit.painel(p.x, 0, -2.4, 2.2, p.topo, { cor: '#8d5a45', seg: 1.5 });
  for (const d of [-1, 1]) {
    kit.caixa(p.x + d * 1.06, 0, -2.35, 0.08, p.topo, 0.08, { cor: COR.latao, mat: 'metal' }); kit.caixa(p.x + d * 1.06, 0, -0.03, 0.1, p.topo, 0.1, { cor: COR.garrafa, mat: 'liso' });
  }
  for (let i = 0; i < P.linhas; i++) kit.caixa(p.x, i * H - 0.14, -0.03, 2.1, 0.1, 0.08, { cor: COR.latao, mat: 'metal' });
}

export function criaCenario(P) {
  const kit = criaKit(), vivos = [];
  estrutura(kit, P);
  for (const k in P.salas) kit.sala(P.salas[k], () => {
    casca(kit, k, P.salas[k].lado);
    const v = SALAS[k](kit, P); if (v) vivos.push(v);
  });
  const { grupo, tri, mats, descarta } = kit.fecha();
  let luz = 1, forca = 1, noite = 0, festa = 0;
  return {
    grupo, tri,
    aplica(M) { for (const v of vivos) if (v.aplica) v.aplica(M); },
    /** noite: 0 dia, 1 noite. As salas ficam acesas sempre; de noite aparecem mais. */
    ambiente({ noite: n, online }) { noite = n; luz = online ? 1 : 0.05; for (const v of vivos) if (v.ambiente) v.ambiente({ noite: n, online }); },
    evento(e) { if (e.tipo === 'venda') festa = 4.5; }, // a casa inteira pulsa em luz quente
    /** Devolve true enquanto as luzes mudam. */
    tick(t, dt) {
      forca += (luz - forca) * Math.min(1, dt * 2.2);
      festa = Math.max(0, festa - dt); acesa.value = (0.5 + 0.85 * noite) * forca * (1 + 0.45 * Math.sin(Math.min(1, festa) * Math.PI / 2) * (0.6 + 0.4 * Math.sin(festa * 5))); mats.luz.color.setScalar(0.12 + 0.88 * forca); mats.halo.color.setScalar(forca * (0.35 + 0.65 * noite));
      for (const v of vivos) if (v.tick) v.tick(t, dt);
      return festa > 0 || Math.abs(luz - forca) > 0.01;
    },
    descarta,
  };
}
