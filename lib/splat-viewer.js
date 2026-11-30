import { getCameraConfig, cameraPosition } from './camera.mjs';

// Keep the splat at its original world transform: the camera comes from the same dataset.
export async function createSplatViewer({canvas, host, modelUrl, cameraUrl, options, signal, onReady, onError}) {
  let app, observer, asset, disposed = false, contextLost;
  const dispose = () => {
    if(disposed) return;
    disposed=true;
    observer?.disconnect();
    if(contextLost) canvas.removeEventListener('webglcontextlost',contextLost);
    signal.removeEventListener('abort',dispose);
    if(app) { app.destroy(); app=undefined; }
  };
  signal.addEventListener('abort',dispose,{once:true});
  try {
    const [pc,res]=await Promise.all([import('playcanvas'),fetch(cameraUrl,{signal})]);
    if(signal.aborted) { dispose(); return dispose; }
    if(!res.ok) throw new Error(`No se pudo leer las cámaras (${res.status}).`);
    const config=getCameraConfig(await res.json());
    if(signal.aborted) return dispose;
    app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:false,alpha:false,powerPreference:'high-performance'}});
    app.graphicsDevice.maxPixelRatio=Math.min(window.devicePixelRatio||1,1.5);
    app.setCanvasFillMode(pc.FILLMODE_NONE);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);
    const resize=()=>{if(!disposed&&app){const w=Math.max(1,Math.round(host.clientWidth)),h=Math.max(1,Math.round(host.clientHeight));app.resizeCanvas(w,h);}};
    observer=new ResizeObserver(resize); observer.observe(host); resize();
    contextLost=(event)=>{event.preventDefault(); if(!disposed) onError('Se ha perdido el contexto WebGL. Recarga el visor.');};
    canvas.addEventListener('webglcontextlost',contextLost);
    const camera=new pc.Entity('Maya camera');
    camera.addComponent('camera',{fov:config.fov,horizontalFov:false,nearClip:0.0001,farClip:100,clearColor:new pc.Color(.085,.085,.075,1)});
    app.root.addChild(camera);
    let smoothX=0,smoothY=0,previousReset=options.current.reset;
    const update=(dt)=>{
      const {x,y,strength,enabled,reset}=options.current;
      if(reset!==previousReset){smoothX=0;smoothY=0;previousReset=reset;}
      const blend=1-Math.exp(-Math.min(dt,0.1)*9);
      smoothX+=((enabled?x:0)-smoothX)*blend;
      smoothY+=((enabled?y:0)-smoothY)*blend;
      const pos=cameraPosition(config,smoothX,smoothY,strength);
      camera.setPosition(...pos);
      camera.lookAt(...pos.map((v,i)=>v+config.forward[i]),...config.up);
    };
    update(0);
    app.on('update',update);
    asset=new pc.Asset('Vividera Gaussian splat','gsplat',{url:modelUrl});
    asset.once('load',()=>{
      if(disposed||signal.aborted) return;
      try {
        const splat=new pc.Entity('Original Brush PLY');
        splat.addComponent('gsplat',{asset:asset.id});
        app.root.addChild(splat);
        onReady(config);
      } catch(error) { onError(error.message||String(error)); }
    });
    asset.once('error',error=>{if(!disposed) onError(`No se pudo cargar el PLY: ${error?.message||String(error)}`);});
    app.assets.add(asset);
    app.start();
    app.assets.load(asset);
  } catch(error) {
    if(!signal.aborted) onError(error?.message||String(error));
    dispose();
  }
  return dispose;
}
