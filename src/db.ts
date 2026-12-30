import {Doc} from './model';
const open=()=>new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('typecraft',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function run<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<T>{const db=await open();return new Promise((ok,no)=>{const t=db.transaction('p',mode),r=f(t.objectStore('p'));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>{db.close();no(t.error)};});}
export const all=()=>run<Doc[]>('readonly',s=>s.getAll()).then(a=>a.sort((x,y)=>y.updated-x.updated));
export const get=(id:string)=>run<Doc|undefined>('readonly',s=>s.get(id));
export const put=(d:Doc)=>run('readwrite',s=>s.put(d));
export const remove=(id:string)=>run('readwrite',s=>s.delete(id));
