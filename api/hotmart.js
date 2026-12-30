// Chamado pela HOTMART (webhook 2.0.0) a cada compra: guarda a venda em zf:vendas e etiqueta o lead com "Comprou".
// Autenticação: a Hotmart manda o hottok da conta no cabeçalho; ele fica na variável HOTMART_HOTTOK da Vercel.
const crypto = require('crypto');
const { redis, parse } = require('./_lib');
const sha = (s) => crypto.createHash('sha256').update(String(s || '').trim()).digest();
const dig = (s) => String(s == null ? '' : s).replace(/\D/g, '');
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const ms = (v) => { const t = typeof v === 'string' && !/^\d+$/.test(v) ? Date.parse(v) : +v; return t > 1e12 ? t : 0; };

// done = pago; open = falta pagar; fail = tentou e não passou (ainda é lead quente); lost = devolvido
const ST = { APPROVED: 'done', COMPLETE: 'done', COMPLETED: 'done', PARTIALLY_REFUNDED: 'done', REFUNDED: 'lost', CHARGEBACK: 'lost', DISPUTE: 'lost', CANCELLED: 'fail', CANCELED: 'fail', EXPIRED: 'fail', NO_FUNDS: 'fail', BLOCKED: 'fail' };

function vendaOf(b) {
  const d = b.data || {}, p = d.purchase || {}, y = d.buyer || {}, cs = Array.isArray(d.commissions) ? d.commissions : [];
  const id = str(p.transaction, 40);
  if (!/^[\w-]{4,40}$/.test(id)) return null;
  const c = ['PRODUCER', 'COPRODUCER', 'AFFILIATE'].map((s) => cs.find((x) => x && x.source === s)).find(Boolean), price = p.price || p.full_price || {};
  return {
    id, ev: ms(b.creation_date) || Date.now(), t: ms(p.approved_date) || ms(p.order_date) || ms(b.creation_date) || Date.now(),
    st: ST[p.status] || 'open', status: str(p.status, 30), produto: str((d.product || {}).name, 80), cliente: str(y.name, 80),
    phone: dig(dig(y.checkout_phone).startsWith(dig(y.checkout_phone_code)) ? y.checkout_phone : dig(y.checkout_phone_code) + dig(y.checkout_phone)).slice(0, 20),
    ref: dig((p.origin || {}).sck || '').slice(0, 20), // link com ?sck=<telefone do lead> casa mesmo se ele digitar outro número
    valor: +price.value || 0, moeda: str(price.currency_value || 'EUR', 3), comissao: c ? +c.value || 0 : null, cmoeda: str((c || {}).currency_value || price.currency_value || 'EUR', 3),
  };
}

/** Conversa do comprador: 9 últimos dígitos iguais aos de uma única pessoa, primeiro pelo sck do link, depois pelo telefone. Na dúvida, fica sem conversa e o usuário liga à mão. */
const acha = (v, leads, tags) => porTel(v.ref, leads, tags) || porTel(v.phone, leads, tags);
function porTel(x, leads, tags) {
  const hit = new Map();
  for (const [c, p] of [...Object.keys(leads).map((c) => [c, leads[c].split('|')[1]]), ...tags.map((f) => f.split('|'))]) {
    const tel = p || (/@c\.us$/.test(c) ? c.split('@')[0] : '');
    if (tel.length >= 9 && x.length >= 9 && x.slice(-9) === tel.slice(-9)) hit.set(tel, c);
  }
  return hit.size === 1 ? { chat: [...hit.values()][0], tel: [...hit.keys()][0] } : null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const secret = process.env.HOTMART_HOTTOK;
  if (!secret) return res.status(500).json({ error: 'Defina a variável HOTMART_HOTTOK na Vercel' });
  if (!crypto.timingSafeEqual(sha(req.headers['x-hotmart-hottok']), sha(secret))) return res.status(401).json({ error: 'Hottok inválido' });
  try {
    const b = req.body && typeof req.body === 'object' ? req.body : {}, v = /^PURCHASE_/.test(b.event || '') && vendaOf(b);
    if (!v) return res.status(200).json({ ok: true, ignorado: true }); // carrinho, assinatura, clube: 200 para a Hotmart não reenviar
    const [was, flat, tags] = await redis([['HGET', 'zf:vendas', v.id], ['HGETALL', 'zf:leads'], ['HKEYS', 'zf:tags']]);
    const old = parse(was);
    if (old && old.ev > v.ev) return res.status(200).json({ ok: true, antigo: true }); // reenvio atrasado não desfaz um reembolso
    const leads = {}; for (let i = 0; i < (flat || []).length; i += 2) leads[flat[i]] = flat[i + 1];
    const lead = old && old.chat ? null : acha(v, leads, tags || []);
    v.chat = old && old.chat ? old.chat : lead ? lead.chat : undefined;
    const cmds = [['HSET', 'zf:vendas', v.id, JSON.stringify(v)]];
    if (lead && v.st === 'done') cmds.push(['HSET', 'zf:tags', `${lead.chat}|${lead.tel}|Comprou`, String(Date.now())]); // a etiqueta também encerra o remarketing na extensão
    if (!old || old.st !== v.st) cmds.push(['LPUSH', 'zf:events', JSON.stringify({ k: 'venda', t: Date.now(), title: { done: 'Venda aprovada', open: 'Pagamento pendente', fail: 'Pagamento não passou', lost: 'Reembolso ou disputa' }[v.st], detail: `${v.cliente || 'Comprador'} · ${v.valor} ${v.moeda}`, bad: v.st === 'fail' || v.st === 'lost' })], ['LTRIM', 'zf:events', 0, 199], ['EXPIRE', 'zf:events', 86400]);
    await redis(cmds, true);
    res.status(200).json({ ok: true, ligada: !!v.chat });
  } catch (e) {
    res.status(500).json({ error: e.message }); // a Hotmart tenta de novo
  }
};
