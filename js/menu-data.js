// Copy it from the sheet's edit link: docs.google.com/spreadsheets/d/<SHEET_ID>/edit
// The "2PACX..." code of the published link does NOT work here.
const SHEET_ID = '1-SNSg4aHmMMQMlrNEY2Qgnz2R_pRN2PGeDzsgSPgTPM';
const MENU_SHEET_NAME = 'Menú';
const SHEETS_BASE_URL = 'https://docs.google.com/spreadsheets/d/';
const REQUEST_TIMEOUT_MILLISECONDS = 10000;

// Uses the formatted value when present, so prices look as they do in the sheet.
function convertTableToRows(table) {
  const headerRow = table.cols.map(column => column.label.trim());
  const dataRows = table.rows.map(row => row.c.map(cell => String(cell?.f ?? cell?.v ?? '').trim()));
  return [headerRow, ...dataRows];
}

// JSONP instead of fetch, so it also works when the page is opened as a local file.
function requestSheetTable(sheetName) {
  return new Promise((resolve, reject) => {
    const callbackName = `handleSheetResponse${Date.now()}`;
    const script = document.createElement('script');
    const finishRequest = () => {
      clearTimeout(timeoutId);
      script.remove();
      delete window[callbackName];
    };
    const failRequest = reason => { finishRequest(); reject(new Error(reason)); };
    const timeoutId = setTimeout(failRequest, REQUEST_TIMEOUT_MILLISECONDS, 'Google Sheets no respondió');
    window[callbackName] = response => {
      if (response.status === 'error') return failRequest('Google Sheets rechazó la consulta');
      finishRequest();
      resolve(response.table);
    };
    script.onerror = () => failRequest('sin acceso a la planilla: revisá la conexión, el ID y los permisos');
    script.src = `${SHEETS_BASE_URL}${SHEET_ID}/gviz/tq?headers=1&sheet=${encodeURIComponent(sheetName)}&tqx=responseHandler:${callbackName}`;
    document.head.append(script);
  });
}

// Argentine format: "$ 1.500,50" -> 1500.5. Returns null when there is no price.
function parsePrice(priceText) {
  const normalizedPrice = priceText.replace(/[^\d,]/g, '').replace(',', '.');
  return normalizedPrice ? Number(normalizedPrice) : null;
}

function convertRowsToProducts([headerRow, ...productRows]) {
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const headers = headerRow.map(normalize);
  if (!headers.includes('nombre')) throw new Error('Missing "Nombre" column');
  const readColumn = (row, column) => row[headers.indexOf(column)] ?? '';
  return productRows.filter(row => readColumn(row, 'nombre')).map(row => ({
    name: readColumn(row, 'nombre'),
    description: readColumn(row, 'descripcion'),
    category: readColumn(row, 'categoria') || 'Otros',
    price: parsePrice(readColumn(row, 'precio'))
  }));
}

async function fetchProducts() {
  if (SHEET_ID === 'PEGAR_ACA_EL_ID') throw new Error('falta configurar el ID de la planilla');
  return convertRowsToProducts(convertTableToRows(await requestSheetTable(MENU_SHEET_NAME)));
}
