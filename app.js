/* Arquivo — interface: galeria, meus documentos e editor */
{
let DOCS=[], CUR=null, DL=null, remoteAdapter=null, storageMode='IndexedDB';
const HOST_MODE=new URLSearchParams(location.search).get('openrpg')==='1';
let hostAdapter=null,hostTimer=null,hostFlush=null,hostDirty=new Map();
if(HOST_MODE)$('#campaign-lock').hidden=false;
function markHost(kind,id,data){if(!HOST_MODE||!hostAdapter)return;if(kind==='delete')hostDirty.delete('doc:'+id);hostDirty.set(kind+':'+id,{kind,id,data:data?jsonCopy(data):null});sync('Rascunho alterado · salvando…');clearTimeout(hostTimer);hostTimer=setTimeout(()=>flushHost().catch(()=>{}),750)}
async function flushHost(){if(!hostAdapter)throw Error('Campanha não conectada');clearTimeout(hostTimer);await pending;
  if(hostFlush){await hostFlush;if(!hostDirty.size)return}
  const job=(async()=>{while(hostDirty.size){const [key,item]=hostDirty.entries().next().value;
    if(item.kind==='doc')await hostAdapter.saveDocument(item.data);else if(item.kind==='delete')await hostAdapter.deleteDocument(item.id);else await hostAdapter.saveTemplate(item.data);
    if(hostDirty.get(key)===item)hostDirty.delete(key);
  }sync('Rascunhos salvos na campanha')})();
  hostFlush=job;try{await job}catch(e){sync('Falha na campanha · tente Salvar rascunho');throw e}finally{if(hostFlush===job)hostFlush=null}
}
if(HOST_MODE)addEventListener('beforeunload',e=>{if(hostDirty.size||hostFlush){e.preventDefault();e.returnValue=''}});

let readyResolve;const ready=new Promise(r=>readyResolve=r);
const favoriteKey='arquivo-favoritos';let FAVORITES=new Set();
try{FAVORITES=new Set(JSON.parse(localStorage.getItem(favoriteKey))||[])}catch{}
const saveFavorites=()=>{try{localStorage.setItem(favoriteKey,JSON.stringify([...FAVORITES]))}catch{}};
const NOVA={cupom:'Novo item;1;0,00',chamadas:'Desconhecido;agora;perdida',planta:'Novo cômodo;3;3',cardapio:'Novo item;0,00',certidao:'Campo: valor',transcricao:'RO: [00:00] nova fala',laudo:'região: descrição',prontuario:'00/00 — anotação',post:'usuario: comentário',classif:'TÍTULO: texto',mapa:'Novo local',terminal:'$ comando',quadro:'Novo cartão',legal:'Nome — Cargo',caderno:'- nova anotação',lista:'novo item',ru_protokol:'Вопрос: ...',ee_kirik:'46;Nimi;—;—;',ee_surm:'Rótulo: valor',br_boletim:'Disciplina;—;—;—;—;0',ponto:'16;18:00;06:00',cassete:'nova faixa',exame:'Parâmetro;—;—;—',listatel:'Sobrenome, Nome;Endereço;00-0000',calendario:'1: anotação'};
const PRESETS=[['Novo',{age:0,stain:0,blood:0,fold:false,edge:'lisa'}],['Usado',{age:20,stain:15,blood:0,fold:true,edge:'lisa'}],['Antigo',{age:50,stain:30,blood:0,fold:true,edge:'rasgada'}],['Muito antigo',{age:85,stain:45,blood:0,fold:true,edge:'rasgada'}],['Queimado',{age:60,stain:20,blood:0,edge:'queimada'}],['Molhado',{age:15,stain:30,water:95,wrinkle:35}],['Abandonado',{age:85,dirt:90,fade:55,wrinkle:65,edge:'rasgada'}],['Incêndio',{age:45,char:85,edge:'queimada',corner:'br'}],['Amassado',{age:15,wrinkle:95,fold:true}],['Cena de crime',{age:20,stain:10,blood:70}]];
const uid=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return'agora';if(s<3600)return`há ${Math.floor(s/60)} min`;if(s<86400)return`há ${Math.floor(s/3600)} h`;return new Date(t).toLocaleDateString('pt-BR')};
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));

/* ---------- persistência ---------- */
const sync=t=>{$('#sync').textContent=t;$('#mobile-sync').textContent=t};
let pending=Promise.resolve(), saveError=false;
function queueStorage(work){const job=pending.catch(()=>{}).then(work);pending=job.catch(e=>{saveError=true;sync('Falha ao salvar · exporte um backup');console.error(e)});return job;}
function persist(d,remote=true){const snapshot=jsonCopy(d);delete snapshot.fresh;if(HOST_MODE){if(remote)markHost('doc',snapshot.id,snapshot);return Promise.resolve()}sync('Salvando…');return queueStorage(async()=>{await ArquivoStorage.putDoc(snapshot);saveError=false;sync(storageMode==='IndexedDB'?'Salvo neste dispositivo':'Salvo localmente · faça backups');if(remoteAdapter&&remote)try{await remoteAdapter.saveDocument(snapshot);sync('Salvo localmente e no OpenRPG')}catch(e){sync('Salvo localmente · sincronização falhou');console.warn(e)}})}
function remove(d){DOCS=DOCS.filter(x=>x!==d);delete HIST[d.id];delete TH[thumbKey(d)];if(HOST_MODE){markHost('delete',d.id);return}queueStorage(async()=>{await ArquivoStorage.removeDoc(d.id);if(remoteAdapter)try{await remoteAdapter.deleteDocument(d.id)}catch(e){sync('Excluído localmente · sincronização falhou');console.warn(e)}})}
function touch(d,noHist){d.at=Date.now();delete d.fresh;persist(d);if(!noHist)commitSoon()}
function backup(docs=DOCS){return {format:'arquivo-rpg',version:3,templates:[...CUSTOM.values()].map(jsonCopy),docs:docs.filter(d=>!d.fresh).map(jsonCopy)}}
async function importData(raw,remote=false) {
  let count=0,skipped=0;const docs=Array.isArray(raw)?raw:raw?.docs;
  if(!Array.isArray(docs))throw Error('O JSON precisa conter docs (ou uma lista legada).');
  if(raw?.format&&raw.format!=='arquivo-rpg')throw Error('Formato de backup não reconhecido');
  for(const source of Array.isArray(raw?.templates)?raw.templates:[]){try{const clean=cleanTemplate(source);const old=CUSTOM.get(clean.id);if(old&&JSON.stringify(old)!==JSON.stringify(clean))throw Error('Modelo conflitante');const t=registerCustom(clean);await ArquivoStorage.putTemplate(t);if(HOST_MODE&&!remote)markHost('template',t.id,t);if(remoteAdapter&&!remote&&remoteAdapter.saveTemplate)await remoteAdapter.saveTemplate(t)}catch(e){skipped++;console.warn(e)}}
  for(const source of docs){try{const d=validateDocument(source);const i=DOCS.findIndex(x=>x.id===d.id);if(i>=0&&(DOCS[i].at||0)>=(d.at||0)){skipped++;continue}if(i>=0){if(CUR===DOCS[i]){skipped++;continue}DOCS[i]=d}else DOCS.push(d);await persist(d,!remote);count++}catch(e){skipped++;console.warn(e)}}
  return {count,skipped};
}
/* ---------- desfazer / refazer ---------- */
const HIST={};const snap=d=>({v:JSON.parse(JSON.stringify(d.v||{})),layers:JSON.parse(JSON.stringify(d.layers||[])),seed:d.seed,img:{...(d.img||{})},language:d.language});const sig=s=>JSON.stringify([s.v,s.layers,s.seed,s.img,s.language]);
let ct;function commitSoon(){clearTimeout(ct);ct=setTimeout(commit,350)}
function commit(){if(!CUR)return;const h=HIST[CUR.id]||(HIST[CUR.id]={st:[],i:-1}),s=snap(CUR);if(h.i>=0&&sig(h.st[h.i])===sig(s))return;h.st=h.st.slice(0,h.i+1);h.st.push(s);if(h.st.length>80)h.st.shift();h.i=h.st.length-1;undoState()}
function applySnap(s){CUR.v=JSON.parse(JSON.stringify(s.v));CUR.layers=JSON.parse(JSON.stringify(s.layers));CUR.seed=s.seed;CUR.language=s.language;CUR.img={...s.img};touch(CUR,true);closeEd();form();render();undoState()}
function undo(){const h=HIST[CUR&&CUR.id];if(!h||h.i<=0)return;clearTimeout(ct);h.i--;applySnap(h.st[h.i])}
function redo(){const h=HIST[CUR&&CUR.id];if(!h||h.i>=h.st.length-1)return;h.i++;applySnap(h.st[h.i])}
function undoState(){const h=HIST[CUR&&CUR.id];$('#undo').disabled=!h||h.i<=0;$('#redo').disabled=!h||h.i>=h.st.length-1}

