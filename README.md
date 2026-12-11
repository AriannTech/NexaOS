# Nexa OS — fases 1 a 5 + correções (2026-12-11)

Sistema operacional web **original**, inspirado na exploração de um sistema
web de referência. Sem marca, logo, papel de parede, textos ou código de
terceiros: papel de parede em gradiente CSS e menu próprios. Projeto
separado do 7OS/Tesaka.

## Como abrir

- **Jeito mais fácil:** abra `nexa-os.html` no navegador (arquivo único,
  CSS e JS inline). Funciona offline, sem servidor e sem dependências.
- **Pasta do projeto:** sirva a pasta com qualquer servidor estático, por
  exemplo `python3 -m http.server 8000`, e abra `http://localhost:8000`.
  Abrir `index.html` direto do disco também funciona na maioria dos
  navegadores.
- Clique em **Continuar como convidado**. Tudo é salvo localmente no
  navegador (`localStorage`): arquivos, notas, tarefas, eventos, apps
  instalados e configurações sobrevivem ao recarregar a página.
- Para regenerar o arquivo único depois de editar as fontes:
  `python3 build.py`.

## O que funciona de verdade (fases 1 a 5)

- **Esqueleto:** splash, boas-vindas com convidado local, desktop com
  papel de parede original, barra superior com menu Nexa OS, relógio ao
  vivo, busca de apps, cartão de boas-vindas com atalhos, widgets (conta,
  relógio/data, clima ilustrativo, arquivos recentes) e dock com
  indicadores de apps abertos.
- **Janelas:** cascata, arrastar pela barra de título, redimensionar pelas
  bordas e pelo canto, minimizar para o dock e restaurar, maximizar/
  restaurar (também com duplo clique na barra), fechar, foco com z-index,
  multitarefa. Fechar Write/Presentation com alterações não salvas pede
  confirmação.
- **Lançador:** busca e grade com os 25 apps nativos mapeados, todos
  existentes (ver tabela completa abaixo), mais apps instalados pelo
  App Builder e itens de catálogo.
- **Files:** sistema de arquivos virtual persistido (Home, Desktop,
  Documents, Downloads, Music, Pictures, Videos, Trash), favoritos,
  breadcrumb, criar pasta/arquivo, renomear, duplicar, lixeira com
  restaurar/esvaziar, busca por nome, ícones/grade/lista, ordenação, menu
  de contexto, Informações, upload (conteúdo de texto é guardado; binários
  grandes guardam só um registro), abrir texto no Write/Code.
- **Write (Docs):** tela inicial, editor com ribbon Home/Insert/Layout/
  View, fontes, tamanho, negrito/itálico/sublinhado/tachado, cor e
  destaque, alinhamento, listas, estilos, tabela, imagem por URL, link,
  linha horizontal, quebra de página, contagem de palavras, zoom, salvar
  no FS virtual, baixar `.txt`/`.html`, imprimir, importar `.txt`.
- **Presentation:** tela inicial, miniaturas com adicionar/duplicar/
  excluir, canvas 16:9 com título/subtítulo editáveis, caixas de texto e
  formas arrastáveis, painel de design (fonte, tamanho, cor, negrito),
  8 temas originais, transição por slide, modo apresentação em tela cheia
  (clique, setas, Esc), salvar no FS virtual (`.pres`), exportar JSON,
  imprimir.
- **Code (avançado na fase 5):** árvore do FS virtual, abas com
  indicador de alteração, destaque de sintaxe próprio (JS, HTML, CSS,
  JSON, Markdown, Python básico) com rolagem sincronizada, 5 temas,
  busca por nome e conteúdo com resultado clicável na linha, paleta de
  comandos (Ctrl+Shift+P), ir para arquivo (Ctrl+P), painel de
  problemas (JS/JSON/Python), executar JS em sandbox com console,
  prévia HTML/Markdown, validar/formatar JSON e Python em subconjunto
  local testado (print, variáveis, if/else, for range, while, listas,
  def simples; sem bibliotecas). Versões locais estilo Git (init,
  status, diff, commit, log, branch, checkout, restaurar arquivo,
  exportar histórico) e terminal integrado ampliado.
