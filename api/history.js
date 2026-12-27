// Chamado pelo CELULAR: conversas salvas (não expiram). Sem "chat": a última mensagem de cada conversa; com "chat": todas as mensagens dela.
const { redis, guard, parse, CHAT_RE } = require('./_lib');

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  const chat = String((req.query && req.query.chat) || '');
  if (chat && !CHAT_RE.test(chat)) return res.status(400).json({ error: 'Conversa inválida' });
  try {
    const [vals] = await redis([['HVALS', chat ? 'zf:h:' + chat : 'zf:chats']]);
    res.status(200).json({ msgs: (vals || []).map(parse).filter(Boolean) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
