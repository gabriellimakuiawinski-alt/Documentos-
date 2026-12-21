import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const url=process.env.ARQUIVO_URL||'http://127.0.0.1:8765';
const errors=[];
async function open(page,tid,language='pt'){
  await page.goto(url);await page.evaluate(()=>Arquivo.ready);
  const id=await page.evaluate(async({tid,language})=>{const d=await Arquivo.create(tid,{language});await Arquivo.open(d.id);return d.id},{tid,language});
  await page.waitForURL('**/#d-'+id);await page.locator('#cv').waitFor();await page.waitForFunction(()=>LAST.length>0);
  return id
}
async function click(page,k){
  const pos=await page.evaluate(k=>{const h=LAST.find(x=>x.k===k),cv=document.querySelector('#cv'),r=cv.getBoundingClientRect(),s=r.width/cv.width;if(!h)throw Error('Missing hit '+k);return{x:r.left+(h.x+h.w/2)*s,y:r.top+(h.y+h.h/2)*s}},k);
  await page.mouse.click(pos.x,pos.y);
}
const value=async(page,id,k)=>page.evaluate(async({id,k})=>(await Arquivo.listDocuments()).find(d=>d.id===id).v[k],{id,k});
try{
 const page=await b.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(e.message));
 const id=await open(page,'ee_logiraamat');
 await click(page,'kanded#0@c2');assert.equal(await page.locator('#ed').inputValue(),'vento NW 4, claro');assert.equal(await page.locator('#edl').textContent(),'Tempo · linha 1');
 const previous=await page.locator('#cv').evaluate(c=>c.toDataURL());
 await page.locator('#ed').fill('neblina espessa');
 await page.waitForFunction(()=>LASTTEXT.some(x=>x.k==='kanded#0@c2'&&x.s==='neblina espessa'));
 assert.notEqual(await page.locator('#cv').evaluate(c=>c.toDataURL()),previous);
 assert.match(await value(page,id,'kanded'),/^14.09;20:00;neblina espessa;acesa;normal/);
 assert.equal(await page.locator('#ed').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 assert.equal(await page.locator('#edit-marks .caret').count(),1);
 await page.screenshot({path:'/tmp/arquivo-inline-desktop.png'});
 await page.keyboard.press('Tab');assert.equal(await page.locator('#ed').inputValue(),'acesa');
 await page.locator('[data-op="clear"]').click();assert.match(await value(page,id,'kanded'),/^14.09;20:00;neblina espessa;;normal/);
 await page.locator('#ed').fill('apagada');await page.waitForFunction(()=>LASTTEXT.some(x=>x.k==='kanded#0@c3'&&x.s==='apagada'));
 await page.locator('[data-op="add"]').click();assert.equal(await page.locator('#ed').inputValue(),'');await page.locator('#ed').fill('acesa');assert.match(await value(page,id,'kanded'),/\n;;;acesa;\n/);
 await page.locator('[data-op="del"]').click();assert.match(await value(page,id,'kanded'),/normal\n15.09/);
 await click(page,'pealkiri');await page.locator('#ed').fill('Diário novo');await page.waitForFunction(()=>LASTTEXT.some(x=>x.k==='pealkiri'&&x.s==='Diário novo'));
 await page.locator('[data-op="ok"]').click();await page.reload();await page.evaluate(()=>Arquivo.ready);await page.waitForFunction(()=>LAST.length>0);assert.equal(await value(page,id,'pealkiri'),'Diário novo');
 // Institutional tables in both languages retain the cell address.
 const dt=await open(page,'ee_sadam','original');const cell=await page.evaluate(()=>LAST.find(h=>h.k.includes('@c')&&h.k.endsWith('@c1'))?.k);assert(cell);await click(page,cell);assert(await page.locator('#ed').isVisible());await page.locator('#ed').fill('Vega II');const key=cell.split('#')[0];assert.match(await value(page,dt,key),/Vega II/);
 const mobile=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});mobile.on('pageerror',e=>errors.push(e.message));const m=await open(mobile,'ee_logiraamat');
 await click(mobile,'kanded#0@c4');await mobile.locator('#ed').fill('Luz na praia');await mobile.waitForFunction(()=>LASTTEXT.some(r=>r.k==='kanded#0@c4'&&r.s==='Luz na praia'));
 assert.match(await value(mobile,m,'kanded'),/^14.09;20:00;vento NW 4, claro;acesa;Luz na praia/);
 assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await mobile.screenshot({path:'/tmp/arquivo-inline-mobile.png'});
 await mobile.locator('#zoom-in').click();assert(await mobile.locator('.desk').evaluate(e=>e.classList.contains('zoomed')));await mobile.locator('#zoom').click();assert(await mobile.locator('.desk').evaluate(e=>!e.classList.contains('zoomed')));
 assert.deepEqual(errors,[]);console.log('Inline editor: live pixels, individual cells, caret, Tab, clear, add, delete, saved title, translations and mobile layout OK');
}finally{await b.close()}
