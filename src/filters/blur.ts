import type { Filter } from './types';
export const blur: Filter = {id:'blur',label:'Blur',radius:2,apply:({data,width,height})=>{
 const out = new Uint8ClampedArray(data.length);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  let a=0,r=0,g=0,b=0,n=0;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const i=(Math.max(0,Math.min(height-1,y+dy))*width+Math.max(0,Math.min(width-1,x+dx)))*4;
   const alpha=data[i+3]/255;a+=alpha;r+=data[i]*alpha;g+=data[i+1]*alpha;b+=data[i+2]*alpha;n++;
  }
  const i=(y*width+x)*4;out[i]=a?r/a:0;out[i+1]=a?g/a:0;out[i+2]=a?b/a:0;out[i+3]=a/n*255;
 }
 return out;
}};
