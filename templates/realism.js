// Original RPG document layouts, informed by documentary conventions rather than copies.
const PAPER_PROFILES=[['office','Impresso de escritório'],['archive','Arquivo histórico'],['typewriter','Datilografado'],['copy','Fotocópia'],['digital','Registro digital']];
function drawInstitutional(c,v,r,W,H,config) {
  const {origin,layout,category}=config,card=layout==='card',ticket=layout==='ticket',letter=layout==='letter',cert=layout==='certificate',medical=layout==='medical',ledger=layout==='ledger',memo=layout==='memo',digital=layout==='digital';
  const profile=v.paperProfile||'office',archive=profile==='archive'||profile==='typewriter'||letter,copy=profile==='copy', screen=profile==='digital'||digital, modern=!archive&&!copy;
  const sans='"Arimo", "Noto Sans", sans-serif', serif='"PT Serif", "Noto Serif", serif', typed='"Courier Prime", "PT Mono", monospace';
  const base=profile==='typewriter'?typed:archive||origin==='ru'||cert?serif:sans, ink=copy?'#292b2a':'#252828', muted=copy?'#4e4e4e':'#5c6462';
  const accent=copy?'#4e5050':v.color, pad=card?34:ticket?36:62, cw=W-pad*2;
  const original=config.language==='original';
  const labelLang=original&&origin==='ee'?{ref:'Viide',date:'Kuupäev',page:'Lehekülg',spec:'SFL NÄIDIS · EI OLE AMETLIK DOKUMENT',signature:'Koostaja / märge',end:'Dokumendi lõpp',record:'Väljavõte',access:'Kasutus: rollimäng'}:original&&origin==='ru'?{ref:'№ дела',date:'Дата',page:'Страница',spec:'SFL ОБРАЗЕЦ · НЕ ОФИЦИАЛЬНЫЙ ДОКУМЕНТ',signature:'Составитель / отметка',end:'Конец документа',record:'Выписка',access:'Для ролевой игры'}:{ref:'Referência',date:'Data',page:'Página',spec:'SFL · DOCUMENTO FICTÍCIO DE RPG',signature:'Responsável / observação',end:'Fim do documento',record:'Registro',access:'Uso em jogo'};
  const paper=archive?'#f0e6d2':copy?'#f4f4f2':screen?'#f9fafb':cert?'#fbf9f3':'#fdfcf9';
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const line=(x,y,x2,y2,col='#b9bdbb',w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
  const band=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function text(s,x,y,w,size=20,weight=400,col=ink,align='left',font=base){c.font=F(weight,size,font);c.fillStyle=col;fitT(c,String(s??''),x,y,w,align)}
  function block(s,x,y,w,size=20,lh=28,weight=400,col=ink,font=base,centre=false){c.font=F(weight,size,font);c.fillStyle=col;return centre?cwrap(c,String(s??''),x+w/2,y,w,lh):wrap(c,String(s??''),x,y,w,lh,{r,j:letter?0.7:0,maxY:2960})}
  function fieldText(f,x,y,w,cell=false){const value=v[f.key]??'';if(cell)band(x,y-13,w,1,'#d8d9d4');
    text(f.label,x,y+9,w-7,13,600,muted,'left',sans);
    c.__k=f.key;let end;
    if(f.type==='rows'){
      const entries=rows(value).slice(0,70).map(z=>z.split(';').slice(0,6)),n=Math.max(1,...entries.map(z=>z.length)),width=w/n;
      let yy=y+25;
      for(let i=0;i<entries.length;i++){
        const entry=entries[i];c.font=F(i===0?700:400,i===0?14:17,modern?sans:base);const ls=entry.map(z=>lines(c,z,width-14)),rh=Math.max(1,...ls.map(z=>z.length))*22+16;if(yy+rh>2980)break;
        band(x,yy,w,rh,i===0?(modern?'#e5e9e8':'#ded8c9'):(i%2?'#ffffff35':'#e9e9e34a'));c.fillStyle=ink;
        for(let j=0;j<n;j++){if(j)line(x+j*width,yy,x+j*width,yy+rh,'#c5c7c1',.8);tableCell(c,f.key,i,j,x+j*width,yy,x+(j+1)*width,yy+rh,()=>{(ls[j]||['']).forEach((z,k)=>fitT(c,z,x+j*width+7,yy+23+k*22,width-14))},f.label)}
        line(x,yy+rh,x+w,yy+rh,'#bfc2be',.8);yy+=rh;
      }end=yy+16;
    }else{
      const size=letter?31:card?20:cert?22:archive?20:19;
      end=block(value,x,y+36,w-8,size,letter?37:26,card?600:400,letter?v.ink:ink,letter?'"'+v.font+'"':base)+9;
    }
    c.__k=null;return end;
  }
  const sym=SYMBOL_MAP[v.logo],im=sym?imgOf(sym.file,()=>onImg&&onImg()):null;
  // Small-format character badge: no government credential geometry or machine-readable data.
  if(card){
    band(0,0,W,109,accent);band(0,109,W,5,'#c0c6c4');if(im){band(pad,22,70,70,'#f9fafb');c.drawImage(im,pad,22,70,70)}
    text(v.subtitle,pad+(im?85:0),40,cw-(im?85:0),15,500,'#fff','left',sans);
    c.__k='heading';text(v.heading,pad+(im?85:0),76,cw-(im?85:0),27,700,'#fff','left',sans);c.__k=null;
    let y=151;photo(c,v.foto,W-pad-150,y-10,150,184);text('SFL · RPG',W-pad-75,y+195,145,13,700,accent,'center',sans);
    const left=cw-174;for(const f of config.fields){y=fieldText(f,pad,y,left);if(y>2950)break}
    const end=Math.max(480,y+49,380);band(0,end-40,W,40,accent);text(labelLang.spec,W/2,end-15,W-25,12,700,'#fff','center',sans);return end;
  }
  // Header: left aligned office/clinic records, centered civil and archive extracts.
  let y=pad, centred=cert||(!modern&&origin==='ru'&&!ticket);
  const sz=ticket?42:54;
  if(im){const ix=centred?(W-sz)/2:pad;c.drawImage(im,ix,y-8,sz,sz)}
  c.__k='subtitle';const hx=!centred&&im?pad+sz+16:pad,hw=cw-(hx-pad);
  let subY=centred?y+(im?sz+15:0):y+12;subY=block(v.subtitle,hx,subY,hw,ticket?15:17,23,600,ink,sans,centred);c.__k=null;
  y=Math.max(subY+8,y+(im?sz+8:32));line(pad,y,W-pad,y,accent,modern?1.8:1);y+=29;
  if(!letter){
    c.__k='reference';text(labelLang.ref+': '+v.reference,pad,y,cw*.54,14,400,muted,'left',sans);c.__k='issueDate';text(labelLang.date+': '+v.issueDate,W-pad,y,cw*.44,14,400,muted,'right',sans);c.__k=null;
    y+=40;
  }
  if(screen){band(pad,y-18,cw,25,'#e9eef1');text(labelLang.record,pad+8,y,cw-16,13,600,muted,'left',sans);y+=33}
  c.__k='heading';y=block(v.heading,pad,y,cw,ticket?25:cert?33:27,ticket?30:35,700,ink,archive||cert?serif:sans,centred);c.__k=null;y+=18;
  if(cert){line(pad+cw*.17,y-8,W-pad-cw*.17,y-8,'#b5ad98');y+=17}
  if(medical){band(pad,y-8,cw,22,'#e4ebe8');text(original&&origin==='ee'?'Kande andmed':original&&origin==='ru'?'Сведения о записи':'Dados do registro',pad+7,y+8,cw-14,13,700,accent,'left',sans);y+=26}
  // Keep related short metadata fields side by side on full-size records, with full-width narratives.
  for(let i=0;i<config.fields.length;i++){
    const f=config.fields[i],n=config.fields[i+1];
    const pairs=!ticket&&!letter&&!cert&&f.type==='text'&&n?.type==='text'&&String(v[f.key]??'').length<130&&String(v[n.key]??'').length<130;
    if(pairs){
      const w=(cw-22)/2;const a=fieldText(f,pad,y,w,true),b=fieldText(n,pad+w+22,y,w,true);y=Math.max(a,b)+8;i++;
    }else{
      const x=cert?pad+18:pad,w=cert?cw-36:cw;
      y=fieldText(f,x,y,w,!letter&&!cert)+9;
    }
    if(y>2950)break;
  }
  if(v.compiler&&!letter&&!ticket){c.__k='compiler';text(labelLang.signature+': '+v.compiler,pad,y+18,cw,15,400,muted,'left',sans);c.__k=null;y+=49}
  const end=Math.min(3180,Math.max(y+70,ticket?430:letter?860:1160));
  line(pad,end-52,W-pad,end-52,'#babbb7',1);
  text(labelLang.spec,pad,end-29,cw-60,12,700,copy?'#484848':accent,'left',sans);
  text(labelLang.page+' 1',W-pad,end-29,105,12,400,muted,'right',sans);
  // Physical/scanned variation stays subtle and never imitates anti-counterfeit features.
  if(copy){c.fillStyle='rgba(35,35,35,.027)';for(let i=0;i<Math.min(4000,end*2);i++)c.fillRect(r()*W,r()*end,1+r()*1.4,1+r()*1.4);band(W-8,0,3,end,'rgba(60,60,60,.12)')}
  return end;
}
