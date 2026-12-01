// ==========================================
// VISOR DE FOTOGRAFÍAS 2D INTERACTIVO (ZOOM Y ARRASTRE)
// ==========================================

let imgElement = null;
let eventosRegistrados = false;
let zoomScale = 1.0;
let panX = 0;
let panY = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let panStartX = 0;
let panStartY = 0;

const RUTAS_LEGADAS = {
  'panoramas/25-11-2026 05.33.48.jpg': 'panoramas/25-11-2026_05-33-48.jpg',
  'panoramas/01-12-2026 05.57.09.jpg': 'panoramas/01-12-2026_05-57-09.jpg'
};

function aplicarTransformacionImagen() {
  if (!imgElement) return;
  if (zoomScale <= 1.0) {
    zoomScale = 1.0;
    panX = 0;
    panY = 0;
    imgElement.classList.remove('zoomed');
  } else {
    imgElement.classList.add('zoomed');
  }
  imgElement.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomScale})`;
}

function inicializarVisor2D() {
  const container = document.getElementById('canvasContainer360');
  if (!container) return;

  if (!imgElement) {
    imgElement = document.createElement('img');
    imgElement.id = 'visorFotoImg';
    imgElement.className = 'visor-2d-img';
    imgElement.alt = 'Fotografía del espacio';
    imgElement.draggable = false;
    container.appendChild(imgElement);
  }

  if (eventosRegistrados) return;
  eventosRegistrados = true;

  container.addEventListener('wheel', (event) => {
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.2 : -0.2;
    ajustarZoom360(step);
  }, { passive: false });

  imgElement.addEventListener('dblclick', () => {
    if (zoomScale > 1.05) {
      restablecerVistaFoto();
    } else {
      zoomScale = 2.2;
      aplicarTransformacionImagen();
    }
  });

  imgElement.addEventListener('pointerdown', (event) => {
    if (event.isPrimary === false || zoomScale <= 1.0) return;
    isDragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    panStartX = panX;
    panStartY = panY;
    imgElement.classList.add('dragging');
  });

  document.addEventListener('pointermove', (event) => {
    if (!isDragging || event.isPrimary === false) return;
    panX = panStartX + (event.clientX - dragStartX);
    panY = panStartY + (event.clientY - dragStartY);
    aplicarTransformacionImagen();
  });

  document.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    if (imgElement) imgElement.classList.remove('dragging');
  });

  document.addEventListener('keydown', (event) => {
    const modal = document.getElementById('modalVisor360');
    if (event.key === 'Escape' && modal && modal.style.display !== 'none') {
      cerrarVisor360();
    }
  });
}

export function ajustarZoom360(delta) {
  zoomScale = Math.max(1.0, Math.min(5.0, Math.round((zoomScale + delta) * 100) / 100));
  aplicarTransformacionImagen();
}

export function restablecerVistaFoto() {
  zoomScale = 1.0;
  panX = 0;
  panY = 0;
  aplicarTransformacionImagen();
}

export function abrirVisor360(urlImagen, titulo, subtitulo) {
  const modal = document.getElementById('modalVisor360');
  const titElem = document.getElementById('visor360Titulo');
  const subElem = document.getElementById('visor360Subtitulo');
  const loading = document.getElementById('visor360Cargando');

  if (!modal) return;

  if (titElem) titElem.textContent = titulo || 'Fotografía del Espacio';
  if (subElem) subElem.textContent = subtitulo || 'Torre Humboldt • MÜRÖNTÖ';
  if (loading) {
    loading.innerHTML = '<div class="visor-spinner"></div><span>Cargando fotografía...</span>';
    loading.style.display = 'flex';
  }

  modal.style.display = 'flex';
  inicializarVisor2D();
  restablecerVistaFoto();

  const rutaRaw = String(urlImagen || '');
  const urlNormalizada = encodeURI(RUTAS_LEGADAS[rutaRaw] || rutaRaw);

  if (!imgElement) return;
  imgElement.style.display = 'none';

  imgElement.onload = () => {
    if (loading) loading.style.display = 'none';
    imgElement.style.display = 'block';
    restablecerVistaFoto();
  };

  imgElement.onerror = () => {
    console.error('Error al cargar fotografía:', urlNormalizada);
    if (loading) {
      loading.innerHTML = '<span style="color: #f87171; text-align: center; padding: 20px;">⚠️ No se pudo cargar la fotografía. Verifica que el archivo exista en public/panoramas/</span><button class="btn-visor-control" style="margin-top: 10px;" onclick="cerrarVisor360()">Volver al mapa</button>';
      loading.style.display = 'flex';
    }
  };

  imgElement.src = urlNormalizada;
}

export function cerrarVisor360() {
  const modal = document.getElementById('modalVisor360');
  if (modal) modal.style.display = 'none';
  isDragging = false;
  if (imgElement) {
    imgElement.classList.remove('dragging');
  }
}
