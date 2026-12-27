// Chamado pelo CELULAR: estado atual + últimos eventos. Marca "celular ativo" por 25 s
// (a extensão passa a consultar com mais frequência enquanto o celular estiver aberto).
const { redis, guard, parse } = require('./_lib');

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    const [state, events, , tags, msgs] = await redis([['GET', 'zf:state'], ['LRANGE', 'zf:events', 0, 119], ['SET', 'zf:phone', '1', 'EX', 25], ['HKEYS', 'zf:tags'], ['LRANGE', 'zf:msgs', 0, 119]]);
    res.status(200).json({ now: Date.now(), state: parse(state), events: (events || []).concat(msgs || []).map(parse).filter(Boolean), tags: tags || [] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
