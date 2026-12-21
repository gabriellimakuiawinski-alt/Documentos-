/* Novos modelos: manuscritos, identificação e oficiais */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* ===== MANUSCRITOS ===== */
add({id:'bilhete',cat:'Manuscritos',name:'Bilhete',W:620,H:360,grow:true,fx:{age:20,stain:10,edge:'rasgada'},f:[
 ['texto','Texto','a','Não vá ao porão sozinho.\nEles escutam.'],['assin','Assinatura (opcional)','t','— M.'],['papel','Papel','s','caderno',[['caderno','Folha de caderno'],['guardanapo','Guardanapo'],['pardo','Papel pardo']]],['fonte','Letra','s','Permanent Marker',HFO],['tinta','Tinta','s','#1a1a1a',INKS]],
 draw(c,v,r,W,H){c.fillStyle={caderno:'#f6f3ea',guardanapo:'#fbfaf6',pardo:'#c9a877'}[v.papel];c.fillRect(0,0,W,H);const z=Math.round(HS[v.fonte]*1.35),lh=Math.round(z*1.3),y0=50+lh;
  if(v.papel==='caderno')ruled(c,0,W,y0+10,H-10,lh);if(v.papel==='guardanapo'){c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=2;c.strokeRect(22,22,W-44,H-44);for(let x=40;x<W-30;x+=26){c.beginPath();c.arc(x,32,4,0,7);c.stroke();c.beginPath();c.arc(x,H-32,4,0,7);c.stroke()}}
  c.fillStyle=v.tinta;c.font=`${z}px "${v.fonte}"`;let y=wrap(c,v.texto,52,y0,W-100,lh,{r,j:2});if(v.assin){c.font=`${Math.round(z*.85)}px "${v.fonte}"`;c.textAlign='right';c.fillText(v.assin,W-50,y);y+=lh}return y+20}});
