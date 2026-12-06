// Teste do painel de vendas (api/hyppe.js): grava o pedido criado, atualiza status e inclui pelo ID.
const assert = require('assert');
process.env.ZF_KEY = 'chave-de-teste-123'; process.env.HYPPE_TOKEN = 'tok';
process.env.UPSTASH_REDIS_REST_URL = 'http://redis'; process.env.UPSTASH_REDIS_REST_TOKEN = 'x';
const H = {}; // hash zf:orders
const hy = { 20245: { id: 20245, status: 'AGENDADO', produto: 'Resina', cliente_nome: 'Maria', valor_pedido: 197, valor_comissao: 98.5 }, 30001: { id: 30001, status: 'ENTREGUE', produto: 'Kit', cliente_nome: 'João', valor_pedido: 100, valor_comissao: null } };
let consults = 0;
global.fetch = async (url, o) => {
  const ok = (j) => ({ ok: true, status: 200, json: async () => j, text: async () => JSON.stringify(j) });
  if (url.startsWith('http://redis')) return ok(JSON.parse(o.body).map(([c, k, ...a]) => {
    if (c === 'HVALS') return { result: Object.values(H) };
    if (c === 'HSET') { for (let i = 0; i < a.length; i += 2) H[a[i]] = a[i + 1]; return { result: 1 }; }
  }));
  if (url.includes('consultar-pedido')) { consults++; const p = hy[url.split('id=')[1]]; return p ? ok(p) : { ok: false, status: 404, text: async () => '{"message":"não existe"}' }; }
  if (url.endsWith('checkout/pedidos/cod')) return ok({ pedido_id: 20245, pedido: hy[20245] });
};
const h = require('../api/hyppe.js');
const run = (method, query, body) => new Promise((done) => {
  const res = { setHeader() {}, status(c) { this.c = c; return this; }, json(j) { done({ c: this.c, j }); }, end() {} };
  h({ method, query, body, headers: { 'x-zf-key': process.env.ZF_KEY } }, res);
});
(async () => {
  let r = await run('POST', { p: 'checkout/pedidos/cod' }, {});
  assert.equal(r.j.pedido_id, 20245); assert.equal(JSON.parse(H[20245]).st, 'open');
  r = await run('GET', { p: 'vendas' });
  assert.equal(r.j.orders.length, 1); assert.equal(consults, 0, 'acabou de ser checado: não consulta de novo');
  hy[20245].status = 'ENTREGUE'; const o = JSON.parse(H[20245]); o.chk = 0; H[20245] = JSON.stringify(o);
  r = await run('GET', { p: 'vendas' });
  assert.equal(r.j.orders[0].st, 'done'); assert.equal(consults, 1);
  r = await run('GET', { p: 'vendas', add: '30001' });
  assert.equal(r.j.orders.length, 2); assert.equal(r.j.orders.find((x) => x.id === 30001).comissao, null);
  r = await run('GET', { p: 'vendas', add: '999' });
  assert.equal(r.c, 404);
  hy[20245].status = 'CANCELADO'; const p = JSON.parse(H[20245]); p.st = 'open'; p.chk = 0; H[20245] = JSON.stringify(p);
  r = await run('GET', { p: 'vendas' });
  assert.equal(r.j.orders.find((x) => x.id === 20245).st, 'lost');
  console.log('vendas: 6 ok');
})().catch((e) => { console.error(e); process.exit(1); });
