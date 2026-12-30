import {Doc,Layer} from './model';
const font=(l:Layer)=>`${l.italic?'italic ':''}${l.weight} ${l.size}px "${l.font}"`;
const c=document.createElement('canvas').getContext('2d')!;
export function measure(l:Layer){
 if(l.type!=='text')return{w:l.w,h:l.h};
 c.font=font(l);c.letterSpacing=l.spacing+'px';
 const lines=l.text.split('\n');
 return{w:Math.max(10,...lines.map(t=>c.measureText(t).width)),h:lines.length*l.size*l.line};
}
const imgs=new Map<string,HTMLImageElement>();
const img=(src:string)=>{let i=imgs.get(src);if(!i){i=new Image();i.src=src;imgs.set(src,i)}return i};
export const loadFonts=(d:Doc)=>Promise.all(d.layers.map(l=>l.type==='text'?document.fonts.load(font(l),l.text):l.src?img(l.src).decode():null)).catch(()=>[]);
export const moving=(d:Doc)=>d.layers.some(l=>!l.hidden&&(l.fx==='kinetic'||l.fx==='weight'));
function glyphs(l:Layer,t:number){
 const{w,h}=measure(l),fx=l.fx||'none',amt=l.amt??30;
 return l.text.split('\n').flatMap((line,n)=>{
  const y=-h/2+l.size*l.line*(n+.5),x=l.align==='left'?-w/2:l.align==='right'?w/2:0;
  if(fx==='none')return[{s:line,x,y,r:0,sy:1,wt:l.weight,align:l.align}];
  c.font=font(l);c.letterSpacing='0px';
  const chars=[...line],ws=chars.map(ch=>c.measureText(ch).width+l.spacing),total=ws.reduce((a,b)=>a+b,0);
  let at=l.align==='left'?-w/2:l.align==='right'?w/2-total:-total/2;
  return chars.map((s,i)=>{
   const cx=at+ws[i]/2,u=cx/(w/2),p=t*Math.PI*2;at+=ws[i];
   return{s,x:cx,align:'center' as const,
    y:y+(fx==='curve'?u*u*amt:fx==='wave'?Math.sin(i*.8)*amt:fx==='kinetic'?Math.sin(i*.8+p)*amt:0),
    r:fx==='curve'?Math.atan(4*u*amt/w):0,
    sy:fx==='warp'?Math.max(.1,1+(1-u*u)*amt/100):1,
    wt:fx==='weight'?Math.round(Math.min(900,Math.max(300,l.weight+Math.sin(p+i*.5)*amt*5))):l.weight};
  });
 });
}
const copies=(l:Layer)=>Array.from({length:(l.stack||0)+1},(_,i)=>(l.stack||0)-i);
export function render(canvas:HTMLCanvasElement,d:Doc,scale=1,transparent=false,t=0){
 canvas.width=Math.round(d.width*scale);canvas.height=Math.round(d.height*scale);
 const g=canvas.getContext('2d')!;g.scale(scale,scale);
 if(!transparent){g.fillStyle=d.bg;g.fillRect(0,0,d.width,d.height)}
 for(const l of d.layers){
  if(l.hidden)continue;
  const{w,h}=measure(l);
  g.save();g.translate(l.x,l.y);g.rotate(l.rot*Math.PI/180);g.globalAlpha=l.opacity;g.fillStyle=g.strokeStyle=l.color;
  if(l.type==='rect')g.fillRect(-w/2,-h/2,w,h);
  else if(l.type==='circle'){g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,7);g.fill()}
  else if(l.type==='image'){const i=img(l.src!);if(i.complete&&i.naturalWidth)g.drawImage(i,-w/2,-h/2,w,h)}
  else for(const k of copies(l))for(const q of glyphs(l,t)){
   g.save();g.globalAlpha=l.opacity*(k?.25:1);g.translate(q.x+k*8,q.y+k*8);g.rotate(q.r);g.scale(1,q.sy);
   g.font=font({...l,weight:q.wt});g.letterSpacing=(l.fx&&l.fx!=='none'?0:l.spacing)+'px';g.textAlign=q.align;g.textBaseline='middle';
   if(l.outline){g.lineWidth=l.outline;g.strokeText(q.s,0,0)}else g.fillText(q.s,0,0);
   g.restore();
  }
  g.restore();
 }
}
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export function toSVG(d:Doc,transparent=false){
 const body=d.layers.filter(l=>!l.hidden).map(l=>{
  const{w,h}=measure(l),box=`x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"`;
  const inner=l.type==='rect'?`<rect ${box} fill="${esc(l.color)}"/>`:l.type==='circle'?`<ellipse rx="${w/2}" ry="${h/2}" fill="${esc(l.color)}"/>`:l.type==='image'?`<image ${box} preserveAspectRatio="none" href="${esc(l.src!)}"/>`:
   copies(l).map(k=>glyphs(l,0).map(q=>`<text transform="translate(${q.x+k*8} ${q.y+k*8}) rotate(${q.r*180/Math.PI}) scale(1 ${q.sy})" opacity="${k?.25:1}" xml:space="preserve" dominant-baseline="central" text-anchor="${q.align==='left'?'start':q.align==='right'?'end':'middle'}" font-family="'${esc(l.font)}'" font-size="${l.size}" font-weight="${q.wt}" font-style="${l.italic?'italic':'normal'}" letter-spacing="${l.fx&&l.fx!=='none'?0:l.spacing}" ${l.outline?`fill="none" stroke="${esc(l.color)}" stroke-width="${l.outline}"`:`fill="${esc(l.color)}"`}>${esc(q.s)}</text>`).join('')).join('');
  return `<g transform="translate(${l.x} ${l.y}) rotate(${l.rot})" opacity="${l.opacity}">${inner}</g>`}).join('');
 const css="@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=IBM+Plex+Mono&family=Instrument+Serif:ital@0;1&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Space+Grotesk:wght@300..700&display=swap');";
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${d.width}" height="${d.height}"><style>${esc(css)}</style>${transparent?'':`<rect width="100%" height="100%" fill="${esc(d.bg)}"/>`}${body}</svg>`;
}
