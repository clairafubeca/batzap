// Chamado pelo CELULAR: repassa para a API da Hyppe com o token guardado na Vercel (HYPPE_TOKEN).
// O token nunca vai para o navegador. Só os caminhos abaixo são liberados.
const { guard } = require('./_lib');

const BASE = 'https://app.hyppe.com.br/api/';
const POST_OK = ['checkout/produto', 'checkout/vinculados', 'checkout/cliente', 'checkout/estoque/cod', 'checkout/cidade', 'checkout/verificar-cep', 'checkout/mapa/endereco', 'checkout/pedidos/cod'];

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  const token = process.env.HYPPE_TOKEN;
  if (!token) return res.status(500).json({ error: 'Defina a variável HYPPE_TOKEN na Vercel' });
  const path = String((req.query && req.query.p) || '');
  const get = req.method === 'GET' && path === 'consultar-pedido';
  if (!get && !(req.method === 'POST' && POST_OK.includes(path))) return res.status(400).json({ error: 'Rota da Hyppe não permitida' });
  try {
    const url = BASE + path + (get ? '?id=' + encodeURIComponent(String(req.query.id || '').replace(/\D/g, '')) : '');
    const r = await fetch(url, {
      method: req.method,
      headers: { Authorization: token, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: get ? undefined : JSON.stringify(req.body && typeof req.body === 'object' ? req.body : {}),
    });
    const txt = await r.text();
    let j;
    try { j = JSON.parse(txt); } catch (_) { j = { error: 'Hyppe respondeu ' + r.status + ': ' + txt.slice(0, 200) }; }
    if (!r.ok && j && !j.error) j.error = j.message || 'Hyppe respondeu ' + r.status;
    res.status(r.status).json(j);
  } catch (e) {
    res.status(502).json({ error: 'Hyppe fora do ar: ' + e.message });
  }
};
