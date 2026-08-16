const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

function getSessionId(req) {
  return req.headers['x-session-id'] || req.query.sessionId || req.body.sessionId || 'guest_default_session';
}

// GET /api/cart - Get enriched cart contents for the session
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);

    let rawItems = [];
    let allProducts = [];

    if (db.type === 'sqlite') {
      rawItems = db.query('SELECT * FROM cart_items WHERE session_id = ? ORDER BY id DESC', [sessionId]);
      allProducts = db.query('SELECT id, name, slug, price, original_price, image_url, fit, wash FROM products');
    } else {
      rawItems = db.getCart(sessionId);
      allProducts = db.getProducts();
    }

    const productMap = new Map(allProducts.map(p => [p.id, p]));

    const items = rawItems.map(item => {
      const product = productMap.get(Number(item.product_id)) || {
        name: 'Streetwear Item',
        price: 0,
        image_url: ''
      };
      const itemTotal = (product.price || 0) * item.quantity;

      return {
        id: item.id,
        productId: item.product_id,
        name: product.name,
        slug: product.slug,
        fit: product.fit,
        wash: product.wash,
        price: product.price,
        originalPrice: product.original_price,
        imageUrl: product.image_url,
        size: item.size,
        quantity: item.quantity,
        total: itemTotal
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.total, 0);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

    res.json({
      success: true,
      data: {
        sessionId,
        items,
        subtotal: parseFloat(subtotal.toFixed(2)),
        itemCount,
        freeShippingThreshold: 1999.00,
        qualifiesForFreeShipping: subtotal >= 1999.00
      }
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve shopping cart' });
  }
});

// POST /api/cart - Add item to cart
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);
    const { productId, size, quantity = 1 } = req.body;

    if (!productId || !size) {
      return res.status(400).json({ success: false, error: 'Product ID and size are required' });
    }

    const numQty = Math.max(1, parseInt(quantity, 10) || 1);

    if (db.type === 'sqlite') {
      const existing = db.get(
        'SELECT * FROM cart_items WHERE session_id = ? AND product_id = ? AND size = ?',
        [sessionId, Number(productId), String(size)]
      );

      if (existing) {
        db.run('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [numQty, existing.id]);
      } else {
        db.run(
          'INSERT INTO cart_items (session_id, product_id, size, quantity) VALUES (?, ?, ?, ?)',
          [sessionId, Number(productId), String(size), numQty]
        );
      }
    } else {
      db.addToCart({
        session_id: sessionId,
        product_id: Number(productId),
        size: String(size),
        quantity: numQty
      });
    }

    res.json({
      success: true,
      message: 'Item added to drop cart successfully'
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, error: 'Failed to add item to cart' });
  }
});

// PUT /api/cart/:itemId - Update item quantity
router.put('/:itemId', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);
    const { itemId } = req.params;
    const { quantity } = req.body;

    const numQty = parseInt(quantity, 10);

    if (db.type === 'sqlite') {
      if (numQty <= 0) {
        db.run('DELETE FROM cart_items WHERE id = ? AND session_id = ?', [Number(itemId), sessionId]);
      } else {
        db.run('UPDATE cart_items SET quantity = ? WHERE id = ? AND session_id = ?', [numQty, Number(itemId), sessionId]);
      }
    } else {
      db.updateCartItem(sessionId, itemId, numQty);
    }

    res.json({
      success: true,
      message: 'Cart item updated'
    });
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({ success: false, error: 'Failed to update cart' });
  }
});

// DELETE /api/cart/:itemId - Remove single item
router.delete('/:itemId', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);
    const { itemId } = req.params;

    if (db.type === 'sqlite') {
      db.run('DELETE FROM cart_items WHERE id = ? AND session_id = ?', [Number(itemId), sessionId]);
    } else {
      db.removeCartItem(sessionId, itemId);
    }

    res.json({
      success: true,
      message: 'Item removed from cart'
    });
  } catch (error) {
    console.error('Error deleting cart item:', error);
    res.status(500).json({ success: false, error: 'Failed to delete cart item' });
  }
});

// DELETE /api/cart - Clear entire cart
router.delete('/', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);

    if (db.type === 'sqlite') {
      db.run('DELETE FROM cart_items WHERE session_id = ?', [sessionId]);
    } else {
      db.clearCart(sessionId);
    }

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, error: 'Failed to clear cart' });
  }
});

module.exports = router;
