import type { Filter } from './types';
export const brightness: Filter = {id:'brightness',label:'Brightness',radius:0,apply:({data})=>{
 const out = new Uint8ClampedArray(data);
 for(let i=0;i<out.length;i+=4) for(let c=0;c<3;c++) out[i+c]=data[i+c]*1.25;
 return out;
}};
