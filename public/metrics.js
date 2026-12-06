// Métricas da aba Métricas. Recebe os dados crus de /api/metrics e o início do período (ms).
// Uma "pessoa" junta os chatIds do mesmo telefone (@lid e @c.us do mesmo lead contam uma vez).
function metrics(raw, from) {
  const SYS = /^(Recebeu funil|Remarketing \d+)$/, OBJ = /^Objeção: /, RMK = /^Remarketing \d+$/;
  const ph = {}, people = new Map();
  for (const f in raw.tags) { const [c, p] = f.split('|'); if (p) ph[c] = p; }
  for (const c in raw.leads) { const p = raw.leads[c].split('|')[1]; if (p) ph[c] = p; }
  const get = (c) => { const k = ph[c] || c; let p = people.get(k); if (!p) people.set(k, (p = { first: Infinity, arrive: Infinity, tags: {}, funnel: '', orders: [] })); return p; };
  for (const c in raw.leads) { const p = get(c), t = +raw.leads[c].split('|')[0]; p.arrive = Math.min(p.arrive, t); p.first = Math.min(p.first, t); }
  for (const f in raw.tags) { const [c, , name] = f.split('|'), t = +raw.tags[f], p = get(c); p.first = Math.min(p.first, t); p.tags[name] = Math.min(p.tags[name] || Infinity, t); }
  for (const c in raw.lf) { const p = get(c); if (!p.funnel) p.funnel = raw.lf[c]; }
  for (const o of raw.orders) if (o.chat) get(o.chat).orders.push(o);

  // Funil por coorte: pessoas que apareceram no período, contadas na etapa mais longe que alcançaram.
  const all = [...people.values()], co = all.filter((p) => p.first >= from && p.first < Infinity);
  const ped = (p) => !!p.tags['Pedido agendado'] || p.orders.length > 0;
  const adv = (p) => ped(p) || Object.keys(p.tags).some((t) => !SYS.test(t) && !OBJ.test(t));
  const got = (p) => !!p.tags['Recebeu funil'] || adv(p);
  const ent = (p) => p.orders.some((o) => o.st === 'done');
  const n = (f) => co.filter(f).length;
  const stages = [['Leads novos', co.length], ['Receberam funil', n(got)], ['Avançaram', n(adv)], ['Pedido agendado', n(ped)], ['Entregue', n(ent)]];

  const os = raw.orders.filter((o) => o.t >= from), done = os.filter((o) => o.st === 'done'), lost = os.filter((o) => o.st === 'lost');
  const com = done.reduce((a, o) => a + (o.comissao == null ? o.valor * 0.5 : o.comissao), 0);
  const rm = co.filter((p) => Object.keys(p.tags).some((t) => RMK.test(t)));
  const firstRmk = (p) => Math.min(...Object.keys(p.tags).filter((t) => RMK.test(t)).map((t) => p.tags[t]));
  const rmBought = rm.filter((p) => (p.tags['Pedido agendado'] || Infinity) > firstRmk(p) && ped(p)).length;

  const fm = new Map();
  for (const p of co) if (p.funnel) { const r = fm.get(p.funnel) || { name: p.funnel, leads: 0, ped: 0 }; r.leads++; if (ped(p)) r.ped++; fm.set(p.funnel, r); }
  const om = new Map();
  for (const p of all) for (const t in p.tags) if (OBJ.test(t) && p.tags[t] >= from) { const k = t.slice(9); om.set(k, (om.get(k) || 0) + 1); }

  const grid = () => Array.from({ length: 7 }, () => Array(24).fill(0));
  const arrive = grid(), close = grid(), put = (g, t) => { const d = new Date(t); g[d.getDay()][d.getHours()]++; };
  for (const p of all) { if (p.arrive >= from && p.arrive < Infinity) put(arrive, p.arrive); const t = p.tags['Pedido agendado']; if (t >= from) put(close, t); }

  return {
    stages,
    leadsPerOrder: stages[3][1] ? stages[0][1] / stages[3][1] : null,
    comPerLead: co.length ? com / co.length : null,
    delivery: done.length + lost.length ? done.length / (done.length + lost.length) : null,
    finished: done.length + lost.length,
    rmk: { n: rm.length, bought: rmBought },
    funnels: [...fm.values()].sort((a, b) => b.leads - a.leads),
    objections: [...om].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n),
    heat: { arrive, close },
  };
}
if (typeof module !== 'undefined') module.exports = metrics;
