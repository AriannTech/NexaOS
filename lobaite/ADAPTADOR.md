# Adaptador NexaOS Lobaite (teste) → API real futura

Esta edição é um **teste local**, separado do 7Play/LobaiteOS original. Nenhum
dado real é lido ou gravado. O barramento institucional é **simulado e
rotulado** na interface; ele existe para que a troca pela API real não exija
refazer os apps.

## Estado local

- Persistência: `localStorage` com prefixo `nexa_lobaite_` (separado da raiz
  do NexaOS, que usa `nexa_`).
- Estado principal: chave `nexa_lobaite_lobaite_state` (equipes, usuários,
  tarefas, financeiro, aprovações, eventos, notificações, Carta, mensagens).
- Sessão: `nexa_lobaite_lobaite_session`.
- Exportar/importar: ADM → Usuários (somente Advancer), ou `__LB_TEST__.exportState()` /
  `importState(json)`. Formato: `{app:"nexaos-lobaite-teste",version:1,state:{...}}`.

## Barramento institucional (simulado)

Toda ação relevante chama `lbEmit(type, source, title, body, opts)`, que:

1. grava um evento em `state.events` (Portal da Transparência);
2. cria uma notificação em `state.notifications` (app Notificação);
3. grava auditoria em `state.audit`.

Fontes: `Portal da Transparência`, `QGroup`, `Polos`, `Tesaka Notícias`,
`Aprovações`, `TeamChat`, `Carta`, `Despesas`, `Faturamento`,
`Contabilidade`, `ADM`.

Tipos de evento (exemplos): `noticia.publicada`, `alerta.criado`,
`vaga.publicada`, `denuncia.recebida`, `denuncia.analisada`,
`tarefa.criada`, `tarefa.concluida`, `carta.aprovada`, `carta.mensagem`,
`despesa.registrada`, `fatura.registrada`, `fatura.baixada`,
`aprovacao.aprovada`, `aprovacao.recusada`, `email.criado`,
`usuario.alterado`, `institucional.recebido`.

Avisos de entrada são simulados por `lbSimulateIncoming(source)` e pelo botão
"Simular aviso recebido". Carta para SubAdvancer **online** abre ativa na hora
(`lbOpenCarta`), sem fila de espera.

## Como ligar na API real no futuro

1. Substituir `lbEmit` por `POST /api/eventos` (mesmo payload) e assinar
   eventos do servidor (SSE/WebSocket) chamando o mesmo caminho de
   notificação/transparência para avisos recebidos.
2. Trocar `load/save` do estado por chamadas REST por coleção
   (`/equipes`, `/usuarios`, `/tarefas`, `/financeiro`, `/aprovacoes`,
   `/carta`, `/mensagens`), mantendo os formatos de objeto atuais.
3. Login: trocar contas demo por autenticação real `@mygroup.my` no servidor;
   manter as recusas de `@tesschool.my` (TesSchool), `@doctor.my`
   (TesClinica) e do papel Responsável no LobaiteOS.
4. Presença e respostas simuladas: trocar `online` e os `setTimeout` de
   resposta por presença/mensagens reais do servidor.
5. Nunca embutir senha ou token no cliente; sessão real deve vir do servidor.

## Regras aplicadas no teste

- Advancer vê tudo; SubAdvancer gerencia a própria equipe; Funcionário vê a
  própria equipe; Responsável não entra.
- 1 usuário = 1 equipe permanente; Turmas = Equipes.
- Funcionário não cria nem edita tarefa; anexar arquivo marca feita.
- Tesaka Notícias: publica Advancer ou SubAdvancer da equipe Tesaka.
- Financeiro compartilhado entre Contabilidade, Despesas e Faturamento;
  despesa de Funcionário nasce pendente e gera aprovação.
- ADM, Relatório, Despesas, Faturamento e Contabilidade: somente Advancer.
  ADM só tem Turmas e Usuários; as demais funções vivem em TeamChat >
  Institucionais (9 janelas, trava por equipe) e no LoComunite.
- TeamChat Gerais lista usuários: equipe para SubAdvancer/Funcionário,
  todos os `@mygroup.my` para o Advancer.
