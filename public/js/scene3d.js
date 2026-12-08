// ==========================================
// ESCENA 3D MAPBOX + THREE.JS (FACHADA E INTERIOR)
// ==========================================
import {
  DEFAULT_MAP_BEARING,
  DEFAULT_MAP_ZOOM_DESKTOP,
  DEFAULT_MAP_ZOOM_MOBILE,
  MAPBOX_ACCESS_TOKEN,
  MURONTO_CENTER,
  STORAGE_KEYS
} from './config.js';
import { state } from './state.js';
import {
  actualizarTransformacion,
  actualizarTransparenciaPorZoom,
  cargarCalibracionGuardada,
  iniciarSincronizacionCalibracionNube
} from './calibracion.js';
import {
  abrirModalCrearPunto,
  actualizarEscalaDinamicaPuntos,
  actualizarOrientacionCamaraPuntos,
  buscarPunto3DEnClick,
  calcularAnchorLngLat3D,
  cancelarAccionEditor,
  cargarPuntosIniciales,
  construirFeatureDesdePunto,
  guardarPuntosEnNube,
  iniciarSincronizacionPuntosNube,
  mostrarPopupPunto,
  sincronizarCapasDesdeColeccion
} from './puntos3d.js';
import { inicializarSistemaUsuarios } from './auth.js';
import { actualizarTextoCoordenadas, cargarEstiloMapaGuardado } from './ui.js';

export const custom3DLayer = {
  id: 'capa-modelo-3d-real',
  type: 'custom',
  renderingMode: '3d',
  onAdd: function (mapInstance, gl) {
    this.map = mapInstance;
    this.renderer = new THREE.WebGLRenderer({
      canvas: mapInstance.getCanvas(),
      context: gl,
      antialias: true
    });
    this.renderer.autoClear = false;

    if (this.scene) {
      console.log('✓ Re-vinculando capa Three.js al nuevo estilo de mapa');
      return;
    }

    this.camera = new THREE.Camera();
    this.scene = new THREE.Scene();

    state.rootModelGroup = new THREE.Group();
    this.scene.add(state.rootModelGroup);

    state.grupoExterior = new THREE.Group();
    state.grupoExterior.rotation.order = 'YXZ';
    state.rootModelGroup.add(state.grupoExterior);

    state.grupoInterior = new THREE.Group();
    state.grupoInterior.rotation.order = 'YXZ';
    state.rootModelGroup.add(state.grupoInterior);

    state.grupoPuntos3D = new THREE.Group();
    state.rootModelGroup.add(state.grupoPuntos3D);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(60, -90, 120).normalize();
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.45);
    dirLight2.position.set(-60, 90, 80).normalize();
    this.scene.add(dirLight2);

    const interiorLight = new THREE.PointLight(0xffffff, 0.7, 50);
    interiorLight.position.set(0, 5, 0);
    this.scene.add(interiorLight);

    const loaderExterior = new THREE.GLTFLoader();
    loaderExterior.load(
      'models/piramidefachada_final-v1.glb',
      (gltf) => {
        state.gltfModelScene = gltf.scene;

        const bbox = new THREE.Box3().setFromObject(state.gltfModelScene);
        const center = bbox.getCenter(new THREE.Vector3());
        const size = bbox.getSize(new THREE.Vector3());
        state.gltfModelScene.position.set(-center.x, -bbox.min.y, -center.z);
        state.grupoExterior.add(state.gltfModelScene);

        state.exteriorMeshes = [];
        state.gltfModelScene.traverse((child) => {
          if (!child.isMesh) return;

          if (Array.isArray(child.material)) {
            child.material = child.material.map(material => material.clone());
            child.material.forEach(material => {
              material.transparent = true;
              material.needsUpdate = true;
            });
          } else if (child.material) {
            child.material = child.material.clone();
            child.material.transparent = true;
            child.material.needsUpdate = true;
          }
          state.exteriorMeshes.push(child);
        });

        console.log('✓ Fachada exterior piramidefachada_final-v1.glb cargada:', size);
        actualizarTransformacion();
        actualizarTransparenciaPorZoom();
        this.map.triggerRepaint();
      },
      undefined,
      (error) => {
        console.error('No se pudo cargar la fachada exterior piramidefachada_final-v1.glb:', error);
      }
    );

    const loaderInterior = new THREE.GLTFLoader();
    loaderInterior.load(
      'models/pisos_planta_baja_mezzanina-v1.glb',
      (gltf) => {
        state.gltfInteriorScene = gltf.scene;

        const bbox = new THREE.Box3().setFromObject(state.gltfInteriorScene);
        const center = bbox.getCenter(new THREE.Vector3());
        const size = bbox.getSize(new THREE.Vector3());
        state.gltfInteriorScene.position.set(-center.x, -bbox.min.y, -center.z);

        state.gltfInteriorScene.traverse((child) => {
          if (!child.isMesh) return;
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.filter(Boolean).forEach(material => {
            material.side = THREE.DoubleSide;
          });
        });

        state.grupoInterior.add(state.gltfInteriorScene);
        console.log('✓ Estructura interior pisos_planta_baja_mezzanina-v1.glb cargada:', size);
        actualizarTransformacion();
        this.map.triggerRepaint();
      },
      undefined,
      (error) => {
        console.error('No se pudo cargar la estructura interior pisos_planta_baja_mezzanina-v1.glb:', error);
      }
    );
  },
  render: function (gl, matrix) {
    if (!this.scene || !this.camera || !state.modeloRealVisible) return;

    if (state.grupoExterior) state.grupoExterior.visible = state.fachadaExteriorVisible;
    if (state.grupoInterior) state.grupoInterior.visible = state.modeloInteriorVisible;

    actualizarTransformacion();

    const rotationX = new THREE.Matrix4().makeRotationAxis(
      new THREE.Vector3(1, 0, 0),
      state.modelTransform.rotateX
    );
    const rotationY = new THREE.Matrix4().makeRotationAxis(
      new THREE.Vector3(0, 1, 0),
      state.modelTransform.rotateY
    );
    const rotationZ = new THREE.Matrix4().makeRotationAxis(
      new THREE.Vector3(0, 0, 1),
      state.modelTransform.rotateZ
    );

    const m = new THREE.Matrix4().fromArray(matrix);
    const l = new THREE.Matrix4()
      .makeTranslation(
        state.modelTransform.translateX,
        state.modelTransform.translateY,
        state.modelTransform.translateZ
      )
      .scale(
        new THREE.Vector3(
          state.modelTransform.scale,
          -state.modelTransform.scale,
          state.modelTransform.scale
        )
      )
      .multiply(rotationX)
      .multiply(rotationY)
      .multiply(rotationZ);

    actualizarEscalaDinamicaPuntos();
    actualizarOrientacionCamaraPuntos();

    this.camera.projectionMatrix = m.multiply(l);
    this.renderer.resetState();
    this.renderer.render(this.scene, this.camera);
    this.map.triggerRepaint();
  }
};