- **App Builder (avançado na fase 5):** abas Editor/Arquivos do app/
  Info e permissões/Manifest, preview ao vivo em iframe sandbox com a
  ponte `window.nexa` (`nexa.fs.readFile/writeFile/list/delete/exists`,
  `nexa.storage.get/set`, `nexa.notify`, `nexa.info`) restrita à pasta
  privada `Home/.apps/<id>/`, com permissões de leitura/escrita
  ligáveis e diálogo de instalação mostrando o que é pedido. Assistente
  local por regras (sem IA em nuvem) que gera apps por palavra-chave e
  faz edições simples (modo escuro/claro, título, cor), 12 modelos
  originais (notas e contador usam a ponte), buscar/substituir, ir para
  linha, formatar, rascunho automático recuperável, pacote
  `.nexa.json` com validação de manifesto e página HTML única para
  baixar. **Instalar** coloca o app no lançador e no dock como janela
  real, copiando a pasta privada do rascunho.
- **Notes:** grade/lista, criar/editar/excluir, busca, fixar, persistência.
- **Tasks:** Lista e Quadro (kanban), adicionar/concluir/excluir, mover
  entre colunas, modelos simples.
- **Calendar:** Mês/Semana/Dia/Agenda, navegar períodos, Hoje, criar e
  excluir eventos persistidos.
- **Calculator:** básica e científica (sen/cos/tan/log/ln/raiz/potência/
  π/e), histórico.
- **Terminal:** `help`, `ls`, `cd`, `pwd`, `cat`, `touch`, `mkdir`, `rm`
  (vai para a lixeira), `cp`, `mv`, `echo` (inclusive `echo texto >
  arquivo` e `>>`), `grep`, `find`, `tree`, `wc`, `head`, `tail`,
  `clear`, `date`, `whoami`, `hostname`, `neofetch`, `history`, `open` e
  `git init/status/add/commit -m/log/branch/checkout` sobre as versões
  locais (sem servidor) — sobre o FS virtual, com histórico por setas,
  Tab completando nomes e aspas nos argumentos.
- **App Center:** catálogo com 39 itens (nomes/categorias da exploração,
  descrições curtas originais em português), filtro por categoria, busca,
  ordenação Populares/Recentes/A–Z, paginação, modal de detalhes e
  Instalar. **São itens de catálogo/inspiração**: instalar adiciona uma
  janela informativa ao lançador; não executa nem copia os apps de
  terceiros.
- **Data (planilha, fase 2):** tela inicial (em branco, abrir `.data`/
  `.csv`, importar CSV, recentes), ribbon Home/Insert/Data/View, barra de
  fórmulas, grade A–Z × 50 linhas, seleção de célula e intervalo com
  mouse e teclado (setas, Enter, Tab, digitar edita, Delete apaga),
  redimensionar coluna arrastando e duplo clique para auto-ajustar.
  Fórmulas com referências A1, intervalos `A1:A10`, `+ - * / ^`,
  parênteses e funções `SUM/SOMA`, `AVERAGE/MÉDIA`, `COUNT/CONT`,
  `MAX/MÁXIMO`, `MIN/MÍNIMO`, `SE/IF` com comparação simples, `ABS` e
  `ARRED`; erro mostra `#ERRO` sem quebrar a grade e dependências
  recalculam ao editar. Formatação (negrito/itálico/sublinhado, cores,
  alinhamento, Geral/Moeda/Percentual, bordas, mesclar), inserir/excluir
  linha e coluna, AutoSum, gráfico de barras da seleção, ordenar A–Z/Z–A,
  localizar e substituir, importar/baixar CSV, imprimir, congelar
  linhas/colunas até a célula atual, mostrar/ocultar grade e cabeçalhos,
  abas de planilha (adicionar, renomear com duplo clique, excluir com
  botão direito), desfazer/refazer, barra de status com soma/média da
  seleção e zoom. Salva `.data` (JSON próprio) ou `.csv` no FS virtual,
  com confirmação ao fechar sem salvar; `.csv`/`.data` abrem pelo Files.
