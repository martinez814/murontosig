# Manual técnico — Código del WebGIS 3D

## 1. Arquitectura general

El proyecto es una aplicación web estática:

- **Frontend:** HTML, CSS y módulos JavaScript nativos.
- **Mapa:** Mapbox GL JS.
- **Modelos 3D:** Three.js, `GLTFLoader` y archivos GLB.
- **Autenticación y datos compartidos:** Firebase Authentication y Cloud Firestore.
- **Desarrollo local:** Express sirve el directorio `public/`.
- **Producción:** Vercel publica `public/` según `vercel.json`.

No se necesita compilar el frontend. Los módulos se cargan desde `public/index.html`.

## 2. Estructura de archivos

| Ruta | Responsabilidad |
|---|---|
| `public/index.html` | Estructura de la interfaz, controles, diálogos y carga de librerías. |
| `public/css/main.css` | Estilos y adaptación a móviles. |
| `public/js/main.js` | Punto de entrada; importa módulos, expone los manejadores HTML e inicia la aplicación. |
| `public/js/config.js` | Token/configuración de Mapbox y Firebase, coordenadas, cámara inicial, claves de almacenamiento y valores iniciales. |
| `public/js/state.js` | Estado compartido, calibración y restauración inicial desde `localStorage`. |
| `public/js/scene3d.js` | Inicializa Mapbox, capas GeoJSON y carga `piramidefachada_final-v1.glb` y `pisos_planta_baja_mezzanina-v1.glb` en grupos Three.js independientes. |
| `public/js/calibracion.js` | Transformaciones de modelos, transparencia Rayos X y persistencia/sincronización de calibración. |
| `public/js/puntos3d.js` | Carga, renderiza, busca, crea, edita, mueve y elimina puntos; sincronización con Firestore. |
| `public/js/ui.js` | Filtros de pisos, buscador, estilos del mapa, paneles, cámaras y coordenadas. |
| `public/js/auth.js` | Inicio de sesión visitante/administrador y cambio de permisos visibles en la interfaz. |
| `public/js/visor2d.js` | Visor de fotografías con zoom, arrastre y cierre con `Esc`. |
| `public/js/recorridoInterior.js` | Carga y reproducción de las rutas fotográficas seleccionadas, controles de pasos y temporizador; alterna el mismo reproductor entre el panel compacto y la vista ampliada. |
| `public/office_data.js` | Colecciones GeoJSON locales iniciales e índice de búsqueda; actualmente vacíos por defecto. |
| `public/data/calibracion.json` | Valores de calibración de respaldo. |
| `public/data/recorrido-oficina-muronto-pb.json` | Secuencia ordenada de imágenes, títulos y descripciones para llegar a la recepción de MÜRÖNTÖ en planta baja. |
| `public/data/recorrido-entrada-muronto.json` | Ruta fotográfica alternativa desde la entrada de La Pirámide hasta la entrada de MÜRÖNTÖ. |
| `public/data/recorrido-oficina-principal-muronto.json` | Ruta desde la entrada de La Pirámide hasta la oficina principal de MÜRÖNTÖ en el piso 2. |
| `public/data/recorrido-recepcion-estacionamiento.json` | Ruta desde el estacionamiento de La Pirámide hasta la recepción. |
| `public/models/` | Modelos GLB de fachada exterior e interior y nota de activos. |
| `public/panoramas/` | Fotografías para los puntos y activos optimizados del recorrido interior. |
| `firestore.rules` | Reglas de lectura/escritura de Firestore. |
| `server.js` | Servidor Express local; no es el backend de producción. |
| `vercel.json` | Salida estática y cabeceras de caché para modelos y fotografías. |
| `scripts/verify.mjs` | Comprobaciones de sintaxis, imports, handlers HTML, JSON, activos y secretos heredados. |

## 3. Flujo de arranque y datos

1. `main.js` espera `DOMContentLoaded` si es necesario.
2. Carga calibración local, crea el mapa y prepara buscador, coordenadas y roles.
3. Cuando Mapbox termina de cargar, `scene3d.js` añade los modelos GLB a grupos Three.js independientes y carga los puntos.
4. `puntos3d.js` toma puntos primero de `localStorage`; si no hay una colección válida, importa las colecciones locales de `office_data.js`.
5. Si Firebase está disponible, los listeners de Firestore actualizan puntos y calibración en vivo.

Los documentos de Firestore usados por el frontend son `edificio/puntos` y `edificio/calibracion`.

`#right-side-panels` organiza dos tarjetas independientes en el lado derecho: `#map-styles-panel` para las capas y el reproductor compacto debajo. El reproductor empieza oculto y se muestra al elegir uno de los destinos en **Recorrido Guiado**. `recorridoInterior.js` carga la secuencia JSON correspondiente y reutiliza el mismo reproductor para ambas rutas. Al ampliarlo, mueve ese elemento a `document.body`; al volver, lo devuelve al contenedor derecho. Así se conserva un único estado de paso y un único temporizador.

