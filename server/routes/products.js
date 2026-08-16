const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// GET /api/products - List products with rich filtering and sorting
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { category, wash, size, minPrice, maxPrice, search, sortBy } = req.query;

    let products = [];

    if (db.type === 'sqlite') {
      let query = 'SELECT * FROM products WHERE 1=1';
      const params = [];

      if (category && category !== 'ALL') {
        query += ' AND UPPER(category) = UPPER(?)';
        params.push(category);
      }

      if (wash) {
        query += ' AND LOWER(wash) LIKE LOWER(?)';
        params.push(`%${wash}%`);
      }

      if (minPrice) {
        query += ' AND price >= ?';
        params.push(Number(minPrice));
      }

      if (maxPrice) {
        query += ' AND price <= ?';
        params.push(Number(maxPrice));
      }

      if (search) {
        query += ' AND (LOWER(name) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR LOWER(fit) LIKE LOWER(?))';
        const s = `%${search}%`;
        params.push(s, s, s);
      }

      if (sortBy === 'price-asc') {
        query += ' ORDER BY price ASC';
      } else if (sortBy === 'price-desc') {
        query += ' ORDER BY price DESC';
      } else if (sortBy === 'rating') {
        query += ' ORDER BY rating DESC';
      } else {
        // default newest
        query += ' ORDER BY id ASC';
      }

      products = db.query(query, params).map(p => ({
        ...p,
        available_sizes: typeof p.available_sizes === 'string' ? JSON.parse(p.available_sizes) : p.available_sizes,
        images: typeof p.images === 'string' ? JSON.parse(p.images) : (p.images || [p.image_url]),
        details: typeof p.details === 'string' ? JSON.parse(p.details) : (p.details || {})
      }));

      // Filter by size in JS if requested
      if (size) {
        products = products.filter(p => p.available_sizes && p.available_sizes.includes(String(size)));
      }
    } else {
      // JSON store
      products = db.getProducts(p => {
        if (category && category !== 'ALL' && p.category.toUpperCase() !== category.toUpperCase()) return false;
        if (wash && !p.wash.toLowerCase().includes(wash.toLowerCase())) return false;
        if (minPrice && p.price < Number(minPrice)) return false;
        if (maxPrice && p.price > Number(maxPrice)) return false;
        if (search) {
          const s = search.toLowerCase();
          const matches = p.name.toLowerCase().includes(s) || 
                          (p.description && p.description.toLowerCase().includes(s)) ||
                          (p.fit && p.fit.toLowerCase().includes(s));
          if (!matches) return false;
        }
        if (size) {
          const sizes = typeof p.available_sizes === 'string' ? JSON.parse(p.available_sizes) : p.available_sizes;
          if (!sizes || !sizes.includes(String(size))) return false;
        }
        return true;
      }).map(p => ({
        ...p,
        available_sizes: typeof p.available_sizes === 'string' ? JSON.parse(p.available_sizes) : p.available_sizes
      }));

      // Sorting
      if (sortBy === 'price-asc') {
        products.sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-desc') {
        products.sort((a, b) => b.price - a.price);
      } else if (sortBy === 'rating') {
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else {
        products.sort((a, b) => a.id - b.id);
      }
    }

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve products' });
  }
});

// GET /api/products/filters - Get metadata for active filter options
router.get('/filters', (req, res) => {
  try {
    const db = getDb();
    let allProducts = [];
    if (db.type === 'sqlite') {
      allProducts = db.query('SELECT wash, available_sizes, price, category FROM products');
    } else {
      allProducts = db.getProducts();
    }

    const washes = new Set();
    const sizes = new Set();
    const categories = new Set();
    let minPrice = Infinity;
    let maxPrice = -Infinity;

    for (const p of allProducts) {
      if (p.wash) washes.add(p.wash);
      if (p.category) categories.add(p.category);
      if (p.price < minPrice) minPrice = p.price;
      if (p.price > maxPrice) maxPrice = p.price;

      const sizeArr = typeof p.available_sizes === 'string' ? JSON.parse(p.available_sizes) : (p.available_sizes || []);
      sizeArr.forEach(s => sizes.add(s));
    }

    res.json({
      success: true,
      data: {
        washes: Array.from(washes),
        sizes: Array.from(sizes),
        categories: Array.from(categories),
        priceRange: {
          min: minPrice === Infinity ? 0 : minPrice,
          max: maxPrice === -Infinity ? 200 : maxPrice
        }
      }
    });
  } catch (error) {
    console.error('Error fetching filters:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve filters' });
  }
});

// GET /api/products/categories
router.get('/categories', (req, res) => {
  try {
    const db = getDb();
    let categories = [];
    if (db.type === 'sqlite') {
      const rows = db.query('SELECT DISTINCT category FROM products ORDER BY category ASC');
      categories = rows.map(r => r.category);
    } else {
      const all = db.getProducts();
      categories = Array.from(new Set(all.map(p => p.category))).sort();
    }

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to retrieve categories' });
  }
});

// GET /api/products/:id - Product detail by ID or slug
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    let product = null;

    if (db.type === 'sqlite') {
      if (!isNaN(id)) {
        product = db.get('SELECT * FROM products WHERE id = ?', [Number(id)]);
      } else {
        product = db.get('SELECT * FROM products WHERE slug = ?', [id]);
      }
      if (product) {
        if (typeof product.available_sizes === 'string') product.available_sizes = JSON.parse(product.available_sizes);
        if (typeof product.images === 'string') product.images = JSON.parse(product.images);
        if (typeof product.details === 'string') product.details = JSON.parse(product.details);
      }
    } else {
      product = db.getProductById(id);
      if (product) {
        if (typeof product.available_sizes === 'string') product.available_sizes = JSON.parse(product.available_sizes);
        if (typeof product.images === 'string') product.images = JSON.parse(product.images);
        if (typeof product.details === 'string') product.details = JSON.parse(product.details);
      }
    }

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Error fetching product detail:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve product details' });
  }
});

module.exports = router;
