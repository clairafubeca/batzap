// Chamado pelo CELULAR: dados crus para a aba Métricas (o cálculo é feito no navegador, em metrics.js).
const { redis, guard, parse } = require('./_lib');
const obj = (a) => { const o = {}; for (let i = 0; i < (a || []).length; i += 2) o[a[i]] = a[i + 1]; return o; };

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    const [tags, leads, lf, orders] = await redis([['HGETALL', 'zf:tags'], ['HGETALL', 'zf:leads'], ['HGETALL', 'zf:lf'], ['HVALS', 'zf:orders']]);
    res.status(200).json({ now: Date.now(), tags: obj(tags), leads: obj(leads), lf: obj(lf), orders: (orders || []).map(parse).filter(Boolean) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
