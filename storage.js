/* Local, versioned storage. Legacy arquivo-v2 data is migrated once, without discarding photos. */
const ArquivoStorage = (() => {
  const KEY = 'arquivo-v2', FALLBACK = 'arquivo-v3-fallback';
  let db, local = false;
  const isolated=new URLSearchParams(location.search).get('openrpg')==='1';
  const legacy = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch { return []; } };
  const fallback = () => { try { return JSON.parse(localStorage.getItem(FALLBACK)) || {docs: legacy(), templates: []}; } catch { return {docs: legacy(), templates: []}; } };
  const request = r => new Promise((resolve, reject) => { r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); });
  const txDone = tx => new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Transação interrompida'));});
  async function init() {
    if(isolated)return {docs:[],templates:[],mode:'campanha'};
    try {
      db = await new Promise((resolve,reject)=>{
        const r=indexedDB.open('arquivo-rpg',1);
        r.onupgradeneeded=()=>{ for(const n of ['docs','templates','meta'])r.result.createObjectStore(n,{keyPath:'id'}); };
        r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Banco bloqueado'));
      });
      const tx=db.transaction(['docs','templates','meta'],'readwrite'), done=txDone(tx);
      const m=tx.objectStore('meta'), d=tx.objectStore('docs'), t=tx.objectStore('templates');
      if(!await request(m.get('migrated'))) {
        const old=fallback();
        for(const x of old.docs||[])if(x?.id)d.put(x);
        for(const x of old.templates||[])if(x?.id)t.put(x);
        m.put({id:'migrated'});
      }
      const [docs,templates]=await Promise.all([request(d.getAll()),request(t.getAll())]);
      await done;return {docs,templates,mode:'IndexedDB'};
    } catch(e) { console.warn('Arquivo: IndexedDB indisponível',e);local=true;return {...fallback(),mode:'localStorage'}; }
  }
  async function mutate(store,id,value) {
    if(isolated)return; // Campaign mode never reads or writes the standalone local database.
    if(local){const s=fallback(), a=s[store]||[];s[store]=a.filter(x=>x.id!==id);if(value)s[store].push(value);localStorage.setItem(FALLBACK,JSON.stringify(s));return;}
    const tx=db.transaction(store,'readwrite'), done=txDone(tx), s=tx.objectStore(store);
    value?s.put(value):s.delete(id);await done;
  }
  return {init,putDoc:d=>mutate('docs',d.id,d),removeDoc:id=>mutate('docs',id),putTemplate:t=>mutate('templates',t.id,t)};
})();
