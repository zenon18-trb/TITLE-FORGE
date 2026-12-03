import type {FilterId,Pixels} from '../filters/types';
import {filters} from '../filters';
import {extractTile,type Tile,type TileResult} from '../utils/tiles';
// Browser equivalent of ImageProcessor's ExecutorService: bounded workers pull queued tasks.
export class WorkerPool {
 private workers:Worker[]=[];
 private reject:((reason:Error)=>void)|null=null;
 async run(source:Pixels,tiles:Tile[],filter:FilterId,count:number,onResult:(result:TileResult)=>void,onActive?:(worker:number,tile:number|null)=>void):Promise<number>{
  const start=performance.now();
  return new Promise((resolve,reject)=>{
   this.reject=reject;let next=0,completed=0;
   const dispatch=(worker:Worker,index:number)=>{
    if(next>=tiles.length){onActive?.(index,null);return;}
    const tile=tiles[next++];const input=extractTile(source,tile,filters[filter].radius);
    onActive?.(index,tile.id);
    worker.postMessage({tile,...input,filter},[input.pixels.data.buffer]);
   };
   if(!tiles.length){this.reject=null;resolve(0);return;}
   try{for(let i=0;i<Math.min(count,tiles.length);i++){
    const worker=new Worker(new URL('./filter.worker.ts',import.meta.url),{type:'module'});this.workers.push(worker);
    worker.onerror=(event)=>{this.cancel(new Error(event.message||'Worker failed'));};
    worker.onmessage=(event)=>{
     if(event.data.error){this.cancel(new Error(event.data.error));return;}
     onResult({...event.data,worker:i});completed++;
     if(completed===tiles.length){const elapsed=performance.now()-start;this.reject=null;this.workers.forEach(w=>w.terminate());this.workers=[];resolve(elapsed);}
     else dispatch(worker,i);
    };
    dispatch(worker,i);
   }}catch(error){this.cancel(error instanceof Error?error:new Error(String(error)));}
  });
 }
 cancel(error=new Error('Cancelled')){this.workers.forEach(w=>w.terminate());this.workers=[];this.reject?.(error);this.reject=null;}
}