add({id:'caderno',cat:'Manuscritos',name:'Caderno de investigação',W:820,H:1060,grow:true,fx:{age:15,stain:15},lp:{notas:{label:'Anotação'}},f:[
 ['titulo','Título','t','Caso: luzes no Morro Velho'],
 ['notas','Anotações','a','- 3 desaparecidos desde agosto\n- todos passaram pela Estação Norte\n> padre Anselmo mentiu sobre a chave\n! símbolo igual ao do diário da Marta\n~ hipótese: animal selvagem\n- conversar com a Dona Rita amanhã','Uma por linha. "-" marcador, ">" seta, "!" circulado, "~" riscado.'],
 ['rabiscos','Rabiscos na margem','k',true],['fonte','Letra','s','Caveat',HFO],['tinta','Tinta','s','#1d2f6b',INKS]],
 draw(c,v,r,W,H){c.fillStyle='#f5f3ec';c.fillRect(0,0,W,H);c.strokeStyle='rgba(90,130,170,.18)';c.lineWidth=1;for(let x=0;x<W;x+=30){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=30){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.fillStyle=c.strokeStyle=v.tinta;c.font=hand(v,1.35);c.textAlign='left';c.fillText(v.titulo,60,110);const tw=Math.min(c.measureText(v.titulo).width,W-100);c.lineWidth=2.5;for(const d of[0,8]){c.beginPath();c.moveTo(58,122+d);c.quadraticCurveTo(60+tw/2,118+d+r()*8,62+tw,122+d);c.stroke()}
  const z=HS[v.fonte],lh=Math.round(z*1.25);let y=190;c.lineCap='round';
  rows(v.notas).forEach((raw,i)=>{const s=raw.trim();if(!s){y+=lh*.5;return}const k=s[0],tx=('-!>~'.includes(k)?s.slice(1):s).trim(),x=110,ls=(c.font=hand(v),lines(c,tx,W-230));const y1=y-z*.9,y2=y+(ls.length-1)*lh+z*.35;
   item(c,'notas',i,60,y1-6,W-90,y2+6);c.fillStyle=c.strokeStyle=v.tinta;c.lineWidth=2.5;
   if(k==='-'){c.beginPath();c.arc(85,y-z*.3,4,0,7);c.fill()}
   if(k==='>'){c.beginPath();c.moveTo(62,y-z*.3);c.quadraticCurveTo(78,y-z*.6,96,y-z*.3);c.stroke();c.beginPath();c.moveTo(88,y-z*.55);c.lineTo(97,y-z*.3);c.lineTo(87,y-z*.08);c.stroke()}
   let mw=0;ls.forEach((l,j)=>{c.save();c.translate(x,y+j*lh);c.rotate((r()-.5)*.012);c.fillText(l,0,0);c.restore();const w=c.measureText(l).width;mw=Math.max(mw,w);if(k==='~'){c.beginPath();c.moveTo(x-4,y+j*lh-z*.3);c.lineTo(x+w+4,y+j*lh-z*.32+r()*3);c.stroke()}});
   if(k==='!'){c.strokeStyle='#a01818';c.lineWidth=3;c.beginPath();c.ellipse(x+mw/2,(y1+y2)/2,mw/2+26,(y2-y1)/2+16,(r()-.5)*.05,0,Math.PI*2.1);c.stroke()}
   endItem(c);y+=ls.length*lh+lh*.35});
  if(v.rabiscos){c.strokeStyle=v.tinta;c.lineWidth=2;const mx=W-60;let sy=160+r()*80;c.beginPath();for(let a=0;a<18;a+=.2){const R=a*1.6;c.lineTo(mx+Math.cos(a)*R,sy+Math.sin(a)*R)}c.stroke();
   sy+=180;c.font='60px "Reenie Beanie"';c.fillStyle=v.tinta;c.textAlign='center';c.fillText('?',mx,sy);sy+=120;c.beginPath();for(let i=0;i<=5;i++){const a=i*4*Math.PI/5-Math.PI/2;c.lineTo(mx+Math.cos(a)*22,sy+Math.sin(a)*22)}c.stroke()}
  return y+60}});
add({id:'lista',cat:'Manuscritos',name:'Lista de tarefas',W:560,H:700,grow:true,fx:{age:10,stain:10},lp:{itens:{label:'Item'}},f:[
 ['titulo','Título','t','Comprar amanhã'],['itens','Itens','a','x velas brancas (12)\nx sal grosso\ngiz\n~ espelho\nfósforos\npilhas pra lanterna\nNÃO esquecer a chave do porão','Um por linha. "x " no início marca como feito, "~" risca.'],
 ['fonte','Letra','s','Caveat',HFO],['tinta','Tinta','s','#1a1a1a',INKS],['cor','Cor do bloco','c','#c84b4b']],
 draw(c,v,r,W,H){c.fillStyle='#fbf8ef';c.fillRect(0,0,W,H);c.fillStyle=v.cor;c.fillRect(0,0,W,46);c.fillStyle='rgba(0,0,0,.15)';c.fillRect(0,46,W,3);
  const z=HS[v.fonte],lh=Math.round(z*1.55);ruled(c,0,W,160,H-10,lh,'rgba(70,110,170,.25)');c.fillStyle=c.strokeStyle=v.tinta;c.font=hand(v,1.25);c.textAlign='left';c.fillText(v.titulo,40,114);
  let y=160-8;c.lineWidth=2.4;c.lineCap='round';rows(v.itens).forEach((raw,i)=>{const s=raw.trim();if(!s)return;const done=/^x\s/i.test(s),st=s[0]==='~',tx=done?s.slice(2):st?s.slice(1).trim():s;c.font=hand(v);
   const ls=lines(c,tx,W-140),y1=y-z,y2=y+(ls.length-1)*lh+8;item(c,'itens',i,30,y1-4,W-20,y2+4);c.fillStyle=c.strokeStyle=v.tinta;
   c.strokeRect(46,y-z*.75,z*.62,z*.62);if(done){c.beginPath();c.moveTo(48,y-z*.45);c.lineTo(46+z*.25,y-z*.12);c.lineTo(52+z*.7,y-z*1.05);c.stroke()}
   ls.forEach((l,j)=>{c.fillText(l,96,y+j*lh);if(st||done){const w=c.measureText(l).width;if(st){c.beginPath();c.moveTo(92,y+j*lh-z*.3);c.lineTo(100+w,y+j*lh-z*.28);c.stroke()}}});endItem(c);y+=ls.length*lh});return y+40}});
add({id:'ameaca',cat:'Manuscritos',name:'Recado em recortes',W:860,H:520,grow:true,fx:{age:10,stain:5,tilt:true},f:[
 ['texto','Texto','a','SABEMOS O QUE VOCÊ VIU\nFIQUE CALADO\nOU SERÁ O PRÓXIMO'],['papel','Papel','s','branco',[['branco','Branco'],['pardo','Pardo'],['jornal','Jornal velho']]]],
 draw(c,v,r,W,H){c.fillStyle={branco:'#f4f2ec',pardo:'#c9a877',jornal:'#e4ddc9'}[v.papel];c.fillRect(0,0,W,H);if(v.papel==='jornal'){c.fillStyle='rgba(0,0,0,.07)';for(let y=20;y<H;y+=9)c.fillRect(20+(y%3)*4,y,W-40-(y*7)%60,3)}
  const FF=['Archivo','"Playfair Display"','"Old Standard TT"','"Special Elite"','Roboto','"Archivo Narrow"','"Courier Prime"'],BG=['#ffffff','#f3e9a8','#111111','#e8d2d2','#cfe0f0','#ececec','#d9c7a3','#b3261e'];
  c.__k='texto';let y=50;const pieces=[];for(const ln of rows(v.texto)){let line=[],lw=0;const words=ln.split(/\s+/).filter(Boolean);
   const flush=()=>{if(!line.length)return;const h=Math.max(...line.filter(p=>!p.sp).map(p=>p.h));let x=(W-lw)/2;for(const p of line){if(p.sp){x+=p.w;continue}p.x=x;p.y=y+h/2;pieces.push(p);x+=p.w}y+=h+16;line=[];lw=0};
   for(const w of words){const ws=[...w].map(ch=>{const sz=46+r()*28,fam=FF[Math.floor(r()*FF.length)],wt=r()>.5?800:400,bg=BG[Math.floor(r()*BG.length)],up=r()>.25;c.font=F(wt===800&&fam.includes('Playfair')?900:wt,sz,fam);const s=up?ch.toUpperCase():ch.toLowerCase();return{s,font:c.font,bg,fg:bg==='#111111'||bg==='#b3261e'?'#f4f4f4':'#111',w:c.measureText(s).width+16,h:sz*1.2,rot:(r()-.5)*.3}});
    const ww=ws.reduce((a,p)=>a+p.w+3,0);if(lw&&lw+ww>W-80)flush();if(lw){line.push({sp:1,w:22});lw+=22}ws.forEach(p=>{line.push(p);lw+=p.w+3});}flush();y+=10}
  for(const p of pieces){c.save();c.translate(p.x+p.w/2,p.y);c.rotate(p.rot);c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle=p.bg;c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.shadowColor='transparent';c.fillStyle=p.fg;c.font=p.font;c.textAlign='center';c.textBaseline='middle';c.fillText(p.s,0,p.h*.04);c.restore()}
  c.textBaseline='alphabetic';c.__k=null;return y+30}});
add({id:'ritual',cat:'Manuscritos',name:'Anotações de ritual',W:820,H:1060,fx:{age:45,stain:20,blood:15,edge:'queimada'},f:[
 ['titulo','Título','t','Ritual de Selamento'],['simbolo','Símbolo central','s','circulo',[['circulo','Círculo de transmutação'],['pentagrama','Estrela'],['olho','Olho']]],
 ['notas','Anotações','a','Desenhar com sal ao redor do alvo. Nunca deixar o círculo aberto.\nTrês velas: norte, leste, oeste. A quarta só depois que ele responder.\nSe a chama ficar azul, PARE.','A letra diminui sozinha se o texto for longo.'],
 ['fonte','Letra','s','Homemade Apple',HFO],['tinta','Tinta','s','#6e0b0b',[['#6e0b0b','Sangue'],['#1a1a1a','Preta'],['#1d2f6b','Azul']]]],
 draw(c,v,r,W,H){c.fillStyle='#e6d8b8';c.fillRect(0,0,W,H);c.fillStyle=v.tinta;c.font=hand(v,1.4);fitT(c,v.titulo,W/2,100,W-100,'center');
  const cx=W/2,cy=470,R=290;c.strokeStyle=v.tinta;c.lineWidth=4;c.beginPath();c.arc(cx,cy,R,0,7);c.stroke();c.lineWidth=2;c.beginPath();c.arc(cx,cy,R-26,0,7);c.stroke();runes(c,cx,cy,R-13,28,r,v.tinta,2.5);
  if(v.simbolo==='circulo'){sigil(c,cx,cy,R*.78,r,v.tinta,3);runes(c,cx,cy,R*.5,12,r,v.tinta,2)}
  if(v.simbolo==='pentagrama'){c.lineWidth=4;c.beginPath();for(let i=0;i<=5;i++){const a=i*4*Math.PI/5-Math.PI/2;c.lineTo(cx+Math.cos(a)*R*.86,cy+Math.sin(a)*R*.86)}c.stroke();c.beginPath();c.arc(cx,cy,R*.33,0,7);c.stroke()}
  if(v.simbolo==='olho'){c.lineWidth=5;c.beginPath();c.moveTo(cx-R*.7,cy);c.quadraticCurveTo(cx,cy-R*.62,cx+R*.7,cy);c.quadraticCurveTo(cx,cy+R*.62,cx-R*.7,cy);c.stroke();c.beginPath();c.arc(cx,cy,R*.22,0,7);c.stroke();c.fillStyle=v.tinta;c.beginPath();c.arc(cx,cy,R*.1,0,7);c.fill();for(let i=0;i<14;i++){const a=i/14*Math.PI*2;c.beginPath();c.moveTo(cx+Math.cos(a)*R*.38,cy+Math.sin(a)*R*.38);c.lineTo(cx+Math.cos(a)*R*.5,cy+Math.sin(a)*R*.5);c.stroke()}}
  const base=HS[v.fonte],z=fitSize(c,v.notas,s=>`${s}px "${v.fonte}"`,W-120,H-800-30,1.45,base,Math.round(base*.5));c.fillStyle=v.tinta;wrap(c,v.notas,60,800+z,W-120,Math.round(z*1.45),{r,j:2})}});
add({id:'grimorio',cat:'Manuscritos',name:'Página de grimório',W:800,H:1100,grow:true,fx:{age:55,stain:25,edge:'queimada'},f:[
 ['titulo','Título do capítulo','t','Do Chamado às Coisas Sem Nome'],
 ['texto','Texto','a','Quando a lua se esconder pela terceira noite, o que dorme sob a terra há de ouvir o próprio nome. Que nenhum vivente o pronuncie em voz alta, pois a voz é porta e a porta não sabe a quem se fecha.\nAquele que desejar selá-lo deverá traçar o círculo com sal e cinza, e permanecer dentro dele até o canto do primeiro galo, sem olhar para trás, ainda que o chamem com a voz da própria mãe.'],
 ['ilustra','Ilustração no fim','k',true],['legenda','Legenda da ilustração','t','fig. iii — o selo de contenção'],['cor','Cor da capitular','c','#7a1010']],
 draw(c,v,r,W,H){c.fillStyle='#e9dcc0';c.fillRect(0,0,W,H);c.strokeStyle='#5a3d1e';c.lineWidth=3;c.strokeRect(34,34,W-68,H-68);c.lineWidth=1;c.strokeRect(44,44,W-88,H-88);for(const[x,y]of[[34,34],[W-34,34],[34,H-34],[W-34,H-34]]){c.fillStyle='#5a3d1e';c.beginPath();c.arc(x,y,8,0,7);c.fill()}
  c.fillStyle='#2b1d0e';c.font=F(400,32,'"IM Fell English"');let y=cwrap(c,v.titulo,W/2,120,W-180,40);c.strokeStyle='#5a3d1e';c.lineWidth=1.5;c.beginPath();c.moveTo(W/2-150,y-14);c.lineTo(W/2+150,y-14);c.stroke();c.beginPath();c.arc(W/2,y-14,5,0,7);c.fill();y+=30;
  const t=String(v.texto||'').trim(),cap=t[0]||'',rest=t.slice(1),lh=31,x0=80,maxW=W-160;c.__k='texto';
  if(cap){c.fillStyle=v.cor;c.fillRect(x0,y-26,96,96);c.strokeStyle='#e9dcc0';c.lineWidth=2;c.strokeRect(x0+6,y-20,84,84);c.fillStyle='#f3e7c8';c.font=F(400,78,'"IM Fell English"');c.textAlign='center';c.fillText(cap.toUpperCase(),x0+48,y+52);c.strokeStyle='#d8b25a';c.lineWidth=1.5;c.beginPath();c.arc(x0+48,y+22,44,0,7);c.stroke()}
  c.fillStyle='#2b1d0e';c.font=F(400,21,'"IM Fell English"');c.textAlign='left';const sp=c.measureText(' ').width;let li=0;
  for(const para of rest.split('\n')){let line='',first=li===0;for(const w of para.split(/\s+/).filter(Boolean)){const ind=li<3&&cap?112:0,mw=maxW-ind,tt=line?line+' '+w:w;if(line&&c.measureText(tt).width>mw){c.fillText(line,x0+ind,y);y+=lh;li++;line=w}else line=tt}if(line){c.fillText(line,x0+(li<3&&cap?112:0),y);y+=lh;li++}y+=10;if(li<3)li=3}
  c.__k=null;if(v.ilustra){y+=30;sigil(c,W/2,y+150,140,r,'#3b2612',2.5);runes(c,W/2,y+150,165,22,r,'#3b2612',2);y+=330;c.font='italic 400 18px "IM Fell English"';c.fillStyle='#3b2612';fitT(c,v.legenda,W/2,y,W-200,'center');y+=20}
  return y+90}});
add({id:'mapa',cat:'Manuscritos',name:'Mapa desenhado à mão',W:1000,H:760,fx:{age:40,stain:15,fold:true},lp:{locais:{label:'Local'}},f:[
 ['titulo','Título','t','Caminho até a clareira'],['locais','Locais (na ordem do caminho)','a','Casa dos Ribeiro\nPonte velha\nIgreja abandonada\nCemitério\nClareira','Um por linha. Palavras como casa, igreja, ponte, rio, lago, cemitério e mata mudam o desenho. O último ganha um X.'],
 ['nota','Anotação','t','não siga as luzes!'],['fonte','Letra','s','Caveat',HFO],['tinta','Tinta','s','#1a1a1a',INKS]],
 draw(c,v,r,W,H){c.fillStyle='#efe6cf';c.fillRect(0,0,W,H);const ink=v.tinta,L=rows(v.locais).map((s,i)=>({s:s.trim(),i})).filter(o=>o.s),n=L.length;c.strokeStyle=c.fillStyle=ink;c.lineCap='round';
  c.font=hand(v,1.35);c.textAlign='left';c.fillText(v.titulo,40,72);
  const has=(s,ks)=>ks.some(k=>s.includes(k)),any=k=>L.some(o=>norm(o.s).includes(k));if(['ponte','rio','sild','jogi','мост','рек'].some(any)){c.strokeStyle='rgba(60,90,130,.6)';c.lineWidth=10;c.beginPath();for(let y=0;y<=H;y+=20)c.lineTo(W*.46+Math.sin(y/70)*40,y);c.stroke();c.strokeStyle=ink}
  c.lineWidth=2;for(let i=0;i<34;i++){const x=40+r()*(W-80),y=120+r()*(H-160);c.beginPath();c.moveTo(x,y+12);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y-6,7+r()*4,0,7);c.stroke()}
  const P=L.map((o,k)=>({...o,x:140+(n>1?k*(W-300)/(n-1):(W-300)/2)+(r()-.5)*60,y:Math.min(H-110,Math.max(180,600-(n>1?k*380/(n-1):190)+(r()-.5)*150))}));
  c.setLineDash([12,10]);c.lineWidth=3;c.beginPath();P.forEach((p,k)=>{if(!k)c.moveTo(p.x,p.y);else{const q=P[k-1];c.quadraticCurveTo((p.x+q.x)/2+(r()-.5)*80,(p.y+q.y)/2+(r()-.5)*80,p.x,p.y)}});c.stroke();c.setLineDash([]);
  P.forEach((p,k)=>{const s=norm(p.s),last=k===n-1;item(c,'locais',p.i,p.x-60,p.y-60,p.x+170,p.y+40);c.strokeStyle=c.fillStyle=ink;c.lineWidth=3;
   if(last){c.strokeStyle='#a01818';c.lineWidth=7;c.beginPath();c.moveTo(p.x-24,p.y-24);c.lineTo(p.x+24,p.y+24);c.moveTo(p.x+24,p.y-24);c.lineTo(p.x-24,p.y+24);c.stroke();c.strokeStyle=ink}
   else if(has(s,['tuletorn','farol','маяк'])){c.strokeRect(p.x-10,p.y-50,20,60);c.beginPath();c.moveTo(p.x-14,p.y-50);c.lineTo(p.x,p.y-64);c.lineTo(p.x+14,p.y-50);c.stroke();for(const a of[-.4,.4]){c.beginPath();c.moveTo(p.x,p.y-56);c.lineTo(p.x+Math.sin(a)*60,p.y-56-Math.cos(a)*14);c.stroke()}}
   else if(has(s,['igreja','kirik','церк','храм'])){c.strokeRect(p.x-18,p.y-18,36,30);c.beginPath();c.moveTo(p.x-22,p.y-18);c.lineTo(p.x,p.y-38);c.lineTo(p.x+22,p.y-18);c.moveTo(p.x,p.y-38);c.lineTo(p.x,p.y-56);c.moveTo(p.x-7,p.y-49);c.lineTo(p.x+7,p.y-49);c.stroke()}
   else if(has(s,['casa','talu','maja','дом','изб'])){c.strokeRect(p.x-18,p.y-16,36,28);c.beginPath();c.moveTo(p.x-22,p.y-16);c.lineTo(p.x,p.y-36);c.lineTo(p.x+22,p.y-16);c.stroke();c.strokeRect(p.x-5,p.y-2,10,14)}
   else if(has(s,['cemit','kalmist','кладб'])){for(const dx of[-20,0,20]){c.beginPath();c.moveTo(p.x+dx,p.y+10);c.lineTo(p.x+dx,p.y-18);c.moveTo(p.x+dx-8,p.y-9);c.lineTo(p.x+dx+8,p.y-9);c.stroke()}}
   else if(has(s,['ponte','sild','мост'])){c.beginPath();c.moveTo(p.x-30,p.y-8);c.lineTo(p.x+30,p.y-8);c.moveTo(p.x-30,p.y+8);c.lineTo(p.x+30,p.y+8);c.stroke()}
   else if(has(s,['lago','jarv','озер'])){c.beginPath();c.ellipse(p.x,p.y,40,20,0,0,7);c.stroke()}
   else if(has(s,['mata','floresta','clareira','mets','raba','hiis','лес','рощ','болот'])){for(const[dx,dy]of[[-18,0],[0,-10],[18,2]]){c.beginPath();c.arc(p.x+dx,p.y+dy-10,10,0,7);c.stroke();c.beginPath();c.moveTo(p.x+dx,p.y+dy);c.lineTo(p.x+dx,p.y+dy+12);c.stroke()}}
   else{c.beginPath();c.arc(p.x,p.y,9,0,7);c.fill()}
   c.fillStyle=last?'#a01818':ink;c.font=hand(v);const lw2=Math.min(190,c.measureText(p.s).width);if(p.x+32+lw2>W-20)fitT(c,p.s,p.x-32,p.y+8,190,'right');else fitT(c,p.s,p.x+32,p.y+8,190);endItem(c)});
  const cx=W-80,cy=110;c.strokeStyle=c.fillStyle=ink;c.lineWidth=2;c.beginPath();c.arc(cx,cy,34,0,7);c.stroke();c.beginPath();c.moveTo(cx,cy-46);c.lineTo(cx+9,cy);c.lineTo(cx,cy+46);c.lineTo(cx-9,cy);c.closePath();c.stroke();c.beginPath();c.moveTo(cx,cy-46);c.lineTo(cx+9,cy);c.lineTo(cx-9,cy);c.fill();txt(c,'N',cx,cy-54,hand(v,.9),ink,'center');
  if(v.nota){c.save();c.translate(W-260,H-50);c.rotate(-.06);c.fillStyle='#a01818';c.font=hand(v,1.1);fitT(c,v.nota,0,0,300,'center');c.restore()}}});