- **Activity Monitor (fase 2):** Processos lista as janelas realmente
  abertas (status, PID simulado estável por janela, tempo aberto), com
  Forçar encerrar fechando a janela de verdade e Encerrar todos os apps;
  Sistema mostra sessão, tela, idioma, memória JS quando o navegador
  expõe e gráfico de atividade **ilustrativo** (rotulado como simulado);
  Armazenamento mede o uso real das chaves `nexa_*` do localStorage por
  categoria, conta arquivos/pastas do FS virtual e limpa os dados só com
  confirmação dupla; Barramento mostra o registro real de eventos
  internos (abrir/fechar janela, instalar app, salvar, baixar, tema),
  com limpar registro. Atualiza a cada segundo sem vazar timers.
- **Settings avançado (fase 2):** lateral com Sobre, Conta, Aparência,
  Papel de parede, Armazenamento, Atalhos rápidos, Widgets, Associações
  de arquivo, Downloads e Acessibilidade. Nome do convidado editável e
  sair para boas-vindas sem apagar dados; tema claro/escuro/automático,
  modo Desktop/Tablet/Telefone afetando o layout, cor de destaque,
  tamanho dos ícones, reduzir transparência; galeria de gradientes +
  imagem própria (até 800 KB, data URL), escurecer com janela aberta,
  aleatório ao entrar; widgets ligar/desligar e reordenar, relógio
  12h/24h e segundos, recentes 3/5/7; atalhos rápidos reordenáveis com
  adicionar/remover e restaurar; associações por extensão respeitadas
  pelo Files; downloads gerados pelos apps e pasta Downloads;
  acessibilidade com fonte da interface, contraste alto e reduzir
  animações. Tudo persistido e aplicado na hora.

- **Draw (fase 3):** desenho raster em canvas 1200×800, menus Arquivo/
  Editar/Imagem/Camada/Exibir, ferramentas mover camada, pincel,
  borracha, linha, retângulo, elipse, texto, preenchimento (flood fill),
  conta-gotas e nota adesiva; cor, traço, opacidade, dureza, zoom e
  grade; camadas com adicionar/duplicar/excluir/reordenar/mostrar/
  ocultar/opacidade; desfazer/refazer; inverter cores, tons de cinza,
  espelhar, rotacionar e tamanho do canvas. Salva `.draw` com camadas em
  Documents e PNG achatado em Pictures (com limite de tamanho e aviso),
  baixa PNG, imprime, abre imagem do Files/upload e confirma ao fechar
  sem salvar.
- **Photos (fase 3):** biblioteca da pasta Pictures + uploads (até
  800 KB guardados no navegador) + imagem por URL + 4 fundos em gradiente
  gerados pelo sistema e rotulados como gerados (não são fotos reais).
  Grade de miniaturas, busca, ordenação, favoritas, visualizador com
  anterior/próxima, zoom, rotacionar, informações, baixar, definir como
  papel de parede, abrir no Draw, excluir para a lixeira e apresentação
  de slides com pausa e intervalo.
- **Music (fase 3):** abas Tocando agora/Biblioteca/Favoritos/Rádio.
  Biblioteca da pasta Music + upload (até ~1,5 MB guardado; maior toca
  só na sessão) + áudio por URL; player real com play/pausa,
  anterior/próxima, seek, volume, mudo, repetir e aleatório; favoritar,
  excluir e informações. Três melodias originais geradas com WebAudio,
  rotuladas como geradas, tocam sem arquivo externo. Rádio só com
  estações por URL inseridas pelo usuário. O widget "Tocando agora" do
  desktop reflete a faixa atual.
- **Video (fase 3):** biblioteca da pasta Videos + upload (toca na
  sessão) + vídeo por URL; player real com play/pausa, seek, volume,
  velocidade, tela cheia e miniplayer (picture-in-picture) quando o
  navegador suporta; favoritar, excluir e informações. Inclui uma
  demonstração animada em canvas gerada por código, rotulada como
  demonstração — nenhum vídeo de terceiros embutido.
- **PDF (fase 3):** abre PDF do dispositivo e da lista de salvos usando
  o visualizador nativo do navegador (iframe com blob URL, sem
  biblioteca externa), com zoom, imprimir, abrir em nova guia, baixar o
  original guardado e informações com estimativa de páginas. Guardados
  até ~1,5 MB; maiores ficam só na sessão. Cria PDF simples e válido a
  partir de texto digitado, com escritor PDF próprio (multipágina,
  texto escapado; acentos são transliterados), baixa e salva em
  Documents. **Não há edição de PDF existente nem assistente de IA** —
  isso exigiria biblioteca/conta e não é fingido na interface.

