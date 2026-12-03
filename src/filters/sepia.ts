import type { Filter } from './types';
export const sepia: Filter = {id:'sepia',label:'Sepia',radius:0,apply:({data})=>{
 const out = new Uint8ClampedArray(data);
 for(let i=0;i<out.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2];out[i]=.393*r+.769*g+.189*b;out[i+1]=.349*r+.686*g+.168*b;out[i+2]=.272*r+.534*g+.131*b;}
 return out;
}};
