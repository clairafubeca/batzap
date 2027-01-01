const vm = require('vm'), fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
const SITE = path.resolve(__dirname, '..'), EXT = process.env.EXT_DIR || path.resolve(__dirname, '../../batfunil');
const KEY = 'k'.repeat(16), BASE = 'https://funilzap.test';
process.env.ZF_KEY = KEY; process.env.UPSTASH_REDIS_REST_URL = 'https://redis.fake'; process.env.UPSTASH_REDIS_REST_TOKEN = 't';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  ✔ ' : '  ✘ ') + m); };

/* ---------- Redis falso (só o que as APIs usam) ---------- */
const db = new Map();
function rcmd(c) { const [op, k, ...a] = c; const o = String(op).toUpperCase();
  if (o === 'SET') { db.set(k, a[0]); return 'OK'; } if (o === 'GET') return db.has(k) ? db.get(k) : null;
  if (o === 'EXISTS') return db.has(k) ? 1 : 0; if (o === 'EXPIRE') return 1;
  if (o === 'LPUSH') { const l = db.get(k) || []; a.forEach((v) => l.unshift(v)); db.set(k, l); return l.length; }
  if (o === 'RPUSH') { const l = db.get(k) || []; l.push(...a); db.set(k, l); return l.length; }
  if (o === 'LTRIM') { const l = db.get(k) || []; let [s, e] = a.map(Number); const n = l.length; if (s < 0) s += n; if (e < 0) e += n; db.set(k, l.slice(s, e + 1)); return 'OK'; }
  if (o === 'LRANGE') { const l = db.get(k) || []; return l.slice(Number(a[0]), Number(a[1]) + 1); }
  if (o === 'ZADD') { const z = db.get(k) || []; z.push([Number(a[0]), a[1]]); db.set(k, z); return 1; }
  if (o === 'ZRANGEBYSCORE') return (db.get(k) || []).filter(([s]) => s >= Number(a[0]) && s <= Number(a[1])).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  if (o === 'ZREMRANGEBYSCORE') { const z = db.get(k) || []; db.set(k, z.filter(([s]) => !(s >= Number(a[0]) && s <= Number(a[1])))); return 1; }
  if (o === 'HSETNX') { const h = db.get(k) || {}; if (a[0] in h) return 0; h[a[0]] = a[1]; db.set(k, h); return 1; }
  if (o === 'HSET') { const h = db.get(k) || {}; for (let i = 0; i < a.length; i += 2) h[a[i]] = a[i + 1]; db.set(k, h); return 1; }
  if (o === 'HDEL') { const h = db.get(k) || {}; a.forEach((f) => delete h[f]); db.set(k, h); return 1; }
  if (o === 'HVALS') return Object.values(db.get(k) || {});
  if (o === 'HMGET') { const h = db.get(k) || {}; return a.map((f) => (f in h ? h[f] : null)); }
  if (o === 'DEL') { [k, ...a].forEach((x) => db.delete(x)); return 1; }
  if (o === 'HKEYS') return Object.keys(db.get(k) || {});
  if (o === 'LPOP') { const l = db.get(k) || []; const n = Number(a[0] || 1); const out = l.splice(0, n); db.set(k, l); return out.length ? out : null; }
  throw new Error('comando não suportado: ' + o); }
const realFetch = global.fetch;
let pings = 0;
global.fetch = async (url, opt = {}) => { if (url === 'https://hc.fake/x') { pings++; throw new Error('vigia fora do ar'); } if (String(url).startsWith('https://redis.fake')) { const cmds = JSON.parse(opt.body); const res = cmds.map((c) => ({ result: rcmd(c) })); return { ok: true, json: async () => res }; } return realFetch(url, opt); };

