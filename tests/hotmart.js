// Webhook da Hotmart (api/hotmart.js) e vendas do painel (api/vendas.js), com Redis falso e compradores inventados.
const assert = require('assert');
Object.assign(process.env, { ZF_KEY: 'k'.repeat(16), HOTMART_HOTTOK: 'segredo', UPSTASH_REDIS_REST_URL: 'https://redis.fake', UPSTASH_REDIS_REST_TOKEN: 't' });
const db = {}, h = (k) => (db[k] = db[k] || {});
const cmd = ([c, k, ...a]) => {
  if (c === 'HGET') return h(k)[a[0]] ?? null; if (c === 'HGETALL') return Object.entries(h(k)).flat(); if (c === 'HKEYS') return Object.keys(h(k)); if (c === 'HVALS') return Object.values(h(k));
  if (c === 'HSET') { for (let i = 0; i < a.length; i += 2) h(k)[a[i]] = a[i + 1]; return 1; } if (c === 'HDEL') { const n = a[0] in h(k); delete h(k)[a[0]]; return +n; }
  if (c === 'LPUSH') { (db[k] = db[k] || []).unshift(a[0]); return 1; } if (c === 'LTRIM' || c === 'EXPIRE') return 1;
  throw new Error('comando inesperado: ' + c);
};
global.fetch = async (u, o) => ({ ok: true, json: async () => JSON.parse(o.body).map((c) => ({ result: cmd(c) })) });
const call = async (f, method, headers, body, query = {}) => { const res = { code: 200, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() {} }; await require('../api/' + f)({ method, headers, body, query }, res); return res; };
const hook = (body, tok = 'segredo') => call('hotmart.js', 'POST', { 'x-hotmart-hottok': tok }, body), painel = (body) => call('vendas.js', body ? 'POST' : 'GET', { 'x-zf-key': process.env.ZF_KEY }, body);
const T = Date.UTC(2026, 11, 29, 12), ev = (id, status, o = {}) => ({ id: 'e', creation_date: o.ev || T, event: o.event || 'PURCHASE_' + status, version: '2.0.0', data: { product: { name: 'Leitura' }, buyer: { name: 'Rita Teste', email: 'rita@example.com', document: '000', checkout_phone: o.fone ?? '910 000 001', checkout_phone_code: o.ddd }, commissions: [{ value: 5, currency_value: 'EUR', source: 'MARKETPLACE' }, { value: 40, currency_value: 'EUR', source: 'PRODUCER' }], purchase: { transaction: id, status, approved_date: T, price: { value: 47, currency_value: 'EUR' }, origin: { sck: o.sck } } } });
const get = (id) => JSON.parse(h('zf:vendas')[id] || 'null');
(async () => {
  h('zf:leads')['leada@lid'] = '1|351910000001'; h('zf:leads')['leada@c.us'] = '1|351910000001'; h('zf:leads')['leadb@c.us'] = '1|351920000002'; h('zf:leads')['leadc@c.us'] = '1|33910000003'; h('zf:leads')['leadd@c.us'] = '1|351910000003';
  assert.equal((await hook(ev('HP01', 'APPROVED'), 'errado')).code, 401); assert.equal((await hook(ev('HP01', 'APPROVED'), undefined)).code, 200);
  delete db['zf:vendas']; delete db['zf:tags']; delete db['zf:events'];
  assert.equal((await hook(ev('HP01', 'APPROVED'), '')).code, 401, 'sem hottok'); assert.equal(get('HP01'), null);
  assert((await hook(ev('HP01', 'APPROVED'))).body.ligada);
  const v = get('HP01'); assert.deepEqual([v.st, v.valor, v.moeda, v.comissao, v.t], ['done', 47, 'EUR', 40, T]); assert(/^leada@/.test(v.chat)); assert(!/example\.com|"000"/.test(JSON.stringify(v)), 'não guarda e-mail nem documento');
  assert(Object.keys(h('zf:tags')).some((f) => /^leada@.*\|351910000001\|Comprou$/.test(f)));
  await hook(ev('HP01', 'APPROVED')); assert.equal(Object.keys(h('zf:vendas')).length, 1, 'reenvio não duplica'); assert.equal(db['zf:events'].length, 1);
  await hook(ev('HP01', 'REFUNDED', { ev: T + 9 })); assert.equal(get('HP01').st, 'lost'); await hook(ev('HP01', 'APPROVED')); assert.equal(get('HP01').st, 'lost', 'reenvio antigo não desfaz o reembolso');
  await hook(ev('HP02', 'APPROVED', { fone: '999999999', sck: '351920000002' })); assert.equal(get('HP02').chat, 'leadb@c.us', 'casa pelo sck do link');
  await hook(ev('HP06', 'APPROVED', { sck: '351920000002' })); assert.equal(get('HP06').chat, 'leadb@c.us', 'o sck vale mais que o telefone'); delete h('zf:vendas').HP06;
  await hook(ev('HP03', 'APPROVED', { fone: '910000003' })); assert.equal(get('HP03').chat, undefined, 'dois leads possíveis: não adivinha');
  await hook(ev('HP04', 'CANCELLED', { fone: '920000002', ddd: '351' })); assert.equal(get('HP04').st, 'fail'); await hook(ev('HP05', 'WAITING_PAYMENT', { event: 'PURCHASE_BILLET_PRINTED' })); assert.equal(get('HP05').st, 'open');
  assert((await hook({ event: 'PURCHASE_OUT_OF_SHOPPING_CART', data: { buyer: {} } })).body.ignorado); assert((await hook({ event: 'CLUB_FIRST_ACCESS' })).body.ignorado); assert((await hook(undefined)).body.ignorado);
  assert.equal((await call('vendas.js', 'GET', {})).code, 401);
  assert.equal((await painel({ op: 'liga', id: 'HP03', chat: 'leadd@c.us', phone: '351910000003' })).code, 200); assert.equal(get('HP03').chat, 'leadd@c.us'); assert(h('zf:tags')['leadd@c.us|351910000003|Comprou']);
  await hook(ev('HP03', 'COMPLETE', { ev: T + 9, fone: '920000002' })); assert.equal(get('HP03').chat, 'leadd@c.us', 'a ligação feita à mão fica');
  assert.equal((await painel({ op: 'nova', chat: 'leadb@c.us', phone: '', valor: 0, moeda: 'EUR', t: T })).code, 400); assert.equal((await painel({ op: 'nova', chat: '<b>', valor: 9, moeda: 'EUR', t: T })).code, 400);
  const n = await painel({ op: 'nova', chat: 'leadb@c.us', phone: '351920000002', cliente: 'Ana', valor: 47.5, moeda: 'EUR', t: T }); assert.equal(n.body.venda.valor, 47.5);
  assert.equal((await painel()).body.vendas.length, 6); assert.equal((await painel({ op: 'del', id: n.body.venda.id })).code, 200); assert.equal((await painel({ op: 'del', id: 'nada' })).code, 404);
  console.log('hotmart: ok');
})().catch((e) => { console.error(e); process.exit(1); });