function asegurarCapaOcultaGeoJSON(map, sourceId, layerId, dataObj) {
  if (map.getSource(sourceId) || !dataObj) return;
  map.addSource(sourceId, { type: 'geojson', data: dataObj });
  map.addLayer({
    id: layerId,
    type: 'circle',
    source: sourceId,
    layout: { visibility: 'none' },
    paint: {
      'circle-radius': 0,
      'circle-opacity': 0,
      'circle-stroke-width': 0,
      'circle-stroke-opacity': 0
    }
  });
}

export function reconfigurarFuentesYCapasGeoJSON() {
  if (!state.map) return;
  if (typeof puestosData !== 'undefined') asegurarCapaOcultaGeoJSON(state.map, 'puestos-source', 'capa-puestos', puestosData);
  if (typeof zonasData !== 'undefined') asegurarCapaOcultaGeoJSON(state.map, 'zonas-source', 'capa-zonas', zonasData);
  if (typeof equipamientoData !== 'undefined') asegurarCapaOcultaGeoJSON(state.map, 'equipos-source', 'capa-equipos', equipamientoData);
}

const LAYER_EDIFICIOS_ENTORNO = 'capa-edificios-entorno';

// Polígono base de exclusión inmediata sobre la huella de MÜRÖNTÖ / Torre Humboldt
const ZONA_EXCLUSION_MURONTO = {
  type: 'Feature',
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [-66.87160, 10.45328],
      [-66.87096, 10.45328],
      [-66.87096, 10.45272],
      [-66.87160, 10.45272],
      [-66.87160, 10.45328]
    ]]
  }
};

// Puntos de muestreo sobre la huella del edificio de trabajo para detectar su ID vectorial exacto
const PUNTOS_DETECCION_MURONTO = [
  MURONTO_CENTER,
  [-66.871235, 10.452995],
  [-66.871360, 10.453050],
  [-66.871210, 10.452960]
];

