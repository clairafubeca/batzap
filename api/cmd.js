// Chamado pelo CELULAR: enfileira um comando para a extensão.
// Tipos: run (dispara funil), send (mensagem digitada), toggle (gatilhos), stopall; tag (etiqueta: grava direto, sem passar pelo PC).
const { redis, guard, TAG_RE } = require('./_lib');
const crypto = require('crypto');

const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const CHAT_RE = /^[\w.+\-]{3,50}@(c\.us|lid|g\.us)$/;

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    if (b.type === 'tag') {
      const add = [].concat(b.add || []), del = [].concat(b.del || []);
      if (![...add, ...del].length || ![...add, ...del].every((f) => TAG_RE.test(f))) return res.status(400).json({ error: 'Etiqueta inválida' });
      const ops = [];
      if (add.length) ops.push(['HSET', 'zf:tags', ...add.flatMap((f) => [f, String(Date.now())])]);
      if (del.length) ops.push(['HDEL', 'zf:tags', ...del]);
      await redis(ops);
      return res.status(200).json({ ok: true });
    }
    const cmd = { id: crypto.randomBytes(6).toString('hex'), t: Date.now(), type: str(b.type, 12) };
    if (cmd.type === 'run') {
      cmd.funnelId = str(b.funnelId, 40);
      cmd.chatId = str(b.chatId, 64);
      cmd.name = str(b.name, 60);
      cmd.phone = str(b.phone, 20).replace(/\D/g, '');
      if (!cmd.funnelId || !CHAT_RE.test(cmd.chatId)) return res.status(400).json({ error: 'Comando inválido' });
    } else if (cmd.type === 'send') {
      cmd.chatId = str(b.chatId, 64);
      cmd.name = str(b.name, 60);
      cmd.phone = str(b.phone, 20).replace(/\D/g, '');
      cmd.text = str(b.text, 4000).trim();
      if (!cmd.text || !CHAT_RE.test(cmd.chatId)) return res.status(400).json({ error: 'Mensagem inválida' });
    } else if (cmd.type === 'toggle') {
      cmd.enabled = !!b.enabled;
    } else if (cmd.type !== 'stopall') {
      return res.status(400).json({ error: 'Comando desconhecido' });
    }
    await redis([['RPUSH', 'zf:cmds', JSON.stringify(cmd)], ['LTRIM', 'zf:cmds', -20, -1], ['EXPIRE', 'zf:cmds', 600]]);
    res.status(200).json({ ok: true, id: cmd.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
