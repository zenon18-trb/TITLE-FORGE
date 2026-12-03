import type { Filter } from './types';
export const invert: Filter = {id:'invert',label:'Invert',radius:0,apply:({data})=>{
 const out = new Uint8ClampedArray(data);
 for(let i=0;i<out.length;i+=4) for(let c=0;c<3;c++) out[i+c]=255-data[i+c];
 return out;
}};
