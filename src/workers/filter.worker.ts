import {filters} from '../filters';
import type {Job} from '../utils/tiles';
self.onmessage=(event:MessageEvent<Job>)=>{
 const {tile,pixels,offsetX,offsetY,filter}=event.data;
 try{
 const processed=filters[filter].apply(pixels);const data=new Uint8ClampedArray(tile.width*tile.height*4);
 for(let y=0;y<tile.height;y++)data.set(processed.subarray(((y+offsetY)*pixels.width+offsetX)*4,((y+offsetY)*pixels.width+offsetX+tile.width)*4),y*tile.width*4);
 self.postMessage({tile,data},{transfer:[data.buffer]});
 }catch(error){self.postMessage({error:String(error)});}
};
