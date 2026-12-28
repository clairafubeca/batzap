// Chamado pelo CELULAR: follow-ups programados e nome do cônjuge de um lead, com o que ainda não chegou ao PC (pending).
const { redis, guard, parse, CHAT_RE } = require('./_lib');

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  const q = req.query || {}, chat = String(q.chat || ''), phone = String(q.phone || '').replace(/\D/g, '').slice(0, 20);
  if (!CHAT_RE.test(chat)) return res.status(400).json({ error: 'Conversa inválida' });
  try {
    const [saved, fq] = await redis([['HMGET', 'zf:fu', chat, 'p:' + phone], ['HVALS', 'zf:fq']]);
    const fu = saved.map(parse).filter(Boolean).sort((a, b) => b.t - a.t)[0] || { plans: [], conjuge: '' }; // o mesmo lead pode estar como @lid e @c.us
    const pending = (fq || []).map(parse).filter((c) => c && (c.chatId === chat || (phone && c.phone === phone))).sort((a, b) => a.t - b.t);
    res.status(200).json({ plans: fu.plans, conjuge: fu.conjuge, pending });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
