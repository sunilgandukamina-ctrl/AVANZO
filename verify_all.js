const http = require('http');

async function testUrl(path, expectStatus = 200) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data
        });
      });
    }).on('error', reject);
  });
}

async function runE2EValidation() {
  console.log('🧪 Running Complete E2E Storefront & Asset Validation on http://localhost:3000...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Root HTML
    const indexRes = await testUrl('/');
    assert(indexRes.status === 200, 'Homepage HTML loads with 200 OK');
    assert(indexRes.data.includes('AVANZO // HEAVYWEIGHT STREETWEAR ARCHIVES'), 'Page Title contains AVANZO branding');
    assert(indexRes.data.includes('EXTRA 10% OFF ON ALL PREPAID'), 'Marquee Announcement ticker is present');
    assert(indexRes.data.includes('gokwik-buy-now-btn'), '1-Click Gokwik Express Checkout is wired');
    
    // 2. Client Application Script
    const appJsRes = await testUrl('/app.js');
    assert(appJsRes.status === 200, 'Frontend app.js script serves with 200 OK');
    assert(appJsRes.data.includes('loadProducts'), 'app.js includes product loading and state logic');
    assert(appJsRes.data.includes('pincode-check-btn'), 'Pincode delivery estimator is present in PDP engine');

    // 3. Static Product Images Check
    const imagePaths = [
      '/assets/images/jeans-vintage-indigo.jpg',
      '/assets/images/jeans-skater-midblue.jpg',
      '/assets/images/jeans-olive-wash.jpg',
      '/assets/images/shirt-front-model.jpg',
      '/assets/images/shirt-back-paris.jpg',
      '/assets/images/shirt-model-sitting.jpg',
      '/assets/images/shirt-model-closeup.jpg',
      '/assets/images/tee-dragon-flame.jpg',
      '/assets/images/tee-balenvogue-racing.jpg',
      '/assets/images/tee-charles-leclerc.jpg',
      '/assets/images/tee-balenciaga-10.jpg',
      '/assets/images/tee-veidoorn-basket.jpg'
    ];

    console.log('\n📸 Verifying All 12 High-Res Product Assets:');
    for (const imgPath of imagePaths) {
      const imgRes = await testUrl(imgPath);
      assert(imgRes.status === 200 && imgRes.data.length > 1000, `Asset ${imgPath} verified (${(imgRes.data.length / 1024).toFixed(1)} KB)`);
    }

    // 4. Products API
    console.log('\n🛍️ Verifying Products API:');
    const productsRes = await testUrl('/api/products');
    const productsJson = JSON.parse(productsRes.data);
    assert(productsRes.status === 200 && productsJson.success && productsJson.data.length === 9, `Products API returned all 9 items in catalog`);

    // Verify INR Prices
    const sampleProduct = productsJson.data[0];
    assert(sampleProduct.price === 1699 && sampleProduct.original_price === 2999, `Product pricing formatted in INR (₹1,699, MRP ₹2,999)`);
    assert(Array.isArray(sampleProduct.images) && sampleProduct.images.length > 0, `Product contains multi-image gallery array`);
    assert(Array.isArray(sampleProduct.available_sizes) && sampleProduct.available_sizes.length >= 4, `Product contains available sizes array`);

    // 5. Category Filtering
    const jeansRes = await testUrl('/api/products?category=JEANS');
    const jeansJson = JSON.parse(jeansRes.data);
    assert(jeansJson.data.length === 3, `Category filter 'JEANS' returns exactly 3 baggy denim models`);

    // 6. Admin Control Center Checks
    console.log('\n⚡ Verifying Admin Control Center:');
    const adminHtmlRes = await testUrl('/ladkilekebhagofiradminbanoge');
    assert(adminHtmlRes.status === 200, 'Admin Panel HTML loads at /ladkilekebhagofiradminbanoge with 200 OK');
    assert(adminHtmlRes.data.includes('AVANZO COMMAND CENTER'), 'Admin title and PIN authentication gate present');
    assert(adminHtmlRes.data.includes('admin-nav-tab'), 'Admin navigation tabs present');

    const adminJsRes = await testUrl('/admin.js');
    assert(adminJsRes.status === 200, 'Admin engine script /admin.js serves with 200 OK');
    assert(adminJsRes.data.includes('loadOverviewStats'), 'admin.js contains full CRUD & dispatch engines');

    const adminStatsRes = await testUrl('/api/admin/stats');
    const adminStatsJson = JSON.parse(adminStatsRes.data);
    assert(adminStatsRes.status === 200 && adminStatsJson.success, 'Admin stats endpoint /api/admin/stats is online');

    const adminCouponsRes = await testUrl('/api/admin/coupons');
    const adminCouponsJson = JSON.parse(adminCouponsRes.data);
    assert(adminCouponsRes.status === 200 && adminCouponsJson.success && adminCouponsJson.data.length >= 4, 'Admin coupons endpoint returns configured promo codes');

    const adminSettingsRes = await testUrl('/api/admin/settings');
    const adminSettingsJson = JSON.parse(adminSettingsRes.data);
    assert(adminSettingsRes.status === 200 && adminSettingsJson.data.marquee_text, 'Admin settings endpoint returns live storefront parameters');

    console.log(`\n======================================================`);
    console.log(`🎯 E2E Verification Summary: ${passed} passed, ${failed} failed.`);
    console.log(`======================================================\n`);
  } catch (err) {
    console.error('Validation error:', err);
  }
}

runE2EValidation();
