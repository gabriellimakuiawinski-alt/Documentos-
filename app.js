/* Arquivo — interface: galeria, meus documentos e editor */
{
const ORIG={rg:'br',cnh:'br',bo:'br',certidao:'br',cupom:'br',comprov:'br',cheque:'br',ficha:'br',remedio:'br',laudo:'br',legal:'br',prontuario:'br',desap:'br',jornal:'br',passagem:'br',carteirinha:'br',classif:'br',cardapio:'br',listatel:'br',ponto:'br'};
for(const k in ORIG)if(TM[k])TM[k].o=ORIG[k];
const EE_NOW=['ee_vestlus','ee_uudis','ee_grupp','ee_meil','ee_mobiilipilet','ee_isikukaart','ee_tootoend','ee_pakk','ee_trahv','ee_elektriarve','ee_soiduplaan','ee_teadaanne','ee_broneering','ee_retsept','ee_kinnisvara','ee_protokoll','ee_ajaleht','ee_pilet','ee_kiri','ee_kviitung','ee_kadunud','ee_surm','ee_kaart'];
const OL={geral:'Geral',br:'Brasil',ru:'Rússia',ee:'Estônia'};
const KEY='arquivo-v2';let DOCS=[];let CUR=null;let DL=null,COL=null;
const NOVA={cupom:'Novo item;1;0,00',chamadas:'Desconhecido;agora;perdida',planta:'Novo cômodo;3;3',cardapio:'Novo item;0,00',certidao:'Campo: valor',transcricao:'RO: [00:00] nova fala',laudo:'região: descrição',prontuario:'00/00 — anotação',post:'usuario: comentário',classif:'TÍTULO: texto',mapa:'Novo local',terminal:'$ comando',quadro:'Novo cartão',legal:'Nome — Cargo',caderno:'- nova anotação',lista:'novo item',ru_protokol:'Вопрос: ...',ee_kirik:'46;Nimi;—;—;',ee_surm:'Rótulo: valor',br_boletim:'Disciplina;—;—;—;—;0',ponto:'16;18:00;06:00',cassete:'nova faixa',exame:'Parâmetro;—;—;—',listatel:'Sobrenome, Nome;Endereço;00-0000',calendario:'1: anotação'};
const PRESETS=[['Novo',{age:0,stain:0,blood:0,fold:false,edge:'lisa'}],['Usado',{age:20,stain:15,blood:0,fold:true,edge:'lisa'}],['Antigo',{age:50,stain:30,blood:0,fold:true,edge:'rasgada'}],['Muito antigo',{age:85,stain:45,blood:0,fold:true,edge:'rasgada'}],['Queimado',{age:60,stain:20,blood:0,edge:'queimada'}],['Molhado',{age:35,stain:90,blood:0,fold:false}],['Cena de crime',{age:20,stain:10,blood:70}]];
const uid=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return'agora';if(s<3600)return`há ${Math.floor(s/60)} min`;if(s<86400)return`há ${Math.floor(s/3600)} h`;return new Date(t).toLocaleDateString('pt-BR')};
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));

/* ---------- persistência ---------- */
try{DOCS=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){DOCS=[]}
DOCS=DOCS.filter(d=>TM[d.tid]);
let st;function saveLocal(){clearTimeout(st);st=setTimeout(()=>{const list=DOCS.filter(d=>!d.fresh);try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){try{localStorage.setItem(KEY,JSON.stringify(list.map(d=>({...d,img:{}}))))}catch(e2){}}},400)}
const PT={},Q={};function push(d){if(!COL||d.fresh)return;clearTimeout(PT[d.id]);sync('Salvando…');PT[d.id]=setTimeout(()=>{const body=JSON.parse(JSON.stringify(d));Q[d.id]=(Q[d.id]||Promise.resolve()).then(()=>COL.doc(d.id).set(body)).then(()=>sync('Salvo na sua conta')).catch(e=>sync(e&&e.code==='quota_exceeded'?'Espaço da conta cheio; salvo só neste navegador':'Salvo neste navegador'))},1200)}
function remove(d){DOCS=DOCS.filter(x=>x!==d);saveLocal();if(COL)COL.doc(d.id).delete().catch(()=>{})}
function touch(d,noHist){d.at=Date.now();d.fresh=false;saveLocal();push(d);if(!noHist)commitSoon()}
const sync=t=>{$('#sync').textContent=t};sync('Salvo neste navegador');

