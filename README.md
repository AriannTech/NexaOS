# Nexa OS — fase 3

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

## O que funciona de verdade (fases 1, 2 e 3)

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
- **Lançador:** busca e grade de apps; apps futuros (Browser, Connect,
  Mail, Pods, Workspaces) abrem janela informativa marcada "Fase 4"
  (sem fingir que funcionam).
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
- **Code:** árvore do FS virtual, abas, numeração de linhas, novo
  arquivo/pasta, salvar (Ctrl+S), 5 temas do editor, barra de status e
  terminal integrado (mesmo motor do app Terminal).
- **App Builder:** abas Editor/Info/Manifest, editor HTML com preview ao
  vivo em iframe sandbox (auto-executar), Mobile/Tablet/Desktop, console
  que captura logs do preview, REPL, Info (nome, descrição, ícone,
  gradiente, tamanho, versão), Manifest JSON editável com
  copiar/exportar/importar, 6 modelos originais (relógio, pomodoro, notas
  rápidas, gorjeta, lista de tarefas, adivinhar número) e
  **Instalar**, que coloca o app criado no lançador e no dock como janela
  real.
- **Notes:** grade/lista, criar/editar/excluir, busca, fixar, persistência.
- **Tasks:** Lista e Quadro (kanban), adicionar/concluir/excluir, mover
  entre colunas, modelos simples.
- **Calendar:** Mês/Semana/Dia/Agenda, navegar períodos, Hoje, criar e
  excluir eventos persistidos.
- **Calculator:** básica e científica (sen/cos/tan/log/ln/raiz/potência/
  π/e), histórico.
- **Terminal:** `help`, `ls`, `cd`, `pwd`, `cat`, `touch`, `mkdir`, `rm`
  (vai para a lixeira), `echo`, `clear`, `date`, `whoami`, `hostname`,
  `neofetch`, `history`, `open` — sobre o FS virtual, com histórico por
  setas e Tab completando nomes.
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

## Fases seguintes (ainda não construído)

- **Fase 4:** Browser, Connect, Mail, Pods, Workspaces e recursos
  avançados de App Builder/Code (IA, Git, linguagens).
- Fora do escopo sem conta: IA do sistema, navegador interno, e-mail,
  comunidade e sincronização em nuvem.

## Ressalvas honestas

- Persistência é `localStorage`: há limite de tamanho do navegador e os
  dados somem se o usuário limpar os dados do site. Uploads binários
  grandes não guardam o conteúdo.
- O clima do widget é ilustrativo (sem API externa, para funcionar
  offline).
- A calculadora usa avaliação controlada da expressão digitada.
- Apps instalados pelo App Builder rodam em iframe `sandbox` só com
  scripts; eles não acessam o FS virtual nesta fase.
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
