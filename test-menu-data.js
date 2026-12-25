// Run with: node test-menu-data.js
const assert = require('assert');
const source = require('fs').readFileSync(__dirname + '/js/menu-data.js', 'utf8');
const { convertTableToRows, convertRowsToProducts } = new Function(source + 'return { convertTableToRows, convertRowsToProducts };')();
const table = {
  cols: ['Nombre', 'Descripción', 'Categoría', 'Precio'].map(label => ({ label })),
  rows: [{ c: [{ v: 'Muzza' }, null, { v: 'Pizzas' }, { v: 8500, f: '8.500' }] }]
};
const [product] = convertRowsToProducts(convertTableToRows(table));
assert.deepStrictEqual(product, { name: 'Muzza', description: '', category: 'Pizzas', price: 8500 });
console.log('OK');
