const isOrderPage = document.body.dataset.page === 'order';
const orderedQuantities = new Map();
const formatPrice = price => `$${price.toLocaleString('es-AR')}`;

function createElement(tagName, className, textContent = '') {
  const element = Object.assign(document.createElement(tagName), { textContent });
  if (className) element.className = className;
  return element;
}

function createQuantityControl(product) {
  const control = createElement('div', 'quantity');
  const quantityLabel = createElement('output', '', '0');
  quantityLabel.dataset.quantity = '';
  const createStepButton = (symbol, step, actionName) => {
    const button = createElement('button', '', symbol);
    button.type = 'button';
    button.setAttribute('aria-label', `${actionName} ${product.name}`);
    button.onclick = () => {
      const newQuantity = Math.max(0, (orderedQuantities.get(product) ?? 0) + step);
      newQuantity ? orderedQuantities.set(product, newQuantity) : orderedQuantities.delete(product);
      quantityLabel.textContent = newQuantity;
      updateOrderSummary();
    };
    return button;
  };
  control.append(createStepButton('−', -1, 'Quitar'), quantityLabel, createStepButton('+', 1, 'Agregar'));
  return control;
}

function createProductItem(product) {
  const item = createElement('article', 'product');
  const details = createElement('div');
  details.append(createElement('h3', '', product.name));
  if (product.description) details.append(createElement('p', '', product.description));
  if (product.price !== null) details.append(createElement('strong', '', formatPrice(product.price)));
  item.append(details);
  if (isOrderPage) item.append(createQuantityControl(product));
  return item;
}

function renderMenu(products) {
  const menuList = document.getElementById('menu-list');
  const categoryNav = document.getElementById('category-nav');
  menuList.textContent = products.length ? '' : 'Todavía no hay productos cargados.';
  const categories = [...new Set(products.map(product => product.category))];
  categories.forEach((category, index) => {
    const section = createElement('section', 'category');
    section.id = `category-${index}`;
    section.append(
      createElement('h2', '', category),
      ...products.filter(product => product.category === category).map(createProductItem)
    );
    menuList.append(section);
    const link = createElement('a', '', category);
    link.href = `#${section.id}`;
    categoryNav.append(link);
  });
  document.getElementById('price-notice').hidden = products.every(product => product.price === null);
}

function updateOrderSummary() {
  const entries = [...orderedQuantities];
  const total = entries.reduce((sum, [product, quantity]) => sum + (product.price ?? 0) * quantity, 0);
  const hasUnpricedProducts = entries.some(([product]) => product.price === null);
  document.getElementById('order-total').textContent = `Total: ${formatPrice(total)}${hasUnpricedProducts ? ' + a confirmar' : ''}`;
  document.getElementById('order-summary').replaceChildren(
    ...entries.map(([product, quantity]) => createElement('li', '', `${quantity} x ${product.name} (${product.category})`))
  );
}

// Open Tuesday to Saturday, always evaluated in Argentina time.
function isWithinDeliveryHours(date = new Date()) {
  if (typeof isStoreOpenNow === 'function') return isStoreOpenNow(date);
  const argentinaDate = new Date(date.toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const minutes = argentinaDate.getHours() * 60 + argentinaDate.getMinutes();
  const isOpenDay = argentinaDate.getDay() >= 2;
  const isLunchTime = minutes >= 690 && minutes <= 870;
  const isDinnerTime = minutes >= 1170 && minutes <= 1380;
  return isOpenDay && (isLunchTime || isDinnerTime);
}

function showClosedWarning() {
  const warning = document.getElementById('closed-warning');
  warning.textContent = 'Ahora estamos fuera del horario de delivery. Podés pedirlo de martes a sábado, de 11:30 a 14:30 y de 19:30 a 23:00. Igual podés enviar tu pedido.';
  warning.hidden = isWithinDeliveryHours();
}

function buildOrderMessage(formData) {
  const productLines = [...orderedQuantities].map(([product, quantity]) => `${quantity} x ${product.name}`);
  const notes = formData.get('orderNotes').trim();
  return [
    'Hola, quiero hacer un pedido:',
    ...productLines,
    '',
    `Nombre: ${formData.get('customerName').trim()}`,
    `Dirección: ${formData.get('deliveryAddress').trim()}`,
    ...(notes ? [`Aclaraciones: ${notes}`] : [])
  ].join('\n');
}

// Also empties the current order once WhatsApp has been opened.
function sendOrder(event) {
  event.preventDefault();
  const status = document.getElementById('order-status');
  if (!orderedQuantities.size) {
    status.textContent = 'Agregá al menos un producto.';
    return;
  }
  const message = buildOrderMessage(new FormData(event.target));
  window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  orderedQuantities.clear();
  event.target.reset();
  document.querySelectorAll('[data-quantity]').forEach(label => (label.textContent = 0));
  updateOrderSummary();
  status.textContent = 'Abrimos WhatsApp: tocá "Enviar" para confirmar tu pedido.';
}

if (isOrderPage) {
  showClosedWarning();
  setInterval(showClosedWarning, 60000);
  document.getElementById('order-form').addEventListener('submit', sendOrder);
}

fetchProducts().then(renderMenu).catch(error => {
  console.error(error);
  document.getElementById('menu-list').textContent =
    `No pudimos cargar el menú: ${error.message}. Podés llamarnos al 4734-5327.`;
});
