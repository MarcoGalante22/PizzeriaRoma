const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

// Textos breves por foto para acompañar las imágenes de la galería.
// Si agregás assets/comida-1.jpg ... comida-8.jpg, se usarán automáticamente con estos títulos.
const GALLERY_CAPTIONS = [
  { tag: 'Pizzas', title: 'Masa casera, recién salida del horno' },
  { tag: 'Especialidades', title: 'Ingredientes frescos en cada porción' },
  { tag: 'Pastas', title: 'Salsas artesanales de la casa' },
  { tag: 'Sánguches', title: 'Pan del día y rellenos generosos' },
  { tag: 'Horno', title: 'El punto justo, bien dorada' },
  { tag: 'Clásicos', title: 'Recetas caseras para compartir' },
  { tag: 'Empanadas', title: 'Repulgue artesanal y mucho sabor' },
  { tag: 'Cocina', title: 'Hecho en el momento para tu mesa' }
];

// Fotos de respaldo online por si todavía no se cargaron imágenes en assets/comida-*.
const FALLBACK_GALLERY_PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[0]
  },
  {
    src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[1]
  },
  {
    src: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[2]
  },
  {
    src: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[3]
  },
  {
    src: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[4]
  },
  {
    src: 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=1200&q=85',
    ...GALLERY_CAPTIONS[5]
  }
];

function loadImageSrc(source) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(source);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

async function findLocalFoodPhoto(photoNumber) {
  for (const extension of PHOTO_EXTENSIONS) {
    const src = await loadImageSrc(`assets/comida-${photoNumber}.${extension}`);
    if (src) return src;
  }
  return null;
}

function setupLightbox() {
  const dialog = document.getElementById('gallery-lightbox');
  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const closeBtn = dialog?.querySelector('.lightbox-close');
  if (!dialog || !img || !caption) return () => {};

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  return item => {
    img.src = item.src;
    img.alt = item.title;
    caption.textContent = `${item.tag} — ${item.title}`;
    dialog.showModal();
  };
}

function createGalleryCard(item, index, openLightbox) {
  const figure = document.createElement('figure');
  figure.className = 'gallery-card';
  figure.setAttribute('data-reveal', 'scale');
  figure.tabIndex = 0;
  figure.setAttribute('role', 'button');
  figure.setAttribute('aria-label', `Ampliar imagen: ${item.title}`);

  const img = document.createElement('img');
  img.src = item.src;
  img.alt = `${item.tag}: ${item.title}`;
  img.loading = 'lazy';

  const figcaption = document.createElement('figcaption');
  figcaption.className = 'gallery-card-caption';
  figcaption.innerHTML = `
    <span class="gallery-card-tag">${item.tag}</span>
    <p class="gallery-card-title">${item.title}</p>
    <span class="gallery-card-line" aria-hidden="true"></span>
  `;

  figure.append(img, figcaption);

  const open = () => openLightbox(item);
  figure.addEventListener('click', open);
  figure.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  });

  figure.style.transitionDelay = `${(index % 3) * 85}ms`;
  return figure;
}

async function startGallery() {
  const MAXIMUM_PHOTOS = 8;
  const gallery = document.getElementById('gallery');
  if (!gallery) return;

  const openLightbox = setupLightbox();
  const localPhotos = [];

  for (let i = 1; i <= MAXIMUM_PHOTOS; i++) {
    const src = await findLocalFoodPhoto(i);
    if (!src) break;
    const meta = GALLERY_CAPTIONS[i - 1] || { tag: 'Pizzería Ro-ma', title: 'Elaboración casera' };
    localPhotos.push({ src, ...meta });
  }

  const itemsToRender = localPhotos.length ? localPhotos : FALLBACK_GALLERY_PHOTOS;

  itemsToRender.forEach((item, index) => {
    const card = createGalleryCard(item, index, openLightbox);
    gallery.append(card);
    if (window.__revealObserver) {
      card.classList.add('waiting-reveal');
      window.__revealObserver.observe(card);
    }
  });

  gallery.hidden = false;
}

startGallery();
