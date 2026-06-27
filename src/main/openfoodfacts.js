const { normalizeBarcode } = require('../shared/business');

const API_FIELDS = [
  'code',
  'product_name',
  'product_name_fr',
  'product_name_en',
  'brands',
  'categories',
  'categories_tags',
  'image_front_url',
  'image_url',
  'quantity'
].join(',');

function cleanCategory(product) {
  if (product.categories) return String(product.categories).split(',')[0].trim();
  if (Array.isArray(product.categories_tags) && product.categories_tags.length) {
    return String(product.categories_tags[0]).replace(/^en:/, '').replace(/-/g, ' ');
  }
  return '';
}

async function lookupProduct(barcode) {
  const normalized = normalizeBarcode(barcode);
  if (!normalized) {
    return { found: false, reason: 'invalid-barcode' };
  }

  const url = `https://world.openfoodfacts.org/api/v2/product/${normalized}.json?fields=${API_FIELDS}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'QuartierCaisse/1.0.0 (student project)'
      }
    });

    if (!response.ok) {
      return { found: false, reason: 'http-error', status: response.status };
    }

    const body = await response.json();
    if (body.status !== 1 || !body.product) {
      return { found: false, reason: 'not-found', barcode: normalized };
    }

    const product = body.product;
    const name = product.product_name_fr || product.product_name || product.product_name_en || '';

    if (!name.trim()) {
      return { found: false, reason: 'missing-name', barcode: normalized };
    }

    return {
      found: true,
      product: {
        barcode: normalized,
        name: name.trim(),
        brand: String(product.brands || '').split(',')[0].trim(),
        category: cleanCategory(product),
        imageUrl: product.image_front_url || product.image_url || '',
        source: 'openfoodfacts'
      }
    };
  } catch (error) {
    return {
      found: false,
      reason: 'network-error',
      offline: true,
      message: error.message
    };
  }
}

module.exports = {
  lookupProduct
};