/* ---------- miniaturas ---------- */
const TH={};let thq=[],thBusy=false;
const thumbKey=d=>d.id?d.id+':'+d.at:'tpl-'+d.tid+':'+(d.language||'pt');
function want(img,d){const k=thumbKey(d);img.dataset.k=k;if(TH[k]){img.src=TH[k];img.classList.add('in');return}thq.push({img,d,k});if(!thBusy)pump()}
function pump(){thBusy=true;const j=thq.shift();if(!j){thBusy=false;return}if(!TH[j.k]){try{const t=TM[j.d.tid],o=build(j.d,Math.min(.4,320/(t.W+60)),false);TH[j.k]=o.toDataURL('image/png');if(Object.keys(TH).length>260)delete TH[Object.keys(TH)[0]]}catch(e){}}if(j.img.dataset.k===j.k&&TH[j.k]){j.img.src=TH[j.k];j.img.classList.add('in')}setTimeout(pump,0)}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);if(e.target._doc)want(e.target,e.target._doc)}},{rootMargin:'400px'});
const lazy=(img,d)=>{img._doc=d;io.observe(img)};

/* ---------- vistas ---------- */
const selectOptions=(el,options)=>{const prev=el.value;el.innerHTML=options.map(([key,label])=>`<option value="${esc(key)}">${esc(label)}</option>`).join('');if(options.some(([k])=>k===prev))el.value=prev;};
const origins=()=>[['','Todos os países'],...ORIGENS];
const categories=()=>[['','Todos os tipos'],...CATS.map(c=>[c,c])];
function refreshFilters(){for(const id of ['#orif','#doc-origin'])selectOptions($(id),origins());for(const id of ['#catf','#doc-cat'])selectOptions($(id),categories());selectOptions($('#doc-folder'),[['','Todas as pastas'],['__none','Sem pasta'],...[...new Set(DOCS.map(d=>d.folder).filter(Boolean))].sort().map(f=>[f,f])]);}
function templateCard(t){return `<article class="template-card"><button class="template-open" type="button" data-t="${esc(t.id)}"><span class="th"><img alt="" loading="lazy"></span><span class="template-info"><b>${esc(t.name)}</b><small>${esc(OL[t.o])} · ${esc(t.cat)}</small></span></button><button class="star" type="button" data-star="${esc(t.id)}" aria-label="Favoritar ${esc(t.name)}" aria-pressed="${FAVORITES.has(t.id)}">${FAVORITES.has(t.id)?'★':'☆'}</button></article>`}
function cards(ts){return `<div class="grid">${ts.map(templateCard).join('')}</div>`}