add({id:'parede',cat:'Manuscritos',name:'Escrita na parede',W:1000,H:700,fx:{age:0,stain:0,tilt:false},f:[
 ['texto','Texto','a','ELE ESTÁ\nAQUI'],['sup','Superfície','s','azulejo',[['azulejo','Azulejo'],['concreto','Concreto'],['madeira','Madeira'],['papel','Papel de parede']]],
 ['cor','Escrito com','s','sangue',[['sangue','Sangue'],['spray','Spray vermelho'],['tinta','Tinta preta'],['giz','Giz']]],['fonte','Letra','s','Permanent Marker',opt(['Permanent Marker','Rock Salt','Reenie Beanie','Caveat'])]],
 draw(c,v,r,W,H){if(v.sup==='azulejo'){c.fillStyle='#d6dad3';c.fillRect(0,0,W,H);c.strokeStyle='#a9ada6';c.lineWidth=4;for(let x=0;x<=W;x+=100){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y+=100){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.fillStyle='rgba(255,255,255,.25)';for(let x=0;x<W;x+=100)for(let y=0;y<H;y+=100)c.fillRect(x+10,y+10,30,8)}
  if(v.sup==='concreto'){c.fillStyle='#8f8c86';c.fillRect(0,0,W,H);for(let i=0;i<90;i++){const x=r()*W,y=r()*H,R=10+r()*70,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(${r()>.5?40:220},${r()>.5?40:220},40,.08)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}}
  if(v.sup==='madeira'){for(let x=0;x<W;x+=125){c.fillStyle=`hsl(25,${30+r()*10}%,${24+r()*8}%)`;c.fillRect(x,0,125,H);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=3;c.strokeRect(x,0,125,H);c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1.5;for(let k=0;k<6;k++){c.beginPath();const xx=x+12+r()*100;c.moveTo(xx,0);c.bezierCurveTo(xx+20,H/3,xx-20,2*H/3,xx+(r()-.5)*20,H);c.stroke()}}}
  if(v.sup==='papel'){c.fillStyle='#a6977a';c.fillRect(0,0,W,H);c.fillStyle='rgba(80,60,30,.18)';for(let x=0;x<W;x+=80){c.fillRect(x,0,24,H);for(let y=30;y<H;y+=80){c.beginPath();c.ellipse(x+52,y,9,16,0,0,7);c.fill()}}}
  const col={sangue:'#6f0909',spray:'#b51414',tinta:'#151515',giz:'#ecebe4'}[v.cor],z=fitSize(c,v.texto,s=>`${s}px "${v.fonte}"`,W-120,H-140,1.15,170,40),lh=z*1.15,L=lines(c,v.texto,W-120);let y=(H-L.length*lh)/2+z*.85;
  c.__k='texto';c.save();c.translate(W/2,0);c.rotate(-.025);c.fillStyle=col;c.textAlign='center';
  for(const l of L){if(v.cor==='giz'){c.globalAlpha=.55;for(const[dx,dy]of[[0,0],[2,1],[-1,2]])c.fillText(l,dx,y+dy);c.globalAlpha=1}else{if(v.cor==='spray'){c.shadowColor=col;c.shadowBlur=14}c.fillText(l,0,y);c.shadowBlur=0;
    const w=c.measureText(l).width,nd=Math.round(w/45);for(let k=0;k<nd;k++){const dx=-w/2+r()*w,len=20+r()*(v.cor==='tinta'?60:150),dw=2+r()*6;c.fillRect(dx,y-z*.1,dw,len);c.beginPath();c.arc(dx+dw/2,y-z*.1+len,dw*.9,0,7);c.fill()}}y+=lh}
  c.restore();c.__k=null}});

/* ===== IDENTIFICAÇÃO ===== */
add({id:'cnh',cat:'Identificação',name:'Carteira de motorista',W:1000,H:640,fx:{age:8,stain:0},f:[
 ['pais','Estado (inventado)','t','ESTADO DE NOVA ESPERANÇA'],['nome','Nome','t','ARTHUR CERVERO'],['nasc','Nascimento','t','03/02/1985'],['reg','Nº de registro','t','04829137716'],['cat','Categoria','t','AB'],
 ['primeira','1ª habilitação','t','11/07/2004'],['valid','Validade','t','15/09/2029'],['local','Local de emissão','t','VILA SERENA'],['foto','Foto','i']],
 draw(c,v,r,W,H){rr(c,8,8,W-16,H-16,28);c.fillStyle='#e6ead0';c.fill();c.save();c.clip();guilloche(c,0,80,W,520,'#6f7d3a');c.fillStyle='#4f6b2a';c.fillRect(0,0,W,96);c.restore();
  emblem(c,70,48,30,'#fff');c.fillStyle='#fff';c.font=F(800,22,'Archivo');fitT(c,v.pais,W/2+30,42,760,'center');txt(c,'PERMISSÃO PARA DIRIGIR',W/2+30,76,F(800,24,'"Archivo Narrow"'),'#f1f4dd','center');
  photo(c,v.foto,50,130,240,310,{f:'grayscale(.2) contrast(1.1)'});c.strokeStyle='#333';c.lineWidth=2;c.strokeRect(50,130,240,310);
  const vf=F(700,22,'"Courier Prime"'),lc='#4f6b2a';lv(c,320,140,'NOME',v.nome,vf,lc,640);lv(c,320,212,'DATA DE NASCIMENTO',v.nasc,vf,lc,280);lv(c,640,212,'Nº DE REGISTRO',v.reg,vf,lc,300);
  lv(c,320,284,'1ª HABILITAÇÃO',v.primeira,vf,lc,280);lv(c,640,284,'VALIDADE',v.valid,vf,lc,300);lv(c,320,356,'LOCAL',v.local,vf,lc,280);
  txt(c,'CAT. HAB.',640,356,F(600,13,'Archivo'),lc);rr(c,640,366,140,74,10);c.fillStyle='#fff';c.fill();c.strokeStyle=lc;c.stroke();c.font=F(800,44,'Archivo');c.fillStyle='#111';fitT(c,v.cat,710,420,120,'center');
  const w=v.nome.split(/\s+/).filter(Boolean),sg=w.length?(w[0]+' '+(w[w.length-1]||'')).toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase()):'';sigline(c,50,520,300,sg,'assinatura do portador','24px "Homemade Apple"');
  barcode(c,640,480,300,50,r);txt(c,'DOCUMENTO FICTÍCIO · USO EXCLUSIVO EM JOGO',W/2,610,F(600,12,'Archivo'),lc,'center')}});
