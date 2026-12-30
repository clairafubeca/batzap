// Motor da cena: desenhista, luz de fora, câmera, gestos, toque e etiquetas. Só mostra; não busca dados.
import * as T from '../vendor/three.js';
import { criaPlanta, W, H, PE, LAJE, D } from './planta.js';
import { criaCenario } from './cenario.js';
import { criaGente } from './gente.js';
import { criaRua } from './rua.js';

const FOV = 24, G = Math.PI / 180, CASA = { az: -13 * G, el: 4.5 * G }, SALA = { az: -6 * G, el: 4 * G };
/** Céu, névoa e luz de fora por hora de Lisboa. */
const HORAS = {
  dia: { alto: '#5f9fd0', baixo: '#f6e6c8', nevoa: '#d5dfe2', sol: '#fff0d2', forca: 2.5, chao: '#b98d66', hemi: 1.15, amb: 0.42, noite: 0 },
  tarde: { alto: '#54467f', baixo: '#f39a68', nevoa: '#c08487', sol: '#ffab70', forca: 2.0, chao: '#7d4a3c', hemi: 0.85, amb: 0.34, noite: 0.6 },
  noite: { alto: '#0b1030', baixo: '#3b3568', nevoa: '#1d2048', sol: '#93a9ee', forca: 0.75, chao: '#3f2f3c', hemi: 0.55, amb: 0.22, noite: 1 },
};
export const turno = (h) => (h >= 19 || h < 6 ? 'noite' : h >= 17 ? 'tarde' : 'dia');

/**
 * el: elemento que contém a cena. op: { andares, nomes, aoTocarPessoa(k[]), aoMudar(sala|null), aoFalhar(motivo), livre() → {t,r,b,l} px cobertos pela interface }
 * Devolve { aplica(M, eventos, seco), foca(k), pausa(bool), hora(h), info(), descarta() }.
 */
