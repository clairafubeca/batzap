// Medidas e lugares da Casa da Meia-Lua, em metros. Sem three: é o contrato entre cenário, gente e motor.
// y para cima; a frente aberta fica em z = 0 e o fundo em z = -D. O piso de cada sala está em sala.y.
export const W = 12, H = 3.4, D = 5, LAJE = 0.3, PE = H - LAJE, VAGAS = 24, MESAS = 5, CORREDOR = -0.75;
/** andares: de cima para baixo. Retrato: torre com elevador à direita. Paisagem: duas colunas com o elevador no meio e um terraço. */
export function criaPlanta(andares, retrato) {
  const salas = {}, n = andares.length;
  andares.forEach((k, i) => {
    const b = n - 1 - i;
    salas[k] = retrato ? { x: -1.1, y: b * H, lado: 1 } : { x: b % 2 ? 7.1 : -7.1, y: (b >> 1) * H, lado: b % 2 ? -1 : 1 };
  });
  const linhas = retrato ? n : Math.ceil(n / 2), topo = linhas * H, poco = { x: retrato ? 6 : 0, w: 2.2, topo };
  const esq = retrato ? -7.1 : -13.1, dir = retrato ? 7.1 : 13.1;
  return {
    retrato, salas, poco, esq, dir, topo, linhas,
    terraco: !retrato && n % 2 ? { x: 7.1, y: (linhas - 1) * H } : null,
    rua: { x: esq - 3, y: 0, z: 1.6 }, // por onde se chega e por onde se sai
    caixa: { min: [esq - 0.6, -0.9, -D], max: [dir + 0.6, topo + 2.6, 0.6] },
    /** Lugar de pé (ou sentado, na espera). Os 12 primeiros, espaçados em duas fileiras, deixam ler o nome; a ordem espalha poucos leads pela sala e deixa o morcego à vista. */
    vaga(k, i) {
      const s = salas[k], cheio = i >= 12, fila = Math.floor((i % 12) / 6), c = [0, 2, 5, 1, 3, 4][i % 6], x = (c - 2.5) * 1.84 + (fila ? 0.46 : -0.46) + (cheio ? 0.92 * (fila ? -1 : 1) : 0);
      return { x: s.x + x, y: s.y, z: fila ? -2.75 : -1.75, sentado: k === 'espera' && fila === 1 && !cheio };
    },
    /** Escrivaninha i da central; quem recebe o funil fica ao lado, em (x + 0.95, z + 0.9). O morcego fica atrás, em (x, y + 0.5, z - 0.6). */
    mesa: (i) => ({ x: salas.central.x + (i - 2) * 2.25, y: salas.central.y, z: -3.3 }),
    /** Posto do morcego funcionário da sala (pés); a sala deixa este lugar livre e põe um banquinho se y for alto. */
    posto(k) { const q = { cliente: [0, 0.5, -4.3], checkout: [3, 0.72, -4.25], negociacao: [0, 0, -4.1], atendimento: [3, 0.72, -4.25], recepcao: [3, 0.74, -4.25] }[k], s = salas[k]; return q && { x: s.x + q[0], y: s.y + q[1], z: q[2] }; },
    porta: (k) => ({ x: poco.x - salas[k].lado * 1.5, y: salas[k].y, z: CORREDOR }),
    salaEm(x, y) { return andares.find((k) => Math.abs(x - salas[k].x) <= W / 2 && y >= salas[k].y - LAJE && y < salas[k].y + PE) || null; },
  };
}
