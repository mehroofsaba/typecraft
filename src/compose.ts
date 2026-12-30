import {Doc,FONTS,layer,newDoc} from './model';
export const STYLES=['Editorial','Minimal','Swiss grid','Brutalist','Experimental','Type specimen','Animated'];
function rng(a:number){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
export function compose(phrase:string,style:string,seed:number):Doc{
 const r=rng(seed*31+STYLES.indexOf(style)),pick=<T,>(a:T[])=>a[Math.floor(r()*a.length)];
 const W=900,H=1200,dark=style==='Brutalist'||(style==='Experimental'&&r()>.5),ink=dark?'#F2F0E9':'#171717';
 const d=newDoc(W,H,dark?'#171717':style==='Minimal'?'#FFFFFF':'#F2F0E9',false);d.name=style+' '+seed;
 const words=phrase.trim().split(/\s+/).slice(0,8);if(style==='Type specimen')words.push('Aa');
 const face=style==='Brutalist'?['Archivo Black']:style==='Swiss grid'?['Space Grotesk']:style==='Editorial'?['Instrument Serif','Playfair Display']:FONTS;
 if(style!=='Minimal'&&style!=='Type specimen')d.layers.push(layer({type:pick(['rect','circle'] as const),name:'Accent',color:'#D94A36',x:r()*W,y:r()*H,w:200+r()*400,h:style==='Swiss grid'?24:200+r()*400}));
 const step=H*.8/words.length;
 words.forEach((text,i)=>{
  const font=pick(face),size=Math.round(Math.min(step*(style==='Minimal'?.4:.95),W*1.4/Math.max(3,text.length))),free=style==='Experimental';
  d.layers.push(layer({text,name:text,font,size,weight:font==='Instrument Serif'||font==='Archivo Black'?400:pick([400,700]),italic:style==='Editorial'&&r()>.5,color:r()>.8?'#D94A36':ink,
   x:style==='Swiss grid'?W*.4:W*(free?.35+r()*.3:.5),y:H*.1+step*(i+.5),rot:free?Math.round(r()*30-15):0,spacing:style==='Minimal'?8:0,
   fx:style==='Animated'?pick(['kinetic','weight']):free?pick(['curve','wave','warp']):'none',stack:free&&r()>.6?3:0,outline:style==='Brutalist'&&r()>.6?3:0}));
 });
 return d;
}
