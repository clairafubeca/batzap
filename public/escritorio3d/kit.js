// Oficina da Casa da Meia-Lua: cores, materiais, texturas e as peças com que as salas são montadas.
// Tudo que é fixo vira uma malha por material. A luz quente das salas e a sombra dos cantos são calculadas uma vez, por vértice:
// custam nada por quadro e dispensam luzes de verdade em cada andar.
import * as T from '../vendor/three.js';
import { W, D, PE } from './planta.js';

export const COR = {
  cobalto: '#1f4e9e', cobaltoFundo: '#16336b', vidrado: '#f3efe4', cal: '#efe3ce', terracota: '#c4623f', latao: '#d9a85b', nogueira: '#5a3524', carvalho: '#9a6a43',
  vinho: '#7a2438', garrafa: '#1f5146', ameixa: '#3b2450', eletrico: '#f2b81f', vela: '#ffb45e', creme: '#f4e6c8', pedra: '#d8cdb8', ferro: '#22252f', vermelho: '#b8322a', folha: '#4d7a4a', carta: '#fbf3df',
};
export const PAREDE = { cliente: '#57357a', checkout: '#2f7564', negociacao: '#9a3148', atendimento: '#3a75ab', espera: '#cf9048', central: '#33427a', recepcao: '#efe3ce' };
/** Número pseudoaleatório de 0 a 1, sempre igual para a mesma semente. */
export const sorte = (n) => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 2246822519); x = Math.imul(x ^ (x >>> 15), 3266489917); return ((x ^ (x >>> 13)) >>> 0) / 4294967296; };

