// Teste do cálculo da aba Métricas (public/metrics.js).
const assert = require('assert');
const metrics = require('../public/metrics.js');
const T = new Date(2026, 11, 7, 14).getTime(), H = 3600e3; // segunda 14h
const raw = {
  leads: { 'a@lid': T + '|351910000001', 'b@c.us': T + H + '|351910000002', 'c@c.us': T + '|351910000003', 'br@c.us': T + '|5511900000009', 'old@c.us': T - 90 * 24 * H + '|' },
  tags: {
    'a@lid|351910000001|Recebeu funil': String(T + 60e3),
    'a@c.us|351910000001|Remarketing 1': String(T + 3 * H), // mesmo lead pelo @c.us
    'a@c.us|351910000001|Comprou': String(T + 5 * H),
    'b@c.us|351910000002|Recebeu funil': String(T + H),
    'b@c.us|351910000002|Objeção: preço': String(T + 2 * H),
    'c@c.us|351910000003|Quer comprar': String(T + H),
  },
  lf: { 'a@lid': 'Resina', 'b@c.us': 'Resina', 'c@c.us': 'Kit' },
  vendas: [{ id: 1, t: T + 5 * H, chat: 'a@c.us', st: 'done', valor: 200, moeda: 'EUR', comissao: 100, cmoeda: 'EUR' }, { id: 2, t: T + 6 * H, st: 'lost', valor: 100, moeda: 'EUR', comissao: 50, cmoeda: 'EUR' }],
};
const m = metrics(raw, T - H);
assert.deepEqual(m.stages.map((s) => s[1]), [3, 3, 2, 1], 'funil por pessoa, sem o lead antigo nem o do Brasil, unindo @lid/@c.us');
assert.equal(m.leadsPerOrder, 3);
assert.deepEqual([m.com, m.leads], [{ EUR: 100 }, 3]);
assert.equal(m.refund, 0.5);
assert.deepEqual(m.rmk, { n: 1, bought: 1 });
assert.deepEqual(m.funnels[0], { name: 'Resina', leads: 2, ped: 1 });
assert.deepEqual(m.objections, [{ name: 'preço', n: 1 }]);
assert.equal(m.heat.arrive[1][14], 2); assert.equal(m.heat.close[1][19], 1);
assert.equal(metrics(raw, 0).stages[0][1], 4, 'período Tudo inclui o lead antigo');
console.log('métricas: 9 ok');
