# BatZap Celular (Vercel + Upstash)

Painel para o celular: vê as mensagens que chegam, o que os gatilhos fizeram, liga/desliga os gatilhos e dispara seus funis.

## Publicar (≈10 minutos)
1. **Vercel:** instale a CLI (`npm i -g vercel`), abra um terminal nesta pasta e rode `vercel` (aceite os padrões; é um projeto sem framework). Depois `vercel --prod`.
2. **Banco (gratuito):** no painel da Vercel → seu projeto → **Storage** → **Create** → **Upstash for Redis** (plano Free) → conecte ao projeto. Isso cria as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_*`) sozinho.
3. **Chave:** em **Settings → Environment Variables**, crie `ZF_KEY` com uma senha longa (mín. 12 caracteres). Dica: na extensão, *Ajustes → Controle pelo celular → Gerar chave* cria uma e copia.
4. **Redeploy:** `vercel --prod` de novo (para as variáveis valerem).
5. **Extensão:** *Ajustes → Controle pelo celular*: cole o endereço (`https://seu-projeto.vercel.app`) e a chave, e ligue.
6. **Celular:** toque em **Copiar link do celular**, envie para você mesmo, abra no celular e use **Adicionar à Tela de Início** (iPhone: Compartilhar → Adicionar; Android: menu → Instalar app).

## Como funciona
- A extensão sincroniza a cada **3 s** quando o app do celular está aberto e a cada **30 s** quando não está (poupa o plano grátis do Upstash).
- As **conversas ficam salvas no Redis sem prazo**: recebidas e enviadas (pelo painel, pelos funis ou direto no WhatsApp). Os arquivos de áudio ficam 24 h e a aba Atividade guarda os últimos 200 eventos (24 h). Comandos não executados em 5 min expiram.
- Tudo é protegido pela `ZF_KEY` (cabeçalho `x-zf-key`). Sem a chave, o servidor responde 401.

## Limites
- O PC precisa estar ligado, com o Chrome aberto e o WhatsApp Web logado. Se a aba ficar em segundo plano, o Chrome pode atrasar a sincronização em até ~1 min.
- Não há notificação push: o app mostra as novidades quando está aberto (e o contador no título).
- Grupos não aparecem na lista.

## Chat: escrever mensagens pelo celular
Além de disparar funis, dá para digitar e enviar texto livre para uma conversa. O celular chama `POST /api/cmd` com:

```json
{ "type": "send", "chatId": "5551999999999@c.us", "name": "Maria", "text": "Oi, tudo bem?" }
```

A extensão recebe esse comando em `commands` na resposta de `/api/sync` (junto com `run`, `toggle` e `stopall`) e precisa:
1. Enviar `text` para `chatId` pelo WhatsApp Web.
2. Opcional, mas recomendado: devolver o resultado no próximo `sync`, dentro de `events`:
   `{ "k": "sent", "ref": "<id do comando>", "t": 1700000000000, "bad": false }` (`bad: true` se falhou).

Sem o passo 2, a mensagem fica como "Na fila do PC" no celular e vira "Expirou" depois de 5 min. Com ele, vira "Enviado" ou "Não enviou". O mesmo vale para os funis disparados dentro da conversa.

## Vendas da Hotmart (Portugal)
A Hotmart chama `POST /api/hotmart` a cada compra (webhook 2.0.0). A venda aparece em **Vendas**, **Métricas** e no **Escritório**, em euros, e o lead ganha a etiqueta "Comprou", que também encerra o remarketing dele.
1. Na Hotmart, Ferramentas → Webhook → Autenticação: copie o hottok. Na Vercel, crie a variável `HOTMART_HOTTOK` com ele e refaça o deploy.
2. Cadastre um webhook novo, versão 2.0.0, com a URL `https://SEU-PAINEL/api/hotmart` e os eventos de compra (aprovada, completa, cancelada, reembolsada, chargeback, expirada, aguardando pagamento, em disputa). Não troque outro webhook que já exista: dá para ter vários.
3. Vendas antigas: Vendas → Minhas Vendas → Ações → Detalhes → Ações → Reenviar Post.
- A venda acha a conversa pelo `sck` do link (`...?sck=351910000000`, o telefone do lead) e, sem ele, pelo telefone do comprador. Sem correspondência única, fica "sem conversa": abra a conversa do lead e toque na caixa para ligar.
- Guarda nome, telefone, produto e valores. Não guarda e-mail nem documento.

