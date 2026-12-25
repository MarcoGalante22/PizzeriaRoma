const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

function loadImage(source) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

async function findPhoto(photoNumber) {
  for (const extension of PHOTO_EXTENSIONS) {
    const image = await loadImage(`assets/comida-${photoNumber}.${extension}`);
    if (image) return image;
  }
  return null;
}

function createPhotoRow(photos) {
  const track = document.createElement('div');
  track.className = 'gallery-track';
  track.append(...photos);
  return track;
}

// Each row slides in the opposite direction, only as far as the page is scrolled.
function movePhotoRowsOnScroll(gallery) {
  const MINIMUM_TRAVEL_PIXELS = 60;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const supportsViewTimeline =
    window.CSS?.supports?.('animation-timeline', 'view()') &&
    CSS.supports('view-timeline', '--gallery block');
  const tracks = [...gallery.children];
  let stableWidth = innerWidth;
  let stableHeight = innerHeight;
  let travels = [];
  let frameId = 0;

  const measure = () => {
    const galleryWidth = gallery.clientWidth;
    travels = tracks.map(track =>
      Math.max(MINIMUM_TRAVEL_PIXELS, (track.scrollWidth - galleryWidth) / 2)
    );
    if (supportsViewTimeline) {
      tracks.forEach((track, rowIndex) => {
        track.style.setProperty('--travel', `${travels[rowIndex]}px`);
      });
    }
  };

  const updateRowPositions = () => {
    frameId = 0;
    const bounds = gallery.getBoundingClientRect();
    const distanceFromCenter =
      (stableHeight / 2 - (bounds.top + bounds.height / 2)) / stableHeight;
    const scrollProgress = Math.max(-1, Math.min(1, distanceFromCenter * 1.5));

    tracks.forEach((track, rowIndex) => {
      const direction = rowIndex % 2 ? 1 : -1;
      const offset = direction * scrollProgress * travels[rowIndex];
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    });
  };

  const scheduleUpdate = () => {
    if (!frameId) frameId = requestAnimationFrame(updateRowPositions);
  };

  const handleResize = () => {
    if (innerWidth === stableWidth) return;
    stableWidth = innerWidth;
    stableHeight = innerHeight;
    measure();
    if (!supportsViewTimeline) scheduleUpdate();
  };

  measure();
  if (!supportsViewTimeline) {
    updateRowPositions();
    addEventListener('scroll', scheduleUpdate, { passive: true });
  }
  addEventListener('resize', handleResize, { passive: true });
}

// Stops at the first missing number. Shows the gallery only if there are photos.
// At most four photos per row are displayed.
async function startGallery() {
  const MAXIMUM_PHOTOS = 8;
  const gallery = document.getElementById('gallery');
  const photos = [];
  for (let photo; photos.length < MAXIMUM_PHOTOS && (photo = await findPhoto(photos.length + 1)); ) {
    photo.alt = `Comida de Pizzería Ro-ma, foto ${photos.length + 1}`;
    photos.push(photo);
  }
  if (!photos.length) return;
  const firstRowLength = Math.ceil(photos.length / 2);
  gallery.append(createPhotoRow(photos.slice(0, firstRowLength)), createPhotoRow(photos.slice(firstRowLength)));
  gallery.hidden = false;
  movePhotoRowsOnScroll(gallery);
}

startGallery();