- **Browser (fase 4, local):** abas (nova, fechar, trocar), barra de
  endereço com normalização de URL e busca (termo sem domínio vira busca
  em DuckDuckGo, Bing ou Google configurável), voltar/avançar/recarregar
  por aba, página inicial original com atalhos, favoritos, histórico
  local com busca e limpeza, salvar atalho `.url` em Downloads
  (registrado em Settings › Downloads), configurações de busca/página
  inicial e limpar dados locais. Atalhos Ctrl+T/Ctrl+L/Ctrl+W com foco
  na janela. Sites abrem em iframe sandbox; muitos sites bloqueiam
  incorporação (X-Frame-Options/CSP) e podem ficar em branco — o botão
  "Nova guia ↗" fica sempre visível e um aviso aparece se demorar.
  Favoritos, histórico, abas e configurações persistem localmente.
  Itens do App Center com site público (ex.: Wikipedia) têm botão
  "Abrir site no Browser"; arquivos `.url` e `.html` abrem pelo Files.
- **Connect (fase 4, comunidade LOCAL):** canais locais (criar, renomear,
  excluir canal próprio), feed por canal, publicar como convidado (nome
  dos Settings), editar/excluir post próprio, curtir, comentar, buscar
  e fixar. Perfil local com bio e avatar por iniciais. Exportar/importar
  tudo em JSON. Os posts iniciais são do próprio sistema, rotulados
  "sistema · demonstração local" — nenhuma pessoa real é inventada e
  não há servidor: conectar gente de verdade exige backend/conta.
- **Mail (fase 4, correio LOCAL):** Entrada, Enviados, Rascunhos e
  Lixeira, busca, lido/não lido, estrela, excluir/restaurar, ler,
  responder, escrever com formatação simples e rascunho automático.
  "Enviar" guarda em Enviados e entrega na Entrada quando o destino é
  local (`@nexa.local`); para endereços externos nada sai do navegador.
  Importa e exporta `.eml`, anexa arquivos do Files como referência
  local (nome/tamanho/caminho). Configurações de nome, endereço local
  exibido e assinatura. **Nunca pede senha nem OAuth**: e-mail real
  exigiria servidor SMTP/IMAP ou provedor com consentimento.
- **Pods (fase 4):** Biblioteca, Assinados, Em andamento e Categorias
  (crime, história, notícias, comédia, negócios, tecnologia, ciência,
  educação, saúde, esportes, sociedade, artes, ficção, música, TV e
  cinema, crianças e família, lazer). Adicionar feed RSS buscando e
  parseando o XML direto do navegador (título, episódios, enclosure,
  data/duração); se CORS/rede bloquear, aviso honesto e alternativa de
  episódio manual por URL de áudio. Player com play/pausa, seek, ±15/30s,
  velocidade, retomar de onde parou (posição persistida), fila, marcar
  ouvido, favoritar e baixar metadados em JSON. Dois episódios de
  demonstração gerados com WebAudio, rotulados como demonstração.
- **Workspaces (fase 4):** projetos com criar, renomear/editar, excluir,
  cor/ícone, descrição e arquivar. A página do projeto reúne de verdade
  tarefas do Tasks, notas do Notes e eventos do Calendar ligados por
  `projectId` (criar já ligado, vincular existentes e desvincular sem
  duplicar dados), pasta real em `Documents/Projetos/<nome>` listada e
  aberta no Files, progresso calculado das tarefas, atividade recente
  do barramento filtrada pelo nome do projeto e exportação de resumo em
  JSON e Markdown. Excluir o projeto desvincula os itens, sem apagá-los.

## Os 25 apps nativos mapeados

Todos existem no Nexa OS. "Local" = funciona neste navegador, sem conta
nem servidor; sincronização/comunidade/e-mail reais exigiriam backend.

