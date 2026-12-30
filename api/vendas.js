// Chamado pelo CELULAR: vendas da Hotmart (gravadas por /api/hotmart). GET lista; POST registra à mão, liga a uma conversa ou apaga.
const crypto = require('crypto');
const { redis, guard, parse, TAG_RE, CHAT_RE } = require('./_lib');
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    if (req.method === 'GET') {
      const [vals] = await redis([['HVALS', 'zf:vendas']]);
      return res.status(200).json({ vendas: (vals || []).map(parse).filter(Boolean).sort((a, b) => b.t - a.t) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET ou POST' });
    const b = req.body && typeof req.body === 'object' ? req.body : {}, id = str(b.id, 48);
    if (b.op === 'del') {
      const [n] = await redis([['HDEL', 'zf:vendas', id]]);
      return res.status(n ? 200 : 404).json(n ? { ok: true } : { error: 'Venda não encontrada' });
    }
    const chat = str(b.chat, 64), phone = str(b.phone, 20).replace(/\D/g, ''), tag = `${chat}|${phone}|Comprou`;
    if (!CHAT_RE.test(chat) || !TAG_RE.test(tag)) return res.status(400).json({ error: 'Conversa inválida' });
    let v;
    if (b.op === 'liga') {
      v = parse((await redis([['HGET', 'zf:vendas', id]]))[0]);
      if (!v) return res.status(404).json({ error: 'Venda não encontrada' });
      v.chat = chat;
    } else if (b.op === 'nova') {
      const valor = Number(b.valor), t = Number(b.t);
      if (!(valor > 0 && valor < 1e5) || !['EUR', 'BRL', 'USD'].includes(b.moeda) || !(t > 1.6e12 && t < Date.now() + 86400000)) return res.status(400).json({ error: 'Confira o valor e a data' });
      v = { id: 'manual-' + crypto.randomBytes(6).toString('hex'), ev: Date.now(), t, st: 'done', status: 'APPROVED', produto: 'Registrada à mão', cliente: str(b.cliente, 80), phone, valor, moeda: b.moeda, comissao: null, cmoeda: b.moeda, chat };
    } else return res.status(400).json({ error: 'Pedido inválido' });
    await redis([['HSET', 'zf:vendas', v.id, JSON.stringify(v)], ...(v.st === 'done' ? [['HSET', 'zf:tags', tag, String(Date.now())]] : [])], true);
    res.status(200).json({ ok: true, venda: v });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
