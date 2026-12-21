/* Arquivo — biblioteca de desenho, efeitos e montagem dos documentos */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const F=(w,s,f)=>`${w} ${s}px ${f}`;
const EXTRA_HAND=['Bad Script','Pangolin','Patrick Hand','Kalam','Handlee','Shadows Into Light','Comforter','Cedarville Cursive'];
const DOC_FONTS=['Arial','Times New Roman','Georgia','Courier New','Arimo','Carlito','Caladea','Cousine','Noto Sans','Noto Serif','IBM Plex Mono','Roboto Mono','EB Garamond','Libre Baskerville','Lora','Montserrat','Yeseva One','Russo One','PT Sans','PT Serif','PT Mono','Roboto','Archivo','Archivo Narrow','Oswald','Old Standard TT','Special Elite','Courier Prime','Playfair Display','VT323','Cinzel','IM Fell English','Great Vibes','Rye','UnifrakturMaguntia'];
const HF=['Caveat','Homemade Apple','Reenie Beanie','Nothing You Could Do','Rock Salt','Permanent Marker','Marck Script','Neucha',...EXTRA_HAND];
const HS={...Object.fromEntries(EXTRA_HAND.map(f=>[f,32])),'Caveat':36,'Homemade Apple':22,'Reenie Beanie':40,'Nothing You Could Do':24,'Rock Salt':19,'Permanent Marker':26,'Marck Script':34,'Neucha':32};
const hand=(v,m=1,f)=>`${Math.round(HS[f||v.fonte]*m)}px "${f||v.fonte}"`;
const INKS=[['#1d2f6b','Azul'],['#1a1a1a','Preta'],['#7a1010','Vermelha'],['#56534d','Lápis']];
const FONT_OPTIONS=[['','Original do modelo'],...new Set([...DOC_FONTS,...HF])].map(x=>Array.isArray(x)?x:[x,x]);
const HFO=HF.map(h=>[h,h]);
const opt=a=>a.map(x=>[x,x]);
const T=[];const TM=Object.create(null);const CATS=['Manuscritos','Identificação','Oficiais','Impressos públicos','Pequenos papéis','Digitais','Visuais','Hospitalares','Registro civil','Governo','Segurança e investigação','Educação','Comercial e financeiro','Transporte e logística','Infraestrutura'];
function add(t){if(TM[t.id])throw Error('Modelo duplicado: '+t.id);t.o=t.o||'geral';T.push(t);TM[t.id]=t}
// A language variant shares its stable ID, country, geometry and editable field keys.
function addLocalized(t){
  const base=TM[t.id];if(!base||base.pt)throw Error('Tradução inválida: '+t.id);
  if(JSON.stringify(fields(base).map(f=>[f[0],f[2]]))!==JSON.stringify(fields(t).map(f=>[f[0],f[2]])))throw Error('Campos traduzidos incompatíveis: '+t.id);
  t.cat=base.cat;t.o=base.o;t.era=base.era;
  base.originalName=base.name;base.tags=[...new Set([...(base.tags||[]),base.name,...(t.tags||[])])];t.tags=base.tags;base.pt=t;base.name=t.name;
}
function modelFor(doc){const t=TM[doc.tid];return t.pt&&doc.language!=='original'?t.pt:t}
const ORIGENS=[['ee','Estônia'],['ru','Rússia / URSS'],['br','Brasil'],['geral','Geral']];
const HFR=['Marck Script','Neucha','Bad Script','Pangolin','Caveat'].map(h=>[h,h]);

