const RUTA_INTERIOR_URL = 'data/recorrido-oficina-muronto-pb.json';
const DURACION_PASO_MS = 5500;

let datosRecorrido = null;
let cargaRecorrido = null;
let indicePaso = 0;
let temporizador = null;
let reproduciendo = false;
let solicitudReproduccion = 0;

function obtenerElemento(id) {
  return document.getElementById(id);
}

function mostrarError(mensaje) {
  reproduciendo = false;
  clearTimeout(temporizador);
  temporizador = null;
  const loading = obtenerElemento('tourLoading');
  const error = obtenerElemento('tourError');
  const photo = obtenerElemento('tourPhoto');
  if (photo) photo.hidden = true;
  if (loading) loading.hidden = true;
  if (error) {
    error.textContent = mensaje;
    error.hidden = false;
  }
  actualizarControles();
}

async function cargarDatosRecorrido() {
  if (datosRecorrido) return datosRecorrido;
  if (cargaRecorrido) return cargaRecorrido;

  cargaRecorrido = fetch(RUTA_INTERIOR_URL)
    .then(async response => {
      if (!response.ok) {
        throw new Error('No se pudo cargar la información del recorrido.');
      }
      const recorrido = await response.json();
      if (!recorrido.title || !Array.isArray(recorrido.steps) || recorrido.steps.length === 0) {
        throw new Error('La información del recorrido está incompleta.');
      }
      if (recorrido.steps.some(paso => !paso.title || !paso.image)) {
        throw new Error('Hay pasos del recorrido sin título o fotografía.');
      }
      datosRecorrido = recorrido;
      return recorrido;
    })
    .catch(error => {
      cargaRecorrido = null;
      throw error;
    });

  return cargaRecorrido;
}

function actualizarControles() {
  const playButton = obtenerElemento('tourPlayPause');
  const previousButton = obtenerElemento('tourPrevious');
  const nextButton = obtenerElemento('tourNext');
  const timeline = obtenerElemento('tourTimeline');
  const stepCount = obtenerElemento('tourStepCount');
  const total = datosRecorrido ? datosRecorrido.steps.length : 0;

  if (playButton) {
    playButton.textContent = reproduciendo
      ? '⏸ Pausar'
      : (total && indicePaso === total - 1 ? '↻ Repetir' : '▶ Reproducir');
    playButton.disabled = !total;
  }
  if (previousButton) previousButton.disabled = indicePaso <= 0;
  if (nextButton) nextButton.disabled = !total || indicePaso >= total - 1;
  if (timeline) timeline.disabled = !total;
  if (timeline && total) {
    timeline.max = String(total - 1);
    timeline.value = String(indicePaso);
    timeline.setAttribute('aria-valuetext', `Paso ${indicePaso + 1} de ${total}`);
  }
  if (stepCount && total) {
    stepCount.textContent = `Paso ${indicePaso + 1} de ${total}`;
  }
}

function programarSiguientePaso() {
  clearTimeout(temporizador);
  if (!reproduciendo || !datosRecorrido) return;

  temporizador = setTimeout(() => {
    if (indicePaso >= datosRecorrido.steps.length - 1) {
      reproduciendo = false;
      actualizarControles();
      return;
    }
    mostrarPaso(indicePaso + 1);
    programarSiguientePaso();
  }, DURACION_PASO_MS);
}

function mostrarPaso(nuevoIndice) {
  if (!datosRecorrido) return;
  indicePaso = Math.max(0, Math.min(nuevoIndice, datosRecorrido.steps.length - 1));
  const paso = datosRecorrido.steps[indicePaso];
  const photo = obtenerElemento('tourPhoto');
  const loading = obtenerElemento('tourLoading');
  const error = obtenerElemento('tourError');
  const title = obtenerElemento('tourStepTitle');
  const caption = obtenerElemento('tourStepCaption');
  const progress = obtenerElemento('tourProgressBar');
  const indiceImagen = indicePaso;

  if (title) title.textContent = paso.title;
  if (caption) caption.textContent = paso.caption || '';
  if (progress) {
    progress.style.width = `${((indicePaso + 1) / datosRecorrido.steps.length) * 100}%`;
  }
  if (photo) {
    photo.hidden = true;
    photo.alt = paso.title;
    if (loading) {
      loading.textContent = 'Cargando imagen…';
      loading.hidden = false;
    }
    photo.onload = () => {
      if (indiceImagen !== indicePaso) return;
      photo.hidden = false;
      if (loading) loading.hidden = true;
      if (error) error.hidden = true;
    };
    photo.onerror = () => {
      if (indiceImagen === indicePaso) {
        mostrarError(`No se pudo cargar la imagen del paso ${indiceImagen + 1}. Comprueba que el servidor local siga activo.`);
      }
    };
    if (error) error.hidden = true;
    photo.src = paso.image;
  }

  actualizarControles();
  const siguiente = datosRecorrido.steps[indicePaso + 1];
  if (siguiente) {
    const precarga = new Image();
    precarga.src = siguiente.image;
  }
}

function pausarRecorrido() {
  reproduciendo = false;
  clearTimeout(temporizador);
  temporizador = null;
  actualizarControles();
}

function reproducirRecorrido() {
  if (!datosRecorrido) return;
  if (indicePaso >= datosRecorrido.steps.length - 1) {
    mostrarPaso(0);
  }
  reproduciendo = true;
  actualizarControles();
  programarSiguientePaso();
}