add({id:'passaporte',cat:'Identificação',name:'Passaporte',W:1000,H:700,fx:{age:8,stain:0},f:[
 ['pais','País (inventado)','t','REPÚBLICA DE NOVA ESPERANÇA'],['cod','Código do país','t','NES'],['numero','Nº do passaporte','t','NE482913'],['sobrenome','Sobrenome','t','CERVERO'],['nomes','Nomes','t','ARTHUR'],
 ['nac','Nacionalidade','t','NOVA-ESPERANCENSE'],['nasc','Nascimento','t','03/02/1985'],['sexo','Sexo','t','M'],['localn','Local de nascimento','t','VILA SERENA'],['emissao','Emissão','t','10/01/2019'],['valid','Validade','t','09/01/2029'],['foto','Foto','i']],
 draw(c,v,r,W,H){rr(c,6,6,W-12,H-12,16);c.fillStyle='#ebe3ec';c.fill();c.save();c.clip();guilloche(c,0,60,W,480,'#7b4d82');guilloche(c,0,200,W,300,'#4d6a8a');c.fillStyle='#f8f8f6';c.fillRect(0,560,W,H-560);c.restore();
  c.fillStyle='#4b2a52';c.font=F(800,20,'Archivo');fitT(c,v.pais,40,48,560);txt(c,'PASSAPORTE · PASSPORT',W-40,48,F(700,18,'Archivo'),'#4b2a52','right');
  photo(c,v.foto,40,80,250,320,{f:'grayscale(1) contrast(1.1)'});emblem(c,250,380,34,'rgba(75,42,82,.55)');
  const lab=(x,y,l,val,w=260)=>{txt(c,l,x,y,F(600,12,'Archivo'),'#6b4a72');c.font=F(700,22,'"Courier Prime"');c.fillStyle='#161616';fitT(c,val,x,y+26,w)};
  lab(320,90,'TIPO / TYPE','P',90);lab(440,90,'CÓDIGO / CODE',v.cod,120);lab(620,90,'PASSAPORTE Nº / PASSPORT No.',v.numero,300);lab(320,150,'SOBRENOME / SURNAME',v.sobrenome,600);lab(320,210,'NOMES / GIVEN NAMES',v.nomes,600);
  lab(320,270,'NACIONALIDADE / NATIONALITY',v.nac,340);lab(700,270,'SEXO / SEX',v.sexo,100);lab(320,330,'NASCIMENTO / DATE OF BIRTH',v.nasc,240);lab(620,330,'LOCAL / PLACE OF BIRTH',v.localn,320);
  lab(320,390,'EMISSÃO / DATE OF ISSUE',v.emissao,240);lab(620,390,'VALIDADE / DATE OF EXPIRY',v.valid,320);sigline(c,40,470,250,(v.nomes.split(' ')[0]||'')+' '+v.sobrenome.toLowerCase().replace(/^\S/,m=>m.toUpperCase()),'assinatura','22px "Homemade Apple"');
  const N=s=>norm(s).toUpperCase().replace(/[^A-Z0-9]/g,'<'),pad=s=>(s+'<'.repeat(44)).slice(0,44),dt=s=>{const m=String(s).match(/(\d{2})\/(\d{2})\/\d{2}(\d{2})/);return m?m[3]+m[2]+m[1]:'000000'},ck=s=>String([...s].reduce((a,ch)=>a+ch.charCodeAt(0),0)%10);
  const l1=pad('P<'+N(v.cod).slice(0,3)+N(v.sobrenome)+'<<'+N(v.nomes)),n9=(N(v.numero)+'<<<<<<<<<').slice(0,9),l2=pad(n9+ck(n9)+N(v.cod).slice(0,3)+dt(v.nasc)+ck(dt(v.nasc))+N(v.sexo).slice(0,1)+dt(v.valid)+ck(dt(v.valid)))+'';
  c.fillStyle='#1a1a1a';c.font=F(400,27,'"Courier Prime"');fitT(c,l1,40,612,W-80);fitT(c,l2.slice(0,43)+'0',40,655,W-80)}});
