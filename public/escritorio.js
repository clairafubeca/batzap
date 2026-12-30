// Regras do Escritório: transforma os dados crus em pessoas, cada uma em um único andar. O desenho fica em escritorio.html.
// raw: { state, msgs, chats, tags, leads, lf, orders, fu, fq }. Pessoa = chatIds do mesmo telefone (@lid e @c.us contam uma vez).
const ANDARES = ['entregue', 'expedicao', 'negociacao', 'atendimento', 'espera', 'central', 'recepcao']; // de cima para baixo; 'rua' = fora do prédio
function escritorio(raw, now) {
  const HOUR = 3600e3, IDLE = 7 * 24 * HOUR, SYS = /^(Recebeu funil|Remarketing \d+)$/, LEAD = /@(c\.us|lid)$/;
  const dig = (s) => String(s || '').replace(/\D/g, ''), norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const st = raw.state, online = !!st && now - st.seen < 120000;
  const tags = Object.keys(raw.tags).map((f) => { const [c, p, n] = f.split('|'); return { c, p, n, t: +raw.tags[f] }; });
  const leads = Object.keys(raw.leads).map((c) => { const [t, p] = raw.leads[c].split('|'); return { c, p, t: +t }; });
  const msgs = [...raw.chats, ...raw.msgs].filter((m) => LEAD.test(m.chatId)).sort((a, b) => a.t - b.t);

  const ph = {}, people = new Map();
  for (const x of [...tags, ...leads]) if (x.p) ph[x.c] = x.p;
  for (const x of [...msgs, ...raw.fu, ...raw.fq]) if (dig(x.phone)) ph[x.chatId] = dig(x.phone);
  const get = (c) => {
    const phone = ph[c] || (/@c\.us$/.test(c) ? c.split('@')[0] : ''), k = phone || c;
    if (!people.has(k)) people.set(k, { k, chat: c, phone, name: '', t: 0, arrive: 0, tags: {}, funnel: '', order: null, plans: [], last: null, job: null });
    return people.get(k);
  };
  const touch = (p, t) => { p.t = Math.max(p.t, t || 0); };
  for (const l of leads) { const p = get(l.c); p.arrive = Math.min(p.arrive || Infinity, l.t); touch(p, l.t); }
  for (const x of tags) { const p = get(x.c); p.tags[x.n] = Math.max(p.tags[x.n] || 0, x.t); touch(p, x.t); }
  for (const m of msgs) { const p = get(m.chatId); p.last = m; p.chat = m.chatId; if (m.name) p.name = m.name; touch(p, m.t); }
  for (const c in raw.lf) get(c).funnel = raw.lf[c];
  for (const o of raw.orders) if (o.chat) { const p = get(o.chat); if (!p.order || o.t >= p.order.t) p.order = o; if (!p.name) p.name = o.cliente || ''; touch(p, o.t); }
  for (const f of [...raw.fu].sort((a, b) => a.t - b.t)) get(f.chatId).plans = f.plans; // o mais novo vale
  for (const c of raw.fq) { const p = get(c.chatId); p.plans = p.plans.filter((x) => x.id !== c.plan.id).concat(c.plan); }

  // A extensão manda só o nome de quem está recebendo o funil. Casa pelo telefone ou por um nome sem repetição; na dúvida, vira visitante.
  const running = online ? (st.jobs || []).filter((j) => j.state === 'running' || j.state === 'error') : [], all = [...people.values()], guests = [];
  const jobs = running.map((j, i) => {
    const job = { ...j, wait: /^Esperando/.test(j.status || ''), test: j.who === 'Você (teste)' };
    const tel = /^\+?[\d\s()-]{8,}$/.test(j.who || '') && dig(j.who), who = norm(j.who);
    const hit = job.test || !who || who === 'conversa' || running.filter((x) => norm(x.who) === who).length > 1 ? [] : all.filter((p) => (tel ? p.phone === tel : norm(p.name) === who));
    if (hit.length === 1) { job.k = hit[0].k; hit[0].job = job; return job; }
    job.k = 'job:' + who + ':' + running.slice(0, i).filter((x) => norm(x.who) === who).length; // não depende da posição: a lista anda quando outro envio termina
    guests.push({ k: job.k, guest: true, name: job.test ? 'Teste' : j.who || 'Visitante', phone: '', t: now, tags: {}, plans: [], job, floor: 'central' });
    return job;
  });

  const place = (p) => {
    const T = p.tags, mine = p.last && p.last.me, buy = Math.max(T['Quer comprar'] || 0, T['Mandou endereço'] || 0), idle = now - p.t > IDLE;
    const plan = p.plans.some((x) => ['on', 'sending', 'fila'].includes(x.st));
    if (p.job && p.job.state === 'running' && !p.job.wait) return ['central'];
    if (p.order) return p.order.st === 'done' ? ['entregue'] : p.order.st === 'lost' ? ['rua', 'Pedido não entregue'] : ['expedicao'];
    if (T['Pedido agendado']) return ['expedicao'];
    if (p.plans.some((x) => x.st === 'optout')) return ['rua', 'Pediu para parar'];
    if ((T['Objeção: Desistência'] || 0) > buy) return ['rua', 'Desistiu'];
    if (!idle && Object.keys(T).some((t) => !SYS.test(t))) return ['negociacao'];
    if (plan) return ['espera'];
    if (idle) return ['rua', 'Parado há mais de 7 dias'];
    if (mine) return ['espera'];
    if (p.last && (Object.keys(T).length || now - p.arrive > HOUR)) return ['atendimento'];
    return [Object.keys(T).length ? 'espera' : 'recepcao'];
  };
  for (const p of all) {
    [p.floor, p.why = ''] = place(p);
    p.vez = !!p.last && !p.last.me && p.floor !== 'rua' && p.floor !== 'central' && now - p.last.t < IDLE; // a última palavra foi do lead
    p.next = Math.min(...p.plans.filter((x) => x.st === 'on' || x.st === 'fila').map((x) => x.at)); // Infinity = nada programado
    p.alert = !!(p.job && p.job.state === 'error') || p.plans.some((x) => x.st === 'error' || x.st === 'late');
  }

  // placar: pedido da Hyppe ou, sem ele, a etiqueta "Pedido agendado"
  const day = (t) => new Date(t).setHours(0, 0, 0, 0), today = day(now), good = raw.orders.filter((o) => o.st !== 'lost'), perDay = {};
  for (const t of [...good.map((o) => o.t), ...all.filter((p) => !p.order && p.tags['Pedido agendado']).map((p) => p.tags['Pedido agendado'])]) perDay[day(t)] = (perDay[day(t)] || 0) + 1;
  const month = new Date(now); month.setDate(1); month.setHours(0, 0, 0, 0);
  return {
    online, jobs, people: all.concat(guests),
    hoje: { leads: all.filter((p) => p.arrive >= today).length, pedidos: perDay[today] || 0, comissao: good.filter((o) => o.t >= today).reduce((a, o) => a + (o.comissao == null ? o.valor * 0.5 : o.comissao), 0) },
    recorde: Math.max(0, ...Object.keys(perDay).filter((d) => +d < today).map((d) => perDay[d])),
    caixas: raw.orders.filter((o) => o.st === 'done' && o.t >= month.getTime()).length,
  };
}
if (typeof module !== 'undefined') module.exports = escritorio;
