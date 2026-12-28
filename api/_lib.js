// Utilitários compartilhados (o prefixo "_" impede que vire rota na Vercel).
const crypto = require('crypto');

const URL_ = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

/** Executa comandos no Redis (REST do Upstash). multi=true => transação atômica. */
async function redis(cmds, multi = false) {
  if (!URL_() || !TOKEN()) throw new Error('Redis não configurado (conecte o Upstash ao projeto na Vercel)');
  const r = await fetch(URL_() + (multi ? '/multi-exec' : '/pipeline'), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN(), 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(j)) throw new Error('Falha no Redis: ' + JSON.stringify(j).slice(0, 200));
  const bad = j.find((x) => x && x.error);
  if (bad) throw new Error('Redis: ' + bad.error);
  return j.map((x) => x.result);
}

/** CORS + autenticação por chave. Retorna false (e já responde) se não puder prosseguir. */
function guard(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type, x-zf-key');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return false;
  }
  const secret = process.env.ZF_KEY;
  if (!secret || secret.length < 12) {
    res.status(500).json({ error: 'Defina a variável ZF_KEY (mínimo 12 caracteres) na Vercel' });
    return false;
  }
  const got = Buffer.from(String(req.headers['x-zf-key'] || ''));
  const want = Buffer.from(secret);
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) {
    res.status(401).json({ error: 'Chave inválida' });
    return false;
  }
  return true;
}

// Etiqueta de lead: campo "chatId|telefone|etiqueta" no hash zf:tags (valor = quando foi posta).
const TAG_RE = /^[\w.+\-]{3,50}@(c\.us|lid)\|\d{0,20}\|[^|]{1,30}$/;
const CHAT_RE = /^[\w.+\-]{3,50}@(c\.us|lid)$/;

const parse = (s) => {
  try {
    return JSON.parse(s);
  } catch (_) {
    return null;
  }
};

// Arquivo enviado em pedaços por /api/audio (áudio do lead ou mídia de um follow-up).
const FILE_RE = /^[a-f0-9]{16,64}$/;
const MAX_PARTS = 75; // ~16 MB

module.exports = { redis, guard, parse, TAG_RE, CHAT_RE, FILE_RE, MAX_PARTS };
