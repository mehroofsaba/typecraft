import {useEffect,useRef,useState} from 'react';
import {useNavigate,useParams} from 'react-router-dom';
import {GIFEncoder,quantize,applyPalette} from 'gifenc';
import {Doc,FONTS,Layer,layer,newDoc} from './model';
import {render,loadFonts,moving,toSVG} from './render';
import {compose,STYLES} from './compose';
import {get,put} from './db';
import Fx from './Fx';
import {Select,notify} from './ui';

export function Art({d,width=360}:{d:Doc;width?:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let id=0,live=true;const draw=(n:number)=>{if(!live||!ref.current)return;render(ref.current,d,width/d.width,false,(n%2000)/2000);if(moving(d))id=requestAnimationFrame(draw)};loadFonts(d).then(()=>draw(0));return()=>{live=false;cancelAnimationFrame(id)}},[d,width]);
 return <canvas ref={ref}/>;
}
function useOpen(){const nav=useNavigate();return(d:Doc)=>put(d).then(()=>nav('/studio/'+d.id),()=>notify('This browser is blocking local storage.'))}
const INFO:Record<string,[string,string]>={'Space Grotesk':['Sans-serif','300 to 700'],'Instrument Serif':['Serif','400'],'Playfair Display':['Serif','400 to 900'],'Archivo Black':['Display','400'],'IBM Plex Mono':['Monospace','400']};
export function Fonts(){
 const open=useOpen(),[q,setQ]=useState(''),[kind,setKind]=useState('All'),[text,setText]=useState('Make type mean something.'),[pair,setPair]=useState(FONTS.slice(0,2)),[wt,setWt]=useState(400);
 const use=(font:string)=>{const d=newDoc(1200,750,'#F2F0E9',false);d.layers=[layer({text,font,weight:wt,size:64,align:'center'})];open(d)};
 const spec=(f:string)=><><p className="spec" style={{fontFamily:f,fontWeight:wt}}>{text}</p><small>{INFO[f][0]}, weights {INFO[f][1]}</small> <button onClick={()=>use(f)}>Use in Studio</button></>;
 return <main className="page"><h2>Font Index</h2><div className="new">
  <label>Search<input placeholder="Search typefaces" value={q} onChange={e=>setQ(e.target.value)}/></label><div className="field">Classification<Select label="Classification" value={kind} options={['All','Serif','Sans-serif','Display','Monospace']} onChange={setKind}/></div>
  <label>Preview text<input placeholder="Type a preview" value={text} onChange={e=>setText(e.target.value)}/></label><label>Weight {wt}<input type="range" min="300" max="900" step="10" value={wt} onChange={e=>setWt(+e.target.value)}/></label></div>
  <h3>Compare</h3><div className="cols">{pair.map((f,i)=><div key={i}><Select label="Typeface" value={f} options={FONTS} onChange={v=>setPair(pair.map((p,j)=>j===i?v:p))}/>{spec(f)}</div>)}</div>
  {FONTS.filter(f=>f.toLowerCase().includes(q.toLowerCase())&&(kind==='All'||INFO[f][0]===kind)).map(f=><section key={f}><h3>{f}</h3>{spec(f)}</section>)}
 </main>;
}
export function Playground(){
 const open=useOpen(),[l,setL]=useState<Layer>(()=>layer({text:'Expression',x:600,y:350,size:180,align:'center',fx:'wave'})),[phrase,setPhrase]=useState('Make type mean something'),[style,setStyle]=useState(STYLES[4]),[seed,setSeed]=useState(1);
 const doc={...newDoc(1200,700,'#F2F0E9',false),layers:[l]},set=(p:Partial<Layer>)=>setL({...l,...p});
 return <main className="page"><h2>Effects Playground</h2><div className="split"><div><label>Text<input placeholder="Your word" value={l.text} onChange={e=>set({text:e.target.value})}/></label><div className="field">Typeface<Select label="Typeface" value={l.font} options={FONTS} onChange={v=>set({font:v})}/></div><Fx l={l} set={set}/><button className="btn" onClick={()=>open({...doc,name:'Experiment'})}>Edit in Studio</button></div><div className="art"><Art d={doc} width={800}/></div></div>
  <h2>Chaos Mode</h2><div className="new"><label>Phrase<input placeholder="Enter a phrase" value={phrase} onChange={e=>setPhrase(e.target.value)}/></label><div className="field">Direction<Select label="Direction" value={style} options={STYLES} onChange={setStyle}/></div><label>Seed<input type="number" value={seed} onChange={e=>setSeed(+e.target.value)}/></label><button className="btn" onClick={()=>setSeed(seed+6)}>Generate more</button></div>
  <div className="cards">{Array.from({length:6},(_,i)=>{const d=compose(phrase,style,seed+i);return <button key={i} onClick={()=>open(d)}><Art d={d}/>Seed {seed+i}: edit</button>})}</div></main>;
}
export function Library(){
 const open=useOpen(),titles=['Field Notes','Less, but clear','Form follows type','LOUD AND CLEAR','Bend every rule','Quick brown fox','Keep it moving'];
 return <main className="page"><h2>Composition Library</h2><div className="cards">{STYLES.map((s,i)=>{const d=compose(titles[i],s,i+7);return <button key={s} onClick={()=>open({...d,name:s})}><Art d={d}/>{s}</button>})}</div></main>;
}
function save(data:BlobPart,type:string,name:string){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
export function Export(){
 const{projectId}=useParams(),[d,setD]=useState<Doc|null>(),[width,setWidth]=useState(2400),[clear,setClear]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{get(projectId!).then(x=>setD(x||null),()=>setD(null))},[projectId]);
 if(!d)return <main className="page">{d===null?'Project not found in this browser.':'Loading…'}</main>;
 const scale=Math.min(8000,Math.max(100,width))/d.width;
 const png=async()=>{await loadFonts(d);const c=document.createElement('canvas');render(c,d,scale,clear);c.toBlob(b=>b?save(b,'image/png',d.name+'.png'):notify('Try a smaller width.'))};
 const gif=async()=>{setBusy(true);try{await loadFonts(d);const c=document.createElement('canvas'),enc=GIFEncoder(),k=Math.min(800,width)/d.width;
  for(let i=0;i<24;i++){render(c,d,k,false,i/24);const px=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data,palette=quantize(px,256);enc.writeFrame(applyPalette(px,palette),c.width,c.height,{palette,delay:83});await new Promise(r=>setTimeout(r))}
  enc.finish();save(enc.bytes(),'image/gif',d.name+'.gif')}finally{setBusy(false)}};
 return <main className="page"><h2>Export {d.name}</h2><div className="split"><div><label>Width in pixels<input type="number" value={width} onChange={e=>setWidth(+e.target.value)}/></label><p>Height: {Math.round(d.height*scale)} px</p><label className="row"><input type="checkbox" checked={clear} onChange={e=>setClear(e.target.checked)}/>Transparent background (PNG, SVG)</label>
  <div className="row"><button className="btn" onClick={png}>Download PNG</button><button onClick={async()=>{await loadFonts(d);save(toSVG(d,clear),'image/svg+xml',d.name+'.svg')}}>SVG</button><button disabled={busy} onClick={gif}>{busy?'Encoding…':'Animated GIF (800 px max)'}</button><button onClick={()=>save(JSON.stringify(d),'application/json',d.name+'.typecraft.json')}>Project file</button></div></div><div className="art"><Art d={d} width={800}/></div></div></main>;
}
