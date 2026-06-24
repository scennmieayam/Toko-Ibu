import * as SQLite from 'expo-sqlite';
import { initialProducts } from '../data/dummyData';

export const db = SQLite.openDatabaseSync('tokoibu.db');

export const DEFAULT_STORE_PROFILE = {
  name: 'TOKO IBU',
  businessType: 'GROSIR SEMBAKO DAN BERAS',
  address: 'Perumahan Permata Candi Permai - Kota Wongsorejo',
  photoUri: '',
};

const toProduct = (row) => ({
  id: row.id,
  namaBarang: row.namaBarang,
  hargaBeli: Number(row.hargaBeli) || 0,
  hargaJual: Number(row.hargaJual) || 0,
  harga: Number(row.hargaJual) || 0,
  sisaStok: Number(row.sisaStok) || 0,
  kategori: row.kategori || 'Lainnya',
  gambar: row.gambar,
});

const estimateHargaBeli = (hargaJual) => Math.max(Math.round((Number(hargaJual) || 0) * 0.8), 0);

const ensureColumn = async (tableName, columnName, columnDefinition) => {
  const columns = await db.getAllAsync(`PRAGMA table_info(${tableName});`);
  const hasColumn = columns.some((column) => column.name === columnName);

  if (!hasColumn) {
    await db.execAsync(`ALTER TABLE ${tableName} ADD COLUMN ${columnDefinition};`);
  }
};

export const initDatabase = async () => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY NOT NULL,
      namaBarang TEXT NOT NULL,
      hargaBeli INTEGER NOT NULL DEFAULT 0,
      hargaJual INTEGER NOT NULL DEFAULT 0,
      sisaStok INTEGER NOT NULL DEFAULT 0,
      kategori TEXT DEFAULT 'Lainnya',
      gambar TEXT
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      totalItem INTEGER NOT NULL DEFAULT 0,
      totalHarga INTEGER NOT NULL DEFAULT 0,
      totalModal INTEGER NOT NULL DEFAULT 0,
      totalLaba INTEGER NOT NULL DEFAULT 0,
      uangBayar INTEGER NOT NULL DEFAULT 0,
      kembalian INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transaction_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transactionId TEXT NOT NULL,
      productId TEXT,
      namaBarang TEXT NOT NULL,
      hargaBeli INTEGER NOT NULL DEFAULT 0,
      hargaJual INTEGER NOT NULL DEFAULT 0,
      qty INTEGER NOT NULL DEFAULT 0,
      subtotal INTEGER NOT NULL DEFAULT 0,
      laba INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (transactionId) REFERENCES transactions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS restock_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId TEXT NOT NULL,
      productName TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT
    );
  `);

  await ensureColumn('products', 'kategori', "kategori TEXT DEFAULT 'Lainnya'");
  await initStoreProfileDefaults();

  // Hapus barang uji coba bawaan jika masih ada di database lokal
  await db.runAsync("DELETE FROM products WHERE id IN ('1', '2', '3', '4', '5');");
  await db.runAsync("DELETE FROM restock_items WHERE productId IN ('1', '2', '3', '4', '5');");

  const productCount = await db.getFirstAsync('SELECT COUNT(*) AS count FROM products;');
  if ((productCount?.count || 0) === 0) {
    for (const product of initialProducts) {
      await upsertProduct({
        ...product,
        hargaBeli: product.hargaBeli ?? estimateHargaBeli(product.harga),
        hargaJual: product.hargaJual ?? product.harga,
        kategori: product.kategori || 'Lainnya',
      });
    }
  }
};

export const initStoreProfileDefaults = async () => {
  const defaults = {
    store_name: DEFAULT_STORE_PROFILE.name,
    store_business_type: DEFAULT_STORE_PROFILE.businessType,
    store_address: DEFAULT_STORE_PROFILE.address,
    store_photo_uri: DEFAULT_STORE_PROFILE.photoUri,
  };

  for (const [key, value] of Object.entries(defaults)) {
    const existing = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?;', [key]);
    if (!existing) {
      await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?);', [key, value]);
    }
  }
};

export const getStoreProfile = async () => {
  await initDatabase();
  const rows = await db.getAllAsync(
    "SELECT key, value FROM settings WHERE key IN ('store_name', 'store_business_type', 'store_address', 'store_photo_uri');"
  );
  const profile = rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});

  return {
    name: profile.store_name?.trim() || DEFAULT_STORE_PROFILE.name,
    businessType: profile.store_business_type?.trim() || DEFAULT_STORE_PROFILE.businessType,
    address: profile.store_address?.trim() || DEFAULT_STORE_PROFILE.address,
    photoUri: profile.store_photo_uri?.trim() || DEFAULT_STORE_PROFILE.photoUri,
  };
};

export const saveStoreProfile = async (profile) => {
  await initDatabase();
  const cleanProfile = {
    store_name: profile.name?.trim() || DEFAULT_STORE_PROFILE.name,
    store_business_type: profile.businessType?.trim() || DEFAULT_STORE_PROFILE.businessType,
    store_address: profile.address?.trim() || DEFAULT_STORE_PROFILE.address,
    store_photo_uri: profile.photoUri?.trim() || DEFAULT_STORE_PROFILE.photoUri,
  };

  await db.withTransactionAsync(async () => {
    for (const [key, value] of Object.entries(cleanProfile)) {
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);',
        [key, value]
      );
    }
  });
};

export const isOnboardingCompleted = async () => {
  await initDatabase();
  const row = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?;', ['onboarding_completed']);
  return row?.value === '1';
};

export const setOnboardingCompleted = async () => {
  await initDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);',
    ['onboarding_completed', '1']
  );
};

export const loadProducts = async () => {
  await initDatabase();
  const rows = await db.getAllAsync('SELECT * FROM products ORDER BY namaBarang ASC;');
  return rows.map(toProduct);
};

export const searchProducts = async (keyword) => {
  await initDatabase();
  const cleanKeyword = `%${keyword.trim().toLowerCase()}%`;
  const rows = await db.getAllAsync(
    'SELECT * FROM products WHERE LOWER(namaBarang) LIKE ? ORDER BY namaBarang ASC;',
    [cleanKeyword]
  );
  return rows.map(toProduct);
};

export const upsertProduct = async (product) => {
  await db.runAsync(
    `INSERT OR REPLACE INTO products
      (id, namaBarang, hargaBeli, hargaJual, sisaStok, kategori, gambar)
      VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [
      product.id,
      product.namaBarang,
      Number(product.hargaBeli) || 0,
      Number(product.hargaJual ?? product.harga) || 0,
      Number(product.sisaStok) || 0,
      product.kategori || 'Lainnya',
      product.gambar || '',
    ]
  );
};