/* ---------- desfazer / refazer ---------- */
const HIST={};const snap=d=>({v:JSON.parse(JSON.stringify(d.v||{})),layers:JSON.parse(JSON.stringify(d.layers||[])),seed:d.seed,img:{...(d.img||{})}});const sig=s=>JSON.stringify([s.v,s.layers,s.seed,Object.keys(s.img).map(k=>k+s.img[k].length)]);
let ct;function commitSoon(){clearTimeout(ct);ct=setTimeout(commit,350)}
function commit(){if(!CUR)return;const h=HIST[CUR.id]||(HIST[CUR.id]={st:[],i:-1}),s=snap(CUR);if(h.i>=0&&sig(h.st[h.i])===sig(s))return;h.st=h.st.slice(0,h.i+1);h.st.push(s);if(h.st.length>80)h.st.shift();h.i=h.st.length-1;undoState()}
function applySnap(s){CUR.v=JSON.parse(JSON.stringify(s.v));CUR.layers=JSON.parse(JSON.stringify(s.layers));CUR.seed=s.seed;CUR.img={...s.img};touch(CUR,true);closeEd();form();render();undoState()}
function undo(){const h=HIST[CUR&&CUR.id];if(!h||h.i<=0)return;clearTimeout(ct);h.i--;applySnap(h.st[h.i])}
function redo(){const h=HIST[CUR&&CUR.id];if(!h||h.i>=h.st.length-1)return;h.i++;applySnap(h.st[h.i])}
function undoState(){const h=HIST[CUR&&CUR.id];$('#undo').disabled=!h||h.i<=0;$('#redo').disabled=!h||h.i>=h.st.length-1}

/* ---------- miniaturas ---------- */
const TH={};let thq=[],thBusy=false;
const thumbKey=d=>d.id?d.id+':'+d.at:'tpl-'+d.tid;
function want(img,d){const k=thumbKey(d);img.dataset.k=k;if(TH[k]){img.src=TH[k];return}thq.push({img,d,k});if(!thBusy)pump()}
function pump(){thBusy=true;const j=thq.shift();if(!j){thBusy=false;return}if(!TH[j.k]){try{const t=TM[j.d.tid],o=build(j.d,Math.min(.4,320/(t.W+60)),false);TH[j.k]=o.toDataURL('image/png')}catch(e){}}if(j.img.dataset.k===j.k&&TH[j.k]){j.img.src=TH[j.k];j.img.classList.add('in')}setTimeout(pump,0)}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);if(e.target._doc)want(e.target,e.target._doc)}},{rootMargin:'400px'});
const lazy=(img,d)=>{img._doc=d;io.observe(img)};

/* ---------- vistas ---------- */
let CAT='Todos',ORI='todas';
function show(v){for(const s of document.querySelectorAll('.view'))s.hidden=s.id!=='v-'+v;document.body.dataset.view=v;$('#tab-criar').setAttribute('aria-current',v==='criar'?'page':'false');$('#tab-meus').setAttribute('aria-current',v==='meus'?'page':'false');$('#cnt').textContent=DOCS.filter(d=>!d.fresh).length||'';window.scrollTo(0,0)}
function viewCriar(){show('criar');$('#tcount').textContent=T.length;
  const rec=DOCS.filter(d=>!d.fresh).sort((a,b)=>b.at-a.at).slice(0,4);$('#recent').hidden=!rec.length;$('#rgrid').innerHTML=rec.map(d=>`<a class="mini" href="#d-${d.id}"><span class="th"><img alt=""></span><span><b>${esc(d.name)}</b><small>${esc(TM[d.tid].name)} · ${ago(d.at)}</small></span></a>`).join('');
  [...$('#rgrid').querySelectorAll('img')].forEach((im,i)=>lazy(im,rec[i]));
  $('#orif').innerHTML=[['todas','Todas as origens'],...ORIGENS].map(([k,l])=>`<button type="button" class="chip" data-o="${k}" aria-pressed="${k===ORI}">${l} <span>${k==='todas'?T.length:T.filter(t=>t.o===k).length}</span></button>`).join('');
  $('#catf').innerHTML=['Todos',...CATS].map(c=>`<button type="button" class="chip" data-c="${c}" aria-pressed="${c===CAT}">${c}</button>`).join('');gridT()}
function gridT(){const q=norm($('#q').value.trim());const list=T.filter(t=>(CAT==='Todos'||t.cat===CAT)&&(ORI==='todas'||t.o===ORI)&&(!q||norm(t.name+' '+t.cat+' '+OL[t.o]).includes(q)));
  const feat=CAT==='Todos'&&!q&&ORI==='todas',groups=q?[[`${list.length} modelo${list.length===1?'':'s'} encontrados`,list]]:feat?[['Estônia · hoje',list.filter(t=>t.o==='ee'&&EE_NOW.includes(t.id))],['Estônia · história (1900–1991)',list.filter(t=>t.o==='ee'&&!EE_NOW.includes(t.id))],['Rússia / URSS',list.filter(t=>t.o==='ru')],...CATS.map(c=>[c+' · Brasil e geral',list.filter(t=>t.cat===c&&t.o!=='ee'&&t.o!=='ru')])]:(CAT==='Todos'?CATS.map(c=>[c,list.filter(t=>t.cat===c)]):[[CAT,list]]);
  $('#tgrid').innerHTML=groups.map(([g,ts])=>ts.length?`<section><h2 class="gh">${esc(g)} <span>${ts.length}</span></h2><div class="grid">${ts.map(t=>`<button type="button" class="card" data-t="${t.id}"><span class="th">${t.o!=='geral'?`<i class="ob">${OL[t.o]}</i>`:''}<img alt=""></span><b>${esc(t.name)}</b></button>`).join('')}</div></section>`:'').join('')||'<p class="empty">Nenhum modelo com esse filtro.</p>';
  for(const b of $('#tgrid').querySelectorAll('.card'))lazy(b.querySelector('img'),{tid:b.dataset.t,v:{},img:{}})}