/* ---------- texturas desenhadas ---------- */
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
/** 2 x 2 azulejos: estrela e folhas em cobalto, cada um com um detalhe diferente. */
const azulejo = () => tela(512, 512, (g) => {
  for (let k = 0; k < 4; k++) {
    g.save(); g.translate((k % 2) * 256 + 128, (k >> 1) * 256 + 128); g.fillStyle = ['#f6f2e8', '#f1ecdf', '#f4f0e6', '#efe9da'][k]; g.fillRect(-128, -128, 256, 256);
    for (let q = 0; q < 4; q++) {
      g.save(); g.rotate(q * Math.PI / 2);
      g.fillStyle = '#1f4e9e'; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(34, -44, 0, -92); g.quadraticCurveTo(-34, -44, 0, -8); g.fill();
      g.fillStyle = '#6f9ad6'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(13, -48, 0, -74); g.quadraticCurveTo(-13, -48, 0, -26); g.fill();
      g.strokeStyle = '#16336b'; g.lineWidth = 7; g.beginPath(); g.arc(-128, -128, 74, 0, Math.PI / 2); g.stroke();
      g.fillStyle = k % 2 ? '#1f4e9e' : '#d9a85b'; g.beginPath(); g.moveTo(-128, -128); g.arc(-128, -128, 52, 0, Math.PI / 2); g.fill();
      g.rotate(Math.PI / 4); g.fillStyle = '#16336b'; g.beginPath(); g.ellipse(0, -62, 7, 24, 0, 0, 7); g.fill(); g.restore();
    }
    g.fillStyle = '#d9a85b'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.strokeStyle = '#b9b09b'; g.lineWidth = 5; g.strokeRect(-128, -128, 256, 256); g.restore();
  }
});
const madeira = () => tela(512, 512, (g) => {
  for (let i = 0; i < 8; i++) {
    const v = 214 + sorte(i + 3) * 41; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * 64, 512, 64);
    for (let j = 0; j < 12; j++) { const a = sorte(i * 31 + j); g.strokeStyle = `rgba(60,40,30,${0.05 + a * 0.12})`; g.lineWidth = 1 + a * 2; g.beginPath(); const y = i * 64 + 4 + j * 5; g.moveTo(0, y); g.bezierCurveTo(170, y + a * 9 - 4, 340, y - a * 9 + 4, 512, y); g.stroke(); }
    g.fillStyle = 'rgba(30,18,12,.55)'; g.fillRect(0, i * 64, 512, 3); g.fillRect(sorte(i + 90) * 500, i * 64, 3, 64);
  }
});
/** Calçada portuguesa: pedrinhas brancas com ondas escuras. */
const calcada = () => tela(512, 512, (g) => {
  g.fillStyle = '#8f887c'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const onda = Math.sin((x + 0.5) / 32 * Math.PI * 2) * 4 + 8, preta = (y % 16) > onda - 3 && (y % 16) < onda + 2, a = sorte(x * 57 + y * 131);
    const v = preta ? 52 + a * 22 : 214 + a * 34; g.fillStyle = `rgb(${v},${v * 0.98},${v * 0.93})`; g.fillRect(x * 16 + 1 + a, y * 16 + 1, 14 - a, 14);
  }
});
/** Oito cartas de tarot, 4 x 2: Lua, Sol, Estrela, Mundo, Enamorados, Roda, Imperatriz, Mago. */
export const cartas = () => tela(1024, 896, (g) => {
  const O = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const estrela = (x, y, n, r1, r2, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = i * Math.PI / n - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); };
  const fundo = ['#1d2a5e', '#e8a13a', '#24507a', '#2f6b57', '#a63d4f', '#4a3170', '#7d8f3c', '#b5532f'], ouro = '#f0c873', creme = '#fbf3df';
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate((k % 4) * 256, (k >> 2) * 448); g.fillStyle = creme; g.fillRect(0, 0, 256, 448); g.fillStyle = fundo[k]; g.fillRect(18, 18, 220, 412);
    g.strokeStyle = ouro; g.lineWidth = 6; g.strokeRect(30, 30, 196, 388); for (const [x, y] of [[30, 30], [226, 30], [30, 418], [226, 418]]) O(x, y, 11, ouro);
    if (k === 0) { O(128, 180, 66, creme); O(158, 164, 58, fundo[k]); for (let i = 0; i < 9; i++) estrela(56 + sorte(i) * 150, 280 + sorte(i + 20) * 110, 4, 13, 4, ouro); }
    if (k === 1) { estrela(128, 214, 16, 98, 56, '#fff2c4'); O(128, 214, 48, '#c4623f'); }
    if (k === 2) { estrela(128, 190, 8, 88, 30, ouro); estrela(128, 190, 4, 50, 14, creme); for (let i = 0; i < 6; i++) estrela(60 + i * 27, 350 - (i % 2) * 34, 4, 14, 5, creme); }
    if (k === 3) { g.strokeStyle = ouro; g.lineWidth = 20; g.beginPath(); g.ellipse(128, 224, 68, 112, 0, 0, 7); g.stroke(); O(128, 224, 36, creme); g.strokeStyle = fundo[k]; g.lineWidth = 5; g.beginPath(); g.ellipse(128, 224, 15, 36, 0, 0, 7); g.moveTo(92, 224); g.lineTo(164, 224); g.stroke(); }
    if (k === 4) { g.fillStyle = creme; g.beginPath(); g.moveTo(128, 300); g.bezierCurveTo(10, 210, 66, 112, 128, 172); g.bezierCurveTo(190, 112, 246, 210, 128, 300); g.fill(); g.strokeStyle = ouro; g.lineWidth = 8; g.beginPath(); g.moveTo(48, 312); g.lineTo(208, 138); g.stroke(); }
    if (k === 5) { g.strokeStyle = ouro; g.lineWidth = 12; g.beginPath(); g.arc(128, 214, 82, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(128, 214); g.lineTo(128 + Math.cos(i * Math.PI / 4) * 82, 214 + Math.sin(i * Math.PI / 4) * 82); g.stroke(); } O(128, 214, 26, creme); }
    if (k === 6) { for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; O(128 + Math.cos(a) * 52, 214 + Math.sin(a) * 52, 32, creme); } O(128, 214, 32, ouro); }
    if (k === 7) { g.strokeStyle = creme; g.lineWidth = 15; g.beginPath(); g.moveTo(128, 180); g.bezierCurveTo(200, 90, 230, 200, 128, 180); g.bezierCurveTo(26, 200, 56, 90, 128, 180); g.stroke(); g.fillStyle = ouro; g.fillRect(120, 226, 16, 150); estrela(128, 230, 5, 34, 14, ouro); }
    g.restore();
  }
});
const redondo = () => tela(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

/* ---------- materiais ---------- */
export const acesa = { value: 1 }; // força da luz das salas: de noite 1, de dia menos, com o PC sem sinal quase 0
/** Faz um material somar a luz assada. fixa = [r,g,b] para o que se mexe (gente), que não tem luz por vértice. */
export function comLuz(m, fixa) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uAcesa = acesa;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (fixa ? '' : 'attribute vec3 luz;') + 'varying vec3 vLuz;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvLuz = ${fixa ? `vec3(${fixa.map((x) => x.toFixed(3))})` : 'luz'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuz; uniform float uAcesa;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vLuz * uAcesa;');
  };
  m.customProgramCacheKey = () => 'luz' + (fixa || '');
  return m;
}

