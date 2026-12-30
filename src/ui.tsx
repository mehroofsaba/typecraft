import {useEffect,useRef,useState} from 'react';

export function Select<T extends string|number>({value,options,onChange,label}:{value:T;options:readonly(T|readonly[T,string])[];onChange:(v:T)=>void;label:string}){
 const[open,setOpen]=useState(false),ref=useRef<HTMLDivElement>(null);
 const list=options.map(o=>(Array.isArray(o)?o:[o,String(o)]) as [T,string]);
 useEffect(()=>{if(!open)return;ref.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus();const out=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',out,true);return()=>document.removeEventListener('pointerdown',out,true)},[open]);
 const close=()=>{setOpen(false);ref.current?.querySelector('button')?.focus()};
 return <div className="select" ref={ref} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}} onKeyDown={e=>{
  if(e.key==='Escape'&&open){e.stopPropagation();close()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();if(!open)return setOpen(true);
   const b=[...ref.current!.querySelectorAll<HTMLElement>('[role=option]')],i=b.indexOf(document.activeElement as HTMLElement);b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length].focus()}}}>
  <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={()=>setOpen(!open)}><span>{list.find(o=>o[0]===value)?.[1]??value}</span><i/></button>
  {open&&<div role="listbox" className="menu">{list.map(([v,n])=><button type="button" role="option" aria-selected={v===value} key={v} onClick={()=>{onChange(v);close()}}>{n}</button>)}</div>}
 </div>;
}
const SWATCHES=['#F2F0E9','#171717','#D94A36','#A5A39D','#FFFFFF','#3D3766','#2F5D50','#E3A72F'];
type HSV=[number,number,number];
function toHsv(hex:string):HSV{
 const[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);
 const h=!d?0:v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4;
 return[h*60,v?d/v:0,v];
}
function toHex([h,s,v]:HSV){
 return'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('').toUpperCase();
}
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
export function Color({value,onChange}:{value:string;onChange:(v:string)=>void}){
 const[open,setOpen]=useState(false),[draft,setDraft]=useState(value),[hsv,setHsv]=useState(()=>toHsv(value)),ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{setDraft(value);setHsv(h=>toHex(h)===value.toUpperCase()?h:toHsv(value))},[value]);
 useEffect(()=>{if(!open)return;const out=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',out,true);return()=>document.removeEventListener('pointerdown',out,true)},[open]);
 const pick=(n:HSV)=>{setHsv(n);onChange(toHex(n))};
 const at=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();pick([hsv[0],clamp((e.clientX-r.left)/r.width),1-clamp((e.clientY-r.top)/r.height)])};
 return <div className="color" ref={ref} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
  <button type="button" className="trigger" aria-expanded={open} onClick={()=>setOpen(!open)}><b style={{background:value}}/>{value.toUpperCase()}</button>
  {open&&<div className="picker">
   <div className="area" tabIndex={0} aria-label="Saturation and brightness, use arrow keys" style={{backgroundColor:`hsl(${hsv[0]},100%,50%)`}}
    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);at(e)}} onPointerMove={e=>{if(e.buttons&1)at(e)}}
    onKeyDown={e=>{const d=({ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,.02],ArrowDown:[0,-.02]} as Record<string,number[]>)[e.key];if(d){e.preventDefault();e.stopPropagation();pick([hsv[0],clamp(hsv[1]+d[0]),clamp(hsv[2]+d[1])])}}}>
    <i style={{left:hsv[1]*100+'%',top:(1-hsv[2])*100+'%'}}/></div>
   <input className="hue" type="range" aria-label="Hue" min="0" max="359" value={Math.round(hsv[0])} onChange={e=>pick([+e.target.value,hsv[1],hsv[2]])}/>
   <div className="swatches">{SWATCHES.map(c=><button type="button" key={c} aria-label={c} style={{background:c}} onClick={()=>onChange(c)}/>)}</div>
   <input aria-label="Hex colour" placeholder="#D94A36" maxLength={7} value={draft} onChange={e=>{setDraft(e.target.value);const m=e.target.value.match(/^#?([0-9a-f]{6})$/i);if(m)onChange('#'+m[1].toUpperCase())}} onBlur={()=>setDraft(value)}/>
  </div>}
 </div>;
}
export function File({accept,onFile,label}:{accept:string;onFile:(f:globalThis.File)=>void;label:string}){
 return <label className="file">{label}<input type="file" accept={accept} onChange={e=>{const f=e.target.files?.[0];if(f)onFile(f);e.target.value=''}}/></label>;
}
export function notify(message:string){
 const n=document.createElement('div');n.className='toast';n.setAttribute('role','alert');n.textContent=message;document.body.append(n);setTimeout(()=>n.remove(),4000);
}
export function Delete({onConfirm}:{onConfirm:()=>void}){
 const[ask,setAsk]=useState(false);
 return ask?<div className="row"><button className="btn" onClick={onConfirm}>Confirm delete</button><button onClick={()=>setAsk(false)}>Cancel</button></div>:<button onClick={()=>setAsk(true)}>Delete</button>;
}
