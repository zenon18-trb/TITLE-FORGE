import type { Filter } from './types';
export const edge: Filter = {id:'edge',label:'Edge detect',radius:1,apply:({data,width,height})=>{
 const out=new Uint8ClampedArray(data);const kx=[-1,0,1,-2,0,2,-1,0,1],ky=[-1,-2,-1,0,0,0,1,2,1];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  let gx=0,gy=0,k=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const p=(Math.max(0,Math.min(height-1,y+dy))*width+Math.max(0,Math.min(width-1,x+dx)))*4;
   const v=.2126*data[p]+.7152*data[p+1]+.0722*data[p+2];gx+=v*kx[k];gy+=v*ky[k++];
  }
  const i=(y*width+x)*4;out[i]=out[i+1]=out[i+2]=Math.hypot(gx,gy);
 }
 return out;
}};
