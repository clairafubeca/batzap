// Áudios recebidos: a EXTENSÃO envia em pedaços (POST) e o CELULAR baixa o arquivo inteiro (GET). Ficam 24 h no Redis e somem sozinhos.
// Arquivos dos follow-ups: o caminho inverso. O CELULAR envia (keep) e a EXTENSÃO baixa um pedaço por vez (GET com i); apagados quando ela confirma.
const { redis, guard, parse, FILE_RE: ID, MAX_PARTS } = require('./_lib');
const DAY = 86400;
const MIMES = ['audio/wav', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/webm'];
const KEEP = 3 * DAY; // o PC pode estar desligado quando o follow-up é programado

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    if (req.method === 'POST') {
      const b = req.body && typeof req.body === 'object' ? req.body : {};
      const id = String(b.id || ''), i = b.i | 0, n = b.n | 0, data = String(b.b64 || '');
      if (!ID.test(id) || n < 1 || n > (b.keep ? MAX_PARTS : 20) || i < 0 || i >= n || !data || data.length > 400000) return res.status(400).json({ error: 'Áudio inválido' });
      if (b.keep) {
        await redis([['SET', `zf:aud:${id}:${i}`, data, 'EX', KEEP]]);
        return res.status(200).json({ ok: true });
      }
      const cmds = [['SET', `zf:aud:${id}:${i}`, data, 'EX', DAY]];
      const mime = MIMES.find((m) => String(b.mime || '').toLowerCase().startsWith(m)) || 'audio/wav';
      if (i === 0) cmds.push(['SET', `zf:aud:${id}:m`, JSON.stringify({ n, mime }), 'EX', DAY]);
      await redis(cmds);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      const id = String((req.query && req.query.id) || '');
      if (!ID.test(id)) return res.status(400).json({ error: 'Áudio inválido' });
      if (req.query.i !== undefined) {
        const [b64] = await redis([['GET', `zf:aud:${id}:${req.query.i | 0}`]]);
        return b64 ? res.status(200).json({ b64 }) : res.status(404).json({ error: 'Arquivo expirou' });
      }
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
