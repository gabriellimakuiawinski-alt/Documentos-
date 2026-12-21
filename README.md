# Arquivo — estúdio de documentos de RPG

Ferramenta de preparação de sessões do SFL. Mantém os 129 modelos da primeira versão e adiciona 12 modelos de investigação e 76 modelos institucionais (52 estonianos e 24 russos), e 10 documentos históricos, totalizando **227 modelos** antes dos personalizados. Todos são adereços fictícios de jogo, sem validade oficial.

## Usar

Abra `index.html` em um navegador moderno ou sirva a pasta como site estático (recomendado, por exemplo, `python -m http.server 8000`). Não precisa de API, conta, instalação ou CDN. As 47 famílias tipográficas são distribuídas localmente, com as respectivas licenças em `assets/fonts`.

- **Modelos:** busca sem distinção de acento, país, tipo, época, agrupamento e favoritos.
- **Meus documentos:** pesquisa por nome, textos, campos, pasta e tags; filtro por tipo, origem e favoritos.
- **Idioma do documento:** os 153 modelos estonianos e russos permitem escolher Português (tradução, padrão para novos documentos) ou Original (estoniano/russo) na aba Conteúdo. A troca preserva as edições e os efeitos; textos personalizados não são traduzidos automaticamente. Os documentos antigos sem idioma mantêm sua versão original.
- **Editor:** clique ou toque no texto e digite diretamente no papel, com a fonte e os efeitos reais. Nas tabelas, edite as células individualmente; use Tab para avançar, adicione/remova linhas e ajuste o zoom. Os campos de dados compostos, calculados ou vazios sem região visível ficam em Conteúdo → Todos os campos do modelo; ajuste fotos, escolha fontes globais ou manuscritas, aplique manchas, água, rugas, desbotamento, poeira, sangue, bordas rasgadas/queimadas e cantos arrancados; inclua 44 símbolos PNG transparentes ou importe seus próprios; undo/redo; copie a imagem ou exporte PNG/PDF.
- **Criar modelo:** escolha entre 9 layouts (relatório, tabela, carta, etiqueta, clínico, certidão, cartão, digital e memorando), título, cor, símbolo e campos personalizados (texto, parágrafo, tabela). O resultado é reutilizável e pode ser exportado no backup.
- **Organização:** no painel do editor, abra "Organização do documento" e coloque o nome da campanha/pasta, tags e favorito.
- **Backup:** exporte/importa JSON (inclui imagens e modelos próprios). Importação aceita também a lista de documentos v2.

Os documentos usam IndexedDB, com migração automática do antigo `arquivo-v2` quando executado **na mesma origem**. O valor legado não é apagado. Em navegadores que bloqueiam IndexedDB, há fallback para localStorage: o app informa falha de gravação sem descartar fotos silenciosamente. Arquivos em locais/origens diferentes não compartilham armazenamento; transfira por backup. Faça backups regulares.

O PDF é um documento de uma página com raster de alta resolução, não um PDF com texto selecionável. Os modelos têm limites de tamanho para manter a exportação utilizável; textos muito longos podem exigir divisão em mais documentos.

## Organização interna

- `index.html`, `assets/interface.css`: nova interface responsiva e modo claro/escuro.
- `assets/base.css`: estilos de compatibilidade do editor anterior.
- `lib.js`: motor Canvas (renderização, efeitos e regiões clicáveis). Os IDs e ordem dos modelos legados foram mantidos.
- `catalog.js`: metadados, origem, época, busca e validação do JSON.
- `templates/legacy/`: dez arquivos originais, na ordem de carregamento histórica para preservar dependências.
- `templates/{geral,ee,ru,br}/investigacao.js`: novos modelos separados por origem e classificados por categoria.
- `templates/{ee,ru}/instituicoes.js`: 76 modelos institucionais adicionais; `templates/{ee,ru}/arquivo-historico.js`: mais 10 registros históricos.
- `symbols.js`, `assets/symbols/`: biblioteca PNG original, com busca e importação de imagens.
- [PESQUISA.md](PESQUISA.md): referências e critérios para os adereços.
- `templates/pt/`: variantes em português dos modelos da Estônia e Rússia, com os mesmos IDs e chaves de campos.
- `templates/custom.js`, `templates/realism.js`: layouts declarativos e registro de modelos próprios.
- `storage.js`: IndexedDB e migração.
- `export.js`: gerador PDF local.
- `app.js`: interface, editor, biblioteca e API de integração.

Para novos modelos programáticos, adicione um arquivo sob `templates/<origem>/` e o carregue antes de `app.js`. O registro `add({id,name,o,cat,W,H,f,draw,fx,grow})` continua compatível. Preserve IDs existentes para não romper documentos e backups.

## OpenRPG e geração assistida por IA

Consulte [INTEGRACAO.md](INTEGRACAO.md). O Arquivo expõe uma API JavaScript e um formato de backup validado. É possível usá-lo como componente do OpenRPG, gerar conteúdo por IA fora do aplicativo ou conectar o armazenamento remoto do OpenRPG. Não há backend ou chave de IA embutidos. O modo campanha do OpenRPG utiliza um adaptador isolado, com autorização no Supabase do OpenRPG.

## Testes

Para conferir as variantes de idioma sem dependências de navegador: `node tests/languages.mjs`.

Com Playwright e Chromium disponíveis (por exemplo, `npm install --no-save playwright` e `npx playwright install chromium`), execute o servidor estático e rode:

```sh
node tests/smoke.mjs
node tests/inline.mjs
```

O teste usa `ARQUIVO_URL` (padrão http://127.0.0.1:8765) e `CHROMIUM` para o caminho do executável, além de verificar o editor, busca, exportação, backup, persistência, layout móvel e renderização de todos os modelos.
