const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

function getSessionId(req) {
  return req.headers['x-session-id'] || req.body.sessionId || 'guest_default_session';
}

// POST /api/orders/checkout - Place order and create tracking ID
router.post('/checkout', (req, res) => {
  try {
    const db = getDb();
    const sessionId = getSessionId(req);
    const {
      customerName,
      customerEmail,
      shippingAddress,
      items,
      totalAmount,
      paymentMethod = 'Credit Card'
    } = req.body;

    if (!customerName || !customerEmail || !shippingAddress) {
      return res.status(400).json({
        success: false,
        error: 'Missing required customer details (name, email, shipping address)'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Order must contain at least one item'
      });
    }

    const orderId = `AVZ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const trackingCode = `AVZ-EXP-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    const orderRecord = {
      id: orderId,
      session_id: sessionId,
      customer_name: customerName,
      customer_email: customerEmail,
      shipping_address: shippingAddress,
      total_amount: Number(totalAmount) || items.reduce((s, i) => s + (i.price * i.quantity), 0),
      status: 'confirmed',
      payment_method: paymentMethod,
      tracking_code: trackingCode,
      estimated_delivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }),
      items: JSON.stringify(items),
      created_at: new Date().toISOString()
    };

    if (db.type === 'sqlite') {
      db.run(`
        INSERT INTO orders (id, customer_name, customer_email, shipping_address, total_amount, status, items)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        orderRecord.id,
        orderRecord.customer_name,
        orderRecord.customer_email,
        orderRecord.shipping_address,
        orderRecord.total_amount,
        orderRecord.status,
        orderRecord.items
      ]);

      // Clear session cart
      db.run('DELETE FROM cart_items WHERE session_id = ?', [sessionId]);
    } else {
      db.createOrder(orderRecord);
    }

    res.json({
      success: true,
      message: 'Drop order confirmed! Streetwear dispatch initiated.',
      data: {
        orderId: orderRecord.id,
        trackingCode: orderRecord.tracking_code,
        customerName: orderRecord.customer_name,
        customerEmail: orderRecord.customer_email,
        totalAmount: orderRecord.total_amount,
        estimatedDelivery: orderRecord.estimated_delivery,
        status: orderRecord.status,
        items: items
      }
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, error: 'Checkout failed. Please try again.' });
  }
});

// GET /api/orders/:orderId - Order tracking lookup
router.get('/:orderId', (req, res) => {
  try {
    const db = getDb();
    const { orderId } = req.params;

    let order = null;

    if (db.type === 'sqlite') {
      order = db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
    } else {
      order = db.getOrder(orderId);
    }

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order ID not found' });
    }

    const parsedItems = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;

    res.json({
      success: true,
      data: {
        ...order,
        items: parsedItems,
        timeline: [
          { status: 'Order Confirmed', completed: true, timestamp: order.created_at },
          { status: 'Quality Inspected & Authenticated', completed: true, timestamp: 'Same Day' },
          { status: 'Express Courier Dispatched', completed: order.status !== 'confirmed', timestamp: '1-2 Days' },
          { status: 'Delivered', completed: order.status === 'delivered', timestamp: '3-4 Days' }
        ]
      }
    });
  } catch (error) {
    console.error('Error fetching order status:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve order status' });
  }
});

module.exports = router;
