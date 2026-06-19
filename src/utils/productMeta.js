export const LOW_STOCK_LIMIT = 2;

export const PRODUCT_CATEGORIES = ['Semua', 'Beras', 'Minyak', 'Mie', 'Gula', 'Telur', 'Lainnya'];

export const PRODUCT_INPUT_CATEGORIES = PRODUCT_CATEGORIES.filter((category) => category !== 'Semua');

export const getStockStatus = (stock) => {
  const value = Number(stock) || 0;
  if (value <= 0) {
    return {
      key: 'habis',
      label: 'Stok Habis',
      color: '#B91C1C',
      backgroundColor: '#FEE2E2',
      priority: 0,
    };
  }

  if (value <= LOW_STOCK_LIMIT) {
    return {
      key: 'menipis',
      label: 'Stok Menipis',
      color: '#B45309',
      backgroundColor: '#FEF3C7',
      priority: 1,
    };
  }

  return {
    key: 'aman',
    label: `Stok: ${value}`,
    color: '#047857',
    backgroundColor: '#D1FAE5',
    priority: 2,
  };
};

export const sortProductsByStockPriority = (products) => {
  return [...products].sort((a, b) => {
    const stockDiff = getStockStatus(a.sisaStok).priority - getStockStatus(b.sisaStok).priority;
    if (stockDiff !== 0) return stockDiff;
    return a.namaBarang.localeCompare(b.namaBarang);
  });
};