## 4. Ejecutar localmente

Requisitos: Node.js y npm instalados.

```powershell
cd C:\ruta\al\proyecto\mi-proyecto-webgis
npm install
npm start
```

Abre `http://localhost:3000`. Detén el servidor con `Ctrl+C`.

El servidor local solo sirve `public/`; la persistencia/autenticación real utiliza Firebase.

## 5. Verificación

```powershell
npm test
```

El comando ejecuta `npm run verify`, que comprueba:

- sintaxis del servidor y los módulos JavaScript;
- resolución de imports y exports entre módulos;
- que los manejadores inline de `index.html` estén expuestos desde `main.js`;
- validez de JSON;
- existencia de modelos, fotografías y otros activos referenciados;
- existencia de las imágenes y estructura básica de cada recorrido interior;
- ausencia de la contraseña de administrador heredada en el código público.

Después de cambiar HTML o módulos, ejecuta la verificación antes de publicar.

## 6. Cambios frecuentes

### Cambiar orientación o encuadre inicial

Modifica `DEFAULT_MAP_BEARING`, `DEFAULT_MAP_ZOOM_DESKTOP` y `DEFAULT_MAP_ZOOM_MOBILE` en `public/js/config.js`. Las vistas iniciales y rápidas consumen estos valores desde `scene3d.js` y `ui.js`. La vista 2D conserva `bearing: 0`.

### Cambiar los modelos

1. Coloca los nuevos archivos GLB en `public/models/`.
2. Actualiza las rutas en `public/js/scene3d.js`, asignando cada escena al grupo Three.js exterior o interior.
3. Ajusta las etiquetas administrativas en `public/js/auth.js` y `public/js/calibracion.js`.
4. Actualiza `public/models/LEEME.txt`, ejecuta `npm test` y revisa los modelos localmente.

Los grupos Three.js y los controles de calibración exterior e interior son independientes.

Si el GLB usa compresión Draco, el `GLTFLoader` actual no tiene un `DRACOLoader` configurado; el modelo deberá exportarse sin Draco o añadirse soporte explícito al cargador.

### Añadir una fotografía al selector

1. Copia el archivo sin espacios en `public/panoramas/`.
2. Añade una opción al selector `#puntoFoto2D` en `public/index.html`.
3. Comprueba el archivo con `npm test`.

### Añadir un manejador de interfaz

Si `index.html` usa `onclick`, `onchange`, `oninput` o `onkeydown`, importa la función en `public/js/main.js` y añádela al `Object.assign(window, ...)`. `npm test` valida esta correspondencia.

### Ajustar visibilidad inicial de puntos

Las casillas `#toggle-puestos`, `#toggle-salas` y `#toggle-equipos` en `public/index.html` no tienen el atributo `checked`; por eso los marcadores empiezan ocultos. `puntos3d.js` usa su estado para crear o no los marcadores.

## 7. Persistencia y configuración

- Las claves de almacenamiento local se definen en `STORAGE_KEYS` de `public/js/config.js`.
- La calibración se guarda en `localStorage` al mover los controles y se puede enviar a Firestore con **Guardar Calibración (Nube)**.
- Los puntos se guardan localmente y el frontend intenta sincronizarlos con Firestore al guardar.
- `public/data/calibracion.json` sirve como respaldo inicial si no se aplica una calibración local.
- Las credenciales de despliegue y contraseñas no deben escribirse en archivos dentro de `public/` ni en Git.

## 8. Seguridad de administrador — revisar antes de producción

Las reglas actuales de `firestore.rules` permiten lectura pública en `edificio` y escritura a **cualquier usuario autenticado** (`request.auth != null`). La interfaz llama “Administrador” a toda sesión Firebase no anónima, pero la regla no comprueba un rol administrativo específico.

Antes de permitir cuentas Firebase que no sean administradoras, restringe las escrituras mediante Custom Claims (`request.auth.token.admin`) o una lista controlada de UID y publica las reglas actualizadas en Firebase Console. Ocultar controles en la interfaz no sustituye la autorización del servidor.

La configuración cliente de Firebase y el token público de Mapbox están en `public/js/config.js`; no son contraseñas privadas. Protege Mapbox mediante sus restricciones de URL/cuotas y nunca incluyas claves privadas o credenciales de administrador en código cliente.

## 9. Publicar

El flujo configurado es:

1. Ejecuta `npm test`.
2. Revisa `git status` y `git diff`; no añadas `.env`, contraseñas ni `node_modules/`.
3. Confirma los cambios en la rama configurada para despliegue y súbelos a GitHub.
4. Vercel publica el directorio `public/` según la conexión del proyecto.
5. Comprueba el despliegue y la aplicación en navegador, tanto escritorio como móvil.

Cambiar archivos localmente no actualiza la web hasta que el cambio llegue al repositorio remoto y finalice el despliegue de Vercel.