export const deleteProduct = async (productId) => {
  await initDatabase();
  await db.runAsync('DELETE FROM products WHERE id = ?;', [productId]);
};

const loadTransactionItems = async (transactionId) => {
  const rows = await db.getAllAsync(
    'SELECT * FROM transaction_items WHERE transactionId = ? ORDER BY id ASC;',
    [transactionId]
  );

  return rows.map((item) => ({
    id: item.productId || item.id.toString(),
    productId: item.productId,
    namaBarang: item.namaBarang,
    hargaBeli: Number(item.hargaBeli) || 0,
    hargaJual: Number(item.hargaJual) || 0,
    harga: Number(item.hargaJual) || 0,
    qty: Number(item.qty) || 0,
    subtotal: Number(item.subtotal) || 0,
    laba: Number(item.laba) || 0,
  }));
};

export const loadHistory = async () => {
  await initDatabase();
  const transactions = await db.getAllAsync('SELECT * FROM transactions ORDER BY date DESC;');
  const result = [];

  for (const transaction of transactions) {
    const items = await loadTransactionItems(transaction.id);
    result.push({
      id: transaction.id,
      date: transaction.date,
      items,
      totalItem: Number(transaction.totalItem) || 0,
      totalHarga: Number(transaction.totalHarga) || 0,
      totalModal: Number(transaction.totalModal) || 0,
      totalLaba: Number(transaction.totalLaba) || 0,
      uangBayar: Number(transaction.uangBayar) || 0,
      kembalian: Number(transaction.kembalian) || 0,
    });
  }

  return result;
};

export const saveHistory = async (history) => {
  await initDatabase();
  if (history.length === 0) {
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM transaction_items;');
      await db.runAsync('DELETE FROM transactions;');
    });
  }
};