function show(v){for(const s of document.querySelectorAll('.view'))s.hidden=s.id!=='v-'+v;document.body.dataset.view=v;$('#breadcrumb').textContent=v==='ed'?'Biblioteca / Editor':v==='meus'?'Biblioteca / Meus documentos':'Biblioteca / Modelos';$('#tab-criar').setAttribute('aria-current',v==='criar'?'page':'false');$('#tab-meus').setAttribute('aria-current',v==='meus'?'page':'false');$('#cnt').textContent=DOCS.filter(d=>!d.fresh).length||'';window.scrollTo(0,0)}
function viewCriar(){show('criar');refreshFilters();$('#tcount').textContent=T.length;
  const rec=DOCS.filter(d=>!d.fresh).sort((a,b)=>b.at-a.at).slice(0,3);$('#recent').hidden=!rec.length;
  $('#rgrid').innerHTML=rec.map(d=>`<a class="mini" href="#d-${esc(d.id)}"><span class="th"><img alt=""></span><span><b>${esc(d.name)}</b><small>${esc(TM[d.tid].name)} · ${ago(d.at)}</small></span></a>`).join('');
  [...$('#rgrid').querySelectorAll('img')].forEach((im,i)=>lazy(im,rec[i]));gridT();
}
function gridT(){
  const q=$('#q').value,ori=$('#orif').value,cat=$('#catf').value,era=$('#era-filter').value,group=$('#group-by').value;
  const list=T.filter(t=>(!ori||t.o===ori)&&(!cat||t.cat===cat)&&(!era||epoch(t)===era)&&(!$('#only-favorites').checked||FAVORITES.has(t.id))&&(!$('#only-custom').checked||CUSTOM.has(t.id))&&matches(q,tagsFor(t)));
  const sort=ts=>ts.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));$('#model-result').textContent=`${list.length} de ${T.length} modelos`;
  const groups=group==='country'?ORIGENS.map(([k,l])=>[l,list.filter(t=>t.o===k)]):group==='category'?CATS.map(k=>[k,list.filter(t=>t.cat===k)]):[['Resultados',list]];
  $('#tgrid').innerHTML=groups.filter(([,ts])=>ts.length).map(([label,ts])=>`<section class="group-section"><div class="group-head"><h2>${esc(label)}</h2><span>${ts.length} modelos</span></div>${group==='country'&&!cat?CATS.map(k=>{const sub=sort(ts.filter(t=>t.cat===k));return sub.length?`<h3 class="group-subhead">${esc(k)}</h3>${cards(sub)}`:''}).join(''):cards(sort(ts))}</section>`).join('')||'<p class="empty">Nenhum modelo encontrado. Tente outro termo ou limpe os filtros.</p>';
  for(const b of $('#tgrid').querySelectorAll('.template-open'))lazy(b.querySelector('img'),{tid:b.dataset.t,v:{},img:{}});
}
function viewMeus(reset=true){if(reset)show('meus');refreshFilters();const q=$('#q2').value,ori=$('#doc-origin').value,cat=$('#doc-cat').value,folder=$('#doc-folder').value;
  const list=DOCS.filter(d=>!d.fresh&&(!ori||TM[d.tid].o===ori)&&(!cat||TM[d.tid].cat===cat)&&(!folder||(folder==='__none'?!d.folder:d.folder===folder))&&(!$('#doc-favorites').checked||d.favorite)&&matches(q,[d.name,d.folder,d.tags,tagsFor(TM[d.tid]),...Object.values(d.v||{}).filter(x=>typeof x==='string'),...fields(modelFor(d)).filter(f=>['a','t'].includes(f[2])).map(f=>d.v?.[f[0]]??f[3]),...(d.layers||[]).map(l=>l.text)].join(' ')));
  const sort=$('#doc-sort').value;list.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt-BR'):sort==='type'?TM[a.tid].cat.localeCompare(TM[b.tid].cat,'pt-BR')||a.name.localeCompare(b.name,'pt-BR'):b.at-a.at);
  $('#doc-result').textContent=`${list.length} documento(s) · ${DOCS.filter(d=>!d.fresh).length} no arquivo`;
  $('#mgrid').innerHTML=list.length?list.map(d=>`<article class="card doc" data-id="${esc(d.id)}"><a href="#d-${esc(d.id)}" class="th" aria-label="Abrir ${esc(d.name)}"><img alt=""></a><button class="star" type="button" data-a="fav" aria-label="Favoritar documento" aria-pressed="${!!d.favorite}">${d.favorite?'★':'☆'}</button><input class="nm" value="${esc(d.name)}" aria-label="Nome do documento"><small class="doc-meta">${esc(OL[TM[d.tid].o])} · ${esc(TM[d.tid].name)} · ${ago(d.at)}</small><small class="doc-tags">${esc(d.folder||'Sem pasta')}${d.tags?' · '+esc(d.tags):''}</small><div class="ca"><button type="button" class="b sm" data-a="open">Editar</button><button type="button" class="b sm" data-a="dup">Duplicar</button><button type="button" class="b sm" data-a="del">Apagar</button></div></article>`).join(''):'<div class="empty"><p>Nenhum documento encontrado.</p><a class="b main" href="#criar">Ver modelos</a></div>';
  for(const a of $('#mgrid').querySelectorAll('.doc'))lazy(a.querySelector('img'),DOCS.find(d=>d.id===a.dataset.id));
}
/* ---------- editor: formulário em abas ---------- */
const cv=$('#cv'),desk=$('.desk'),hl=$('#hl'),edw=$('#edw'),ed=$('#ed'),bar=$('.edbar'),marks=$('#edit-marks'),editLabel=$('#edit-status');let EK=null,EM=false,TAB='conteudo',activeHit=null,emptyHits=new Map();
function field(f,v){const[k,l,ty,,ex,hint]=f,id='f-'+k,h=hint?`<small>${esc(hint)}</small>`:'';
  if(ty==='h')return'';
  if(ty==='k')return`<label class="chk"><input type="checkbox" id="${id}" data-k="${k}" ${v[k]?'checked':''}>${esc(l)}</label>`;
  if(ty==='a')return`<label class="fld"><span>${esc(l)}</span><textarea id="${id}" data-k="${k}" rows="5">${esc(v[k])}</textarea>${h}</label>`;
  if(ty==='s')return`<label class="fld"><span>${esc(l)}</span><select id="${id}" data-k="${k}">${ex.map(([a,b])=>`<option value="${esc(a)}" ${a===v[k]?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(ty==='c')return`<label class="fld row2"><span>${esc(l)}</span><input type="color" id="${id}" data-k="${k}" value="${esc(v[k])}"></label>`;
  if(ty==='n')return`<label class="fld"><span>${esc(l)} <output id="o-${k}">${v[k]}</output></span><input type="range" id="${id}" data-k="${k}" min="${ex[0]}" max="${ex[1]}" value="${v[k]}"></label>`;
  if(ty==='i'){const has=(CUR.img||{})[k];return`<div class="fld"><span>${esc(l)}</span><div class="imgrow">${has?`<img src="${has}" alt="">`:'<i>Sem foto</i>'}<label class="b sm">Escolher foto<input type="file" accept="image/*" id="${id}" data-k="${k}" data-img="1"></label>${has?`<button type="button" class="b sm" data-rmimg="${k}">Remover</button>`:''}</div><small>Arraste a foto no documento para enquadrar. Toque nela para zoom.</small></div>`}
  return`<label class="fld"><span>${esc(l)}</span><input type="text" id="${id}" data-k="${k}" value="${esc(v[k])}">${h}</label>`}
function switchLanguage(next){
  if(!TM[CUR.tid].pt||!['pt','original'].includes(next)||CUR.language===next)return;
  closeEd();clearTimeout(ct);commit();
  emptyHits.clear();changeDocumentLanguage(CUR,next);touch(CUR);form();render();clearTimeout(ct);commit();
}
function form(){const expanded=$('.field-list')?.open;const t=modelFor(CUR),v=vals(CUR),fs=t.f,fx=FX(t.fx||{}).filter(f=>f[2]!=='h');$('#ttype').textContent=t.cat+' · '+t.name;
  const cont=fs.filter(f=>'tai'.includes(f[2])),est=[...fs.filter(f=>!'tai'.includes(f[2])),...fx.filter(f=>f[0]==='fontOverride')];
  const language=TM[CUR.tid].pt?`<label class="fld document-language"><span>Idioma do documento</span><select id="doc-language"><option value="pt" ${CUR.language!=='original'?'selected':''}>Português (tradução)</option><option value="original" ${CUR.language==='original'?'selected':''}>Original · ${t.o==='ee'?'Estoniano':'Russo'}</option></select><small>Altera os rótulos e textos de exemplo. Suas edições são mantidas.</small></label>`:'';
  $('#p-conteudo').innerHTML=language+'<p class="note">Edite diretamente no papel. Para campos vazios ou dados que não aparecem no documento, use a lista abaixo.</p><details class="field-list"'+(expanded?' open':'')+'><summary>Todos os campos do modelo</summary>'+ (cont.map(f=>field(f,v)).join('')||'<p class="note">Este modelo não tem textos.</p>')+'</details>';
  $('#doc-language')?.addEventListener('change',e=>switchLanguage(e.target.value));
  $('#p-estilo').innerHTML=(est.map(f=>field(f,v)).join('')||'<p class="note">Este modelo não tem opções de estilo.</p>')+`<div class="fld"><span>Variação aleatória</span><button type="button" class="b sm" id="rnd2">Sortear manchas, rasgos e inclinação</button></div>`;
  $('#p-efeitos').innerHTML=`<div class="presets">${PRESETS.map(([n],i)=>`<button type="button" class="chip" data-preset="${i}">${n}</button>`).join('')}</div>`+fx.filter(f=>f[0]!=='fontOverride').map(f=>field(f,v)).join('');
  extras();showTab(TAB)}
let symbolQuery='',symbolOrigin='all';
function symbolResults(){const el=$('#symbol-list');if(!el)return;const list=SYMBOLS.filter(x=>(symbolOrigin==='all'||x.origin===symbolOrigin)&&matches(symbolQuery,x.title+' '+x.kind+' '+OL[x.origin]));el.innerHTML=list.map(x=>`<div class="symbol-card"><button type="button" data-symbol="${x.id}" title="Inserir ${esc(x.title)}"><img src="${x.file}" alt=""><span>${esc(x.title)}</span></button><a href="${x.file}" download="${x.id}.png">Baixar PNG</a></div>`).join('')||'<p class="note">Nenhum símbolo encontrado.</p>'}
function extras(){const L=CUR.layers||[];$('#p-extras').innerHTML=`<p class="note">Toque para adicionar no documento. Depois arraste para mover; toque no elemento para girar, mudar tamanho, cor ou texto.</p><div class="pal">${Object.entries(LT).filter(([k])=>k!=='symbol').map(([k,n])=>`<button type="button" class="pb" data-add="${k}"><canvas data-prev="${k}" width="72" height="56"></canvas><span>${n}</span></button>`).join('')}</div><div class="symbol-picker"><div class="symbol-head"><h4>Símbolos PNG</h4><label class="b sm symbol-upload">Importar PNG<input type="file" id="symbol-upload" accept="image/png,image/webp,image/jpeg"></label></div><div class="symbol-filter"><input type="search" id="symbol-q" value="${esc(symbolQuery)}" placeholder="Buscar instituição" aria-label="Buscar símbolo"><select id="symbol-country" aria-label="País do símbolo"><option value="all">Todos</option>${ORIGENS.map(([k,n])=>`<option value="${k}" ${k===symbolOrigin?'selected':''}>${esc(n)}</option>`).join('')}</select></div><div id="symbol-list" class="symbol-list"></div></div>`+
  (L.length?`<h4>No documento (${L.length})</h4><ul class="ll">${L.map((l,i)=>`<li><span>${esc(SYMBOL_MAP[l.asset]?.title||LT[l.t]||l.t)}${l.text?' · '+esc(String(l.text).slice(0,22)):''}</span><button type="button" class="b sm" data-lsel="${i}">Editar</button><button type="button" class="b sm" data-ldel="${i}">Apagar</button></li>`).join('')}</ul>`:'');
  symbolResults();for(const cc of $('#p-extras').querySelectorAll('canvas[data-prev]')){const x=cc.getContext('2d'),t=cc.dataset.prev;x.fillStyle='#f3efe4';x.fillRect(0,0,72,56);x.save();x.translate(36,28);x.scale(.26,.26);const fake={layers:[{t,x:0,y:0,r:0,s:1,text:LTXT[t]||'',id:3}]};x.translate(0,0);drawLayers(x,fake,1,1);x.restore()}}
function showTab(t){TAB=t;for(const b of document.querySelectorAll('.tabs2 button'))b.setAttribute('aria-selected',b.dataset.tab===t);for(const p of document.querySelectorAll('.pane'))p.hidden=p.id!=='p-'+t}
function openEditor(d){if(CUR&&CUR!==d){clearTimeout(ct);commit()}if(CUR&&CUR!==d&&CUR.fresh)remove(CUR);if(CUR!==d)emptyHits.clear();CUR=d;d.layers=d.layers||[];closeEd();show('ed');$('#nm').value=d.name;$('#doc-folder-edit').value=d.folder||'';$('#doc-tags-edit').value=d.tags||'';$('#doc-fav-edit').checked=!!d.favorite;$('#folder-suggestions').innerHTML=[...new Set(DOCS.map(x=>x.folder).filter(Boolean))].map(f=>`<option value="${esc(f)}"></option>`).join('');form();render();if(!HIST[d.id]){HIST[d.id]={st:[snap(d)],i:0}}undoState()}
let tm,raf=0;const sched=()=>{clearTimeout(tm);tm=setTimeout(render,70)};const fast=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
function render(){if(!CUR)return;const o=build(CUR,1,true);cv.width=o.width;cv.height=o.height;cv.getContext('2d').drawImage(o,0,0);applyZoom();const S=+$('#sc').value;$('#msg').textContent=`Exporta em ${Math.round(o.width*S)} × ${Math.round(o.height*S)} px`;if(EK&&!drag){const h=LAST.find(x=>x.k===EK)||activeHit;if(h){activeHit=h;posEd(h);place(hl,h);drawMarks()}}}
onImg=()=>{for(const k in TH)if(!k.startsWith('tpl-'))delete TH[k];if(CUR)render();if(!$('#v-meus').hidden)viewMeus(false);if(!$('#v-criar').hidden){const rec=DOCS.filter(d=>!d.fresh).sort((a,b)=>b.at-a.at).slice(0,3);[...$('#rgrid').querySelectorAll('img')].forEach((im,i)=>rec[i]&&want(im,rec[i]))}};

/* ---------- valores de campos e linhas ---------- */
function setRaw(k,val){CUR.v[k]=val;const fe=$('#f-'+k);if(fe&&fe.value!==val)fe.value=val;touch(CUR)}
const KP=k=>{const m=String(k).match(/^(\w+)#(\d+)(?:@(t|c(\d+)))?$/);return m&&m[1]!=='L'?{f:m[1],i:+m[2],t:m[3]==='t',cell:m[4]===undefined?null:+m[4]}:null};
const LI=k=>{const m=String(k).match(/^L#(\d+)$/);return m?+m[1]:-1};
const isChat=p=>p&&modelFor(CUR).lp?.[p.f]?.chat;
function getV(k){const li=LI(k);if(li>=0)return(CUR.layers[li]||{}).text||'';const p=KP(k),v=vals(CUR);if(!p)return v[k];const raw=rows(v[p.f])[p.i]||'';if(p.cell!==null)return (raw.split(';')[p.cell]||'').trim();if(isChat(p)){const o=pm(raw);return p.t?o.tm:o.text}return raw}
function setV(k,val){if(!val&&activeHit)emptyHits.set(k,{...activeHit});else emptyHits.delete(k);const li=LI(k);if(li>=0){CUR.layers[li].text=val;touch(CUR);return}const p=KP(k);if(!p)return setRaw(k,val);const L=rows(vals(CUR)[p.f]);if(p.cell!==null){const cells=(L[p.i]||'').split(';');while(cells.length<=p.cell)cells.push('');cells[p.cell]=val.replace(/[;\r\n]/g,' ');L[p.i]=cells.join(';')}else if(isChat(p)){const o=pm(L[p.i]||'');if(p.t)o.tm=val.replace(/[^\d:]/g,'').slice(0,5);else o.text=val.replace(/\n/g,' ');L[p.i]=um(o)}else L[p.i]=val.replace(/\n/g,' ');setRaw(p.f,L.join('\n'))}

/* ---------- barra de edição sobre o documento ---------- */
function at(e){const r=cv.getBoundingClientRect(),s=cv.width/r.width,x=(e.clientX-r.left)*s,y=(e.clientY-r.top)*s,tl=8*s;for(const t of[0,tl]){let b=null,bl=false;for(const h of [...LAST,...[...emptyHits.values()].filter(h=>!LAST.some(q=>q.k===h.k))]){if(!(x>=h.x-t&&x<=h.x+h.w+t&&y>=h.y-t&&y<=h.y+h.h+t))continue;const isL=h.k.startsWith('L#');if(!b||(isL&&!bl)||(isL===bl&&h.w*h.h<b.w*b.h)){b=h;bl=isL}}if(b)return b}if(activeHit&&EK&&x>=activeHit.x-tl&&x<=activeHit.x+activeHit.w+tl&&y>=activeHit.y-tl&&y<=activeHit.y+activeHit.h+tl)return activeHit;return null}
function geometry(){const r=cv.getBoundingClientRect(),d=desk.getBoundingClientRect();return {x:r.left-d.left+desk.scrollLeft,y:r.top-d.top+desk.scrollTop,s:r.width/cv.width}}
function place(el,h){const g=geometry();el.style.left=(g.x+h.x*g.s-2)+'px';el.style.top=(g.y+h.y*g.s-2)+'px';el.style.width=Math.max(6,h.w*g.s+4)+'px';el.style.height=Math.max(9,h.h*g.s+4)+'px'}
const meas=document.createElement('canvas').getContext('2d');
// Draw caret/selection over the very same glyphs that the paper renderer painted.
// The native textarea receives keyboard/IME/clipboard input but never obscures the paper.
function mappedRuns(){
  if(!EK||ed.hidden)return[];
  const value=ed.value,lower=value.toLocaleLowerCase(),out=[];let next=0;
  for(const run of LASTTEXT.filter(x=>x.k===EK)){
    const shown=run.s,sl=shown.toLocaleLowerCase();let start=lower.indexOf(sl,next),shift=0,length=shown.length;
    if(!shown.length){start=Math.min(next,value.length);length=0}
    else if(start<0){const exact=sl.indexOf(lower);if(lower&&exact>=0){start=0;shift=exact;length=value.length}else{start=lower.indexOf(sl);if(start<0)continue}}
    next=Math.max(next,start+length);out.push({...run,start,end:start+length,shift})
  }
  return out
}
function glyph(run,index,dy=0){meas.font=run.font;const local=run.shift+Math.max(0,Math.min(run.end-run.start,index-run.start));const w=meas.measureText(run.s.slice(0,local)).width*run.squash;return run.M.transformPoint({x:run.left+w,y:run.y+dy})}
function candidateAt(x,y){const runs=mappedRuns();let best=null;for(const run of runs){for(let i=run.start;i<=run.end;i++){const p=glyph(run,i,-run.asc*.4),score=(p.x-x)**2+(p.y-y)**2;if(!best||score<best.score)best={index:i,score}}}return best?.index??ed.value.length}
function lineMark(a,b,thickness,kind){const g=geometry(),el=document.createElement('div'),dx=(b.x-a.x)*g.s,dy=(b.y-a.y)*g.s;el.className='edit-mark '+kind;el.style.left=(g.x+a.x*g.s)+'px';el.style.top=(g.y+a.y*g.s)+'px';el.style.width=Math.max(1.4,Math.hypot(dx,dy))+'px';el.style.height=thickness+'px';el.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';marks.append(el)}
function drawMarks(){
  marks.replaceChildren();if(!EK||ed.hidden)return;
  const h=activeHit,start=ed.selectionStart,end=ed.selectionEnd,runs=mappedRuns(),g=geometry();
  if(start!==end){for(const run of runs){const lo=Math.max(start,run.start),hi=Math.min(end,run.end);if(hi<=lo)continue;lineMark(glyph(run,lo,-run.asc),glyph(run,hi,-run.asc),Math.max(7,(run.asc+run.desc)*Math.hypot(run.M.c,run.M.d)*g.s),'selection')}return}
  const run=runs.find(r=>start>=r.start&&start<=r.end)||runs.reduce((best,r)=>!best||Math.abs(start-r.end)<Math.abs(start-best.end)?r:best,null);
  if(run){lineMark(glyph(run,start,-run.asc),glyph(run,start,run.desc),1.7,'caret')}
  else if(h){lineMark({x:h.x+3,y:h.y+3},{x:h.x+3,y:h.y+Math.max(12,h.h-3)},1.7,'caret')}
}
function posEd(h){const g=geometry();edw.style.left=(g.x+h.x*g.s)+'px';edw.style.top=(g.y+h.y*g.s)+'px';edw.style.width=Math.max(20,h.w*g.s)+'px';edw.style.height=Math.max(18,h.h*g.s)+'px'}
function closeEd(){if(EK){clearTimeout(ct);commit()}if(document.activeElement===ed)ed.blur();EK=null;activeHit=null;edw.hidden=true;hl.hidden=true;hl.classList.remove('sel');marks.replaceChildren();bar.hidden=true;editLabel.hidden=false;editLabel.textContent='Toque ou clique no texto do papel para editar.'}
const B=(op,l,cls='')=>`<button type="button" data-op="${op}" class="${cls}">${l}</button>`;
function openEd(h,event){const t=modelFor(CUR),v=vals(CUR),p=KP(h.k),li=LI(h.k);let label,btns='',txtOn=true;EM=false;
  if(li>=0){const L=CUR.layers[li];if(!L)return;label=LT[L.t]||'Elemento';txtOn=['nota','carimbo','postit'].includes(L.t);EM=L.t!=='carimbo';btns=B('rl','↺','ic')+B('rr','↻','ic')+B('sm','−','ic')+B('sp','+','ic')+(LCOL[L.t]?B('lc','Cor'):'')+(L.t==='nota'?B('lf','Letra'):'')+B('ldup','Duplicar')+B('ldel','Apagar')}
  else if(h.k==='foto'){label='Foto';txtOn=false;const has=(CUR.img||{}).foto;btns=B('pf','Trocar foto')+(has?B('pz-','−','ic')+B('pz+','+','ic')+B('pc','Centralizar')+B('prm','Remover'):'')}
  else if(p){const lp=(t.lp||{})[p.f]||{};if(isChat(p)){const o=pm(rows(v[p.f])[p.i]||'');label=p.t?'Hora':o.sep?'Separador':o.pre==='>'?'Mensagem enviada':'Mensagem recebida';if(!p.t&&!o.sep)btns+=B('side','Trocar lado')}
    else {label=p.cell!==null?(h.label||'Coluna '+(p.cell+1))+' · linha '+(p.i+1):(lp.label||'Linha')+' '+(p.i+1);if(p.cell===null&&rows(v[p.f])[p.i]?.includes(';')){txtOn=false;btns+=B('fields','Editar dados')}}if(!p.t)btns+=B('add','+ Linha')+B('del','Excluir linha')}
  else{const f=fields(t).find(x=>x[0]===h.k);if(!f)return;label=f[1];EM=f[2]==='a'}
  if(EK!==h.k){if(EK){clearTimeout(ct);commit()}EK=h.k;ed.value=txtOn?getV(h.k)??'':''}
  activeHit=h;bar.innerHTML=`<span id="edl">${esc(label)}</span>${btns}${txtOn?B('select','Selecionar')+B('clear','Limpar'):''}${B('ok','✓','ok')}`;bar.hidden=false;editLabel.hidden=true;ed.hidden=!txtOn;ed.setAttribute('aria-label',label);place(hl,h);hl.classList.add('sel');hl.hidden=false;edw.hidden=false;posEd(h);
  if(txtOn){ed.focus({preventScroll:true});const r=cv.getBoundingClientRect(),scale=cv.width/r.width,i=event?candidateAt((event.clientX-r.left)*scale,(event.clientY-r.top)*scale):ed.value.length;ed.setSelectionRange(i,i)}drawMarks();if(innerWidth<721)requestAnimationFrame(keepTextVisible)
}
function reopen(k){render();const h=LAST.find(x=>x.k===k);if(h)openEd(h);else closeEd()}
function lineOp(op){const p=KP(EK);if(!p)return;const L=rows(vals(CUR)[p.f]),n=p.i;if(op==='side'&&isChat(p)){const o=pm(L[n]||'');if(!o.sep){o.pre=o.pre==='>'?'<':'>';L[n]=um(o)}}
  if(op==='add'){if(p.cell!==null){const cells=rows(vals(CUR)[p.f])[n].split(';');L.splice(n+1,0,Array(Math.max(cells.length,p.cell+1,2)).fill('').join(';'))}else if(isChat(p)){const o=pm(L[n]||'');L.splice(n+1,0,um({pre:o.sep?'<':o.pre,tm:o.tm,text:'nova mensagem'}))}else L.splice(n+1,0,(CUR.language!=='original'&&CUR.tid==='ru_protokol'?'Pergunta: ...':CUR.language!=='original'&&CUR.tid==='ee_kirik'?'46;Nome;—;—;':NOVA[CUR.tid])||'novo item')}if(op==='del')L.splice(n,1);emptyHits.clear();
  setRaw(p.f,L.join('\n'));closeEd();render();if(op==='del')return;const row=p.f+'#'+(op==='add'?n+1:n),h=LAST.find(x=>x.k===row+(p.cell!==null?'@c'+p.cell:''))||LAST.find(x=>x.k===row||x.k.startsWith(row+'@c'));if(h){openEd(h);if(op==='add'&&!ed.hidden){ed.select();drawMarks()}}}
function layerOp(op){const i=LI(EK),L=CUR.layers[i];if(!L)return;if(op==='rl')L.r=(L.r||0)-.12;if(op==='rr')L.r=(L.r||0)+.12;if(op==='sm')L.s=clamp(.3,5,(L.s||1)/1.15);if(op==='sp')L.s=clamp(.3,5,(L.s||1)*1.15);
  if(op==='lc'){const cs=LCOL[L.t];L.c=cs[(cs.indexOf(L.c||cs[0])+1)%cs.length]}if(op==='lf'){const fs=HF;L.f=fs[(fs.indexOf(L.f||'Caveat')+1)%fs.length]}
  if(op==='ldup'){const n={...L,id:Math.floor(Math.random()*1e6),x:clamp(.05,.95,L.x+.04),y:clamp(.05,.95,L.y+.04)};CUR.layers.push(n);touch(CUR);extras();reopen('L#'+(CUR.layers.length-1));return}
  if(op==='ldel'){CUR.layers.splice(i,1);touch(CUR);closeEd();extras();render();return}touch(CUR);reopen(EK)}
function fotoOp(op){const v=CUR.v;if(op==='pf'){closeEd();const fi=$('#f-foto');if(fi)fi.click();return}if(op==='pz+')v.fotoZ=clamp(1,5,(v.fotoZ||1)*1.15);if(op==='pz-')v.fotoZ=clamp(1,5,(v.fotoZ||1)/1.15);if(op==='pc'){v.fotoX=0;v.fotoY=0}if(op==='prm'){delete CUR.img.foto;form()}touch(CUR);reopen('foto')}
bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
bar.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b)return;const op=b.dataset.op;if(op==='ok')return closeEd();if(op==='select'){ed.focus({preventScroll:true});ed.select();drawMarks();return}if(op==='clear'){if(ed.hidden)return;ed.value='';setV(EK,'');ed.focus({preventScroll:true});render();return}if(op==='fields'){const f=KP(EK)?.f;closeEd();showTab('conteudo');$('.field-list').open=true;$('#f-'+f)?.focus();return}if(['side','add','del'].includes(op))return lineOp(op);if(op[0]==='p')return fotoOp(op);return layerOp(op)});

/* ---------- arrastar elementos e enquadrar foto ---------- */
let drag=null,noClick=false,textDrag=null;
cv.addEventListener('pointerdown',e=>{const h=at(e);if(!h)return;if(e.pointerType==='mouse'&&h.k===EK&&!ed.hidden&&LI(h.k)<0){const r=cv.getBoundingClientRect(),s=cv.width/r.width;const i=candidateAt((e.clientX-r.left)*s,(e.clientY-r.top)*s);textDrag={i,x:e.clientX,y:e.clientY,moved:false};cv.setPointerCapture(e.pointerId);ed.focus({preventScroll:true});ed.setSelectionRange(i,i);drawMarks();return}const li=LI(h.k);if(li<0&&!(h.k==='foto'&&(CUR.img||{}).foto))return;const L=CUR.layers[li];drag={k:h.k,li,x0:e.clientX,y0:e.clientY,moved:false,ox:li>=0?L.x:(CUR.v.fotoX||0),oy:li>=0?L.y:(CUR.v.fotoY||0)};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(textDrag){if(Math.hypot(e.clientX-textDrag.x,e.clientY-textDrag.y)>3)textDrag.moved=true;const r=cv.getBoundingClientRect(),s=cv.width/r.width,i=candidateAt((e.clientX-r.left)*s,(e.clientY-r.top)*s);ed.setSelectionRange(Math.min(textDrag.i,i),Math.max(textDrag.i,i),i<textDrag.i?'backward':'forward');drawMarks();return}if(!drag){const h=at(e);cv.style.cursor=h?(h.k.startsWith('L#')||(h.k==='foto'&&(CUR.img||{}).foto)?'move':h.k==='foto'?'pointer':'text'):'default';if(EK)return;if(h){place(hl,h);hl.hidden=false}else hl.hidden=true;return}
  const r=cv.getBoundingClientRect(),s=cv.width/r.width,dx=(e.clientX-drag.x0)*s,dy=(e.clientY-drag.y0)*s;if(!drag.moved&&Math.hypot(dx,dy)<5)return;if(!drag.moved){drag.moved=true;closeEd()}
  if(drag.li>=0){const L=CUR.layers[drag.li],t=TM[CUR.tid],W=LASTO?LASTO.W:t.W,H=LASTO?LASTO.H:t.H;L.x=clamp(-.1,1.1,drag.ox+dx/W);L.y=clamp(-.1,1.1,drag.oy+dy/H)}else{CUR.v.fotoX=drag.ox+dx;CUR.v.fotoY=drag.oy+dy}fast()});
cv.addEventListener('pointerup',()=>{if(textDrag){noClick=textDrag.moved;textDrag=null;return}if(drag&&drag.moved){noClick=true;touch(CUR);const k=drag.k;drag=null;render();const h=LAST.find(x=>x.k===k);if(h)openEd(h);return}drag=null});
cv.addEventListener('pointercancel',()=>{textDrag=null;if(drag?.moved){touch(CUR);render()}drag=null;noClick=false});
cv.addEventListener('mouseleave',()=>{if(!EK)hl.hidden=true});
cv.addEventListener('click',e=>{if(noClick){noClick=false;return}const h=at(e);if(!h){closeEd();return}if(h.k==='foto'&&!(CUR.img||{}).foto){closeEd();const fi=$('#f-foto');if(fi)fi.click();return}openEd(h,e)});
ed.addEventListener('input',()=>{if(!EK)return;const p=KP(EK);if(p?.cell!==null&&p?.cell!==undefined){const clean=ed.value.replace(/[;\r\n]/g,' ');if(clean!==ed.value){const i=ed.selectionStart;ed.value=clean;ed.setSelectionRange(i,i)}}setV(EK,ed.value);fast();drawMarks()});
cv.addEventListener('dblclick',()=>{if(!EK||ed.hidden)return;let a=ed.selectionStart,b=a;while(a>0&&!/\s/.test(ed.value[a-1]))a--;while(b<ed.value.length&&!/\s/.test(ed.value[b]))b++;ed.setSelectionRange(a,b);drawMarks()});
for(const event of ['select','keyup','click','focus'])ed.addEventListener(event,drawMarks);
document.addEventListener('selectionchange',()=>{if(document.activeElement===ed)drawMarks()});
ed.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closeEd();return}
  if(e.key==='Tab'){const opts=LAST.filter(h=>{const p=KP(h.k);return p?p.cell!==null||!LAST.some(x=>x.k.startsWith(h.k+'@c')):LI(h.k)<0&&h.k!=='foto'}),i=opts.findIndex(h=>h.k===EK),next=opts[i+(e.shiftKey?-1:1)];if(next){e.preventDefault();closeEd();openEd(next);ed.select();drawMarks()}return}
  if(e.key==='Enter'&&(!EM||e.ctrlKey||e.metaKey)){e.preventDefault();closeEd()}
});
document.addEventListener('pointerdown',e=>{if(EK&&!edw.contains(e.target)&&!bar.contains(e.target)&&e.target!==cv)closeEd()});
function keepTextVisible(){
  if(!activeHit||ed.hidden||document.activeElement!==ed)return;
  const vv=window.visualViewport,top=vv?.offsetTop||0,bottom=top+(vv?.height||innerHeight);
  // A zoomed sheet scrolls independently; keep the cell inside that viewport.
  if(desk.classList.contains('zoomed')){
    const d=desk.getBoundingClientRect(),r=hl.getBoundingClientRect(),pad=12;
    if(r.left<d.left+pad)desk.scrollLeft+=r.left-d.left-pad;else if(r.right>d.right-pad)desk.scrollLeft+=r.right-d.right+pad;
    if(r.top<d.top+pad)desk.scrollTop+=r.top-d.top-pad;else if(r.bottom>d.bottom-pad)desk.scrollTop+=r.bottom-d.bottom+pad;
  }
  const r=hl.getBoundingClientRect();if(r.bottom>bottom-26)window.scrollBy(0,r.bottom-bottom+32);else if(r.top<top+16)window.scrollBy(0,r.top-top-24)
}
window.addEventListener('resize',()=>{if(!CUR)return;applyZoom();if(EK&&activeHit){place(hl,activeHit);posEd(activeHit);drawMarks()}});
window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(keepTextVisible));
desk.addEventListener('scroll',()=>{if(EK&&activeHit){place(hl,activeHit);posEd(activeHit);drawMarks()}});

