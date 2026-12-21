/* Declarative templates: data only, safe to exchange in a backup or with OpenRPG.
   The same Canvas renderer is used by curated and user-created layouts. */
const CUSTOM = new Map();
const LAYOUTS={report:'Relatório',ledger:'Registro em tabela',letter:'Carta / anotação',ticket:'Etiqueta / recibo',medical:'Ficha clínica',certificate:'Certidão / declaração',card:'Cartão de personagem',digital:'Extrato digital',memo:'Memorando administrativo'};
function cleanTemplate(raw) {
  if(!plain(raw)||!cleanId(raw.id)||!raw.id.startsWith('custom_')||!str(raw.name,100).trim())throw Error('Modelo personalizado inválido');
  if(!Object.hasOwn(LAYOUTS,raw.layout))throw Error('Layout desconhecido');
  if(!Array.isArray(raw.fields)||!raw.fields.length||raw.fields.length>16)throw Error('Use de 1 a 16 campos');
  return {id:raw.id,name:str(raw.name,100),origin:Object.hasOwn(OL,raw.origin)?raw.origin:'geral',category:CATS.includes(raw.category)?raw.category:'Oficiais',layout:raw.layout,heading:str(raw.heading,120)||raw.name,subtitle:str(raw.subtitle,120),symbol:SYMBOL_MAP[raw.symbol]?raw.symbol:'',color:safeColor(raw.color)?raw.color:'#304b63',fields:raw.fields.map((f,i)=>({key:'customf'+i,label:str(f?.label,80)||'Campo '+(i+1),type:['text','paragraph','rows'].includes(f?.type)?f.type:'text',value:str(f?.value,5000)}))};
}
function layoutTemplate(config) {
  const {id,name,origin,category,layout,heading,subtitle,color}=config;
  const card=layout==='card',ticket=layout==='ticket',letter=layout==='letter',W=ticket?560:card?760:820;
  const profile=letter?'archive':config.era==='Histórico'?'typewriter':layout==='digital'?'digital':'office';
  const f=config.fields.map(x=>[x.key,x.label,x.type==='text'?'t':'a',x.value,undefined,x.type==='rows'?'Separe as colunas por ; e os registros por linha.':undefined]);
  f.unshift(['heading','Título','t',heading],['subtitle','Instituição / subtítulo','t',subtitle]);
  if(!card&&!letter)f.splice(2,0,['reference','Referência fictícia','t','SFL-0413'],['issueDate','Data de emissão (no jogo)','t',config.era==='Histórico'?'14.10.1938':'21.09.2024']);
  if(card)f.push(['foto','Imagem do personagem','i']);
  if(!card&&!ticket&&!letter)f.push(['compiler','Responsável / observação (opcional)','t','']);
  f.push(['logo','Símbolo da instituição','s',config.symbol||'',SYMBOL_OPTIONS],['color','Cor de destaque','c',color],['paperProfile','Formato visual','s',profile,PAPER_PROFILES]);
  if(letter)f.push(['font','Letra','s','Caveat',HFO],['ink','Tinta','s','#1d2f6b',INKS]);
  return {id,name,o:origin,cat:category,era:config.era,tags:config.tags,W,H:ticket?430:card?480:letter?860:1160,grow:true,
    fx:{age:letter||config.era==='Histórico'?24:0,stain:letter?12:0,fold:letter||config.era==='Histórico',tilt:letter},f,draw(c,v,r,W,H){return drawInstitutional(c,v,r,W,H,config)}};
}

function registerCustom(raw) {
  const t=cleanTemplate(raw);
  if(CUSTOM.has(t.id))return CUSTOM.get(t.id);
  CUSTOM.set(t.id,t);add(layoutTemplate(t));return t;
}
function curated(id,name,origin,category,layout,heading,subtitle,color,fields,era,tags,symbol) {
  add(layoutTemplate({id,name,origin,category,layout,heading,subtitle,color,era,tags,symbol,language:'original',fields:fields.map(([label,type,value],i)=>({key:'customf'+i,label,type,value}))}));
}

function curatedLocalized(id,name,origin,category,layout,heading,subtitle,color,fields,era,tags,symbol) {
  addLocalized(layoutTemplate({id,name,origin,category,layout,heading,subtitle,color,era,tags,symbol,language:'pt',fields:fields.map(([label,type,value],i)=>({key:'customf'+i,label,type,value}))}));
}