export function criaCena(el, op) {
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); // o mesmo PC roda o WhatsApp Web
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const cv = r.domElement; cv.setAttribute('aria-hidden', 'true'); el.append(cv);
  const placasEl = document.createElement('nav'); placasEl.className = 'placas'; placasEl.setAttribute('aria-label', 'Andares'); el.append(placasEl);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 1, 400), hemi = new T.HemisphereLight(), sol = new T.DirectionalLight();
  cena.fog = new T.Fog('#fff', 1, 2); cena.add(hemi, sol, sol.target);
  const pm = new T.PMREMGenerator(r), sala0 = new T.RoomEnvironment(), env = pm.fromScene(sala0, 0.04); cena.environment = env.texture; pm.dispose(); sala0.dispose();
  const ceuMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.02, .22, p.y)), 1.); \n#include <colorspace_fragment>\n}' });
  const ceu = new T.Mesh(new T.SphereGeometry(300, 24, 16), ceuMat); ceu.renderOrder = -1; cena.add(ceu);

  let P = null, casa = null, rua = null, gente = null, M = null, seco = false, parado = false, morto = false, h = 12, foco = null, vw = 0, vh = 0, nivel = 0, sujo = true;
  const alvo = { x: 0, y: 0, z: -D / 2, d: 60, az: CASA.az, el: CASA.el, ox: 0, oy: 0 }, at = { ...alvo }, giro = { az: 0, el: 0, x: 0 };
  const placas = {}, nomes = [], baloes = [];
  for (const k of op.andares) { const b = document.createElement('button'); b.className = 'placa3'; b.onclick = () => foca(foco === k ? null : k); placasEl.append(b); placas[k] = { b, n: document.createElement('b'), i: document.createElement('i') }; b.append(placas[k].n, placas[k].i); placas[k].n.textContent = op.nomes[k]; }
  const cria = (cls, n, v) => { for (let i = 0; i < n; i++) { const e = document.createElement('span'); e.className = cls; e.hidden = true; e.setAttribute('aria-hidden', 'true'); el.append(e); v.push({ e, k: null, tx: '', w: 0 }); } };
  cria('nome3', 36, nomes); cria('fala3', 8, baloes);

  function monta() {
    const retrato = vw - livre().l - livre().r < (vh - livre().t - livre().b) * 1.05;
    if (P && P.retrato === retrato) return;
    if (casa) for (const x of [casa, rua, gente]) { cena.remove(x.grupo); x.descarta(); }
    P = criaPlanta(op.andares, retrato); casa = criaCenario(P); rua = criaRua(P); gente = criaGente(P); cena.add(rua.grupo, casa.grupo, gente.grupo);
    const cx = (P.esq + P.dir) / 2, s = P.topo * 0.62 + 10; sol.position.set(cx - 16, P.topo + 16, 30); sol.target.position.set(cx, P.topo / 2, -2);
    sol.castShadow = nivel < 2; sol.shadow.mapSize.set(retrato ? 1024 : 2048, 2048); Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 90 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
    if (M) { casa.aplica(M); rua.aplica && rua.aplica(M); gente.aplica(M, true); }
    luz(); enquadra(true);
  }
  function luz() {
    const q = HORAS[turno(h)], on = !M || M.online;
    ceuMat.uniforms.a.value.set(q.alto); ceuMat.uniforms.b.value.set(q.baixo); cena.fog.color.set(q.nevoa); sol.color.set(q.sol); sol.intensity = q.forca; hemi.color.set(q.alto).lerp(new T.Color('#ffffff'), 0.45); hemi.groundColor.set(q.chao); hemi.intensity = q.hemi; cena.environmentIntensity = q.amb;
    for (const x of [casa, rua, gente]) if (x && x.ambiente) x.ambiente({ noite: q.noite, turno: turno(h), hora: h, online: on });
    r.shadowMap.needsUpdate = true; sujo = true;
  }

  /* ---------- câmera ---------- */
  const livre = () => (op.livre ? op.livre() : { t: 0, r: 0, b: 0, l: 0 });
  const v = new T.Vector3(), dirX = new T.Vector3(), dirY = new T.Vector3(), dirZ = new T.Vector3();
  function base(az, e) { dirZ.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)); dirX.set(Math.cos(az), 0, -Math.sin(az)); dirY.crossVectors(dirZ, dirX); }
  /** Distância e centro para a caixa caber na área que a interface não cobre. */
  function enquadra(ja) {
    if (!P) return;
    const L = livre(), fw = Math.max(120, vw - L.l - L.r), fh = Math.max(120, vh - L.t - L.b), s = foco && P.salas[foco];
    let c = P.caixa; const b = s ? SALA : CASA;
    if (s) { const w = Math.min(W, fw / fh * PE * 2.4); c = { min: [s.x - w / 2, s.y - 0.35, -D], max: [s.x + w / 2, s.y + PE + 0.1, 0] }; if (w < W) { const m = (W - w) / 2; giro.x = Math.max(-m, Math.min(m, giro.x)); } else giro.x = 0; } else giro.x = 0;
    alvo.az = b.az + giro.az; alvo.el = Math.max(1.5 * G, Math.min(26 * G, b.el + giro.el)); base(b.az, b.el);
    const ty = Math.tan(FOV * G / 2) * fh / vh, tx = Math.tan(FOV * G / 2) * fw / vh, m = [(c.min[0] + c.max[0]) / 2, (c.min[1] + c.max[1]) / 2, (c.min[2] + c.max[2]) / 2];
    let d = 0; for (let i = 0; i < 8; i++) { v.set(c[i & 1 ? 'max' : 'min'][0] - m[0], c[i & 2 ? 'max' : 'min'][1] - m[1], c[i & 4 ? 'max' : 'min'][2] - m[2]); const z = v.dot(dirZ); d = Math.max(d, Math.abs(v.dot(dirX)) / tx + z, Math.abs(v.dot(dirY)) / ty + z); }
    Object.assign(alvo, { x: m[0] + giro.x, y: m[1], z: m[2], d: d * 1.02, ox: (L.r - L.l) / 2, oy: (L.b - L.t) / 2 });
    if (ja || seco) Object.assign(at, alvo); sujo = true;
  }
  function posiciona() {
    base(at.az, at.el); cam.position.set(at.x, at.y, at.z).addScaledVector(dirZ, at.d); cam.lookAt(at.x, at.y, at.z);
    cam.aspect = vw / vh; cam.near = Math.max(1, at.d - 40); cam.far = at.d + 330; cam.setViewOffset(vw, vh, at.ox, at.oy, vw, vh); cam.updateMatrixWorld();
    cena.fog.near = at.d + 14; cena.fog.far = at.d + 120; ceu.position.copy(cam.position); ceu.position.y = -6;
  }
  function foca(k) { if (k === foco) return; foco = k; giro.az = giro.el = giro.x = 0; enquadra(); for (const q in placas) placas[q].b.setAttribute('aria-current', q === k); if (op.aoMudar) op.aoMudar(k); acorda(); }

  /* ---------- gestos: arrastar gira; no andar, arrastar para cima ou para baixo troca de andar; roda e pinça aproximam ---------- */
  const dedos = new Map(); let g0 = null, roda = 0;
  const vizinho = (d) => { const i = op.andares.indexOf(foco) + d; if (foco && op.andares[i]) foca(op.andares[i]); };
  cv.style.touchAction = 'none';
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); const q = [...dedos.values()]; g0 = { x: e.clientX, y: e.clientY, az: giro.az, el: giro.el, gx: giro.x, andou: q.length > 1, pinca: q.length === 2 ? Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) : 0 }; };
  cv.onpointermove = (e) => {
    if (!dedos.has(e.pointerId) || !g0) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); const q = [...dedos.values()];
    if (q.length === 2 && g0.pinca) { const z = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) / g0.pinca; if (z > 1.25) { g0.pinca = 0; aproxima((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); } else if (z < 0.8) { g0.pinca = 0; foca(null); } return; }
    const dx = e.clientX - g0.x, dy = e.clientY - g0.y; if (!g0.andou && Math.hypot(dx, dy) < 7) return; g0.andou = true; if (q.length > 1) return;
    if (foco && P.retrato) giro.x = g0.gx - dx * (2 * at.d * Math.tan(FOV * G / 2)) / vh; else giro.az = Math.max(-30 * G, Math.min(30 * G, g0.az - dx * 0.0035));
    if (!foco) giro.el = Math.max(-3 * G, Math.min(20 * G, g0.el + dy * 0.003)); enquadra(); acorda();
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    dedos.delete(e.pointerId); if (!g0 || dedos.size) return; const dy = e.clientY - g0.y, dx = e.clientX - g0.x;
    if (!g0.andou && e.type === 'pointerup') toca(e.clientX, e.clientY); else if (foco && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) vizinho(dy < 0 ? 1 : -1); g0 = null;
  };
  cv.onwheel = (e) => { e.preventDefault(); if (e.timeStamp - roda < 450 || Math.abs(e.deltaY) < 4) return; roda = e.timeStamp; e.deltaY < 0 ? aproxima(e.clientX, e.clientY) : foca(null); };
  const px = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; };
  function salaNoPonto(x, y) { const b = cv.getBoundingClientRect(), o = cam.position; v.set((x - b.left) / vw * 2 - 1, 1 - (y - b.top) / vh * 2, 0.5).unproject(cam).sub(o).normalize(); const t = (-1.4 - o.z) / v.z; return P.salaEm(o.x + v.x * t, o.y + v.y * t); }
  function aproxima(x, y) { const k = salaNoPonto(x, y); if (k) foca(k); }
  function toca(x, y) {
    const b = cv.getBoundingClientRect(), raio = 24, perto = [];
    for (const a of gente.ancoras()) { const [ax, ay] = px(a.x, a.y - 0.75, a.z), [, by] = px(a.x, a.y, a.z), d = Math.hypot(ax - (x - b.left), (ay - (y - b.top)) * 0.7); if (d < Math.max(raio, Math.abs(by - ay))) perto.push([d, a.k]); }
    if (perto.length) { perto.sort((m, n) => m[0] - n[0]); const n = foco ? perto.filter((q) => q[0] < 14) : perto; return op.aoTocarPessoa((n.length ? n : perto.slice(0, 1)).map((q) => q[1])); }
    const k = salaNoPonto(x, y); foca(k && k !== foco ? k : null);
  }

  /* ---------- etiquetas em HTML, sempre legíveis ---------- */
  const poe = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  function etiquetas(agora) {
    const L = livre(), postos = [], mini = !foco && H * vh / (2 * at.d * Math.tan(FOV * G / 2)) < 32; // casa pequena atrás da lista: as placas tapariam tudo
    for (const k in placas) {
      const s = P.salas[k], b = placas[k].b, [x, y] = px(s.x - W / 2 + 0.2, s.y + PE + LAJE / 2, 0); let xx = x;
      if (foco === k) xx = Math.max(L.l + 12, x); const some = mini || !!foco && foco !== k && (y < L.t || y > vh - L.b - 20 || xx < L.l - 60 || xx > vw - L.r); if (b.hidden !== some) b.hidden = some; if (!some) { poe(b, xx, y - 12); const w = placas[k].w = placas[k].w || b.offsetWidth; postos.push([xx + w / 2, y + 10, w / 2]); } // a placa fica na laje, para não cobrir ninguém
    }
    const an = gente.ancoras(), cont = {}; for (const a of an) cont[a.p.floor] = (cont[a.p.floor] || 0) + 1;
    const cabe = foco || at.d < 62 || !P.retrato; let i = 0;
    for (const a of an) {
      if (i >= nomes.length || !a.parado || !(foco ? a.p.floor === foco : cabe && cont[a.p.floor] <= 5)) continue;
      const [x, y0] = px(a.x, a.y + 0.22, a.z), tx = (a.p.name || (a.p.phone ? '…' + a.p.phone.slice(-4) : '?')).split(/\s+/)[0].slice(0, 11), meia = tx.length * 3.6 + 8; let y = y0;
      const bate = () => postos.some((o) => Math.abs(o[0] - x) < o[2] + meia && Math.abs(o[1] - y) < 19);
      if (bate()) { y = y0 - 20; if (bate()) continue; } // sala cheia: sobe uma linha; se ainda bater, fica sem nome (o toque abre a ficha)
      postos.push([x, y, meia]); const q = nomes[i++];
      if (q.tx !== tx) q.e.textContent = q.tx = tx; const c = 'nome3' + (a.p.vez ? ' vez' : '') + (a.p.alert ? ' ruim' : ''); if (q.e.className !== c) q.e.className = c; q.e.hidden = false; poe(q.e, x, y);
    }
    for (; i < nomes.length; i++) nomes[i].e.hidden = true;
    const pos = new Map(an.map((a) => [a.k, a]));
    for (const q of baloes) { if (!q.k) continue; const a = pos.get(q.k); if (!a || agora > q.ate) { q.k = null; q.e.hidden = true; continue; } const [x, y] = px(a.x, a.y + 0.35, a.z); poe(q.e, Math.max(L.l + 8, Math.min(vw - L.r - q.w - 8, x - 16)), y - 34); }
  }
  function fala(k, texto, cor) { const q = baloes.find((b) => !b.k) || baloes.reduce((a, b) => (a.ate < b.ate ? a : b)); q.k = k; q.ate = performance.now() + 5000; q.e.textContent = texto.length > 34 ? texto.slice(0, 33) + '…' : texto; q.e.style.setProperty('--c', cor || ''); q.e.className = 'fala3' + (cor ? ' cor' : ''); q.e.hidden = false; q.w = q.e.offsetWidth; }

  /* ---------- laço: 30 quadros por segundo com algo acontecendo, 15 em repouso, zero com a aba escondida ---------- */
  let raf = 0, antes = 0, vivo = 0, soma = 0, quadros = 0, cpu = 0;
  const acorda = () => { sujo = true; vivo = performance.now() + 700; if (!raf && !morto && !document.hidden) raf = requestAnimationFrame(quadro); };
  function quadro(ts) {
    raf = 0; if (morto || document.hidden || !P) return;
    const dt0 = (ts - antes) / 1000, dt = Math.min(0.1, dt0);
    let mexe = false; for (const k in alvo) if (Math.abs(alvo[k] - at[k]) > 0.0006) mexe = true;
    if (ts - antes < (mexe || ts < vivo ? 31 : 64)) { raf = requestAnimationFrame(quadro); return; }
    antes = ts; const c0 = performance.now(), f = 1 - Math.exp(-dt * 7.5); for (const k in alvo) at[k] = Math.abs(alvo[k] - at[k]) < 0.0006 ? alvo[k] : at[k] + (alvo[k] - at[k]) * f;
    posiciona(); const t = seco || parado ? 0 : ts / 1000, luzes = casa.tick(t, dt), passa = rua.tick(t, dt, !!foco);
    if (gente.tick(t, seco ? 0 : dt) || luzes || passa) vivo = Math.max(vivo, ts + 200);
    r.render(cena, cam); etiquetas(ts); cpu = cpu * 0.9 + (performance.now() - c0) * 0.1;
    if (dt0 < 0.5) { soma += dt0; if (++quadros === 90) { if (soma / 90 > 0.13 && nivel < 2) { nivel++; tamanho(); } soma = quadros = 0; } } // lento demais: menos pixels, depois sem sombra
    sujo = false; if ((!seco && !parado) || mexe || ts < vivo || baloes.some((b) => b.k)) raf = requestAnimationFrame(quadro);
  }
  function tamanho() {
    vw = el.clientWidth; vh = el.clientHeight; if (!vw || !vh) return;
    r.setPixelRatio(nivel ? 1 : Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.8e6 / (vw * vh)))); r.setSize(vw, vh); if (nivel > 1) sol.castShadow = false;
    monta(); enquadra(true); acorda();
  }
  let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(tamanho, 80); }); ro.observe(el);
  const volta = () => { if (!document.hidden) acorda(); }; document.addEventListener('visibilitychange', volta);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; rt = setTimeout(() => op.aoFalhar && op.aoFalhar('contexto perdido'), 4000); });
  cv.addEventListener('webglcontextrestored', () => { clearTimeout(rt); r.shadowMap.needsUpdate = true; acorda(); });
  tamanho();

  return {
    aplica(m, eventos = [], semAnimar) {
      const on = !M || M.online !== m.online; M = m; for (const k in placas) { const n = m.people.filter((p) => p.floor === k).length; placas[k].i.textContent = n; placas[k].w = 0; placas[k].b.setAttribute('aria-label', `${op.nomes[k]}, ${n} ${n === 1 ? 'pessoa' : 'pessoas'}`); }
      if (!P) return; casa.aplica(m); if (rua.aplica) rua.aplica(m); gente.aplica(m, semAnimar || seco); if (on) luz();
      for (const e of eventos) { if (e.tipo === 'fala') fala(e.k, e.texto, e.cor); else if (!seco) { gente.evento(e); casa.evento(e); if (rua.evento) rua.evento(e); } } acorda();
    },
    foca, vizinho, reenquadra: () => { enquadra(); acorda(); }, foco: () => foco,
    seco(b) { seco = b; if (b) { Object.assign(at, alvo); if (M) gente.aplica(M, true); } acorda(); },
    hora(n) { if (turno(n) !== turno(h) || n !== h) { h = n; luz(); acorda(); } },
    info: () => ({ draws: r.info.render.calls, tri: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures, cpu: +cpu.toFixed(2), nivel, retrato: P && P.retrato, sujo }),
    descarta() { morto = true; cancelAnimationFrame(raf); clearTimeout(rt); ro.disconnect(); document.removeEventListener('visibilitychange', volta); for (const x of [casa, rua, gente]) if (x) x.descarta(); env.dispose(); ceu.geometry.dispose(); ceuMat.dispose(); r.dispose(); el.replaceChildren(); },
  };
}
