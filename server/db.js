const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'avanzo.db');
const DATA_DIR = path.join(__dirname, '..', 'data');
const JSON_DB_FILE = path.join(DATA_DIR, 'avanzo_store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbInstance = null;

// Helper to initialize built-in SQLite or JSON database
function initDatabase() {
  try {
    // Try Node.js built-in SQLite (Node 22.5+)
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(DB_FILE);
    console.log('[DB] Connected to native SQLite database: avanzo.db');

    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        original_price REAL,
        wash TEXT,
        fit TEXT,
        tag TEXT,
        badge_style TEXT,
        image_url TEXT NOT NULL,
        images TEXT,
        available_sizes TEXT NOT NULL,
        stock_quantity INTEGER DEFAULT 50,
        rating REAL DEFAULT 4.9,
        details TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        size TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        shipping_address TEXT NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'confirmed',
        items TEXT NOT NULL,
        payment_method TEXT DEFAULT 'UPI',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS wishlist_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS coupons (
        code TEXT PRIMARY KEY,
        discount_type TEXT NOT NULL, -- 'percent' or 'flat'
        discount_value REAL NOT NULL,
        min_order REAL DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS store_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const defaultSiteConfig = {
      marquee_text: '⚡ EXTRA 10% OFF ON ALL PREPAID & UPI ORDERS // FREE EXPRESS SHIPPING ALL OVER INDIA ON ORDERS > ₹1,999 // 🔥 DROP 01 LIVE: 14.5OZ RAW JAPANESE DENIM & 300 GSM TEES // CASH ON DELIVERY (COD) AVAILABLE // 7-DAY HASSLE-FREE SIZE EXCHANGES',
      free_shipping_threshold: '1999',
      vault_status: 'OPEN',
      support_email: 'drop@avanzo.style',
      support_phone: '+91 98765 43210',
      support_hours: 'Mon-Sat 10:00 - 19:00 IST',

      // Theme & Styling Studio
      primary_color: '#E11D2E',
      accent_yellow: '#FFD700',
      font_heading: 'Anybody',
      font_body: 'Hanken Grotesk',
      default_mode: 'light',
      border_style: 'brutalist-2px',

      // Hero Section Studio
      hero_badge: 'DROP 01 ARCHIVES',
      hero_vault_qty: 'LIMITED VAULT QUANTITY',
      hero_title_1: 'ENGINEERED',
      hero_title_2: 'FOR THE',
      hero_title_highlight: 'UNCONVENTIONAL',
      hero_desc: '14.5oz Heavyweight Japanese Denim, 300+ GSM Custom Combed Organic Cotton, and aggressive boxy silhouettes. Designed for effortless stacking, raw movement, and pure street energy.',
      hero_explore_btn: 'EXPLORE THE DROP [ 9 PIECES ]',
      hero_lookbook_btn: 'VIEW LOOKBOOK 📸',
      hero_stat1_num: '14.5 OZ',
      hero_stat1_label: 'Raw Selvedge Denim',
      hero_stat2_num: '300+ GSM',
      hero_stat2_label: 'Combed Cotton Terry',
      hero_stat3_num: '48 HRS',
      hero_stat3_label: 'Fast Dispatch',
      hero_featured_tag: 'FEATURED LOOK',
      hero_featured_name: '"NEW YORK / PARIS" ZIP OVERSHIRT',
      hero_featured_price: '₹1,899',
      hero_featured_mrp: '₹3,499',
      hero_featured_product_id: '4',
      hero_image_url: '/assets/images/shirt-front-model.jpg',

      // Feature Visibility Toggles
      show_marquee: 'true',
      show_hero: 'true',
      show_usps: 'true',
      show_filters: 'true',
      show_lookbook: 'true',
      show_reviews: 'true',
      show_newsletter: 'true',
      show_tracking: 'true',
      show_wishlist: 'true',
      show_sizeguide: 'true',

      // Layout & Media Experience
      product_layout: 'hybrid', // 'swipe', 'grid', 'hybrid'
      card_aspect_ratio: '4/5', // '4/5', '1/1', '3/4'
      enable_hover_swap: 'true',
      grid_columns_desktop: '3',

      // USPs Bar
      usp1_icon: 'local_shipping',
      usp1_title: 'FREE PAN-INDIA DELIVERY',
      usp1_sub: 'On all orders above ₹1,999',
      usp2_icon: 'verified',
      usp2_title: '300+ GSM HEAVY FABRIC',
      usp2_sub: '14.5oz Japanese denim & cotton',
      usp3_icon: 'payments',
      usp3_title: 'COD & INSTANT UPI',
      usp3_sub: 'Extra 10% off on prepaid orders',
      usp4_icon: 'sync_alt',
      usp4_title: '7-DAY EASY EXCHANGES',
      usp4_sub: 'Doorstep size pickup & exchange',

      // Lookbook Section
      lookbook_badge: 'STREET EDITORIAL // TOKYO NIGHTS',
      lookbook_title: 'THE ARCHIVE LOOKBOOK',
      lookbook_desc: 'Captured raw in Tokyo backstreets. Unstructured drapes, extreme stacking over sneakers, and functional hardware.',
      lookbook1_img: '/assets/images/shirt-front-model.jpg',
      lookbook1_title: '"NEW YORK" ZIP OVERSHIRT + VINTAGE DENIM',
      lookbook1_id: '4',
      lookbook2_img: '/assets/images/shirt-back-paris.jpg',
      lookbook2_title: '"PARIS" BACK STATEMENT PRINT',
      lookbook2_id: '4',
      lookbook3_img: '/assets/images/shirt-model-sitting.jpg',
      lookbook3_title: 'SKY BLUE BAGGY SKATER DENIM POOLING',
      lookbook3_id: '2',
      lookbook4_img: '/assets/images/tee-dragon-flame.jpg',
      lookbook4_title: '300 GSM DRAGON FLAME CONTRAST TEE',
      lookbook4_id: '5',

      // Customer Reviews
      reviews_badge: '4.9/5 RATED BY 480+ CUSTOMERS',
      reviews_heading: 'AUTHENTICATED STREET REPUTATION',
      review1_quote: 'The weight of this Japanese denim is insane. The thigh whiskering looks straight out of an archive boutique. Fits baggy over my Dunk Lows exactly as pictured.',
      review1_author: 'AARAV SHARMA',
      review1_loc: 'Mumbai • Bought: Vintage Indigo Baggy (Size 32)',
      review2_quote: 'The Dragon Flame Tee is thick! 300 GSM combed cotton feels super premium and the contrast red stitching on the shoulders is an absolute head-turner.',
      review2_author: 'ROHAN VERMA',
      review2_loc: 'Bengaluru • Bought: Dragon Flame Tee (Size XL)',
      review3_quote: 'Got the NEW YORK zipper overshirt. The structured canvas and two-way zip make it the best layering piece I own. Dispatched in 24 hours too!',
      review3_author: 'KABIR MEHTA',
      review3_loc: 'Delhi NCR • Bought: Zipper Overshirt (Size L)',

      // Newsletter Section
      newsletter_badge: 'VIP SYNDICATE ACCESS',
      newsletter_heading: 'NEVER MISS A LIMITED DROP',
      newsletter_desc: 'Subscribe to secret archive releases, private restocks, and get an instant ₹200 DISCOUNT CODE on your first order.',
      newsletter_discount: '200',
      newsletter_code: 'SYNDICATE200',

      // Footer & Branding
      footer_manifesto: 'High-contrast brutalist streetwear conceived for the fearless generation. Engineered with 14.5oz raw Japanese denim, 300+ GSM terry cotton, and custom heavy hardware.',
      footer_copyright: '© 2026 AVANZO STREETWEAR PVT LTD. ALL RIGHTS RESERVED.',
      footer_tagline: 'DESIGNED FOR HIGH-FIDELITY STREET CULTURE.'
    };

    // Insert default coupons and settings
    const couponCount = db.prepare('SELECT COUNT(*) as count FROM coupons').get();
    if (!couponCount || couponCount.count === 0) {
      db.prepare("INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES ('AVANZO10', 'percent', 10, 0, 1)").run();
      db.prepare("INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES ('DROP500', 'flat', 500, 2000, 1)").run();
      db.prepare("INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES ('FREESHIP', 'shipping', 0, 0, 1)").run();
      db.prepare("INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES ('SYNDICATE200', 'flat', 200, 999, 1)").run();
    }

    const insertSettingStmt = db.prepare('INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaultSiteConfig)) {
      insertSettingStmt.run(k, String(v));
    }

    const query = (sql, params = []) => {
      const stmt = db.prepare(sql);
      return stmt.all(...params);
    };
    const get = (sql, params = []) => {
      const stmt = db.prepare(sql);
      return stmt.get(...params);
    };
    const run = (sql, params = []) => {
      const stmt = db.prepare(sql);
      return stmt.run(...params);
    };

    return {
      type: 'sqlite',
      query,
      get,
      run,
      exec: (sql) => db.exec(sql),

      // Admin Products CRUD
      createProduct: (p) => {
        const insertStmt = `
          INSERT INTO products (name, slug, description, category, price, original_price, wash, fit, tag, badge_style, image_url, images, available_sizes, stock_quantity, rating, details)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const result = run(insertStmt, [
          p.name,
          p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          p.description || '',
          p.category || 'JEANS',
          Number(p.price) || 999,
          p.original_price ? Number(p.original_price) : null,
          p.wash || '',
          p.fit || '',
          p.tag || 'NEW DROP',
          p.badge_style || 'duct-tape-red',
          p.image_url || '/assets/images/jeans-vintage-indigo.jpg',
          typeof p.images === 'string' ? p.images : JSON.stringify(p.images || [p.image_url]),
          typeof p.available_sizes === 'string' ? p.available_sizes : JSON.stringify(p.available_sizes || ['S', 'M', 'L', 'XL']),
          Number(p.stock_quantity) || 50,
          Number(p.rating) || 5.0,
          typeof p.details === 'string' ? p.details : JSON.stringify(p.details || {})
        ]);
        return get('SELECT * FROM products WHERE id = last_insert_rowid()');
      },

      updateProduct: (id, p) => {
        const updates = [];
        const params = [];
        if (p.name !== undefined) { updates.push('name = ?'); params.push(p.name); }
        if (p.category !== undefined) { updates.push('category = ?'); params.push(p.category); }
        if (p.price !== undefined) { updates.push('price = ?'); params.push(Number(p.price)); }
        if (p.original_price !== undefined) { updates.push('original_price = ?'); params.push(p.original_price ? Number(p.original_price) : null); }
        if (p.wash !== undefined) { updates.push('wash = ?'); params.push(p.wash); }
        if (p.fit !== undefined) { updates.push('fit = ?'); params.push(p.fit); }
        if (p.tag !== undefined) { updates.push('tag = ?'); params.push(p.tag); }
        if (p.stock_quantity !== undefined) { updates.push('stock_quantity = ?'); params.push(Number(p.stock_quantity)); }
        if (p.description !== undefined) { updates.push('description = ?'); params.push(p.description); }
        if (p.image_url !== undefined) { updates.push('image_url = ?'); params.push(p.image_url); }
        if (p.images !== undefined) { updates.push('images = ?'); params.push(typeof p.images === 'string' ? p.images : JSON.stringify(p.images)); }
        if (p.available_sizes !== undefined) { updates.push('available_sizes = ?'); params.push(typeof p.available_sizes === 'string' ? p.available_sizes : JSON.stringify(p.available_sizes)); }

        if (updates.length === 0) return null;
        params.push(Number(id));
        run(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
        return get('SELECT * FROM products WHERE id = ?', [Number(id)]);
      },

      deleteProduct: (id) => {
        run('DELETE FROM products WHERE id = ?', [Number(id)]);
        return { success: true };
      },

      // Admin Orders
      getAllOrders: () => {
        return query('SELECT * FROM orders ORDER BY created_at DESC');
      },

      updateOrderStatus: (orderId, status) => {
        run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
        return get('SELECT * FROM orders WHERE id = ?', [orderId]);
      },

      deleteOrder: (orderId) => {
        run('DELETE FROM orders WHERE id = ?', [orderId]);
        return { success: true };
      },

      // Admin Coupons
      getCoupons: () => {
        return query('SELECT * FROM coupons ORDER BY created_at DESC');
      },

      createCoupon: (c) => {
        run('INSERT INTO coupons (code, discount_type, discount_value, min_order, is_active) VALUES (?, ?, ?, ?, ?)', [
          c.code.toUpperCase(),
          c.discount_type || 'percent',
          Number(c.discount_value) || 10,
          Number(c.min_order) || 0,
          c.is_active !== undefined ? (c.is_active ? 1 : 0) : 1
        ]);
        return get('SELECT * FROM coupons WHERE code = ?', [c.code.toUpperCase()]);
      },

      deleteCoupon: (code) => {
        run('DELETE FROM coupons WHERE code = ?', [code.toUpperCase()]);
        return { success: true };
      },

      // Admin Subscribers
      getSubscribers: () => {
        return query('SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC');
      },

      // Store Settings
      getSettings: () => {
        const rows = query('SELECT * FROM store_settings');
        const settings = {};
        rows.forEach(r => settings[r.key] = r.value);
        return settings;
      },

      updateSettings: (key, value) => {
        run('INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)', [key, String(value)]);
        return { success: true };
      }
    };
  } catch (err) {
    console.log('[DB] Native SQLite not active (' + err.message + '). Initializing JSON Store engine.');
    return initJsonStore();
  }
}

function initJsonStore() {
  const defaultSiteConfig = {
    marquee_text: '⚡ EXTRA 10% OFF ON ALL PREPAID & UPI ORDERS // FREE EXPRESS SHIPPING ALL OVER INDIA ON ORDERS > ₹1,999 // 🔥 DROP 01 LIVE: 14.5OZ RAW JAPANESE DENIM & 300 GSM TEES // CASH ON DELIVERY (COD) AVAILABLE // 7-DAY HASSLE-FREE SIZE EXCHANGES',
    free_shipping_threshold: '1999',
    vault_status: 'OPEN',
    support_email: 'drop@avanzo.style',
    support_phone: '+91 98765 43210',
    support_hours: 'Mon-Sat 10:00 - 19:00 IST',
    primary_color: '#E11D2E',
    accent_yellow: '#FFD700',
    font_heading: 'Anybody',
    font_body: 'Hanken Grotesk',
    default_mode: 'light',
    border_style: 'brutalist-2px',
    hero_badge: 'DROP 01 ARCHIVES',
    hero_vault_qty: 'LIMITED VAULT QUANTITY',
    hero_title_1: 'ENGINEERED',
    hero_title_2: 'FOR THE',
    hero_title_highlight: 'UNCONVENTIONAL',
    hero_desc: '14.5oz Heavyweight Japanese Denim, 300+ GSM Custom Combed Organic Cotton, and aggressive boxy silhouettes. Designed for effortless stacking, raw movement, and pure street energy.',
    hero_explore_btn: 'EXPLORE THE DROP [ 9 PIECES ]',
    hero_lookbook_btn: 'VIEW LOOKBOOK 📸',
    hero_stat1_num: '14.5 OZ',
    hero_stat1_label: 'Raw Selvedge Denim',
    hero_stat2_num: '300+ GSM',
    hero_stat2_label: 'Combed Cotton Terry',
    hero_stat3_num: '48 HRS',
    hero_stat3_label: 'Fast Dispatch',
    hero_featured_tag: 'FEATURED LOOK',
    hero_featured_name: '"NEW YORK / PARIS" ZIP OVERSHIRT',
    hero_featured_price: '₹1,899',
    hero_featured_mrp: '₹3,499',
    hero_featured_product_id: '4',
    hero_image_url: '/assets/images/shirt-front-model.jpg',
    show_marquee: 'true',
    show_hero: 'true',
    show_usps: 'true',
    show_filters: 'true',
    show_lookbook: 'true',
    show_reviews: 'true',
    show_newsletter: 'true',
    show_tracking: 'true',
    show_wishlist: 'true',
    show_sizeguide: 'true',
    product_layout: 'hybrid',
    card_aspect_ratio: '4/5',
    enable_hover_swap: 'true',
    grid_columns_desktop: '3',
    usp1_icon: 'local_shipping',
    usp1_title: 'FREE PAN-INDIA DELIVERY',
    usp1_sub: 'On all orders above ₹1,999',
    usp2_icon: 'verified',
    usp2_title: '300+ GSM HEAVY FABRIC',
    usp2_sub: '14.5oz Japanese denim & cotton',
    usp3_icon: 'payments',
    usp3_title: 'COD & INSTANT UPI',
    usp3_sub: 'Extra 10% off on prepaid orders',
    usp4_icon: 'sync_alt',
    usp4_title: '7-DAY EASY EXCHANGES',
    usp4_sub: 'Doorstep size pickup & exchange',
    lookbook_badge: 'STREET EDITORIAL // TOKYO NIGHTS',
    lookbook_title: 'THE ARCHIVE LOOKBOOK',
    lookbook_desc: 'Captured raw in Tokyo backstreets. Unstructured drapes, extreme stacking over sneakers, and functional hardware.',
    lookbook1_img: '/assets/images/shirt-front-model.jpg',
    lookbook1_title: '"NEW YORK" ZIP OVERSHIRT + VINTAGE DENIM',
    lookbook1_id: '4',
    lookbook2_img: '/assets/images/shirt-back-paris.jpg',
    lookbook2_title: '"PARIS" BACK STATEMENT PRINT',
    lookbook2_id: '4',
    lookbook3_img: '/assets/images/shirt-model-sitting.jpg',
    lookbook3_title: 'SKY BLUE BAGGY SKATER DENIM POOLING',
    lookbook3_id: '2',
    lookbook4_img: '/assets/images/tee-dragon-flame.jpg',
    lookbook4_title: '300 GSM DRAGON FLAME CONTRAST TEE',
    lookbook4_id: '5',
    reviews_badge: '4.9/5 RATED BY 480+ CUSTOMERS',
    reviews_heading: 'AUTHENTICATED STREET REPUTATION',
    review1_quote: 'The weight of this Japanese denim is insane. The thigh whiskering looks straight out of an archive boutique. Fits baggy over my Dunk Lows exactly as pictured.',
    review1_author: 'AARAV SHARMA',
    review1_loc: 'Mumbai • Bought: Vintage Indigo Baggy (Size 32)',
    review2_quote: 'The Dragon Flame Tee is thick! 300 GSM combed cotton feels super premium and the contrast red stitching on the shoulders is an absolute head-turner.',
    review2_author: 'ROHAN VERMA',
    review2_loc: 'Bengaluru • Bought: Dragon Flame Tee (Size XL)',
    review3_quote: 'Got the NEW YORK zipper overshirt. The structured canvas and two-way zip make it the best layering piece I own. Dispatched in 24 hours too!',
    review3_author: 'KABIR MEHTA',
    review3_loc: 'Delhi NCR • Bought: Zipper Overshirt (Size L)',
    newsletter_badge: 'VIP SYNDICATE ACCESS',
    newsletter_heading: 'NEVER MISS A LIMITED DROP',
    newsletter_desc: 'Subscribe to secret archive releases, private restocks, and get an instant ₹200 DISCOUNT CODE on your first order.',
    newsletter_discount: '200',
    newsletter_code: 'SYNDICATE200',
    footer_manifesto: 'High-contrast brutalist streetwear conceived for the fearless generation. Engineered with 14.5oz raw Japanese denim, 300+ GSM terry cotton, and custom heavy hardware.',
    footer_copyright: '© 2026 AVANZO STREETWEAR PVT LTD. ALL RIGHTS RESERVED.',
    footer_tagline: 'DESIGNED FOR HIGH-FIDELITY STREET CULTURE.'
  };

  const defaultData = {
    products: [],
    cart_items: [],
    orders: [],
    wishlist_items: [],
    newsletter_subscribers: [],
    coupons: [
      { code: 'AVANZO10', discount_type: 'percent', discount_value: 10, min_order: 0, is_active: 1 },
      { code: 'DROP500', discount_type: 'flat', discount_value: 500, min_order: 2000, is_active: 1 },
      { code: 'FREESHIP', discount_type: 'shipping', discount_value: 0, min_order: 0, is_active: 1 },
      { code: 'SYNDICATE200', discount_type: 'flat', discount_value: 200, min_order: 999, is_active: 1 }
    ],
    store_settings: defaultSiteConfig
  };

  if (!fs.existsSync(JSON_DB_FILE)) {
    fs.writeFileSync(JSON_DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  }

  const readData = () => {
    try {
      return JSON.parse(fs.readFileSync(JSON_DB_FILE, 'utf-8'));
    } catch {
      return defaultData;
    }
  };

  const writeData = (data) => {
    fs.writeFileSync(JSON_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  };

  return {
    type: 'json',
    readData,
    writeData,
    getProducts: (filterFn) => {
      const data = readData();
      return filterFn ? data.products.filter(filterFn) : data.products;
    },
    getProductById: (id) => {
      const data = readData();
      return data.products.find(p => p.id === Number(id) || p.slug === String(id));
    },
    saveProducts: (products) => {
      const data = readData();
      data.products = products;
      writeData(data);
    },
    // Cart operations
    getCart: (sessionId) => {
      const data = readData();
      return data.cart_items.filter(c => c.session_id === sessionId);
    },
    addToCart: (item) => {
      const data = readData();
      const existing = data.cart_items.find(c => c.session_id === item.session_id && c.product_id === item.product_id && c.size === item.size);
      if (existing) {
        existing.quantity += (item.quantity || 1);
      } else {
        const nextId = (data.cart_items.length > 0 ? Math.max(...data.cart_items.map(i => i.id || 0)) : 0) + 1;
        data.cart_items.push({ id: nextId, created_at: new Date().toISOString(), ...item });
      }
      writeData(data);
      return data.cart_items.filter(c => c.session_id === item.session_id);
    },
    updateCartItem: (sessionId, itemId, quantity) => {
      const data = readData();
      const item = data.cart_items.find(c => c.session_id === sessionId && c.id === Number(itemId));
      if (item) {
        if (quantity <= 0) {
          data.cart_items = data.cart_items.filter(c => c.id !== Number(itemId));
        } else {
          item.quantity = quantity;
        }
        writeData(data);
      }
      return data.cart_items.filter(c => c.session_id === sessionId);
    },
    removeCartItem: (sessionId, itemId) => {
      const data = readData();
      data.cart_items = data.cart_items.filter(c => !(c.session_id === sessionId && c.id === Number(itemId)));
      writeData(data);
      return data.cart_items.filter(c => c.session_id === sessionId);
    },
    clearCart: (sessionId) => {
      const data = readData();
      data.cart_items = data.cart_items.filter(c => c.session_id !== sessionId);
      writeData(data);
    },
    // Order operations
    createOrder: (order) => {
      const data = readData();
      data.orders.push(order);
      if (order.session_id) {
        data.cart_items = data.cart_items.filter(c => c.session_id !== order.session_id);
      }
      writeData(data);
      return order;
    },
    getOrder: (orderId) => {
      const data = readData();
      return data.orders.find(o => o.id === orderId);
    },
    getAllOrders: () => {
      const data = readData();
      return data.orders || [];
    },
    updateOrderStatus: (orderId, status) => {
      const data = readData();
      const order = data.orders.find(o => o.id === orderId);
      if (order) {
        order.status = status;
        writeData(data);
      }
      return order;
    },
    deleteOrder: (orderId) => {
      const data = readData();
      data.orders = data.orders.filter(o => o.id !== orderId);
      writeData(data);
      return { success: true };
    },
    // Wishlist operations
    getWishlist: (sessionId) => {
      const data = readData();
      return data.wishlist_items.filter(w => w.session_id === sessionId);
    },
    toggleWishlist: (sessionId, productId) => {
      const data = readData();
      const idx = data.wishlist_items.findIndex(w => w.session_id === sessionId && w.product_id === Number(productId));
      let isWishlisted = false;
      if (idx >= 0) {
        data.wishlist_items.splice(idx, 1);
        isWishlisted = false;
      } else {
        const nextId = (data.wishlist_items.length > 0 ? Math.max(...data.wishlist_items.map(i => i.id || 0)) : 0) + 1;
        data.wishlist_items.push({ id: nextId, session_id: sessionId, product_id: Number(productId), created_at: new Date().toISOString() });
        isWishlisted = true;
      }
      writeData(data);
      return isWishlisted;
    },
    // Newsletter
    addSubscriber: (email) => {
      const data = readData();
      const existing = data.newsletter_subscribers.find(s => s.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return { alreadySubscribed: true };
      }
      const nextId = (data.newsletter_subscribers.length > 0 ? Math.max(...data.newsletter_subscribers.map(i => i.id || 0)) : 0) + 1;
      data.newsletter_subscribers.push({ id: nextId, email: email.toLowerCase(), subscribed_at: new Date().toISOString() });
      writeData(data);
      return { success: true };
    },
    getSubscribers: () => {
      const data = readData();
      return data.newsletter_subscribers || [];
    },
    // Admin Products CRUD
    createProduct: (p) => {
      const data = readData();
      const nextId = (data.products.length > 0 ? Math.max(...data.products.map(i => i.id || 0)) : 0) + 1;
      const product = {
        id: nextId,
        name: p.name,
        slug: p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: p.description || '',
        category: p.category || 'JEANS',
        price: Number(p.price) || 999,
        original_price: p.original_price ? Number(p.original_price) : null,
        wash: p.wash || '',
        fit: p.fit || '',
        tag: p.tag || 'NEW DROP',
        badge_style: p.badge_style || 'duct-tape-red',
        image_url: p.image_url || '/assets/images/jeans-vintage-indigo.jpg',
        images: p.images || [p.image_url],
        available_sizes: p.available_sizes || ['S', 'M', 'L', 'XL'],
        stock_quantity: Number(p.stock_quantity) || 50,
        rating: Number(p.rating) || 5.0,
        details: p.details || {}
      };
      data.products.push(product);
      writeData(data);
      return product;
    },
    updateProduct: (id, updates) => {
      const data = readData();
      const product = data.products.find(p => p.id === Number(id));
      if (product) {
        Object.assign(product, updates);
        writeData(data);
      }
      return product;
    },
    deleteProduct: (id) => {
      const data = readData();
      data.products = data.products.filter(p => p.id !== Number(id));
      writeData(data);
      return { success: true };
    },
    // Coupons
    getCoupons: () => {
      const data = readData();
      return data.coupons || [];
    },
    createCoupon: (c) => {
      const data = readData();
      if (!data.coupons) data.coupons = [];
      const coupon = {
        code: c.code.toUpperCase(),
        discount_type: c.discount_type || 'percent',
        discount_value: Number(c.discount_value) || 10,
        min_order: Number(c.min_order) || 0,
        is_active: c.is_active !== undefined ? (c.is_active ? 1 : 0) : 1,
        created_at: new Date().toISOString()
      };
      data.coupons.push(coupon);
      writeData(data);
      return coupon;
    },
    deleteCoupon: (code) => {
      const data = readData();
      data.coupons = (data.coupons || []).filter(c => c.code !== code.toUpperCase());
      writeData(data);
      return { success: true };
    },
    // Settings
    getSettings: () => {
      const data = readData();
      return data.store_settings || {};
    },
    updateSettings: (key, value) => {
      const data = readData();
      if (!data.store_settings) data.store_settings = {};
      data.store_settings[key] = String(value);
      writeData(data);
      return { success: true };
    }
  };
}

function getDb() {
  if (!dbInstance) {
    dbInstance = initDatabase();
  }
  return dbInstance;
}

module.exports = {
  getDb
};