/* ---------- regiões clicáveis ---------- */
let HITS=null,TV=[],LAST=[],LASTTEXT=[],CV=null,LASTO=null;
let HITTEXT=null,HITMETA=null;
function reg(c,k,x0,y0,x1,y1){if(!HITS||!k)return;const M=c.getTransform(),b=HITS[k]||(HITS[k]=[1e9,1e9,-1e9,-1e9]);for(const[x,y]of[[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){const p=M.transformPoint({x,y});b[0]=Math.min(b[0],p.x);b[1]=Math.min(b[1],p.y);b[2]=Math.max(b[2],p.x);b[3]=Math.max(b[3],p.y)}}
function match(s){const q=String(s).trim().toLowerCase();if(!q)return null;
  for(const f of TV){const v=f.v.toLowerCase().trim();if(!v)continue;if(v===q)return f.k;if(f.ty==='a'&&v.split('\n').some(l=>l.trim()===q))return f.k}
  let best=null,bl=0;for(const f of TV){const v=f.v.toLowerCase().trim();if(v.length>=2&&q.includes(v)&&v.length>bl){best=f.k;bl=v.length}}if(best)return best;
  for(const f of TV)if(f.ty==='a'&&q.length>=2&&f.v.toLowerCase().includes(q))return f.k;return null}
const exact=t=>{const f=TV.find(f=>f.v===String(t));return f?f.k:null};
/* item de lista: tudo que for desenhado até endItem pertence à linha i do campo k */
function item(c,k,i,x0,y0,x1,y1){c.__k=k+'#'+i;if(x0!=null)reg(c,c.__k,x0,y0,x1,y1)}
const endItem=c=>{c.__k=null};
// A cell has its own stable address, even when entirely empty.
function tableCell(c,field,i,j,x0,y0,x1,y1,draw,label=''){
  const prev=c.__k,key=field+'#'+i+'@c'+j;
  if(HITMETA)HITMETA[key]={label};
  c.__k=key;reg(c,key,x0,y0,x1,y1);
  try{draw()}finally{c.__k=prev}
}
const rows=t=>String(t??'').split('\n');

/* ---------- texto ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function txt(c,s,x,y,font,col,al='left'){c.font=font;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y)}
function fitT(c,s,x,y,maxW,al='left'){s=String(s??'');const w=c.measureText(s).width;c.textAlign=al;if(w<=maxW){c.fillText(s,x,y);return}c.save();c.translate(x,y);c.scale(maxW/w,1);c.fillText(s,0,0);c.restore()}
function lines(c,text,maxW){const out=[];for(const p of String(text??'').split('\n')){let l='';for(const w of p.split(/\s+/).filter(Boolean)){const t=l?l+' '+w:w;if(l&&c.measureText(t).width>maxW){out.push(l);l=w}else l=t}out.push(l)}return out}
function fitSize(c,text,fn,maxW,maxH,lhK,max,min){for(let z=max;z>=min;z--){c.font=fn(z);if(lines(c,text,maxW).length*z*lhK<=maxH)return z}c.font=fn(min);return min}
function cwrap(c,text,cx,y,maxW,lh){const pk=c.__k;c.__k=pk||exact(text);c.textAlign='center';for(const l of lines(c,text,maxW)){c.fillText(l,cx,y);y+=lh}c.__k=pk;return y}
function wrap(c,text,x,y,maxW,lh,o={}){const pk=c.__k;c.__k=pk||exact(text);const yy=wrap0(c,text,x,y,maxW,lh,o);c.__k=pk;return yy}
function wrap0(c,text,x,y,maxW,lh,o={}){
  const r=o.r,j=o.j||0;c.textAlign='left';const sp=c.measureText(' ').width;
  for(const para of String(text??'').split('\n')){
    const toks=para.match(/\[\[.+?\]\]|\S+/g)||[];let line=[],w=0;
    const flush=()=>{if(o.maxY&&y>o.maxY){line=[];w=0;y+=lh;return}let cx=x;const dy=j&&r?(r()-.5)*j*2:0;
      for(const t of line){if(t.red){c.save();c.fillStyle='#111';c.fillRect(cx-2,y-lh*.6,t.w+4,lh*.74);c.restore();reg(c,c.__k,cx-2,y-lh*.6,cx+t.w+2,y+lh*.14)}
        else if(j&&r){c.save();c.translate(cx,y+dy+(r()-.5)*j);c.rotate((r()-.5)*.04);c.fillText(t.s,0,0);c.restore()}else c.fillText(t.s,cx,y);cx+=t.w+sp}
      y+=lh;line=[];w=0};
    for(const raw of toks){const red=raw.startsWith('[[');const s=red?raw.slice(2,-2):raw;const tw=c.measureText(s).width;if(line.length&&w+sp+tw>maxW)flush();w+=(line.length?sp:0)+tw;line.push({s,w:tw,red})}
    if(line.length)flush();else y+=lh*.5;
  }return y}
function flow(c,text,cols,y0,maxY,lh){const pk=c.__k;c.__k=pk||exact(text);let ci=0,y=y0;c.textAlign='left';
  const put=s=>{if(ci>=cols.length)return;if(y>maxY){ci++;y=y0;if(ci>=cols.length)return}c.fillText(s,cols[ci].x,y);y+=lh};
  for(const p of String(text).split('\n')){let l='';for(const w of p.split(/\s+/).filter(Boolean)){const t=l?l+' '+w:w;if(l&&c.measureText(t).width>cols[0].w){put(l);l=w}else l=t}if(l)put(l);y+=lh*.3}c.__k=pk}
function lv(c,x,y,l,v,vf,lc='#4b5249',maxW=600){txt(c,l,x,y,F(600,13,'Archivo'),lc);c.font=vf;c.fillStyle='#161616';fitT(c,v,x,y+28,maxW)}
function box(c,x,y,w,h,l,v,vf=F(400,20,'"Special Elite"')){c.strokeStyle='#2a2a2a';c.lineWidth=1.2;c.strokeRect(x,y,w,h);txt(c,l.toUpperCase(),x+8,y+17,F(600,12,'Archivo'),'#555');if(v!=null){c.font=vf;c.fillStyle='#161616';fitT(c,v,x+10,y+h-14,w-20)}}
function sigline(c,x,y,w,name,label,font='30px "Homemade Apple"',ink='#1d2f6b'){if(name){c.save();c.font=font;c.fillStyle=ink;c.textAlign='center';fitT(c,name,x+w/2,y-8,w-10,'center');c.restore()}c.strokeStyle='#333';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();if(label)txt(c,label,x+w/2,y+18,F(400,13,'Archivo'),'#444','center')}

function arcText(c,t,cx,cy,R,size,fam,col,bottom){t=String(t||'');c.save();let z=size;c.font=F(700,z,fam);let ws=[...t].map(ch=>c.measureText(ch).width),tot=ws.reduce((a,b)=>a+b,0)/R;if(tot>Math.PI*1.85){z=z*Math.PI*1.85/tot;c.font=F(700,z,fam);ws=[...t].map(ch=>c.measureText(ch).width);tot=ws.reduce((a,b)=>a+b,0)/R}
 c.fillStyle=col;c.textAlign='center';c.translate(cx,cy);let a=(bottom?Math.PI/2:-Math.PI/2)+(bottom?1:-1)*tot/2;[...t].forEach((ch,i)=>{const w=ws[i]/R;a+=(bottom?-1:1)*w/2;c.save();c.rotate(a+(bottom?-Math.PI/2:Math.PI/2));c.fillText(ch,0,bottom?R+z*.7:-R);c.restore();a+=(bottom?-1:1)*w/2});c.restore()}
function roundSeal(c,cx,cy,R,outer,inner,col,fam='"PT Sans"'){c.save();c.globalAlpha=.78;c.globalCompositeOperation='multiply';c.strokeStyle=col;c.fillStyle=col;c.lineWidth=R*.045;c.beginPath();c.arc(cx,cy,R,0,7);c.stroke();c.lineWidth=R*.02;c.beginPath();c.arc(cx,cy,R*.7,0,7);c.stroke();
 arcText(c,outer,cx,cy,R*.8,R*.15,fam,col);c.font=F(700,R*.17,fam);c.textAlign='center';const L=String(inner||'').split('\n');L.forEach((l,i)=>fitT(c,l,cx,cy+R*.06+(i-(L.length-1)/2)*R*.21,R*1.25,'center'));c.restore()}
function specimen(c,W,H,t,col='rgba(160,20,20,.09)'){c.save();c.translate(W/2,H/2);c.rotate(-.45);c.font=F(800,Math.min(W,H)*.12,'"PT Sans"');c.fillStyle=col;c.textAlign='center';c.fillText(t,0,c.measureText('M').width*.4);c.restore()}
function hatch(c,x,y,w,h,step,col,ang=.8){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=col;c.lineWidth=1;for(let k=-h;k<w+h;k+=step){c.beginPath();c.moveTo(x+k,y+h);c.lineTo(x+k+h*ang,y);c.stroke()}c.restore()}
function qr(c,x,y,S,r,col='#111'){const n=25,m=S/n;c.fillStyle='#fff';c.fillRect(x-m*2,y-m*2,S+m*4,S+m*4);c.fillStyle=col;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const f=(i<8&&j<8)||(i<8&&j>n-9)||(i>n-9&&j<8);if(!f&&r()>.5)c.fillRect(x+i*m,y+j*m,m,m)}for(const[a,b]of[[0,0],[n-7,0],[0,n-7]]){c.fillRect(x+a*m,y+b*m,7*m,7*m);c.fillStyle='#fff';c.fillRect(x+(a+1)*m,y+(b+1)*m,5*m,5*m);c.fillStyle=col;c.fillRect(x+(a+2)*m,y+(b+2)*m,3*m,3*m)}}
const money=n=>n.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const num=s=>parseFloat(String(s||'0').replace(/\./g,'').replace(',','.'))||0;
function pm(raw){const s=String(raw).trim();if(s.startsWith('--'))return{sep:1,text:s.replace(/^-+\s*/,'')};const pre=s[0]==='>'?'>':'<',body=s.replace(/^[<>]\s*/,''),m=body.match(/^(\d{1,2}:\d{2})(?:\s+(.*))?$/);return{pre,tm:m?m[1]:'',text:m?(m[2]||''):body}}
function um(o){return o.sep?'-- '+o.text:`${o.pre} ${o.tm?o.tm+' ':''}${o.text}`}

