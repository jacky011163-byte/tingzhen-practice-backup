'use strict';
// Durable storage has one serialized writer, atomic head/previous updates, and a
// revision check so a stale browser tab cannot overwrite a newer local save.
function createDurableStore(backend, legacy, notify=()=>{}) {
 let revision=0,initial=null,persisted=null,active=false,pending=null,runner=null,error=null,meta={},first=true;
 const legacyCopies={};
 function status(){return {active,pending:pending!==null||!!runner,error:error?.message||null,revision}}
 function emit(){notify(status())}
 async function init(){
  const records=await backend.read();
  if(records.head){if(typeof records.head.text!=='string'||JSON.parse(records.head.text)?.version!==2)throw Error('invalid_durable_head');initial=records.head.text;persisted=initial;revision=records.head.revision;first=false}
  else{for(const key of ['tingzhen_forest_v2','tingzhen_forest_v2:last-good','tingzhen_forest_v2:recovery-original']){const raw=legacy(key);if(raw)legacyCopies[key]=raw}initial=legacyCopies.tingzhen_forest_v2||null}
  meta=records.meta||{};return initial;
 }
 async function drain(){try{while(pending!==null){const text=pending;pending=null;if(text===persisted)continue;revision=await backend.commit(revision,text,first?legacyCopies:null);first=false;persisted=text}error=null}catch(e){error=e;active=false;throw e}finally{runner=null;emit()}}
 function queue(text){if(!active)return;if(typeof text!=='string')throw Error('invalid_save_text');pending=text;if(!runner){runner=Promise.resolve().then(drain);runner.catch(()=>{})}emit()}
 async function flush(){while(runner)await runner;if(error)throw error;if(!active)throw Error('durable_not_ready');const saved=(await backend.read()).head;if((saved?.revision||0)!==revision||(saved?.text??null)!==persisted){active=false;error=Error('local_revision_conflict');emit();throw error}return persisted}
 async function activate(valid){if(initial&&!valid(JSON.parse(initial)))throw Error('invalid_initial_save');active=true;emit()}
 async function replace(text){JSON.parse(text);if(runner)await runner;if(error)throw error;active=true;queue(text);await flush();if(persisted!==text)throw Error('durable_verify_failed')}
 return {init,activate,queue,flush,replace,status,initial:()=>initial,metadata:()=>meta,async setMetadata(value){await backend.meta(value);meta=value},readBack:async()=>{await flush();return (await backend.read()).head?.text}};
}
function createIndexedSaveBackend(indexedDB){
 let opened;const session=crypto.randomUUID();let archived=false;
 const open=()=>opened||(opened=new Promise((resolve,reject)=>{const r=indexedDB.open('tingzhen_saves_v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('records');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('save_database_blocked'))}));
 return {
  async read(){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readonly'),store=tx.objectStore('records'),a=store.get('head'),b=store.get('cloud-meta');tx.oncomplete=()=>resolve({head:a.result,meta:b.result});tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('save_read_aborted'))})},
  async commit(expected,text,legacy){const db=await open();return new Promise((resolve,reject)=>{
   const tx=db.transaction('records','readwrite'),s=tx.objectStore('records'),r=s.get('head');let reason,seq;
   r.onsuccess=()=>{const old=r.result;if((old?.revision||0)!==expected){reason=Error('local_revision_conflict');tx.abort();return}seq=expected+1;if(old){s.put(old,'previous');if(!archived)s.put(old,'session:'+session)}if(legacy)for(const [key,raw]of Object.entries(legacy))s.put({text:raw},'legacy:'+key);s.put({revision:seq,text},'head')};
   tx.oncomplete=()=>{archived=true;resolve(seq)};tx.onerror=()=>reject(tx.error||reason||Error('save_write_failed'));tx.onabort=()=>reject(reason||tx.error||Error('save_write_aborted'));
  })},
  async meta(value){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put(value,'cloud-meta');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('metadata_write_aborted'))})}
 };
}
window.createDurableStore=createDurableStore;
window.createIndexedSaveBackend=createIndexedSaveBackend;
