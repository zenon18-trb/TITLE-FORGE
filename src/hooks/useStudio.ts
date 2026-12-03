import {useCallback,useEffect,useRef,useState} from 'react';
import type {FilterId} from '../filters/types';
import {makeTiles,type TileResult} from '../utils/tiles';
import {WorkerPool} from '../workers/WorkerPool';
export interface BenchmarkRow {workers:number;ms:number;speedup:number}
export function useStudio(){
 const original=useRef<HTMLCanvasElement>(document.createElement('canvas'));
 const result=useRef<HTMLCanvasElement>(document.createElement('canvas'));
 const pool=useRef<WorkerPool|null>(null),version=useRef(0),frame=useRef(0);
 const [filter,setFilter]=useState<FilterId>('grayscale'),[tileSize,setTileSize]=useState(20),[workers,setWorkers]=useState(Math.min(4,navigator.hardwareConcurrency||4));
 const [source,setSource]=useState(''),[name,setName]=useState(''),[dimensions,setDimensions]=useState({width:0,height:0});
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[status,setStatus]=useState('Loading sample'),[done,setDone]=useState(0),[hasResult,setHasResult]=useState(false);
 const [activity,setActivity]=useState<number[][]>([]),[active,setActive]=useState<(number|null)[]>([]),[elapsed,setElapsed]=useState<number|null>(null);
 const [rows,setRows]=useState<BenchmarkRow[]>([]),[benchmarking,setBenchmarking]=useState(false),[benchProgress,setBenchProgress]=useState('');
 const [notice,setNotice]=useState(''),[revision,setRevision]=useState(0),[resultFilter,setResultFilter]=useState<FilterId|null>(null);
 const total=dimensions.width?Math.ceil(dimensions.width/tileSize)*Math.ceil(dimensions.height/tileSize):0;
 const cancel=useCallback(()=>{version.current++;pool.current?.cancel();pool.current=null;cancelAnimationFrame(frame.current);setBusy(false);setBenchmarking(false);setActive([]);},[]);
 const load=useCallback(async(input:File|string)=>{
  cancel();const token=version.current;setLoading(true);setNotice('');
  let url='';
  try{
   if(input instanceof File && !['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp'].includes(input.type))throw new Error('Choose a JPG, PNG, WebP, GIF, AVIF or BMP image.');
   url=typeof input==='string'?input:URL.createObjectURL(input);
   const img=new Image();img.src=url;await img.decode();if(token!==version.current)return;
   const scale=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight));const width=Math.max(1,Math.round(img.naturalWidth*scale)),height=Math.max(1,Math.round(img.naturalHeight*scale));
   original.current.width=result.current.width=width;original.current.height=result.current.height=height;
   original.current.getContext('2d')!.drawImage(img,0,0,width,height);result.current.getContext('2d')!.drawImage(original.current,0,0);
   setSource(original.current.toDataURL());setName(typeof input==='string'?'Island dusk · Java project sample':input.name);setDimensions({width,height});setDone(0);setHasResult(false);setElapsed(null);setRows([]);setResultFilter(null);setActivity([]);setStatus('Ready to process');setRevision(r=>r+1);
   if(scale<1)setNotice(`Image resized to ${width} × ${height} px. The longest side is limited to 2000 px.`);
  }catch(error){if(token===version.current){setNotice(error instanceof Error?error.message:'Could not read this image.');setStatus('Choose another image');}}
  finally{if(input instanceof File && url)URL.revokeObjectURL(url);if(token===version.current)setLoading(false);}
 },[cancel]);
 useEffect(()=>{void load(`${import.meta.env.BASE_URL}sample.jpg`);return ()=>{version.current++;pool.current?.cancel();cancelAnimationFrame(frame.current);};},[load]);
 const reset=()=>{cancel();result.current.getContext('2d')!.clearRect(0,0,result.current.width,result.current.height);result.current.getContext('2d')!.drawImage(original.current,0,0);setDone(0);setHasResult(false);setResultFilter(null);setElapsed(null);setRows([]);setActivity([]);setRevision(r=>r+1);setStatus('Ready to process');};
 const invalidate=()=>{reset();};
 const process=async()=>{
  if(!dimensions.width||busy||loading)return;
  cancel();const token=version.current;setBusy(true);setHasResult(false);setDone(0);setElapsed(null);setRows([]);setResultFilter(filter);setStatus('Processing');setNotice('');
  result.current.getContext('2d')!.clearRect(0,0,dimensions.width,dimensions.height);result.current.getContext('2d')!.drawImage(original.current,0,0);
  const sourceData=original.current.getContext('2d')!.getImageData(0,0,dimensions.width,dimensions.height),tiles=makeTiles(dimensions.width,dimensions.height,tileSize);
  const queue:TileResult[]=[],lanes:number[][]=Array.from({length:workers},()=>[]),current:(number|null)[]=Array(workers).fill(null);
  let drawn=0,finished=false;const workerPool=new WorkerPool();pool.current=workerPool;
  // DrawMultipleImagesOnCanvas: a frame-budgeted consumer drains the results queue.
  const draw=()=>{
   if(token!==version.current)return;
   const count=Math.min(queue.length,Math.max(12,Math.ceil(tiles.length/100)));
   for(let i=0;i<count;i++){const item=queue.shift()!;result.current.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(item.data),item.tile.width,item.tile.height),item.tile.x,item.tile.y);drawn++;}
   setDone(drawn);setActivity(lanes.map(l=>[...l]));setActive([...current]);setRevision(r=>r+1);
   if(finished&&drawn===tiles.length){setBusy(false);setHasResult(true);setActive([]);setStatus('Transformation complete');return;}
   frame.current=requestAnimationFrame(draw);
  };
  frame.current=requestAnimationFrame(draw);
  try{const ms=await workerPool.run(sourceData,tiles,filter,workers,(item)=>{queue.push(item);lanes[item.worker].push(item.tile.id);if(lanes[item.worker].length>26)lanes[item.worker].shift();},(w,id)=>{current[w]=id;});if(token===version.current){setElapsed(ms);finished=true;}}
  catch(error){if(token===version.current){cancelAnimationFrame(frame.current);setBusy(false);setStatus('Processing stopped');setNotice(String(error));}}
 };
 const benchmark=async()=>{
  if(!dimensions.width||busy||loading)return;cancel();const token=version.current;setBusy(true);setBenchmarking(true);setRows([]);setNotice('');setStatus('Benchmark running');
  const pixels=original.current.getContext('2d')!.getImageData(0,0,dimensions.width,dimensions.height),tiles=makeTiles(dimensions.width,dimensions.height,tileSize);const measured:BenchmarkRow[]=[];
  try{for(const count of [1,2,4,8]){const samples:number[]=[];
   for(let trial=0;trial<3;trial++){setBenchProgress(`${count} worker${count>1?'s':''} · trial ${trial+1} of 3`);const workerPool=new WorkerPool();pool.current=workerPool;samples.push(await workerPool.run(pixels,tiles,filter,count,()=>{}));if(token!==version.current)return;}
   const ms=samples.sort((a,b)=>a-b)[1];measured.push({workers:count,ms,speedup:count===1?1:measured[0].ms/ms});setRows([...measured]);
  }setStatus('Benchmark complete');}catch(error){if(token===version.current)setNotice(String(error));}
  finally{if(token===version.current){setBusy(false);setBenchmarking(false);setBenchProgress('');}}
 };
 const download=()=>{if(!hasResult)return;result.current.toBlob(blob=>{if(!blob){setNotice('PNG export failed. Please try again.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`tileforge-${resultFilter}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);setNotice('PNG downloaded. Your image stayed in your browser.');},'image/png');};
 return {original,result,filter,setFilter:(f:FilterId)=>{invalidate();setFilter(f);},tileSize,setTileSize:(n:number)=>{invalidate();setTileSize(n);},workers,setWorkers:(n:number)=>{invalidate();setWorkers(n);},source,name,dimensions,busy,loading,status,done,total,hasResult,activity,active,elapsed,rows,benchmarking,benchProgress,notice,revision,resultFilter,load,reset,process,benchmark,download};
}
export type StudioState=ReturnType<typeof useStudio>;
