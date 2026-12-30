// Testes do Escritório: em que andar cada lead aparece (public/escritorio.js) e a garantia de que a rota só lê (api/escritorio.js).
const assert = require('assert');
const escritorio = require('../public/escritorio.js');
const N = new Date(2026, 11, 7, 14).getTime(), MIN = 60e3, H = 60 * MIN, D = 24 * H;
const A = '351910000001', a = A + '@c.us', got = { [`${a}|${A}|Recebeu funil`]: String(N - H) };
const run = (o, now = N) => escritorio({ state: { seen: now, jobs: [] }, msgs: [], chats: [], tags: {}, leads: {}, lf: {}, vendas: [], fu: [], fq: [], ...o }, now);
const chat = (id, me, t = N - MIN, name = '') => ({ chatId: id, me: me ? 1 : undefined, t, name, body: 'oi' });
const tag = (n, t = N) => ({ [`${a}|${A}|${n}`]: String(t) });
const job = (who, o) => ({ state: { seen: N, jobs: [{ who, funnel: 'F', state: 'running', status: 'Digitando…', done: 1, total: 3, ...o }] } });
let ok = 0;
const floor = (o, want, msg) => { const r = run(o); assert.equal(r.people.length, 1, msg + ': uma pessoa só'); assert.equal(r.people[0].floor, want, msg); ok++; return r.people[0]; };

floor({ leads: { 'x@lid': `${N - H}|${A}` }, tags: got, chats: [chat(a, 1)] }, 'espera', 'une @lid e @c.us; última mensagem minha');
assert(floor({ tags: got, chats: [chat(a, 0)] }, 'atendimento', 'o lead respondeu').vez);
floor({ leads: { [a]: `${N}|${A}` }, chats: [chat(a, 0)] }, 'recepcao', 'acabou de chegar');
floor({ leads: { [a]: `${N - 3 * H}|${A}` }, chats: [chat(a, 0)] }, 'atendimento', 'sem funil, mas esperando há horas');
floor({ tags: got, chats: [chat(a, 1)], ...job('+351 910 000 001') }, 'central', 'envio casado pelo telefone');
floor({ tags: got, chats: [chat(a, 1, N, 'Maria')], ...job('maria') }, 'central', 'envio casado pelo nome único');
floor({ tags: got, chats: [chat(a, 1)], ...job('+' + A, { status: 'Esperando o cliente responder' }) }, 'espera', 'funil esperando resposta');
floor({ tags: got, chats: [chat(a, 1)], state: { ...job('+' + A).state, seen: N - 3 * MIN } }, 'espera', 'PC sem sinal: o envio não vale');
floor({ tags: { ...tag('Quer comprar', N - H), ...tag('Objeção: Desistência') } }, 'rua', 'desistiu depois');
floor({ tags: { ...tag('Quer comprar'), ...tag('Objeção: Desistência', N - H) } }, 'negociacao', 'voltou a querer');
floor({ tags: tag('Etiqueta minha') }, 'negociacao', 'etiqueta criada à mão');
floor({ tags: tag('Comprou', N - 30 * D) }, 'cliente', 'cliente antigo não vai para o arquivo');
const V = (st, o) => ({ id: 'HP' + st, t: N, chat: a, st, valor: 47, moeda: 'EUR', ...o });
floor({ tags: tag('Quer comprar'), vendas: [V('done')] }, 'cliente', 'pagou');
floor({ vendas: [V('done', { t: N - H }), V('fail')] }, 'cliente', 'segunda tentativa recusada não tira o cliente');
floor({ vendas: [V('fail')] }, 'checkout', 'cartão recusado');
floor({ vendas: [V('open', { t: N - 8 * D })] }, 'rua', 'pagamento pendente há 8 dias');
floor({ tags: tag('Comprou'), vendas: [V('lost')] }, 'rua', 'reembolso');
assert(floor({ vendas: [V('done', { chat: undefined, cliente: 'Rita' })] }, 'cliente', 'venda sem conversa aparece').solta);
assert.equal(run({ chats: [chat('5511900000003@c.us', 0)] }).people.length, 0, 'número do Brasil fica de fora'); ok++;
floor({ tags: tag('Recebeu funil', N - 8 * D) }, 'rua', 'parado há 8 dias');
const plan = { id: 'p', at: N + H, st: 'on' };
const p = floor({ tags: tag('Recebeu funil', N - 8 * D), fu: [{ t: 1, chatId: 'x@lid', phone: A, plans: [plan] }, { t: 2, chatId: 'x@lid', phone: A, plans: [plan] }] }, 'espera', 'follow-up programado segura o lead');
assert.equal(p.plans.length, 1); assert.equal(p.next, N + H);
floor({ fq: [{ chatId: a, phone: A, plan: { ...plan, st: 'fila' } }] }, 'espera', 'follow-up a caminho do PC');

