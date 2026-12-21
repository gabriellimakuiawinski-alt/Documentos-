# Integração com o OpenRPG

O Arquivo é um módulo estático, sem framework. Mantenha os arquivos do repositório juntos e sirva-os em uma rota do OpenRPG (por exemplo, `/arquivo/index.html`). O parâmetro `?embed=1` reduz a navegação para uma barra compacta.

```html
<iframe id="arquivo" src="/arquivo/index.html?embed=1"
        title="Arquivo — documentos de RPG" style="width:100%;height:85vh;border:0"></iframe>
```

O acesso ao objeto JavaScript exige **mesma origem**. Para implantação em domínios distintos, use um proxy/rota de mesma origem ou implemente uma ponte de mensagens com verificação explícita de origem, autenticação e autorização. Nenhuma mensagem entre origens é aceita automaticamente.

## API pública

Após o iframe carregar, use `iframe.contentWindow.Arquivo` (ou `window.Arquivo` na própria página). Aguarde `Arquivo.ready`.

| Método | Função |
|---|---|
| `listTemplates()` | Catálogo com IDs, origens, categorias, dimensões e definições de campos |
| `listDocuments()` | Cópia dos documentos atuais |
| `create(tid, options)` | Cria e salva uma instância, retorna seus dados |
| `open(id)` | Abre documento existente no editor |
| `renderPNG(doc, scale)` | Blob PNG, escala 1–4 |
| `renderPDF(doc, scale)` | Blob PDF, escala 1–4 |
| `export()` | Objeto JSON de backup |
| `import(data)` | Importa ou atualiza documentos mais recentes; retorna contagem |
| `connectSync(adapter)` | Conecta adaptador de armazenamento fornecido pelo host |
| `disconnectSync()` | Desativa a integração remota, mantendo os dados locais |

### Criar uma pista a partir de JSON (inclusive gerado por IA)

```js
const arquivo = document.querySelector('#arquivo').contentWindow.Arquivo;
await arquivo.ready;
const catalogo = await arquivo.listTemplates();
const carta = await arquivo.create('carta', {
  name: 'Carta encontrada no farol',
  folder: 'SFL / Sessão 07',
  tags: 'farol, pista',
  seed: 82,
  v: {
    data: 'Põhjaranna, 19 de setembro de 2024',
    sauda: 'Querida irmã,',
    corpo: 'O sino tocou de novo. Não se aproxime do farol.',
    assin: 'J.',
    age: 55,
    stain: 20,
    fold: true,
    edge: 'rasgada'
  }
});
await arquivo.open(carta.id);
const imagem = await arquivo.renderPNG(carta, 3);
// Entregue o Blob ao upload de assets do OpenRPG.
```

A IA deve escolher um `tid` conhecido, consultar os campos de `listTemplates()` e gerar somente dados compatíveis (nunca código JS). Campos não preenchidos usam o padrão do modelo. Os tipos de campo são t (texto), a (texto longo), i (imagem, em doc.img), s (seleção), c (cor), k (booleano) e n (intervalo). Imagens devem ser data URLs PNG/JPEG/WebP e os efeitos pertencem ao objeto `v`. O formato de backup é `{format:"arquivo-rpg",version:3,templates:[],docs:[]}`; uma definição personalizada é declarativa, não executável.

### Armazenamento remoto opcional

O OpenRPG deve fornecer um adaptador **autenticado e restrito à campanha/usuário correto**, com:

```js
await arquivo.connectSync({
  load: async () => /* {format:'arquivo-rpg', version:3, templates:[], docs:[]} */ backend.load(),
  saveDocument: async doc => backend.upsertDocument(doc.id, doc),
  deleteDocument: async id => backend.deleteDocument(id),
  saveTemplate: async tpl => backend.upsertTemplate(tpl.id, tpl)
});
```

O adaptador faz uma importação inicial por ID e data de alteração e salva as edições seguintes. O host precisa implementar persistência, autenticação, política de campanhas, controle de conflitos entre clientes, exclusões/tombstones e eventuais atualizações em tempo real. Não é um serviço de sincronização pronto. Em falha de rede os documentos continuam locais; exporte backup ou reconecte após resolver o problema. Só conecte após obter a autorização do usuário e certificar-se de que os documentos locais pertencem à campanha escolhida, pois a conexão inicial envia os dados locais ao adaptador.

### Documentos fictícios

Os modelos de identificação, laudos e documentos oficiais são adereços de RPG, com marcas de ficção e/ou instituições inventadas; não devem ser usados como documentos reais.
