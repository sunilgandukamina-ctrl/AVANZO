const { getDb } = require('./db');

const initialProducts = [
  {
    id: 1,
    name: 'Vintage Indigo Whiskered Baggy Jeans',
    slug: 'vintage-indigo-whiskered-baggy',
    description: 'Ultra-wide skater silhouette engineered from 14.5oz heavyweight Japanese raw twill denim. Features vintage thigh whiskering, deep curved coin pockets, reinforced double-needle stitching, and custom aged nickel button fly. Tailored for extreme stacking over chunky sneakers.',
    category: 'JEANS',
    price: 1699.00,
    original_price: 2999.00,
    wash: 'Vintage Indigo Whiskered',
    fit: 'Super Wide Skater',
    tag: 'VIRAL DROP',
    badge_style: 'duct-tape-red',
    image_url: '/assets/images/jeans-vintage-indigo.jpg',
    images: JSON.stringify([
      '/assets/images/jeans-vintage-indigo.jpg',
      '/assets/images/shirt-front-model.jpg'
    ]),
    available_sizes: JSON.stringify(['28', '30', '32', '34', '36', '38']),
    stock_quantity: 42,
    rating: 4.9,
    details: JSON.stringify({
      gsm_weight: '14.5oz Heavyweight Raw Denim',
      material: '100% Japanese Ring-Spun Cotton',
      hardware: 'Custom Aged Nickel Button Fly & Rivets',
      pocketing: 'Deep Reinforced Drill Pocket Bags'
    })
  },
  {
    id: 2,
    name: 'Sky Blue Wide-Leg Skater Denim',
    slug: 'sky-blue-wide-leg-skater',
    description: 'Classic 90s skater loose fit in a clean mid-to-sky blue stone wash. Premium 100% rigid ring-spun cotton denim, high-rise relaxed waistband, and wide hem opening designed for effortless daily rotation.',
    category: 'JEANS',
    price: 1599.00,
    original_price: 2799.00,
    wash: 'Sky Blue Bleach Wash',
    fit: 'Wide Leg Loose',
    tag: 'BESTSELLER',
    badge_style: 'duct-tape',
    image_url: '/assets/images/jeans-skater-midblue.jpg',
    images: JSON.stringify([
      '/assets/images/jeans-skater-midblue.jpg',
      '/assets/images/shirt-model-sitting.jpg'
    ]),
    available_sizes: JSON.stringify(['28', '30', '32', '34', '36']),
    stock_quantity: 35,
    rating: 5.0,
    details: JSON.stringify({
      gsm_weight: '13.8oz Bleached Rigid Denim',
      material: '100% Pure Ring-Spun Cotton',
      hardware: 'Brutalist Matte Silver Shank Button',
      pocketing: 'Dual Rear Pockets with Signature Arc Stitch'
    })
  },
  {
    id: 3,
    name: 'Vintage Olive Tint Faded Baggy Jeans',
    slug: 'vintage-olive-tint-faded-baggy',
    description: 'Underground grunge aesthetic featuring heavy mineral overdye and subtle olive-grey fades. Built with heavy-duty pocket bags, triple chain-stitched seams, and signature AVANZO brutalist debossed leather patch.',
    category: 'JEANS',
    price: 1749.00,
    original_price: 3199.00,
    wash: 'Dirty Olive Mineral Overdye',
    fit: 'Extreme Baggy',
    tag: 'LIMITED ARCHIVE',
    badge_style: 'duct-tape-red',
    image_url: '/assets/images/jeans-olive-wash.jpg',
    images: JSON.stringify([
      '/assets/images/jeans-olive-wash.jpg'
    ]),
    available_sizes: JSON.stringify(['30', '32', '34', '36', '38']),
    stock_quantity: 20,
    rating: 4.8,
    details: JSON.stringify({
      gsm_weight: '14.2oz Overdyed Mineral Denim',
      material: '100% Combed Cotton Denim',
      hardware: 'Oxidized Gunmetal Rivets',
      pocketing: 'Extra Deep Front & Back Pockets'
    })
  },
  {
    id: 4,
    name: 'NEW YORK / PARIS Zipper Boxy Overshirt',
    slug: 'new-york-paris-zipper-overshirt',
    description: 'Signature runway piece featured in our Tokyo Night Lookbook. Crafted from crisp structured poplin canvas with full metallic front zipper, Cuban camp collar, bold typography "NEW YORK" chest print and "PARIS" back branding. Drop shoulders with wide elbow-length sleeves.',
    category: 'OVERSHIRTS',
    price: 1899.00,
    original_price: 3499.00,
    wash: 'Crisp Optical White',
    fit: 'Boxy Drop-Shoulder',
    tag: 'LOOKBOOK HERO',
    badge_style: 'duct-tape-red',
    image_url: '/assets/images/shirt-front-model.jpg',
    images: JSON.stringify([
      '/assets/images/shirt-front-model.jpg',
      '/assets/images/shirt-back-paris.jpg',
      '/assets/images/shirt-model-sitting.jpg',
      '/assets/images/shirt-model-closeup.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
    stock_quantity: 25,
    rating: 5.0,
    details: JSON.stringify({
      gsm_weight: '240 GSM Structured Poplin Canvas',
      material: '100% Premium Matte Cotton Poplin',
      hardware: 'Heavy Duty Metal Two-Way YKK Zip',
      pocketing: 'Clean Dual Internal Slit Pockets'
    })
  },
  {
    id: 5,
    name: 'Dragon Flame Contrast Stitch Oversized Tee',
    slug: 'dragon-flame-contrast-stitch-tee',
    description: '300 GSM ultra-heavyweight combed organic cotton. High-density chrome dragon and crimson flame artwork screenprint with signature exposed contrast red overlock stitching along the seams and dropped shoulders.',
    category: 'T-SHIRTS',
    price: 999.00,
    original_price: 1999.00,
    wash: 'Deep Carbon Black',
    fit: 'Boxy Oversized',
    tag: 'MOST WANTED',
    badge_style: 'duct-tape-red',
    image_url: '/assets/images/tee-dragon-flame.jpg',
    images: JSON.stringify([
      '/assets/images/tee-dragon-flame.jpg',
      '/assets/images/tees-collection-grid.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
    stock_quantity: 65,
    rating: 4.9,
    details: JSON.stringify({
      gsm_weight: '300 GSM Heavyweight Terry Cotton',
      material: '100% Combed Compact Cotton',
      collar: '1.25" Thick Lycra Rib Knit Collar',
      stitching: 'Reinforced Red Contrast Overlock'
    })
  },
  {
    id: 6,
    name: 'Balenvogue Racing Contrast Piping Tee',
    slug: 'balenvogue-racing-piping-tee',
    description: 'Inspired by European racing heritage. Features aerodynamic white piping contours, embroidered red Balenvogue chest emblem, thick 1.25-inch rib knit collar, and breathable 280 GSM cotton.',
    category: 'T-SHIRTS',
    price: 949.00,
    original_price: 1899.00,
    wash: 'Jet Black / White Piping',
    fit: 'Motorsport Boxy',
    tag: 'HOT DROP',
    badge_style: 'duct-tape',
    image_url: '/assets/images/tee-balenvogue-racing.jpg',
    images: JSON.stringify([
      '/assets/images/tee-balenvogue-racing.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    stock_quantity: 50,
    rating: 4.8,
    details: JSON.stringify({
      gsm_weight: '280 GSM Bio-Washed Cotton',
      material: '100% Pre-Shrunk Single Jersey',
      features: 'Full Front & Back White Arc Piping',
      print: 'High-Density 3D Rubber Chest Print'
    })
  },
  {
    id: 7,
    name: 'Charles Leclerc F1 Racing Cream Oversized Tee',
    slug: 'charles-leclerc-f1-cream-tee',
    description: 'Motorsport edition crafted in natural unbleached ecru cotton. Contrasting black curve piping with vibrant red F1 Charles Leclerc typography. Heavyweight 290 GSM with pre-shrunk finish.',
    category: 'T-SHIRTS',
    price: 1099.00,
    original_price: 2199.00,
    wash: 'Raw Ecru Cream',
    fit: 'Drop Shoulder Oversized',
    tag: 'F1 EDITION',
    badge_style: 'duct-tape-red',
    image_url: '/assets/images/tee-charles-leclerc.jpg',
    images: JSON.stringify([
      '/assets/images/tee-charles-leclerc.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
    stock_quantity: 40,
    rating: 4.9,
    details: JSON.stringify({
      gsm_weight: '290 GSM Natural Unbleached Cotton',
      material: '100% Organic Super-Combed Cotton',
      features: 'Dual Side Contrast Arch Paneling',
      print: 'Durable Plastisol High-Res Screenprint'
    })
  },
  {
    id: 8,
    name: 'Balenciaga 10 Red Football Jersey Streetwear Tee',
    slug: 'balenciaga-10-red-jersey-tee',
    description: 'High-fashion blokecore hybrid featuring colorblock sleeves, bold "10" varsity numbers, rubberized chest logo, and ultra-durable moisture-wicking heavy mesh-cotton construction.',
    category: 'T-SHIRTS',
    price: 1199.00,
    original_price: 2399.00,
    wash: 'Racer Red / White Block',
    fit: 'Oversized Athletic Fit',
    tag: 'BLOKECORE VIRAL',
    badge_style: 'duct-tape',
    image_url: '/assets/images/tee-balenciaga-10.jpg',
    images: JSON.stringify([
      '/assets/images/tee-balenciaga-10.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    stock_quantity: 30,
    rating: 5.0,
    details: JSON.stringify({
      gsm_weight: '260 GSM Engineered Poly-Cotton Mesh',
      material: 'Breathable Honeycomb Knit Body',
      features: 'Split Hem with Extended Tail',
      print: 'Thermal Transfer Vinyl Numbers'
    })
  },
  {
    id: 9,
    name: 'Veidoorn Basketball Black Graphic Streetwear Tee',
    slug: 'veidoorn-basketball-black-tee',
    description: 'Cyber-punk angular typography print with athletic shoulder panels. Thick crew neck collar, dropped armholes, and 280 GSM heavyweight soft-touch cotton.',
    category: 'T-SHIRTS',
    price: 899.00,
    original_price: 1799.00,
    wash: 'Black / White Monochrome',
    fit: 'Wide Boxy Fit',
    tag: 'STREET ESSENTIAL',
    badge_style: 'duct-tape',
    image_url: '/assets/images/tee-veidoorn-basket.jpg',
    images: JSON.stringify([
      '/assets/images/tee-veidoorn-basket.jpg'
    ]),
    available_sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    stock_quantity: 48,
    rating: 4.7,
    details: JSON.stringify({
      gsm_weight: '280 GSM Cotton Jersey',
      material: '100% Ring-Spun Cotton',
      collar: 'Seamless Double-Needle 7/8" Collar',
      print: 'Silkscreen Monochromatic Graphic'
    })
  }
];

function seed() {
  const db = getDb();
  console.log('[SEED] Seeding database...');

  if (db.type === 'sqlite') {
    const existing = db.get('SELECT COUNT(*) as count FROM products');
    if (existing && existing.count > 0) {
      console.log(`[SEED] Database already has ${existing.count} products. Updating records.`);
    }

    db.exec('DELETE FROM products');
    const insertStmt = `
      INSERT INTO products (id, name, slug, description, category, price, original_price, wash, fit, tag, badge_style, image_url, images, available_sizes, stock_quantity, rating, details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (const p of initialProducts) {
      db.run(insertStmt, [
        p.id,
        p.name,
        p.slug,
        p.description,
        p.category,
        p.price,
        p.original_price,
        p.wash,
        p.fit,
        p.tag,
        p.badge_style,
        p.image_url,
        p.images,
        p.available_sizes,
        p.stock_quantity,
        p.rating,
        p.details
      ]);
    }
  } else {
    // JSON store
    db.saveProducts(initialProducts);
  }

  console.log(`[SEED] Successfully seeded ${initialProducts.length} products!`);
}

if (require.main === module) {
  seed();
}

module.exports = { seed, initialProducts };
