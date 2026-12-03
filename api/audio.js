// Áudios recebidos: a EXTENSÃO envia em pedaços (POST) e o CELULAR baixa o arquivo inteiro (GET).
// Ficam 24 h no Redis e somem sozinhos.
const { redis, guard, parse } = require('./_lib');
const DAY = 86400;
const ID = /^[a-f0-9]{16,64}$/;
const MIMES = ['audio/wav', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/webm'];

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    if (req.method === 'POST') {
      const b = req.body && typeof req.body === 'object' ? req.body : {};
      const id = String(b.id || ''), i = b.i | 0, n = b.n | 0, data = String(b.b64 || '');
      if (!ID.test(id) || n < 1 || n > 20 || i < 0 || i >= n || !data || data.length > 400000) return res.status(400).json({ error: 'Áudio inválido' });
      const cmds = [['SET', `zf:aud:${id}:${i}`, data, 'EX', DAY]];
      const mime = MIMES.find((m) => String(b.mime || '').toLowerCase().startsWith(m)) || 'audio/wav';
      if (i === 0) cmds.push(['SET', `zf:aud:${id}:m`, JSON.stringify({ n, mime }), 'EX', DAY]);
      await redis(cmds);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      const id = String((req.query && req.query.id) || '');
      if (!ID.test(id)) return res.status(400).json({ error: 'Áudio inválido' });
      const meta = parse((await redis([['GET', `zf:aud:${id}:m`]]))[0]);
      if (!meta || !meta.n) return res.status(404).json({ error: 'Áudio expirou' });
      const parts = await redis(Array.from({ length: meta.n }, (_, i) => ['GET', `zf:aud:${id}:${i}`]));
      if (parts.some((p) => !p)) return res.status(404).json({ error: 'Áudio ainda não chegou' });
      const buf = Buffer.from(parts.join(''), 'base64');
      res.setHeader('Content-Type', meta.mime || 'audio/wav');
      res.setHeader('Content-Length', buf.length);
      res.setHeader('Cache-Control', 'private, max-age=86400');
      return res.status(200).send(buf);
    }
    res.status(405).json({ error: 'Método não permitido' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
