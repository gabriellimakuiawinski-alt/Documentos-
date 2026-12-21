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
| `listTemplates(language = "pt")` | Catálogo com IDs, origens, categorias, dimensões e definições de campos |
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

### Idioma da pista

Os modelos da Estônia e da Rússia podem ser criados ou renderizados com `language: 'pt'` (padrão) ou `language: 'original'`. Consulte `listTemplates('original')` para obter os valores de exemplo no idioma original; o catálogo também informa `languages` e `originalLanguage`. O campo `language` é persistido no JSON do rascunho, inclusive pelo adaptador de campanha, sem necessidade de alterar seu schema. O seletor no editor muda rótulos e valores não editados, sem traduzir o texto escrito pelo mestre. Backups antigos sem idioma mantêm a versão que já usavam. A imagem entregue aos jogadores usa o idioma escolhido no momento de publicar.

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

## Integração de campanha (v4)

Use a aba **Documentos** no OpenRPG após aplicar `schema_etapa40_documentos.sql` naquele projeto. Ambas as páginas devem estar hospedadas na mesma origem (os dois GitHub Pages da conta, em `/Open-Rpg/` e `/Documentos-/`). A URL do editor é `../Documentos-/index.html?embed=1&openrpg=1`.

Nesse modo, a base local do Arquivo **não é lida nem gravada**. O frame começa bloqueado, aguardando um adaptador. O host autentica o usuário, confere o mestre da campanha e fornece operações já limitadas ao ID da campanha. A proteção efetiva é RLS no Supabase, não o parâmetro na URL ou a interface.

```js
await iframe.contentWindow.Arquivo.ready;
await iframe.contentWindow.Arquivo.connectCampaign({
  load: () => loadPrivateCampaignBackup(),
  saveDocument: doc => savePrivateDraft(doc),
  deleteDocument: id => deletePrivateDraft(id),
  saveTemplate: tpl => savePrivateTemplate(tpl),
  publish: async (doc, pngBlob) => confirmAndPublishSnapshot(doc, pngBlob)
});
```

`connectCampaign` conecta uma vez por instância de iframe, carregando apenas os dados remotos daquela campanha. As alterações são agrupadas e salvas com atraso de 750 ms. `flushCampaign()` aguarda gravações; `campaignPending()` sinaliza alterações pendentes. O botão **Salvar rascunho** tenta sincronizar imediatamente. O botão **Disponibilizar aos jogadores** gera uma imagem da versão atual e devolve o resultado da confirmação do host. O host guarda a imagem publicada separada do JSON editável e só permite acesso à audiência selecionada.

Para trocar de campanha recrie o iframe; não reutilize o adaptador ou chame `connectSync` nesse modo. Não compartilhe credenciais do Supabase com o editor. O Arquivo independente e seus backups continuam funcionando normalmente; importação do JSON dentro do modo campanha é explícita. As alterações não sincronizadas podem ser perdidas ao fechar a página, portanto confirme o status de salvamento ou exporte o backup.
