function normalizeBarcode(value) {
  return String(value || '').replace(/\D/g, '').trim();
}

function parsePriceCents(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.round(value * 100);
  }

  const normalized = String(value || '')
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.');

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error('Prix invalide');
  }

  return Math.round(Number(normalized) * 100);
}

function centsToDecimal(cents) {
  return (Number(cents || 0) / 100).toFixed(2);
}

function formatMoney(cents, locale = 'fr-FR') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR'
  }).format(Number(cents || 0) / 100);
}

function parseQuantity(value) {
  const qty = Number(String(value || '').replace(',', '.'));
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error('Quantite invalide');
  }
  return Math.round(qty * 1000) / 1000;
}

function calculateTaxFromGross(totalCents, taxRate) {
  const rate = Number(taxRate || 0);
  if (rate <= 0) return 0;
  return Math.round(Number(totalCents || 0) * (rate / (100 + rate)));
}

function computeCartTotals(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { subtotalCents: 0, taxCents: 0, totalCents: 0 };
  }

  const totalCents = items.reduce((sum, item) => {
    return sum + Math.round(Number(item.unitPriceCents || 0) * Number(item.quantity || 0));
  }, 0);

  const taxCents = items.reduce((sum, item) => {
    const lineTotal = Math.round(Number(item.unitPriceCents || 0) * Number(item.quantity || 0));
    return sum + calculateTaxFromGross(lineTotal, item.taxRate);
  }, 0);

  return {
    subtotalCents: totalCents - taxCents,
    taxCents,
    totalCents
  };
}

function sanitizeProductPayload(payload) {
  const data = payload || {};
  const name = String(data.name || '').trim();
  if (!name) throw new Error('Nom du produit obligatoire');

  const priceCents = data.priceCents !== undefined
    ? Number(data.priceCents)
    : parsePriceCents(data.price);

  if (!Number.isInteger(priceCents) || priceCents < 0) {
    throw new Error('Prix invalide');
  }

  const taxRate = data.taxRate === '' || data.taxRate === undefined
    ? 5.5
    : Number(String(data.taxRate).replace(',', '.'));

  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
    throw new Error('TVA invalide');
  }

  let stockQuantity = null;
  if (data.stockQuantity !== '' && data.stockQuantity !== undefined && data.stockQuantity !== null) {
    stockQuantity = Number(String(data.stockQuantity).replace(',', '.'));
    if (!Number.isFinite(stockQuantity) || stockQuantity < 0) {
      throw new Error('Stock invalide');
    }
  }

  const barcode = normalizeBarcode(data.barcode);

  return {
    barcode: barcode || null,
    name,
    brand: String(data.brand || '').trim(),
    category: String(data.category || '').trim(),
    priceCents,
    taxRate,
    stockQuantity,
    imageUrl: String(data.imageUrl || '').trim(),
    source: data.source === 'openfoodfacts' ? 'openfoodfacts' : 'local'
  };
}

function buildTicketNumber(date = new Date(), sequence = 1) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `T-${yyyy}${mm}${dd}-${String(sequence).padStart(4, '0')}`;
}

function localDateString(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

module.exports = {
  normalizeBarcode,
  parsePriceCents,
  centsToDecimal,
  formatMoney,
  parseQuantity,
  calculateTaxFromGross,
  computeCartTotals,
  sanitizeProductPayload,
  buildTicketNumber,
  localDateString
};