/* ---------- APIs reais ---------- */
const H = { sync: require(SITE + '/api/sync.js'), state: require(SITE + '/api/state.js'), audio: require(SITE + '/api/audio.js'), cmd: require(SITE + '/api/cmd.js'), history: require(SITE + '/api/history.js'), fu: require(SITE + '/api/fu.js') };
async function route(url, opt = {}) {
  const u = new URL(url, BASE), name = u.pathname.replace('/api/', '');
  const hdr = Object.fromEntries(Object.entries(opt.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  const req = { method: opt.method || 'GET', headers: hdr, query: Object.fromEntries(u.searchParams), body: opt.body ? JSON.parse(opt.body) : undefined };
  const res = { code: 200, headers: {}, body: undefined, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(o) { this.body = o; return this; }, send(b) { this.body = b; return this; }, end() { return this; } };
  await H[name](req, res);
  return { ok: res.code < 400, status: res.code, json: async () => (Buffer.isBuffer(res.body) ? {} : res.body || {}), blob: async () => new Blob([res.body], { type: res.headers['Content-Type'] }) };
}

/* ---------- Extensão: background real + mundo MAIN + mundo isolado ---------- */
const isoListeners = []; let bgListener, alarmFn, tabsMsgs = 0;
const bgCtx = vm.createContext({ console, setTimeout, clearTimeout, Promise, URL, JSON, String, fetch: (u, o) => route(u, o),
  chrome: { action: { onClicked: { addListener() {} } }, runtime: { onInstalled: { addListener() {} }, onMessage: { addListener: (f) => (bgListener = f) } },
    alarms: { create() {}, onAlarm: { addListener: (f) => (alarmFn = f) } }, tabs: { query: async () => [{ id: 1 }], sendMessage: async (id, m) => { tabsMsgs++; isoListeners.forEach((l) => l(m)); }, create() {}, reload() {} } } });
vm.runInContext(fs.readFileSync(EXT + '/src/background.js', 'utf8'), bgCtx);
const store = { zf_remote: { url: BASE, key: KEY, enabled: true, idleMs: 80, activeMs: 80 },
  zf_funnels: [{ id: 'F1', name: 'Boas-vindas', color: '#0b6fe0', steps: [{}, {}] }, { id: 'F2', name: 'Preços', color: '#16a34a', steps: [{}] }, { id: 'FE', name: 'Entrega', color: '#30d158', steps: [{ id: 'e1', type: 'text', text: 'Chegou?', wait: 'any', nudges: [] }, { id: 'e2', type: 'text', text: 'Que bom' }], when: { d: 2, h: '09:00', stop: false } }, { id: 'FU', name: 'Upsell', color: '#ff9f0a', steps: [], when: { d: 1, h: '09:00', stop: false } }],
  zf_triggers: { enabled: true, delayMin: 0, delayMax: 0, cooldownMin: 720, maxPerDay: 100, ignoreGroups: true, oneShot: true, rules: [{ id: 'r1', any: true, funnelId: 'F1' }, { id: 'r2', keywords: 'preço', funnelId: 'F2' }] } };
const chrome = { runtime: { getManifest: () => JSON.parse(fs.readFileSync(EXT + '/manifest.json')), onMessage: { addListener: (f) => isoListeners.push(f) },
    sendMessage: (m) => new Promise((res) => bgListener(m, {}, res)) },
  storage: { local: { get: async (k) => { const o = {}; (k === null ? Object.keys(store) : [].concat(k)).forEach((x) => { if (store[x] !== undefined) o[x] = JSON.parse(JSON.stringify(store[x])); }); return o; }, set: async (o) => Object.assign(store, JSON.parse(JSON.stringify(o))) } } };
const listeners = []; const win = { addEventListener: (n, f) => n === 'message' && listeners.push(f), postMessage: (data) => setTimeout(() => listeners.forEach((f) => f({ source: win, data })), 0) }; win.window = win;
const leadMsgs = [], files = [];
const handlers = {}, started = [], sentToWA = [], lastMine = new Set();
const WPP = { isReady: true, loader: { isLoggedIn: true }, on: (ev, fn) => (handlers[ev] = fn),
  contact: { get: () => ({ pushname: 'Herculano' }), getPnLidEntry: async (r) => ({ phoneNumber: { id: /5511/.test(String(r)) ? '5511988887777' : '5553999991234' } }) },
  chat: { downloadMedia: async () => new Blob([new Uint8Array(4000)], { type: 'audio/ogg; codecs=opus' }) } };
class FakeBuf { constructor(d) { this.duration = d; this.d = new Float32Array(Math.floor(d * 48000)).map((_, i) => Math.sin(i / 40) * (i % 20000 < 12000 ? 0.8 : 0.1)); } getChannelData() { return this.d; } }
class AC { async decodeAudioData() { return new FakeBuf(7.4); } close() {} }
class OAC { constructor(c, len, rate) { this.len = len; this.destination = {}; } createBufferSource() { return { connect() {}, start() {} }; } async startRendering() { return { getChannelData: () => new Float32Array(this.len).fill(0.1) }; } }
const ZF = { diag: {}, ctx: { ready: true, injected: true }, store: { uid: () => Math.random().toString(36).slice(2, 9) },
  bridge: { call: async (op, p) => { if (op === 'lastIsMine') return lastMine.has(p.chatId); if (op === 'leadMsgs') return leadMsgs; sentToWA.push({ op, ...p }); return {}; } },
  runner: { jobs: [], _cb: [], onChange(f) { this._cb.push(f); }, isBusy: () => false, validate: () => null, stop() {}, dismiss() {}, fill: (t, x) => t.replace('{nome}', x.given),
    start(f, t) { started.push(f.name + ' -> ' + (t.phone || t.id)); const job = { id: 'j' + started.length, target: t, funnelName: f.name, state: 'running', status: 'enviando', done: 0, total: f.steps.length }; this.jobs.push(job); ZF.triggers.markEntered(t, f.id); this._cb.forEach((c) => c()); this.job = job; return job; },
    finish() { const j = this.job; j.state = 'done'; j.done = j.total; this._cb.forEach((c) => c()); } } };
const common = { console, clearTimeout, setInterval, clearInterval, Date, Math, JSON, Promise, Blob, Uint8Array, DataView, ArrayBuffer, Float32Array, btoa, atob, structuredClone, crypto: require('crypto').webcrypto };
const main = vm.createContext(Object.assign({}, common, { window: win, WPP, setTimeout, AudioContext: AC, OfflineAudioContext: OAC })); win.AudioContext = AC; win.OfflineAudioContext = OAC; win.WPP = WPP;
vm.runInContext(fs.readFileSync(EXT + '/src/bridge-msgs.js', 'utf8'), main);
const iso = vm.createContext(Object.assign({}, common, { window: win, self: { ZF }, chrome, setTimeout: (fn, ms) => setTimeout(fn, ms === 4000 ? 40 : ms) }));
ZF.runner.getMsg = null;
vm.runInContext(fs.readFileSync(EXT + '/src/triggers.js', 'utf8'), iso);
ZF.followup = { has: (id, phone) => ZF.plans.has(id, phone), optout: () => false, stopOf: () => 'replied' };
ZF.media = { attach: async (type, blob, name) => { files.push({ type, name, mime: blob.type, bytes: Buffer.from(await blob.arrayBuffer()) }); return { id: 'm' + files.length, name }; } };
vm.runInContext(fs.readFileSync(EXT + '/src/vars.js', 'utf8'), iso);
vm.runInContext(fs.readFileSync(EXT + '/src/plans.js', 'utf8'), iso);
vm.runInContext(fs.readFileSync(EXT + '/src/alerts.js', 'utf8'), iso);
vm.runInContext(fs.readFileSync(EXT + '/src/remote.js', 'utf8'), iso);

/* ---------- Painel real (jsdom) ---------- */
const html = fs.readFileSync(SITE + '/public/index.html', 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: BASE + '/#k=' + KEY, beforeParse(w) {
  w.fetch = (u, o) => route(u, o); w.URL.createObjectURL = (b) => { w.__blobSize = b.size; return 'blob:x'; }; w.matchMedia = () => ({ matches: false }); w.structuredClone = structuredClone; w.confirm = () => true; w.File.prototype.arrayBuffer = w.Blob.prototype.arrayBuffer = function () { return new Promise((r) => { const f = new w.FileReader(); f.onload = () => r(f.result); f.readAsArrayBuffer(this); }); };
  w.__played = []; w.Audio = class { constructor(u) { this.paused = true; this.currentTime = 0; this.duration = 7.4; this.l = {}; } addEventListener(n, f) { (this.l[n] = this.l[n] || []).push(f); } emit(n) { (this.l[n] || []).forEach((f) => f()); } pause() { this.paused = true; this.emit('pause'); } async play() { this.paused = false; w.__played.push(1); this.emit('play'); this.currentTime = 3.7; this.emit('timeupdate'); } };
  w.navigator.clipboard = { writeText: async (t) => (w.__copied = t) }; w.addEventListener('error', (e) => console.log('  ERRO NA PÁGINA:', e.message)); } });
const w = dom.window, $ = (s) => w.document.querySelector(s);
const now = () => Math.floor(Date.now() / 1000) + 5;
const wa = (type, body, id, chat = '1923490200@lid', t = now(), fromMe = false) => handlers['chat.new_message']({ id: { remote: { _serialized: chat }, fromMe, _serialized: 'false_' + chat + '_' + id }, type, body, t, notifyName: 'Herculano', caption: '', duration: 7.4 });

(async () => {
  const sync = (wpp) => route('/api/sync', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ state: { wpp } }) });
  process.env.HC_URL = 'https://hc.fake/x'; // ligado só aqui: a extensão simulada também sincroniza em paralelo
  const off = sync(false), p1 = pings, on = sync(true), p2 = pings, again = sync(true), p3 = pings;
  delete process.env.HC_URL; const rs = await on; await off; await again;
  ok(p1 === 0 && p2 === 1 && p3 === 1 && rs.ok, 'despertador: só avisa com o WhatsApp conectado, no máximo 1 vez por minuto, e o vigia fora do ar não para o site');
  await sleep(1500);
  console.log('\n1) Lead novo manda texto → aparece no painel');
  await wa('chat', 'Olá! Posso ter mais informações sobre isso?', 'M1'); await sleep(3600);
  ok([...w.document.querySelectorAll('[data-chat]')].length === 1, 'conversa aparece na lista do painel');
  ok(started.length === 1 && /Boas-vindas/.test(started[0]), 'funil "Boas-vindas" disparou 1 vez: ' + started[0]);
  ok($('.note') === null, 'sem aviso de extensão desatualizada nem de PC sem sinal');
  console.log('\n2) Lead responde de novo (e por outro id) → funil NÃO reinicia');
  await wa('chat', 'manda as fotos', 'M2'); await wa('chat', 'guarulhos', 'M3'); await wa('chat', 'oi de novo', 'M4', '5553999991234@c.us'); await sleep(600);
  ok(started.length === 1, 'continua 1 disparo no total (' + started.length + ')');
  await wa('chat', 'qual o preço?', 'M5'); await sleep(600);
  ok(started.length === 1, 'quem já entrou NÃO recebe outro funil por palavra-chave (' + started.length + ')');
  ok(!sentToWA.some((s) => /valores/.test(s.text || '')), 'nem a resposta rápida de preço');
  console.log('\n2b) Etiqueta automática pós-funil, visível e removível no painel');
  ZF.runner.finish(); await sleep(3600); w.document.querySelector('[data-chat]').click(); await sleep(300);
  const chip = () => [...w.document.querySelectorAll('#ctags [data-tag]')].find((b) => b.dataset.tag === 'Recebeu funil');
  ok(!!chip(), 'etiqueta "Recebeu funil" aparece no chat');
  chip().click(); chip().click(); await sleep(1500);
  ok(!chip() && !Object.keys(db.get('zf:tags') || {}).length, 'removida no painel e no servidor');
  await wa('chat', 'oi, ainda tem?', 'M6'); await sleep(600);
  ok(started.length === 2, 'sem etiqueta: o lead pode receber o funil de novo (' + started.length + ')');
  $('#tadd').click(); $('#tin').value = 'Comprou'; $('#tin').dispatchEvent(new w.Event('blur')); await sleep(1500);
  ok(Object.keys(db.get('zf:tags') || {}).some((f) => f.endsWith('|Comprou')), 'etiqueta manual "Comprou" gravada');
  ZF.runner.finish(); await sleep(400); await wa('chat', 'preço?', 'M7'); await sleep(600);
  ok(started.length === 2, 'lead etiquetado não recebe funil automático (' + started.length + ')');
  $('#back').click(); await sleep(100);
  console.log('\n2c) Lead novo pergunta "preço?" → resposta imediata + funil');
  await wa('chat', 'preço?', 'P1', '5511988887777@c.us'); await sleep(100);
  ok(sentToWA.some((s) => s.chatId === '5511988887777@c.us' && /valores/.test(s.text) && /Herculano/.test(s.text)), 'resposta rápida na hora: ' + (sentToWA.find((s) => /valores/.test(s.text || '')) || {}).text);
  await sleep(600);
  ok(/Preços -> 5511988887777/.test(started[2] || ''), 'e o funil de preços em seguida: ' + started[2]);
  console.log('\n3) Lead manda áudio → player no painel');
  await wa('ptt', 'AAAAthumbbase64', 'A1'); await sleep(3600);
  w.document.querySelector('[data-chat]').click(); await sleep(300);
  const au = $('#thread .au'); ok(!!au && au.dataset.ok === '1', 'bolha de áudio com arquivo disponível');
  ok(au && au.querySelectorAll('.wv i').length === 48 && au.querySelector('.tm').textContent === '0:07', 'onda com 48 barras e duração 0:07');
  ok(w.__blobSize > 20000, 'arquivo baixado do servidor (' + w.__blobSize + ' bytes de WAV)');
  au.querySelector('.pl').click(); await sleep(150);
  ok(w.__played.length === 1 && au.querySelectorAll('.wv i.p').length > 0, 'play funciona e a barra de progresso anda (' + au.querySelectorAll('.wv i.p').length + ' barras)');
  console.log('\n4) Número do lead');
  ok($('#cname').textContent === 'Herculano' && $('#csub').textContent === '+55 53 99999-1234', 'cabeçalho: ' + $('#cname').textContent + ' · ' + $('#csub').textContent);
  $('#cp').click(); await sleep(60); ok(w.__copied === '+55 53 99999-1234', 'botão copiar → ' + w.__copied);
  console.log('\n5) Escrever pelo painel → chega no WhatsApp e confirma');
  $('#msg').value = 'Claro! Já te mando.'; $('#msg').dispatchEvent(new w.Event('input')); $('#go').click(); await sleep(3800);
  ok(sentToWA.some((s) => s.op === 'send' && s.text === 'Claro! Já te mando.' && s.chatId === '1923490200@lid'), 'extensão mandou o texto ao WhatsApp Web');
  ok(/Enviado/.test($('#thread').textContent), 'painel mostra "Enviado" (confirmação voltou)');
  console.log('\n6) Disparar funil pelo painel (⚡) e acompanhar');
  $('#fz').click(); await sleep(50); w.document.querySelector('#box [data-f] > button.row').click(); w.document.querySelector('#box [data-go]').click(); await sleep(3800);
  ok(/Funil/.test($('#thread').textContent) && /Enviando pelo PC|Enviado/.test($('#thread').textContent), 'funil via painel: ' + ($('#thread .ss:last-child') || { textContent: '?' }).textContent);
  console.log('\n6b) Mensagem que chegou com o PC desligado (1 h atrás)');
  const n0 = started.length, ago1h = Math.floor(Date.now() / 1000) - 3600;
  lastMine.add('5511977776666@c.us'); await wa('chat', 'oi', 'O1', '5511977776666@c.us', ago1h); await sleep(600);
  ok(started.length === n0, 'já respondida pelo celular: não dispara');
  await wa('chat', 'oi', 'O2', '5511966665555@c.us', ago1h); await sleep(600);
  ok(started.length === n0 + 1 && /5511966665555/.test(started[n0]), 'sem resposta: dispara o funil (' + started[n0] + ')');
  await wa('chat', 'oi', 'O3', '5511955554444@c.us', ago1h - 13 * 3600); await sleep(600);
  ok(started.length === n0 + 1, 'mais de 12 h: ignora');
  console.log('\n6c) Lembrete agendado sai na hora certa');
  await route('/api/cmd', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ type: 'later', at: Date.now() + 300, chatId: '1923490200@lid', name: 'Herculano', text: 'Lembrete: amanhã chega' }) });
  await sleep(100); ok(!sentToWA.some((s) => s.text === 'Lembrete: amanhã chega'), 'antes da hora: nada');
  await sleep(800); ok(sentToWA.some((s) => s.text === 'Lembrete: amanhã chega' && s.chatId === '1923490200@lid'), 'na hora: enviado ao lead');
  console.log('\n6d) Remarketing para quem recebeu o funil e ficou em silêncio');
  ZF.runner.start({ id: 'F1', name: 'Boas-vindas', steps: [{}] }, { id: '5511933332222@c.us', phone: '5511933332222', given: 'Ana' }); ZF.runner.finish(); await sleep(50);
  const at = (h0, ok9) => { let x = Date.now() + h0 * 3600000; while ((new Date(x).getHours() >= 9 && new Date(x).getHours() < 20) !== ok9) x += 3600000; return x; };
  const rm = () => sentToWA.filter((s) => s.chatId === '5511933332222@c.us');
  await ZF.triggers.rmkTick(Date.now() + 3600000); ok(rm().length === 0, 'antes de 3 h: nada');
  await ZF.triggers.rmkTick(at(3.1, false)); ok(rm().length === 0, 'fora do horário (20h–9h): nada');
  await ZF.triggers.rmkTick(at(3.1, true)); ok(rm().length === 1 && /Oi Ana, conseguiu ver/.test(rm()[0].text), 'mensagem 1: ' + (rm()[0] || {}).text);
  await ZF.triggers.rmkTick(at(3.2, true)); ok(rm().length === 1, 'não repete a mesma mensagem');
  await wa('chat', 'vi sim, obrigado', 'R1', '5511933332222@c.us'); await sleep(50);
  await ZF.triggers.rmkTick(at(25, true)); ok(rm().length === 1, 'lead respondeu: remarketing para');
  console.log('\n6e) Conversa salva: sobrevive às 24 h e inclui o que eu enviei');
  await wa('chat', 'Claro! Já te mando.', 'E1', '1923490200@lid', now(), true); await wa('chat', 'enviei pelo WhatsApp', 'E2', '1923490200@lid', now(), true);
  await wa('chat', 'x'.repeat(3000), 'E3'); await wa('chat', '🔔 *BatZap · Lead pede atenção*', 'E4', '5522999705752@c.us', now(), true); await wa('chat', 'puxei assunto', 'E5', '5511900001111@c.us', now(), true); await sleep(500);
  ok(!('5511900001111@c.us' in db.get('zf:leads')), 'conversa que eu comecei não conta como lead novo');
  ok(!db.has('zf:h:5522999705752@c.us'), 'aviso para o dono não vira conversa');
  ok(!store.zf_queue.length, 'fila gravada esvazia depois que o servidor confirma');
  db.delete('zf:events'); db.delete('zf:msgs'); $('#back').click(); w.document.dispatchEvent(new w.Event('visibilitychange')); await sleep(400);
  ok(w.document.querySelectorAll('[data-chat]').length >= 5, 'sem os eventos de 24 h, a lista continua completa');
  w.document.querySelector('[data-chat="1923490200@lid"]').click(); await sleep(400);
  const th = $('#thread').textContent;
  ok(/Posso ter mais informações/.test(th) && th.includes('x'.repeat(3000)), 'da primeira mensagem à última, sem cortar texto longo');
  ok([...w.document.querySelectorAll('#thread .b.out')].some((b) => /enviei pelo WhatsApp/.test(b.textContent)), 'mensagem enviada fora do painel aparece como minha');
  ok(th.split('Claro! Já te mando.').length === 2, 'mensagem escrita no painel não aparece duplicada');
  ok((await route('/api/history?chat=x', { headers: { 'x-zf-key': KEY } })).status === 400 && (await route('/api/history')).status === 401, 'histórico exige chave e conversa válida');
  const okFetch = bgCtx.fetch; bgCtx.fetch = async () => { throw new Error('fora do ar'); };
  await wa('chat', 'chegou com o servidor fora', 'E6'); await sleep(500);
  ok(store.zf_queue.some((e) => e.body === 'chegou com o servidor fora'), 'servidor fora do ar: fica gravada no PC');
  bgCtx.fetch = okFetch; await sleep(600);
  ok(Object.values(db.get('zf:h:1923490200@lid')).filter((v) => /servidor fora/.test(v)).length === 1, 'e sobe uma vez só quando ele volta');
  console.log('\n6f) Muitas mensagens com o painel aberto não expulsam as anteriores');
  await wa('chat', 'antes da enxurrada', 'F0'); await sleep(3400);
  for (let i = 0; i < 130; i++) await wa('chat', 'etapa ' + i, 'F' + (i + 1), '5511900001111@c.us', now(), true);
  await sleep(3600);
  ok(!db.get('zf:msgs').slice(0, 120).some((v) => /enxurrada/.test(v)) && /antes da enxurrada/.test($('#thread').textContent), 'a mensagem saiu da janela ao vivo e continua na tela');
  console.log('\n6g) Follow-up programado no painel com texto e vídeo → extensão → situação de volta');
  $('#back').click(); await sleep(50); w.document.querySelector('[data-chat="1923490200@lid"]').click(); await sleep(300);
  $('#fu').click(); await sleep(200); $('#fnew').click();
  $('#box [data-t="0"]').value = 'Oi {nome}, tudo bem com {conjuge|ele}?'; $('#box [data-t="0"]').oninput();
  $('#box [data-add="video"]').click(); $('#fok').click(); await sleep(50);
  ok(!db.has('zf:fq') || !Object.keys(db.get('zf:fq')).length, 'vídeo sem arquivo: não deixa programar (' + $('#toast').textContent + ')');
  const raw = Buffer.alloc(500000).map((_, i) => i % 251), vid = new w.File([new w.Uint8Array(raw)], 'video.mp4', { type: 'video/mp4' }), fi = $('#box [data-file="1"]');
  Object.defineProperty(fi, 'files', { value: [vid] }); fi.onchange(); ok($('#box [data-t="0"]').value.startsWith('Oi {nome}'), 'escolher o arquivo não apaga o texto');
  const net = bgCtx.fetch; let pc = false; bgCtx.fetch = async (...x) => { if (!pc) throw new Error('PC desligado'); return net(...x); };
  $('#fok').click(); await sleep(900);
  ok(/Esperando o PC receber/.test($('#box').textContent) && $('#fun').textContent === '1', 'PC desligado: aparece como "Esperando o PC receber"');
  pc = true; await sleep(4500);
  const pl = () => ZF.plans.db.find((p) => p.chatId === '1923490200@lid');
  ok(!!pl() && pl().steps.length === 2 && files.length === 1 && files[0].bytes.equals(raw) && files[0].mime === 'video/mp4', 'extensão recebeu as 2 mensagens e o vídeo inteiro, sem corromper');
  ok(!Object.keys(db.get('zf:fq')).length && ![...db.keys()].some((k) => k.startsWith('zf:aud:') && k.endsWith(':2')), 'fila confirmada e arquivo apagado do servidor');
  ok(/Programado/.test($('#box').textContent) && !/Esperando o PC/.test($('#box').textContent), 'painel mostra "Programado"');
  $('#cj').value = 'Pedro Lima'; await $('#cj').onchange(); await sleep(600);
  ok(ZF.vars.get('1923490200@lid') === 'Pedro Lima', 'nome do cônjuge editado no painel chega à extensão');
  const ns = started.length; $('#box [data-ed]').click(); $('#box [data-t="0"]').value = 'mudei'; $('#box [data-t="0"]').oninput(); $('#fok').click(); await sleep(700);
  ok(ZF.plans.db.length === 1 && pl().steps[0].text === 'mudei' && pl().steps[1].media, 'editar no painel troca o texto e mantém o vídeo');
  ZF.runner.jobs.forEach((j) => (j.state = 'done')); pl().at = Date.now() - 1; await ZF.plans.tick(); ok(started.length === ns + 1 && /Follow-up programado/.test(started[ns]), 'na hora marcada, sai pelo executor de funis');
  ZF.runner.finish(); await sleep(4000); ok(/Enviado/.test($('#box').textContent) && $('#fun').textContent === '', 'painel mostra "Enviado"');
  ok(!(data => (data || []).some((v) => /"k":"fu"/.test(v)))(db.get('zf:events')), 'não polui a aba Atividade');
  console.log('\n6h) Disparo automático (Entrega) com um toque no painel');
  $('#sheet').click(); $('#fz').click(); ok(!/Entrega/.test($('#box').textContent), 'fluxo com data não aparece em "Disparar funil"'); $('#sheet').click();
  pc = false; $('#au').click(); ok(/Entrega/.test($('#box').textContent) && $('#box [data-au="FU"]').disabled, 'lista Entrega; Upsell vazio não pode ser programado');
  $('#box [data-au="FE"]').click(); await sleep(400);
  ok(/Entrega · /.test($('#box').textContent) && /Esperando o PC receber/.test($('#box').textContent), 'PC desligado: fica esperando, com o nome do fluxo');
  $('#sheet').click(); $('#au').click(); ok($('#box [data-au="FE"]').disabled, 'já programado: não deixa repetir'); $('#sheet').click();
  pc = true; await sleep(4500); const en = ZF.plans.db.find((p) => p.flow === 'FE'), dd = new Date(); dd.setDate(dd.getDate() + 2); dd.setHours(9, 0, 0, 0);
  ok(en && en.st === 'on' && en.at === +dd && en.steps.length === 2 && en.steps[0].wait === 'any' && !en.stopOnReply, 'extensão programou o fluxo inteiro, com a espera por resposta, para a data certa');
  $('#fu').click(); await sleep(300); ok(/Entrega · .*Programado/.test($('#box').textContent), 'painel mostra "Programado"');
  // dia e hora só para este lead
  w.confirm = () => true; $('#box [data-del]').click(); await sleep(900); ok(!ZF.plans.db.some((p) => p.flow === 'FE'), 'excluir pelo celular chega ao PC');
  $('#sheet').click(); $('#au').click(); $('#box [data-pk="FE"]').click(); ok($('#fat').value.endsWith('T09:00') && !$('#box [data-pk="FU"]'), '"Escolher" abre com a data do fluxo');
  $('#fat').value = '2020-01-01T10:00'; $('#fat').onchange({ target: $('#fat') }); $('#fok').click(); await sleep(50); ok(/ainda não passou/.test($('#toast').textContent), 'horário passado é recusado');
  const ex = new Date(); ex.setDate(ex.getDate() + 5); ex.setHours(18, 37, 0, 0); $('#fat').value = new Date(ex - ex.getTimezoneOffset() * 60000).toISOString().slice(0, 16); $('#fat').onchange({ target: $('#fat') });
  const swOn = !!$('#fst'); if (swOn) $('#fst').click(); $('#fok').click(); await sleep(1500); const e2 = ZF.plans.db.find((p) => p.flow === 'FE');
  ok(e2 && e2.st === 'on' && e2.at === +ex && e2.stopOnReply === swOn, 'PC programou exatamente no dia e hora escolhidos (chave "cancelar": ' + swOn + ')');
  $('#sheet').click(); $('#au').click(); $('#box [data-pk="FE"]').click(); ok($('#fat').value.endsWith('T18:37') && $('#box [data-t="0"]'), '"Mudar" abre o que já está programado'); $('#fbk').click(); $('#sheet').click();
  const nr = started.length; $('#au').click(); ok($('#box [data-au="FE"]').disabled, 'programado: o toque único não repete'); ZF.plans.remove(e2.id); await sleep(900); $('#sheet').click(); await sleep(4000);
  await (async () => { for (let i = 0; i < 20 && $('#fun').textContent; i++) { w.eval('loadFu()'); await sleep(300); } })();
  $('#au').click(); $('#box [data-pk="FE"]').click(); $('#fnow').click(); await sleep(1500); ok(started.length === nr + 1 && /Entrega/.test(started[nr]), '"Enviar agora" dispara o fluxo pelo PC (' + started.slice(nr) + ')');
  ZF.runner.jobs.forEach((j) => (j.state = 'done'));
  // painel abre a tela de um lead antigo sem nome: a extensão procura na conversa e devolve
  const call0 = ZF.bridge.call; ZF.bridge.call = async (c, ...r) => (c === 'leadMsgs' ? [{ t: 1, body: 'Ana Reis' }, { t: 9, body: 'Esposo Carlos Souza' }] : call0(c, ...r));
  await route('/api/cmd', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ type: 'fu', op: 'scan', chatId: '5511900003333@c.us', phone: '5511900003333', name: 'Ana' }) });
  await sleep(1200);
  const old = await (await route('/api/fu?chat=5511900003333@c.us&phone=5511900003333', { headers: { 'x-zf-key': KEY } })).json();
  ok(old.conjuge === 'Carlos Souza', 'conversa antiga: painel recebe o cônjuge achado pela extensão (' + old.conjuge + ')'); ZF.bridge.call = call0;
  // download falha, o lead é excluído em seguida: o comando antigo não pode recriar o follow-up
  const fu = (b) => route('/api/cmd', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ type: 'fu', chatId: '5511900002222@c.us', ...b }) });
  const net2 = bgCtx.fetch; let flaky = true; bgCtx.fetch = async (u, o) => { if (flaky && /api\/audio\?/.test(u)) throw new Error('caiu'); return net2(u, o); };
  await route('/api/audio', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ id: 'ab'.repeat(16), i: 0, n: 1, keep: 1, b64: 'YWJj' }) });
  await fu({ op: 'save', plan: { id: 'volta01', at: Date.now() + 1e6, steps: [{ id: 'passo01', type: 'image', up: { id: 'ab'.repeat(16), n: 1, name: 'x', mime: 'image/png' } }] } }); await sleep(5); await fu({ op: 'del', planId: 'volta01' });
  await sleep(700); const held = Object.keys(db.get('zf:fq')).length; flaky = false; await sleep(1200);
  ok(held === 2 && !Object.keys(db.get('zf:fq')).length && !ZF.plans.db.some((p) => p.id === 'volta01'), 'follow-up excluído não volta depois de uma queda de rede (fila: ' + held + ' → 0)');
  const bad = await Promise.all([{ op: 'save', plan: { id: 'abcdef', at: Date.now(), steps: [] } }, { op: 'save', plan: { id: 'abcdef', at: Date.now() + 1e4, steps: [{ id: 'abcdef', type: 'text', text: ' ' }] } }, { op: 'x' }, { op: 'flow', planId: 'abcdef', funnelId: 'FE', at: 1 }, { op: 'flow', planId: 'abcdef', at: Date.now() + 1e4 }].map((b) => route('/api/cmd', { method: 'POST', headers: { 'x-zf-key': KEY }, body: JSON.stringify({ type: 'fu', chatId: '5511@c.us', ...b }) })));
  ok(bad.every((b) => b.status === 400) && (await route('/api/fu?chat=5511@c.us')).status === 401, 'pedido inválido ou sem chave é recusado');
  console.log('\n7) Despertador (aba escondida)');
  const before = tabsMsgs; await alarmFn({ name: 'zf-tick' }); ok(tabsMsgs === before + 1, 'alarme cutuca a aba do WhatsApp Web');
  console.log(`\n${pass} ok, ${fail} falha(s)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('ERRO NO TESTE', e); process.exit(2); });
