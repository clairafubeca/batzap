// Cena do Escritório: planta em pixel art, vista de frente, numa tela 2D de baixa resolução que o CSS amplia. Só mostra; não busca dados.
import { MOVEL } from './escritorio-arte.js';

const PAR = 30, MURO = 8, VEL = 62, TOL = 0.6; // parede dos fundos, espessura do muro, px por segundo
const C = { fora: '#141415', muro: '#0c0c0e', aresta: '#3a3d46', parede: '#26282f', parede2: '#2b2e36', rodape: '#191b20', chao: '#383b43', junta: '#32353c', corredor: '#2c2e35', junta2: '#27292f', tapete: '#2f3746', tapete2: '#3a4456', acc: '#4d9bff', bad: '#f0686c', trilho: '#0c0c0e' };
const hash = (s) => { let x = 7; for (const c of s) x = Math.imul(x ^ c.codePointAt(0), 16777619); return (x ^ (x >>> 13)) >>> 0; };

/** Salas na ordem do funil. Larga: 4 em cima, 3 embaixo, corredor no meio. Estreita: uma por linha, corredor à direita, com rolagem. */
function planta(ordem, W, H, estreita) {
  const salas = {}, n = ordem.length;
  if (estreita) {
    const chao = 68, w = W - MURO * 3 - 22; ordem.forEach((k, i) => { salas[k] = { x: MURO, y: MURO + i * (PAR + chao + MURO), w, chao }; });
    const xc = MURO * 2 + w, h = MURO + n * (PAR + chao + MURO);
    for (const s of Object.values(salas)) { const y = s.y + PAR + chao - 12; Object.assign(s, { corredor: y, a: [s.x + w - 6, y], c: [xc + 11, y] }); }
    return { W, H: h, salas, estreita, passagem: { x: xc, y: 0, w: 22, h: h - MURO }, rua: [xc + 11, -4] };
  }
  const vao = 36, chao = Math.min(116, Math.floor((H - MURO * 4 - vao) / 2) - PAR), h = MURO * 4 + vao + 2 * (PAR + chao), yc = MURO * 2 + PAR + chao;
  const fila = (ks, y, cima) => { const util = W - MURO * (ks.length + 1); let x = MURO; ks.forEach((k, i) => { const w = Math.floor(util * (i + 1) / ks.length) - Math.floor(util * i / ks.length), px = x + w - 22, lane = yc + vao - 9; salas[k] = { x, y, w, chao, cima, corredor: y + PAR + chao - 7, a: [px, y + PAR + chao - 7], c: [px, lane] }; x += w + MURO; }); };
  fila(ordem.slice(0, 4), MURO, true); fila(ordem.slice(4), yc + vao + MURO, false);
  return { W, H: h, salas, passagem: { x: 0, y: yc, w: W, h: vao }, rua: [-10, yc + vao - 9] };
}