document.addEventListener('keydown',e=>{if(!CUR||$('#v-ed').hidden)return;const typing=/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');if((e.ctrlKey||e.metaKey)&&!typing&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if((e.ctrlKey||e.metaKey)&&!typing&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}else if(!typing&&(e.key==='Delete'||e.key==='Backspace')&&LI(EK||'')>=0){e.preventDefault();layerOp('ldel')}});

/* ---------- painel ---------- */
$('#ptabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)showTab(b.dataset.tab)});
const panel=$('.panel');
panel.addEventListener('input',e=>{const el=e.target;if(el.id==='symbol-q'){symbolQuery=el.value;symbolResults();return}if(el.id==='symbol-country'){symbolOrigin=el.value;symbolResults();return}const k=el.dataset.k;if(!k||el.dataset.img)return;CUR.v[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;if(el.type==='range')$('#o-'+k).textContent=el.value;touch(CUR);if(k==='fontOverride')document.fonts.load('20px '+JSON.stringify(el.value||'Arial'),'Aa Привет õäöü').then(()=>render()).catch(()=>{});sched()});
function insertSymbol(data){CUR.layers.push({id:Math.floor(Math.random()*1e6),t:'symbol',x:.5,y:.35,r:0,s:1,...data});touch(CUR);extras();reopen('L#'+(CUR.layers.length-1))}
panel.addEventListener('change',e=>{const el=e.target;if(el.id==='symbol-upload'){const f=el.files[0];if(!f)return;const doc=CUR,u=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{const c=document.createElement('canvas'),z=Math.min(1,800/Math.max(im.width,im.height));c.width=Math.ceil(im.width*z);c.height=Math.ceil(im.height*z);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const src=c.toDataURL('image/png');if(src.length>=4000000){$('#msg').textContent='Imagem muito grande.';return}if(CUR===doc)insertSymbol({image:src})}finally{URL.revokeObjectURL(u)}};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;return}if(!el.dataset.img||!el.files[0])return;const doc=CUR,k=el.dataset.k,file=el.files[0],url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{try{const m=Math.min(1,1800/Math.max(im.width,im.height)),cc=document.createElement('canvas');cc.width=Math.max(1,Math.round(im.width*m));cc.height=Math.max(1,Math.round(im.height*m));cc.getContext('2d').drawImage(im,0,0,cc.width,cc.height);if(!DOCS.includes(doc))return;doc.img=doc.img||{};doc.img[k]=cc.toDataURL('image/jpeg',.9);doc.v.fotoX=doc.v.fotoY=0;doc.v.fotoZ=1;touch(doc,doc!==CUR);if(CUR===doc){form();render()}}finally{URL.revokeObjectURL(url)}};im.onerror=()=>{URL.revokeObjectURL(url);$('#msg').textContent='Imagem inválida ou não suportada.'};im.src=url});
panel.addEventListener('click',e=>{const t=e.target;let b;
  if(b=t.closest('[data-rmimg]')){delete CUR.img[b.dataset.rmimg];touch(CUR);form();render()}
  else if(b=t.closest('[data-preset]')){Object.assign(CUR.v,{age:0,stain:0,blood:0,water:0,wrinkle:0,dirt:0,fade:0,char:0,corner:'none',fold:false,edge:'lisa'},PRESETS[+b.dataset.preset][1]);touch(CUR);form();render()}
  else if(b=t.closest('[data-symbol]')){insertSymbol({asset:b.dataset.symbol});if(innerWidth<960)$('.desk').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(b=t.closest('[data-add]')){const ty=b.dataset.add;CUR.layers.push({id:Math.floor(Math.random()*1e6),t:ty,x:.5,y:.35+Math.random()*.2,r:(Math.random()-.5)*.3,s:1,text:LTXT[ty]||''});touch(CUR);extras();reopen('L#'+(CUR.layers.length-1));if(innerWidth<960)$('.desk').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(b=t.closest('[data-ldel]')){CUR.layers.splice(+b.dataset.ldel,1);touch(CUR);extras();closeEd();render()}
  else if(b=t.closest('[data-lsel]')){reopen('L#'+b.dataset.lsel);if(innerWidth<960)$('.desk').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(t.id==='rnd2'){CUR.seed=Math.floor(Math.random()*1e6);touch(CUR);render()}});
$('#nm').addEventListener('input',e=>{CUR.name=e.target.value||TM[CUR.tid].name;touch(CUR,true)});
$('#undo').addEventListener('click',undo);$('#redo').addEventListener('click',redo);
$('#rst').addEventListener('click',()=>{if(!confirm('Restaurar os campos, fotos e efeitos deste documento?'))return;emptyHits.clear();CUR.v={};CUR.img={};CUR.layers=[];delete CUR.seed;touch(CUR);form();render()});
$('#dupe').addEventListener('click',()=>{const d=JSON.parse(JSON.stringify(CUR));d.id=uid();d.name=CUR.name+' (cópia)';d.at=Date.now();delete d.fresh;DOCS.push(d);persist(d);location.hash='#d-'+d.id});
let ZOOM=0;
function applyZoom(){desk.classList.toggle('zoomed',!!ZOOM);cv.style.width=ZOOM?Math.round(cv.width*ZOOM)+'px':'';cv.style.height=ZOOM?Math.round(cv.height*ZOOM)+'px':'';$('#zoom-value').textContent=ZOOM?Math.round(ZOOM*100)+'%':'Ajustar';$('#zoom').textContent=ZOOM?'Ajustar':'100%'}
function changeZoom(z){ZOOM=z;applyZoom();if(activeHit&&EK){place(hl,activeHit);posEd(activeHit);drawMarks()}}
$('#zoom').addEventListener('click',()=>changeZoom(ZOOM?0:1));
$('#zoom-in').addEventListener('click',()=>changeZoom(Math.min(3,(ZOOM||cv.getBoundingClientRect().width/cv.width)*1.3)));
$('#zoom-out').addEventListener('click',()=>changeZoom(ZOOM<=.35?0:Math.max(.2,(ZOOM||cv.getBoundingClientRect().width/cv.width)/1.3)));

$('#sc').addEventListener('change',render);
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'documento';
async function ensureImages(doc){await Promise.all([...Object.values(doc.img||{}),...(doc.layers||[]).filter(l=>l.t==='symbol').map(l=>SYMBOL_MAP[l.asset]?.file||l.image).filter(Boolean),...(SYMBOL_MAP[vals(doc).logo]?[SYMBOL_MAP[vals(doc).logo].file]:[])].map(async src=>{if(!IMGC[src]){const im=new Image();IMGC[src]=im;im.src=src;}const im=IMGC[src];try{await im.decode();if(!im.naturalWidth)throw Error('Imagem vazia')}catch(e){delete IMGC[src];throw Error('Imagem não pôde ser carregada')}}));if(doc.v?.fontOverride)await document.fonts.load('20px '+JSON.stringify(doc.v.fontOverride),'Aa Привет õäöü');await document.fonts.ready}
async function renderCanvas(doc,scale){await ensureImages(doc);return build(doc,scale,false)}
const toBlob=async(doc=CUR,scale=+$('#sc').value)=>{const canvas=await renderCanvas(doc,scale);return new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('Falha ao gerar PNG')),'image/png'))};
$('#dl').addEventListener('click',async()=>{if(!DL)return;const doc=jsonCopy(CUR);$('#msg').textContent='Gerando imagem…';try{await DL.save({filename:slug(doc.name)+'.png',data:await toBlob(doc)});$('#msg').textContent='Imagem pronta.'}catch(e){$('#msg').textContent='Não foi possível gerar o PNG. Tente uma resolução menor.'}});
$('#pdf').addEventListener('click',async()=>{const doc=jsonCopy(CUR);$('#msg').textContent='Gerando PDF…';try{await DL.save({filename:slug(doc.name)+'.pdf',data:await canvasPDF(await renderCanvas(doc,+$('#sc').value))});$('#msg').textContent='PDF pronto.'}catch(e){$('#msg').textContent='Falha na exportação PDF. Tente uma resolução menor.'}});
$('#cp').addEventListener('click',async()=>{try{const b=toBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);$('#msg').textContent='Imagem copiada.'}catch(e){$('#msg').textContent='Cópia indisponível. Use Baixar PNG.'}});
$('#json-one').addEventListener('click',()=>DL.save({filename:slug(CUR.name)+'.json',data:JSON.stringify(backup([CUR]),null,2)}));
for(const [id,key] of [['#doc-folder-edit','folder'],['#doc-tags-edit','tags'],['#doc-fav-edit','favorite']])$(id).addEventListener('input',e=>{CUR[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;touch(CUR,true)});
/* ---------- listas ---------- */
for(const id of ['#catf','#orif','#era-filter','#group-by','#only-favorites','#only-custom'])$(id).addEventListener('change',gridT);
$('#clear-models').addEventListener('click',()=>{for(const x of ['#q','#orif','#catf','#era-filter'])$(x).value='';$('#only-favorites').checked=$('#only-custom').checked=false;$('#group-by').value='country';gridT()});
$('#q').addEventListener('input',gridT);$('#q2').addEventListener('input',()=>viewMeus(false));
for(const id of ['#doc-origin','#doc-cat','#doc-folder','#doc-sort','#doc-favorites'])$(id).addEventListener('change',()=>viewMeus(false));
$('#clear-docs').addEventListener('click',()=>{for(const x of ['#q2','#doc-origin','#doc-cat','#doc-folder'])$(x).value='';$('#doc-favorites').checked=false;$('#doc-sort').value='recent';viewMeus(false)});
function createDoc(tid,options={}){const t=TM[tid];if(!t)throw Error('Modelo desconhecido');const n=DOCS.filter(d=>d.tid===tid).length;const d=validateDocument({seed:CUSTOM.has(tid)?91:undefined,...options,language:options.language==='original'?'original':'pt',id:uid(),tid,name:options.name||t.name+(n?' '+(n+1):''),at:Date.now()});DOCS.push(d);persist(d);return d}
$('#tgrid').addEventListener('click',e=>{const star=e.target.closest('[data-star]');if(star){const id=star.dataset.star;if(FAVORITES.has(id))FAVORITES.delete(id);else FAVORITES.add(id);saveFavorites();gridT();return}const b=e.target.closest('[data-t]');if(!b)return;const d=createDoc(b.dataset.t);location.hash='#d-'+d.id});
$('#mgrid').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const d=DOCS.find(x=>x.id===b.closest('.doc').dataset.id);if(!d)return;
  if(b.dataset.a==='open')location.hash='#d-'+d.id;
  if(b.dataset.a==='fav'){d.favorite=!d.favorite;touch(d,true);viewMeus(false)}
  if(b.dataset.a==='dup'){const n=createDoc(d.tid,{...d,name:d.name+' (cópia)'});location.hash='#d-'+n.id}
  if(b.dataset.a==='del'){if(b.dataset.armed){remove(d);viewMeus(false)}else{b.dataset.armed=1;b.textContent='Confirmar';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Apagar';b.classList.remove('warn')}},3500)}}});
$('#mgrid').addEventListener('input',e=>{const i=e.target.closest('.nm');if(!i)return;const d=DOCS.find(x=>x.id===i.closest('.doc').dataset.id);if(d){d.name=i.value||TM[d.tid].name;touch(d,true)}});
$('#exp').addEventListener('click',async()=>{try{await DL.save({filename:'arquivo-backup.json',data:JSON.stringify(backup(),null,2)});$('#bmsg').textContent='Backup exportado.'}catch(e){$('#bmsg').textContent='Não foi possível exportar o backup.'}});
$('#imp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const result=await importData(JSON.parse(await f.text()));$('#bmsg').textContent=`${result.count} importado(s), ${result.skipped} ignorado(s) (duplicados, antigos ou inválidos).`;viewMeus(false)}catch(err){$('#bmsg').textContent='Backup inválido: '+err.message}e.target.value=''});
/* ---------- rotas ---------- */
function route(){const h=location.hash.slice(1);if(h.startsWith('d-')){const d=DOCS.find(x=>x.id===h.slice(2));if(d)return openEditor(d)}if(CUR){clearTimeout(ct);commit()}if(CUR&&CUR.fresh)remove(CUR);CUR=null;closeEd();if(h==='meus')viewMeus();else viewCriar()}
window.addEventListener('hashchange',()=>ready.then(route));
DL={save:async({filename,data})=>{const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}};
$('#dl').hidden=false;$('#exp').hidden=false;
try{document.documentElement.dataset.theme=localStorage.getItem('arquivo-theme')||'dark'}catch{}
$('#theme').addEventListener('click',()=>{const theme=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=theme;try{localStorage.setItem('arquivo-theme',theme)}catch{}});
if(new URLSearchParams(location.search).get('embed')==='1')document.body.classList.add('embedded');
/* ---------- editor visual de modelos ---------- */
const dialog=$('#custom-dialog'),builder=$('#custom-form'),customFields=$('#custom-fields');
function addBuilderField(label='Novo campo',type='text',value=''){if(customFields.children.length>=16)return;const el=document.createElement('div');el.className='builder-field';el.innerHTML=`<div class="builder-row"><label class="fld"><span>Rótulo</span><input class="cf-label" required maxlength="80" value="${esc(label)}"></label><label class="fld"><span>Formato</span><select class="cf-type"><option value="text">Texto curto</option><option value="paragraph">Parágrafo</option><option value="rows">Tabela (;)</option></select></label><button type="button" class="b sm cf-remove" aria-label="Remover campo">×</button></div><label class="fld"><span>Valor inicial</span><textarea class="cf-value" rows="2" maxlength="5000">${esc(value)}</textarea></label>`;customFields.append(el);el.querySelector('.cf-type').value=type}
function draftTemplate(id){return cleanTemplate({id,name:$('#custom-name').value,origin:$('#custom-origin').value,category:$('#custom-cat').value,layout:$('#custom-layout').value,heading:$('#custom-heading').value,subtitle:$('#custom-subtitle').value,color:$('#custom-color').value,symbol:$('#custom-symbol').value,fields:[...customFields.children].map(el=>({label:el.querySelector('.cf-label').value,type:el.querySelector('.cf-type').value,value:el.querySelector('.cf-value').value}))})}
let previewTimer;function preview(){clearTimeout(previewTimer);previewTimer=setTimeout(()=>{const id='custom_preview';try{const d=draftTemplate(id);TM[id]=layoutTemplate(d);const o=build({tid:id,v:{},img:{},layers:[],seed:91},.55,false),c=$('#custom-canvas');c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0);$('#custom-status').textContent=''}catch(e){$('#custom-status').textContent=e.message}finally{delete TM[id]}},100)}
$('#custom-open').addEventListener('click',()=>{selectOptions($('#custom-origin'),ORIGENS);selectOptions($('#custom-cat'),CATS.map(c=>[c,c]));selectOptions($('#custom-layout'),Object.entries(LAYOUTS));selectOptions($('#custom-symbol'),SYMBOL_OPTIONS);$('#custom-origin').value='geral';$('#custom-cat').value='Oficiais';if(!customFields.children.length){addBuilderField('Referência','text','Caso 0413');addBuilderField('Descrição','paragraph','Escreva sua pista aqui.')}dialog.showModal();preview()});
$('#custom-close').addEventListener('click',()=>dialog.close());
$('#custom-add').addEventListener('click',()=>{addBuilderField();preview()});
customFields.addEventListener('click',e=>{if(e.target.closest('.cf-remove')&&customFields.children.length>1){e.target.closest('.builder-field').remove();preview()}});
builder.addEventListener('input',preview);builder.addEventListener('change',preview);
builder.addEventListener('submit',async e=>{e.preventDefault();try{const def=draftTemplate('custom_'+uid());await ArquivoStorage.putTemplate(def);registerCustom(def);if(HOST_MODE)markHost('template',def.id,def);if(remoteAdapter?.saveTemplate)try{await remoteAdapter.saveTemplate(def)}catch(err){sync('Modelo salvo localmente · sincronização falhou')}dialog.close();location.hash='#criar';viewCriar();$('#only-custom').checked=true;$('#only-favorites').checked=false;for(const k of ['#q','#orif','#catf','#era-filter'])$(k).value='';gridT()}catch(err){$('#custom-status').textContent=err.message}});
/* ---------- API pública: sem credenciais nem backend obrigatório ---------- */
window.Arquivo=Object.freeze({
  ready,
  async listTemplates(language='pt'){await ready;return T.map(base=>{const t=modelFor({tid:base.id,language});return {id:t.id,name:language==='original'?(base.originalName||base.name):base.name,origin:t.o,category:t.cat,era:epoch(base),width:t.W,height:t.H,languages:base.pt?['pt','original']:['pt'],originalLanguage:base.pt?(t.o==='ee'?'et':'ru'):null,fields:fields(t).filter(f=>f[2]!=='h').map(([key,label,type,defaultValue,options])=>({key,label,type,defaultValue,options}))}})},
  async listDocuments(){await ready;return jsonCopy(DOCS)},
  async create(tid,options={}){await ready;if(HOST_MODE&&!hostAdapter)throw Error('Campanha não conectada');const d=createDoc(tid,options);await pending;if(saveError)throw Error('Documento não persistido; exporte um backup');return jsonCopy(d)},
  async open(id){await ready;if(!DOCS.some(d=>d.id===id))throw Error('Documento não encontrado');location.hash='#d-'+id},
  async renderPNG(doc,scale=3){await ready;return toBlob(validateDocument(doc),Math.max(1,Math.min(4,Number(scale)||3)))},
  async renderPDF(doc,scale=3){await ready;return canvasPDF(await renderCanvas(validateDocument(doc),Math.max(1,Math.min(4,Number(scale)||3))))},
  async export(){await ready;return backup()},
  async import(raw){await ready;if(HOST_MODE&&!hostAdapter)throw Error('Campanha não conectada');const result=await importData(raw);route();return result},
  async connectSync(adapter){await ready;if(HOST_MODE)throw Error('Use connectCampaign no modo campanha');if(!adapter||!['load','saveDocument','deleteDocument','saveTemplate'].every(k=>typeof adapter[k]==='function'))throw Error('Adaptador incompleto');await pending;const state=await adapter.load();await importData(state,true);remoteAdapter=adapter;for(const t of CUSTOM.values())await adapter.saveTemplate(jsonCopy(t));for(const d of DOCS)await adapter.saveDocument(jsonCopy(d));sync('Arquivo local · OpenRPG conectado');route()},
  async connectCampaign(adapter){await ready;if(!HOST_MODE||window.parent===window)throw Error('Abra pelo OpenRPG');if(hostAdapter)throw Error('Já conectado a uma campanha');if(!adapter||!['load','saveDocument','deleteDocument','saveTemplate','publish'].every(k=>typeof adapter[k]==='function'))throw Error('Adaptador de campanha incompleto');const state=await adapter.load();await importData(state,true);hostAdapter=adapter;$('#campaign-lock').hidden=true;$('#campaign-save').hidden=false;$('#campaign-publish').hidden=false;sync('Rascunhos da campanha');route()},
  async flushCampaign(){if(!HOST_MODE)throw Error('Não está em uma campanha');return flushHost()},
  campaignPending(){return HOST_MODE&&(!!hostDirty.size||!!hostFlush)},
  disconnectSync(){remoteAdapter=null;sync('Salvo neste dispositivo')}
});
$('#campaign-save').addEventListener('click',async()=>{try{await flushHost();$('#msg').textContent='Rascunho salvo na campanha.'}catch(e){$('#msg').textContent=e.message||'Falha ao salvar rascunho.'}});
$('#campaign-publish').addEventListener('click',async()=>{if(!CUR||!hostAdapter)return;const b=$('#campaign-publish');b.disabled=true;try{const doc=jsonCopy(CUR);await flushHost();const png=await toBlob(doc,2);const shared=await hostAdapter.publish(doc,png);$('#msg').textContent=shared?'Documento disponibilizado aos jogadores.':'Publicação cancelada; rascunho preservado.'}catch(e){$('#msg').textContent=e.message||'Não foi possível preparar a publicação.'}finally{b.disabled=false}});
const FL=[...new Set([...DOC_FONTS,...HF].map(f=>'20px '+JSON.stringify(f))),'36px Caveat','22px "Homemade Apple"','40px "Reenie Beanie"','24px "Nothing You Could Do"','19px "Rock Salt"','26px "Permanent Marker"','34px "Marck Script"','32px Neucha','20px "Special Elite"','700 20px "Courier Prime"','400 20px "Courier Prime"','italic 700 20px "Old Standard TT"','400 20px "Old Standard TT"','italic 400 20px "Old Standard TT"','900 40px "Playfair Display"','400 30px "Playfair Display"','400 20px Roboto','700 20px Roboto','800 20px Archivo','600 20px Archivo','400 20px Archivo','900 20px Archivo','700 20px "Archivo Narrow"','400 21px "IM Fell English"','40px "Great Vibes"','600 20px Cinzel','700 20px Cinzel','26px VT323','400 20px "PT Serif"','700 20px "PT Serif"','400 20px "PT Sans"','700 20px "PT Sans"','400 20px "PT Mono"','700 20px Oswald','400 20px Oswald','40px Rye','40px UnifrakturMaguntia','Привет 20px "PT Serif"'];
(async()=>{try{const state=await ArquivoStorage.init();storageMode=state.mode;for(const raw of state.templates||[])try{registerCustom(raw)}catch(e){console.warn(e)}DOCS=(state.docs||[]).filter(d=>d&&TM[d.tid]&&cleanId(d.id)).map(validateDocument);await Promise.all(SYMBOLS.map(x=>{const im=IMGC[x.file]||new Image();IMGC[x.file]=im;im.src=x.file;return im.decode().catch(()=>{})}));await Promise.all(FL.map(f=>document.fonts.load(f.includes('Привет')?'20px "PT Serif"':f,'Aa Привет õäöü').catch(()=>{})));sync(HOST_MODE?'Aguardando campanha':storageMode==='IndexedDB'?'Salvo neste dispositivo':'Modo local · faça backups');route();readyResolve()}catch(e){sync('Falha ao abrir o arquivo');console.error(e);readyResolve()}})();
}
