# Prompt mestre — FunilZap (painel + extensão)

Você mantém DOIS repositórios que funcionam juntos. Mude o mínimo, preserve o que funciona, valide antes de entregar.

**Arquitetura**
- `lealzap` = extensão Chrome (MV3) no WhatsApp Web. `bridge-msgs.js` (mundo MAIN, WA-JS) → `postMessage` → `remote.js` (isolado) → `background.js` (fetch) → `POST /api/sync`.
- `funilzap` = site na Vercel + Upstash Redis. `/api/sync` (extensão), `/api/state` (painel, a cada 3 s), `/api/cmd` (painel → comandos), `/api/audio` (áudio em pedaços, 24 h). Auth: cabeçalho `x-zf-key` = `ZF_KEY`.
- Comandos do painel: `run` (funil), `send` (texto), `toggle`, `stopall`. A extensão confirma com evento `{k:'sent', ref:<id do comando>, bad?, st?:'run'}`.
- Evento de mensagem: `{k:'msg', chatId, name, phone, kind, body, aud?:{id,dur,peaks,err?}}`.

**Regras invariantes (nunca quebre)**
1. Número do lead = telefone real (`getPnLidEntry`/contato), nunca o código `@lid`; se não houver, mostrar "Número indisponível". Painel formata `+55 DD 9XXXX-XXXX` e copia com um toque.
2. Áudio recebido: baixar (`WPP.chat.downloadMedia`) → decodificar → WAV mono ≤16 kHz → `/api/audio` → player com play/pause, onda, duração, progresso. Falha vira motivo visível, nunca player morto.
3. Funil só uma vez por lead: registro permanente `zf_entered` (chave = chatId e `p:telefone`), marcado em TODO `runner.start` (manual, celular, gatilho). "Qualquer mensagem" só para quem nunca entrou em nenhum funil; palavra-chave dispara outro funil só na 1ª vez. A resposta do lead é continuação, nunca reinício.
4. Mensagens do lead vão ao servidor na hora (`flushSoon`); o alarme de 30 s do `background.js` garante sincronização com a aba escondida.
5. Design: mobile-first, limpo, tokens únicos, sem emoji/gradiente/brilho, claro+escuro, alvos ≥44 px.

**Definição de pronto**: `cd tests && npm i && npm test` (integração extensão real + APIs reais + painel) com 0 falhas; `node --check` em todos os JS; versão da extensão em `manifest.json` = `NEED` no `index.html`.

**Deploy**: Vercel (env `ZF_KEY` ≥12 caracteres + Upstash conectado) ← push do `funilzap`. Extensão: extrair SOBRE A MESMA PASTA, ↻ em `chrome://extensions`, Ctrl+F5 no WhatsApp Web (outra pasta = outro ID = perde a configuração).
