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
  const card=layout==='card',ticket=layout==='ticket',letter=layout==='letter',ledger=layout==='ledger',medical=layout==='medical',cert=layout==='certificate',digital=layout==='digital',memo=layout==='memo',W=ticket?560:card?660:820;
  const f=config.fields.map(x=>[x.key,x.label,x.type==='text'?'t':'a',x.value,undefined,x.type==='rows'?'Separe as colunas por ; e os registros por linha.':undefined]);
  f.unshift(['heading','Título','t',heading],['subtitle','Instituição / subtítulo','t',subtitle]);
  if(card)f.push(['foto','Imagem do personagem','i']);
  f.push(['logo','Símbolo da instituição','s',config.symbol||'',SYMBOL_OPTIONS]);
  f.push(['color','Cor de destaque','c',color]);
  if(letter)f.push(['font','Letra','s','Caveat',HFO],['ink','Tinta','s','#1d2f6b',INKS]);
  return {id,name,o:origin,cat:category,era:config.era, tags:config.tags,W,H:ticket?520:card?480:860,grow:true,fx:{age:letter?24:8,stain:letter?12:0,fold:letter,tilt:letter},f,
    draw(c,v,r,W,H) {
      const pad=ticket?32:card?32:48, cw=W-pad*2, accent=v.color;
      c.fillStyle=letter?'#efe6d4':medical?'#f5faf9':digital?'#f2f6fa':cert?'#fff9ea':card?'#edf2f3':'#faf8f1';c.fillRect(0,0,W,H);
      if(ticket){c.fillStyle=accent;c.fillRect(0,0,W,14);}
      else if(cert){c.strokeStyle=accent;c.lineWidth=3;c.strokeRect(15,15,W-30,H-30);c.lineWidth=1;c.strokeRect(24,24,W-48,H-48)}
      else if(!letter){c.fillStyle=accent;c.fillRect(0,0,W,18);c.strokeStyle=accent;c.strokeRect(pad/2,pad/2,W-pad,H-pad);}
      else {c.strokeStyle='rgba(130,100,60,.22)';c.strokeRect(20,20,W-40,H-40);}
      const sym=SYMBOL_MAP[v.logo];let headY=pad+42;if(sym){const size=card?72:84,im=imgOf(sym.file,()=>onImg&&onImg());if(im)c.drawImage(im,(W-size)/2,pad-9,size,size);headY+=size;}
      c.fillStyle=accent;c.font=F(700,ticket||card?26:cert?41:medical||digital||memo?32:38,'"Playfair Display"');
      let y=cwrap(c,v.heading,W/2,headY,cw,42);
      c.font=F(500,17,'Archivo');c.fillStyle='#555';y=cwrap(c,v.subtitle,W/2,y+5,cw,25)+14;
      c.fillStyle=accent;c.fillRect(pad,y,cw,2);y+=38;
      let cardTop=y;if(card){photo(c,v.foto,W-pad-118,y-10,118,146);txt(c,'RPG · NÄIDIS / ОБРАЗЕЦ',W-pad-59,y+152,F(700,10,'Archivo'),accent,'center')}
      if(digital){c.fillStyle='#dfe9f0';c.fillRect(pad,y-15,cw,31);txt(c,'RPG · ANDMEVAADE / ВЫПИСКА',pad+10,y+6,F(700,13,'Archivo'),accent);y+=37;}

      for(const field of config.fields){
        const k=field.key,text=String(v[k]??''),fw=card&&y<cardTop+175?cw-140:cw;
        if(medical||memo){c.fillStyle=medical?'#e6efec':'#e9e8e1';c.fillRect(pad,y-17,fw,25)}
        txt(c,field.label.toUpperCase(),pad,y,F(700,13,'Archivo'),accent);y+=28;
        c.__k=k;
        if(field.type==='rows'){
          const entries=rows(text).slice(0,70).map(x=>x.split(';').slice(0,6)), n=Math.max(1,...entries.map(x=>x.length)),width=cw/n;
          c.font=F(400,ticket?15:17,'"Courier Prime"');
          for(let i=0;i<entries.length;i++){
            const entry=entries[i],ls=entry.map(x=>lines(c,x,width-16)),rh=Math.max(1,...ls.map(x=>x.length))*23+16;
            if(y+rh>3040)break;
            c.fillStyle=i===0&&ledger?accent:i%2?'#eeeee7':'#f9f8f4';c.fillRect(pad,y-16,cw,rh);
            c.fillStyle=i===0&&ledger?'#fff':'#202421';
            ls.forEach((col,j)=>col.forEach((line,k2)=>fitT(c,line,pad+j*width+8,y+5+k2*23,width-16)));
            y+=rh;
          }
          y+=12;
        }else{
          c.font=letter?hand({fonte:v.font},.9):F(400,ticket||card?20:medical||digital||memo?21:24,letter?'"Caveat"':'"Old Standard TT"');
          c.fillStyle=letter?v.ink:'#222';y=wrap(c,text,pad,y,fw,letter?41:card?26:32,{r,j:letter?1:0,maxY:3020})+8;
        }
        c.__k=null;c.fillStyle='rgba(0,0,0,.13)';c.fillRect(pad,y,fw,1);y+=card?21:35;
        if(y>3040)break;
      }
      const end=Math.max(y+38,card?490:ticket?500:840);const notice=origin==='ee'?'NÄIDIS · EI OLE AMETLIK DOKUMENT · RPG':origin==='ru'?'ОБРАЗЕЦ · НЕ ОФИЦИАЛЬНЫЙ ДОКУМЕНТ · RPG':'DOCUMENTO FICTÍCIO · RPG';
      c.fillStyle=accent;c.fillRect(pad,end-32,cw,28);txt(c,notice,W/2,end-13,F(700,card?11:13,'Archivo'),'#fff','center');return end+10;
    }};
}
function registerCustom(raw) {
  const t=cleanTemplate(raw);
  if(CUSTOM.has(t.id))return CUSTOM.get(t.id);
  CUSTOM.set(t.id,t);add(layoutTemplate(t));return t;
}
function curated(id,name,origin,category,layout,heading,subtitle,color,fields,era,tags,symbol) {
  add(layoutTemplate({id,name,origin,category,layout,heading,subtitle,color,era,tags,symbol,fields:fields.map(([label,type,value],i)=>({key:'customf'+i,label,type,value}))}));
}