/* ---------- desenhos ---------- */
function photo(c,img,x,y,w,h,o={}){reg(c,'foto',x,y,x+w,y+h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(img&&img.width){const z=Math.max(1,(CV&&CV.fotoZ)||1),s=Math.max(w/img.width,h/img.height)*z,iw=img.width*s,ih=img.height*s,mx=(iw-w)/2,my=(ih-h)/2,ox=Math.max(-mx,Math.min(mx,(CV&&CV.fotoX)||0)),oy=Math.max(-my,Math.min(my,(CV&&CV.fotoY)||0));c.filter=o.f||'none';c.drawImage(img,x+(w-iw)/2+ox,y+(h-ih)/2+oy,iw,ih);c.filter='none'}
  else if(o.scene){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#9a9c98');g.addColorStop(.6,'#5d605c');g.addColorStop(1,'#2a2c2a');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='#1d1f1d';for(let i=0;i<11;i++){const tx=x+w*(i/10),th=h*(.25+((i*37)%10)/28);c.beginPath();c.moveTo(tx-w*.035,y+h*.76);c.lineTo(tx,y+h*.76-th);c.lineTo(tx+w*.035,y+h*.76);c.fill()}c.fillRect(x,y+h*.75,w,h);c.fillStyle='rgba(220,220,210,.18)';c.fillRect(x,y+h*.6,w,h*.1);c.fillStyle='#e8d9a8';c.fillRect(x+w*.62,y+h*.64,w*.03,h*.06)}
  else{let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#a3a39e');g.addColorStop(1,'#62625e');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='#2f2f2e';c.beginPath();c.ellipse(x+w/2,y+h*.4,w*.2,h*.17,0,0,7);c.fill();c.beginPath();c.ellipse(x+w/2,y+h*1.02,w*.46,h*.4,0,0,7);c.fill()}
  c.restore()}
function stamp(c,text,x,y,rot,col,size,r,key){if(!text)return;c.font=F(700,size,'"Archivo Narrow"');const tw=c.measureText(text).width,bw=tw+size*1.3,bh=size*1.75,S=c.getTransform().a||1;
  const o=document.createElement('canvas');o.width=Math.max(1,Math.ceil(bw*S));o.height=Math.max(1,Math.ceil(bh*S));const x2=o.getContext('2d');x2.scale(S,S);x2.strokeStyle=x2.fillStyle=col;
  x2.lineWidth=size*.12;rr(x2,size*.08,size*.08,bw-size*.16,bh-size*.16,size*.22);x2.stroke();x2.lineWidth=size*.04;rr(x2,size*.26,size*.26,bw-size*.52,bh-size*.52,size*.14);x2.stroke();
  x2.font=F(700,size,'"Archivo Narrow"');x2.textAlign='center';x2.textBaseline='middle';x2.fillText(text,bw/2,bh/2+size*.06);
  x2.globalCompositeOperation='destination-out';for(let i=0;i<500;i++){x2.globalAlpha=r()*.9;x2.beginPath();x2.arc(r()*bw,r()*bh,r()*size*.07,0,7);x2.fill()}
  c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=.85;c.globalCompositeOperation='multiply';c.drawImage(o,-bw/2,-bh/2,bw,bh);reg(c,key,-bw/2,-bh/2,bw/2,bh/2);c.restore()}
function barcode(c,x,y,w,h,r,col='#111'){c.fillStyle=col;let cx=x;while(cx<x+w-3){const bw=1+Math.floor(r()*3);if(r()>.35)c.fillRect(cx,y,bw,h);cx+=bw+1}}
function guilloche(c,x,y,w,h,col){c.save();c.strokeStyle=col;c.lineWidth=.7;c.globalAlpha=.35;for(let k=0;k<16;k++){c.beginPath();for(let t=0;t<=w;t+=4){const yy=y+h/2+Math.sin(t/(16+k*2)+k)*h*.42*Math.sin(t/w*Math.PI+k*.4);t?c.lineTo(x+t,yy):c.moveTo(x,yy)}c.stroke()}c.restore()}
function emblem(c,x,y,R,col){c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=R*.06;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.lineWidth=R*.03;c.beginPath();c.arc(x,y,R*.86,0,7);c.stroke();
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;c.beginPath();c.moveTo(x+Math.cos(a)*R*.62,y+Math.sin(a)*R*.62);c.lineTo(x+Math.cos(a)*R*.78,y+Math.sin(a)*R*.78);c.stroke()}
  c.lineWidth=R*.06;c.beginPath();c.moveTo(x-R*.52,y);c.quadraticCurveTo(x,y-R*.48,x+R*.52,y);c.quadraticCurveTo(x,y+R*.48,x-R*.52,y);c.stroke();c.beginPath();c.arc(x,y,R*.17,0,7);c.fill();c.restore()}
function crest(c,x,y,R,col){c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=R*.07;c.beginPath();c.moveTo(x-R*.7,y-R*.8);c.lineTo(x+R*.7,y-R*.8);c.lineTo(x+R*.7,y);c.quadraticCurveTo(x+R*.6,y+R*.7,x,y+R);c.quadraticCurveTo(x-R*.6,y+R*.7,x-R*.7,y);c.closePath();c.stroke();
  c.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,rr2=i%2?R*.18:R*.42;c.lineTo(x+Math.cos(a)*rr2,y-R*.05+Math.sin(a)*rr2)}c.closePath();c.fill();c.restore()}
function sigil(c,x,y,R,r,col,lw=3){c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.beginPath();c.arc(x,y,R*.84,0,7);c.stroke();
  const n=r()>.5?5:7,st=n===5?2:3,pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2+r()*.1;pts.push([x+Math.cos(a)*R*.84,y+Math.sin(a)*R*.84])}
  c.beginPath();for(let i=0;i<=n;i++){const p=pts[(i*st)%n];i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();for(const p of pts)if(r()>.4){c.beginPath();c.arc(p[0],p[1],R*.05+r()*R*.05,0,7);c.stroke()}
  c.beginPath();c.arc(x,y,R*.12,0,7);c.fill();c.restore()}
function runes(c,x,y,R,n,r,col,lw=2){c.save();c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.save();c.translate(x+Math.cos(a)*R,y+Math.sin(a)*R);c.rotate(a+Math.PI/2);c.beginPath();const s=R*.06;
  c.moveTo(0,-s);c.lineTo(0,s);const k=Math.floor(r()*4);if(k===0){c.moveTo(0,-s);c.lineTo(s*.7,-s*.3)}if(k===1){c.moveTo(-s*.6,0);c.lineTo(s*.6,0)}if(k===2){c.moveTo(0,0);c.lineTo(s*.7,s*.6);c.moveTo(0,0);c.lineTo(-s*.7,s*.6)}if(k===3){c.moveTo(-s*.6,-s);c.lineTo(s*.6,s)}c.stroke();c.restore()}c.restore()}
