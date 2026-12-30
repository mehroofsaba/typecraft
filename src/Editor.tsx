import {useEffect,useRef,useState,PointerEvent as PE} from 'react';
import {Link,useParams} from 'react-router-dom';
import {Undo2,Redo2,Download,Eye,EyeOff,Lock,Unlock,ArrowUp,ArrowDown,Trash2,Copy,Type,Square,Circle} from 'lucide-react';
import {useStore} from './store';
import {FONTS,Layer,layer,uid} from './model';
import {render,measure,loadFonts} from './render';
import {get,put} from './db';
import Fx from './Fx';
import {Select,Color,File,notify} from './ui';

export default function Editor(){
 const{projectId}=useParams();
 const{doc,sel,past,future,load,select,change,edit,undo,redo}=useStore();
 const canvas=useRef<HTMLCanvasElement>(null);
 const[zoom,setZoom]=useState(.65),[status,setStatus]=useState('Saved'),[grid,setGrid]=useState(true),[preview,setPreview]=useState(false),[scale,setScale]=useState(2),[clear,setClear]=useState(false),[,redraw]=useState(0),[missing,setMissing]=useState(false),[hand,setHand]=useState(false),[guide,setGuide]=useState<{x?:number;y?:number}>({});
 useEffect(()=>{if(!preview||!doc)return;let id=0;const f=(n:number)=>{render(canvas.current!,doc,1,false,(n%2000)/2000);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return()=>{cancelAnimationFrame(id);render(canvas.current!,doc)}},[preview,doc]);
 useEffect(()=>{let live=true;load(null);setMissing(false);get(projectId!).then(d=>{if(!live)return;d?load(d):setMissing(true)}).catch(()=>setMissing(true));return()=>{live=false}},[projectId]);
 useEffect(()=>{if(!doc)return;render(canvas.current!,doc);let live=true;loadFonts(doc).then(()=>{if(live){render(canvas.current!,doc);redraw(n=>n+1)}});return()=>{live=false}},[doc]);
 useEffect(()=>{if(!doc)return;setStatus('Saving…');const t=setTimeout(()=>put(doc).then(()=>setStatus('Saved'),()=>setStatus('Save failed')),300);return()=>clearTimeout(t)},[doc]);
 useEffect(()=>()=>{const d=useStore.getState().doc;if(d)put(d)},[]);
 const cur=doc?.layers.find(l=>l.id===sel);
 const del=()=>{if(cur&&!cur.locked){change({layers:doc!.layers.filter(l=>l.id!==cur.id)});select(null)}};
 const dup=()=>{if(cur){const n={...cur,id:uid(),x:cur.x+30,y:cur.y+30};change({layers:[...doc!.layers,n]});select(n.id)}};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{
  if((e.target as HTMLElement).matches('input,textarea,select'))return;
  const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(m&&k==='z'){e.preventDefault();e.shiftKey?redo():undo()}
  else if(m&&k==='y'){e.preventDefault();redo()}
  else if(m&&k==='d'){e.preventDefault();dup()}
  else if(k==='delete'||k==='backspace')del();
  else if(k.startsWith('arrow')&&cur&&!cur.locked){e.preventDefault();const s=e.shiftKey?10:1;edit(cur.id,{x:cur.x+(k==='arrowright'?s:k==='arrowleft'?-s:0),y:cur.y+(k==='arrowdown'?s:k==='arrowup'?-s:0)},'nudge'+cur.id)}
 };addEventListener('keydown',key);return()=>removeEventListener('keydown',key)});
 if(missing)return <main className="page"><h2>This project isn’t in this browser.</h2><Link className="btn" to="/dashboard">Open dashboard</Link></main>;

 const add=(p:Partial<Layer>)=>{const n=layer({x:doc!.width/2,y:doc!.height/2,...p});change({layers:[...doc!.layers,n]});select(n.id)};
 function drag(e:PE,l:Layer,mode:'move'|'size'|'rot'){
  e.stopPropagation();e.preventDefault();(document.activeElement as HTMLElement)?.blur();select(l.id);if(l.locked)return;
  const r=canvas.current!.getBoundingClientRect(),cx=r.left+l.x*zoom,cy=r.top+l.y*zoom,sx=e.clientX,sy=e.clientY,d0=Math.hypot(sx-cx,sy-cy)||1,key=mode+uid();
  const move=(ev:PointerEvent)=>{
   useStore.setState({at:Date.now()});
   const f=Math.max(.05,Math.hypot(ev.clientX-cx,ev.clientY-cy)/d0);
   let x=l.x+(ev.clientX-sx)/zoom,y=l.y+(ev.clientY-sy)/zoom;
   if(mode==='move'){const others=doc!.layers.filter(o=>o.id!==l.id&&!o.hidden),gx=[doc!.width/2,...others.map(o=>o.x)].find(v=>Math.abs(v-x)<6/zoom),gy=[doc!.height/2,...others.map(o=>o.y)].find(v=>Math.abs(v-y)<6/zoom);x=gx??x;y=gy??y;setGuide({x:gx,y:gy})}
   edit(l.id,mode==='move'?{x,y}:mode==='rot'?{rot:Math.round(Math.atan2(ev.clientY-cy,ev.clientX-cx)*180/Math.PI+90)}:l.type==='text'?{size:Math.round(l.size*f),spacing:l.spacing*f}:{w:l.w*f,h:l.h*f},key)};
  const up=()=>{setGuide({});removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 }
 function save(blob:Blob,name:string){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 async function png(){await loadFonts(doc!);const c=document.createElement('canvas');render(c,doc!,scale,clear);c.toBlob(b=>b?save(b,doc!.name+'.png'):notify('Export failed. Try a smaller scale.'))}
 const num=(label:string,k:'size'|'spacing'|'line'|'rot'|'x'|'y'|'w'|'h',step=1)=><label>{label}<input type="number" step={step} value={Math.round(cur![k]*100)/100} onChange={e=>{const v=+e.target.value;edit(cur!.id,{[k]:['size','w','h','line'].includes(k)?Math.max(.1,v):v},k+cur!.id)}}/></label>;

 return <div className="editor">
  <header className="bar"><Link to="/" className="mark">TYPECRAFT<i>.</i></Link>
   {doc&&<input aria-label="Project name" value={doc.name} onChange={e=>change({name:e.target.value},'name')}/>}
   <button title="Undo" disabled={!past.length} onClick={undo}><Undo2 size={18}/></button><button title="Redo" disabled={!future.length} onClick={redo}><Redo2 size={18}/></button>
   <Select label="Zoom" value={zoom} options={[.25,.4,.5,.65,.8,1,1.5].map(z=>[z,z*100+'%'] as const)} onChange={setZoom}/>
   <button onClick={()=>setGrid(!grid)}>Grid</button><button className={hand?'on':''} onClick={()=>setHand(!hand)}>Pan</button><button onClick={()=>setPreview(!preview)}><Eye size={16}/> {preview?'Edit':'Preview'}</button>
   <small>{status}</small>{doc&&<Link to={'/export/'+doc.id}>Export Studio</Link>}<Link to="/dashboard">Projects</Link>
   <Select label="Export scale" value={scale} options={[1,2,3,4].map(s=>[s,s+'×'] as const)} onChange={setScale}/>
   <label className="row"><input type="checkbox" checked={clear} onChange={e=>setClear(e.target.checked)}/>Transparent</label>
   <button className="btn" disabled={!doc} onClick={png}><Download size={16}/> Export PNG</button>
   <button disabled={!doc} onClick={()=>save(new Blob([JSON.stringify(doc)],{type:'application/json'}),doc!.name+'.typecraft.json')}>Project file</button>
  </header>
  {doc&&!preview&&<aside className="left">
   <div className="row"><button onClick={()=>add({})}><Type size={16}/>Text</button><button onClick={()=>add({type:'rect',color:'#D94A36'})}><Square size={16}/>Box</button><button onClick={()=>add({type:'circle',color:'#D94A36'})}><Circle size={16}/>Circle</button></div>
   <File label="Upload image" accept="image/png,image/jpeg,image/webp" onFile={f=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,doc.width/2/i.width);add({type:'image',name:f.name,src:r.result as string,w:i.width*k,h:i.height*k})};i.onerror=()=>notify('That image could not be read.');i.src=r.result as string};r.readAsDataURL(f)}}/>
   <h3>Layers</h3>
   {[...doc.layers].reverse().map(l=><div key={l.id} className={'layer'+(l.id===sel?' on':'')}>
    <button title="Show or hide" onClick={()=>edit(l.id,{hidden:!l.hidden})}>{l.hidden?<EyeOff size={14}/>:<Eye size={14}/>}</button>
    <input aria-label="Layer name" value={l.name} onFocus={()=>select(l.id)} onChange={e=>edit(l.id,{name:e.target.value},'n'+l.id)}/>
    <button title="Lock" onClick={()=>edit(l.id,{locked:!l.locked})}>{l.locked?<Lock size={14}/>:<Unlock size={14}/>}</button></div>)}
  </aside>}
  <main className={'stage'+(hand?' hand':'')} onPointerDown={e=>{if(!hand&&e.button!==1)return select(null);e.preventDefault();const s=e.currentTarget,x=e.clientX+s.scrollLeft,y=e.clientY+s.scrollTop;const m=(v:PointerEvent)=>{s.scrollLeft=x-v.clientX;s.scrollTop=y-v.clientY};const u=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u)};addEventListener('pointermove',m);addEventListener('pointerup',u)}}>
   {doc&&<div className="board" style={{width:doc.width*zoom,height:doc.height*zoom}}>
    <canvas ref={canvas}/>
    {guide.x!==undefined&&<i className="gv" style={{left:guide.x*zoom}}/>}{guide.y!==undefined&&<i className="gh" style={{top:guide.y*zoom}}/>}
    {!preview&&grid&&<div className="grid"/>}
    {!preview&&!hand&&doc.layers.filter(l=>!l.hidden).map(l=>{const{w,h}=measure(l),on=l.id===sel;return <div key={l.id} className={'box'+(on?' on':'')} style={{left:(l.x-w/2)*zoom,top:(l.y-h/2)*zoom,width:w*zoom,height:h*zoom,transform:`rotate(${l.rot}deg)`,pointerEvents:l.locked?'none':'auto'}} onPointerDown={e=>drag(e,l,'move')}>
     {on&&!l.locked&&<><b className="rot" onPointerDown={e=>drag(e,l,'rot')}/><b className="size" onPointerDown={e=>drag(e,l,'size')}/></>}</div>})}
   </div>}
  </main>
  {doc&&!preview&&<aside className="right">
   {cur?<fieldset disabled={cur.locked}><h3>Properties</h3>
    {cur.type==='text'?<>
     <label>Text<textarea rows={3} placeholder="Type something" value={cur.text} onChange={e=>edit(cur.id,{text:e.target.value},'t'+cur.id)}/></label>
     <div className="field">Font<Select label="Font" value={cur.font} options={FONTS} onChange={v=>edit(cur.id,{font:v})}/></div>
     <div className="field">Weight<Select label="Weight" value={cur.weight} options={[300,400,500,600,700,800,900]} onChange={v=>edit(cur.id,{weight:v})}/></div>
     <label className="row"><input type="checkbox" checked={cur.italic} onChange={e=>edit(cur.id,{italic:e.target.checked})}/>Italic</label>
     {num('Size','size')}{num('Letter spacing','spacing')}{num('Line height','line',.05)}
     <div className="row">{(['left','center','right']as const).map(a=><button key={a} className={cur.align===a?'on':''} onClick={()=>edit(cur.id,{align:a})}>{a}</button>)}</div>
    <Fx l={cur} set={(p,k)=>edit(cur.id,p,k&&k+cur.id)}/></>:<>{num('Width','w')}{num('Height','h')}</>}
    <div className="field">Colour<Color value={cur.color} onChange={v=>edit(cur.id,{color:v},'c'+cur.id)}/></div>
    <label>Opacity {Math.round(cur.opacity*100)}%<input type="range" min="0" max="1" step=".01" value={cur.opacity} onChange={e=>edit(cur.id,{opacity:+e.target.value},'o'+cur.id)}/></label>
    {num('X','x')}{num('Y','y')}{num('Rotation','rot')}
    <div className="row">{[1,-1].map(d=><button key={d} title={d>0?'Bring forward':'Send back'} onClick={()=>{const a=[...doc.layers],i=a.indexOf(cur),j=i+d;if(a[j]){[a[i],a[j]]=[a[j],a[i]];change({layers:a})}}}>{d>0?<ArrowUp size={16}/>:<ArrowDown size={16}/>}</button>)}<button title="Duplicate" onClick={dup}><Copy size={16}/></button><button title="Delete" onClick={del}><Trash2 size={16}/></button></div>
   </fieldset>:<><h3>Artboard</h3><div className="field">Background<Color value={doc.bg} onChange={v=>change({bg:v},'bg')}/></div><p>Select a layer to edit it.</p></>}
  </aside>}
 </div>;
}
