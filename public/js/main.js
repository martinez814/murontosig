// ==========================================
// PUNTO DE ENTRADA MODULAR - WEBGIS 3D CIDE-MÜRÖNTÖ
// ==========================================
import {
  aplicarRolUsuario,
  cerrarSesionUsuario,
  cerrarVentanaLogin,
  inicializarSistemaUsuarios,
  iniciarSesionVisitante,
  intentarLoginAdmin,
  mostrarVentanaLogin
} from './auth.js';
import {
  ajustarElevacion,
  ajustarEscala,
  ajustarInclinacion,
  ajustarOffsetX,
  ajustarOffsetY,
  ajustarRotacion,
  cambiarOpacidadManual,
  cargarCalibracionGuardada,
  guardarCalibracion,
  restablecerCalibracion,
  seleccionarModeloCalibrar,
  sincronizarSlidersUI,
  toggleFachadaExterior,
  toggleModeloInterior,
  toggleModoRayosX
} from './calibracion.js';
import {
  abrirEditorPunto,
  actualizarElevacionInput,
  actualizarElevacionSlider,
  actualizarEscalaDinamicaPuntos,
  actualizarOrientacionCamaraPuntos,
  actualizarPuntos3D,
  cancelarAccionEditor,
  cerrarModalPunto,
  eliminarPunto,
  fijarAlturaRapida,
  guardarPuntoModal,
  guardarPuntosEnNube,
  iniciarMoverPunto,
  onCambiarPisoModal,
  previsualizarElevacionPunto,
  seleccionarCategoriaPorDefecto,
  seleccionarEmoji,
  toggleModoInsercion
} from './puntos3d.js';
import { inicializarMapa } from './scene3d.js';
import {
  autoCerrarPanelEnMovil,
  cambiarEstiloMapa,
  filtrarPorNivel,
  inicializarBarraCoordenadas,
  inicializarBuscador,
  seleccionarResultado,
  toggleCapa,
  toggleColapsoControlPanel,
  toggleColapsoEstilos,
  toggleEdificiosEntorno,
  togglePanelMovil,
  verVista2D,
  verVista3D
} from './ui.js';
import {
  abrirVisor2D,
  ajustarZoom2D,
  cerrarVisor2D,
  restablecerVista2D
} from './visor2d.js';
import { inicializarRecorridoInterior } from './recorridoInterior.js';

// Exponer manejadores globales requeridos por atributos HTML (onclick / oninput / onchange)
Object.assign(window, {
  // Usuarios y roles
  iniciarSesionVisitante,
  intentarLoginAdmin,
  cerrarSesionUsuario,
  aplicarRolUsuario,
  mostrarVentanaLogin,
  cerrarVentanaLogin,

  // Navegación, estilos y paneles UI
  filtrarPorNivel,
  toggleCapa,
  toggleEdificiosEntorno,
  cambiarEstiloMapa,
  toggleColapsoEstilos,
  toggleColapsoControlPanel,
  togglePanelMovil,
  autoCerrarPanelEnMovil,
  seleccionarResultado,
  verVista3D,
  verVista2D,

  // Calibración 3D y Rayos X
  seleccionarModeloCalibrar,
  ajustarRotacion,
  ajustarInclinacion,
  ajustarOffsetX,
  ajustarOffsetY,
  ajustarEscala,
  ajustarElevacion,
  guardarCalibracion,
  restablecerCalibracion,
  sincronizarSlidersUI,
  cambiarOpacidadManual,
  toggleModoRayosX,
  toggleFachadaExterior,
  toggleModeloInterior,

  // Gestor de puntos espaciales 3D
  onCambiarPisoModal,
  actualizarElevacionInput,
  actualizarElevacionSlider,
  fijarAlturaRapida,
  previsualizarElevacionPunto,
  abrirEditorPunto,
  iniciarMoverPunto,
  eliminarPunto,
  toggleModoInsercion,
  cancelarAccionEditor,
  cerrarModalPunto,
  seleccionarEmoji,
  seleccionarCategoriaPorDefecto,
  guardarPuntoModal,
  actualizarPuntos3D,
  actualizarEscalaDinamicaPuntos,
  actualizarOrientacionCamaraPuntos,
  guardarPuntosEnNube,

  // Visor de fotografías 2D
  abrirVisor2D,
  cerrarVisor2D,
  restablecerVista2D,
  ajustarZoom2D
});

function arrancarAplicacion() {
  cargarCalibracionGuardada();
  inicializarMapa();
  inicializarRecorridoInterior();
  inicializarBuscador();
  inicializarBarraCoordenadas();
  inicializarSistemaUsuarios();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', arrancarAplicacion);
} else {
  arrancarAplicacion();
}
