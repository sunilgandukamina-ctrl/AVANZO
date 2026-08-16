const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

function getSessionId(req) {
  return req.headers['x-session-id'] || req.query.sessionId || req.body.sessionId || 'guest_default_session';
}

// GET /api/wishlist - Get wishlisted product IDs and objects
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);

    let rawWishlist = [];
    let allProducts = [];

    if (db.type === 'sqlite') {
      rawWishlist = db.query('SELECT product_id FROM wishlist_items WHERE session_id = ?', [sessionId]);
      allProducts = db.query('SELECT * FROM products');
    } else {
      rawWishlist = db.getWishlist(sessionId);
      allProducts = db.getProducts();
    }

    const wishlistedIds = rawWishlist.map(w => Number(w.product_id));
    const productMap = new Map(allProducts.map(p => [p.id, p]));
    const items = wishlistedIds.map(id => productMap.get(id)).filter(Boolean);

    res.json({
      success: true,
      data: {
        productIds: wishlistedIds,
        items
      }
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve wishlist' });
  }
});

// POST /api/wishlist/toggle - Toggle wishlist item
router.post('/toggle', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, error: 'Product ID required' });
    }

    let isWishlisted = false;

    if (db.type === 'sqlite') {
      const existing = db.get(
        'SELECT id FROM wishlist_items WHERE session_id = ? AND product_id = ?',
        [sessionId, Number(productId)]
      );

      if (existing) {
        db.run('DELETE FROM wishlist_items WHERE id = ?', [existing.id]);
        isWishlisted = false;
      } else {
        db.run('INSERT INTO wishlist_items (session_id, product_id) VALUES (?, ?)', [sessionId, Number(productId)]);
        isWishlisted = true;
      }
    } else {
      isWishlisted = db.toggleWishlist(sessionId, productId);
    }

    res.json({
      success: true,
      isWishlisted,
      productId: Number(productId),
      message: isWishlisted ? 'Added to vault favorites' : 'Removed from vault favorites'
    });
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle wishlist item' });
  }
});

module.exports = router;
