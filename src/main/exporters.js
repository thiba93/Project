const fs = require('fs');
const { BrowserWindow } = require('electron');
const { formatMoney } = require('../shared/business');

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n;]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function toCsv(rows, headers) {
  const head = headers.map((header) => csvEscape(header.label)).join(';');
  const body = rows.map((row) => {
    return headers.map((header) => csvEscape(header.value(row))).join(';');
  });
  return [head, ...body].join('\n');
}

function buildSalesCsv(sales) {
  return toCsv(sales, [
    { label: 'Ticket', value: (row) => row.ticketNumber },
    { label: 'Date', value: (row) => row.soldAt },
    { label: 'Paiement', value: (row) => row.paymentMethod },
    { label: 'Articles', value: (row) => row.itemCount },
    { label: 'HT', value: (row) => (row.subtotalCents / 100).toFixed(2) },
    { label: 'TVA', value: (row) => (row.taxCents / 100).toFixed(2) },
    { label: 'TTC', value: (row) => (row.totalCents / 100).toFixed(2) }
  ]);
}

function buildProductsCsv(products) {
  return toCsv(products, [
    { label: 'Code-barres', value: (row) => row.barcode },
    { label: 'Nom', value: (row) => row.name },
    { label: 'Marque', value: (row) => row.brand },
    { label: 'Categorie', value: (row) => row.category },
    { label: 'Prix TTC', value: (row) => (row.priceCents / 100).toFixed(2) },
    { label: 'TVA', value: (row) => row.taxRate },
    { label: 'Stock', value: (row) => row.stockQuantity ?? '' },
    { label: 'Source', value: (row) => row.source }
  ]);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function paymentLabel(value) {
  return {
    cash: 'Especes',
    card: 'Carte',
    other: 'Autre'
  }[value] || value;
}

function documentShell(title, body) {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #111827; margin: 32px; }
    h1 { font-size: 24px; margin: 0 0 8px; }
    h2 { font-size: 16px; margin: 28px 0 8px; }
    p { margin: 4px 0; }
    table { border-collapse: collapse; width: 100%; margin-top: 12px; }
    th, td { border-bottom: 1px solid #e5e7eb; padding: 8px; text-align: left; font-size: 12px; }
    th { background: #f8fafc; color: #475569; text-transform: uppercase; letter-spacing: .04em; }
    .right { text-align: right; }
    .muted { color: #64748b; font-size: 12px; }
    .totals { margin-left: auto; width: 280px; }
    .totals td { border: 0; padding: 4px 0; }
    .total { font-weight: 700; font-size: 16px; }
  </style>
</head>
<body>${body}</body>
</html>`;
}

function receiptHtml(sale) {
  const rows = sale.items.map((item) => `
    <tr>
      <td>${escapeHtml(item.productName)}<br><span class="muted">${escapeHtml(item.productBarcode || '')}</span></td>
      <td class="right">${item.quantity}</td>
      <td class="right">${formatMoney(item.unitPriceCents)}</td>
      <td class="right">${formatMoney(item.lineTotalCents)}</td>
    </tr>
  `).join('');

  return documentShell(`Ticket ${sale.ticketNumber}`, `
    <h1>Quartier Caisse</h1>
    <p class="muted">Ticket ${escapeHtml(sale.ticketNumber)}</p>
    <p class="muted">${escapeHtml(sale.soldAt)} · ${escapeHtml(paymentLabel(sale.paymentMethod))}</p>
    <table>
      <thead>
        <tr><th>Produit</th><th class="right">Qté</th><th class="right">PU</th><th class="right">Total</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <table class="totals">
      <tr><td>HT</td><td class="right">${formatMoney(sale.subtotalCents)}</td></tr>
      <tr><td>TVA</td><td class="right">${formatMoney(sale.taxCents)}</td></tr>
      <tr><td class="total">TTC</td><td class="right total">${formatMoney(sale.totalCents)}</td></tr>
    </table>
    <p class="muted">Merci de votre visite.</p>
  `);
}

function reportHtml(stats, sales) {
  const rows = sales.map((sale) => `
    <tr>
      <td>${escapeHtml(sale.ticketNumber)}</td>
      <td>${escapeHtml(sale.soldAt)}</td>
      <td>${escapeHtml(paymentLabel(sale.paymentMethod))}</td>
      <td class="right">${sale.itemCount}</td>
      <td class="right">${formatMoney(sale.totalCents)}</td>
    </tr>
  `).join('');

  const top = stats.topProducts.map((product) => `
    <tr>
      <td>${escapeHtml(product.name)}</td>
      <td class="right">${product.quantity}</td>
      <td class="right">${formatMoney(product.totalCents)}</td>
    </tr>
  `).join('');

  return documentShell('Rapport comptable', `
    <h1>Rapport comptable</h1>
    <p class="muted">Genere par Quartier Caisse le ${escapeHtml(new Date().toLocaleString('fr-FR'))}</p>
    <h2>Synthese du jour</h2>
    <table class="totals">
      <tr><td>Chiffre d'affaires</td><td class="right">${formatMoney(stats.todayRevenueCents)}</td></tr>
      <tr><td>Ventes</td><td class="right">${stats.todaySaleCount}</td></tr>
      <tr><td>Panier moyen</td><td class="right">${formatMoney(stats.averageBasketCents)}</td></tr>
      <tr><td>Catalogue</td><td class="right">${stats.productCount} produits</td></tr>
    </table>
    <h2>Meilleures ventes</h2>
    <table>
      <thead><tr><th>Produit</th><th class="right">Quantite</th><th class="right">CA</th></tr></thead>
      <tbody>${top || '<tr><td colspan="3">Aucune vente.</td></tr>'}</tbody>
    </table>
    <h2>Historique recent</h2>
    <table>
      <thead><tr><th>Ticket</th><th>Date</th><th>Paiement</th><th class="right">Articles</th><th class="right">Total</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="5">Aucune vente.</td></tr>'}</tbody>
    </table>
  `);
}

async function writePdf(html, outputPath) {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    const pdf = await win.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: {
        marginType: 'custom',
        top: 0.4,
        bottom: 0.4,
        left: 0.4,
        right: 0.4
      }
    });
    fs.writeFileSync(outputPath, pdf);
  } finally {
    win.destroy();
  }
}

module.exports = {
  buildSalesCsv,
  buildProductsCsv,
  receiptHtml,
  reportHtml,
  writePdf
};
