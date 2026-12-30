import {create} from 'zustand';
import {Doc,Layer} from './model';
type S={doc:Doc|null;past:Doc[];future:Doc[];sel:string|null;key:string;at:number;
 load:(d:Doc|null)=>void;select:(id:string|null)=>void;change:(p:Partial<Doc>,key?:string)=>void;edit:(id:string,p:Partial<Layer>,key?:string)=>void;undo:()=>void;redo:()=>void};
export const useStore=create<S>((set,get)=>({doc:null,past:[],future:[],sel:null,key:'',at:0,
 load:doc=>set({doc,past:[],future:[],sel:null,key:''}),
 select:sel=>set({sel,key:''}),
 change:(p,key='')=>{const s=get();if(!s.doc)return;const now=Date.now();
  const merge=!!key&&key===s.key&&now-s.at<800;
  set({doc:{...s.doc,...p,updated:now},past:merge?s.past:[...s.past.slice(-99),s.doc],future:[],key,at:now});},
 edit:(id,p,key)=>{const d=get().doc;if(d)get().change({layers:d.layers.map(l=>l.id===id?{...l,...p}:l)},key);},
 undo:()=>{const{doc,past,future}=get();if(doc&&past.length)set({doc:{...past[past.length-1],updated:Date.now()},past:past.slice(0,-1),future:[doc,...future],key:''});},
 redo:()=>{const{doc,past,future}=get();if(doc&&future.length)set({doc:{...future[0],updated:Date.now()},past:[...past,doc],future:future.slice(1),key:''});}
}));