/** Móveis e lugares de uma sala. Móvel: [nome, x, pé, largura?]. Vaga: { x, y, pose, dir }. */
function mobilia(k, s) {
  const m = [], vagas = [], parede = [], tapete = [], f = s.y + PAR, b = f + s.chao, x = s.x, w = s.w, util = s.cima === false ? w - 30 : w, fim = x + util, larga = util > 175; // embaixo, a porta fica na parede dos fundos, à direita
  const poe = (nome, px, pe, lg) => m.push([nome, Math.round(px), Math.round(pe), lg]), senta = (px, y, dir, pose = 'sentado') => vagas.push({ x: Math.round(px), y: Math.round(y), dir, pose });
  const cadeiras = (de, n, y) => { for (let i = 0; i < n; i++) { poe('cadeira', de + i * 18, y - 2); senta(de + 7 + i * 18, y, 'baixo'); } }, sofa = (px, y) => { poe('sofa', px, y); senta(px + 9, y + 2, 'baixo'); senta(px + 23, y + 2, 'baixo'); };
  let topo = f + 48, ate = b - 3;
  if (k === 'recepcao') { poe('balcao', x + 8, f + 21, 54); poe('pcCostas', x + 16, f + 10); poe('cafe', x + 46, f + 8); tapete.push([x + 72, f + 6, w - 92, 42]); sofa(x + 78, f + 16); if (w > 156) poe('cadeira', x + 114, f + 16); poe('centro', x + 80, f + 43, 26); poe('planta2', fim - 18, f + 18); parede.push(['relogio', x + 70, s.y + 11], ['janela', fim - 52, s.y + 6]); }
  if (k === 'central') { const p = w / 5; for (let i = 0; i < 5; i++) { const cx = x + p * (i + 0.5); poe('mesa', cx - (p - 5) / 2, f + 23, Math.round(p - 5)); m.push(['pc' + i, Math.round(cx - 7), f + 19]); poe('banco', cx - 6, f + 39); senta(cx, f + 38, 'cima', 'digita'); } topo = f + 60; poe('lixo', x + w - 14, b - 3); poe('planta', x + 4, b - 3); parede.push(['estante', fim - 38, s.y + 6]); }
  if (k === 'espera') { cadeiras(x + 24, Math.min(8, Math.floor((w - 44) / 18)), f + 19); poe('planta', x + 5, f + 20); poe('lixo', fim - 14, f + 14); parede.push(['relogio', x + 84, s.y + 11], ['janela', fim - 44, s.y + 6]); if (s.chao > 74) { ate = b - 28; poe('centro', x + w / 2 - 34, b - 6, 28); poe('centro', x + w / 2 + 6, b - 6, 28); poe('cafe', x + w / 2 + 14, b - 20); } }
  if (k === 'atendimento') { const n = 3, p = (w - 12) / n; for (let i = 0; i < n; i++) { poe('mesa', x + 6 + i * p, f + 23, Math.round(p - 6)); poe('pcCostas', x + 6 + i * p + p / 2 - 11, f + 12); } poe('cafe', x + 12, f + 12); parede.push(['janela', x + 82, s.y + 6]); if (w > 158) parede.push(['estante', fim - 37, s.y + 8]); poe('planta2', fim - 17, b - 3); poe('lixo', x + 4, b - 4); }
  const mesaDupla = (c, y) => { poe('centro', c - 27, y + 14, 54); poe('cadeiraLado', c - 42, y + 10); m.push(['-cadeiraLado', Math.round(c + 29), y + 10]); poe('cafe', c - 14, y - 2); poe('cafe', c + 8, y + 2); senta(c - 34, y + 11, 'direita'); senta(c + 36, y + 11, 'esquerda'); };
  if (k === 'negociacao') { if (larga) { mesaDupla(x + util * 0.27 + 6, f + 20); mesaDupla(x + util * 0.76, f + 20); } else mesaDupla(x + util / 2 + 4, f + 18); poe('planta2', x + 4, f + 18); parede.push(['quadro', x + 88, s.y + 7]); if (larga) parede.push(['janela', fim - 44, s.y + 6]); if (s.chao > 74) poe('lixo', fim + 8, b - 4); }
  if (k === 'checkout') { const l = larga ? 112 : 76; poe('balcao', x + 8, f + 21, l); poe('pcCostas', x + 20, f + 10); poe('pcCostas', x + l - 20, f + 10); poe('cafe', x + 8 + l / 2, f + 8); poe('plantaG', fim - 34, f + 30); parede.push(['estante', x + 78, s.y + 9]); if (larga) parede.push(['quadro', x + 118, s.y + 7]); }
  if (k === 'cliente') { tapete.push([x + 12, f + 8, util - 24, 46]); sofa(x + 22, f + 20); sofa(x + 60, f + 20); if (larga) sofa(x + 98, f + 20); poe('centro', x + 34, f + 50, 40); poe('cafe', x + 48, f + 36); if (larga) poe('centro', x + 90, f + 50, 40); poe('planta', x + 3, f + 18); poe('plantaG', fim - 34, f + 28); parede.push(['livros', x + 72, s.y + 5]); if (larga) parede.push(['janela', x + 112, s.y + 6]); topo = f + 66; }
  const filas = []; for (let y = topo, r = 0; y <= ate; y += 18, r++) { const l = []; for (let px = x + 24 + (r % 2 ? 12 : 0); px < x + w - 18; px += 24) l.push({ x: Math.round(px), y, dir: 'baixo', pose: 'pe' }); filas.push(...l.filter((_, i) => i % 2), ...l.filter((_, i) => i % 2 === 0)); } // alterna os lugares: poucas pessoas não ficam grudadas
  return { m, parede, tapete, vagas: vagas.concat(filas) };
}