| App | Estado | Observação |
|---|---|---|
| Activity Monitor | Funcional | Processos/armazenamento reais; PID e gráfico ilustrativos |
| App Builder | Funcional | Ponte window.nexa, permissões, assistente local, pacote |
| App Center | Catálogo | 39 itens de inspiração; sites públicos abrem no Browser |
| Browser | Funcional local | Iframe; sites podem bloquear incorporação |
| Calculator | Funcional | Básica e científica |
| Calendar | Funcional local | Eventos ligáveis a projetos |
| Code | Funcional | Sintaxe, busca, executar, Python subconjunto, versões locais |
| Connect | Local/demonstração | Comunidade só neste navegador |
| Data | Funcional | Planilha com fórmulas |
| Draw | Funcional | Canvas com camadas |
| Files | Funcional local | FS virtual em localStorage |
| Mail | Local | Sem envio externo, sem senha/OAuth |
| Music | Funcional | Upload/URL + melodias geradas |
| Notes | Funcional local | Notas ligáveis a projetos |
| PDF | Funcional | Ver e criar; sem edição de existente |
| Photos | Funcional | Upload/URL + fundos gerados |
| Pods | Funcional | RSS pode bloquear por CORS; demos geradas |
| Presentation | Funcional | Slides, temas, apresentação |
| Settings | Funcional | Layout designer completo |
| Tasks | Funcional local | Lista/quadro, ligável a projetos |
| Terminal | Funcional | Comandos sobre o FS virtual |
| Trash | Funcional | Lixeira do FS virtual |
| Video | Funcional | Upload/URL + demonstração gerada |
| Workspaces | Funcional local | Projetos sobre Tasks/Notes/Calendar/Files |
| Write | Funcional | Documentos com ribbon |

## Fase 5 (App Builder e Code avançados)

- **Ponte `window.nexa`:** apps no preview e instalados falam com o
  sistema por `postMessage` assíncrono e só acessam a própria pasta
  `Home/.apps/<id>/` (visível no Files com "Mostrar ocultos") e o
  armazenamento privado. Caminhos que tentam sair da pasta (`../`) são
  bloqueados e permissões desligadas rejeitam com erro claro. Apps
  instalados antes da fase 5 ganham permissões padrão e continuam
  abrindo.
- **Assistente local:** regras e modelos por palavra-chave em português,
  rotulado como sem IA em nuvem. Quando não reconhece o pedido, diz e
  sugere o que sabe fazer — não finge modelo de linguagem.
- **Python:** subconjunto próprio e testado (print, variáveis,
  aritmética, comparações, if/elif/else, for range, while, listas e
  métodos simples, def/return, len/str/int/float/abs/min/max/sum/
  sorted). `import`, classes, `input()` e bibliotecas ficam fora, com
  erro claro.
- **Versões locais estilo Git:** snapshots por pasta do FS virtual em
  `localStorage`, com status, diff por linhas, commit, log, branches,
  checkout e restauração de arquivo. **Sem servidor:** não há remoto,
  push/pull nem colaboração sem conta; exportar o histórico em JSON é
  o jeito de levar os dados. Mídia grande (data URL) fica fora dos
  snapshots.


## Correções de 2026-12-11

- **Sem “não implementado”:** o ramo antigo que mostrava janela de
  “app ainda não foi construído” foi removido por completo; todo app
  nativo abre o builder real a partir do lançador, atalhos, dock,
  Files, Settings, App Center e Workspaces. App desconhecido mostra
  erro claro. Etiquetas “Fase N” saíram do lançador e o `index.html`
  usa cache-busting (`app.js?v=6`, `styles.css?v=6`) para o navegador
  não servir JS antigo das fases anteriores.
- **Presentation:** “Salvar nos Files” com nome e pasta (Documents por
  padrão, grava `.pres` e reabre pelo Files); “Salvar slide atual como
  imagem” gera PNG 1280×720 desenhado em canvas próprio em Pictures;
  exportar HTML de slides e JSON; botão “＋ Novo slide” visível,
  adicionar 3/5 slides de uma vez, duplicar, excluir, reordenar
  arrastando miniaturas ou com subir/descer, contador de slides;
  **12 layouts originais** (Título, Título e conteúdo, Duas colunas,
  Imagem e texto, Citação, Seção, Em branco, Comparação, Linha do
  tempo, Número grande, Lista com ícones, Pergunta e resposta) com
  galeria visual, elementos editáveis reais e aplicação ao slide atual
  preservando título/textos. Temas, transições, tela cheia e
  confirmação ao fechar sem salvar continuam.