function finger(c,x,y,w,h,r){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle='rgba(30,30,45,.6)';c.lineWidth=1.6;const cx=x+w/2,cy=y+h*.58;for(let k=1;k<15;k++){const a=Math.PI*(1+r()*.15);c.beginPath();c.ellipse(cx+(r()-.5)*3,cy,k*3.3,k*4.5,0,a,a+Math.PI*(1.5+r()*.4));c.stroke()}c.restore()}
function zigzag(c,W,H,z=12,top=true,bot=true){c.beginPath();c.moveTo(0,top?z:0);if(top)for(let x=0;x<=W;x+=z)c.lineTo(x,(x/z)%2?0:z);else c.lineTo(W,0);if(bot){c.lineTo(W,H-z);for(let x=W;x>=0;x-=z)c.lineTo(x,(x/z)%2?H:H-z)}else{c.lineTo(W,H);c.lineTo(0,H)}c.closePath()}
function ruled(c,x0,x1,y0,y1,step,col='rgba(70,110,170,.33)'){c.strokeStyle=col;c.lineWidth=1.2;for(let y=y0;y<y1;y+=step){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}}
function leader(c,x0,x1,y){c.save();c.fillStyle='rgba(0,0,0,.45)';for(let x=x0;x<x1;x+=7)c.fillRect(x,y-3,2,2);c.restore()}
function ticketShape(c,W,H,sx,col,r){rr(c,4,4,W-8,H-8,18);c.fillStyle=col;c.fill();c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(sx,4,16,0,7);c.arc(sx,H-4,16,0,7);c.fill();c.restore();c.strokeStyle='#888';c.setLineDash([7,6]);c.lineWidth=2;c.beginPath();c.moveTo(sx,24);c.lineTo(sx,H-24);c.stroke();c.setLineDash([])}