## Pedido COD na Hyppe
Só em conversas com número do Brasil, o botão de caixa abre **Agendar pedido**: busca o produto pelo ID, valida CEP, cidade/bairro e estoque e cria o pedido COD (`origem_integracao: FunilZap`). Cidade, UF e ID do produto ficam lembrados no aparelho.
- Ao abrir, lê as mensagens do lead e preenche rua, número, bairro, cidade/UF e CEP. Sem CEP, procura pelo endereço no ViaCEP (gratuito); com CEP, completa o endereço. Confira antes de agendar.
- Variável na Vercel: `HYPPE_TOKEN` = api_token da Hyppe. O token fica só no servidor; o celular chama `/api/hyppe?p=<rota>` com `x-zf-key`.

## Áudios recebidos
A extensão baixa o áudio do WhatsApp Web, converte para WAV e envia em pedaços para `POST /api/audio`. O celular baixa o arquivo com `GET /api/audio?id=...` (cabeçalho `x-zf-key`) e toca no player da conversa. Os arquivos ficam 24 h no Redis. Áudios com mais de 3 minutos não são enviados.

## Escritório: mapa vivo
Só da operação de Portugal: números do Brasil ficam de fora. No topo do painel, **Escritório** abre a Casa da Meia-Lua, uma casa lisboeta em corte, em 3D. Pessoas são leads, morcegos são a automação e cada andar é uma etapa: Recepção, Central de envios, Sala de espera, Atendimento, Negociação, Checkout (pagamento pendente ou recusado) e Clientes. A barra sobre a cabeça é a paciência: esvazia em 2 h sem a sua resposta. Só mostra, não envia nada.
- Mensagens de leads aparecem em até 30 s e envios em até 1 min. Vendas, na leitura seguinte (até 30 s). Follow-ups programados, em até 10 min.
- Toque na placa de um andar para aproximar, em alguém para ver a ficha. A lista **Agora** põe em ordem quem precisa de você: pagamento recusado, mensagem sem resposta, follow-up que não saiu, pagamento pendente há mais de 1 h.
- O 3D usa a placa de vídeo do aparelho: cai de qualidade sozinho se ficar lento, para com a aba escondida e, sem WebGL, fica só a lista.
- Evite deixar aberto dia e noite: cada leitura conta na cota grátis do Upstash.
- Os follow-ups da tela *Follow-ups* (etapas) e a posição de cada lead no remarketing ficam só na extensão e não aparecem.

## Despertador: PC caiu
1. Em healthchecks.io, crie um check com período de 1 min e tolerância (grace) de 3 min e ligue o alerta (ex.: Pushover em prioridade de emergência).
2. Na Vercel, crie a variável `HC_URL` com o endereço de ping do check e refaça o deploy.
3. Sem a variável, nada muda. O alerta toca se o PC, a internet, o Chrome ou o WhatsApp Web pararem.

## Deploy (resumo)
1. Variáveis na Vercel: `ZF_KEY` (mínimo 12 caracteres, a mesma da extensão) e o Upstash Redis conectado ao projeto.
2. `git add -A && git commit -m "..." && git push` — a Vercel faz o deploy sozinha.
3. Extensão: veja `LEIA-ME-ATUALIZACAO.txt` dentro do zip dela.
4. Testes (opcionais): `cd tests && npm i && npm test` (espera a extensão em `../../lealzap` ou em `EXT_DIR`).
5. `PROMPT.md` é o prompt mestre para pedir mudanças futuras a uma IA sem quebrar as regras acima.
