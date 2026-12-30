// Regras do Escritório: transforma os dados crus em pessoas, cada uma em um único andar. A cena 3D fica em escritorio3d/ e a interface em escritorio.html.
// Operação de Portugal: números do Brasil ficam de fora, a não ser que tenham comprado. Vendas: Hotmart (zf:vendas).
// raw: { state, msgs, chats, tags, leads, lf, vendas, fu, fq }. Pessoa = chatIds do mesmo telefone (@lid e @c.us contam uma vez).
const ANDARES = ['cliente', 'checkout', 'negociacao', 'atendimento', 'espera', 'central', 'recepcao']; // de cima para baixo; 'rua' = fora do prédio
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
    if (!people.has(k)) people.set(k, { k, chat: c, phone, name: '', t: 0, arrive: 0, tags: {}, funnel: '', vendas: [], plans: [], last: null, job: null });
    return people.get(k);
  };
  const touch = (p, t) => { p.t = Math.max(p.t, t || 0); };
  for (const l of leads) { const p = get(l.c); p.arrive = Math.min(p.arrive || Infinity, l.t); touch(p, l.t); }
  for (const x of tags) { const p = get(x.c); p.tags[x.n] = Math.max(p.tags[x.n] || 0, x.t); touch(p, x.t); }
  for (const m of msgs) { const p = get(m.chatId); p.last = m; p.chat = m.chatId; if (m.name) p.name = m.name; touch(p, m.t); }
  for (const c in raw.lf) get(c).funnel = raw.lf[c];
  for (const v of raw.vendas) if (v.chat) { const p = get(v.chat); p.vendas.push(v); if (!p.name) p.name = v.cliente || ''; touch(p, v.t); }
  for (const f of [...raw.fu].sort((a, b) => a.t - b.t)) get(f.chatId).plans = f.plans; // o mais novo vale
  for (const c of raw.fq) { const p = get(c.chatId); p.plans = p.plans.filter((x) => x.id !== c.plan.id).concat(c.plan); }

  // A extensão manda só o nome de quem está recebendo o funil. Casa pelo telefone ou por um nome sem repetição; na dúvida, vira visitante.
  const running = online ? (st.jobs || []).filter((j) => j.state === 'running' || j.state === 'error') : [], all = [...people.values()].filter((p) => !/^55\d{10,11}$/.test(p.phone) || p.vendas.length), guests = [];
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
    const v = p.venda;
    if (v && v.st === 'done') return ['cliente'];
    if (v && v.st === 'lost') return ['rua', 'Reembolso ou disputa'];
    if (T.Comprou) return ['cliente'];
    if (p.plans.some((x) => x.st === 'optout')) return ['rua', 'Pediu para parar'];
    if ((T['Objeção: Desistência'] || 0) > buy) return ['rua', 'Desistiu'];
    if (v && !idle) return ['checkout'];
    if (!idle && Object.keys(T).some((t) => !SYS.test(t))) return ['negociacao'];
    if (plan) return ['espera'];
    if (idle) return ['rua', 'Parado há mais de 7 dias'];
    if (mine) return ['espera'];
    if (p.last && (Object.keys(T).length || now - p.arrive > HOUR)) return ['atendimento'];
    return [Object.keys(T).length ? 'espera' : 'recepcao'];
  };
  for (const p of all) {
    p.venda = p.vendas.find((v) => v.st === 'done') || p.vendas.sort((a, b) => b.t - a.t)[0]; // pagou uma vez, é cliente, mesmo que outra tentativa falhe
    [p.floor, p.why = ''] = place(p);
    p.vez = !!p.last && !p.last.me && p.floor !== 'rua' && p.floor !== 'central' && now - p.last.t < IDLE; // a última palavra foi do lead
    p.next = Math.min(...p.plans.filter((x) => x.st === 'on' || x.st === 'fila').map((x) => x.at)); // Infinity = nada programado
    p.alert = !!(p.job && p.job.state === 'error') || p.plans.some((x) => x.st === 'error' || x.st === 'late');
  }

  // venda sem conversa ligada também aparece: é dinheiro que entrou
  const soltas = raw.vendas.filter((v) => !v.chat && (v.st === 'done' || (v.st !== 'lost' && now - v.t < IDLE))).map((v) => ({ k: 'venda:' + v.id, solta: true, name: v.cliente || 'Comprador', phone: v.phone || '', t: v.t, tags: {}, plans: [], vendas: [v], venda: v, floor: v.st === 'done' ? 'cliente' : 'checkout' }));

  const day = (t) => new Date(t).setHours(0, 0, 0, 0), today = day(now), paid = raw.vendas.filter((v) => v.st === 'done'), perDay = {}, valor = {};
  for (const v of paid) { perDay[day(v.t)] = (perDay[day(v.t)] || 0) + 1; if (v.t >= today) valor[v.moeda] = (valor[v.moeda] || 0) + v.valor; }
  const month = new Date(now); month.setDate(1); month.setHours(0, 0, 0, 0);
  return {
    online, jobs, people: all.concat(soltas, guests),
    hoje: { leads: all.filter((p) => p.arrive >= today).length, vendas: perDay[today] || 0, valor },
    recorde: Math.max(0, ...Object.keys(perDay).filter((d) => +d < today).map((d) => perDay[d])),
    mes: paid.filter((v) => v.t >= month.getTime()).length,
  };
}