let r = run({ chats: [chat(a, 1, N, 'Maria'), chat('351910000002@c.us', 1, N, 'Maria')], ...job('Maria') });
assert.deepEqual(r.people.map((x) => x.floor), ['espera', 'espera', 'central'], 'nome repetido: visitante, sem adivinhar'); assert(r.people[2].guest); ok++;
const two = { state: { seen: N, jobs: [job('A').state.jobs[0], job('Zé').state.jobs[0]] } };
assert.equal(run(two).jobs[1].k, run(job('Zé')).jobs[0].k, 'visitante é o mesmo quando outro envio termina'); ok++;
r = run({ ...job('Você (teste)') }); assert(r.jobs[0].test && r.people[0].guest); ok++;
r = run({ leads: { [a]: `${N}|${A}` }, vendas: [V('done'), V('lost'), V('open'), V('done', { t: N - D, chat: undefined }), V('done', { t: N - D })] });
assert.deepEqual([r.hoje, r.recorde, r.mes], [{ leads: 1, vendas: 1, valor: { EUR: 47 } }, 2, 3], 'placar'); ok++;
assert.equal(run({ state: null }).online, false);

// rota: só comandos de leitura, sem conversa nem nome do cônjuge no retorno
(async () => {
  process.env.ZF_KEY = 'k'.repeat(16); process.env.UPSTASH_REDIS_REST_URL = 'https://redis.fake'; process.env.UPSTASH_REDIS_REST_TOKEN = 't';
  const used = new Set(), fu = JSON.stringify({ t: 1, chatId: a, phone: A, conjuge: 'João', plans: [{ id: 'p', at: 5, st: 'on', steps: [{ text: 'segredo' }] }] });
  global.fetch = async (u, o) => ({ ok: true, json: async () => JSON.parse(o.body).map((c) => { used.add(c[0]); return { result: c[1] === 'zf:fu' ? [fu] : c[0] === 'GET' ? null : c[0] === 'HLEN' ? 0 : [] }; }) });
  const call = async (method, key, query = {}) => { const res = { code: 200, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() {} }; await require('../api/escritorio.js')({ method, headers: { 'x-zf-key': key }, query }, res); return res; };
  assert.equal((await call('GET', 'errada')).code, 401); assert.equal(used.size, 0);
  assert.equal((await call('POST', process.env.ZF_KEY)).code, 405);
  const { body } = await call('GET', process.env.ZF_KEY, { full: '1' });
  assert.deepEqual([...used].sort(), ['GET', 'HLEN', 'HVALS', 'LRANGE'], 'a rota não pode gravar nada'); ok++;
  assert.deepEqual(body.fu, [{ t: 1, chatId: a, phone: A, plans: [{ id: 'p', at: 5, st: 'on', err: '' }] }]); ok++;
  { // próximas ações e acontecimentos
  const P = (k, o) => ({ k, floor: 'espera', tags: {}, plans: [], vendas: [], t: N, ...o }), M = (people, o) => ({ online: true, jobs: [], people, ...o }), nomes = (m) => escritorio.agora(m, N).map((x) => x.p.k + x.n);
  const lista = [P('pend', { venda: V('open', { t: N - 2 * H }) }), P('novo', { venda: V('open') }), P('fala1', { vez: true, last: { t: N - H } }), P('fala2', { vez: true, last: { t: N - 2 * H } }), P('fail', { vez: true, last: { t: N }, venda: V('fail') }), P('pago', { venda: V('done') }), P('velho', { venda: V('fail', { t: N - 4 * D }) }), P('plano', { plans: [{ st: 'on', at: N - H }] })];
  assert.deepEqual(nomes(M(lista)), ['fail0', 'fala21', 'fala11', 'pend3'], 'ordem das ações'); ok++;
  assert.deepEqual(nomes(M(lista, { online: false })), ['fail0', 'fala21', 'fala11', 'plano2', 'pend3'], 'follow-up vencido com o PC fora'); ok++;
  const antes = M([P('x'), P('y')]), depois = M([P('x', { floor: 'cliente', venda: V('done') }), P('y', { tags: { 'Objeção: Preço': N }, job: { done: 2 } })], { jobs: [{ k: 'y', done: 2 }] });
  assert.deepEqual(escritorio.acontecimentos(null, depois, []), [], '1ª leitura não anima'); ok++;
  assert.deepEqual(escritorio.acontecimentos(antes, depois, []).map((e) => e.k + e.tipo + (e.texto || '')), ['xvenda', 'xfalaComprei', 'yfalaPreço', 'yetapa']); ok++;
  assert.deepEqual(escritorio.acontecimentos(depois, depois, []), [], 'nada mudou'); ok++;
}
console.log(`escritório: ${ok} ok`);
})().catch((e) => { console.error(e); process.exit(1); });
