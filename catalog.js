/* Metadata kept independently from the renderers. All legacy template IDs remain stable. */
const ORIG={rg:'br',cnh:'br',bo:'br',certidao:'br',cupom:'br',comprov:'br',cheque:'br',ficha:'br',remedio:'br',laudo:'br',legal:'br',prontuario:'br',desap:'br',jornal:'br',passagem:'br',carteirinha:'br',classif:'br',cardapio:'br',listatel:'br',ponto:'br'};
for(const k in ORIG)if(TM[k])TM[k].o=ORIG[k];
// More precise categories for legacy templates; their IDs and field values are unchanged.
const LEGACY_CATEGORIES={
'Segurança e investigação':['bo','dossie','ficha','desap','etiqueta','ru_delo','ru_protokol','ru_raport','ee_protokoll','ee_toimik','ee_ylekuulamine','ee_kadunud','ee_teataja'],
'Hospitalares':['laudo','prontuario','remedio','br_receita','exame','ee_haigla','ee_retsept'],
'Registro civil':['certidao','ee_surm','ee_kirik','ee_ristimine'],
'Governo':['legal','ee_ankeet','ee_trahv'],
'Educação':['br_boletim','diploma','ru_dnevnik'],
'Comercial e financeiro':['cupom','comprov','cheque','ponto','ru_chek','ee_kviitung','ru_trud'],
'Transporte e logística':['passagem','ee_pilet','ee_talong','ru_bilet','ee_pakk','ee_soiduplaan'],
'Infraestrutura':['ee_elektriarve']
};
for(const [cat,ids] of Object.entries(LEGACY_CATEGORIES))for(const id of ids)if(TM[id])TM[id].cat=cat;
const EE_NOW=['ee_vestlus','ee_uudis','ee_grupp','ee_meil','ee_mobiilipilet','ee_isikukaart','ee_tootoend','ee_pakk','ee_trahv','ee_elektriarve','ee_soiduplaan','ee_teadaanne','ee_broneering','ee_retsept','ee_kinnisvara','ee_protokoll','ee_ajaleht','ee_pilet','ee_kiri','ee_kviitung','ee_kadunud','ee_surm','ee_kaart'];
const OL=Object.fromEntries(ORIGENS);
const epoch=t=>t.era||(t.o==='ee'?(EE_NOW.includes(t.id)?'Atual / flexível':'Histórico'):t.o==='ru'?'Histórico':'Flexível');
const tagsFor=t=>[t.id,t.name,t.cat,OL[t.o],epoch(t),...(t.tags||[]),...t.f.map(f=>f[1]),...(t.pt?.f||[]).map(f=>f[1])].join(' ');
const matches=(q,s)=>norm(q).trim().split(/\s+/).every(w=>norm(s).includes(w));
const safeColor=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const str=(x,n=20000)=>typeof x==='string'?x.slice(0,n):'';
const cleanId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
const jsonCopy=x=>JSON.parse(JSON.stringify(x));
function validateDocument(raw) {
  if(!plain(raw)||!Object.hasOwn(TM,raw.tid))throw Error('Modelo desconhecido: '+raw?.tid);
  // Pre-language backups keep their existing original artwork; new creations default to PT.
  const base=TM[raw.tid],language=base.pt&&(raw.language==='original'||(raw.language===undefined&&cleanId(raw.id)))?'original':'pt';
  const t=modelFor({...raw,language}),v={},img={},layers=[];
  const fs=fields(t);
  for(const [k,,ty,,opts] of fs) {
    const val=plain(raw.v)?raw.v[k]:undefined;
    if(ty==='i'){const s=raw.img?.[k];if(typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<=12000000)img[k]=s;continue}
    if(val===undefined||val===null)continue;
    if(ty==='t'||ty==='a')v[k]=str(val);
    else if(ty==='s'&&opts?.some(o=>o[0]===val))v[k]=val;
    else if(ty==='c'&&safeColor(val))v[k]=val;
    else if(ty==='k'&&typeof val==='boolean')v[k]=val;
    else if(ty==='n'&&Number.isFinite(val))v[k]=Math.max(opts[0],Math.min(opts[1],val));
  }
  for(const k of ['fotoX','fotoY','fotoZ'])if(Number.isFinite(raw.v?.[k]))v[k]=Math.max(k==='fotoZ'?1:-10000,Math.min(k==='fotoZ'?5:10000,raw.v[k]));
  for(const l of Array.isArray(raw.layers)?raw.layers.slice(0,200):[])if(plain(l)&&Object.hasOwn(LT,l.t))layers.push({t:l.t,...(l.t==='symbol'&&SYMBOL_MAP[l.asset]?{asset:l.asset}:{}),...(l.t==='symbol'&&typeof l.image==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l.image)&&l.image.length<4000000?{image:l.image}:{}),id:Number.isFinite(l.id)?l.id:Math.floor(Math.random()*1e6),x:Math.max(-.1,Math.min(1.1,Number(l.x)||0)),y:Math.max(-.1,Math.min(1.1,Number(l.y)||0)),s:Math.max(.3,Math.min(5,Number(l.s)||1)),r:Number.isFinite(l.r)?l.r:0,text:str(l.text,2000),...(safeColor(l.c)?{c:l.c}:{}),...(HF.includes(l.f)?{f:l.f}:{})});
  return {id:cleanId(raw.id)?raw.id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),tid:t.id,language,name:str(raw.name,160)||t.name,folder:str(raw.folder,80),tags:str(raw.tags,240),v,img,layers,at:Number.isFinite(raw.at)?raw.at:Date.now(),...(Number.isFinite(raw.seed)?{seed:raw.seed}:{}),favorite:!!raw.favorite};
}

// Keep user-written content and effects; only replace unchanged sample defaults.
function changeDocumentLanguage(doc,next){
  if(!TM[doc.tid]?.pt||!["pt","original"].includes(next)||doc.language===next)return doc;
  doc.v=doc.v||{};
  const before=modelFor(doc),after=modelFor({...doc,language:next}),target=new Map(fields(after).map(f=>[f[0],f]));
  for(const f of fields(before)){
    const [k,,ty,def,opts]=f;if(!Object.hasOwn(doc.v,k))continue;
    if(doc.v[k]===def){delete doc.v[k];continue}
    if(ty==='s'){const to=target.get(k)?.[4];if(to&&!to.some(o=>o[0]===doc.v[k])){const i=opts?.findIndex(o=>o[0]===doc.v[k]);if(i>=0&&to[i])doc.v[k]=to[i][0];else delete doc.v[k]}}
  }
  doc.language=next;return doc;
}
