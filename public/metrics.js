// Métricas da aba Métricas. Recebe os dados crus de /api/metrics e o início do período (ms).
// Uma "pessoa" junta os chatIds do mesmo telefone (@lid e @c.us do mesmo lead contam uma vez).
// Operação de Portugal: números do Brasil ficam de fora, a não ser que tenham comprado na Hotmart.
function metrics(raw, from) {
  const SYS = /^(Recebeu funil|Remarketing \d+)$/, OBJ = /^Objeção: /, RMK = /^Remarketing \d+$/;
  const ph = {}, people = new Map();
  for (const f in raw.tags) { const [c, p] = f.split('|'); if (p) ph[c] = p; }
  for (const c in raw.leads) { const p = raw.leads[c].split('|')[1]; if (p) ph[c] = p; }
  const get = (c) => { const k = ph[c] || c; let p = people.get(k); if (!p) people.set(k, (p = { first: Infinity, arrive: Infinity, tags: {}, funnel: '', vendas: [] })); return p; };
  for (const c in raw.leads) { const p = get(c), t = +raw.leads[c].split('|')[0]; p.arrive = Math.min(p.arrive, t); p.first = Math.min(p.first, t); }
  for (const f in raw.tags) { const [c, , name] = f.split('|'), t = +raw.tags[f], p = get(c); p.first = Math.min(p.first, t); p.tags[name] = Math.min(p.tags[name] || Infinity, t); }
  for (const c in raw.lf) { const p = get(c); if (!p.funnel) p.funnel = raw.lf[c]; }
  for (const v of raw.vendas) if (v.chat) get(v.chat).vendas.push(v);

  // Funil por coorte: pessoas que apareceram no período, contadas na etapa mais longe que alcançaram.
  const all = [...people].filter(([k, p]) => !/^55\d{10,11}(@c\.us)?$/.test(k) || p.vendas.length).map((x) => x[1]), co = all.filter((p) => p.first >= from && p.first < Infinity);
  const paid = (p) => p.vendas.filter((v) => v.st === 'done'), ped = (p) => !!p.tags.Comprou || paid(p).length > 0;
  const adv = (p) => ped(p) || Object.keys(p.tags).some((t) => !SYS.test(t) && !OBJ.test(t));
  const got = (p) => !!p.tags['Recebeu funil'] || adv(p);
  const n = (f) => co.filter(f).length;
  const stages = [['Leads novos', co.length], ['Receberam funil', n(got)], ['Avançaram', n(adv)], ['Compraram', n(ped)]];

  const vs = raw.vendas.filter((v) => v.t >= from), done = vs.filter((v) => v.st === 'done'), lost = vs.filter((v) => v.st === 'lost'), com = {};
  for (const v of done) if (v.comissao != null) com[v.cmoeda] = (com[v.cmoeda] || 0) + v.comissao; // por moeda: euro não soma com real
  const rm = co.filter((p) => Object.keys(p.tags).some((t) => RMK.test(t)));
  const firstRmk = (p) => Math.min(...Object.keys(p.tags).filter((t) => RMK.test(t)).map((t) => p.tags[t]));
  const rmBought = rm.filter((p) => Math.min(p.tags.Comprou || Infinity, ...paid(p).map((v) => v.t)) > firstRmk(p) && ped(p)).length;

  const fm = new Map();
  for (const p of co) if (p.funnel) { const r = fm.get(p.funnel) || { name: p.funnel, leads: 0, ped: 0 }; r.leads++; if (ped(p)) r.ped++; fm.set(p.funnel, r); }
  const om = new Map();
  for (const p of all) for (const t in p.tags) if (OBJ.test(t) && p.tags[t] >= from) { const k = t.slice(9); om.set(k, (om.get(k) || 0) + 1); }

  const grid = () => Array.from({ length: 7 }, () => Array(24).fill(0));
  const arrive = grid(), close = grid(), put = (g, t) => { const d = new Date(t); g[d.getDay()][d.getHours()]++; };
  for (const p of all) { if (p.arrive >= from && p.arrive < Infinity) put(arrive, p.arrive); for (const v of paid(p)) if (v.t >= from) put(close, v.t); }

  return {
    stages,
    leadsPerOrder: stages[3][1] ? stages[0][1] / stages[3][1] : null,
    com, leads: co.length,
    refund: done.length + lost.length ? lost.length / (done.length + lost.length) : null,
    finished: done.length + lost.length,
    rmk: { n: rm.length, bought: rmBought },
    funnels: [...fm.values()].sort((a, b) => b.leads - a.leads),
    objections: [...om].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n),
    heat: { arrive, close },
  };
}
if (typeof module !== 'undefined') module.exports = metrics;
