# Prompt mestre — BatZap (painel + extensão)

Você mantém DOIS repositórios que funcionam juntos. Mude o mínimo, preserve o que funciona, valide antes de entregar.

**Arquitetura**
- `lealzap` = extensão Chrome (MV3) no WhatsApp Web. `bridge-msgs.js` (mundo MAIN, WA-JS) → `postMessage` → `remote.js` (isolado) → `background.js` (fetch) → `POST /api/sync`.
- `funilzap` = site na Vercel + Upstash Redis. `/api/sync` (extensão), `/api/state` (painel, a cada 3 s), `/api/cmd` (painel → comandos), `/api/audio` (áudio em pedaços, 24 h), `/api/history` (conversas salvas).
- Histórico permanente: `zf:h:<chatId>` (hash id da mensagem → mensagem) e `zf:chats` (última de cada conversa). `zf:msgs` e `zf:events` são só as listas curtas do ao vivo (24 h). A extensão grava a fila em `zf_queue` até o servidor confirmar. Auth: cabeçalho `x-zf-key` = `ZF_KEY`.
- Comandos do painel: `run` (funil), `send` (texto), `toggle`, `stopall`. A extensão confirma com evento `{k:'sent', ref:<id do comando>, bad?, st?:'run'}`.
- Evento de mensagem: `{k:'msg', mid, me?:1 (enviada por mim), chatId, name, phone, kind, body, aud?:{id,dur,peaks,err?}}`.

- Vendas: `api/hotmart.js` (webhook, hottok em `HOTMART_HOTTOK`) grava em `zf:vendas`; `api/vendas.js` lista, liga à conversa e registra à mão. Nunca somar moedas diferentes. `zf:orders`/Hyppe é o COD do Brasil e não aparece mais em Vendas, Métricas nem Escritório.
- Escritório (`public/escritorio.html`, link no topo do painel): mapa vivo da operação, **só leitura**. As regras de cada andar, das próximas ações e do que anima estão em `public/escritorio.js` (`node tests/escritorio.js`). A cena 3D fica em `public/escritorio3d/`: `planta.js` (medidas), `kit.js` (cores, materiais, peças), `cenario.js` + `sala-*.js` (a casa), `rua.js` (Lisboa), `gente.js` (leads, morcegos, elevador), `motor.js` (câmera, toque, etiquetas). `public/vendor/three.js` é o three 0.188 só com o usado, gerado de `three.entrada.js` com `esbuild three.entrada.js --bundle --format=esm --minify --target=es2022 --outfile=three.js`; ao precisar de outra classe, acrescente lá e gere de novo. Luz e sombra das salas são calculadas por vértice ao montar: nada de luz pontual nem pós-processamento, porque o mesmo PC roda o WhatsApp Web. Lê `/api/escritorio` a cada 30 s com a página visível e relê `/api/metrics` e `/api/history` a cada 10 min ou quando muda o número de etiquetas ou entra venda. Nunca usar `/api/state` nele: grava `zf:phone` e a extensão passa a sincronizar a cada 3 s, gastando a cota do Upstash.

**Regras invariantes (nunca quebre)**
1. Número do lead = telefone real (`getPnLidEntry`/contato), nunca o código `@lid`; se não houver, mostrar "Número indisponível". Painel formata `+55 DD 9XXXX-XXXX` e copia com um toque.
2. Áudio recebido: baixar (`WPP.chat.downloadMedia`) → decodificar → WAV mono ≤16 kHz → `/api/audio` → player com play/pause, onda, duração, progresso. Falha vira motivo visível, nunca player morto.
3. Funil só uma vez por lead: registro permanente `zf_entered` (chave = chatId e `p:telefone`), marcado em TODO `runner.start` (manual, celular, gatilho). Quem já entrou em QUALQUER funil não recebe outro automaticamente (nem por palavra-chave). A resposta do lead é continuação, nunca reinício.
   - Etiquetas: hash `zf:tags` no Redis, campo `chatId|telefone|etiqueta`. A extensão põe "Recebeu funil" quando o funil termina (ao menos 1 etapa enviada); o painel mostra, põe e tira (`/api/cmd` tipo `tag`). Lead com qualquer etiqueta não recebe funil automático; tirar todas as etiquetas libera o lead de novo (apaga `zf_entered` e o intervalo por contato).
   - Etapas: `alerts.js` também etiqueta "Mandou endereço", "Quer comprar" e "Objeção: …". Avisa o dono só em compra, pagamento, endereço, preço, confiança, desistência e atraso; indecisão, consultar alguém e prazo só etiquetam. Mesmo lead e assunto: 1 aviso a cada 12 h. Mudou uma regra: acrescente a frase em `tests/alertas.json` e rode `node tests/alertas.js`. O painel põe "Pedido agendado" ao criar o pedido na Hyppe.
   - PC desligado: mensagem de até 12 h atrás dispara o gatilho só se a última mensagem da conversa não for sua (`lastIsMine` em `bridge.js`).
   - Lembrete de entrega: ao agendar o pedido, o painel grava em `zf:later` (zset, `/api/cmd` tipo `later`) uma mensagem para as 9h da véspera (ou 8h do dia). O `/api/sync` entrega como `send` quando vence.
   - Remarketing (`triggers.js`, `rmkTick`): quem terminou um funil e não respondeu recebe as mensagens de `cfg.rmk.steps` (horas contadas do fim do funil, texto ou funil), 1 envio por minuto, das 9h às 20h. A sequência para quando o lead responde ou ganha uma etiqueta de avanço. Cada envio põe a etiqueta "Remarketing N", e `state.rmk` mostra no painel quantos leads estão na fila.
   - "Preço?" no começo da conversa: quando um gatilho vai disparar, a extensão responde na hora "Só um instante {nome}, já irei enviar os valores…" (`triggers.js`, `QUICK`), em paralelo ao funil.
   - Funil, espera por resposta: `step.nudges` (`{n, u, type, text, media}`) são os follow-ups enviados em silêncio; sem o campo vale o antigo `step.nudge` com "?" (`runner.nudgesOf`).
   - Follow-ups programados por lead: a extensão (`plans.js`, `zf_plans`) é a dona. O painel manda `/api/cmd` tipo `fu` (`op`: save, del, var), que fica em `zf:fq` até a extensão confirmar em `acks`; ela devolve o estado do lead no evento `{k:'fu'}`, guardado em `zf:fu` e lido por `/api/fu`. Arquivos sobem por `/api/audio` com `keep` (3 dias) e são apagados na confirmação.
   - `{conjuge}`: lido por `vars.js` (`tests/conjuge.js` tem as frases). Nome editado à mão nunca é trocado sozinho.
4. Mensagens do lead vão ao servidor na hora (`flushSoon`); o alarme de 30 s do `background.js` garante sincronização com a aba escondida.
5. Design: mobile-first, limpo, tokens únicos, sem emoji/gradiente/brilho, claro+escuro, alvos ≥44 px.

**Definição de pronto**: `cd tests && npm i && npm test` (integração extensão real + APIs reais + painel) com 0 falhas; `node --check` em todos os JS; versão da extensão em `manifest.json` = `NEED` no `index.html`.

**Deploy**: Vercel (env `ZF_KEY` ≥12 caracteres + Upstash conectado) ← push do `funilzap`. Extensão: extrair SOBRE A MESMA PASTA, ↻ em `chrome://extensions`, Ctrl+F5 no WhatsApp Web (outra pasta = outro ID = perde a configuração).