/** Próximas ações, uma por pessoa, a mais urgente primeiro e, no empate, a mais antiga. */
function agora(M, now) {
  const H = 3600e3, out = [];
  for (const p of M.people) {
    const v = p.venda, novo = v && now - v.t < 72 * H, falhou = p.plans.some((x) => x.st === 'error' || x.st === 'late' || (x.st === 'on' && !M.online && x.at < now));
    if (novo && v.st === 'fail') out.push({ p, n: 0, t: v.t, texto: 'Pagamento não passou' });
    else if (p.vez) out.push({ p, n: 1, t: p.last.t, texto: 'Esperando você' });
    else if (falhou && p.floor !== 'rua') out.push({ p, n: 2, t: p.t, texto: 'Follow-up não saiu' });
    else if (novo && v.st === 'open' && now - v.t > H) out.push({ p, n: 3, t: v.t, texto: 'Pagamento pendente' });
  }
  return out.sort((a, b) => a.n - b.n || a.t - b.t);
}

/** O que mudou de verdade entre duas leituras, para a cena animar. Sem leitura anterior não há acontecimento: seria replay do passado. */
function acontecimentos(old, M, news) {
  if (!old) return [];
  const KL = { image: 'Imagem', video: 'Vídeo', ptt: 'Áudio', audio: 'Áudio', document: 'Documento', sticker: 'Figurinha', location: 'Localização', vcard: 'Contato', multi_vcard: 'Contatos' };
  const was = new Map(old.people.map((p) => [p.k, p])), ev = [];
  for (const e of news) {
    const fim = e.k === 'job' && !e.bad && e.chatId; // funil curto termina entre duas leituras: só o aviso de fim conta que ele existiu
    const p = (fim || (e.k === 'msg' && !e.me)) && M.people.find((x) => x.last && x.last.chatId === e.chatId);
    if (p) ev.push({ tipo: 'fala', k: p.k, texto: fim ? e.title : e.body || KL[e.kind] || 'Mídia', cor: fim ? '#1f4e9e' : '' });
  }
  for (const p of M.people) {
    const o = was.get(p.k), nova = (re) => Object.keys(p.tags).find((t) => re.test(t) && !(o && o.tags[t]));
    const obj = nova(/^Objeção: /), rmk = nova(/^Remarketing \d+$/), oj = old.jobs.find((x) => x.k === p.k);
    if (o && obj) ev.push({ tipo: 'fala', k: p.k, texto: obj.slice(9), cor: '#a3283f' });
    if (o && rmk) ev.push({ tipo: 'fala', k: p.k, texto: rmk, cor: '#1f4e9e' });
    if (p.floor === 'checkout' && (!o || o.floor !== 'checkout')) ev.push({ tipo: 'fala', k: p.k, texto: p.venda.st === 'fail' ? 'Pagamento não passou' : 'Pagamento pendente', cor: '#8a4b12' });
    if (p.floor === 'cliente' && (!o || o.floor !== 'cliente')) ev.push({ tipo: 'venda', k: p.k, venda: p.venda }, { tipo: 'fala', k: p.k, texto: 'Comprei', cor: '#1f5146' });
    if (p.job && p.job.done > (oj ? oj.done : 0)) ev.push({ tipo: 'etapa', k: p.k, mesa: M.jobs.findIndex((x) => x.k === p.k) });
  }
  return ev;
}

if (typeof module !== 'undefined') module.exports = Object.assign(escritorio, { agora, acontecimentos });