function cambiarPaso(delta) {
  if (!datosRecorrido) return;
  mostrarPaso(indicePaso + delta);
  if (reproduciendo && indicePaso >= datosRecorrido.steps.length - 1) {
    pausarRecorrido();
  } else if (reproduciendo) {
    programarSiguientePaso();
  }
}

function ampliarRecorrido() {
  const modal = obtenerElemento('modalRecorridoInterior');
  if (!modal) return;

  document.body.appendChild(modal);
  modal.classList.remove('tour-mini-mode');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.style.display = 'flex';

  const closeButton = obtenerElemento('tourClose');
  if (closeButton) closeButton.focus();
}

function mostrarRecorridoCompacto() {
  const modal = obtenerElemento('modalRecorridoInterior');
  const panel = obtenerElemento('right-side-panels');
  if (!modal || !panel) return;

  panel.appendChild(modal);
  modal.classList.add('tour-mini-mode');
  modal.setAttribute('role', 'region');
  modal.setAttribute('aria-modal', 'false');
  modal.style.display = 'flex';

  const controlPanel = obtenerElemento('control-panel');
  if (window.innerWidth <= 768 && controlPanel && !controlPanel.classList.contains('collapsed') &&
      typeof window.toggleColapsoControlPanel === 'function') {
    window.toggleColapsoControlPanel(true);
  }

  const expandButton = obtenerElemento('tourExpand');
  if (expandButton) expandButton.focus();
}

function ocultarRecorrido() {
  const modal = obtenerElemento('modalRecorridoInterior');
  const startButton = obtenerElemento('btnIniciarRecorridoInterior');
  solicitudReproduccion += 1;
  pausarRecorrido();
  if (modal) modal.style.display = 'none';
  if (startButton) {
    startButton.disabled = false;
    startButton.focus();
  }
}

async function abrirRecorrido() {
  const modal = obtenerElemento('modalRecorridoInterior');
  const title = obtenerElemento('tourTitle');
  const subtitle = obtenerElemento('tourSubtitle');
  const photo = obtenerElemento('tourPhoto');
  const loading = obtenerElemento('tourLoading');
  const error = obtenerElemento('tourError');
  const startButton = obtenerElemento('btnIniciarRecorridoInterior');
  const solicitud = ++solicitudReproduccion;

  if (!modal) return;
  pausarRecorrido();
  if (startButton) startButton.disabled = true;
  mostrarRecorridoCompacto();
  modal.setAttribute('aria-busy', 'true');
  if (photo) photo.hidden = true;
  if (error) error.hidden = true;
  if (loading) {
    loading.textContent = 'Preparando el recorrido…';
    loading.hidden = false;
  }

  try {
    const recorrido = await cargarDatosRecorrido();
    if (solicitud !== solicitudReproduccion) return;
    if (title) title.textContent = recorrido.title;
    if (subtitle) {
      subtitle.textContent = `${recorrido.start} → ${recorrido.destination}`;
    }
    modal.setAttribute('aria-busy', 'false');
    mostrarPaso(0);
    reproducirRecorrido();
  } catch (errorCarga) {
    if (solicitud !== solicitudReproduccion) return;
    modal.setAttribute('aria-busy', 'false');
    mostrarError(errorCarga.message || 'No se pudo iniciar el recorrido.');
  } finally {
    if (solicitud === solicitudReproduccion && startButton) {
      startButton.disabled = false;
    }
  }
}

function alternarReproduccion() {
  if (reproduciendo) {
    pausarRecorrido();
  } else {
    reproducirRecorrido();
  }
}

function inicializarEventosRecorrido() {
  const startButton = obtenerElemento('btnIniciarRecorridoInterior');
  const closeButton = obtenerElemento('tourClose');
  const expandButton = obtenerElemento('tourExpand');
  const hideButton = obtenerElemento('tourMiniHide');
  const previousButton = obtenerElemento('tourPrevious');
  const nextButton = obtenerElemento('tourNext');
  const playButton = obtenerElemento('tourPlayPause');
  const timeline = obtenerElemento('tourTimeline');
  const modal = obtenerElemento('modalRecorridoInterior');

  if (!startButton || !modal) return;
  startButton.addEventListener('click', abrirRecorrido);
  if (closeButton) closeButton.addEventListener('click', mostrarRecorridoCompacto);
  if (expandButton) expandButton.addEventListener('click', ampliarRecorrido);
  if (hideButton) hideButton.addEventListener('click', ocultarRecorrido);
  if (previousButton) previousButton.addEventListener('click', () => cambiarPaso(-1));
  if (nextButton) nextButton.addEventListener('click', () => cambiarPaso(1));
  if (playButton) playButton.addEventListener('click', alternarReproduccion);
  if (timeline) {
    timeline.addEventListener('input', () => {
      mostrarPaso(Number(timeline.value));
      if (reproduciendo && indicePaso >= datosRecorrido.steps.length - 1) {
        pausarRecorrido();
      } else if (reproduciendo) {
        programarSiguientePaso();
      }
    });
  }

  modal.addEventListener('click', event => {
    if (event.target === modal && !modal.classList.contains('tour-mini-mode')) {
      mostrarRecorridoCompacto();
    }
  });
  document.addEventListener('keydown', event => {
    if (modal.style.display === 'none' || modal.classList.contains('tour-mini-mode')) return;
    if (event.target === timeline ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]'))) return;
    if (event.key === 'Escape') {
      mostrarRecorridoCompacto();
    } else if (event.key === 'ArrowLeft') {
      cambiarPaso(-1);
    } else if (event.key === 'ArrowRight') {
      cambiarPaso(1);
    }
  });
}

export function inicializarRecorridoInterior() {
  inicializarEventosRecorrido();
}