export const createTransaction = async (cart, uangBayar) => {
  await initDatabase();

  const id = Date.now().toString();
  const date = new Date().toISOString();
  const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalHarga = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalModal = cart.reduce((sum, item) => sum + (Number(item.hargaBeli) || 0) * item.qty, 0);
  const totalLaba = totalHarga - totalModal;
  const kembalian = uangBayar - totalHarga;

  const transaction = {
    id,
    date,
    items: cart.map((item) => {
      const hargaBeli = Number(item.hargaBeli) || 0;
      const hargaJual = Number(item.hargaJual ?? item.harga) || 0;
      const subtotal = hargaJual * item.qty;
      return {
        id: item.id,
        productId: item.id,
        namaBarang: item.namaBarang,
        hargaBeli,
        hargaJual,
        harga: hargaJual,
        qty: item.qty,
        subtotal,
        laba: (hargaJual - hargaBeli) * item.qty,
      };
    }),
    totalItem,
    totalHarga,
    totalModal,
    totalLaba,
    uangBayar,
    kembalian,
  };

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO transactions
        (id, date, totalItem, totalHarga, totalModal, totalLaba, uangBayar, kembalian)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [id, date, totalItem, totalHarga, totalModal, totalLaba, uangBayar, kembalian]
    );

    for (const item of transaction.items) {
      await db.runAsync(
        'UPDATE products SET sisaStok = sisaStok - ? WHERE id = ?;',
        [item.qty, item.productId]
      );
      await db.runAsync(
        `INSERT INTO transaction_items
          (transactionId, productId, namaBarang, hargaBeli, hargaJual, qty, subtotal, laba)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          item.productId,
          item.namaBarang,
          item.hargaBeli,
          item.hargaJual,
          item.qty,
          item.subtotal,
          item.laba,
        ]
      );
    }
  });

  return transaction;
};

export const getSalesReport = async () => {
  const history = await loadHistory();
  const today = new Date().toLocaleDateString('id-ID');
  const todayTransactions = history.filter(
    (transaction) => new Date(transaction.date).toLocaleDateString('id-ID') === today
  );

  return {
    today: summarizeTransactions(todayTransactions),
    all: summarizeTransactions(history),
  };
};

export const getMonthlySalesReport = async (month, year) => {
  const history = await loadHistory();
  const monthlyTransactions = history.filter((transaction) => {
    const date = new Date(transaction.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  return summarizeTransactions(monthlyTransactions);
};

const summarizeTransactions = (transactions) => {
  const productMap = {};

  const summary = transactions.reduce(
    (acc, transaction) => {
      acc.totalTransaksi += 1;
      acc.totalItem += transaction.totalItem;
      acc.omzet += transaction.totalHarga;
      acc.modal += transaction.totalModal;
      acc.laba += transaction.totalLaba;

      transaction.items.forEach((item) => {
        if (!productMap[item.namaBarang]) {
          productMap[item.namaBarang] = {
            namaBarang: item.namaBarang,
            qty: 0,
            omzet: 0,
            laba: 0,
          };
        }
        productMap[item.namaBarang].qty += item.qty;
        productMap[item.namaBarang].omzet += item.subtotal;
        productMap[item.namaBarang].laba += item.laba;
      });

      return acc;
    },
    {
      totalTransaksi: 0,
      totalItem: 0,
      omzet: 0,
      modal: 0,
      laba: 0,
      products: [],
      topByQty: null,
      topByOmzet: null,
      topByLaba: null,
    }
  );

  summary.products = Object.values(productMap).sort((a, b) => b.qty - a.qty);
  summary.topByQty = summary.products[0] || null;
  summary.topByOmzet = [...summary.products].sort((a, b) => b.omzet - a.omzet)[0] || null;
  summary.topByLaba = [...summary.products].sort((a, b) => b.laba - a.laba)[0] || null;
  return summary;
};

export const getRestockItems = async () => {
  await initDatabase();
  return db.getAllAsync(`
    SELECT
      restock_items.*,
      products.sisaStok,
      products.hargaBeli,
      products.hargaJual,
      products.gambar,
      products.kategori
    FROM restock_items
    LEFT JOIN products ON products.id = restock_items.productId
    ORDER BY completed ASC, id DESC;
  `);
};

export const addRestockItem = async (product, qty) => {
  await initDatabase();
  const cleanQty = Math.max(Number(qty) || 1, 1);
  await db.runAsync(
    `INSERT INTO restock_items (productId, productName, qty, completed, created_at)
      VALUES (?, ?, ?, 0, ?);`,
    [product.id, product.namaBarang, cleanQty, new Date().toISOString()]
  );
};

export const updateRestockQty = async (id, qty) => {
  await initDatabase();
  const cleanQty = Math.max(Number(qty) || 1, 1);
  await db.runAsync('UPDATE restock_items SET qty = ? WHERE id = ?;', [cleanQty, id]);
};

export const completeRestockItem = async (id) => {
  await initDatabase();
  const item = await db.getFirstAsync('SELECT * FROM restock_items WHERE id = ?;', [id]);
  if (!item) {
    throw new Error('Item belanja tidak ditemukan.');
  }

  if (Number(item.completed) === 1) return;

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE products SET sisaStok = sisaStok + ? WHERE id = ?;',
      [Number(item.qty) || 1, item.productId]
    );
    await db.runAsync('UPDATE restock_items SET completed = 1 WHERE id = ?;', [id]);
  });
};

export const deleteRestockItem = async (id) => {
  await initDatabase();
  await db.runAsync('DELETE FROM restock_items WHERE id = ?;', [id]);
};