function puntoEnAnillo(punto, anillo) {
  if (!Array.isArray(anillo) || anillo.length < 3) return false;
  const [px, py] = punto;
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    const intersecta = ((yi > py) !== (yj > py)) &&
      (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersecta) dentro = !dentro;
  }
  return dentro;
}

function featureContienePunto(feature, punto) {
  const geom = feature && feature.geometry;
  if (!geom || !geom.coordinates) return false;
  if (geom.type === 'Polygon') {
    return puntoEnAnillo(punto, geom.coordinates[0]);
  }
  if (geom.type === 'MultiPolygon') {
    return geom.coordinates.some(poly => puntoEnAnillo(punto, poly[0]));
  }
  return false;
}

function construirFiltroEdificiosEntorno(excludedIds) {
  const filtro = [
    'all',
    ['any', ['==', ['get', 'extrude'], 'true'], ['==', ['get', 'extrude'], true]],
    ['!', ['within', ZONA_EXCLUSION_MURONTO]]
  ];
  if (Array.isArray(excludedIds) && excludedIds.length > 0) {
    filtro.push(['!', ['in', ['id'], ['literal', excludedIds]]]);
  }
  return filtro;
}

/** Detecta los IDs del edificio MÜRÖNTÖ en la fuente vectorial y actualiza el filtro de exclusión. */
export function actualizarFiltroEdificiosEntorno() {
  const map = state.map;
  if (!map || !map.getLayer(LAYER_EDIFICIOS_ENTORNO) || !map.getSource('composite')) return;

  try {
    const features = map.querySourceFeatures('composite', { sourceLayer: 'building' });
    const idsSet = new Set(state.edificiosExcluidosIds);
    let huboCambio = false;

    features.forEach(f => {
      if (f.id === undefined || f.id === null) return;
      if (PUNTOS_DETECCION_MURONTO.some(pt => featureContienePunto(f, pt))) {
        if (!idsSet.has(f.id)) {
          idsSet.add(f.id);
          huboCambio = true;
        }
      }
    });

    if (huboCambio) {
      state.edificiosExcluidosIds = Array.from(idsSet);
    }
    map.setFilter(LAYER_EDIFICIOS_ENTORNO, construirFiltroEdificiosEntorno(state.edificiosExcluidosIds));
  } catch (e) {}
}

/** Configura la capa 3D de edificios del entorno excluyendo el edificio de trabajo MÜRÖNTÖ. */
export function configurarEdificiosEntorno() {
  const map = state.map;
  if (!map || !map.getSource('composite')) return;

  const esOscuro = String(state.estiloMapaActual).includes('dark');
  const colorEdificio = esOscuro ? '#334155' : '#cbd5e1';
  const visibility = state.edificiosEntornoVisible ? 'visible' : 'none';

  if (!map.getLayer(LAYER_EDIFICIOS_ENTORNO)) {
    const beforeId = map.getLayer(custom3DLayer.id) ? custom3DLayer.id : undefined;
    map.addLayer({
      id: LAYER_EDIFICIOS_ENTORNO,
      source: 'composite',
      'source-layer': 'building',
      type: 'fill-extrusion',
      minzoom: 15,
      filter: construirFiltroEdificiosEntorno(state.edificiosExcluidosIds),
      layout: { visibility },
      paint: {
        'fill-extrusion-color': colorEdificio,
        'fill-extrusion-height': ['coalesce', ['get', 'height'], 10],
        'fill-extrusion-base': ['coalesce', ['get', 'min_height'], 0],
        'fill-extrusion-opacity': 0.55,
        'fill-extrusion-vertical-gradient': true
      }
    }, beforeId);
  } else {
    map.setPaintProperty(LAYER_EDIFICIOS_ENTORNO, 'fill-extrusion-color', colorEdificio);
    map.setLayoutProperty(LAYER_EDIFICIOS_ENTORNO, 'visibility', visibility);
    map.setFilter(LAYER_EDIFICIOS_ENTORNO, construirFiltroEdificiosEntorno(state.edificiosExcluidosIds));
  }

  actualizarFiltroEdificiosEntorno();
}

