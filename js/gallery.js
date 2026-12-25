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
  const updateRowPositions = () => {
    const bounds = gallery.getBoundingClientRect();
    const distanceFromCenter = (innerHeight / 2 - (bounds.top + bounds.height / 2)) / innerHeight;
    const scrollProgress = Math.max(-1, Math.min(1, distanceFromCenter * 1.5));
    [...gallery.children].forEach((track, rowIndex) => {
      const travel = Math.max(MINIMUM_TRAVEL_PIXELS, (track.scrollWidth - gallery.clientWidth) / 2);
      const direction = rowIndex % 2 ? 1 : -1;
      track.style.transform = `translateX(${direction * scrollProgress * travel}px)`;
    });
  };
  addEventListener('scroll', updateRowPositions, { passive: true });
  addEventListener('resize', updateRowPositions);
  updateRowPositions();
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
