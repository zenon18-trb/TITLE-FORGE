import type { Filter } from './types';
export const grayscale: Filter = {id:'grayscale',label:'Grayscale',radius:0,apply:({data})=>{
 const out = new Uint8ClampedArray(data);
 for(let i=0;i<out.length;i+=4) out[i]=out[i+1]=out[i+2]=Math.floor(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]);
 return out;
}};
