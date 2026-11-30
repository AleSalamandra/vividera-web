// Nerfstudio/Maya: camera-to-world, OpenGL axes: X right, Y up, -Z forward.
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const norm = a => Math.hypot(...a);
const normalize = a => {const l=norm(a); if (!Number.isFinite(l)||l<1e-9) throw new Error('Eje de cámara inválido'); return a.map(v=>v/l);};
const sub = (a,b) => a.map((v,i)=>v-b[i]);
export function getCameraConfig(data) {
  const frames = data.frames;
  if (!Array.isArray(frames)||!frames.length||!(data.h>0)||!(data.fl_y>0)) throw new Error('transforms.json sin cámaras o intrínsecos válidos');
  const matrices=frames.map(f=>f.transform_matrix);
  if(matrices.some(m=>!Array.isArray(m)||m.length!==4||m.some(r=>!Array.isArray(r)||r.length!==4||r.some(v=>!Number.isFinite(v))))) throw new Error('Matriz de cámara inválida');
  const m=matrices[0];
  const column=i=>[m[0][i],m[1][i],m[2][i]];
  const right=normalize(column(0));
  const up=normalize(column(1));
  const forward=normalize(column(2).map(v=>-v));
  const points=matrices.map(m=>[m[0][3],m[1][3],m[2][3]]);
  const center=[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
  const ranges=[right,up,forward].map(axis=>{const v=points.map(p=>dot(sub(p,center),axis));return Math.max(...v)-Math.min(...v);});
  return { center,right,up,forward, halfX:ranges[0]/2,halfY:ranges[1]/2, depthRange:ranges[2], fov:2*Math.atan(data.h/(2*data.fl_y))*180/Math.PI, aspect:data.w/data.h, count:frames.length };
}
export function cameraPosition(config,x,y,strength=1){
  return config.center.map((v,i)=>v+config.right[i]*x*config.halfX*strength+config.up[i]*y*config.halfY*strength);
}
