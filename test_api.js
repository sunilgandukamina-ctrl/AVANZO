const http = require('http');
const app = require('./server/app');

const PORT = 3099;
const TEST_SESSION_ID = `test_session_${Date.now()}`;
let server;

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': TEST_SESSION_ID,
        ...(options.headers || {})
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log(`🚀 Starting AVANZO Backend Integration Test Suite (Session: ${TEST_SESSION_ID})...\n`);
  let passed = 0;
  let failed = 0;

  function assert(condition, name) {
    if (condition) {
      console.log(`  ✅ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${name}`);
      failed++;
    }
  }

  server = app.listen(PORT, async () => {
    try {
      // 1. Health check
      console.log('1. Testing Health Endpoint:');
      const health = await request({ path: '/api/health', method: 'GET' });
      assert(health.status === 200 && health.body.status === 'online', 'Health endpoint returns 200 OK');

      // 2. Products List
      console.log('\n2. Testing Products & Filter APIs:');
      const products = await request({ path: '/api/products', method: 'GET' });
      assert(products.status === 200 && Array.isArray(products.body.data) && products.body.data.length >= 4, 'Fetched catalog products successfully');

      const filtered = await request({ path: '/api/products?wash=Vintage', method: 'GET' });
      assert(filtered.status === 200 && filtered.body.data.length > 0 && filtered.body.data[0].wash.includes('Vintage'), 'Filter by wash works');

      const sorted = await request({ path: '/api/products?sortBy=price-asc', method: 'GET' });
      const prices = sorted.body.data.map(p => p.price);
      const isSorted = prices.every((val, i, arr) => !i || arr[i - 1] <= val);
      assert(sorted.status === 200 && isSorted, 'Sort by price ascending works');

      const singleProduct = await request({ path: '/api/products/1', method: 'GET' });
      assert(singleProduct.status === 200 && singleProduct.body.data.id === 1, 'Product detail by ID works');

      // 3. Cart API
      console.log('\n3. Testing Cart Management:');
      const addToCart = await request({
        path: '/api/cart',
        method: 'POST'
      }, {
        productId: 1,
        size: '32',
        quantity: 2
      });
      assert(addToCart.status === 200 && addToCart.body.success, 'Added product to drop cart');

      const cart = await request({ path: '/api/cart', method: 'GET' });
      assert(cart.status === 200 && cart.body.data.items.length > 0, 'Fetched cart contents');
      assert(cart.body.data.itemCount === 2, `Cart item count verified (expected 2, got ${cart.body.data.itemCount})`);
      assert(cart.body.data.subtotal === 3398.00, `Cart subtotal correctly calculated (₹3398.00)`);

      const cartItemId = cart.body.data.items[0].id;
      const updateCart = await request({
        path: `/api/cart/${cartItemId}`,
        method: 'PUT'
      }, {
        quantity: 3
      });
      assert(updateCart.status === 200, 'Updated cart item quantity');

      const updatedCart = await request({ path: '/api/cart', method: 'GET' });
      assert(updatedCart.body.data.itemCount === 3, 'Updated cart reflects quantity 3');

      // 4. Wishlist API
      console.log('\n4. Testing Wishlist API:');
      const toggleWishlist = await request({
        path: '/api/wishlist/toggle',
        method: 'POST'
      }, {
        productId: 2
      });
      assert(toggleWishlist.status === 200 && toggleWishlist.body.isWishlisted === true, 'Toggled item into wishlist');

      const wishlist = await request({ path: '/api/wishlist', method: 'GET' });
      assert(wishlist.status === 200 && wishlist.body.data.productIds.includes(2), 'Wishlist contains product ID 2');

      // 5. Newsletter API
      console.log('\n5. Testing Newsletter Drop Alert API:');
      const uniqueEmail = `tester_${Date.now()}@avanzo.style`;
      const newsletter = await request({
        path: '/api/newsletter/subscribe',
        method: 'POST'
      }, {
        email: uniqueEmail
      });
      assert(newsletter.status === 200 && newsletter.body.success, 'Subscribed email to drop alert');

      const dupeNewsletter = await request({
        path: '/api/newsletter/subscribe',
        method: 'POST'
      }, {
        email: uniqueEmail
      });
      assert(dupeNewsletter.status === 200 && dupeNewsletter.body.alreadySubscribed, 'Gracefully handles duplicate subscription');

      // 6. Checkout & Orders API
      console.log('\n6. Testing Checkout & Order Tracking:');
      const checkout = await request({
        path: '/api/orders/checkout',
        method: 'POST'
      }, {
        customerName: 'Kenzo Shibuya',
        customerEmail: uniqueEmail,
        shippingAddress: '42 Harajuku St, Shibuya-ku, Tokyo',
        items: updatedCart.body.data.items,
        totalAmount: updatedCart.body.data.subtotal
      });

      assert(checkout.status === 200 && checkout.body.success && checkout.body.data.orderId, `Order placed successfully (${checkout.body?.data?.orderId})`);

      const orderId = checkout.body.data.orderId;
      const orderTrack = await request({ path: `/api/orders/${orderId}`, method: 'GET' });
      assert(orderTrack.status === 200 && orderTrack.body.data.id === orderId, 'Retrieved live order tracking data');
      assert(orderTrack.body.data.timeline.length === 4, 'Order tracking contains 4-stage fulfillment timeline');

      // 7. Verify Cart is cleared after checkout
      const cartAfterCheckout = await request({ path: '/api/cart', method: 'GET' });
      assert(cartAfterCheckout.body.data.items.length === 0, 'Cart cleared automatically after checkout');

      // 8. Admin Control Center APIs
      console.log('\n8. Testing Admin Control Center APIs:');
      
      // Login
      const adminLogin = await request({
        path: '/api/admin/login',
        method: 'POST'
      }, { pin: 'absalejelljaoge' });
      assert(adminLogin.status === 200 && adminLogin.body.success && adminLogin.body.token, 'Admin security login works with key');

      // Stats
      const adminStats = await request({ path: '/api/admin/stats', method: 'GET' });
      assert(adminStats.status === 200 && adminStats.body.data.totalOrders >= 1 && adminStats.body.data.totalProducts >= 9, 'Admin stats computes revenue and active products');

      // Products CRUD via Admin
      const newProductRes = await request({
        path: '/api/admin/products',
        method: 'POST'
      }, {
        name: 'Acid Bleach Tactical Vest',
        category: 'ACCESSORIES',
        price: 1299,
        original_price: 2499,
        stock_quantity: 30,
        wash: 'Acid Bleach',
        fit: 'Tactical Boxy',
        available_sizes: ['S', 'M', 'L']
      });
      assert(newProductRes.status === 200 && newProductRes.body.success && newProductRes.body.data.id, 'Admin created new product drop');
      const createdProdId = newProductRes.body.data.id;

      // Update Product
      const updateProdRes = await request({
        path: `/api/admin/products/${createdProdId}`,
        method: 'PUT'
      }, {
        price: 1399,
        stock_quantity: 45
      });
      assert(updateProdRes.status === 200 && updateProdRes.body.data.price === 1399, 'Admin updated product price and stock');

      // Delete Product
      const deleteProdRes = await request({
        path: `/api/admin/products/${createdProdId}`,
        method: 'DELETE'
      });
      assert(deleteProdRes.status === 200 && deleteProdRes.body.success, 'Admin deleted product drop');

      // Orders Status Transition
      const updateOrderStatus = await request({
        path: `/api/admin/orders/${orderId}/status`,
        method: 'PUT'
      }, { status: 'shipped' });
      assert(updateOrderStatus.status === 200 && updateOrderStatus.body.data.status === 'shipped', 'Admin transitioned order status to shipped');

      // Coupons CRUD
      const createCoupon = await request({
        path: '/api/admin/coupons',
        method: 'POST'
      }, {
        code: 'TESTDROP30',
        discount_type: 'percent',
        discount_value: 30,
        min_order: 1500
      });
      assert(createCoupon.status === 200 && createCoupon.body.data.code === 'TESTDROP30', 'Admin created custom discount coupon');

      const deleteCoupon = await request({
        path: '/api/admin/coupons/TESTDROP30',
        method: 'DELETE'
      });
      assert(deleteCoupon.status === 200 && deleteCoupon.body.success, 'Admin deactivated coupon');

      // Storefront Settings & Customizer
      const getPublicSettings = await request({ path: '/api/settings', method: 'GET' });
      assert(getPublicSettings.status === 200 && getPublicSettings.body.data.font_heading, 'Public retrieved storefront settings and fonts');

      const getSettings = await request({ path: '/api/admin/settings', method: 'GET' });
      assert(getSettings.status === 200 && getSettings.body.data.marquee_text, 'Admin retrieved storefront settings');

      const updateSettings = await request({
        path: '/api/admin/settings',
        method: 'PUT'
      }, {
        primary_color: '#2D5BFF',
        font_heading: 'Anybody',
        product_layout: 'hybrid',
        hero_title_highlight: 'UNCONVENTIONAL',
        free_shipping_threshold: '1999',
        vault_status: 'OPEN'
      });
      assert(updateSettings.status === 200 && updateSettings.body.success, 'Admin updated live storefront customizer parameters');

      const verifyPublicSettings = await request({ path: '/api/settings', method: 'GET' });
      assert(verifyPublicSettings.status === 200 && verifyPublicSettings.body.data.primary_color === '#2D5BFF', 'Public settings verified dynamic color synchronization');

      console.log(`\n======================================================`);
      console.log(`🎯 Test Summary: ${passed} passed, ${failed} failed.`);
      console.log(`======================================================\n`);

      server.close(() => {
        process.exit(failed > 0 ? 1 : 0);
      });
    } catch (err) {
      console.error('Test execution error:', err);
      if (server) server.close();
      process.exit(1);
    }
  });
}

runTests();