/**
 * op: { andares (ordem do funil), nomes, aoTocarPessoa(k[]), aoTocarSala(k|null) }
 * Devolve { aplica(M, eventos, seco), foca(sala, pessoa), seco(b), onde(k), info(), descarta() }.
 */
export async function criaCena(el, op) {
  const arte = new Image(); arte.src = 'escritorio.png'; await arte.decode();
  const mundo = document.createElement('div'); mundo.className = 'mundo'; const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); mundo.append(cv);
  const placas = {}, nomes = [], falas = []; let P = null, fundo = null, moveis = {}, cheia = {}, esc = 2, M = null, seco = false, foco = null, alvo = null, sobre = null, vivo = true;
  for (const k of op.andares) { const b = document.createElement('button'), i = document.createElement('i'); b.className = 'placa3'; b.append(op.nomes[k], i); b.onclick = () => op.aoTocarSala(k); mundo.append(b); placas[k] = { b, i }; }
  for (let i = 0; i < 40; i++) { const e = document.createElement('span'); e.className = 'nome3'; e.hidden = true; e.setAttribute('aria-hidden', 'true'); mundo.append(e); nomes.push(e); }
  el.replaceChildren(mundo);

  /** Desenha um móvel com o pé em y. Com largura, corta ou estica só o meio. */
  function movel(c, nome, x, pe, lg) {
    const vira = nome[0] === '-', [sx, sy, w, h] = MOVEL[vira ? nome.slice(1) : nome], y = pe - h;
    if (vira) { c.save(); c.translate(x + w, 0); c.scale(-1, 1); c.drawImage(arte, sx, sy, w, h, 0, y, w, h); c.restore(); return; }
    if (!lg || lg === w) return c.drawImage(arte, sx, sy, w, h, x, y, w, h);
    const p = Math.min(10, lg >> 1); c.drawImage(arte, sx + p, sy, w - 2 * p, h, x + p, y, lg - 2 * p, h); c.drawImage(arte, sx, sy, p, h, x, y, p, h); c.drawImage(arte, sx + w - p, sy, p, h, x + lg - p, y, p, h);
  }
  function pintaFundo() {
    fundo = document.createElement('canvas'); fundo.width = P.W; fundo.height = P.H; const c = fundo.getContext('2d'), r = (cor, x, y, w, h) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
    const piso = (x, y, w, h, a, j) => { r(a, x, y, w, h); for (let l = 0; l * 8 < h; l++) { r(j, x, y + l * 8 + 7, w, 1); for (let q = x - (x % 32) + (l % 2 ? 16 : 0); q < x + w; q += 32) if (q > x) r(j, q, y + l * 8, 1, Math.min(8, h - l * 8)); } };
    r(C.muro, 0, 0, P.W, P.H); const v = P.passagem; piso(v.x, v.y, v.w, v.h, C.corredor, C.junta2); r('rgba(0,0,0,.3)', v.x, v.y, v.w, P.estreita ? 0 : 3);
    const seta = (x, y, dx) => { for (let q = -2; q <= 2; q++) dx ? r(C.aresta, x - Math.abs(q), y + q, 1, 1) : r(C.aresta, x + q, y - Math.abs(q), 1, 1); }; // o corredor aponta o sentido do funil
    if (P.estreita) for (let y = 16; y < P.H - 16; y += 24) seta(v.x + 11, y, 0); else for (let x = 20; x < P.W; x += 32) seta(x, v.y + 15, 1);
    moveis = {};
    for (const k of op.andares) {
      const s = P.salas[k], f = s.y + PAR, q = moveis[k] = mobilia(k, s), px = s.a[0];
      r(C.parede, s.x, s.y, s.w, PAR); for (let x = s.x; x < s.x + s.w; x += 16) r(C.parede2, x, s.y, Math.min(8, s.x + s.w - x), PAR); r(C.aresta, s.x, s.y, s.w, 1); r(C.rodape, s.x, f - 4, s.w, 4);
      piso(s.x, f, s.w, s.chao, C.chao, C.junta);
      for (const [x, y, w, h] of q.tapete) { r(C.tapete2, x, y, w, h); r(C.tapete, x + 2, y + 2, w - 4, h - 4); }
      r('rgba(0,0,0,.28)', s.x, f, s.w, 3); r('rgba(0,0,0,.16)', s.x, f + 3, 3, s.chao - 3);
      if (P.estreita) piso(s.x + s.w, f + s.chao - 24, MURO, 20, C.corredor, C.junta2); // vão da porta
      else if (s.cima) piso(px - 11, f + s.chao, 22, MURO, C.corredor, C.junta2);
      else { piso(px - 11, s.y - MURO, 22, PAR + MURO, C.corredor, C.junta2); r(C.aresta, px - 12, s.y - MURO, 1, PAR + MURO); r(C.aresta, px + 11, s.y - MURO, 1, PAR + MURO); r('rgba(0,0,0,.3)', px - 11, s.y - MURO, 22, 4); }
      for (const [n, x, y] of q.parede) { if (n === 'janela') { r(C.aresta, x, y, 38, 17); r('#141b2a', x + 2, y + 2, 34, 13); for (const [a, h] of [[2, 4], [8, 7], [13, 5], [19, 9], [25, 6], [31, 3]]) r('#1f2a3f', x + a, y + 15 - h, 5, h); for (const [a, h] of [[4, 3], [10, 5], [21, 7], [21, 4], [27, 4], [33, 2]]) r('#6f8fb8', x + a, y + 15 - h, 1, 1); r(C.aresta, x + 18, y, 1, 17); r(C.rodape, x, y + 17, 38, 1); continue; } r('rgba(0,0,0,.25)', x + 1, y + 2, MOVEL[n][2], MOVEL[n][3]); movel(c, n, x, y + MOVEL[n][3]); }
      for (const [n, x, pe, lg] of q.m) { const w = lg || (MOVEL[n.replace('-', '')] || [0, 0, 14])[2]; if (!/^(pc|cafe)/.test(n)) r('rgba(0,0,0,.22)', x + 1, pe - 2, w, 3); }
    }
  }

  /* ---------- pessoas ---------- */
  const gente = new Map(), rota = (a, v, para) => {
    const de = a.sala && P.salas[a.sala], d = para && P.salas[para], pts = []; if (a.sala === para) { a.rota = [[v.x, v.y]]; return; }
    const v0 = P.passagem, fora = a.x >= v0.x && a.x < v0.x + v0.w && a.y >= v0.y && a.y < v0.y + v0.h; // mudou de destino já no corredor
    if (!de) pts.push(P.rua); else if (!fora) pts.push([a.x, de.corredor], de.a, de.c);
    if (d) pts.push(d.c, d.a, [v.x, d.corredor], [v.x, v.y]); else pts.push(P.rua);
    a.rota = pts;
  };
  function aplica(m, eventos = [], semAnimar) {
    M = m; if (!P) return; const aqui = new Map(), usa = {};
    for (const k of op.andares) {
      const ps = m.people.filter((p) => p.floor === k), vs = moveis[k].vagas, dono = usa[k] = []; let n = 0; for (const p of ps) if (p.vez) n++;
      placas[k].i.textContent = ps.length; placas[k].b.classList.toggle('vez', n > 0); placas[k].b.setAttribute('aria-label', `${op.nomes[k]}, ${ps.length} ${ps.length === 1 ? 'pessoa' : 'pessoas'}${n ? `, ${n} esperando resposta` : ''}`);
      cheia[k] = ps.length > 7; const falta = []; for (const p of ps.sort((a, b) => (b.vez || b.alert || 0) - (a.vez || a.alert || 0) || b.t - a.t)) {
        const a = gente.get(p.k), mesa = k === 'central' ? m.jobs.findIndex((j) => j.k === p.k) : -1, i = mesa >= 0 ? mesa : a && a.sala === k ? a.vaga : -1;
        if (i >= 0 && i < vs.length && !dono[i] && (mesa >= 0 || k !== 'central')) { dono[i] = p; aqui.set(p.k, [p, k, i]); } else falta.push(p);
      }
      let i = k === 'central' ? 5 : 0; for (const p of falta) { while (dono[i]) i++; if (i >= vs.length) break; dono[i] = p; aqui.set(p.k, [p, k, i]); } // sala cheia: a placa mostra o total e a lista, todos
    }
    for (const [k, a] of gente) if (!aqui.has(k)) { if (semAnimar || seco || !m.people.some((p) => p.k === k && p.floor === 'rua')) gente.delete(k); else if (!a.sai) { rota(a, null, null); a.sai = true; a.vaga = -1; } }
    for (const [k, [p, sala, i]] of aqui) {
      let a = gente.get(k); const v = moveis[sala].vagas[i], novo = !a; if (novo) gente.set(k, a = { k, x: P.rua[0], y: P.rua[1], sala: null, vaga: -1, rota: [], dir: 'baixo', d: 0, h: hash(k), sai: false });
      a.p = p; if (!novo && a.sala === sala && a.vaga === i && !a.sai) { if (semAnimar) { a.x = v.x; a.y = v.y; a.rota = []; } continue; }
      if (semAnimar || seco) { a.x = v.x; a.y = v.y; a.rota = []; } else rota(a, v, sala); a.sala = sala; a.vaga = i; a.sai = false;
    }
    for (const e of eventos) if (e.tipo === 'fala') fala(e.k, e.texto, e.cor);
    acorda();
  }
  function fala(k, texto, cor) { if (!gente.has(k)) return; const v = falas.find((f) => f.k === k) || { e: document.createElement('span') }; if (!v.k) { mundo.append(v.e); falas.push(v); } v.k = k; v.ate = performance.now() + 6000; v.e.className = 'fala3 ' + (cor || ''); v.e.textContent = texto.length > 32 ? texto.slice(0, 31) + '…' : texto; v.w = v.e.offsetWidth; }

  /* ---------- quadro ---------- */
  const DIR = { baixo: 0, cima: 1, direita: 2, esquerda: 2 };
  function anda(a, dt) {
    let falta = VEL * dt; a.d += falta;
    while (falta > 0 && a.rota.length) { const [x, y] = a.rota[0], dx = x - a.x, dy = y - a.y, d = Math.abs(dx) + Math.abs(dy); if (d < TOL) { a.x = x; a.y = y; a.rota.shift(); continue; }
      const h = Math.abs(dx) > TOL, q = Math.min(falta, h ? Math.abs(dx) : Math.abs(dy)); if (h) { a.x += Math.sign(dx) * q; a.dir = dx > 0 ? 'direita' : 'esquerda'; } else { a.y += Math.sign(dy) * q; a.dir = dy > 0 ? 'baixo' : 'cima'; } falta -= q; } // uma direção por vez, como em jogo de tabuleiro
    if (!a.rota.length && a.sai) gente.delete(a.k);
  }
  function pessoa(a, t) {
    const v = a.vaga >= 0 && a.sala && moveis[a.sala].vagas[a.vaga], para = !a.rota.length; let dir = a.dir, col = 1, y = Math.round(a.y); const x = Math.round(a.x);
    if (!para) col = [0, 1, 2, 1][Math.floor(a.d / 8) % 4];
    else if (v) { dir = v.dir; if (v.pose === 'sentado') col = 7; else if (v.pose === 'digita') col = seco ? 3 : 3 + Math.floor(t * 3 + a.h) % 2; else { const q = (t + a.h % 13) % 13; if (!seco && q < 1.8) dir = a.h % 2 ? 'direita' : 'esquerda'; } }
    const sx = (a.h % 12 % 4) * 128 + col * 16, sy = Math.floor(a.h % 12 / 4) * 96 + DIR[dir] * 32;
    if (para && v && v.pose === 'pe' || !para) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 5, y - 1, 10, 2); g.fillRect(x - 4, y - 2, 8, 4); }
    if (a.k === alvo || a.k === sobre) { g.fillStyle = C.acc; g.fillRect(x - 7, y + 2, 14, 1); g.fillRect(x - 7, y, 1, 2); g.fillRect(x + 6, y, 1, 2); }
    if (para && a.p.vez && cheia[a.sala] && a.sala !== foco) { g.fillStyle = C.trilho; g.fillRect(x - 2, y - 33, 5, 5); g.fillStyle = C.acc; g.fillRect(x - 1, y - 32, 3, 3); } // sala cheia: um ponto azul no lugar do nome, que taparia rostos
    if (dir === 'esquerda') { g.save(); g.translate(x + 8, 0); g.scale(-1, 1); g.drawImage(arte, sx, sy, 16, 32, 0, y - 31, 16, 32); g.restore(); } else g.drawImage(arte, sx, sy, 16, 32, x - 8, y - 31, 16, 32);
  }
  function desenha(t) {
    g.drawImage(fundo, 0, 0); const fila = [];
    for (const k of op.andares) for (const q of moveis[k].m) { const [n, x, pe, lg] = q, pc = /^pc(\d)$/.exec(n); fila.push([pe + (/^(pcC|cafe)/.test(n) ? 14 : pc ? 5 : /^(cadeira|sofa)/.test(n) ? -6 : 0), () => { const j = pc && M && M.jobs[pc[1]]; movel(g, pc ? (!j || !M.online ? 'pcOff' : 'pcOn' + (1 + Math.floor(seco ? 0 : t * 2) % 2)) : n, x, pe, lg);
      if (j) { const w = 18, f = Math.max(1, Math.round((w - 2) * j.done / Math.max(1, j.total))); g.fillStyle = C.trilho; g.fillRect(x - 2, pe - 29, w, 4); g.fillStyle = j.state === 'error' ? C.bad : C.acc; g.fillRect(x - 1, pe - 28, f, 2); } }]); }
    for (const a of gente.values()) fila.push([a.y, () => pessoa(a, t)]);
    fila.sort((a, b) => a[0] - b[0]); for (const f of fila) f[1]();
    if (M && !M.online) { g.fillStyle = 'rgba(12,12,14,.5)'; g.fillRect(0, 0, P.W, P.H); }
    if (foco) { const s = P.salas[foco]; g.strokeStyle = C.acc; g.strokeRect(s.x - 0.5, s.y - 0.5, s.w + 1, PAR + s.chao + 1); }
  }
  const poe = (e, x, y) => { e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  function etiquetas(t) {
    let i = 0; const ja = Object.keys(placas).map((k) => { const s = P.salas[k]; return [(s.x + 4) * esc + placas[k].w / 2, s.y * esc + 18, placas[k].w / 2]; });
    for (const f of [...falas]) { const a = gente.get(f.k); if (!a || t > f.ate) { f.e.remove(); falas.splice(falas.indexOf(f), 1); continue; } const x = Math.max(4, Math.min(P.W * esc - f.w - 4, a.x * esc - f.w / 2)), m = x + f.w / 2; let y = (a.y - 34) * esc - 22; while (ja.some((o) => Math.abs(o[0] - m) < o[2] + f.w / 2 + 4 && Math.abs(o[1] - y - 12) < 25) && y > 28) y -= 26; poe(f.e, x, y); ja.push([x + f.w / 2, y + 12, f.w / 2]); }
    for (const a of [...gente.values()].sort((p, q) => (q.k === sobre) - (p.k === sobre) || q.y - p.y)) {
      const p = a.p, cls = a.k === sobre || a.k === alvo ? ' sel' : p.alert || (p.venda && p.venda.st === 'fail') ? ' ruim' : p.vez && !cheia[a.sala] ? ' vez' : ''; if (a.rota.length || i >= nomes.length || !(cls || a.sala === foco)) continue;
      const tx = (p.name || (p.phone ? '…' + p.phone.slice(-4) : '?')).split(/\s+/)[0].slice(0, 11), meia = tx.length * 3.4 + 8, x = a.x * esc; let y = (a.y - 31) * esc - 8; const bate = () => ja.some((o) => Math.abs(o[0] - x) < o[2] + meia && Math.abs(o[1] - y) < 19);
      if (bate()) { y -= 18; if (bate() && cls !== ' sel') continue; } ja.push([x, y, meia]); const e = nomes[i++]; if (e.textContent !== tx) e.textContent = tx; if (e.className !== 'nome3' + cls) e.className = 'nome3' + cls; e.hidden = false; poe(e, x, y - 9);
    }
    for (; i < nomes.length; i++) nomes[i].hidden = true;
  }
  let raf = 0, tm = 0, antes = 0, quadros = 0, cpu = 0;
  const acorda = () => { if (!vivo || document.hidden || !P) return; clearTimeout(tm); if (!raf) raf = requestAnimationFrame(quadro); };
  /** 20 quadros por segundo com alguém andando, 4 em repouso, nenhum com a aba escondida ou a animação pausada. */
  function quadro(ts) {
    raf = 0; const c0 = performance.now(), dt = Math.min(0.25, (ts - antes) / 1000); antes = ts; let mexe = false; for (const a of gente.values()) if (a.rota.length) { mexe = true; anda(a, dt); }
    desenha(ts / 1000); etiquetas(ts); quadros++; cpu = cpu * 0.9 + (performance.now() - c0) * 0.1;
    if (!seco || mexe || falas.length) tm = setTimeout(acorda, mexe ? 45 : 250);
  }
  function tamanho() {
    const cw = el.clientWidth, ch = el.clientHeight, dpr = devicePixelRatio || 1; if (!cw || !ch) return; const estreita = cw < 900;
    let s = estreita ? Math.floor(cw * dpr / 178) : Math.min(Math.floor(cw * dpr / 632), Math.floor(ch * dpr / 284)); if (!estreita && s < 2 * dpr) s = Math.max(s, Math.min(cw * dpr / 632, ch * dpr / 284)); // tela pequena demais para ampliação inteira
    esc = s / dpr; P = planta(op.andares, estreita ? Math.min(230, Math.floor(cw / esc)) : Math.min(860, Math.floor(cw / esc)), Math.floor(ch / esc), estreita); cv.width = P.W; cv.height = P.H; cv.style.width = mundo.style.width = P.W * esc + 'px'; cv.style.height = mundo.style.height = P.H * esc + 'px';
    pintaFundo(); for (const k in placas) { const q = P.salas[k]; poe(placas[k].b, (q.x + 4) * esc, q.y * esc + 5); placas[k].w = placas[k].b.offsetWidth; }
    gente.clear(); if (M) aplica(M, [], true); acorda();
  }
  let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(tamanho, 80); }); ro.observe(el); const volta = () => { antes = performance.now(); acorda(); }; document.addEventListener('visibilitychange', volta);

  /* ---------- toque ---------- */
  const ponto = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / esc, (e.clientY - b.top) / esc]; };
  const perto = (x, y) => [...gente.values()].map((a) => [Math.hypot(a.x - x, (a.y - 13 - y) * 0.7), a]).filter((q) => q[0] < Math.max(9, 20 / esc)).sort((p, q) => p[0] - q[0]);
  cv.onclick = (e) => { const [x, y] = ponto(e), q = perto(x, y), ks = q.filter((o) => o[0] < q[0][0] + 5).map((o) => o[1].k); if (ks.length) return op.aoTocarPessoa(matchMedia('(pointer: fine)').matches ? ks.slice(0, 1) : ks); op.aoTocarSala(op.andares.find((k) => { const s = P.salas[k]; return x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + PAR + s.chao; }) || null); };
  cv.onpointermove = (e) => { if (e.pointerType !== 'mouse') return; const q = perto(...ponto(e))[0], k = q ? q[1].k : null; if (k !== sobre) { sobre = k; cv.style.cursor = k ? 'pointer' : ''; acorda(); } }; cv.onpointerleave = () => { sobre = null; acorda(); };
  tamanho();
  return {
    aplica, seco(b) { seco = b; if (b && M) aplica(M, [], true); acorda(); },
    /** Marca a sala e a pessoa; no celular, rola até elas. */
    foca(k, pessoa) { foco = k; alvo = pessoa || null; for (const q in placas) placas[q].b.setAttribute('aria-current', q === k); if (k && P.estreita) el.scrollTo({ top: P.salas[k].y * esc - 8, behavior: seco ? 'auto' : 'smooth' }); acorda(); },
    /** Retângulo na tela de uma pessoa ou sala, para o cartão abrir ao lado. */
    onde(k) { const b = cv.getBoundingClientRect(), a = gente.get(k), s = P.salas[k]; return a ? { x: b.left + (a.x - 9) * esc, y: b.top + (a.y - 30) * esc, w: 18 * esc, h: 32 * esc } : s ? { x: b.left + s.x * esc, y: b.top + s.y * esc, w: s.w * esc, h: (PAR + s.chao) * esc } : null; },
    info: () => ({ quadros, cpu: +cpu.toFixed(2), gente: gente.size, andando: [...gente.values()].filter((a) => a.rota.length).length, w: P.W, h: P.H, esc, estreita: !!P.estreita }),
    descarta() { vivo = false; cancelAnimationFrame(raf); clearTimeout(tm); clearTimeout(rt); ro.disconnect(); document.removeEventListener('visibilitychange', volta); el.replaceChildren(); },
  };
}
