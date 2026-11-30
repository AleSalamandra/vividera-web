'use client';
import {useEffect,useRef,useState} from 'react';
import {createSplatViewer} from '../lib/splat-viewer.js';
const MODEL='/scenes/scene_017.ply';
const CAMERAS='/scenes/transforms.json';
const clamp=n=>Math.max(-1,Math.min(1,n));
export default function SplatExperience(){
  const host=useRef(null),canvas=useRef(null),shell=useRef(null);
  const options=useRef({x:0,y:0,enabled:true,strength:1,reset:0});
  const [strength,setStrength]=useState(1),[enabled,setEnabled]=useState(true),[clean,setClean]=useState(false);
  const [status,setStatus]=useState('loading'),[error,setError]=useState(''),[config,setConfig]=useState(null),[attempt,setAttempt]=useState(0),[full,setFull]=useState(false);
  const [hint,setHint]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    setStatus('loading');setError('');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply=()=>{if(reduced.matches){options.current.enabled=false;setEnabled(false);}};
    apply();reduced.addEventListener('change',apply);
    createSplatViewer({canvas:canvas.current,host:host.current,modelUrl:MODEL,cameraUrl:CAMERAS,options,signal:controller.signal,onReady:c=>{setConfig(c);setStatus('ready');},onError:e=>{setError(e);setStatus('error');}});
    const onFull=()=>setFull(document.fullscreenElement===shell.current);
    document.addEventListener('fullscreenchange',onFull);
    return ()=>{controller.abort();document.removeEventListener('fullscreenchange',onFull);reduced.removeEventListener('change',apply);};
  },[attempt]);
  function center(){options.current.x=0;options.current.y=0;options.current.reset++;}
  function pointer(e){if(e.pointerType==='touch'&&e.buttons===0) return;const r=host.current.getBoundingClientRect();options.current.x=clamp((e.clientX-r.left)/r.width*2-1);options.current.y=clamp(1-(e.clientY-r.top)/r.height*2);}
  function key(e){const dirs={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.25],ArrowDown:[0,-.25]};if(e.key==='Home'){e.preventDefault();center();return;}const d=dirs[e.key];if(!d)return;e.preventDefault();options.current.x=clamp(options.current.x+d[0]);options.current.y=clamp(options.current.y+d[1]);}
  async function fullscreen(){try{setHint('');if(document.fullscreenElement===shell.current) await document.exitFullscreen();else if(shell.current.requestFullscreen) await shell.current.requestFullscreen();else setHint('Pantalla completa no disponible en este navegador.');}catch{setHint('No se pudo activar la pantalla completa.');}}
  return <div className="viewer-shell" ref={shell}>
    <div className="stage" ref={host} tabIndex={0} aria-label="Escena tridimensional. Mueve el ratón o las flechas. Inicio centra la cámara." onPointerMove={pointer} onPointerDown={pointer} onPointerLeave={center} onPointerUp={e=>{if(e.pointerType==='touch')center();}} onPointerCancel={center} onKeyDown={key}>
      <canvas key={attempt} ref={canvas} className="scene-canvas" aria-hidden="true"/>
      {status==='ready'&&!clean&&<><div className="stage-label"><span className="live-dot"/> ESPACIO 01 <span className="stage-divider"/> 3D / EN DIRECTO</div><div className="stage-bottom"><span>ESTUDIO DE PROFUNDIDAD</span><span>↖ Mueve el cursor</span></div></>}
      {status==='loading'&&<div className="viewer-message" role="status"><span className="loader"/><p>Preparando el espacio…</p><small>Cargando Gaussian Splat</small></div>}
      {status==='error'&&<div className="viewer-message" role="alert"><p>No se ha podido abrir la escena.</p><small>{error}</small><button onClick={()=>{center();setAttempt(n=>n+1);}}>Reintentar</button></div>}
    </div>
    <div className="viewer-controls">
      <div className="control-label"><span className={'status-dot '+status}/><span>{status==='ready'?'Escena activa':status==='loading'?'Cargando':'Error de carga'}</span></div>
      <label className="toggle"><input type="checkbox" checked={enabled} onChange={e=>{options.current.enabled=e.target.checked;setEnabled(e.target.checked);center();}}/> Paralaje</label>
      <label className="range">Intensidad <input aria-label="Intensidad del paralaje" type="range" min="0" max="5" step="0.25" value={strength} onChange={e=>{const n=Number(e.target.value);options.current.strength=n;setStrength(n);}}/><output>{strength.toFixed(2)}×</output></label>
      <button onClick={center}>Centrar</button><button aria-pressed={clean} onClick={()=>setClean(v=>!v)}>{clean?'Mostrar guías':'Vista limpia'}</button><button onClick={fullscreen}>{full?'Salir de pantalla completa':'Pantalla completa'} ↗</button>
    </div>
    <p className="viewer-note">{hint|| (strength>1?'Modo experimental: fuera del rango original de captura. Pueden aparecer artefactos.':config?`Rango de captura original · ${config.count} cámaras · 1× reproduce la amplitud registrada.`:'El movimiento de cámara utiliza las poses originales de Maya.')}</p>
  </div>;
}