add({id:'carteirinha',cat:'Identificação',name:'Carteirinha',W:860,H:540,fx:{age:10,stain:5},f:[
 ['tipo','Tipo','s','ESTUDANTE',opt(['ESTUDANTE','BIBLIOTECA','CLUBE','ACADEMIA'])],['inst','Instituição','t','Colégio Estadual Vila Serena'],['nome','Nome','t','Liz Fernandes'],['curso','Curso / categoria','t','2º ano · Ensino Médio · Manhã'],
 ['mat','Matrícula','t','2023-0418'],['valid','Validade','t','12/1998'],['foto','Foto','i'],['cor','Cor','c','#2b5d3a']],
 draw(c,v,r,W,H){rr(c,6,6,W-12,H-12,24);c.fillStyle='#f6f4ee';c.fill();c.save();c.clip();c.fillStyle=v.cor;c.fillRect(0,0,96,H);c.fillRect(0,0,W,8);c.restore();
  c.save();c.translate(60,H/2);c.rotate(-Math.PI/2);c.fillStyle='#fff';c.font=F(800,34,'"Archivo Narrow"');fitT(c,v.tipo,0,0,H-60,'center');c.restore();
  c.fillStyle=v.cor;c.font=F(800,26,'Archivo');fitT(c,v.inst,130,62,W-170);c.fillStyle='rgba(0,0,0,.15)';c.fillRect(130,80,W-170,2);
  photo(c,v.foto,130,108,200,250);c.strokeStyle='#333';c.lineWidth=2;c.strokeRect(130,108,200,250);
  const vf=F(700,26,'Archivo');lv(c,360,130,'NOME',v.nome,vf,v.cor,460);lv(c,360,210,'CURSO / CATEGORIA',v.curso,F(400,21,'Archivo'),v.cor,460);lv(c,360,290,'MATRÍCULA',v.mat,F(700,22,'"Courier Prime"'),v.cor,220);lv(c,600,290,'VALIDADE',v.valid,F(700,22,'"Courier Prime"'),v.cor,200);
  barcode(c,360,380,300,60,r);sigline(c,130,440,200,v.nome.split(' ')[0],'assinatura','24px "Caveat"');txt(c,'Pessoal e intransferível · documento fictício',W-30,H-30,F(400,13,'Archivo'),'#666','right')}});
add({id:'distintivo',cat:'Identificação',name:'Distintivo e funcional',W:1100,H:640,fx:{age:5,stain:0,bg:'none'},f:[
 ['org','Órgão (inventado)','t','POLÍCIA CIVIL · VILA SERENA'],['nome','Nome','t','Ricardo Oliveira'],['cargo','Cargo','t','Investigador'],['mat','Matrícula','t','PC-20417'],['num','Número do distintivo','t','417'],
 ['foto','Foto','i'],['metal','Metal','s','dourado',[['dourado','Dourado'],['prateado','Prateado']]],['forma','Formato','s','estrela',[['estrela','Estrela'],['escudo','Escudo']]]],
 draw(c,v,r,W,H){rr(c,4,4,W-8,H-8,30);c.fillStyle='#1d1a17';c.fill();c.strokeStyle='#4a4038';c.setLineDash([8,7]);c.lineWidth=2;rr(c,20,20,W-40,H-40,22);c.stroke();c.setLineDash([]);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(W/2-3,10,6,H-20);
  const cx=W/4,cy=H/2,M=v.metal==='dourado'?['#fff3b8','#c99a2e','#7a5a12']:['#ffffff','#a9adb3','#5c6168'],g=c.createLinearGradient(cx-180,cy-200,cx+180,cy+200);g.addColorStop(0,M[0]);g.addColorStop(.5,M[1]);g.addColorStop(1,M[2]);
  c.beginPath();if(v.forma==='estrela'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2-Math.PI/2,R=i%2?120:210;c.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R)}}else{c.moveTo(cx-170,cy-200);c.quadraticCurveTo(cx,cy-240,cx+170,cy-200);c.lineTo(cx+170,cy+20);c.quadraticCurveTo(cx+140,cy+170,cx,cy+230);c.quadraticCurveTo(cx-140,cy+170,cx-170,cy+20);}c.closePath();
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=20;c.fillStyle=g;c.fill();c.restore();c.strokeStyle=M[2];c.lineWidth=4;c.stroke();
  c.beginPath();c.arc(cx,cy,92,0,7);c.fillStyle=M[2];c.fill();c.beginPath();c.arc(cx,cy,80,0,7);c.fillStyle=g;c.fill();crest(c,cx,cy-4,52,M[2]);
  c.fillStyle=M[2];c.fillRect(cx-150,cy+100,300,40);c.fillStyle=M[0];c.font=F(800,18,'"Archivo Narrow"');fitT(c,v.org,cx,cy+127,280,'center');c.fillStyle=M[2];c.font=F(800,30,'"Archivo Narrow"');fitT(c,v.num,cx,cy-110,120,'center');
  const X=W/2+40;rr(c,X,70,W/2-90,H-140,16);c.fillStyle='#f2efe6';c.fill();c.fillStyle='#1f3a5f';c.fillRect(X,70,W/2-90,60);c.fillStyle='#fff';c.font=F(800,20,'Archivo');fitT(c,v.org,X+(W/2-90)/2,108,W/2-130,'center');
  photo(c,v.foto,X+30,160,180,230);c.strokeStyle='#222';c.lineWidth=2;c.strokeRect(X+30,160,180,230);
  lv(c,X+236,180,'NOME',v.nome,F(700,24,'Archivo'),'#1f3a5f',230);lv(c,X+236,250,'CARGO',v.cargo,F(400,22,'Archivo'),'#1f3a5f',230);lv(c,X+236,320,'MATRÍCULA',v.mat,F(700,22,'"Courier Prime"'),'#1f3a5f',230);
  sigline(c,X+30,500,W/2-150,v.nome,'assinatura','26px "Homemade Apple"');txt(c,'Documento fictício · uso em jogo',X+(W/2-90)/2,H-86,F(400,13,'Archivo'),'#666','center')}});