/** Monta peças e, no fim, junta tudo por material. */
export function criaKit() {
  const S = (o) => comLuz(new T.MeshStandardMaterial({ vertexColors: true, ...o }));
  const mats = {
    fosco: S({ roughness: 0.88 }), liso: S({ roughness: 0.32 }), metal: S({ roughness: 0.3, metalness: 0.85 }),
    azulejo: S({ roughness: 0.25, map: azulejo() }), madeira: S({ roughness: 0.55, map: madeira() }), calcada: S({ roughness: 0.8, map: calcada() }), carta: S({ roughness: 0.6, map: cartas() }),
    vidro: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false }),
    luz: new T.MeshBasicMaterial({ vertexColors: true }), halo: new T.MeshBasicMaterial({ vertexColors: true, map: redondo(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }),
  };
  const fixo = { baldes: {}, grupo: new T.Group(), off: new T.Vector3() }, soltos = [], lamps = [], pilha = [new T.Matrix4()];
  let sala = null, conta = 0, alvo = fixo;
  const O = new T.Object3D();
  /** Junta uma geometria do three. o: { mat, cor, x, y, z, rx, ry, rz, s (escala, número ou [x,y,z]), uv (número ou [u,v]: repete a textura) } */
  function peca(geo, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    O.position.set(o.x || 0, o.y || 0, o.z || 0); O.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); O.scale.set(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1])); O.updateMatrix();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(pilha[pilha.length - 1], O.matrix));
    if (o.uv) { const u = g.attributes.uv, [a, b] = Array.isArray(o.uv) ? o.uv : [o.uv, o.uv]; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); }
    const n = g.attributes.position.count, c = new T.Color(o.cor || '#ffffff'), t = o.mat === 'luz' || o.mat === 'halo' ? 1 : 0.96 + sorte(++conta) * 0.08, arr = new Float32Array(n * 3); // ±4 %: nada fica igual ao vizinho
    if (o.mat === 'halo') c.multiplyScalar(o.forca ?? 0.5);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r * t; arr[i * 3 + 1] = c.g * t; arr[i * 3 + 2] = c.b * t; }
    g.setAttribute('color', new T.BufferAttribute(arr, 3)); g.userData = { sala, ao: o.ao !== false };
    (alvo.baldes[o.mat || 'fosco'] ||= []).push(g);
  }
  const kit = {
    T, COR, sorte, peca,
    /** Desloca (e gira) tudo que for criado dentro de fn. */
    em(x, y, z, fn, ry = 0, s = 1) { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(s, s, s); O.updateMatrix(); pilha.push(new T.Matrix4().multiplyMatrices(pilha[pilha.length - 1], O.matrix)); fn(); pilha.pop(); },
    /** Peça que se mexe (porta, pêndulo, chama): devolve um Group com o eixo em (x, y, z) para girar ou mover em tick. Cada material usado custa um desenho: use pouco. */
    solto(x, y, z, fn) {
      const off = new T.Vector3(x, y, z).applyMatrix4(pilha[pilha.length - 1]), antes = alvo; alvo = { baldes: {}, grupo: new T.Group(), off }; alvo.grupo.position.copy(off); soltos.push(alvo);
      pilha.push(new T.Matrix4()); fn(); pilha.pop(); const g = alvo.grupo; alvo = antes; return g;
    },
    /** Origem no centro do piso da sala, com z = 0 na frente aberta. As luzes criadas aqui só iluminam esta sala. */
    sala(s, fn) { const fora = sala; sala = s; kit.em(s.x, s.y, 0, fn); sala = fora; },
    /** Caixa de cantos arredondados; x e z no centro, y na BASE. r: 0 = quina viva. */
    caixa(x, y, z, w, h, d, o = {}) { const m = Math.min(w, h, d), r = Math.min(o.r ?? (m < 0.07 ? 0 : 0.035), m * 0.45); peca(r ? new T.RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), { ...o, x, y: y + h / 2, z }); },
    /** Cilindro em pé: r1 embaixo, r2 em cima, y na base. */
    cilindro(x, y, z, r1, h, o = {}) { peca(new T.CylinderGeometry(o.r2 ?? r1, r1, h, o.lados || 16), { ...o, x, y: y + h / 2, z }); },
    esfera(x, y, z, r, o = {}) { peca(new T.SphereGeometry(r, o.lados || 18, Math.ceil((o.lados || 18) * 0.7)), { ...o, x, y, z }); },
    cone(x, y, z, r, h, o = {}) { peca(new T.ConeGeometry(r, h, o.lados || 16), { ...o, x, y: y + h / 2, z }); },
    /** Peça de torno: pontos [raio, altura] de baixo para cima. Pés de mesa, vasos, castiçais, relógios de areia. */
    torno(x, y, z, pontos, o = {}) { peca(new T.LatheGeometry(pontos.map(([a, b]) => new T.Vector2(Math.max(a, 0.001), b)), o.lados || 18), { ...o, x, y, z }); },
    aro(x, y, z, r, tubo, o = {}) { peca(new T.TorusGeometry(r, tubo, 8, o.lados || 24, o.arco || Math.PI * 2), { ...o, x, y, z }); },
    /** Tubo que passa pelos pontos [[x,y,z], ...]: canos, fios, varandas, asas de chávena. */
    tubo(pontos, r, o = {}) { peca(new T.TubeGeometry(new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)), false, 'catmullrom', o.tensao ?? 0.5), o.seg || pontos.length * 6, r, o.lados || 8), o); },
    /** Plano virado para a frente; x no centro, y na base. seg subdivide para receber a luz com suavidade. */
    painel(x, y, z, w, h, o = {}) { const q = o.seg || 1; peca(new T.PlaneGeometry(w, h, Math.ceil(w * q), Math.ceil(h * q)), { ...o, x, y: y + h / 2, z }); },
    /** Desenho recortado e extrudado: f(shape) traça em metros. */
    recorte(x, y, z, f, prof, o = {}) { const s = new T.Shape(); f(s); peca(new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: !!o.bisel, bevelSize: o.bisel || 0, bevelThickness: o.bisel || 0, bevelSegments: 1, curveSegments: 10 }), { ...o, x, y, z }); },
    /** Carta de tarot n (0 a 7) de pé, virada para a frente; y na base. */
    carta(n, x, y, z, w, h, o = {}) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, ((n % 4) + u.getX(i)) / 4, (1 - (n >> 2) + u.getY(i)) / 2); peca(g, { ...o, mat: 'carta', x, y: y + h / 2, z }); },
    /** Lâmpada: esfera acesa, brilho em volta e luz assada na sala. int 1 = abajur; alcance em metros. y é o centro. */
    lampada(x, y, z, o = {}) {
      const cor = o.cor || COR.vela, r = o.r ?? 0.09; if (r) kit.esfera(x, y, z, r, { mat: 'luz', cor: o.miolo || '#ffe9bf', lados: 12 });
      kit.painel(x, y - (o.halo ?? 0.7), z + 0.12, (o.halo ?? 0.7) * 2, (o.halo ?? 0.7) * 2, { mat: 'halo', cor, forca: o.brilho ?? 0.42 });
      const p = new T.Vector3(x, y, z).applyMatrix4(pilha[pilha.length - 1]); if (alvo !== fixo) p.add(alvo.off); lamps.push({ p, sala, c: new T.Color(cor), i: o.int ?? 1, a: o.alcance ?? 2.6 });
    },
    /** Junta tudo. Devolve o grupo e a conta de triângulos. */
    fecha() {
      const grupo = fixo.grupo, v = new T.Vector3(), nn = new T.Vector3(), l = new T.Vector3(); let tri = 0;
      for (const { baldes, grupo: g0, off } of [fixo, ...soltos]) {
       if (g0 !== grupo) grupo.add(g0);
       for (const [nome, gs] of Object.entries(baldes)) {
        if (nome !== 'luz' && nome !== 'halo' && nome !== 'vidro') for (const g of gs) {
          const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, s = g.userData.sala, out = new Float32Array(p.count * 3), minhas = lamps.filter((x) => x.sala === s);
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).add(off); nn.fromBufferAttribute(n, i); let ao = 1;
            if (s && g.userData.ao) { // sombra dos cantos: quanto mais perto de uma superfície que a encara, mais escura
              const q = (d, enc) => { if (enc < 0.6) ao *= 1 - 0.42 * Math.exp(-Math.max(d, 0) / 0.32); };
              q(v.y - s.y, nn.y); q(s.y + PE - v.y, -nn.y); q(v.z + D, nn.z); q(v.x - s.x + W / 2, nn.x); q(s.x + W / 2 - v.x, -nn.x);
              c.setXYZ(i, c.getX(i) * ao, c.getY(i) * ao, c.getZ(i) * ao);
            }
            let r = 0, gg = 0, b = 0;
            for (const x of minhas) { l.subVectors(x.p, v); const d = l.length(), k = x.i * (0.3 + 0.7 * Math.max(0, l.dot(nn) / (d || 1))) / (1 + (d / x.a) ** 2 * 3.2); r += x.c.r * k; gg += x.c.g * k; b += x.c.b * k; }
            out[i * 3] = r; out[i * 3 + 1] = gg; out[i * 3 + 2] = b;
          }
          g.setAttribute('luz', new T.BufferAttribute(out, 3));
        }
        const m = new T.Mesh(T.mergeGeometries(gs), mats[nome]); gs.forEach((g) => g.dispose());
        m.castShadow = m.receiveShadow = !['luz', 'halo', 'vidro'].includes(nome); if (nome === 'halo') m.renderOrder = 3; if (nome === 'vidro') m.renderOrder = 2;
        m.matrixAutoUpdate = false; m.name = nome; g0.add(m); tri += m.geometry.attributes.position.count / 3;
       }
      }
      return { grupo, tri, mats, descarta() { grupo.traverse((m) => m.geometry && m.geometry.dispose()); Object.values(mats).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } };
    },
  };
  return kit;
}
