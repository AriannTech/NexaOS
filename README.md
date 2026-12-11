# Nexa OS — fase 1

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

## O que funciona de verdade (fase 1)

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
- **Lançador:** busca e grade de apps; apps de fases futuras abrem janela
  informativa marcada "Fase 2/3" (sem fingir que funcionam).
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
- **Settings:** claro/escuro, 7 papéis de parede originais em gradiente,
  ligar/desligar widgets, atalhos rápidos do cartão, apagar dados locais.
  Escolhas persistidas.

## Fases seguintes (ainda não construído)

- **Fase 2:** Data (planilha), Activity Monitor, Settings avançado
  (Quick Links com arrastar, mais widgets).
- **Fase 3:** App Builder/Code avançados (IA, Git, linguagens), Draw,
  Photos, Music, Video, PDF, Browser, Connect, Mail, Pods, Workspaces.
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
