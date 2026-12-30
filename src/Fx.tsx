import {Layer} from './model';
import {Select} from './ui';
export default function Fx({l,set}:{l:Layer;set:(p:Partial<Layer>,key?:string)=>void}){
 const range=(label:string,k:'amt'|'outline'|'stack',min:number,max:number,d:number)=><label>{label}<input type="range" min={min} max={max} value={l[k]??d} onChange={e=>set({[k]:+e.target.value},k)}/></label>;
 return <><div className="field">Effect<Select label="Effect" value={l.fx||'none'} options={[['none','None'],['curve','Curve'],['wave','Wave'],['warp','Warp'],['kinetic','Kinetic'],['weight','Variable weight']] as const} onChange={v=>set({fx:v})}/></div>
 {range('Effect amount','amt',-100,100,30)}{range('Outline','outline',0,12,0)}{range('Layered copies','stack',0,8,0)}</>;
}
