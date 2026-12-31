const WHATSAPP_NUMBER = '5491139210178';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
const ASSET_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

const socialIcon = (url, label, shapes) =>
  `<a href="${url}" target="_blank" rel="noopener" aria-label="${label}"><svg viewBox="0 0 24 24">${shapes}</svg></a>`;

// Evalúa el horario comercial (martes a sábado, 11:30–14:30 y 19:30–23:00 hora Argentina).
function isStoreOpenNow(date = new Date()) {
  const argentinaDate = new Date(date.toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const minutes = argentinaDate.getHours() * 60 + argentinaDate.getMinutes();
  const isOpenDay = argentinaDate.getDay() >= 2;
  const isLunchTime = minutes >= 690 && minutes <= 870;
  const isDinnerTime = minutes >= 1170 && minutes <= 1380;
  return isOpenDay && (isLunchTime || isDinnerTime);
}

function renderHeader() {
  const page = document.body.dataset.page || '';
  const isHome = page === 'home';
  const active = key => (page === key ? 'class="is-active"' : '');
  const locationHref = isHome ? '#ubicacion' : 'index.html#ubicacion';

  document.getElementById('site-header').innerHTML = `
    <div class="container header-inner">
      <button class="menu-toggle" type="button" aria-label="Abrir menú">
        <span></span><span></span><span></span>
      </button>

      <a class="brand" href="index.html">
        <span class="brand-name">Pizzería Ro-ma</span>
        <span class="brand-place">Caseros</span>
      </a>

      <nav class="desktop-nav" aria-label="Navegación principal">
        <a href="index.html" ${active('home')}>Inicio</a>
        <a href="menu.html" ${active('menu')}>Menú</a>
        <a href="pedido.html" ${active('order')}>Hacer pedido</a>
        <a href="${locationHref}">Ubicación</a>
      </nav>

      <div class="header-right">
        <div class="social">
          ${socialIcon(WHATSAPP_URL, 'WhatsApp', '<path d="M3 21l1.5-5A9 9 0 1 1 8 19.5zM9 8c-1 3 4 8 7 7l.5-2-2.5-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1-1-2.5z"/>')}
          ${socialIcon('https://www.instagram.com/pizzeriaroma.caseros', 'Instagram', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>')}
          ${socialIcon('https://www.facebook.com/people/pizzeria-RO-MA/61551812864029/', 'Facebook', '<path d="M14 21v-8h3l.5-3H14V8c0-1 .5-2 2-2h2V3h-3c-3 0-4 2-4 4v3H8v3h3v8z"/>')}
        </div>
        ${page !== 'order' ? '<a class="header-cta" href="pedido.html">Pedir ahora</a>' : ''}
      </div>
    </div>

    <dialog class="full-menu" aria-label="Menú principal">
      <div class="full-menu-top">
        <a class="brand" href="index.html">
          <span class="brand-name">Pizzería Ro-ma</span>
          <span class="brand-place">Caseros</span>
        </a>
        <form method="dialog">
          <button class="menu-close" aria-label="Cerrar menú">&times;</button>
        </form>
      </div>
      <nav>
        <a href="index.html">Inicio</a>
        <a href="menu.html">Ver el menú</a>
        <a href="pedido.html">Hacer un pedido</a>
        <a href="${locationHref}">Dónde estamos</a>
        <a href="tel:+541147345327">Llamar al 4734-5327</a>
      </nav>
      <div class="full-menu-footer">
        Justo José de Urquiza 5025, Caseros<br>
        Martes a sábado · 11:30–14:30 y 19:30–23:00
      </div>
    </dialog>`;
}

function renderFooter() {
  document.getElementById('site-footer').innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <p class="footer-brand">Pizzería Ro-ma</p>
          <p>Comida casera hecha todos los días en Caseros. Pizzas, empanadas, sánguches, tartas, milanesas y pastas.</p>
        </div>
        <div class="footer-col">
          <h4>Contacto y ubicación</h4>
          <p>Justo José de Urquiza 5025, B1678AEF Caseros</p>
          <a href="tel:+541147345327">Teléfono: 4734-5327</a>
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener">WhatsApp: 11 3921-0178</a>
        </div>
        <div class="footer-col">
          <h4>Horarios y redes</h4>
          <p>Martes a sábado<br>11:30 a 14:30 y 19:30 a 23:00</p>
          <a href="https://www.instagram.com/pizzeriaroma.caseros" target="_blank" rel="noopener">Instagram: @pizzeriaroma.caseros</a>
          <a href="https://www.facebook.com/people/pizzeria-RO-MA/61551812864029/" target="_blank" rel="noopener">Facebook: pizzeria RO-MA</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${new Date().getFullYear()} Pizzería Ro-ma · Caseros, Buenos Aires.</span>
        <span>Delivery propio y retiro en el local</span>
      </div>
    </div>`;
}

function enableFullScreenMenu() {
  const menuDialog = document.querySelector('.full-menu');
  const toggleBtn = document.querySelector('.menu-toggle');
  if (!menuDialog || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => menuDialog.showModal());
  menuDialog.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', () => menuDialog.close());
  });
}

function enableStickyHeaderState() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 18);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// Prueba si existe una imagen local en assets/ antes de mantener la foto de respaldo.
async function probeLocalAsset(baseName) {
  for (const ext of ASSET_EXTENSIONS) {
    const candidate = `assets/${baseName}.${ext}`;
    const ok = await new Promise(done => {
      const img = new Image();
      img.onload = () => done(true);
      img.onerror = () => done(false);
      img.src = candidate;
    });
    if (ok) return candidate;
  }
  return null;
}

function resolveLocalAssets() {
  document.querySelectorAll('img[data-local-asset]').forEach(async img => {
    const localSrc = await probeLocalAsset(img.dataset.localAsset);
    if (localSrc) img.src = localSrc;
  });

  document.querySelectorAll('[data-local-bg]').forEach(async el => {
    const localSrc = await probeLocalAsset(el.dataset.localBg);
    if (localSrc) el.style.backgroundImage = `url('${localSrc}')`;
  });
}

function renderOpenStatusPill() {
  const pill = document.getElementById('open-status-pill');
  if (!pill) return;
  const update = () => {
    const open = isStoreOpenNow();
    pill.classList.toggle('is-closed', !open);
    pill.textContent = open
      ? 'Abierto ahora · Tomando pedidos'
      : 'Cerrado ahora · Mar a Sáb 11:30–14:30 y 19:30–23:00';
  };
  update();
  setInterval(update, 60000);
}

// Transiciones suaves al hacer scroll (mantiene contenido visible si no hay JS).
function revealElementsOnScroll() {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.filter(entry => entry.isIntersecting).forEach(entry => {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('[data-reveal]').forEach(el => {
    el.classList.add('waiting-reveal');
    revealObserver.observe(el);
  });

  document.querySelectorAll('[data-reveal-stagger]').forEach(container => {
    [...container.children].forEach((child, index) => {
      child.classList.add('waiting-reveal');
      child.style.transitionDelay = `${index * 75}ms`;
      revealObserver.observe(child);
    });
  });

  window.__revealObserver = revealObserver;
}

renderHeader();
renderFooter();
enableFullScreenMenu();
enableStickyHeaderState();
resolveLocalAssets();
renderOpenStatusPill();
revealElementsOnScroll();