- **Browser:** página inicial com busca e atalhos funcionais, abas,
  favoritos e histórico. Site que bloqueia incorporação em iframe
  mostra painel claro (“Este site não permite abrir dentro do
  Browser”) com **Abrir em nova guia**, **Tentar de novo** e página
  inicial, em vez de tela branca. O bloqueio é do próprio site e não
  é contornado; sites que permitem incorporação (ex.: Wikipedia)
  carregam normalmente. Botão “Nova guia ↗” sempre visível.
- **App Builder refeito:** cabeçalho próprio com abas Editor / Info /
  Manifest, botão teal “Executar no sistema” com menu (executar / só
  instalar), menus Exibir (lado a lado ou por abas, execução
  automática), Executar e App (modelos, baixar manifesto, redefinir),
  Salvar projeto nos Files (`.nexa.json`, reabre pelo Files),
  sub-abas `index.html` / Assistente / Console, preview à direita com
  abas Preview/Arquivos, Mobile/Tablet/Desktop, recarregar, indicador
  de verificação e rodapé “N linhas · N caracteres · execução
  automática”. Info completa: nome, descrição, emoji, fundo do ícone
  sólido/gradiente/CSS personalizado com presets, cores e ângulo,
  **imagem de ícone por upload**; manifesto com largura/altura,
  versão, autor, ID na loja, **comportamento ao fechar**
  (fechar/minimizar), **extensões de arquivo associadas** (abrem o app
  pelo Files, conteúdo em `nexa.info().openFile`), permissões de
  arquivos, diretórios legíveis/graváveis (só a pasta privada),
  **origens de rede permitidas** com `nexa.net.fetch` apenas para elas
  (fetch real do navegador, erro honesto de CORS) e **acesso ao
  assistente local** pela ponte (`nexa.assistant.ask`) quando
  permitido. Manifest JSON com copiar/exportar/importar/editar;
  **18 modelos originais em categorias com busca**; assistente com
  sugestões clicáveis e **anexar imagem de referência** (usar como
  ícone ou fundo); console com logs, limpar e REPL; arquivos do app;
  diálogo de permissão ao instalar e toast de instalado. Ponte
  `window.nexa`, permissões, pacote `.nexa.json` e apps já instalados
  continuam compatíveis.
- **Code:** botão **Preview HTML** abre divisão com iframe ao vivo do
  HTML atual (e de `.html`/`.md` do FS), recarregar, execução
  automática ao editar ligável, Mobile/Tablet/Desktop, abrir no
  Browser e console do preview capturado. **NodeJS simulado no
  navegador** (rotulado assim): `console.log/error`,
  `process.argv/env/cwd/platform`, `setTimeout/setInterval`,
  `require('fs')` síncrono sobre o FS virtual
  (readFileSync/writeFileSync/existsSync/readdirSync/mkdirSync e
  mais), `require('path')`, `require('os')`, `require('events')`
  básico, `module.exports/exports` e `require` de `.js` relativo do
  FS virtual; saída no painel e erros com pilha resumida. Comandos
  `node arquivo.js` e `node -e "código"` no Terminal integrado e no
  Terminal do sistema. Seletor de execução Automático / Navegador /
  NodeJS / Python respeitando extensão e escolha manual (Automático
  detecta `require`/`process`/`module.exports` como Node). Destaque,
  busca, paleta, versões locais e Python continuam.

### Limites das correções

- NodeJS é **simulado no navegador**: sem pacotes npm, sem rede, sem
  processos reais; timers são limitados para não travar a aba.
- `nexa.net.fetch` depende do CORS do servidor de destino; origem não
  declarada no manifesto é sempre negada.
- PNG do slide é desenhado por canvas próprio (fundo, título, textos
  e formas simples), não é captura pixel a pixel do editor.
- Sites com bloqueio de iframe continuam bloqueados dentro do
  Browser — a saída é abrir em nova guia.

## Fora do escopo sem conta/backend

