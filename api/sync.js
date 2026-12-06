// Chamado pela EXTENSÃO: envia eventos + estado e recebe os comandos pendentes do celular.
const { redis, guard, parse, TAG_RE } = require('./_lib');
const DAY = 86400;

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const all = (Array.isArray(body.events) ? body.events : []).slice(-100);
    const events = all.filter((e) => e && e.k !== 'tag');
    const tagged = all.filter((e) => e && e.k === 'tag' && TAG_RE.test(e.f)).map((e) => e.f);
    const state = body.state && typeof body.state === 'object' ? body.state : {};
    state.seen = Date.now();

    const cmds = [];
    if (events.length) {
      cmds.push(['LPUSH', 'zf:events', ...events.map((e) => JSON.stringify(e).slice(0, 2000))], ['LTRIM', 'zf:events', 0, 199], ['EXPIRE', 'zf:events', DAY]);
    }
    if (tagged.length) cmds.push(['HSET', 'zf:tags', ...tagged.flatMap((f) => [f, String(Date.now())])]);
    cmds.push(['SET', 'zf:state', JSON.stringify(state).slice(0, 20000), 'EX', DAY]);
    cmds.push(['EXISTS', 'zf:phone']);
    cmds.push(['LPOP', 'zf:cmds', 50]); // pega e apaga todos os comandos pendentes de uma vez
    const now = Date.now();
    cmds.push(['ZRANGEBYSCORE', 'zf:later', 0, now], ['ZREMRANGEBYSCORE', 'zf:later', 0, now]); // mensagens agendadas que venceram
    cmds.push(['HKEYS', 'zf:tags']); // shortcut: manda todas as etiquetas a cada sincronização; trocar por versão/diff se passar de alguns milhares
    const out = await redis(cmds, true);
    const phone = out[out.length - 5] === 1;
    const raw = (out[out.length - 4] || []).map(parse).filter(Boolean);
    const due = (out[out.length - 3] || []).map(parse).filter(Boolean).map((c) => Object.assign(c, { t: now })); // t = agora: a extensão descarta comando com mais de 5 min
    res.status(200).json({ phone, commands: raw.concat(due), tags: out[out.length - 1] || [] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
