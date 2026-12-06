// Chamado pelo CELULAR: repassa para a API da Hyppe com o token guardado na Vercel (HYPPE_TOKEN).
// O token nunca vai para o navegador. Só os caminhos abaixo são liberados.
const { guard, redis, parse, CHAT_RE } = require('./_lib');

const BASE = 'https://app.hyppe.com.br/api/';
const POST_OK = ['checkout/produto', 'checkout/vinculados', 'checkout/cliente', 'checkout/estoque/cod', 'checkout/cidade', 'checkout/verificar-cep', 'checkout/mapa/endereco', 'checkout/pedidos/cod'];
const ORDERS = 'zf:orders'; // hash: id do pedido -> resumo (JSON)

// shortcut: a doc só mostra "AGENDADO"; os demais nomes de status são palpites. Ajustar quando aparecer um status novo na lista.
const LOST = /CANCEL|FRUSTR|DEVOLV|RECUS|EXTRAV|NAO.?ENTREG/;
const DONE = /ENTREGUE|FINALIZ|CONCLU|PAGO|RECEBID/;
const stOf = (s) => { s = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); return LOST.test(s) ? 'lost' : DONE.test(s) ? 'done' : 'open'; };
const slim = (p) => ({ id: +p.id, status: String(p.status || ''), st: stOf(p.status), produto: String(p.produto || ''), cliente: String(p.cliente_nome || ''), valor: +p.valor_pedido || 0, comissao: p.valor_comissao == null ? null : +p.valor_comissao });

async function call(token, path, method, body) {
  const r = await fetch(BASE + path, { method, headers: { Authorization: token, 'Content-Type': 'application/json', Accept: 'application/json' }, body });
  const txt = await r.text();
  let j;
  try { j = JSON.parse(txt); } catch (_) { j = { error: 'Hyppe respondeu ' + r.status + ': ' + txt.slice(0, 200) }; }
  if (!r.ok && j && !j.error) j.error = j.message || 'Hyppe respondeu ' + r.status;
  return { status: r.status, j };
}
const consult = async (token, id) => { const { status, j } = await call(token, 'consultar-pedido?id=' + id, 'GET'); if (status >= 400 || !j || !j.id) throw new Error(j.error || 'Pedido ' + id + ' não encontrado'); return j; };

// Painel de vendas: lista os pedidos salvos e atualiza na Hyppe os que ainda estão em andamento (no máximo 20 por vez, a cada 15 min).
async function vendas(req, res, token) {
  const now = Date.now(), add = String(req.query.add || '').replace(/\D/g, '').slice(0, 12);
  const [vals] = await redis([['HVALS', ORDERS]]);
  const all = new Map((vals || []).map(parse).filter(Boolean).map((o) => [String(o.id), o]));
  const due = [...all.values()].filter((o) => o.st === 'open' && now - (o.chk || 0) > 15 * 60e3).slice(0, 20);
  if (add && !all.has(add)) due.push({ id: +add, t: now, add: 1 }); // shortcut: pedido incluído pelo ID fica com a data de hoje (a Hyppe não informa a data da venda)
  let addErr = '';
  const fresh = (await Promise.all(due.map((o) => consult(token, o.id).then((p) => ({ t: o.t, chat: o.chat, ...slim(p), chk: now }), (e) => { if (o.add) addErr = e.message; return null; })))).filter(Boolean);
  if (fresh.length) await redis([['HSET', ORDERS, ...fresh.flatMap((o) => [String(o.id), JSON.stringify(o)])]]);
  for (const o of fresh) all.set(String(o.id), o);
  if (addErr) return res.status(404).json({ error: addErr });
  res.status(200).json({ now, orders: [...all.values()].sort((a, b) => b.t - a.t) });
}

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  const token = process.env.HYPPE_TOKEN;
  if (!token) return res.status(500).json({ error: 'Defina a variável HYPPE_TOKEN na Vercel' });
  const path = String((req.query && req.query.p) || '');
  try {
    if (req.method === 'GET' && path === 'vendas') return await vendas(req, res, token);
    const get = req.method === 'GET' && path === 'consultar-pedido';
    if (!get && !(req.method === 'POST' && POST_OK.includes(path))) return res.status(400).json({ error: 'Rota da Hyppe não permitida' });
    const { status, j } = get
      ? await call(token, path + '?id=' + encodeURIComponent(String(req.query.id || '').replace(/\D/g, '')), 'GET')
      : await call(token, path, 'POST', JSON.stringify(req.body && typeof req.body === 'object' ? req.body : {}));
    // Pedido criado: guarda para o painel de vendas. Se o Redis falhar, o pedido já existe na Hyppe e dá para incluir pelo ID.
    if (path === 'checkout/pedidos/cod' && status < 400 && j && j.pedido && j.pedido.id) {
      const chat = String(req.query.chat || '');
      const o = { t: Date.now(), chat: CHAT_RE.test(chat) ? chat : undefined, ...slim(j.pedido), chk: Date.now() };
      await redis([['HSET', ORDERS, String(o.id), JSON.stringify(o)]]).catch(() => { j.aviso = 'Pedido criado, mas não entrou no painel de vendas: inclua pelo ID'; });
    }
    res.status(status).json(j);
  } catch (e) {
    res.status(502).json({ error: 'Hyppe fora do ar: ' + e.message });
  }
};
