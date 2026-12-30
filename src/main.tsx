import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,useNavigate} from 'react-router-dom';
import Editor from './Editor';
import {Doc,newDoc} from './model';
import {render,loadFonts} from './render';
import {all,put,remove} from './db';
import './styles.css';
import {Color,File,Delete} from './ui';
import {Fonts,Playground,Library,Export} from './pages';

const Nav=()=><header className="bar nav"><Link to="/" className="mark">TYPECRAFT<i>.</i></Link><Link to="/dashboard">Studio</Link><Link to="/playground">Playground</Link><Link to="/fonts">Font Index</Link><Link to="/library">Library</Link><a href="/#about">About</a><Link className="btn" to="/dashboard">Start creating</Link></header>;
function Landing(){
 const[t,setT]=useState('expression');
 return <><Nav/><main className="page">
  <h1>TYPE IS NOT JUST TEXT.<em>It’s {t||'…'}.</em></h1>
  <label className="demo">Finish the sentence<input value={t} maxLength={18} onChange={e=>setT(e.target.value)}/></label>
  <section id="about" className="cols"><div><h2>Arrange</h2><p>Layer type and shapes, then drag, scale and rotate them on the artboard.</p></div><div><h2>Refine</h2><p>Set typeface, weight, spacing, leading and colour, with undo at every step.</p></div><div><h2>Keep</h2><p>Projects save in your browser. Export them as PNG.</p></div></section>
 </main></>;
}
function Thumb({d}:{d:Doc}){const r=useRef<HTMLCanvasElement>(null);useEffect(()=>{loadFonts(d).then(()=>r.current&&render(r.current,d,320/d.width))},[d]);return <canvas ref={r}/>}
function Dashboard(){
 const nav=useNavigate();
 const[list,setList]=useState<Doc[]>([]),[err,setErr]=useState(''),[w,setW]=useState(1200),[h,setH]=useState(750),[bg,setBg]=useState('#F2F0E9');
 const refresh=()=>all().then(setList,()=>setErr('This browser is blocking local storage.'));
 useEffect(()=>{refresh()},[]);
 const open=async(d:Doc)=>{try{await put(d);nav('/studio/'+d.id)}catch{setErr('Couldn’t save the project in this browser.')}};
 const clamp=(n:number)=>Math.min(4000,Math.max(100,n||100));
 return <><Nav/><main className="page"><h2>Your compositions</h2><p>Recent fonts: {[...new Set(list.flatMap(d=>d.layers.filter(l=>l.type==='text').map(l=>l.font)))].slice(0,4).join(', ')||'none yet'}</p>{err&&<p role="alert">{err}</p>}
  <div className="new">
   <label>Width<input type="number" value={w} onChange={e=>setW(+e.target.value)}/></label><label>Height<input type="number" value={h} onChange={e=>setH(+e.target.value)}/></label>
   <button onClick={()=>{setW(h);setH(w)}}>Swap orientation</button><div className="field">Background<Color value={bg} onChange={setBg}/></div>
   <button className="btn" onClick={()=>open(newDoc(clamp(w),clamp(h),bg,false))}>Create blank</button><button onClick={()=>open(newDoc(clamp(w),clamp(h),bg))}>Start from sample</button>
   <File label="Import project file" accept=".json" onFile={async f=>{try{const d=JSON.parse(await f.text());if(!Array.isArray(d.layers)||!d.width)throw 0;open({...d,id:crypto.randomUUID()})}catch{setErr('That isn’t a TYPECRAFT project file.')}}}/>
  </div>
  {!list.length&&<p>No compositions yet. Start from the sample to explore the editor.</p>}
  <div className="cards">{list.map(d=><article key={d.id}><Link to={'/studio/'+d.id}><Thumb d={d}/><b>{d.name}</b></Link><Delete onConfirm={()=>remove(d.id).then(refresh)}/></article>)}</div>
 </main></>;
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><Routes><Route path="/" element={<Landing/>}/><Route path="/studio/:projectId" element={<Editor/>}/><Route path="/fonts" element={<><Nav/><Fonts/></>}/><Route path="/playground" element={<><Nav/><Playground/></>}/><Route path="/library" element={<><Nav/><Library/></>}/><Route path="/export/:projectId" element={<><Nav/><Export/></>}/><Route path="*" element={<Dashboard/>}/></Routes></BrowserRouter>);
