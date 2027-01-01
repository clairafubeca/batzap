// Chamado pelo CELULAR: enfileira um comando para a extensão.
// Tipos: run (dispara funil), send (mensagem digitada), toggle (gatilhos), stopall; tag (etiqueta) e later (mensagem agendada): gravam direto, sem passar pelo PC;
// fu (follow-up programado ou nome do cônjuge): fica em zf:fq até a extensão confirmar, sem prazo.
const { redis, guard, TAG_RE, CHAT_RE: LEAD_RE, FILE_RE, MAX_PARTS } = require('./_lib');
const crypto = require('crypto');

const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const CHAT_RE = /^[\w.+\-]{3,50}@(c\.us|lid|g\.us)$/;

const PLAN_ID = /^[\w-]{6,40}$/;
const okAt = (at) => at > Date.now() - 300000 && at < Date.now() + 366 * 86400000;
/** Confere e limpa um follow-up vindo do painel. null = inválido. */
function planOf(p) {
  const at = Number(p && p.at), steps = p && Array.isArray(p.steps) ? p.steps : [];
  if (!p || !PLAN_ID.test(p.id) || !okAt(at) || !steps.length || steps.length > 20) return null;
  const out = [];
  for (const s of steps) {
    if (!s || !PLAN_ID.test(s.id) || !['text', 'image', 'video', 'audio'].includes(s.type)) return null;
    const step = { id: s.id, type: s.type, text: str(s.text, 4096), delay: Math.min(900, Math.max(0, Number(s.delay) || 0)) };
    if (s.up) {
      const n = s.up.n | 0;
      if (!FILE_RE.test(s.up.id) || n < 1 || n > MAX_PARTS) return null;
      step.up = { id: s.up.id, n, name: str(s.up.name, 80), mime: str(s.up.mime, 60) };
    }
    if (s.type === 'text' && !step.text.trim()) return null;
    out.push(step);
  }
  return { id: p.id, at, stopOnReply: !!p.stopOnReply, steps: out };
}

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
    if (b.type === 'later') { // vira um "send" quando chegar a hora (o /api/sync entrega)
      const at = Number(b.at), text = str(b.text, 4000).trim(), chatId = str(b.chatId, 64);
      if (!text || !CHAT_RE.test(chatId) || !(at > Date.now()) || at > Date.now() + 60 * 86400000) return res.status(400).json({ error: 'Agendamento inválido' });
      const item = { id: crypto.randomBytes(6).toString('hex'), type: 'send', chatId, name: str(b.name, 60), phone: str(b.phone, 20).replace(/\D/g, ''), text };
      await redis([['ZADD', 'zf:later', String(at), JSON.stringify(item)]]);
      return res.status(200).json({ ok: true, id: item.id });
    }
    if (b.type === 'fu') {
      const c = { id: crypto.randomBytes(8).toString('hex'), t: Date.now(), op: str(b.op, 4), chatId: str(b.chatId, 64), phone: str(b.phone, 20).replace(/\D/g, ''), name: str(b.name, 60) };
      if (c.op === 'save') c.plan = planOf(b.plan);
      if (c.op === 'del') c.planId = str(b.planId, 40);
      if (c.op === 'flow' && okAt(Number(b.at)) && b.funnelId) Object.assign(c, { planId: str(b.planId, 40), funnelId: str(b.funnelId, 40), title: str(b.title, 40), at: Number(b.at), stop: typeof b.stop === 'boolean' ? b.stop : undefined }); // as etapas e os arquivos já estão no PC
      if (c.op === 'var') c.v = str(b.v, 80).trim();
      if (!LEAD_RE.test(c.chatId) || !(c.plan || PLAN_ID.test(c.planId || '') || ['var', 'scan'].includes(c.op))) return res.status(400).json({ error: 'Follow-up inválido' });
      await redis([['HSET', 'zf:fq', c.id, JSON.stringify(c)]]);
      return res.status(200).json({ ok: true, id: c.id });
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
