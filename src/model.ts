export type Layer={id:string;type:'text'|'rect'|'circle'|'image';fx?:string;amt?:number;outline?:number;stack?:number;src?:string;name:string;x:number;y:number;w:number;h:number;text:string;font:string;weight:number;italic:boolean;size:number;spacing:number;line:number;align:'left'|'center'|'right';color:string;opacity:number;rot:number;hidden:boolean;locked:boolean};
export type Doc={id:string;name:string;width:number;height:number;bg:string;layers:Layer[];updated:number};
export const FONTS=['Space Grotesk','Instrument Serif','Playfair Display','Archivo Black','IBM Plex Mono'];
export const uid=()=>crypto.randomUUID();
export const layer=(p:Partial<Layer>):Layer=>({id:uid(),type:'text',name:p.text?.slice(0,24)||p.type||'Text',x:600,y:375,w:300,h:300,text:'Type here',font:'Space Grotesk',weight:700,italic:false,size:96,spacing:0,line:1.1,align:'left',color:'#171717',opacity:1,rot:0,hidden:false,locked:false,...p});
export const newDoc=(width=1200,height=750,bg='#F2F0E9',sample=true):Doc=>({id:uid(),name:'Untitled',width,height,bg,updated:Date.now(),layers:sample?[
 layer({type:'circle',name:'Vermilion arc',x:width,y:0,w:520,h:520,color:'#D94A36'}),
 layer({type:'circle',name:'Ink arc',x:width,y:0,w:300,h:300,color:'#171717'}),
 layer({text:'Dream',x:width*.4,y:height*.23,size:width*.17,font:'Playfair Display',italic:true,weight:800}),
 layer({text:'Bigger',x:width*.52,y:height*.47,size:width*.17,font:'Archivo Black',weight:400}),
 layer({text:'Bold.',x:width*.45,y:height*.81,size:width*.16,font:'Playfair Display',italic:true,color:'#D94A36'}),
 layer({text:'Make it',x:width*.33,y:height*.68,size:width*.08,font:'Instrument Serif',weight:400})]:[]});
