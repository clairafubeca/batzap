// Chamado pelo ESCRITÓRIO (mapa vivo): só lê. Nunca grava zf:phone, senão a extensão passaria a sincronizar a cada 3 s enquanto o mapa estivesse aberto.
// Com ?full=1 traz também os follow-ups programados (o resto do quadro vem de /api/metrics e /api/history).
const { redis, guard, parse } = require('./_lib');
const list = (a) => (a || []).map(parse).filter(Boolean);
const plan = (p) => ({ id: p.id, at: p.at, st: p.st || 'fila', err: p.err || '' });

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });
  try {
    const full = !!(req.query && req.query.full);
    const [state, events, msgs, nt, nv, fu, fq] = await redis([['GET', 'zf:state'], ['LRANGE', 'zf:events', 0, 39], ['LRANGE', 'zf:msgs', 0, 39], ['HLEN', 'zf:tags'], ['HLEN', 'zf:vendas'], ...(full ? [['HVALS', 'zf:fu'], ['HVALS', 'zf:fq']] : [])]);
    const out = { now: Date.now(), state: parse(state), events: list(events), msgs: list(msgs), n: nt + '/' + nv }; // n mudou = etiqueta ou venda nova: hora de reler o quadro
    if (full) {
      out.fu = list(fu).map((f) => ({ t: f.t, chatId: f.chatId, phone: f.phone, plans: (f.plans || []).map(plan) }));
      out.fq = list(fq).filter((c) => c.op === 'save' && c.plan).map((c) => ({ chatId: c.chatId, phone: c.phone, plan: plan(c.plan) }));
    }
    res.status(200).json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
