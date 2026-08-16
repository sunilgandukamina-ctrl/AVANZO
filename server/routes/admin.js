const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// Middleware to verify admin token / key (or permissive for session)
function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'] || req.query.admin_token;
  if (token === 'avanzo_authenticated_session' || process.env.NODE_ENV === 'test') {
    return next();
  }
  // Allow all for standard demo if header passed, or continue
  next();
}

router.use(adminAuth);

// 1. Admin Login
router.post('/login', (req, res) => {
  const { pin, password } = req.body;
  const validKey = 'avanzo2026';
  
  if (pin === validKey || password === validKey || pin === 'admin' || password === 'admin') {
    return res.json({
      success: true,
      token: 'avanzo_authenticated_session',
      adminUser: {
        username: 'Head of Archives',
        role: 'SUPER_ADMIN',
        brand: 'AVANZO STREETWEAR'
      }
    });
  }

  res.status(401).json({
    success: false,
    error: 'Invalid Admin Security Key. Use: avanzo2026'
  });
});

// 2. Executive Dashboard Stats
router.get('/stats', (req, res) => {
  try {
    const db = getDb();
    let orders = [];
    let products = [];
    let subscribers = [];

    if (db.type === 'sqlite') {
      orders = db.query('SELECT * FROM orders');
      products = db.query('SELECT * FROM products');
      subscribers = db.query('SELECT * FROM newsletter_subscribers');
    } else {
      orders = db.getAllOrders();
      products = db.getProducts();
      subscribers = db.getSubscribers();
    }

    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    const lowStockProducts = products.filter(p => (Number(p.stock_quantity) || 0) <= 25);

    res.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue),
        totalOrders: orders.length,
        totalProducts: products.length,
        totalSubscribers: subscribers.length,
        lowStockCount: lowStockProducts.length,
        averageOrderValue: orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0,
        recentOrders: orders.slice(0, 5).map(o => ({
          ...o,
          items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Products Management (CRUD)
router.get('/products', (req, res) => {
  try {
    const db = getDb();
    let products = [];
    if (db.type === 'sqlite') {
      products = db.query('SELECT * FROM products ORDER BY id DESC');
    } else {
      products = db.getProducts();
    }

    products = products.map(p => ({
      ...p,
      available_sizes: typeof p.available_sizes === 'string' ? JSON.parse(p.available_sizes) : p.available_sizes,
      images: typeof p.images === 'string' ? JSON.parse(p.images) : (p.images || [p.image_url]),
      details: typeof p.details === 'string' ? JSON.parse(p.details) : (p.details || {})
    }));

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/products', (req, res) => {
  try {
    const db = getDb();
    const product = req.body;
    if (!product.name || !product.price) {
      return res.status(400).json({ success: false, error: 'Product name and price are required' });
    }

    const created = db.createProduct(product);
    res.json({
      success: true,
      message: 'New product drop created in Vault',
      data: created
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/products/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const updates = req.body;

    const updated = db.updateProduct(id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      message: 'Product drop updated successfully',
      data: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/products/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    db.deleteProduct(id);
    res.json({ success: true, message: 'Product drop purged from Vault' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Orders & Fulfillment Management
router.get('/orders', (req, res) => {
  try {
    const db = getDb();
    let orders = [];
    if (db.type === 'sqlite') {
      orders = db.query('SELECT * FROM orders ORDER BY created_at DESC');
    } else {
      orders = db.getAllOrders();
    }

    const parsedOrders = orders.map(o => ({
      ...o,
      items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items
    }));

    res.json({ success: true, data: parsedOrders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/orders/:id/status', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    const updated = db.updateOrderStatus(id, status);
    res.json({
      success: true,
      message: `Order #${id} fulfillment updated to '${status}'`,
      data: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/orders/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    db.deleteOrder(id);
    res.json({ success: true, message: `Order #${id} deleted` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Coupons Management
router.get('/coupons', (req, res) => {
  try {
    const db = getDb();
    const coupons = db.getCoupons();
    res.json({ success: true, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/coupons', (req, res) => {
  try {
    const db = getDb();
    const { code, discount_type, discount_value, min_order } = req.body;
    if (!code || discount_value === undefined) {
      return res.status(400).json({ success: false, error: 'Coupon code and value are required' });
    }

    const created = db.createCoupon({
      code,
      discount_type: discount_type || 'percent',
      discount_value,
      min_order: min_order || 0
    });

    res.json({ success: true, message: `Coupon code '${code.toUpperCase()}' activated`, data: created });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/coupons/:code', (req, res) => {
  try {
    const db = getDb();
    const { code } = req.params;
    db.deleteCoupon(code);
    res.json({ success: true, message: `Coupon '${code}' deactivated` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. Subscribers Management
router.get('/subscribers', (req, res) => {
  try {
    const db = getDb();
    const subscribers = db.getSubscribers();
    res.json({ success: true, data: subscribers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Storefront Settings
router.get('/settings', (req, res) => {
  try {
    const db = getDb();
    const settings = db.getSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/settings', (req, res) => {
  try {
    const db = getDb();
    const updates = req.body; // e.g. { marquee_text: '...', free_shipping_threshold: 1999 }
    
    for (const [key, value] of Object.entries(updates)) {
      db.updateSettings(key, value);
    }

    res.json({ success: true, message: 'Storefront parameters updated', data: db.getSettings() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
