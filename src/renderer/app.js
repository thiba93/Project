(function () {
  const api = window.cashier;
  const $ = (id) => document.getElementById(id);

  const state = {
    settings: { language: 'fr', theme: 'light', closeToTray: false },
    products: [],
    sales: [],
    stats: null,
    cart: [],
    selectedSale: null,
    currentView: 'dashboard',
    productFormSource: 'local'
  };

  const i18n = {
    fr: {
      brandSubtitle: 'Epicerie de quartier',
      appType: 'Application desktop Electron',
      navDashboard: 'Tableau',
      navProducts: 'Produits',
      navCheckout: 'Encaisser',
      navSales: 'Ventes',
      navSettings: 'Reglages',
      statusReady: 'Pret hors-ligne',
      quickSale: 'Nouvelle vente',
      dashboardTitle: 'Tableau de bord',
      productsTitle: 'Produits',
      checkoutTitle: 'Encaissement',
      salesTitle: 'Ventes',
      settingsTitle: 'Reglages',
      metricRevenue: "CA aujourd'hui",
      metricSales: 'Ventes',
      metricSalesHelp: "tickets aujourd'hui",
      metricBasket: 'Panier moyen',
      metricBasketHelp: 'TTC',
      metricCatalog: 'Catalogue',
      metricCatalogHelp: 'produits locaux',
      topProducts: 'Meilleures ventes',
      lowStock: 'Stock a surveiller',
      productFormTitle: 'Fiche produit',
      productFormHelp: 'OpenFoodFacts pre-remplit les infos, le prix reste celui du magasin.',
      reset: 'Reset',
      barcode: 'Code-barres',
      lookup: 'Chercher',
      name: 'Nom',
      brand: 'Marque',
      category: 'Categorie',
      price: 'Prix TTC',
      tax: 'TVA %',
      stock: 'Stock',
      imageUrl: 'Image URL',
      saveProduct: 'Enregistrer le produit',
      catalogTitle: 'Catalogue',
      exportCsv: 'Export CSV',
      exportPdf: 'Export PDF',
      searchProduct: 'Rechercher un produit',
      addToCart: 'Ajouter au panier',
      checkoutHelp: 'Le catalogue local reste disponible sans Internet.',
      scanBarcode: 'Scanner / saisir un code-barres',
      add: 'Ajouter',
      searchCatalog: 'Rechercher dans le catalogue',
      currentTicket: 'Ticket en cours',
      clear: 'Vider',
      product: 'Produit',
      qty: 'Qte',
      total: 'Total',
      subtotal: 'HT',
      vat: 'TVA',
      totalTtc: 'TTC',
      payment: 'Paiement',
      paymentCash: 'Especes',
      paymentCard: 'Carte',
      paymentOther: 'Autre',
      note: 'Note',
      validateSale: 'Valider la vente',
      salesHistory: 'Historique',
      salesHistoryHelp: 'Tickets et exports comptables.',
      searchTicket: 'Ticket ou paiement',
      ticketDetail: 'Detail du ticket',
      selectTicket: 'Selectionnez une vente.',
      ticketPdf: 'Ticket PDF',
      noTicketSelected: 'Aucun ticket selectionne.',
      preferences: 'Preferences',
      preferencesHelp: 'Ces choix sont conserves au prochain demarrage.',
      language: 'Langue',
      theme: 'Theme',
      themeLight: 'Clair',
      themeDark: 'Sombre',
      closeToTray: 'Fermer vers le tray',
      backupTitle: 'Sauvegarde',
      backupHelp: 'Copie ou restaure la base SQLite locale.',
      backupCreate: 'Creer une sauvegarde',
      backupRestore: 'Restaurer une sauvegarde',
      emptyTopProducts: 'Aucune vente pour le moment.',
      emptyLowStock: 'Aucun stock bas.',
      edit: 'Modifier',
      delete: 'Supprimer',
      saved: 'Produit enregistre.',
      deleted: 'Produit supprime.',
      productFoundLocal: 'Produit deja dans le catalogue local.',
      productFoundOff: 'Produit trouve sur OpenFoodFacts. Completez le prix magasin.',
      productNotFound: 'Produit introuvable. Vous pouvez le saisir manuellement.',
      networkError: 'OpenFoodFacts indisponible. Saisie manuelle possible.',
      cartEmpty: 'Le panier est vide.',
      productAdded: 'Produit ajoute au panier.',
      productUnknown: 'Produit absent du catalogue local.',
      stockLimit: 'Stock insuffisant.',
      saleCreated: 'Vente validee.',
      exportDone: 'Export termine.',
      backupDone: 'Sauvegarde terminee.',
      restoreDone: 'Sauvegarde restauree.',
      confirmDeleteTitle: 'Supprimer le produit',
      confirmDeleteMessage: 'Ce produit sera retire du catalogue.',
      cancel: 'Annuler',
      confirm: 'Confirmer'
    },
    en: {
      brandSubtitle: 'Neighborhood grocery',
      appType: 'Electron desktop app',
      navDashboard: 'Dashboard',
      navProducts: 'Products',
      navCheckout: 'Checkout',
      navSales: 'Sales',
      navSettings: 'Settings',
      statusReady: 'Offline ready',
      quickSale: 'New sale',
      dashboardTitle: 'Dashboard',
      productsTitle: 'Products',
      checkoutTitle: 'Checkout',
      salesTitle: 'Sales',
      settingsTitle: 'Settings',
      metricRevenue: 'Revenue today',
      metricSales: 'Sales',
      metricSalesHelp: 'tickets today',
      metricBasket: 'Average basket',
      metricBasketHelp: 'incl. VAT',
      metricCatalog: 'Catalog',
      metricCatalogHelp: 'local products',
      topProducts: 'Top products',
      lowStock: 'Low stock',
      productFormTitle: 'Product sheet',
      productFormHelp: 'OpenFoodFacts pre-fills product info; shop price remains manual.',
      reset: 'Reset',
      barcode: 'Barcode',
      lookup: 'Lookup',
      name: 'Name',
      brand: 'Brand',
      category: 'Category',
      price: 'Price incl. VAT',
      tax: 'VAT %',
      stock: 'Stock',
      imageUrl: 'Image URL',
      saveProduct: 'Save product',
      catalogTitle: 'Catalog',
      exportCsv: 'CSV export',
      exportPdf: 'PDF export',
      searchProduct: 'Search a product',
      addToCart: 'Add to cart',
      checkoutHelp: 'The local catalog remains available without Internet.',
      scanBarcode: 'Scan / enter barcode',
      add: 'Add',
      searchCatalog: 'Search catalog',
      currentTicket: 'Current ticket',
      clear: 'Clear',
      product: 'Product',
      qty: 'Qty',
      total: 'Total',
      subtotal: 'Net',
      vat: 'VAT',
      totalTtc: 'Gross',
      payment: 'Payment',
      paymentCash: 'Cash',
      paymentCard: 'Card',
      paymentOther: 'Other',
      note: 'Note',
      validateSale: 'Validate sale',
      salesHistory: 'History',
      salesHistoryHelp: 'Tickets and accounting exports.',
      searchTicket: 'Ticket or payment',
      ticketDetail: 'Ticket detail',
      selectTicket: 'Select a sale.',
      ticketPdf: 'Ticket PDF',
      noTicketSelected: 'No ticket selected.',
      preferences: 'Preferences',
      preferencesHelp: 'These choices are kept for the next launch.',
      language: 'Language',
      theme: 'Theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      closeToTray: 'Close to tray',
      backupTitle: 'Backup',
      backupHelp: 'Copy or restore the local SQLite database.',
      backupCreate: 'Create backup',
      backupRestore: 'Restore backup',
      emptyTopProducts: 'No sale yet.',
      emptyLowStock: 'No low stock.',
      edit: 'Edit',
      delete: 'Delete',
      saved: 'Product saved.',
      deleted: 'Product deleted.',
      productFoundLocal: 'Product already exists in local catalog.',
      productFoundOff: 'Product found on OpenFoodFacts. Complete the shop price.',
      productNotFound: 'Product not found. You can enter it manually.',
      networkError: 'OpenFoodFacts unavailable. Manual entry is possible.',
      cartEmpty: 'Cart is empty.',
      productAdded: 'Product added to cart.',
      productUnknown: 'Product is missing from local catalog.',
      stockLimit: 'Not enough stock.',
      saleCreated: 'Sale validated.',
      exportDone: 'Export completed.',
      backupDone: 'Backup completed.',
      restoreDone: 'Backup restored.',
      confirmDeleteTitle: 'Delete product',
      confirmDeleteMessage: 'This product will be removed from the catalog.',
      cancel: 'Cancel',
      confirm: 'Confirm'
    }
  };

  function t(key) {
    const dict = i18n[state.settings.language] || i18n.fr;
    return dict[key] || i18n.fr[key] || key;
  }

  function locale() {
    return state.settings.language === 'en' ? 'en-US' : 'fr-FR';
  }

  function money(cents) {
    return new Intl.NumberFormat(locale(), {
      style: 'currency',
      currency: 'EUR'
    }).format(Number(cents || 0) / 100);
  }

  function priceInput(cents) {
    return (Number(cents || 0) / 100).toFixed(2).replace('.', ',');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function debounce(fn, delay = 250) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function showError(error) {
    showToast(error?.message || String(error));
  }

  function translate() {
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });

    const titleKey = `${state.currentView}Title`;
    $('viewTitle').textContent = t(titleKey);
    $('themeButton').textContent = state.settings.theme === 'dark' ? t('themeLight') : t('themeDark');
  }

  function applySettings() {
    document.body.classList.toggle('dark', state.settings.theme === 'dark');
    document.documentElement.lang = state.settings.language;
    $('languageSelect').value = state.settings.language;
    $('settingsLanguage').value = state.settings.language;
    $('settingsTheme').value = state.settings.theme;
    $('closeToTray').checked = Boolean(state.settings.closeToTray);
    translate();
  }

  async function persistSettings(patch) {
    const response = await api.updateSettings(patch);
    state.settings = response.settings;
    applySettings();
  }

  function switchView(view) {
    state.currentView = view;
    document.querySelectorAll('.view').forEach((element) => {
      element.classList.toggle('active', element.id === `view-${view}`);
    });
    document.querySelectorAll('.nav-item').forEach((button) => {
      button.classList.toggle('active', button.dataset.view === view);
    });
    translate();

    if (view === 'checkout') $('saleBarcode').focus();
    if (view === 'products') $('productSearch').focus();
  }

  function calculateCartTotals() {
    return state.cart.reduce((totals, item) => {
      const lineTotal = Math.round(item.unitPriceCents * item.quantity);
      const tax = item.taxRate > 0 ? Math.round(lineTotal * (item.taxRate / (100 + item.taxRate))) : 0;
      totals.totalCents += lineTotal;
      totals.taxCents += tax;
      totals.subtotalCents += lineTotal - tax;
      return totals;
    }, { subtotalCents: 0, taxCents: 0, totalCents: 0 });
  }

  function stockText(product) {
    return product.stockQuantity === null || product.stockQuantity === undefined
      ? '-'
      : String(product.stockQuantity);
  }

  function renderDashboard() {
    const stats = state.stats || {};
    $('todayRevenue').textContent = money(stats.todayRevenueCents);
    $('todaySales').textContent = String(stats.todaySaleCount || 0);
    $('averageBasket').textContent = money(stats.averageBasketCents);
    $('productCount').textContent = String(stats.productCount || state.products.length || 0);

    const delta = Number(stats.revenueDeltaCents || 0);
    $('revenueDelta').textContent = `${delta >= 0 ? '+' : ''}${money(delta)}`;
    $('revenueDelta').style.color = delta >= 0 ? 'var(--success)' : 'var(--danger)';

    const top = $('topProductsList');
    top.innerHTML = '';
    if (!stats.topProducts || stats.topProducts.length === 0) {
      top.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyTopProducts'))}</div>`;
    } else {
      stats.topProducts.forEach((product) => {
        top.insertAdjacentHTML('beforeend', `
          <div class="list-row">
            <strong>${escapeHtml(product.name)}</strong>
            <span class="muted">${product.quantity} · ${money(product.totalCents)}</span>
          </div>
        `);
      });
    }

    const low = $('lowStockList');
    low.innerHTML = '';
    if (!stats.lowStock || stats.lowStock.length === 0) {
      low.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyLowStock'))}</div>`;
    } else {
      stats.lowStock.forEach((product) => {
        low.insertAdjacentHTML('beforeend', `
          <div class="list-row">
            <strong>${escapeHtml(product.name)}</strong>
            <span class="muted">${escapeHtml(product.barcode || '')} · ${escapeHtml(t('stock'))}: ${stockText(product)}</span>
          </div>
        `);
      });
    }
  }

  function renderProducts() {
    const body = $('productsTableBody');
    body.innerHTML = '';
    $('catalogCount').textContent = `${state.products.length} ${state.products.length > 1 ? 'produits' : 'produit'}`;

    if (state.products.length === 0) {
      body.innerHTML = `<tr><td colspan="5" class="muted">${escapeHtml(t('productNotFound'))}</td></tr>`;
      return;
    }

    state.products.forEach((product) => {
      body.insertAdjacentHTML('beforeend', `
        <tr>
          <td>
            <strong>${escapeHtml(product.name)}</strong>
            <div class="muted">${escapeHtml([product.brand, product.category].filter(Boolean).join(' · '))}</div>
          </td>
          <td>${escapeHtml(product.barcode || '-')}</td>
          <td class="price-cell">${money(product.priceCents)}</td>
          <td>${escapeHtml(stockText(product))}</td>
          <td>
            <div class="row-actions">
              <button class="small-button" type="button" data-action="edit-product" data-id="${product.id}">${escapeHtml(t('edit'))}</button>
              <button class="small-button danger" type="button" data-action="delete-product" data-id="${product.id}">${escapeHtml(t('delete'))}</button>
            </div>
          </td>
        </tr>
      `);
    });
  }

  function renderQuickProducts() {
    const term = $('saleSearch').value.trim().toLowerCase();
    const host = $('quickProducts');
    const products = state.products
      .filter((product) => {
        if (!term) return true;
        return [product.name, product.barcode, product.brand, product.category]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      })
      .slice(0, 30);

    host.innerHTML = '';

    if (products.length === 0) {
      host.innerHTML = `<div class="empty-state">${escapeHtml(t('productUnknown'))}</div>`;
      return;
    }

    products.forEach((product) => {
      host.insertAdjacentHTML('beforeend', `
        <div class="quick-product">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <div class="muted">${escapeHtml(product.barcode || product.category || '')} · ${money(product.priceCents)}</div>
          </div>
          <button class="small-button" type="button" data-action="add-product" data-id="${product.id}">${escapeHtml(t('add'))}</button>
        </div>
      `);
    });
  }

  function renderCart() {
    const body = $('cartBody');
    body.innerHTML = '';

    if (state.cart.length === 0) {
      body.innerHTML = `<tr><td colspan="5" class="muted">${escapeHtml(t('cartEmpty'))}</td></tr>`;
    } else {
      state.cart.forEach((item) => {
        const lineTotal = Math.round(item.unitPriceCents * item.quantity);
        body.insertAdjacentHTML('beforeend', `
          <tr>
            <td>
              <strong>${escapeHtml(item.name)}</strong>
              <div class="muted">${escapeHtml(item.barcode || '')}</div>
            </td>
            <td><input class="qty-input" type="number" min="0.001" step="0.001" value="${item.quantity}" data-action="change-qty" data-id="${item.productId}"></td>
            <td class="price-cell">${money(item.unitPriceCents)}</td>
            <td class="price-cell">${money(lineTotal)}</td>
            <td><button class="small-button danger" type="button" data-action="remove-cart" data-id="${item.productId}">${escapeHtml(t('delete'))}</button></td>
          </tr>
        `);
      });
    }

    const totals = calculateCartTotals();
    $('cartSubtotal').textContent = money(totals.subtotalCents);
    $('cartTax').textContent = money(totals.taxCents);
    $('cartTotal').textContent = money(totals.totalCents);
    $('cartCount').textContent = `${state.cart.length} ${state.cart.length > 1 ? 'articles' : 'article'}`;
    $('validateSaleButton').disabled = state.cart.length === 0;
  }

  function paymentLabel(method) {
    return {
      cash: t('paymentCash'),
      card: t('paymentCard'),
      other: t('paymentOther')
    }[method] || method;
  }

  function renderSales() {
    const host = $('salesList');
    host.innerHTML = '';

    if (state.sales.length === 0) {
      host.innerHTML = `<div class="empty-state">${escapeHtml(t('noTicketSelected'))}</div>`;
      return;
    }

    state.sales.forEach((sale) => {
      host.insertAdjacentHTML('beforeend', `
        <div class="ticket-item ${state.selectedSale?.id === sale.id ? 'active' : ''}" data-action="select-sale" data-id="${sale.id}">
          <strong>${escapeHtml(sale.ticketNumber)} · ${money(sale.totalCents)}</strong>
          <span class="muted">${escapeHtml(sale.soldAt)} · ${escapeHtml(paymentLabel(sale.paymentMethod))} · ${sale.itemCount} ${escapeHtml(t('product'))}</span>
        </div>
      `);
    });
  }

  function renderSaleDetail() {
    const host = $('saleDetail');
    const button = $('exportReceiptButton');

    if (!state.selectedSale) {
      host.className = 'sale-detail empty-state';
      host.textContent = t('noTicketSelected');
      button.disabled = true;
      $('selectedTicketHelp').textContent = t('selectTicket');
      return;
    }

    const sale = state.selectedSale;
    button.disabled = false;
    $('selectedTicketHelp').textContent = `${sale.ticketNumber} · ${sale.soldAt}`;
    host.className = 'sale-detail';

    const rows = sale.items.map((item) => `
      <tr>
        <td>${escapeHtml(item.productName)}<div class="muted">${escapeHtml(item.productBarcode || '')}</div></td>
        <td class="number-cell">${item.quantity}</td>
        <td class="price-cell">${money(item.unitPriceCents)}</td>
        <td class="price-cell">${money(item.lineTotalCents)}</td>
      </tr>
    `).join('');

    host.innerHTML = `
      <div class="badge">${escapeHtml(paymentLabel(sale.paymentMethod))}</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${escapeHtml(t('product'))}</th><th>${escapeHtml(t('qty'))}</th><th>${escapeHtml(t('price'))}</th><th>${escapeHtml(t('total'))}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="totals-box">
        <div><span>${escapeHtml(t('subtotal'))}</span><strong>${money(sale.subtotalCents)}</strong></div>
        <div><span>${escapeHtml(t('vat'))}</span><strong>${money(sale.taxCents)}</strong></div>
        <div class="grand-total"><span>${escapeHtml(t('totalTtc'))}</span><strong>${money(sale.totalCents)}</strong></div>
      </div>
    `;
  }

  function renderAll() {
    applySettings();
    renderDashboard();
    renderProducts();
    renderQuickProducts();
    renderCart();
    renderSales();
    renderSaleDetail();
  }

  async function refreshProducts() {
    const response = await api.listProducts({ search: $('productSearch').value });
    state.products = response.products;
    renderProducts();
    renderQuickProducts();
  }

  async function refreshSales() {
    const response = await api.listSales({
      date: $('salesDate').value,
      search: $('salesSearch').value
    });
    state.sales = response.sales;
    renderSales();
  }

  function resetProductForm() {
    $('productId').value = '';
    $('productBarcode').value = '';
    $('productName').value = '';
    $('productBrand').value = '';
    $('productCategory').value = '';
    $('productPrice').value = '';
    $('productTax').value = '5,5';
    $('productStock').value = '';
    $('productImage').value = '';
    $('lookupResult').hidden = true;
    $('lookupResult').textContent = '';
    state.productFormSource = 'local';
  }

  function fillProductForm(product) {
    $('productId').value = product.id || '';
    $('productBarcode').value = product.barcode || '';
    $('productName').value = product.name || '';
    $('productBrand').value = product.brand || '';
    $('productCategory').value = product.category || '';
    $('productPrice').value = product.priceCents !== undefined ? priceInput(product.priceCents) : '';
    $('productTax').value = String(product.taxRate ?? 5.5).replace('.', ',');
    $('productStock').value = product.stockQuantity ?? '';
    $('productImage').value = product.imageUrl || '';
    state.productFormSource = product.source || 'local';
  }

  function productPayload() {
    return {
      id: $('productId').value ? Number($('productId').value) : undefined,
      barcode: $('productBarcode').value,
      name: $('productName').value,
      brand: $('productBrand').value,
      category: $('productCategory').value,
      price: $('productPrice').value,
      taxRate: $('productTax').value,
      stockQuantity: $('productStock').value,
      imageUrl: $('productImage').value,
      source: state.productFormSource
    };
  }

  async function lookupProduct() {
    try {
      const barcode = $('productBarcode').value;
      const result = await api.lookupOpenFoodFacts(barcode);
      const lookupResult = $('lookupResult');
      lookupResult.hidden = false;

      if (result.found && result.local) {
        fillProductForm(result.product);
        lookupResult.textContent = t('productFoundLocal');
        showToast(t('productFoundLocal'));
        return;
      }

      if (result.found) {
        fillProductForm({
          ...result.product,
          priceCents: undefined,
          taxRate: 5.5,
          stockQuantity: ''
        });
        lookupResult.textContent = t('productFoundOff');
        showToast(t('productFoundOff'));
        return;
      }

      lookupResult.textContent = result.offline ? t('networkError') : t('productNotFound');
      showToast(lookupResult.textContent);
    } catch (error) {
      showError(error);
    }
  }

  async function saveProduct(event) {
    event.preventDefault();
    try {
      const payload = productPayload();
      if (payload.id) {
        await api.updateProduct(payload);
      } else {
        await api.createProduct(payload);
      }
      resetProductForm();
      await refreshProducts();
      const bootstrap = await api.bootstrap();
      state.stats = bootstrap.stats;
      renderDashboard();
      showToast(t('saved'));
    } catch (error) {
      showError(error);
    }
  }

  async function deleteProduct(id) {
    const response = await api.confirm({
      title: t('confirmDeleteTitle'),
      message: t('confirmDeleteMessage'),
      buttons: [t('cancel'), t('confirm')]
    });

    if (!response.confirmed) return;

    try {
      await api.deleteProduct(id);
      await refreshProducts();
      const bootstrap = await api.bootstrap();
      state.stats = bootstrap.stats;
      renderDashboard();
      showToast(t('deleted'));
    } catch (error) {
      showError(error);
    }
  }

  function addProductToCart(product) {
    const existing = state.cart.find((item) => item.productId === product.id);
    const nextQuantity = existing ? existing.quantity + 1 : 1;

    if (product.stockQuantity !== null && product.stockQuantity !== undefined && nextQuantity > product.stockQuantity) {
      showToast(t('stockLimit'));
      return;
    }

    if (existing) {
      existing.quantity = nextQuantity;
    } else {
      state.cart.push({
        productId: product.id,
        name: product.name,
        barcode: product.barcode,
        quantity: 1,
        unitPriceCents: product.priceCents,
        taxRate: product.taxRate,
        stockQuantity: product.stockQuantity
      });
    }

    renderCart();
    showToast(t('productAdded'));
  }

  async function addBarcodeToCart() {
    try {
      const barcode = $('saleBarcode').value;
      const response = await api.getProductByBarcode(barcode);
      if (!response.product) {
        showToast(t('productUnknown'));
        return;
      }
      addProductToCart(response.product);
      $('saleBarcode').value = '';
    } catch (error) {
      showError(error);
    }
  }

  function updateCartQuantity(productId, value) {
    const item = state.cart.find((entry) => entry.productId === productId);
    if (!item) return;

    const quantity = Number(String(value).replace(',', '.'));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      renderCart();
      return;
    }

    if (item.stockQuantity !== null && item.stockQuantity !== undefined && quantity > item.stockQuantity) {
      showToast(t('stockLimit'));
      renderCart();
      return;
    }

    item.quantity = Math.round(quantity * 1000) / 1000;
    renderCart();
  }

  async function validateSale() {
    if (state.cart.length === 0) {
      showToast(t('cartEmpty'));
      return;
    }

    try {
      const response = await api.createSale({
        items: state.cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        paymentMethod: $('paymentMethod').value,
        note: $('saleNote').value
      });

      state.cart = [];
      state.products = response.products;
      state.stats = response.stats;
      $('saleNote').value = '';
      await refreshSales();
      state.selectedSale = response.sale;
      renderAll();
      showToast(`${t('saleCreated')} ${response.sale.ticketNumber}`);
    } catch (error) {
      showError(error);
    }
  }

  async function selectSale(id) {
    try {
      const response = await api.getSale(id);
      state.selectedSale = response.sale;
      renderSales();
      renderSaleDetail();
    } catch (error) {
      showError(error);
    }
  }

  async function exportSalesCsv() {
    try {
      const result = await api.exportSalesCsv({
        date: $('salesDate').value,
        search: $('salesSearch').value
      });
      if (!result.canceled) showToast(t('exportDone'));
    } catch (error) {
      showError(error);
    }
  }

  async function exportProductsCsv() {
    try {
      const result = await api.exportProductsCsv({ search: $('productSearch').value });
      if (!result.canceled) showToast(t('exportDone'));
    } catch (error) {
      showError(error);
    }
  }

  async function exportReportPdf() {
    try {
      const result = await api.exportReportPdf({
        date: $('salesDate').value,
        search: $('salesSearch').value
      });
      if (!result.canceled) showToast(t('exportDone'));
    } catch (error) {
      showError(error);
    }
  }

  async function exportReceiptPdf() {
    if (!state.selectedSale) return;
    try {
      const result = await api.exportReceiptPdf(state.selectedSale.id);
      if (!result.canceled) showToast(t('exportDone'));
    } catch (error) {
      showError(error);
    }
  }

  async function backupCreate() {
    try {
      const result = await api.backupCreate();
      if (!result.canceled) showToast(t('backupDone'));
    } catch (error) {
      showError(error);
    }
  }

  async function backupRestore() {
    try {
      const result = await api.backupRestore();
      if (result.canceled) return;
      state.products = result.products;
      state.sales = result.sales;
      state.stats = result.stats;
      state.cart = [];
      state.selectedSale = null;
      renderAll();
      showToast(t('restoreDone'));
    } catch (error) {
      showError(error);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((button) => {
      button.addEventListener('click', () => switchView(button.dataset.view));
    });

    $('quickSaleButton').addEventListener('click', () => switchView('checkout'));
    $('themeButton').addEventListener('click', () => {
      persistSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' }).catch(showError);
    });
    $('languageSelect').addEventListener('change', (event) => {
      persistSettings({ language: event.target.value }).catch(showError);
    });
    $('settingsLanguage').addEventListener('change', (event) => {
      persistSettings({ language: event.target.value }).catch(showError);
    });
    $('settingsTheme').addEventListener('change', (event) => {
      persistSettings({ theme: event.target.value }).catch(showError);
    });
    $('closeToTray').addEventListener('change', (event) => {
      persistSettings({ closeToTray: event.target.checked }).catch(showError);
    });

    $('productForm').addEventListener('submit', saveProduct);
    $('resetProductForm').addEventListener('click', resetProductForm);
    $('lookupButton').addEventListener('click', lookupProduct);
    $('productBarcode').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        lookupProduct();
      }
    });
    $('productSearch').addEventListener('input', debounce(() => refreshProducts().catch(showError), 180));
    $('productsTableBody').addEventListener('click', (event) => {
      const action = event.target.dataset.action;
      const id = Number(event.target.dataset.id);
      if (!action || !id) return;
      const product = state.products.find((entry) => entry.id === id);
      if (action === 'edit-product' && product) {
        fillProductForm(product);
        $('productName').focus();
      }
      if (action === 'delete-product') deleteProduct(id);
    });
    $('exportProductsButton').addEventListener('click', exportProductsCsv);

    $('saleSearch').addEventListener('input', renderQuickProducts);
    $('addBarcodeButton').addEventListener('click', addBarcodeToCart);
    $('saleBarcode').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') addBarcodeToCart();
    });
    $('quickProducts').addEventListener('click', (event) => {
      if (event.target.dataset.action !== 'add-product') return;
      const product = state.products.find((entry) => entry.id === Number(event.target.dataset.id));
      if (product) addProductToCart(product);
    });
    $('cartBody').addEventListener('input', (event) => {
      if (event.target.dataset.action !== 'change-qty') return;
      updateCartQuantity(Number(event.target.dataset.id), event.target.value);
    });
    $('cartBody').addEventListener('click', (event) => {
      if (event.target.dataset.action !== 'remove-cart') return;
      state.cart = state.cart.filter((item) => item.productId !== Number(event.target.dataset.id));
      renderCart();
    });
    $('clearCartButton').addEventListener('click', () => {
      state.cart = [];
      renderCart();
    });
    $('validateSaleButton').addEventListener('click', validateSale);

    $('salesDate').addEventListener('change', () => refreshSales().catch(showError));
    $('salesSearch').addEventListener('input', debounce(() => refreshSales().catch(showError), 180));
    $('salesList').addEventListener('click', (event) => {
      const item = event.target.closest('[data-action="select-sale"]');
      if (item) selectSale(Number(item.dataset.id));
    });
    $('exportSalesButton').addEventListener('click', exportSalesCsv);
    $('exportReportButton').addEventListener('click', exportReportPdf);
    $('exportReceiptButton').addEventListener('click', exportReceiptPdf);

    $('backupButton').addEventListener('click', backupCreate);
    $('restoreButton').addEventListener('click', backupRestore);
  }

  function bindCommands() {
    api.onCommand((message) => {
      const command = message.command;
      if (command === 'new-sale') switchView('checkout');
      if (command === 'new-product') {
        switchView('products');
        resetProductForm();
        $('productBarcode').focus();
      }
      if (command === 'toggle-theme') {
        persistSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' }).catch(showError);
      }
      if (command === 'set-language') {
        persistSettings({ language: message.payload.language }).catch(showError);
      }
      if (command === 'export-sales-csv') exportSalesCsv();
      if (command === 'export-report-pdf') exportReportPdf();
      if (command === 'backup-create') backupCreate();
      if (command === 'backup-restore') backupRestore();
    });
  }

  async function init() {
    try {
      bindEvents();
      bindCommands();
      const bootstrap = await api.bootstrap();
      state.settings = bootstrap.settings;
      state.products = bootstrap.products;
      state.sales = bootstrap.sales;
      state.stats = bootstrap.stats;
      renderAll();
    } catch (error) {
      showError(error);
    }
  }

  init();
})();