add({id:'ficha',cat:'Identificação',name:'Ficha criminal',W:900,H:1150,fx:{age:25,stain:10,stp:'REINCIDENTE'},f:[
 ['deleg','Delegacia','t','13ª DP — VILA SERENA'],['numero','Número da ficha','t','0412-98'],['data','Data','t','21/06/1998'],['nome','Nome','t','Edson Barbosa Lima'],['vulgo','Vulgo','t','"Coveiro"'],
 ['nasc','Nascimento','t','17/11/1962'],['altura','Altura','t','1,78 m'],['sinais','Sinais particulares','t','Tatuagem de olho na mão esquerda'],
 ['crimes','Antecedentes','a','Violação de sepultura (1991)\nFurto qualificado (1994)\nSuspeito no desaparecimento de D. Ribeiro (1998)','A letra diminui sozinha se a lista crescer.'],['foto','Foto','i']],
 draw(c,v,r,W,H){c.fillStyle='#ecebe6';c.fillRect(0,0,W,H);txt(c,'FICHA CRIMINAL',40,70,F(800,40,'"Archivo Narrow"'),'#111');c.font=F(600,18,'Archivo');c.fillStyle='#333';fitT(c,v.deleg,40,100,500);c.font=F(700,24,'"Courier Prime"');c.fillStyle='#111';fitT(c,'Nº '+v.numero,W-40,70,300,'right');
  const ax=40,ay=130,aw=W-80,ah=540;c.fillStyle='#d9d9d4';c.fillRect(ax,ay,aw,ah);c.strokeStyle='#555';c.lineWidth=1;c.font=F(700,14,'Archivo');c.fillStyle='#555';
  for(let k=0;k<=13;k++){const y=ay+ah-20-k*38;c.beginPath();c.moveTo(ax,y);c.lineTo(ax+aw,y);c.stroke();c.textAlign='left';c.fillText((1.3+k*.05).toFixed(2).replace('.',','),ax+8,y-4);c.textAlign='right';c.fillText((1.3+k*.05).toFixed(2).replace('.',','),ax+aw-8,y-4)}
  photo(c,v.foto,ax+150,ay+10,aw-300,ah-20,{f:'grayscale(1) contrast(1.2)'});c.fillStyle='#111';c.fillRect(W/2-190,ay+ah-118,380,96);c.fillStyle='#f2f2f2';c.font=F(700,20,'"Courier Prime"');fitT(c,v.deleg,W/2,ay+ah-86,350,'center');c.font=F(700,28,'"Courier Prime"');fitT(c,v.numero+'   '+v.data,W/2,ay+ah-46,350,'center');
  const vf=F(400,22,'"Special Elite"');lv(c,40,710,'NOME',v.nome,vf,'#555',500);lv(c,580,710,'VULGO',v.vulgo,vf,'#555',280);lv(c,40,780,'NASCIMENTO',v.nasc,vf,'#555',240);lv(c,320,780,'ALTURA',v.altura,vf,'#555',200);lv(c,40,850,'SINAIS PARTICULARES',v.sinais,vf,'#555',W-80);
  txt(c,'ANTECEDENTES',40,920,F(600,13,'Archivo'),'#555');const z=fitSize(c,v.crimes,s=>F(400,s,'"Special Elite"'),W-80,110,1.35,20,12);c.fillStyle='#161616';wrap(c,v.crimes,40,946,W-80,Math.round(z*1.35));
  const fw=(W-80)/5;['POLEGAR','INDICADOR','MÉDIO','ANELAR','MÍNIMO'].forEach((l,i)=>{c.strokeStyle='#333';c.strokeRect(40+i*fw,1050,fw,80);finger(c,40+i*fw+fw*.2,1052,fw*.6,76,r);txt(c,l,40+i*fw+6,1046,F(600,11,'Archivo'),'#555')})}});

