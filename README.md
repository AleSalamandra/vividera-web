# Vividera — prototipo web 01

Next.js + React + PlayCanvas. Visualización real de un Gaussian Splat en WebGL, con cámara trasladada en X/Y a partir de los datos originales de Maya. No utiliza imágenes secuenciales, webcam ni seguimiento facial.

## Arranque en Windows

1. Instala Node.js 22 LTS (https://nodejs.org/), o una versión LTS compatible con Next.js 16 (mínimo 20.9).
2. Abre esta carpeta (la que contiene `package.json`) en VS Code.
3. En Terminal > Nueva terminal:
   ```powershell
   npm install
   npm run dev
   ```
4. Abre http://localhost:3000. Si el puerto está ocupado, usa la URL que indique la terminal.
5. Mueve el cursor por el rectángulo 3D. En 1×, el movimiento alcanza aproximadamente ±0.004 / ±0.002 unidades en los ejes locales de la cámara. Prueba 2×, 3× y 5× para amplificarlo (puede salir del volumen de captura). Desactiva Paralaje para comparar. La cámara vuelve al centro al salir con el cursor.

También puedes enfocar el visor con Tab y usar las flechas o Inicio. En móvil, prueba arrastrar lateralmente; el desplazamiento vertical de la página conserva prioridad. Si el sistema solicita reducir movimiento, se desactiva el paralaje inicialmente.

## Archivos

- `app/page.jsx`: portada, textos y secciones.
- `app/globals.css`: diseño provisional de marca, responsive.
- `components/SplatExperience.jsx`: visor, controles, estados, entrada de ratón.
- `lib/splat-viewer.js`: inicialización de PlayCanvas y actualización de cámara.
- `lib/camera.mjs`: calibración desde las matrices, FOV y movimiento.
- `public/scenes/scene_017.ply`: archivo real de Brush (9.634 splats).
- `public/scenes/transforms.json`: 90 cámaras originales. El campo `ply_file_path` de este JSON pertenece al dataset de entrenamiento y no se utiliza al visualizar; tampoco se solicitan los renders de `images/`.

## Cambiar la escena

Copia el nuevo PLY y el JSON correspondiente en `public/scenes/`. Cambia MODEL y CAMERAS en `components/SplatExperience.jsx` para apuntar a los nuevos nombres. La cámara se calcula usando la media de las posiciones y los ejes de la primera matriz; este supuesto es adecuado para la rejilla actual de orientación fija. Para capturas orbitales o con orientaciones variables hará falta adaptar el cálculo. El PLY y las cámaras deben compartir coordenadas, sin rotaciones o escalados adicionales de SuperSplat. El FOV se calcula a partir de `h` y `fl_y`; el prototipo mantiene un marco 16:9 para la captura actual.

## Publicar en Vercel

Sube el contenido de esta carpeta a un repositorio Git, importa el repositorio en Vercel, selecciona Next.js y despliega con configuración por defecto. No necesita claves, API, servidor de entrenamiento ni variables de entorno. No se han incluido node_modules ni lockfile: `npm install` generará ambos; conserva package-lock.json en Git después de instalar. El PLY será público al desplegar el sitio.

## Verificación y límites

`npm test` verifica la calibración y amplitud de movimiento con el JSON suministrado. Se ha inspeccionado el PLY binario y comprobado su compatibilidad geométrica con las cámaras. La instalación npm y la prueba visual WebGL no han podido ejecutarse en el entorno de preparación por falta de acceso al registro npm; por tanto, el primer arranque local es también la comprobación de integración real. Usa Chrome/Edge actualizado y aceleración gráfica habilitada. No se han corregido los artefactos del modelo ni se promete reconstrucción fuera del rango de las cámaras. El nombre y el aspecto visual son una propuesta inicial de marca, no definitivos.

Referencia de integración: https://developer.playcanvas.com/user-manual/gaussian-splatting/building/your-first-app/engine/