function viewMeus(){show('meus');const q=norm($('#q2').value.trim()),list=DOCS.filter(d=>!d.fresh&&(!q||norm(d.name+' '+TM[d.tid].name).includes(q))).sort((a,b)=>b.at-a.at);
  $('#mgrid').innerHTML=list.length?list.map(d=>`<article class="card doc" data-id="${d.id}"><a href="#d-${d.id}" class="th"><img alt=""></a><input class="nm" value="${esc(d.name)}" aria-label="Nome do documento"><small>${esc(TM[d.tid].name)} · ${ago(d.at)}</small><div class="ca"><button type="button" class="b sm" data-a="dup">Duplicar</button><button type="button" class="b sm" data-a="del">Apagar</button></div></article>`).join('')
   :`<div class="empty"><p>${q?'Nada encontrado.':'Nenhum documento ainda. Escolha um modelo; ele é salvo sozinho enquanto você edita.'}</p><a class="b main" href="#criar">Ver modelos</a></div>`;
  for(const a of $('#mgrid').querySelectorAll('.doc'))lazy(a.querySelector('img'),DOCS.find(d=>d.id===a.dataset.id))}

/* ---------- editor: formulário em abas ---------- */
const cv=$('#cv'),desk=$('.desk'),hl=$('#hl'),edw=$('#edw'),ed=$('#ed'),bar=$('.edbar');let EK=null,EM=false,TAB='conteudo';
function field(f,v){const[k,l,ty,,ex,hint]=f,id='f-'+k,h=hint?`<small>${esc(hint)}</small>`:'';
  if(ty==='h')return'';
  if(ty==='k')return`<label class="chk"><input type="checkbox" id="${id}" data-k="${k}" ${v[k]?'checked':''}>${l}</label>`;
  if(ty==='a')return`<label class="fld"><span>${l}</span><textarea id="${id}" data-k="${k}" rows="5">${esc(v[k])}</textarea>${h}</label>`;
  if(ty==='s')return`<label class="fld"><span>${l}</span><select id="${id}" data-k="${k}">${ex.map(([a,b])=>`<option value="${esc(a)}" ${a===v[k]?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(ty==='c')return`<label class="fld row2"><span>${l}</span><input type="color" id="${id}" data-k="${k}" value="${esc(v[k])}"></label>`;
  if(ty==='n')return`<label class="fld"><span>${l} <output id="o-${k}">${v[k]}</output></span><input type="range" id="${id}" data-k="${k}" min="${ex[0]}" max="${ex[1]}" value="${v[k]}"></label>`;
  if(ty==='i'){const has=(CUR.img||{})[k];return`<div class="fld"><span>${l}</span><div class="imgrow">${has?`<img src="${has}" alt="">`:'<i>Sem foto</i>'}<label class="b sm">Escolher foto<input type="file" accept="image/*" id="${id}" data-k="${k}" data-img="1"></label>${has?`<button type="button" class="b sm" data-rmimg="${k}">Remover</button>`:''}</div><small>Arraste a foto no documento para enquadrar. Toque nela para zoom.</small></div>`}
  return`<label class="fld"><span>${l}</span><input type="text" id="${id}" data-k="${k}" value="${esc(v[k])}">${h}</label>`}
function form(){const t=TM[CUR.tid],v=vals(CUR),fs=t.f,fx=FX(t.fx||{}).filter(f=>f[2]!=='h');$('#ttype').textContent=t.cat+' · '+t.name;
  const cont=fs.filter(f=>'tai'.includes(f[2])),est=fs.filter(f=>!'tai'.includes(f[2]));
  $('#p-conteudo').innerHTML=cont.map(f=>field(f,v)).join('')||'<p class="note">Este modelo não tem textos.</p>';
  $('#p-estilo').innerHTML=(est.map(f=>field(f,v)).join('')||'<p class="note">Este modelo não tem opções de estilo.</p>')+`<div class="fld"><span>Variação aleatória</span><button type="button" class="b sm" id="rnd2">Sortear manchas, rasgos e inclinação</button></div>`;
  $('#p-efeitos').innerHTML=`<div class="presets">${PRESETS.map(([n],i)=>`<button type="button" class="chip" data-preset="${i}">${n}</button>`).join('')}</div>`+fx.map(f=>field(f,v)).join('');
  extras();showTab(TAB)}
function extras(){const L=CUR.layers||[];$('#p-extras').innerHTML=`<p class="note">Toque para adicionar no documento. Depois arraste para mover; toque no elemento para girar, mudar tamanho, cor ou texto.</p><div class="pal">${Object.entries(LT).map(([k,n])=>`<button type="button" class="pb" data-add="${k}"><canvas data-prev="${k}" width="72" height="56"></canvas><span>${n}</span></button>`).join('')}</div>`+
  (L.length?`<h4>No documento (${L.length})</h4><ul class="ll">${L.map((l,i)=>`<li><span>${esc(LT[l.t]||l.t)}${l.text?' · '+esc(String(l.text).slice(0,22)):''}</span><button type="button" class="b sm" data-lsel="${i}">Editar</button><button type="button" class="b sm" data-ldel="${i}">Apagar</button></li>`).join('')}</ul>`:'');
  for(const cc of $('#p-extras').querySelectorAll('canvas[data-prev]')){const x=cc.getContext('2d'),t=cc.dataset.prev;x.fillStyle='#f3efe4';x.fillRect(0,0,72,56);x.save();x.translate(36,28);x.scale(.26,.26);const fake={layers:[{t,x:0,y:0,r:0,s:1,text:LTXT[t]||'',id:3}]};x.translate(0,0);drawLayers(x,fake,1,1);x.restore()}}
function showTab(t){TAB=t;for(const b of document.querySelectorAll('.tabs2 button'))b.setAttribute('aria-selected',b.dataset.tab===t);for(const p of document.querySelectorAll('.pane'))p.hidden=p.id!=='p-'+t}
function openEditor(d){if(CUR&&CUR!==d&&CUR.fresh)remove(CUR);CUR=d;d.layers=d.layers||[];closeEd();show('ed');$('#nm').value=d.name;form();render();if(!HIST[d.id]){HIST[d.id]={st:[snap(d)],i:0}}undoState()}
let tm,raf=0;const sched=()=>{clearTimeout(tm);tm=setTimeout(render,70)};const fast=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
function render(){if(!CUR)return;const o=build(CUR,1,true);cv.width=o.width;cv.height=o.height;cv.getContext('2d').drawImage(o,0,0);const S=+$('#sc').value;$('#msg').textContent=`Exporta em ${Math.round(o.width*S)} × ${Math.round(o.height*S)} px`;if(EK&&!drag){const h=LAST.find(x=>x.k===EK);if(h){posEd(h);place(hl,h)}}}
onImg=()=>{if(CUR)render();if(!$('#v-meus').hidden)viewMeus()};

/* ---------- valores de campos e linhas ---------- */
function setRaw(k,val){CUR.v[k]=val;const fe=$('#f-'+k);if(fe&&fe.value!==val)fe.value=val;touch(CUR)}
const KP=k=>{const m=String(k).match(/^(\w+)#(\d+)(@t)?$/);return m&&m[1]!=='L'?{f:m[1],i:+m[2],t:!!m[3]}:null};
const LI=k=>{const m=String(k).match(/^L#(\d+)$/);return m?+m[1]:-1};
const isChat=p=>p&&TM[CUR.tid].lp&&TM[CUR.tid].lp[p.f]&&TM[CUR.tid].lp[p.f].chat;
function getV(k){const li=LI(k);if(li>=0)return(CUR.layers[li]||{}).text||'';const p=KP(k),v=vals(CUR);if(!p)return v[k];const raw=rows(v[p.f])[p.i]||'';if(isChat(p)){const o=pm(raw);return p.t?o.tm:o.text}return raw}
function setV(k,val){const li=LI(k);if(li>=0){CUR.layers[li].text=val;touch(CUR);return}const p=KP(k);if(!p)return setRaw(k,val);const L=rows(vals(CUR)[p.f]);if(isChat(p)){const o=pm(L[p.i]||'');if(p.t)o.tm=val.replace(/[^\d:]/g,'').slice(0,5);else o.text=val.replace(/\n/g,' ');L[p.i]=um(o)}else L[p.i]=val.replace(/\n/g,' ');setRaw(p.f,L.join('\n'))}

/* ---------- barra de edição sobre o documento ---------- */
function at(e){const r=cv.getBoundingClientRect(),s=cv.width/r.width,x=(e.clientX-r.left)*s,y=(e.clientY-r.top)*s,tl=8*s;for(const t of[0,tl]){let b=null,bl=false;for(const h of LAST){if(!(x>=h.x-t&&x<=h.x+h.w+t&&y>=h.y-t&&y<=h.y+h.h+t))continue;const isL=h.k.startsWith('L#');if(!b||(isL&&!bl)||(isL===bl&&h.w*h.h<b.w*b.h)){b=h;bl=isL}}if(b)return b}return null}
function place(el,h){const r=cv.getBoundingClientRect(),d=desk.getBoundingClientRect(),s=r.width/cv.width;el.style.left=(r.left-d.left+h.x*s-3)+'px';el.style.top=(r.top-d.top+h.y*s-3)+'px';el.style.width=(h.w*s+6)+'px';el.style.height=(h.h*s+6)+'px'}
function grow(){ed.style.height='auto';ed.style.height=ed.scrollHeight+'px'}
function posEd(h){const r=cv.getBoundingClientRect(),d=desk.getBoundingClientRect(),s=r.width/cv.width,noTxt=ed.hidden,w=noTxt?Math.min(d.width-16,bar.scrollWidth+2):Math.min(Math.max(h.w*s+8,180),d.width-16);let L=Math.max(8,Math.min(r.left-d.left+h.x*s-4,d.width-w-8));const Tp=noTxt?r.top-d.top+(h.y+h.h)*s+8:r.top-d.top+h.y*s-4;
  edw.style.left=L+'px';edw.style.top=Tp+'px';edw.style.width=w+'px';if(!noTxt){ed.style.minHeight=Math.max(h.h*s+8,38)+'px';grow()}bar.classList.toggle('down',!noTxt&&Tp<70);bar.classList.toggle('flat',noTxt);bar.style.left='0px';const over=L+bar.offsetWidth-(d.width-8);if(over>0)bar.style.left=(-Math.min(over,L-8))+'px'}
function closeEd(){EK=null;edw.hidden=true;hl.hidden=true;hl.classList.remove('sel')}
const B=(op,l,cls='')=>`<button type="button" data-op="${op}" class="${cls}">${l}</button>`;
function openEd(h){const t=TM[CUR.tid],v=vals(CUR),p=KP(h.k),li=LI(h.k);let label,btns='',txtOn=true;ed.style.background=ed.style.color=ed.style.borderRadius=ed.style.fontFamily='';EM=false;
  if(li>=0){const L=CUR.layers[li];if(!L)return;label=LT[L.t]||'Elemento';txtOn=['nota','carimbo','postit'].includes(L.t);EM=L.t!=='carimbo';btns=B('rl','↺','ic')+B('rr','↻','ic')+B('sm','−','ic')+B('sp','+','ic')+(LCOL[L.t]?B('lc','Cor'):'')+(L.t==='nota'?B('lf','Letra'):'')+B('ldup','Duplicar')+B('ldel','Apagar')}
  else if(h.k==='foto'){label='Foto';txtOn=false;const has=(CUR.img||{}).foto;btns=B('pf','Trocar foto')+(has?B('pz-','−','ic')+B('pz+','+','ic')+B('pc','Centralizar')+B('prm','Remover'):'')}
  else if(p){const lp=(t.lp||{})[p.f]||{};if(isChat(p)){const o=pm(rows(v[p.f])[p.i]||''),dark=v.tema==='escuro',sent=!o.sep&&!p.t&&o.pre==='>';label=p.t?'Hora':o.sep?'Separador':sent?'Mensagem enviada':'Mensagem recebida';
     if(!o.sep&&!p.t&&v.tema!=='antigo'){ed.style.background=sent?(dark?'#2c5a8a':'#cfe2ff'):(dark?'#262b31':'#ffffff');ed.style.color=dark?'#e9edf1':'#141a20';ed.style.borderRadius='18px'}ed.style.fontFamily='Roboto,sans-serif';if(!p.t&&!o.sep)btns+=B('side','Trocar lado')}
    else label=(lp.label||'Linha')+' '+(rows(v[p.f]).slice(0,p.i+1).filter(s=>s.trim()).length);if(!p.t)btns+=B('add','Nova abaixo')+B('del','Apagar')}
  else{const f=fields(t).find(x=>x[0]===h.k);if(!f)return;label=f[1];EM=f[2]==='a'}
  EK=h.k;bar.innerHTML=`<span id="edl">${esc(label)}</span>${btns}${B('ok','Pronto','ok')}`;ed.hidden=!txtOn;if(txtOn)ed.value=getV(h.k)??'';place(hl,h);hl.classList.add('sel');hl.hidden=false;edw.hidden=false;
  const s=cv.getBoundingClientRect().width/cv.width;ed.style.fontSize=(EM||p||li>=0?16:Math.max(16,Math.min(26,h.h*s*.62)))+'px';posEd(h);if(txtOn){ed.focus();ed.setSelectionRange(ed.value.length,ed.value.length)}}
function reopen(k){render();const h=LAST.find(x=>x.k===k);if(h)openEd(h);else closeEd()}
function lineOp(op){const p=KP(EK);if(!p)return;const L=rows(vals(CUR)[p.f]),n=p.i;if(op==='side'&&isChat(p)){const o=pm(L[n]||'');if(!o.sep){o.pre=o.pre==='>'?'<':'>';L[n]=um(o)}}
  if(op==='add'){if(isChat(p)){const o=pm(L[n]||'');L.splice(n+1,0,um({pre:o.sep?'<':o.pre,tm:o.tm,text:'nova mensagem'}))}else L.splice(n+1,0,NOVA[CUR.tid]||'novo item')}if(op==='del')L.splice(n,1);
  setRaw(p.f,L.join('\n'));closeEd();render();if(op==='del')return;const h=LAST.find(x=>x.k===p.f+'#'+(op==='add'?n+1:n));if(h){openEd(h);if(op==='add')ed.select()}}
function layerOp(op){const i=LI(EK),L=CUR.layers[i];if(!L)return;if(op==='rl')L.r=(L.r||0)-.12;if(op==='rr')L.r=(L.r||0)+.12;if(op==='sm')L.s=clamp(.3,5,(L.s||1)/1.15);if(op==='sp')L.s=clamp(.3,5,(L.s||1)*1.15);
  if(op==='lc'){const cs=LCOL[L.t];L.c=cs[(cs.indexOf(L.c||cs[0])+1)%cs.length]}if(op==='lf'){const fs=HF;L.f=fs[(fs.indexOf(L.f||'Caveat')+1)%fs.length]}
  if(op==='ldup'){const n={...L,id:Math.floor(Math.random()*1e6),x:clamp(.05,.95,L.x+.04),y:clamp(.05,.95,L.y+.04)};CUR.layers.push(n);touch(CUR);extras();reopen('L#'+(CUR.layers.length-1));return}
  if(op==='ldel'){CUR.layers.splice(i,1);touch(CUR);closeEd();extras();render();return}touch(CUR);reopen(EK)}
function fotoOp(op){const v=CUR.v;if(op==='pf'){closeEd();const fi=$('#f-foto');if(fi)fi.click();return}if(op==='pz+')v.fotoZ=clamp(1,5,(v.fotoZ||1)*1.15);if(op==='pz-')v.fotoZ=clamp(1,5,(v.fotoZ||1)/1.15);if(op==='pc'){v.fotoX=0;v.fotoY=0}if(op==='prm'){delete CUR.img.foto;form()}touch(CUR);reopen('foto')}
bar.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b)return;const op=b.dataset.op;if(op==='ok')return closeEd();if(['side','add','del'].includes(op))return lineOp(op);if(op[0]==='p')return fotoOp(op);return layerOp(op)});

/* ---------- arrastar elementos e enquadrar foto ---------- */
let drag=null,noClick=false;
cv.addEventListener('pointerdown',e=>{const h=at(e);if(!h)return;const li=LI(h.k);if(li<0&&!(h.k==='foto'&&(CUR.img||{}).foto))return;const L=CUR.layers[li];drag={k:h.k,li,x0:e.clientX,y0:e.clientY,moved:false,ox:li>=0?L.x:(CUR.v.fotoX||0),oy:li>=0?L.y:(CUR.v.fotoY||0)};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag){const h=at(e);cv.style.cursor=h?(h.k.startsWith('L#')||(h.k==='foto'&&(CUR.img||{}).foto)?'move':h.k==='foto'?'pointer':'text'):'default';if(EK)return;if(h){place(hl,h);hl.hidden=false}else hl.hidden=true;return}
  const r=cv.getBoundingClientRect(),s=cv.width/r.width,dx=(e.clientX-drag.x0)*s,dy=(e.clientY-drag.y0)*s;if(!drag.moved&&Math.hypot(dx,dy)<5)return;if(!drag.moved){drag.moved=true;closeEd()}
  if(drag.li>=0){const L=CUR.layers[drag.li],t=TM[CUR.tid],W=LASTO?LASTO.W:t.W,H=LASTO?LASTO.H:t.H;L.x=clamp(-.1,1.1,drag.ox+dx/W);L.y=clamp(-.1,1.1,drag.oy+dy/H)}else{CUR.v.fotoX=drag.ox+dx;CUR.v.fotoY=drag.oy+dy}fast()});
cv.addEventListener('pointerup',()=>{if(drag&&drag.moved){noClick=true;touch(CUR);const k=drag.k;drag=null;render();const h=LAST.find(x=>x.k===k);if(h)openEd(h);return}drag=null});
cv.addEventListener('mouseleave',()=>{if(!EK)hl.hidden=true});
cv.addEventListener('click',e=>{if(noClick){noClick=false;return}const h=at(e);if(!h){closeEd();return}if(h.k==='foto'&&!(CUR.img||{}).foto){closeEd();const fi=$('#f-foto');if(fi)fi.click();return}openEd(h)});
ed.addEventListener('input',()=>{if(!EK)return;setV(EK,ed.value);grow();sched()});
ed.addEventListener('keydown',e=>{if(e.key==='Escape')closeEd();else if(e.key==='Enter'&&(!EM||e.ctrlKey||e.metaKey)){e.preventDefault();closeEd()}});
document.addEventListener('pointerdown',e=>{if(EK&&!edw.contains(e.target)&&e.target!==cv)closeEd()});
document.addEventListener('keydown',e=>{if(!CUR||$('#v-ed').hidden)return;const typing=/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');if((e.ctrlKey||e.metaKey)&&!typing&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if((e.ctrlKey||e.metaKey)&&!typing&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}else if(!typing&&(e.key==='Delete'||e.key==='Backspace')&&LI(EK||'')>=0){e.preventDefault();layerOp('ldel')}});

/* ---------- painel ---------- */
$('#ptabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)showTab(b.dataset.tab)});
const panel=$('.panel');
panel.addEventListener('input',e=>{const el=e.target,k=el.dataset.k;if(!k||el.dataset.img)return;CUR.v[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;if(el.type==='range')$('#o-'+k).textContent=el.value;touch(CUR);sched()});
panel.addEventListener('change',e=>{const el=e.target;if(!el.dataset.img||!el.files[0])return;const im=new Image();im.onload=()=>{const m=Math.min(1,900/Math.max(im.width,im.height)),cc=document.createElement('canvas');cc.width=Math.round(im.width*m);cc.height=Math.round(im.height*m);cc.getContext('2d').drawImage(im,0,0,cc.width,cc.height);let q=.85,u=cc.toDataURL('image/jpeg',q);while(u.length>170000&&q>.4){q-=.1;u=cc.toDataURL('image/jpeg',q)}CUR.img=CUR.img||{};CUR.img[el.dataset.k]=u;CUR.v.fotoX=CUR.v.fotoY=0;CUR.v.fotoZ=1;touch(CUR);form();render()};im.src=URL.createObjectURL(el.files[0])});
panel.addEventListener('click',e=>{const t=e.target;let b;
  if(b=t.closest('[data-rmimg]')){delete CUR.img[b.dataset.rmimg];touch(CUR);form();render()}
  else if(b=t.closest('[data-preset]')){Object.assign(CUR.v,PRESETS[+b.dataset.preset][1]);touch(CUR);form();render()}
  else if(b=t.closest('[data-add]')){const ty=b.dataset.add;CUR.layers.push({id:Math.floor(Math.random()*1e6),t:ty,x:.5,y:.35+Math.random()*.2,r:(Math.random()-.5)*.3,s:1,text:LTXT[ty]||''});touch(CUR);extras();reopen('L#'+(CUR.layers.length-1));if(innerWidth<960)$('.desk').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(b=t.closest('[data-ldel]')){CUR.layers.splice(+b.dataset.ldel,1);touch(CUR);extras();closeEd();render()}
  else if(b=t.closest('[data-lsel]')){reopen('L#'+b.dataset.lsel);if(innerWidth<960)$('.desk').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(t.id==='rnd2'){CUR.seed=Math.floor(Math.random()*1e6);touch(CUR);render()}});
$('#nm').addEventListener('input',e=>{CUR.name=e.target.value||TM[CUR.tid].name;touch(CUR,true)});
$('#undo').addEventListener('click',undo);$('#redo').addEventListener('click',redo);
$('#rst').addEventListener('click',()=>{CUR.v={};CUR.img={};CUR.layers=[];delete CUR.seed;touch(CUR);form();render()});
$('#dupe').addEventListener('click',()=>{const d=JSON.parse(JSON.stringify(CUR));d.id=uid();d.name=CUR.name+' (cópia)';d.at=Date.now();delete d.fresh;DOCS.push(d);saveLocal();push(d);location.hash='#d-'+d.id});
$('#zoom').addEventListener('click',()=>{const z=desk.classList.toggle('zoomed');$('#zoom').textContent=z?'Ajustar à tela':'Ver em tamanho real';closeEd()});
$('#sc').addEventListener('change',render);
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'documento';
const toBlob=()=>new Promise(res=>build(CUR,+$('#sc').value,false).toBlob(res,'image/png'));
$('#dl').addEventListener('click',async()=>{if(!DL)return;$('#msg').textContent='Gerando imagem…';try{await DL.save({filename:slug(CUR.name)+'.png',data:await toBlob()});$('#msg').textContent='Imagem salva.'}catch(e){const c=e&&e.code;$('#msg').textContent=c==='declined'?'Download cancelado.':c==='host_unavailable'?'Este app não salva arquivos; abra no navegador ou use Copiar imagem.':'Não foi possível baixar aqui. Tente Copiar imagem.'}});
$('#cp').addEventListener('click',async()=>{try{const b=await toBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);$('#msg').textContent='Imagem copiada. Cole no Discord ou no tabletop.'}catch(e){$('#msg').textContent='O navegador bloqueou a cópia aqui. Use Baixar PNG.'}});

/* ---------- listas ---------- */
$('#catf').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;CAT=b.dataset.c;for(const x of $('#catf').children)x.setAttribute('aria-pressed',x===b);gridT()});
$('#orif').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;ORI=b.dataset.o;for(const x of $('#orif').children)x.setAttribute('aria-pressed',x===b);gridT()});
$('#q').addEventListener('input',gridT);$('#q2').addEventListener('input',viewMeus);
$('#tgrid').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;const t=TM[b.dataset.t],n=DOCS.filter(d=>d.tid===t.id&&!d.fresh).length;const d={id:uid(),tid:t.id,name:t.name+(n?' '+(n+1):''),v:{},img:{},layers:[],at:Date.now(),fresh:true};DOCS.push(d);location.hash='#d-'+d.id});
$('#mgrid').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const d=DOCS.find(x=>x.id===b.closest('.doc').dataset.id);if(!d)return;
  if(b.dataset.a==='dup'){const n=JSON.parse(JSON.stringify(d));n.id=uid();n.name=d.name+' (cópia)';n.at=Date.now();DOCS.push(n);saveLocal();push(n);viewMeus()}
  if(b.dataset.a==='del'){if(b.dataset.armed){remove(d);viewMeus()}else{b.dataset.armed=1;b.textContent='Confirmar';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Apagar';b.classList.remove('warn')}},3500)}}});
$('#mgrid').addEventListener('input',e=>{const i=e.target.closest('.nm');if(!i)return;const d=DOCS.find(x=>x.id===i.closest('.doc').dataset.id);if(d){d.name=i.value||TM[d.tid].name;saveLocal();push(d)}});
$('#exp').addEventListener('click',async()=>{if(!DL){$('#bmsg').textContent='Download indisponível aqui.';return}try{await DL.save({filename:'arquivo-backup.json',data:JSON.stringify(DOCS.filter(d=>!d.fresh))});$('#bmsg').textContent='Backup salvo.'}catch(e){$('#bmsg').textContent='Backup cancelado.'}});
$('#imp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const arr=JSON.parse(await f.text());let n=0;for(const d of arr){if(!d||!TM[d.tid]||!d.id)continue;const i=DOCS.findIndex(x=>x.id===d.id);if(i<0){DOCS.push(d);n++}else if((DOCS[i].at||0)<(d.at||0))DOCS[i]=d;push(d)}saveLocal();$('#bmsg').textContent=`${n} documento(s) importado(s).`;viewMeus()}catch(err){$('#bmsg').textContent='Arquivo de backup inválido.'}e.target.value=''});

/* ---------- rotas ---------- */
function route(){const h=location.hash.slice(1);if(h.startsWith('d-')){const d=DOCS.find(x=>x.id===h.slice(2));if(d)return openEditor(d)}if(CUR&&CUR.fresh)remove(CUR);CUR=null;closeEd();if(h==='meus')viewMeus();else viewCriar()}
window.addEventListener('hashchange',route);route();

/* ---------- capacidades da plataforma ---------- */
if(!(window.claude&&window.claude.use)){
  DL={save:async({filename,data})=>{const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}};
  $('#dl').hidden=false;$('#exp').hidden=false;
}
if(window.claude&&window.claude.use){
  window.claude.use('downloads').then(x=>{DL=x;if(x){$('#dl').hidden=false;$('#exp').hidden=false}}).catch(()=>{});
  (async()=>{try{const db=await window.claude.use('db'),u=await window.claude.use('user'),id=u&&await u.id();if(!db||!id)return;COL=db.collection('data/users/'+id);const snap2=await COL.get();const remote={};for(const s of snap2.docs){const d=s.data();if(d&&TM[d.tid])remote[s.id]={...d,id:s.id}}
    for(const id2 in remote){const i=DOCS.findIndex(x=>x.id===id2);if(i<0)DOCS.push(remote[id2]);else if((DOCS[i].at||0)<(remote[id2].at||0)&&DOCS[i]!==CUR)DOCS[i]=remote[id2]}
    for(const d of DOCS)if(!d.fresh&&!remote[d.id])push(d);saveLocal();sync('Salvo na sua conta');if(!$('#v-meus').hidden)viewMeus();else if(!$('#v-criar').hidden)viewCriar();$('#cnt').textContent=DOCS.filter(d=>!d.fresh).length||''}catch(e){}})()}
const FL=['36px Caveat','22px "Homemade Apple"','40px "Reenie Beanie"','24px "Nothing You Could Do"','19px "Rock Salt"','26px "Permanent Marker"','34px "Marck Script"','32px Neucha','20px "Special Elite"','700 20px "Courier Prime"','400 20px "Courier Prime"','italic 700 20px "Old Standard TT"','400 20px "Old Standard TT"','italic 400 20px "Old Standard TT"','900 40px "Playfair Display"','400 30px "Playfair Display"','400 20px Roboto','700 20px Roboto','800 20px Archivo','600 20px Archivo','400 20px Archivo','900 20px Archivo','700 20px "Archivo Narrow"','400 21px "IM Fell English"','40px "Great Vibes"','600 20px Cinzel','700 20px Cinzel','26px VT323','400 20px "PT Serif"','700 20px "PT Serif"','400 20px "PT Sans"','700 20px "PT Sans"','400 20px "PT Mono"','700 20px Oswald','400 20px Oswald','40px Rye','40px UnifrakturMaguntia','Привет 20px "PT Serif"'];
Promise.all(FL.map(f=>document.fonts.load(f.includes('Привет')?'20px "PT Serif"':f,'Привет õäöü').catch(()=>{}))).then(()=>{for(const k in TH)delete TH[k];route()});
}
