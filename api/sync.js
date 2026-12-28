// Chamado pela EXTENSÃO: envia eventos + estado e recebe os comandos pendentes do celular.
const { redis, guard, parse, TAG_RE, CHAT_RE, FILE_RE, MAX_PARTS } = require('./_lib');
const DAY = 86400;

// Despertador: enquanto o PC e o WhatsApp Web estão vivos, avisa o vigia externo (Healthchecks.io). Se o aviso parar, ele toca o celular.
let pinged = 0;
async function alive() {
  if (!process.env.HC_URL || Date.now() - pinged < 50000) return;
  pinged = Date.now();
  await fetch(process.env.HC_URL, { signal: AbortSignal.timeout(3000) }).catch(() => {}); // o vigia fora do ar não pode parar a sincronização
}

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const all = (Array.isArray(body.events) ? body.events : []).slice(0, 200);
    const events = all.filter((e) => e && e.k !== 'tag' && e.k !== 'fu');
    const tagged = all.filter((e) => e && e.k === 'tag' && TAG_RE.test(e.f)).map((e) => e.f);
    const state = body.state && typeof body.state === 'object' ? body.state : {};
    state.seen = Date.now();

    const cmds = [];
    // listas curtas para o painel aberto acompanhar ao vivo; mensagens à parte, para não expulsarem a atividade e as confirmações
    const msgs = events.filter((e) => e.k === 'msg' && CHAT_RE.test(e.chatId));
    for (const e of msgs) e.body = String(e.body || '').slice(0, 4096);
    for (const [key, list] of [['zf:events', events.filter((e) => e.k !== 'msg').map((e) => JSON.stringify(e).slice(0, 2000))], ['zf:msgs', msgs.map((e) => JSON.stringify(e))]]) {
      if (list.length) cmds.push(['LPUSH', key, ...list], ['LTRIM', key, 0, 199], ['EXPIRE', key, DAY]);
    }
    // histórico permanente: um hash por conversa (id da mensagem -> mensagem; reenvio não duplica) e a última mensagem de cada uma
    const byChat = new Map();
    for (const e of msgs) byChat.set(e.chatId, [...(byChat.get(e.chatId) || []), e]);
    for (const [id, l] of byChat) cmds.push(['HSET', 'zf:h:' + id, ...l.flatMap((e) => [String(e.mid || 't' + e.t).slice(0, 150), JSON.stringify(e)])]);
    const last = (l) => { const e = l.reduce((a, b) => (b.t >= a.t ? b : a)); return JSON.stringify({ ...e, body: e.body.slice(0, 200), aud: e.aud && { dur: e.aud.dur } }); };
    if (byChat.size) cmds.push(['HSET', 'zf:chats', ...[...byChat].flatMap(([id, l]) => [id, last(l)])]);
    if (tagged.length) cmds.push(['HSET', 'zf:tags', ...tagged.flatMap((f) => [f, String(Date.now())])]);
    for (const e of events) { // métricas: 1ª mensagem de cada lead e o 1º funil que ele recebeu
      if (!CHAT_RE.test(e.chatId)) continue;
      if (e.k === 'msg' && !e.me) cmds.push(['HSETNX', 'zf:leads', e.chatId, (+e.t || Date.now()) + '|' + String(e.phone || '').replace(/\D/g, '').slice(0, 20)]);
      if (e.k === 'job' && e.funnel) cmds.push(['HSETNX', 'zf:lf', e.chatId, String(e.funnel).slice(0, 60)]);
    }
    // follow-ups programados: o estado de cada lead vem da extensão; os comandos do painel ficam em zf:fq até ela confirmar (acks)
    for (const e of all) if (e && e.k === 'fu' && CHAT_RE.test(e.chatId)) {
      const v = JSON.stringify(e), p = String(e.phone || '').replace(/\D/g, '').slice(0, 20);
      cmds.push(['HSET', 'zf:fu', e.chatId, v, ...(p ? ['p:' + p, v] : [])]);
    }
    for (const a of (Array.isArray(body.acks) ? body.acks : []).slice(0, 100)) {
      cmds.push(['HDEL', 'zf:fq', String(a && a.id)]);
      for (const f of (a && a.files) || []) if (FILE_RE.test(f.id)) cmds.push(['DEL', ...Array.from({ length: Math.min(MAX_PARTS, f.n | 0) || 1 }, (_, i) => `zf:aud:${f.id}:${i}`)]);
    }
    const fq = cmds.push(['HVALS', 'zf:fq']) - 1;
    cmds.push(['SET', 'zf:state', JSON.stringify(state).slice(0, 20000), 'EX', DAY]);
    cmds.push(['EXISTS', 'zf:phone']);
    cmds.push(['LPOP', 'zf:cmds', 50]); // pega e apaga todos os comandos pendentes de uma vez
    const now = Date.now();
    cmds.push(['ZRANGEBYSCORE', 'zf:later', 0, now], ['ZREMRANGEBYSCORE', 'zf:later', 0, now]); // mensagens agendadas que venceram
    cmds.push(['HKEYS', 'zf:tags']); // shortcut: manda todas as etiquetas a cada sincronização; trocar por versão/diff se passar de alguns milhares
    const [out] = await Promise.all([redis(cmds, true), state.wpp ? alive() : null]);
    const phone = out[out.length - 5] === 1;
    const raw = (out[out.length - 4] || []).map(parse).filter(Boolean);
    const due = (out[out.length - 3] || []).map(parse).filter(Boolean).map((c) => Object.assign(c, { t: now })); // t = agora: a extensão descarta comando com mais de 5 min
    const fu = (out[fq] || []).map(parse).filter(Boolean).sort((a, b) => a.t - b.t);
    res.status(200).json({ phone, commands: raw.concat(due), fu, tags: out[out.length - 1] || [] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
