const WHATSAPP_NUMBER = '5491139210178';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const socialIcon = (url, label, shapes) =>
  `<a href="${url}" target="_blank" rel="noopener" aria-label="${label}"><svg viewBox="0 0 24 24">${shapes}</svg></a>`;

function renderHeader() {
  document.getElementById('site-header').innerHTML = `
    <button class="menu-toggle" type="button" aria-label="Abrir menú"><span></span><span></span><span></span></button>
    <a class="brand" href="index.html">Pizzería Ro-ma</a>
    <dialog class="full-menu" aria-label="Menú principal">
      <form method="dialog"><button class="menu-close" aria-label="Cerrar menú">✕</button></form>
      <nav>
        <a href="index.html">Inicio</a><a href="menu.html">Ver el menú</a>
        <a href="pedido.html">Hacer un pedido</a><a href="tel:+541147345327">Llamar</a>
      </nav>
    </dialog>
    <div class="social">
      ${socialIcon(WHATSAPP_URL, 'WhatsApp', '<path d="M3 21l1.5-5A9 9 0 1 1 8 19.5zM9 8c-1 3 4 8 7 7l.5-2-2.500-1-1 1c-1.500-.5-2.500-1.500-3-3l1-1-1-2.500z"/>')}
      ${socialIcon('https://www.instagram.com/pizzeriaroma.caseros', 'Instagram', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>')}
      ${socialIcon('https://www.facebook.com/people/pizzeria-RO-MA/61551812864029/', 'Facebook', '<path d="M14 21v-8h3l.5-3H14V8c0-1 .5-2 2-2h2V3h-3c-3 0-4 2-4 4v3H8v3h3v8z"/>')}
    </div>`;
}

function renderFooter() {
  document.getElementById('site-footer').innerHTML = `
    <p><strong>Pizzería Ro-ma</strong><br>Justo José de Urquiza 5025, B1678AEF Caseros, Provincia de Buenos Aires</p>
    <p>Teléfono: 4734-5327<br>WhatsApp: 11 3921-0178<br>Instagram: @pizzeriaroma.caseros<br>Facebook: pizzeria RO-MA</p>
    <p>Martes a sábado, de 11:30 a 14:30 y de 19:30 a 23:00</p>`;
}

function enableFullScreenMenu() {
  const menuDialog = document.querySelector('.full-menu');
  document.querySelector('.menu-toggle').addEventListener('click', () => menuDialog.showModal());
}

// Elements are hidden only when this runs, so content stays visible without JavaScript support.
function revealElementsOnScroll() {
  const revealObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('waiting-reveal');
    revealObserver.observe(element);
  });
}

renderHeader();
renderFooter();
enableFullScreenMenu();
revealElementsOnScroll();