/* ===== OFICIAIS ===== */
add({id:'laudo',cat:'Oficiais',name:'Laudo de autópsia',W:820,H:1100,grow:true,fx:{age:20,stain:15},lp:{lesoes:{label:'Lesão'}},f:[
 ['iml','Instituto','t','INSTITUTO MÉDICO LEGAL — VILA SERENA'],['num','Número do laudo','t','Laudo nº 0331/98'],['vitima','Vítima','t','Davi Ribeiro'],['idade','Idade','t','16 anos'],['data','Data do exame','t','24/06/1998'],['causa','Causa da morte','t','Indeterminada'],
 ['lesoes','Lesões (região: descrição)','a','cabeça: escoriação na região frontal\npeito: queimadura circular de 12 cm, bordas regulares\nbraço esquerdo: marcas de dedos, sem correspondência humana\nperna direita: fratura exposta da tíbia','Uma por linha. A região marca o ponto no desenho do corpo.'],
 ['concl','Conclusão','a','Não foi possível determinar a causa da morte. O corpo apresentava temperatura inferior à do ambiente no momento do exame, fato sem explicação conhecida. Recomenda-se encaminhamento à divisão especial.'],['perito','Perito','t','Dra. L. Tavares']],
 draw(c,v,r,W,H){c.fillStyle='#f7f6f1';c.fillRect(0,0,W,H);crest(c,76,80,40,'#222');c.font=F(700,17,'Archivo');c.fillStyle='#222';fitT(c,v.iml,136,68,640);txt(c,'LAUDO DE EXAME NECROSCÓPICO',136,104,F(800,28,'"Archivo Narrow"'),'#111');c.font=F(400,17,'"Courier Prime"');c.fillStyle='#333';fitT(c,v.num,136,130,400);
  box(c,40,160,380,64,'Vítima',v.vitima);box(c,420,160,160,64,'Idade',v.idade);box(c,580,160,200,64,'Data do exame',v.data);box(c,40,224,740,64,'Causa da morte',v.causa,F(700,22,'"Special Elite"'));
  const bx=660,by=320;c.strokeStyle='#444';c.lineWidth=2;c.beginPath();c.arc(bx,by,28,0,7);c.stroke();c.beginPath();c.moveTo(bx-12,by+28);c.lineTo(bx-12,by+40);c.moveTo(bx+12,by+28);c.lineTo(bx+12,by+40);c.stroke();rr(c,bx-50,by+40,100,170,20);c.stroke();
  rr(c,bx-80,by+46,26,160,12);c.stroke();rr(c,bx+54,by+46,26,160,12);c.stroke();rr(c,bx-46,by+212,40,190,16);c.stroke();rr(c,bx+6,by+212,40,190,16);c.stroke();txt(c,'D',bx-110,by+60,F(700,14,'Archivo'),'#888','center');txt(c,'E',bx+110,by+60,F(700,14,'Archivo'),'#888','center');
  const spot=s=>{s=norm(s);const L=s.includes('esquerd')?1:s.includes('direit')?-1:0;if(s.includes('cabe')||s.includes('rosto')||s.includes('cranio'))return[bx,by];if(s.includes('pesco'))return[bx,by+36];if(s.includes('mao'))return[bx+(L||-1)*67,by+200];if(s.includes('braco')||s.includes('ombro'))return[bx+(L||-1)*67,by+110];
   if(s.includes('abdom')||s.includes('barriga'))return[bx,by+150];if(s.includes('pe ')||s.startsWith('pe')||s.includes('tornoz'))return[bx+(L||-1)*26,by+390];if(s.includes('perna')||s.includes('joelho')||s.includes('coxa'))return[bx+(L||-1)*26,by+300];if(s.includes('costa'))return[bx,by+120];return[bx,by+90]};
  txt(c,'LESÕES OBSERVADAS',40,330,F(700,14,'Archivo'),'#555');let y=362,n=0;c.font=F(400,18,'"Special Elite"');
  rows(v.lesoes).forEach((raw,i)=>{const s=raw.trim();if(!s)return;n++;const[reg0,...d]=s.split(':'),[px,py]=spot(reg0);c.fillStyle='#a01818';c.beginPath();c.arc(px+(n%2?6:-6),py,13,0,7);c.fill();txt(c,String(n),px+(n%2?6:-6),py+5,F(700,14,'Archivo'),'#fff','center');
   const t2=n+'. '+s;c.font=F(400,18,'"Special Elite"');c.textAlign='left';const ls=lines(c,t2,520);item(c,'lesoes',i,36,y-20,580,y+(ls.length-1)*26+8);c.fillStyle='#161616';ls.forEach((l,j)=>c.fillText(l,40,y+j*26));endItem(c);y+=ls.length*26+10});
  y=Math.max(y,by+420)+30;txt(c,'CONCLUSÃO',40,y,F(700,14,'Archivo'),'#555');c.font=F(400,18,'"Special Elite"');c.fillStyle='#161616';y=wrap(c,v.concl,40,y+30,740,27);
  y+=60;sigline(c,440,y,300,v.perito,'Médico(a)-legista');txt(c,'Documento fictício · uso em jogo',W/2,y+60,F(400,12,'Archivo'),'#777','center');return y+90}});
add({id:'certidao',cat:'Oficiais',name:'Certidão',W:820,H:1100,fx:{age:25,stain:10},lp:{campos:{label:'Campo'}},f:[
 ['tipo','Tipo','s','NASCIMENTO',opt(['NASCIMENTO','CASAMENTO','ÓBITO'])],['cartorio','Cartório','t','Cartório de Registro Civil — Vila Serena'],['nome','Nome','t','Marina Alves Duarte'],
 ['campos','Campos (rótulo: valor)','a','Data de nascimento: 14 de agosto de 1991\nHora: 03h33\nLocal: Hospital Santa Clara, Vila Serena\nPai: José Duarte\nMãe: Helena Alves Duarte\nAvós: não declarados\nMatrícula: 104829 01 55 1991 1 00012 044 0031829-11','Um campo por linha, no formato rótulo: valor.'],
 ['localdata','Local e data','t','Vila Serena, 20 de agosto de 1991'],['oficial','Oficial','t','Benedito S. Prado']],
 draw(c,v,r,W,H){c.fillStyle='#f6f2e4';c.fillRect(0,0,W,H);c.strokeStyle='#6b5a2e';c.lineWidth=6;c.strokeRect(26,26,W-52,H-52);c.lineWidth=1.5;c.strokeRect(40,40,W-80,H-80);for(const[x,y]of[[40,40],[W-40,40],[40,H-40],[W-40,H-40]]){c.strokeRect(x-12,y-12,24,24)}
  crest(c,W/2,110,46,'#6b5a2e');c.font=F(700,15,'Archivo');c.fillStyle='#333';fitT(c,'REPÚBLICA DE NOVA ESPERANÇA · '+v.cartorio.toUpperCase(),W/2,190,W-140,'center');
  c.font=F(700,34,'"Playfair Display"');c.fillStyle='#2b2412';fitT(c,'CERTIDÃO DE '+v.tipo,W/2,250,W-140,'center');c.fillStyle='#6b5a2e';c.fillRect(W/2-120,270,240,2);
  txt(c,'NOME',80,320,F(600,13,'Archivo'),'#6b5a2e');c.font='italic 700 32px "Old Standard TT"';c.fillStyle='#161616';fitT(c,v.nome,80,358,W-160);
  const L=rows(v.campos).map((s,i)=>({s:s.trim(),i})).filter(o=>o.s),rh=Math.min(64,Math.max(40,520/Math.max(1,L.length)));let y=400;
  L.forEach(o=>{const k=o.s.indexOf(':'),lab=k>0?o.s.slice(0,k):'',val=k>0?o.s.slice(k+1).trim():o.s;item(c,'campos',o.i,76,y,W-76,y+rh);c.strokeStyle='rgba(107,90,46,.35)';c.lineWidth=1;c.beginPath();c.moveTo(80,y+rh);c.lineTo(W-80,y+rh);c.stroke();
   txt(c,lab.toUpperCase(),80,y+18,F(600,12,'Archivo'),'#6b5a2e');c.font='italic 400 21px "Old Standard TT"';c.fillStyle='#161616';fitT(c,val,80,y+rh-12,W-160);endItem(c);y+=rh});
  c.font='italic 400 19px "Old Standard TT"';c.fillStyle='#222';fitT(c,v.localdata,W-80,Math.max(y+50,940),W-160,'right');sigline(c,W/2-160,1010,320,v.oficial,'Oficial de Registro Civil');
  c.save();c.globalAlpha=.75;c.strokeStyle='#8b1a1a';c.lineWidth=3;c.beginPath();c.arc(150,990,52,0,7);c.stroke();c.beginPath();c.arc(150,990,42,0,7);c.stroke();txt(c,'SELO',150,986,F(800,16,'Archivo'),'#8b1a1a','center');txt(c,'Nº '+(1000+Math.floor(r()*8999)),150,1006,F(600,12,'Archivo'),'#8b1a1a','center');c.restore()}});