- IA em nuvem, Git remoto autenticado, comunidade real, e-mail real e
  sincronização em nuvem continuam fora. Nada disso é fingido na
  interface, e nenhuma senha ou token é pedido ou guardado.

## Ressalvas honestas

- Persistência é `localStorage`: há limite de tamanho do navegador e os
  dados somem se o usuário limpar os dados do site. Uploads binários
  grandes não guardam o conteúdo.
- O clima do widget é ilustrativo (sem API externa, para funcionar
  offline).
- A calculadora usa avaliação controlada da expressão digitada.
- Apps instalados pelo App Builder rodam em iframe `sandbox` só com
  scripts e só acessam a própria pasta privada pela ponte
  `window.nexa`, conforme as permissões; nunca o FS inteiro. Arquivos
  do app até ~500 KB e armazenamento privado até ~400 KB (limites do
  `localStorage`).
- No Data, inserir/excluir linha/coluna desloca as células, mas não
  reescreve as referências dentro das fórmulas; confira fórmulas que
  apontam para áreas deslocadas. Gráfico é de barras simples, a partir
  dos números selecionados.
- No Activity Monitor, PID e o gráfico de atividade são simulados/
  ilustrativos e estão rotulados assim; processos, armazenamento e
  barramento são reais.
- Mídia e `localStorage`: imagens guardadas até 800 KB e áudio/PDF até
  ~1,5 MB; acima disso o conteúdo não é guardado (vídeo enviado e PDF
  grande tocam/abrem só na sessão, e no Files viram só registro).
  Nenhuma foto, música ou vídeo de terceiros vem embutido: o conteúdo é
  do usuário (upload/URL) ou gerado por código e rotulado como gerado.
- PDF: visualização é a nativa do navegador; não há edição de PDF
  existente. O PDF criado de texto usa fonte padrão e translitera
  acentos.
- Browser: sites podem bloquear incorporação em iframe e ficar em
  branco; a detecção é imperfeita (aviso por demora), por isso "Nova
  guia ↗" fica sempre visível. Histórico/favoritos são só locais.
- Pods: feeds RSS são buscados direto do navegador e muitos servidores
  bloqueiam por CORS; nesse caso o app avisa e oferece episódio manual
  por URL. Não há catálogo remoto de podcasts.
- Connect/Mail/Workspaces: dados locais em `localStorage`, sem conta,
  sem sincronização e sem outras pessoas. Exportar JSON (Connect e
  projetos) e `.eml` (Mail) é o jeito de levar os dados.

## Edição Lobaite (teste) — `lobaite/`

Versão de **teste**, separada do 7Play/LobaiteOS original, publicada no mesmo
site em `/lobaite/` com link para alternar com o NexaOS da raiz. Dados locais
de demonstração (prefixo `nexa_lobaite_`), login por e-mail `@mygroup.my` com
contas demo por papel/equipe e sem convidado; `@tesschool.my` e
`@doctor.my` são recusados com explicação, e Responsável não entra.

Mantém todos os apps do NexaOS (PDF e Code são os do Nexa; nada de
duplicados) e adiciona LoComunite, TeamChat no **layout azul do original**
(Conversa, Projetos, Gerais listando os usuários da equipe — para o
Advancer, todos os `@mygroup.my` —, Institucionais com as 9 janelas e
funções do original com trava por equipe, e Turmas), Carta no layout do
original (lista de conversas, SubAdvancer online aprova na hora, offline
entra em lista de espera podendo escrever) e Notificação. **ADM, Relatório,
Despesas, Faturamento e Contabilidade são somente do Advancer** (não
aparecem para os outros papéis); o ADM tem só as telas **Turmas e
Usuários**, e o financeiro/relatório têm layout e funcionalidade muito
básicos, com lançamentos compartilhados. O Connect é fundido com o
RocketOS: aparência do Connect, canais por Equipe/Turma, DMs, tópicos,
reações e presença simulada.

Tudo o que acontece nos apps gera registro no Portal da Transparência e
notificação, e avisos institucionais simulados entram pelo mesmo barramento
local rotulado — **não** há ligação com servidor real nesta edição. O desenho
para ligar na API futura está em `lobaite/ADAPTADOR.md`. O `NexaOS.zip` do
repositório inclui raiz + `lobaite/` e é atualizado a cada versão.