/* ---------- elementos extras (camadas arrastáveis) ---------- */
const LT={symbol:'Símbolo PNG',nota:'Anotação à mão',carimbo:'Carimbo',postit:'Post-it',clipe:'Clipe',grampo:'Grampo',fita:'Fita adesiva',cafe:'Mancha de café',sangue:'Sangue',digital:'Impressão digital',circulo:'Círculo de caneta',seta:'Seta',x:'X vermelho',furo:'Queimadura'};
const LTXT={nota:'olhe atrás do quadro',carimbo:'URGENTE',postit:'não confie nele'};
const LCOL={nota:['#1d2f6b','#1a1a1a','#7a1010','#56534d'],carimbo:['#8b1a1a','#1f3a8a','#1a1a1a','#2f6b2f'],postit:['#f7e36b','#f5a6c0','#9fd3f0','#b6e39a'],circulo:['#d42020','#1d4fbf','#1a1a1a'],seta:['#d42020','#1d4fbf','#1a1a1a'],x:['#d42020','#1a1a1a'],digital:['#2a2a35','#7a0b0b'],fita:['#ebe1be','#d9e6ef','#f1c6c6']};
function drawLayers(c,doc,W,H){(doc.layers||[]).forEach((L,i)=>{const r=rng((L.id||i+1)*7919),k='L#'+i,col=L.c||(LCOL[L.t]||['#d42020'])[0];c.save();c.translate(L.x*W,L.y*H);c.rotate(L.r||0);const s=L.s||1;c.scale(s,s);c.__k=k;
 switch(L.t){
 case'symbol':{const src=SYMBOL_MAP[L.asset]?.file||L.image,im=imgOf(src,()=>onImg&&onImg());if(im){const t=180/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*t,h=im.naturalHeight*t;c.drawImage(im,-w/2,-h/2,w,h);reg(c,k,-w/2,-h/2,w/2,h/2)}else reg(c,k,-90,-90,90,90);break}

 case'nota':{const f=L.f||'Caveat',z=Math.round((HS[f]||36)*1.1);c.font=`${z}px "${f}"`;c.fillStyle=col;const ls=rows(L.text||' '),lh=z*1.15,h=ls.length*lh,w=Math.max(20,...ls.map(l=>c.measureText(l).width));reg(c,k,-w/2-10,-h/2-10,w/2+10,h/2+10);c.textAlign='center';ls.forEach((l,j)=>c.fillText(l,0,-h/2+z*.85+j*lh));break}
 case'carimbo':stamp(c,L.text||'CARIMBO',0,0,0,col,34,r,k);break;
 case'postit':{c.save();c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=10;c.shadowOffsetY=5;c.fillStyle=col;c.fillRect(-90,-90,180,180);c.restore();c.fillStyle='rgba(0,0,0,.06)';c.fillRect(-90,-90,180,26);reg(c,k,-90,-90,90,90);const z=fitSize(c,L.text||'',q=>`${q}px "Permanent Marker"`,150,130,1.15,34,12);c.fillStyle='#1a1a1a';cwrap(c,L.text||'',0,-55+z,150,z*1.15);break}
 case'clipe':{c.strokeStyle='#8e949b';c.lineWidth=5;c.lineCap='round';rr(c,-18,-70,36,140,18);c.stroke();rr(c,-9,-52,18,96,9);c.stroke();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;rr(c,-16,-68,32,136,16);c.stroke();reg(c,k,-24,-76,24,76);break}
 case'grampo':{c.strokeStyle='#9aa0a6';c.lineWidth=4;c.beginPath();c.moveTo(-34,7);c.lineTo(-34,0);c.lineTo(34,0);c.lineTo(34,7);c.stroke();reg(c,k,-42,-14,42,16);break}
 case'fita':{c.fillStyle=col;c.globalAlpha=.75;c.beginPath();c.moveTo(-100,-26);for(let y=-26;y<=26;y+=6.5)c.lineTo(-100+r()*6,y);c.lineTo(100,26);for(let y=26;y>=-26;y-=6.5)c.lineTo(100-r()*6,y);c.closePath();c.fill();c.globalAlpha=1;reg(c,k,-100,-26,100,26);break}
 case'cafe':{c.save();c.globalCompositeOperation='multiply';c.strokeStyle='rgba(110,65,20,.35)';c.lineWidth=7;c.beginPath();c.arc(0,0,70,.3,Math.PI*2-.2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(3,2,62,0,7);c.stroke();const g=c.createRadialGradient(0,0,0,0,0,70);g.addColorStop(0,'rgba(150,100,40,.14)');g.addColorStop(1,'rgba(150,100,40,0)');c.fillStyle=g;c.fillRect(-70,-70,140,140);c.restore();reg(c,k,-76,-76,76,76);break}
 case'sangue':{c.fillStyle='rgba(115,8,8,.92)';c.beginPath();for(let a=0;a<Math.PI*2;a+=.3){const R=26+r()*14;c.lineTo(Math.cos(a)*R,Math.sin(a)*R)}c.closePath();c.fill();for(let j=0;j<16;j++){const an=r()*7,d=40+r()*60;c.beginPath();c.arc(Math.cos(an)*d,Math.sin(an)*d,1+r()*6,0,7);c.fill()}c.fillRect(-4,20,8,60+r()*50);reg(c,k,-80,-80,80,110);break}
 case'digital':{c.strokeStyle=col;c.globalAlpha=.7;c.lineWidth=2;for(let j=1;j<13;j++){const a=Math.PI*(1+r()*.2);c.beginPath();c.ellipse(0,0,j*3.4,j*4.6,0,a,a+Math.PI*(1.5+r()*.4));c.stroke()}c.globalAlpha=1;reg(c,k,-46,-62,46,62);break}
 case'circulo':{c.strokeStyle=col;c.lineWidth=5;c.lineCap='round';for(let j=0;j<2;j++){c.beginPath();c.ellipse((r()-.5)*6,(r()-.5)*4,120+j*6,60+j*4,(r()-.5)*.05,.2,Math.PI*2+.35);c.stroke()}reg(c,k,-130,-68,130,68);break}
 case'seta':{c.strokeStyle=col;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-90,20);c.quadraticCurveTo(0,-30,85,0);c.stroke();c.beginPath();c.moveTo(60,-22);c.lineTo(88,0);c.lineTo(58,20);c.stroke();reg(c,k,-96,-34,96,28);break}
 case'x':{c.strokeStyle=col;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(-34,-34);c.lineTo(34,34);c.moveTo(34,-34);c.lineTo(-34,34);c.stroke();reg(c,k,-42,-42,42,42);break}
 case'furo':{const pts=[];for(let a=0;a<Math.PI*2;a+=.25)pts.push([Math.cos(a)*(40+r()*18),Math.sin(a)*(40+r()*18)]);const pth=m=>{c.beginPath();pts.forEach((p,j)=>j?c.lineTo(p[0]*m,p[1]*m):c.moveTo(p[0]*m,p[1]*m));c.closePath()};pth(1.7);const g=c.createRadialGradient(0,0,30,0,0,105);g.addColorStop(0,'rgba(20,10,0,.95)');g.addColorStop(.6,'rgba(90,50,10,.5)');g.addColorStop(1,'rgba(120,80,30,0)');c.fillStyle=g;c.fill();c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';pth(1);c.fill();c.restore();reg(c,k,-95,-95,95,95);break}
 }c.__k=null;c.restore()})}

/* ---------- efeitos ---------- */
let NP;function noise(c){if(!NP){NP=document.createElement('canvas');NP.width=NP.height=256;const x=NP.getContext('2d'),id=x.createImageData(256,256),q=rng(99);for(let i=0;i<id.data.length;i+=4){const g=q()*255;id.data[i]=id.data[i+1]=id.data[i+2]=g;id.data[i+3]=q()*45}x.putImageData(id,0,0)}return c.createPattern(NP,'repeat')}
function edgePath(W,H,amp,r){const p=new Path2D(),s=()=>6+r()*12,pts=[];for(let x=0;x<W;x+=s())pts.push([x,r()*amp]);for(let y=0;y<H;y+=s())pts.push([W-r()*amp,y]);for(let x=W;x>0;x-=s())pts.push([x,H-r()*amp]);for(let y=H;y>0;y-=s())pts.push([r()*amp,y]);p.moveTo(pts[0][0],pts[0][1]);for(const q of pts)p.lineTo(q[0],q[1]);p.closePath();return p}
function fx(d,c,W,H,v,r){const m=document.createElement('canvas');m.width=d.width;m.height=d.height;m.getContext('2d').drawImage(d,0,0);const a=(v.age||0)/100;
  c.save();c.globalCompositeOperation='multiply';c.fillStyle=`rgba(205,165,95,${a*.45})`;c.fillRect(0,0,W,H);
  const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(120,80,30,${a*.65})`);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.globalAlpha=.35+a*.6;c.fillStyle=noise(c);c.fillRect(0,0,W,H);c.globalAlpha=1;
  for(let i=0;i<Math.round((v.stain||0)/100*6);i++){const x=r()*W,y=r()*H,R=25+r()*70;c.strokeStyle=`rgba(110,65,20,${.12+r()*.18})`;c.lineWidth=2+r()*5;c.beginPath();c.arc(x,y,R,r()*2,r()*2+4+r()*2.3);c.stroke();const b=c.createRadialGradient(x,y,0,x,y,R);b.addColorStop(0,'rgba(150,100,40,.12)');b.addColorStop(1,'rgba(150,100,40,0)');c.fillStyle=b;c.fillRect(x-R,y-R,R*2,R*2)}
  const bl=(v.blood||0)/100;for(let i=0;i<Math.round(bl*10);i++){const x=r()*W,y=r()*H*.9,R=5+r()*20*bl+4;c.fillStyle=`rgba(${100+r()*40|0},8,8,.9)`;c.beginPath();c.arc(x,y,R,0,7);c.fill();const an=r()*7;for(let k=0;k<8;k++){const dd=R+r()*R*3;c.beginPath();c.arc(x+Math.cos(an+k*.3-1)*dd,y+Math.sin(an+k*.3-1)*dd,r()*R*.3+1,0,7);c.fill()}if(r()<.4){c.fillRect(x-R*.2,y,R*.4,R*2+r()*80);c.beginPath();c.arc(x,y+R*2+40,R*.35,0,7);c.fill()}}
  if(bl>.5){c.strokeStyle='rgba(110,10,10,.55)';c.lineCap='round';c.lineWidth=16;c.beginPath();const sx=r()*W*.4;c.moveTo(sx,H*.75);c.lineTo(sx+60+r()*140,H*.72+r()*30);c.stroke()}
  if(v.fold){const fl=[[0,H/3,W,H/3],[0,2*H/3,W,2*H/3],[W/2,0,W/2,H]];for(const[x1,y1,x2,y2]of fl){const vt=x1===x2;c.globalCompositeOperation='multiply';c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.globalCompositeOperation='screen';c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x1+(vt?2:0),y1+(vt?0:2));c.lineTo(x2+(vt?2:0),y2+(vt?0:2));c.stroke()}}
  c.restore();
  const water=(v.water||0)/100,wrinkle=(v.wrinkle||0)/100,dirt=(v.dirt||0)/100,fade=(v.fade||0)/100,char=(v.char||0)/100;
  c.save();c.globalCompositeOperation='multiply';
  for(let i=0;i<Math.ceil(water*9);i++){const x=r()*W,y=r()*H,R=(.09+r()*.23)*Math.min(W,H);const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(115,113,94,.015)');g.addColorStop(.8,`rgba(87,96,81,${water*.22})`);g.addColorStop(1,'rgba(110,120,90,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2)}
  for(let i=0;i<Math.ceil(dirt*550);i++){const x=r()*W,y=r()*H,R=1+r()*3.5;c.fillStyle=`rgba(58,51,42,${dirt*(.08+r()*.27)})`;c.fillRect(x,y,R,R*(1+r()))}
  for(let i=0;i<Math.ceil(wrinkle*23);i++){const x=r()*W,y=r()*H,dx=(r()-.5)*W*.65,dy=(r()-.5)*H*.4;c.strokeStyle=`rgba(65,45,26,${wrinkle*.17})`;c.lineWidth=1+r()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.45,y+dy*.3);c.lineTo(x+dx,y+dy);c.stroke();c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,255,255,${wrinkle*.35})`;c.beginPath();c.moveTo(x+2,y+2);c.lineTo(x+dx*.45+2,y+dy*.3+2);c.lineTo(x+dx+2,y+dy+2);c.stroke();c.globalCompositeOperation='multiply'}
  for(let i=0;i<Math.ceil(char*4);i++){const x=r()*W,y=r()*H,R=(.05+r()*.12)*Math.min(W,H);const g=c.createRadialGradient(x,y,R*.16,x,y,R);g.addColorStop(0,`rgba(30,14,4,${char*.8})`);g.addColorStop(.5,`rgba(116,60,16,${char*.42})`);g.addColorStop(1,'rgba(130,75,25,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2)}
  c.globalCompositeOperation='screen';if(fade){c.fillStyle=`rgba(222,215,192,${fade*.43})`;c.fillRect(0,0,W,H)}c.restore();if(v.stp)stamp(c,v.stp,W*(.5+r()*.25),H*(.2+r()*.6),(r()-.5)*.5,v.stpc,Math.min(40,W/14),r,'stp');
  if(v.scanStyle&&v.scanStyle!=='natural'){const mode=v.scanStyle;c.save();
    if(mode==='mono'||mode==='scan'||mode==='thermal'){c.globalCompositeOperation='saturation';c.fillStyle='#929292';c.fillRect(0,0,W,H)}
    c.globalCompositeOperation='multiply';
    if(mode==='carbon'){c.fillStyle='rgba(122,136,172,.20)';c.fillRect(0,0,W,H)}
    if(mode==='thermal'){c.fillStyle='rgba(172,159,128,.14)';c.fillRect(0,0,W,H);c.globalCompositeOperation='screen';c.fillStyle='rgba(195,185,155,.22)';c.fillRect(0,0,W,H);c.globalCompositeOperation='multiply'}
    if(mode==='scan'||mode==='mono'){const x=Math.max(0,W-12-r()*8);c.fillStyle='rgba(60,60,60,.055)';c.fillRect(x,0,2,H);for(let i=0;i<Math.ceil(H/17);i++){c.fillStyle='rgba(48,48,48,.018)';c.fillRect(0,r()*H,W,.6+r()*.6)}}
    c.globalAlpha=mode==='thermal'?.50:.28;c.fillStyle=noise(c);c.fillRect(0,0,W,H);c.restore();
  }
  c.save();c.globalCompositeOperation='destination-in';c.drawImage(m,0,0,W,H);c.restore();
  if(v.edge&&v.edge!=='lisa'){const burn=v.edge==='queimada',p=edgePath(W,H,burn?20:8,r);c.save();c.globalCompositeOperation='source-atop';if(burn){for(const[lw,al,col]of[[60,.25,'60,32,8'],[30,.45,'40,20,5'],[10,.9,'15,8,2']]){c.lineWidth=lw;c.strokeStyle=`rgba(${col},${al})`;c.stroke(p)}}else{c.lineWidth=3;c.strokeStyle='rgba(255,252,240,.8)';c.stroke(p)}c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.fillStyle='#000';c.fill(p);c.restore()}
  if(v.corner&&v.corner!=='none'){c.save();const corner=v.corner,sz=Math.min(W,H)*.18;c.translate(corner.includes('r')?W:0,corner.includes('b')?H:0);c.scale(corner.includes('r')?-1:1,corner.includes('b')?-1:1);c.beginPath();c.moveTo(-2,-2);c.lineTo(sz,-2);for(let i=0;i<=10;i++){const a=i/10;c.lineTo(sz*(1-a),sz*a+(i===10?0:(r()-.5)*15))}c.lineTo(-2,sz);c.closePath();c.globalCompositeOperation='destination-out';c.fill();c.restore()}}
function compose(d,W,H,v,r,S){const pad=v.bg==='none'?30:70,o=document.createElement('canvas');o.width=Math.round((W+pad*2)*S);o.height=Math.round((H+pad*2)*S);const c=o.getContext('2d');c.scale(S,S);const OW=W+pad*2,OH=H+pad*2;
  if(v.bg==='mesa'){c.fillStyle='#3b2a1d';c.fillRect(0,0,OW,OH);for(let i=0;i<70;i++){c.strokeStyle=`rgba(0,0,0,${.06+r()*.12})`;c.lineWidth=r()*3;const y=r()*OH;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(OW/3,y+(r()-.5)*30,OW*2/3,y+(r()-.5)*30,OW,y+(r()-.5)*20);c.stroke()}}
  else if(v.bg==='escuro'){c.fillStyle='#141514';c.fillRect(0,0,OW,OH)}
  c.translate(OW/2,OH/2);if(v.tilt)c.rotate((r()-.5)*.05);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=(v.bg==='none'?14:26)*S;c.shadowOffsetY=6*S;o.M=c.getTransform();c.drawImage(d,-W/2,-H/2,W,H);return o}

const FX=o=>{const d={fontOverride:'',scanStyle:'natural',water:0,wrinkle:0,dirt:0,fade:0,char:0,corner:'none',age:30,stain:15,blood:0,fold:false,edge:'lisa',stp:'',stpc:'#8b1a1a',tilt:true,bg:'none',...o};return[['_','Efeitos','h'],['fontOverride','Fonte de todo o documento','s',d.fontOverride,FONT_OPTIONS],['scanStyle','Acabamento de impressão','s',d.scanStyle,[['natural','Original'],['scan','Digitalização de escritório'],['mono','Fotocópia monocromática'],['thermal','Papel térmico desbotado'],['carbon','Cópia carbono']]],['water','Papel molhado','n',d.water,[0,100]],['wrinkle','Papel amassado','n',d.wrinkle,[0,100]],['dirt','Poeira / sujeira','n',d.dirt,[0,100]],['fade','Desbotamento de tinta','n',d.fade,[0,100]],['char','Marcas de chamuscado','n',d.char,[0,100]],['corner','Canto arrancado','s',d.corner,[['none','Nenhum'],['tl','Superior esquerdo'],['tr','Superior direito'],['bl','Inferior esquerdo'],['br','Inferior direito']]],['age','Envelhecimento','n',d.age,[0,100]],['stain','Manchas de café/água','n',d.stain,[0,100]],['blood','Sangue','n',d.blood,[0,100]],['fold','Marcas de dobra','k',d.fold],['edge','Bordas','s',d.edge,[['lisa','Lisas'],['rasgada','Rasgadas'],['queimada','Queimadas']]],['stp','Carimbo (vazio = sem carimbo)','t',d.stp],['stpc','Cor do carimbo','c',d.stpc],['tilt','Leve inclinação','k',d.tilt],['bg','Fundo da imagem','s',d.bg,[['none','Transparente'],['mesa','Mesa de madeira'],['escuro','Escuro']]]]};
function fields(t){return t.all||(t.all=t.f.concat(FX(t.fx||{})))}

/* ---------- valores e montagem ---------- */
const IMGC=Object.create(null);
function imgOf(src,cb){if(!src)return null;let im=IMGC[src];if(!im){im=IMGC[src]=new Image();im.onload=()=>cb&&cb();im.onerror=()=>{delete IMGC[src]};im.src=src}return im.complete&&im.naturalWidth?im:null}
let onImg=null;
function vals(doc){const t=modelFor(doc),s=doc.v||{},o={};for(const f of fields(t)){if(f[2]==='h')continue;o[f[0]]=f[2]==='i'?imgOf((doc.img||{})[f[0]],()=>onImg&&onImg()):(s[f[0]]??f[3])}if(t.L)for(const k in t.L)if(o[k]===undefined)o[k]=t.L[k];o.fotoZ=s.fotoZ;o.fotoX=s.fotoX;o.fotoY=s.fotoY;o.seed=doc.seed??(11+T.indexOf(TM[doc.tid])*7);return o}
function overrideFont(c,v){if(!v.fontOverride||!FONT_OPTIONS.some(x=>x[0]===v.fontOverride))return()=>{};const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');if(!d?.set)return()=>{};Object.defineProperty(c,'font',{configurable:true,get(){return d.get.call(c)},set(value){const m=String(value).match(/^(.*?\d+(?:\.\d+)?px)\s+.+$/);d.set.call(c,m?m[1]+' "'+v.fontOverride+'", "Noto Sans", sans-serif':value)}});return()=>delete c.font}
function build(doc,S,track){const t=modelFor(doc),v=vals(doc),W=t.W;let H=t.H;CV=v;
  if(t.grow){const m=document.createElement('canvas');m.width=m.height=2;let h=H;try{const mc=m.getContext('2d');overrideFont(mc,v);h=t.draw(mc,v,rng(v.seed),W,99999)||H}catch(e){}H=Math.min(3200,Math.max(t.H,Math.ceil(h)))}
  const d=document.createElement('canvas');d.width=Math.round(W*S);d.height=Math.round(H*S);const c=d.getContext('2d');c.scale(S,S);
  if(track){HITS={};HITTEXT=[];HITMETA={};TV=fields(t).filter(f=>f[2]==='t'||f[2]==='a').map(f=>({k:f[0],ty:f[2],v:String(v[f[0]]??'')}));const of=c.fillText;
    c.fillText=function(s,x,y,mw){
      mw===undefined?of.call(this,s,x,y):of.call(this,s,x,y,mw);s=String(s??'');
      let k=this.__k||match(s);if(!k)return;
      const row=k.match(/^(\w+)#(\d+)$/);
      if(row&&row[1]!=='L'&&s.trim()){
        const raw=String(v[row[1]]??'').split('\n')[+row[2]]||'';
        if(raw.includes(';')){
          const actual=s.trim().toLocaleLowerCase(),cells=raw.split(';');
          const j=cells.findIndex((cell,j)=>cell.trim().toLocaleLowerCase()===actual&&!HITMETA[k+'@c'+j]);
          if(j>=0){k+='@c'+j;HITMETA[k]={label:'Coluna '+(j+1)}}
        }
      }

      const m=this.measureText(s),f=parseFloat(this.font.match(/(\d+(?:\.\d+)?)px/)?.[1])||16;
      const asc=m.fontBoundingBoxAscent||m.actualBoundingBoxAscent||f*.8,desc=m.fontBoundingBoxDescent||m.actualBoundingBoxDescent||f*.2;
      const squash=mw!==undefined&&m.width>mw?mw/m.width:1;
      const align=this.textAlign==='center'?0.5:['right','end'].includes(this.textAlign)?1:0;
      const left=x-m.width*squash*align;
      reg(this,k,left-3,y-asc-2,left+Math.max(5,m.width*squash)+3,y+desc+2);
      HITTEXT.push({k,s,font:this.font,left,y,asc,desc,squash,M:this.getTransform()});
    }}
  const resetFont=overrideFont(c,v);try{t.draw(c,v,rng(v.seed),W,H)}catch(e){console.error(t.id,e)}finally{resetFont()}c.__k=null;c.textAlign='left';c.globalAlpha=1;c.globalCompositeOperation='source-over';try{drawLayers(c,doc,W,H)}catch(e){console.log('layers',e)}fx(d,c,W,H,v,rng(v.seed+1));const o=compose(d,W,H,v,rng(v.seed+2),S);
  if(track){LASTO={M:o.M,W,H};LAST=[];for(const k in HITS){const[a,b,e,f]=HITS[k];let q=[1e9,1e9,-1e9,-1e9];for(const[x,y]of[[a,b],[e,b],[a,f],[e,f]]){const p=o.M.transformPoint({x:x/S-W/2,y:y/S-H/2});q=[Math.min(q[0],p.x),Math.min(q[1],p.y),Math.max(q[2],p.x),Math.max(q[3],p.y)]}LAST.push({k,x:q[0],y:q[1],w:q[2]-q[0],h:q[3]-q[1],...(HITMETA[k]||{})})}
    // Combine the text's original transform with paper rotation and centering.
    const toFinal=o.M.translate(-W/2,-H/2).scale(1/S);
    LASTTEXT=HITTEXT.map(run=>({...run,M:toFinal.multiply(run.M)}));
    HITS=null;HITTEXT=null;HITMETA=null
  }
  return o}