/** Inicializa el mapa Mapbox, capas Three.js, eventos de interacción y sincronización. */
export function inicializarMapa() {
  mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;
  const vistaMovil = window.matchMedia('(max-width: 768px)').matches;

  const map = new mapboxgl.Map({
    container: 'map',
    style: state.estiloMapaActual,
    center: MURONTO_CENTER,
    zoom: vistaMovil ? DEFAULT_MAP_ZOOM_MOBILE : DEFAULT_MAP_ZOOM_DESKTOP,
    pitch: 55,
    bearing: DEFAULT_MAP_BEARING,
    antialias: true
  });

  state.map = map;
  state.custom3DLayer = custom3DLayer;
  state.reconfigurarCapasGeoJSON = reconfigurarFuentesYCapasGeoJSON;
  state.configurarEdificiosEntorno = configurarEdificiosEntorno;

  map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
  map.addControl(new mapboxgl.ScaleControl(), 'bottom-right');

  state.popupActivo = new mapboxgl.Popup({ closeButton: true, closeOnClick: true, offset: 20 });
  state.popupActivo.on('close', () => {
    state.puntoSeleccionadoActivo = null;
  });

  actualizarTransformacion();

  map.on('load', () => {
    try {
      const entornoGuardado = localStorage.getItem(STORAGE_KEYS.EDIFICIOS_ENTORNO);
      if (entornoGuardado !== null) {
        state.edificiosEntornoVisible = entornoGuardado === 'true';
        const chkEntorno = document.getElementById('toggle-edificios-entorno');
        if (chkEntorno) chkEntorno.checked = state.edificiosEntornoVisible;
      }
    } catch (e) {}

    cargarCalibracionGuardada();
    map.addLayer(custom3DLayer);
    configurarEdificiosEntorno();
    reconfigurarFuentesYCapasGeoJSON();
    cargarPuntosIniciales();
    inicializarSistemaUsuarios();
    iniciarSincronizacionPuntosNube();
    iniciarSincronizacionCalibracionNube();
    cargarEstiloMapaGuardado();

    if (window.innerWidth <= 768) {
      const panelEstilos = document.getElementById('map-styles-panel');
      if (panelEstilos) {
        panelEstilos.classList.add('collapsed');
        const btn = document.getElementById('btnColapsarEstilos');
        if (btn) btn.textContent = '▼';
      }
    }

    ['capa-puestos', 'capa-zonas', 'capa-equipos'].forEach(layerId => {
      map.on('click', layerId, (e) => {
        if (state.modoInsercionPunto || state.puntoEnMovimientoId) return;
        e.originalEvent.stopPropagation();
        mostrarPopupPunto(e.features[0], e.lngLat);
      });
    });

    map.on('sourcedata', (e) => {
      if (e.sourceId === 'composite' && e.isSourceLoaded) {
        actualizarFiltroEdificiosEntorno();
      }
    });

    map.on('zoom', actualizarTransparenciaPorZoom);
    map.on('move', () => {
      actualizarTransparenciaPorZoom();
      if (state.popupActivo && state.popupActivo.isOpen() && state.puntoSeleccionadoActivo) {
        const nuevoAnchor = calcularAnchorLngLat3D(
          state.puntoSeleccionadoActivo.coords,
          state.puntoSeleccionadoActivo.altitude,
          state.puntoSeleccionadoActivo.floor
        );
        state.popupActivo.setLngLat(nuevoAnchor);
      }
    });
  });

  map.on('mousemove', (e) => {
    actualizarTextoCoordenadas(e.lngLat, 'Longitud');
    if (!state.modoInsercionPunto && !state.puntoEnMovimientoId) {
      const p3d = buscarPunto3DEnClick(e.point);
      map.getCanvas().style.cursor = p3d ? 'pointer' : '';
    }
  });

  map.on('click', (e) => {
    if (state.modoInsercionPunto) {
      const lng = parseFloat(e.lngLat.lng.toFixed(6));
      const lat = parseFloat(e.lngLat.lat.toFixed(6));
      abrirModalCrearPunto([lng, lat]);
      cancelarAccionEditor();
      return;
    }

    if (state.puntoEnMovimientoId) {
      const lng = parseFloat(e.lngLat.lng.toFixed(6));
      const lat = parseFloat(e.lngLat.lat.toFixed(6));
      const punto = state.coleccionPuntos.find(p => String(p.id) === String(state.puntoEnMovimientoId));
      if (punto) {
        punto.coords = [lng, lat];
        sincronizarCapasDesdeColeccion();
        guardarPuntosEnNube();
        mostrarPopupPunto(construirFeatureDesdePunto(punto), punto.coords);
      }
      cancelarAccionEditor();
      return;
    }

    const punto3D = buscarPunto3DEnClick(e.point);
    if (punto3D) {
      mostrarPopupPunto(construirFeatureDesdePunto(punto3D), punto3D.coords);
      return;
    }

    actualizarTextoCoordenadas(e.lngLat, 'Punto Seleccionado');
  });
}
