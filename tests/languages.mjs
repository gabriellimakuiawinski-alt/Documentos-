/* Fast, dependency-free regression test. Canvas calls are recorded rather than rasterized. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({console,Image:class {complete=false}});
for(const [,src] of fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
  const file=src.split('?')[0];
  if(file==='storage.js')break;
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
const run=script=>vm.runInContext(script,context);
assert.equal(run('T.length'),227);
assert.equal(run('T.filter(t=>t.pt).length'),153);
assert.equal(run('T.filter(t=>["ee","ru"].includes(t.o)&&!t.pt).length'),0);
for(const tid of run('T.filter(t=>t.pt).map(t=>t.id)')){
  context.tid=tid;
  assert.equal(run('validateDocument({tid}).language'),'pt');
  assert.equal(run('validateDocument({id:"previous",tid}).language'),'original');
  assert.equal(run('validateDocument({tid,language:"original"}).language'),'original');
  assert.equal(run('validateDocument({id:"saved",tid,language:"pt"}).language'),'pt');
  assert.equal(run('vals({tid,language:"pt"}).seed'),run('vals({tid,language:"original"}).seed'));
  assert.equal(run('modelFor({tid,language:"pt"}).W'),run('modelFor({tid,language:"original"}).W'));
  assert.equal(run('modelFor({tid,language:"pt"}).H'),run('modelFor({tid,language:"original"}).H'));
  assert.equal(run(`(()=>{const d=validateDocument({tid,language:'pt',v:{age:83,blood:21}}),key=modelFor(d).f.find(f=>f[2]==='t'||f[2]==='a')?.[0];if(key)d.v[key]='Minha pista personalizada';changeDocumentLanguage(d,'original');const copy=validateDocument(JSON.parse(JSON.stringify(d)));changeDocumentLanguage(copy,'pt');return copy.v.age===83&&copy.v.blood===21&&(!key||copy.v[key]==='Minha pista personalizada')&&copy.language==='pt'})()`),true,tid);
}
assert.equal(run('vals({tid:"ee_sfl_haiguslugu"}).heading'),'PRONTUÁRIO CLÍNICO');
assert.equal(run('vals({tid:"ee_sfl_haiguslugu",language:"original"}).heading'),'HAIGUSLUGU');
assert.equal(run('vals({tid:"ru_sfl_istoriya"}).heading'),'PRONTUÁRIO CLÍNICO');
assert.match(run('vals({tid:"ru_sfl_istoriya",language:"original"}).heading'),/[А-Я]/);
assert.equal(run(`(()=>{const d=validateDocument({tid:'ee_sfl_haiguslugu',v:{heading:'PRONTUÁRIO CLÍNICO'}});changeDocumentLanguage(d,'original');return vals(d).heading})()`),'HAIGUSLUGU');
// Exercise the actual drawing functions in both languages with a lightweight canvas stand-in.
context.capture=(tid,language)=>{
  const output=[];
  const makeContext=()=>new Proxy({font:'16px Arial',canvas:{width:820,height:1160},measureText(s){const w=String(s??'').length*(parseFloat(this.font.match(/\d+(?:\.\d+)?px/)?.[0])||16)*.48;return {width:w,actualBoundingBoxLeft:0,actualBoundingBoxRight:w,actualBoundingBoxAscent:14,actualBoundingBoxDescent:4}},fillText(s){output.push(String(s))},strokeText(s){output.push(String(s))},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {transformPoint:p=>p}}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
  context.document={createElement:()=>({width:1,height:1,getContext:makeContext})};
  context.ctx=makeContext();context.tid=tid;context.language=language;
  run(`(()=>{const d={tid,language},t=modelFor(d),v=vals(d);CV=v;t.draw(ctx,v,rng(v.seed),t.W,t.H)})()`);
  return output;
};
for(const tid of run('T.filter(t=>t.pt).map(t=>t.id)')){
  for(const language of ['pt','original'])assert(context.capture(tid,language).length>0,tid+' '+language);
}
assert(context.capture('ee_sfl_haiguslugu','pt').some(s=>s.includes('Dados do registro')));
assert(context.capture('ee_sfl_haiguslugu','original').some(s=>s.includes('Kande andmed')));
console.log('227 modelos, 153 variantes, 306 execuções de desenho; idioma, migração e preservação de edições OK.');
