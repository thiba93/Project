const { contextBridge, ipcRenderer } = require('electron');

function invoke(channel, payload) {
  return ipcRenderer.invoke(channel, payload);
}

contextBridge.exposeInMainWorld('cashier', {
  bootstrap: () => invoke('app:bootstrap'),

  updateSettings: (patch) => invoke('settings:update', patch),

  listProducts: (params) => invoke('products:list', params),
  getProductByBarcode: (barcode) => invoke('products:get-by-barcode', barcode),
  lookupOpenFoodFacts: (barcode) => invoke('products:lookup-openfoodfacts', barcode),
  createProduct: (payload) => invoke('products:create', payload),
  updateProduct: (payload) => invoke('products:update', payload),
  deleteProduct: (id) => invoke('products:delete', id),

  createSale: (payload) => invoke('sales:create', payload),
  listSales: (params) => invoke('sales:list', params),
  getSale: (id) => invoke('sales:get', id),

  confirm: (options) => invoke('dialog:confirm', options),
  notify: (payload) => invoke('system:notify', payload),

  exportSalesCsv: (params) => invoke('exports:sales-csv', params),
  exportProductsCsv: (params) => invoke('exports:products-csv', params),
  exportReceiptPdf: (saleId) => invoke('exports:receipt-pdf', saleId),
  exportReportPdf: (params) => invoke('exports:report-pdf', params),

  backupCreate: () => invoke('backup:create'),
  backupRestore: () => invoke('backup:restore'),

  onCommand: (callback) => {
    const listener = (_event, message) => callback(message);
    ipcRenderer.on('app:command', listener);
    return () => ipcRenderer.removeListener('app:command', listener);
  }
});
