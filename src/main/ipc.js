const fs = require('fs');
const path = require('path');
const { BrowserWindow, Notification, dialog, ipcMain } = require('electron');

const database = require('./database');
const settingsStore = require('./settings-store');
const openFoodFacts = require('./openfoodfacts');
const {
  buildProductsCsv,
  buildSalesCsv,
  receiptHtml,
  reportHtml,
  writePdf
} = require('./exporters');

function parentWindow(event) {
  return BrowserWindow.fromWebContents(event.sender);
}

function defaultName(prefix, extension) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `${prefix}-${stamp}.${extension}`;
}

function notify(title, body) {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
}

function registerIpc() {
  ipcMain.handle('app:bootstrap', async () => ({
    settings: settingsStore.getAll(),
    products: database.listProducts(),
    sales: database.listSales({ date: '' }),
    stats: database.getDashboardStats()
  }));

  ipcMain.handle('settings:update', async (_event, patch) => ({
    settings: settingsStore.update(patch || {})
  }));

  ipcMain.handle('products:list', async (_event, params = {}) => ({
    products: database.listProducts(params)
  }));

  ipcMain.handle('products:get-by-barcode', async (_event, barcode) => ({
    product: database.getProductByBarcode(barcode)
  }));

  ipcMain.handle('products:lookup-openfoodfacts', async (_event, barcode) => {
    const local = database.getProductByBarcode(barcode);
    if (local) {
      return { found: true, local: true, product: local };
    }
    return openFoodFacts.lookupProduct(barcode);
  });

  ipcMain.handle('products:create', async (_event, payload) => ({
    product: database.createProduct(payload)
  }));

  ipcMain.handle('products:update', async (_event, payload) => ({
    product: database.updateProduct(payload.id, payload)
  }));

  ipcMain.handle('products:delete', async (_event, id) => ({
    result: database.deleteProduct(id)
  }));

  ipcMain.handle('sales:create', async (_event, payload) => {
    const sale = database.createSale(payload);
    notify('Vente validee', `${sale.ticketNumber} - ${(sale.totalCents / 100).toFixed(2)} EUR`);
    return {
      sale,
      products: database.listProducts(),
      stats: database.getDashboardStats()
    };
  });

  ipcMain.handle('sales:list', async (_event, params = {}) => ({
    sales: database.listSales(params)
  }));

  ipcMain.handle('sales:get', async (_event, id) => ({
    sale: database.getSale(id)
  }));

  ipcMain.handle('dialog:confirm', async (event, options = {}) => {
    const result = await dialog.showMessageBox(parentWindow(event), {
      type: 'warning',
      buttons: options.buttons || ['Annuler', 'Confirmer'],
      defaultId: 0,
      cancelId: 0,
      title: options.title || 'Confirmation',
      message: options.message || 'Confirmer cette action ?',
      detail: options.detail || ''
    });
    return { confirmed: result.response === 1 };
  });

  ipcMain.handle('exports:sales-csv', async (event, params = {}) => {
    const result = await dialog.showSaveDialog(parentWindow(event), {
      title: 'Exporter les ventes',
      defaultPath: defaultName('ventes', 'csv'),
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    });

    if (result.canceled || !result.filePath) return { canceled: true };
    fs.writeFileSync(result.filePath, buildSalesCsv(database.listSales(params)), 'utf8');
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle('exports:products-csv', async (event, params = {}) => {
    const result = await dialog.showSaveDialog(parentWindow(event), {
      title: 'Exporter le catalogue',
      defaultPath: defaultName('catalogue', 'csv'),
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    });

    if (result.canceled || !result.filePath) return { canceled: true };
    fs.writeFileSync(result.filePath, buildProductsCsv(database.listProducts(params)), 'utf8');
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle('exports:receipt-pdf', async (event, saleId) => {
    const sale = database.getSale(saleId);
    if (!sale) throw new Error('Vente introuvable');

    const result = await dialog.showSaveDialog(parentWindow(event), {
      title: 'Exporter le ticket',
      defaultPath: `${sale.ticketNumber}.pdf`,
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    });

    if (result.canceled || !result.filePath) return { canceled: true };
    await writePdf(receiptHtml(sale), result.filePath);
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle('exports:report-pdf', async (event, params = {}) => {
    const result = await dialog.showSaveDialog(parentWindow(event), {
      title: 'Exporter le rapport PDF',
      defaultPath: defaultName('rapport-caisse', 'pdf'),
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    });

    if (result.canceled || !result.filePath) return { canceled: true };
    await writePdf(reportHtml(database.getDashboardStats(), database.listSales(params)), result.filePath);
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle('backup:create', async (event) => {
    const result = await dialog.showSaveDialog(parentWindow(event), {
      title: 'Sauvegarder les donnees',
      defaultPath: defaultName('quartier-caisse-sauvegarde', 'sqlite'),
      filters: [{ name: 'Base SQLite', extensions: ['sqlite', 'db'] }]
    });

    if (result.canceled || !result.filePath) return { canceled: true };
    return database.backupTo(result.filePath);
  });

  ipcMain.handle('backup:restore', async (event) => {
    const result = await dialog.showOpenDialog(parentWindow(event), {
      title: 'Restaurer une sauvegarde',
      properties: ['openFile'],
      filters: [{ name: 'Base SQLite', extensions: ['sqlite', 'db'] }]
    });

    if (result.canceled || !result.filePaths?.[0]) return { canceled: true };

    const confirm = await dialog.showMessageBox(parentWindow(event), {
      type: 'warning',
      buttons: ['Annuler', 'Restaurer'],
      defaultId: 0,
      cancelId: 0,
      title: 'Restaurer la sauvegarde',
      message: 'La base actuelle sera remplacee.',
      detail: path.basename(result.filePaths[0])
    });

    if (confirm.response !== 1) return { canceled: true };

    database.restoreFrom(result.filePaths[0]);
    notify('Sauvegarde restauree', 'Les donnees locales ont ete rechargees.');
    return {
      ok: true,
      products: database.listProducts(),
      sales: database.listSales(),
      stats: database.getDashboardStats()
    };
  });

  ipcMain.handle('system:notify', async (_event, payload = {}) => {
    notify(payload.title || 'Quartier Caisse', payload.body || '');
    return { ok: true };
  });
}

module.exports = {
  registerIpc
};