add({id:'prontuario',cat:'Oficiais',name:'Prontuário médico',W:820,H:1100,grow:true,fx:{age:20,stain:15},lp:{evol:{label:'Evolução'}},f:[
 ['hosp','Hospital','t','Hospital Psiquiátrico Santa Clara'],['tipo','Tipo','s','PRONTUÁRIO PSIQUIÁTRICO',opt(['PRONTUÁRIO PSIQUIÁTRICO','PRONTUÁRIO MÉDICO','FICHA DE INTERNAÇÃO'])],['paciente','Paciente','t','Marta Ribeiro'],['nasc','Nascimento','t','02/05/1970'],
 ['intern','Internação','t','30/06/1998'],['leito','Ala / leito','t','Ala C · 13'],['diag','Diagnóstico','t','Delírio persistente (investigação)'],
 ['evol','Evolução (data — anotação)','a','30/06 — Paciente agitada, repete que "a porta está aberta".\n02/07 — Recusa alimentação. Desenha círculos nas paredes com as unhas.\n05/07 — Calma. Pergunta pelo filho pelo nome de outro menino.\n06/07 — Quarto encontrado vazio. Porta trancada por fora.','Uma anotação por linha: data — texto.'],
 ['medico','Médico','t','Dr. H. Vasconcelos'],['fonte','Letra das anotações','s','Caveat',HFO]],
 draw(c,v,r,W,H){c.fillStyle='#f8f7f3';c.fillRect(0,0,W,H);c.fillStyle='#2f5d62';c.fillRect(0,0,W,12);c.strokeStyle='#2f5d62';c.lineWidth=5;c.beginPath();c.moveTo(70,60);c.lineTo(70,110);c.moveTo(45,85);c.lineTo(95,85);c.stroke();
  c.font=F(800,22,'Archivo');c.fillStyle='#2f5d62';fitT(c,v.hosp,120,78,640);c.font=F(700,16,'Archivo');c.fillStyle='#333';fitT(c,v.tipo,120,106,640);
  box(c,40,140,480,62,'Paciente',v.paciente);box(c,520,140,260,62,'Nascimento',v.nasc);box(c,40,202,300,62,'Internação',v.intern);box(c,340,202,440,62,'Ala / leito',v.leito);box(c,40,264,740,62,'Diagnóstico',v.diag);
  txt(c,'EVOLUÇÃO',40,368,F(700,14,'Archivo'),'#2f5d62');c.fillStyle='#2f5d62';c.fillRect(40,378,740,2);let y=380;const z=HS[v.fonte]*.8,lh=Math.round(z*1.2);
  rows(v.evol).forEach((raw,i)=>{const s=raw.trim();if(!s)return;const m=s.split(/\s+[—–-]\s+/),dt=m.length>1?m[0]:'',tx=m.length>1?m.slice(1).join(' — '):s;c.font=`${Math.round(z)}px "${v.fonte}"`;const ls=lines(c,tx,560),h=Math.max(48,ls.length*lh+20);
   item(c,'evol',i,40,y,780,y+h);txt(c,dt,52,y+30,F(700,16,'"Courier Prime"'),'#333');c.fillStyle='#1d2f6b';c.font=`${Math.round(z)}px "${v.fonte}"`;ls.forEach((l,j)=>c.fillText(l,190,y+lh*.95+j*lh));endItem(c);
   c.strokeStyle='#bbb';c.lineWidth=1;c.beginPath();c.moveTo(40,y+h);c.lineTo(780,y+h);c.stroke();c.beginPath();c.moveTo(176,y);c.lineTo(176,y+h);c.stroke();y+=h});
  y+=80;sigline(c,460,y,300,v.medico,'Médico responsável · CRM 00000');txt(c,'Documento fictício · uso em jogo',W/2,y+60,F(400,12,'Archivo'),'#777','center');return y+90}});
add({id:'legal',cat:'Oficiais',name:'Mandado, contrato ou testamento',W:820,H:1100,grow:true,fx:{age:25,stain:10},lp:{assin:{label:'Assinatura'}},f:[
 ['tipo','Tipo','s','MANDADO DE BUSCA E APREENSÃO',opt(['MANDADO DE BUSCA E APREENSÃO','INTIMAÇÃO','CONTRATO','TESTAMENTO','ESCRITURA'])],['orgao','Órgão / cabeçalho','t','PODER JUDICIÁRIO · COMARCA DE VILA SERENA'],
 ['texto','Texto','a','O Doutor Juiz de Direito da Comarca de Vila Serena, no uso de suas atribuições legais, MANDA que se proceda à busca e apreensão no imóvel situado à Rua das Acácias, 118, de quaisquer objetos, escritos ou símbolos relacionados ao desaparecimento de Davi Ribeiro.\nCumpra-se com as cautelas legais, podendo a autoridade policial requisitar o auxílio que se fizer necessário.'],
 ['localdata','Local e data','t','Vila Serena, 25 de junho de 1998.'],['assin','Assinaturas (uma por linha)','a','Dr. Augusto Ferraz — Juiz de Direito\nP. Vasques — Escrivão']],
 draw(c,v,r,W,H){c.fillStyle='#f7f4ea';c.fillRect(0,0,W,H);crest(c,W/2,90,44,'#2b2b2b');c.font=F(700,15,'Archivo');c.fillStyle='#333';fitT(c,v.orgao,W/2,170,W-120,'center');
  c.font=F(400,30,'"Playfair Display"');c.fillStyle='#161616';let y=cwrap(c,v.tipo,W/2,228,W-140,38);c.fillStyle='#2b2b2b';c.fillRect(W/2-140,y-14,280,2);y+=30;
  c.font=F(400,20,'"Old Standard TT"');c.fillStyle='#161616';for(const p of rows(v.texto)){if(!p.trim()){y+=12;continue}c.save();y=wrap(c,'      '+p,70,y,W-140,31);c.restore();y+=8}
  y+=20;c.font='italic 400 19px "Old Standard TT"';c.fillStyle='#222';fitT(c,v.localdata,W-70,y,W-140,'right');y+=110;
  const L=rows(v.assin).map((s,i)=>({s:s.trim(),i})).filter(o=>o.s);L.forEach((o,k)=>{const col=k%2,x=col?W/2+20:70,w=W/2-90;if(k&&!col)y+=110;const[nm,...rol]=o.s.split(/\s+[—–-]\s+/);item(c,'assin',o.i,x,y-50,x+w,y+30);sigline(c,x,y,w,nm,rol.join(' — ')||nm,'26px "Homemade Apple"');endItem(c)});
  y+=90;txt(c,'Documento fictício · uso em jogo',W/2,y,F(400,12,'Archivo'),'#777','center');return y+40}});
add({id:'memorando',cat:'Oficiais',name:'Memorando interno',W:820,H:1000,grow:true,fx:{age:10,stain:5,stp:'CONFIDENCIAL'},f:[
 ['empresa','Empresa','t','Instituto Aurora de Pesquisa'],['cor','Cor','c','#1f3a5f'],['para','Para','t','Equipe do Projeto Limiar'],['de','De','t','Diretoria científica'],['data','Data','t','12 de março de 2023'],['assunto','Assunto','t','Suspensão imediata dos testes na Sala 4'],
 ['texto','Texto','a','Informamos que todos os testes da Sala 4 estão suspensos a partir desta data, por tempo indeterminado.\nNenhum funcionário deve acessar o subsolo sem autorização por escrito da diretoria. Os registros de áudio de 09/03 devem ser entregues lacrados e não devem, em hipótese alguma, ser reproduzidos.\nAgradecemos a compreensão.'],['rodape','Rodapé','t','Uso interno · não divulgar']],
 draw(c,v,r,W,H){c.fillStyle='#fbfbf8';c.fillRect(0,0,W,H);c.fillStyle=v.cor;c.fillRect(0,0,W,110);c.beginPath();c.arc(80,55,30,0,7);c.fillStyle='#fff';c.fill();const ini=v.empresa.split(/\s+/).filter(w=>w.length>2).map(w=>w[0]).join('').slice(0,2).toUpperCase();txt(c,ini,80,64,F(800,24,'Archivo'),v.cor,'center');
  c.font=F(800,26,'Archivo');c.fillStyle='#fff';fitT(c,v.empresa,128,66,W-170);txt(c,'MEMORANDO INTERNO',40,170,F(800,30,'"Archivo Narrow"'),v.cor);
  const row=(y,l,val)=>{txt(c,l,40,y,F(700,15,'Archivo'),'#555');c.font=F(400,19,'Archivo');c.fillStyle='#161616';fitT(c,val,140,y,W-180);c.fillStyle='#ddd';c.fillRect(40,y+14,W-80,1)};
  row(220,'PARA',v.para);row(262,'DE',v.de);row(304,'DATA',v.data);row(346,'ASSUNTO',v.assunto);c.font=F(400,19,'Archivo');c.fillStyle='#161616';let y=wrap(c,v.texto,40,410,W-80,30);
  const fy=Math.max(y+60,H-50);c.fillStyle=v.cor;c.fillRect(40,fy-20,W-80,2);c.font=F(600,14,'Archivo');fitT(c,v.rodape,40,fy+4,W-120);return y+100}});
