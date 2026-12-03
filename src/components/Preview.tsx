import {useEffect,useRef,useState} from 'react';
import {Download,Expand,Image as ImageIcon} from 'lucide-react';
import type {StudioState} from '../hooks/useStudio';
export function Preview({studio:s}:{studio:StudioState}){
 const [view,setView]=useState('Result'),[compare,setCompare]=useState(50),[expanded,setExpanded]=useState(false);const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const target=canvas.current;if(!target||!s.dimensions.width)return;target.width=s.dimensions.width;target.height=s.dimensions.height;target.getContext('2d')!.drawImage(view==='Original'?s.original.current:s.result.current,0,0);},[s.revision,s.dimensions,view]);
 useEffect(()=>{if(!expanded)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[expanded]);
 return <section className={`preview-panel panel ${expanded?'expanded':''}`} aria-label="Image preview">
  <div className="preview-toolbar"><div className="preview-title"><span className={`status-dot ${s.busy?'working':''}`}/><span>Live preview</span></div><div className="view-tabs" aria-label="Preview mode">{['Original','Result','Compare','Side by side'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</div><button className="icon-button expand" onClick={()=>setExpanded(!expanded)} aria-label={expanded?'Exit expanded preview':'Expand preview'}><Expand size={16}/></button></div>
  <div className={`image-stage ${view==='Side by side'?'side-by-side':''} ${s.loading?'skeleton':''}`}>
   {view==='Side by side'&&<figure><img src={s.source||undefined} alt="Original uploaded image"/><figcaption>Original</figcaption></figure>}
   <div className="canvas-wrap">
    <canvas ref={canvas} role="img" aria-label={`${view==='Original'?'Original':'Processed'} image preview`}/>
    {view==='Compare'&&<><img className="compare-original" src={s.source||undefined} alt="Original image before filtering" style={{clipPath:`inset(0 ${100-compare}% 0 0)`}}/><div className="compare-line" style={{left:`${compare}%`}}><span>‹ ›</span></div><input aria-label="Before and after comparison position" className="compare-range" type="range" min="0" max="100" value={compare} onChange={e=>setCompare(+e.target.value)}/><span className="image-label left">Original</span><span className="image-label right">Result</span></>}
    {!s.loading&&view!=='Compare'&&<span className="image-label left">{view==='Original'?'Original':s.resultFilter?s.resultFilter:'Original · ready to transform'}</span>}
    {s.loading&&<span className="loading-label">Loading your canvas…</span>}
   </div>
  </div>
  <div className="image-meta"><span><ImageIcon size={13}/>{s.name||'No image selected'}</span><span>{s.dimensions.width} × {s.dimensions.height} px</span></div>
  <div className="progress-row"><span>{s.status}</span><div className="progress-track" role="progressbar" aria-label="Tiles rendered" aria-valuenow={s.done} aria-valuemin={0} aria-valuemax={s.total}><div style={{width:`${s.total?s.done/s.total*100:0}%`}}/></div><span className="mono">{s.done.toLocaleString()} <span className="muted">/ {s.total.toLocaleString()} tiles</span></span></div>
  <div className="workers-heading"><span className="eyebrow">Worker activity</span><span>{s.busy&&!s.benchmarking?'Live task history':`${s.workers} workers · ${navigator.hardwareConcurrency||'Unknown'} logical cores`}</span></div>
  <div className="worker-lanes">{Array.from({length:s.workers},(_,i)=><div className="worker-row" key={i}><span className="mono">W{String(i+1).padStart(2,'0')}</span><div className="lane">{(s.activity[i]||[]).map((tile,j)=><span key={`${tile}-${j}`} title={`Tile ${tile+1}`} style={{opacity:.25+(j/26)*.75}}/>)}{s.active[i]!=null&&<i className="active-task"/>}</div><span className="worker-state">{s.active[i]!=null?`#${s.active[i]!+1}`:s.activity[i]?.length?'Done':'Idle'}</span></div>)}</div>
  <div className="preview-footer"><span><span className="tiny-square"/> Output · PNG · Original resolution*</span><button className="button small" disabled={!s.hasResult} onClick={s.download}><Download size={14}/>Download PNG</button></div>
 </section>;
}
