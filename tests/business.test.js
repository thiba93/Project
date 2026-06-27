const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeBarcode,
  parsePriceCents,
  computeCartTotals,
  sanitizeProductPayload,
  buildTicketNumber
} = require('../src/shared/business');

test('normalizeBarcode keeps only digits', () => {
  assert.equal(normalizeBarcode(' 3 017620-422003 '), '3017620422003');
});

test('parsePriceCents accepts French decimal commas', () => {
  assert.equal(parsePriceCents('4,35'), 435);
  assert.equal(parsePriceCents('12.90'), 1290);
});

test('parsePriceCents rejects invalid values', () => {
  assert.throws(() => parsePriceCents('abc'));
  assert.throws(() => parsePriceCents('1.999'));
});

test('computeCartTotals calculates gross, net and tax from TTC prices', () => {
  const totals = computeCartTotals([
    { quantity: 2, unitPriceCents: 1000, taxRate: 5.5 },
    { quantity: 1, unitPriceCents: 500, taxRate: 20 }
  ]);

  assert.equal(totals.totalCents, 2500);
  assert.equal(totals.taxCents, 187);
  assert.equal(totals.subtotalCents, 2313);
});

test('sanitizeProductPayload normalizes data for persistence', () => {
  const product = sanitizeProductPayload({
    barcode: ' 123 456 ',
    name: '  Riz basmati  ',
    price: '2,45',
    taxRate: '5,5',
    stockQuantity: '12'
  });

  assert.deepEqual(product, {
    barcode: '123456',
    name: 'Riz basmati',
    brand: '',
    category: '',
    priceCents: 245,
    taxRate: 5.5,
    stockQuantity: 12,
    imageUrl: '',
    source: 'local'
  });
});

test('buildTicketNumber is stable and readable', () => {
  const date = new Date(2026, 0, 5);
  assert.equal(buildTicketNumber(date, 12), 'T-20260105-0012');
});
