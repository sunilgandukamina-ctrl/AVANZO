// =========================================================================
// AVANZO STREETWEAR — CLIENT APPLICATION ENGINE (Jnorss-Inspired)
// =========================================================================

(function () {
  'use strict';

  // Global State
  const state = {
    sessionId: localStorage.getItem('avanzo_session_id') || ('sess_' + Math.random().toString(36).substring(2, 11)),
    theme: localStorage.getItem('avanzo_theme') || 'light',
    language: localStorage.getItem('avanzo_lang') || 'en',
    products: [],
    categories: ['ALL', 'JEANS', 'T-SHIRTS', 'OVERSHIRTS'],
    filters: {
      category: 'ALL',
      wash: '',
      size: '',
      sortBy: 'newest',
      search: ''
    },
    cart: {
      items: [],
      subtotal: 0,
      itemCount: 0,
      freeShippingThreshold: 1999.00,
      appliedCoupon: null,
      discountAmount: 0
    },
    wishlistIds: JSON.parse(localStorage.getItem('avanzo_wishlist') || '[]'),
    pdpProduct: null,
    pdpSelectedSize: null,
    pdpSelectedImageIdx: 0,
    pdpQuantity: 1
  };

  localStorage.setItem('avanzo_session_id', state.sessionId);

  // -------------------------------------------------------------------------
  // Multi-Language i18n Dictionary
  // -------------------------------------------------------------------------
  const i18n = {
    en: {
      nav_all_drops: "ALL DROPS",
      nav_jeans: "BAGGY JEANS",
      nav_tees: "GRAPHIC TEES",
      nav_overshirts: "OVERSHIRTS",
      nav_lookbook: "LOOKBOOK",
      nav_track_order: "TRACK ORDER",
      nav_cart: "CART",
      brand_tagline: "// ARCHIVE 2026",
      theme_dark_btn: "DARK",
      theme_light_btn: "LIGHT",
      ticker_prepaid: "⚡ EXTRA 10% OFF ON ALL PREPAID & UPI ORDERS",
      ticker_shipping: "FREE EXPRESS SHIPPING ALL OVER INDIA ON ORDERS > ₹1,999",
      ticker_drop: "🔥 DROP 01 LIVE: 14.5OZ JAPANESE RAW DENIM & 300 GSM TEES",
      ticker_cod: "CASH ON DELIVERY (COD) AVAILABLE PAN-INDIA",
      ticker_dispatch: "📦 SAME DAY DISPATCH BEFORE 2:00 PM",
      ticker_exchange: "7-DAY HASSLE-FREE SIZE EXCHANGES",
      hero_drop_badge: "DROP 01 ARCHIVES",
      hero_vault_qty: "LIMITED VAULT QUANTITY",
      hero_title_1: "ENGINEERED",
      hero_title_2: "FOR THE",
      hero_title_highlight: "UNCONVENTIONAL",
      hero_desc: "14.5oz Heavyweight Japanese Denim, 300+ GSM Custom Combed Organic Cotton, and aggressive boxy silhouettes. Designed for effortless stacking, raw movement, and pure street energy.",
      hero_explore_btn: "EXPLORE THE DROP [ 9 PIECES ]",
      hero_lookbook_btn: "VIEW LOOKBOOK 📸",
      hero_stat1: "Raw Selvedge Denim",
      hero_stat2: "Combed Cotton Terry",
      hero_stat3: "Fast Dispatch",
      hero_featured_tag: "FEATURED LOOK",
      hero_view_fit_btn: "VIEW FIT",
      usp_shipping_title: "FREE PAN-INDIA DELIVERY",
      usp_shipping_sub: "On all orders above ₹1,999",
      usp_fabric_title: "300+ GSM HEAVY FABRIC",
      usp_fabric_sub: "14.5oz Japanese denim & cotton",
      usp_payment_title: "COD & INSTANT UPI",
      usp_payment_sub: "Extra 10% off on prepaid orders",
      usp_exchange_title: "7-DAY EASY EXCHANGES",
      usp_exchange_sub: "Doorstep size pickup & exchange",
      cat_badge: "CURRENT DROP ARCHIVES",
      cat_heading: "THE VAULT COLLECTION",
      filter_all: "ALL [9]",
      filter_jeans: "BAGGY JEANS [3]",
      filter_tees: "GRAPHIC TEES [5]",
      filter_overshirts: "OVERSHIRTS [1]",
      opt_wash_all: "FILTER BY WASH (ALL)",
      opt_wash_vintage: "VINTAGE WHISKERED",
      opt_wash_skyblue: "SKY BLUE STONE",
      opt_wash_olive: "MINERAL OLIVE",
      opt_wash_black: "DEEP CARBON BLACK",
      opt_wash_cream: "RAW ECRU CREAM",
      opt_wash_red: "RACER RED",
      opt_sort_newest: "SORT: NEWEST FIRST",
      opt_sort_low: "PRICE: LOW TO HIGH",
      opt_sort_high: "PRICE: HIGH TO LOW",
      opt_sort_rating: "HIGHEST RATED (5★)",
      catalog_init: "INITIALIZING VAULT ARCHIVES...",
      lb_badge: "STREET EDITORIAL // TOKYO NIGHTS",
      lb_heading: "THE ARCHIVE LOOKBOOK",
      lb_desc: "Captured raw in Tokyo backstreets. Unstructured drapes, extreme stacking over sneakers, and functional hardware.",
      btn_shop_fit: "SHOP THIS FIT",
      reviews_rating: "4.9/5 RATED BY 480+ CUSTOMERS",
      reviews_heading: "AUTHENTICATED STREET REPUTATION",
      review_verified: "VERIFIED BUYER",
      news_badge: "VIP SYNDICATE ACCESS",
      news_heading: "NEVER MISS A LIMITED DROP",
      news_desc: "Subscribe to secret archive releases, private restocks, and get an instant ₹200 DISCOUNT CODE on your first order.",
      news_placeholder: "ENTER YOUR EMAIL FOR ₹200 OFF...",
      news_claim_btn: "CLAIM ₹200 OFF",
      ft_manifesto: "High-contrast brutalist streetwear conceived for the fearless generation. Engineered with 14.5oz raw Japanese denim, 300+ GSM terry cotton, and custom heavy hardware.",
      ft_vault_status: "STORE STATUS: VAULT OPEN & DISPATCHING",
      ft_collections_title: "COLLECTIONS",
      ft_care_title: "CUSTOMER CARE",
      ft_size_guide: "Size Guide Chart",
      ft_exchange_policy: "Exchange Policy",
      ft_shipping_terms: "Shipping Terms",
      ft_payments_title: "PAYMENTS ACCEPTED",
      ft_copyright: "© 2026 AVANZO STREETWEAR PVT LTD. ALL RIGHTS RESERVED.",
      ft_tagline: "DESIGNED FOR HIGH-FIDELITY STREET CULTURE."
    },
    hi: {
      nav_all_drops: "सभी ड्रॉप्स",
      nav_jeans: "बैगी जीन्स",
      nav_tees: "ग्राफिक टीज़",
      nav_overshirts: "ओवरशर्ट्स",
      nav_lookbook: "लुकबुक",
      nav_track_order: "ऑर्डर ट्रैक करें",
      nav_cart: "कार्ट",
      brand_tagline: "// आर्काइव 2026",
      theme_dark_btn: "डार्क",
      theme_light_btn: "लाइट",
      ticker_prepaid: "⚡ सभी प्रीपेड और यूपीआई ऑर्डर्स पर 10% अतिरिक्त छूट",
      ticker_shipping: "₹1,999 से अधिक के ऑर्डर्स पर पूरे भारत में मुफ्त डिलीवरी",
      ticker_drop: "🔥 ड्रॉप 01 लाइव: 14.5OZ जापानी रॉ डेनिम और 300 GSM टीज़",
      ticker_cod: "कैश ऑन डिलीवरी (COD) पूरे भारत में उपलब्ध",
      ticker_dispatch: "📦 दोपहर 2:00 बजे से पहले उसी दिन डिस्पैच",
      ticker_exchange: "7-दिनों में आसान साइज़ एक्सचेंज",
      hero_drop_badge: "ड्रॉप 01 आर्काइव",
      hero_vault_qty: "सीमित वॉल्ट मात्रा",
      hero_title_1: "अनूठे अंदाज़",
      hero_title_2: "के लिए",
      hero_title_highlight: "इंजीनियर्ड",
      hero_desc: "14.5oz भारी जापानी डेनिम, 300+ GSM कॉम्बेड ऑर्गेनिक कॉटन और बेहतरीन बॉक्सी कट। बेहतरीन स्टाइल और शुद्ध स्ट्रीटवियर एनर्जी।",
      hero_explore_btn: "कलेक्शन देखें [ 9 प्रोडक्ट्स ]",
      hero_lookbook_btn: "लुकबुक देखें 📸",
      hero_stat1: "रॉ सेल्वेज डेनिम",
      hero_stat2: "कॉम्बेड कॉटन टेरी",
      hero_stat3: "तेज़ डिस्पैच",
      hero_featured_tag: "फीचर्ड लुक",
      hero_view_fit_btn: "फिट देखें",
      usp_shipping_title: "पूरे भारत में मुफ्त डिलीवरी",
      usp_shipping_sub: "₹1,999 से ऊपर के सभी ऑर्डर्स पर",
      usp_fabric_title: "300+ GSM भारी कपड़ा",
      usp_fabric_sub: "14.5oz जापानी डेनिम और कॉटन",
      usp_payment_title: "सीओडी और तुरंत यूपीआई",
      usp_payment_sub: "प्रीपेड ऑर्डर्स पर 10% अतिरिक्त छूट",
      usp_exchange_title: "7-दिन आसान एक्सचेंज",
      usp_exchange_sub: "घर बैठे साइज़ पिकअप और एक्सचेंज",
      cat_badge: "लाइव ड्रॉप आर्काइव",
      cat_heading: "द वॉल्ट कलेक्शन",
      filter_all: "सभी [9]",
      filter_jeans: "बैगी जीन्स [3]",
      filter_tees: "ग्राफिक टीज़ [5]",
      filter_overshirts: "ओवरशर्ट्स [1]",
      opt_wash_all: "वॉश अनुसार फिल्टर करें (सभी)",
      opt_wash_vintage: "विंटेज विस्कर्ड",
      opt_wash_skyblue: "स्काई ब्लू स्टोन",
      opt_wash_olive: "मिनरल ऑलिव",
      opt_wash_black: "डीप कार्बन ब्लैक",
      opt_wash_cream: "रॉ एक्रू क्रीम",
      opt_wash_red: "रेसर रेड",
      opt_sort_newest: "सॉर्ट: नवीनतम पहले",
      opt_sort_low: "कीमत: कम से ज्यादा",
      opt_sort_high: "कीमत: ज्यादा से कम",
      opt_sort_rating: "सर्वोच्च रेटेड (5★)",
      catalog_init: "वॉल्ट आर्काइव लोड हो रहा है...",
      lb_badge: "स्ट्रीट एडिटोरियल // टोक्यो नाइट्स",
      lb_heading: "द आर्काइव लुकबुक",
      lb_desc: "टोक्यो की गलियों से लाइव कैप्चर। स्नीकर्स पर शानदार स्टैकिंग और प्रीमियम स्ट्रीटवियर वाइब्स।",
      btn_shop_fit: "यह लुक खरीदें",
      reviews_rating: "480+ ग्राहकों द्वारा 4.9/5 रेटिंग",
      reviews_heading: "प्रमाणित स्ट्रीट प्रतिष्ठा",
      review_verified: "सत्यापित खरीदार",
      news_badge: "वीआईपी सिंडिकेट एक्सेस",
      news_heading: "कोई भी लिमिटेड ड्रॉप न चूकें",
      news_desc: "सीक्रेट रिलीज़ और रीस्टॉक अपडेट्स पाएं, पहले ऑर्डर पर तुरंत ₹200 का डिस्काउंट कोड पाएं।",
      news_placeholder: "₹200 छूट के लिए ईमेल दर्ज करें...",
      news_claim_btn: "₹200 छूट पाएं",
      ft_manifesto: "हाई-कंट्रास्ट ब्रूटलिस्ट स्ट्रीटवियर। 14.5oz रॉ जापानी डेनिम, 300+ GSM टेरी कॉटन और हैवी हार्डवेयर के साथ तैयार।",
      ft_vault_status: "स्टोर स्थिति: वॉल्ट खुला है और डिस्पैच चालू है",
      ft_collections_title: "कलेक्शन",
      ft_care_title: "कस्टमर केयर",
      ft_size_guide: "साइज़ गाइड चार्ट",
      ft_exchange_policy: "एक्सचेंज पॉलिसी",
      ft_shipping_terms: "शिपिंग नियम",
      ft_payments_title: "स्वीकृत भुगतान",
      ft_copyright: "© 2026 AVANZO STREETWEAR PVT LTD. सर्वाधिकार सुरक्षित।",
      ft_tagline: "हाई-फिडेलिटी स्ट्रीट कल्चर के लिए डिज़ाइन किया गया।"
    },
    hn: {
      nav_all_drops: "ALL DROPS",
      nav_jeans: "BAGGY JEANS",
      nav_tees: "GRAPHIC TEES",
      nav_overshirts: "OVERSHIRTS",
      nav_lookbook: "LOOKBOOK",
      nav_track_order: "ORDER TRACK KARO",
      nav_cart: "CART",
      brand_tagline: "// ARCHIVE 2026",
      theme_dark_btn: "DARK",
      theme_light_btn: "WHITE",
      ticker_prepaid: "⚡ PREPAID & UPI ORDERS PAR EXTRA 10% OFF",
      ticker_shipping: "₹1,999 SE UPAR PAN-INDIA FREE DELIVERY",
      ticker_drop: "🔥 DROP 01 LIVE: 14.5OZ RAW JAPANESE DENIM & 300 GSM TEES",
      ticker_cod: "CASH ON DELIVERY (COD) POORE INDIA MEIN AVAILABLE",
      ticker_dispatch: "📦 2:00 PM SE PEHLE SAME DAY DISPATCH",
      ticker_exchange: "7-DAY EASY SIZE EXCHANGE",
      hero_drop_badge: "DROP 01 ARCHIVES",
      hero_vault_qty: "LIMITED VAULT QUANTITY",
      hero_title_1: "ENGINEERED FOR",
      hero_title_2: "PURE STREET",
      hero_title_highlight: "STREETWEAR",
      hero_desc: "14.5oz Heavyweight Japanese Denim, 300+ GSM Combed Organic Cotton, aur brutalist boxy fit. Sneaker stacking aur raw street energy ke liye designed.",
      hero_explore_btn: "DROP EXPLORE KARO [ 9 PIECES ]",
      hero_lookbook_btn: "LOOKBOOK DEKHO 📸",
      hero_stat1: "Raw Selvedge Denim",
      hero_stat2: "Combed Cotton Terry",
      hero_stat3: "Fast Dispatch",
      hero_featured_tag: "FEATURED LOOK",
      hero_view_fit_btn: "FIT DEKHO",
      usp_shipping_title: "FREE PAN-INDIA DELIVERY",
      usp_shipping_sub: "₹1,999 se upar sabhi orders par",
      usp_fabric_title: "300+ GSM HEAVY FABRIC",
      usp_fabric_sub: "14.5oz Japanese denim & cotton",
      usp_payment_title: "COD & INSTANT UPI",
      usp_payment_sub: "Prepaid orders par extra 10% off",
      usp_exchange_title: "7-DAY EASY EXCHANGES",
      usp_exchange_sub: "Doorstep size pickup & exchange",
      cat_badge: "CURRENT DROP ARCHIVES",
      cat_heading: "THE VAULT COLLECTION",
      filter_all: "ALL [9]",
      filter_jeans: "BAGGY JEANS [3]",
      filter_tees: "GRAPHIC TEES [5]",
      filter_overshirts: "OVERSHIRTS [1]",
      opt_wash_all: "WASH SE FILTER KARO (ALL)",
      opt_wash_vintage: "VINTAGE WHISKERED",
      opt_wash_skyblue: "SKY BLUE STONE",
      opt_wash_olive: "MINERAL OLIVE",
      opt_wash_black: "DEEP CARBON BLACK",
      opt_wash_cream: "RAW ECRU CREAM",
      opt_wash_red: "RACER RED",
      opt_sort_newest: "SORT: NAYA PEHLE",
      opt_sort_low: "PRICE: KAM SE JYADA",
      opt_sort_high: "PRICE: JYADA SE KAM",
      opt_sort_rating: "TOP RATED (5★)",
      catalog_init: "VAULT ARCHIVES LOAD HO RAHA HAI...",
      lb_badge: "STREET EDITORIAL // TOKYO NIGHTS",
      lb_heading: "THE ARCHIVE LOOKBOOK",
      lb_desc: "Tokyo backstreets se live shoot. Boxy cuts aur sneakers ke upar perfect stacking.",
      btn_shop_fit: "YEH FIT KHARIDO",
      reviews_rating: "480+ CUSTOMERS DWARA 4.9/5 RATED",
      reviews_heading: "AUTHENTICATED STREET REPUTATION",
      review_verified: "VERIFIED BUYER",
      news_badge: "VIP SYNDICATE ACCESS",
      news_heading: "LIMITED DROP KABHI MISS MAT KARO",
      news_desc: "Secret releases aur private restocks ke alerts pao, aur pehle order par flat ₹200 OFF code pao.",
      news_placeholder: "₹200 OFF KE LIYE EMAIL ENTER KARO...",
      news_claim_btn: "₹200 OFF CLAIM KARO",
      ft_manifesto: "High-contrast brutalist streetwear for fearless generation. 14.5oz raw Japanese denim aur 300+ GSM cotton se crafted.",
      ft_vault_status: "STORE STATUS: VAULT OPEN HAI & ORDERS DISPATCH HO RAHE HAIN",
      ft_collections_title: "COLLECTIONS",
      ft_care_title: "CUSTOMER CARE",
      ft_size_guide: "Size Guide Chart",
      ft_exchange_policy: "Exchange Policy",
      ft_shipping_terms: "Shipping Terms",
      ft_payments_title: "ACCEPTED PAYMENTS",
      ft_copyright: "© 2026 AVANZO STREETWEAR PVT LTD. ALL RIGHTS RESERVED.",
      ft_tagline: "HIGH-FIDELITY STREET CULTURE KE LIYE DESIGNED."
    }
  };

  // -------------------------------------------------------------------------
  // Theme Engine (Dark / White Mode)
  // -------------------------------------------------------------------------
  function applyTheme(theme) {
    state.theme = theme;
    localStorage.setItem('avanzo_theme', theme);
    const htmlEl = document.documentElement;
    const themeIcon = document.getElementById('theme-icon');
    const themeText = document.getElementById('theme-text');
    const mobileThemeIcon = document.getElementById('mobile-theme-icon');
    const mobileThemeText = document.getElementById('mobile-theme-text');

    const dict = i18n[state.language] || i18n.en;

    if (theme === 'dark') {
      htmlEl.classList.add('dark');
      if (themeIcon) themeIcon.innerText = '☀️';
      if (themeText) themeText.innerText = dict.theme_light_btn || 'LIGHT';
      if (mobileThemeIcon) mobileThemeIcon.innerText = '☀️';
      if (mobileThemeText) mobileThemeText.innerText = dict.theme_light_btn || 'LIGHT';
    } else {
      htmlEl.classList.remove('dark');
      if (themeIcon) themeIcon.innerText = '🌙';
      if (themeText) themeText.innerText = dict.theme_dark_btn || 'DARK';
      if (mobileThemeIcon) mobileThemeIcon.innerText = '🌙';
      if (mobileThemeText) mobileThemeText.innerText = dict.theme_dark_btn || 'DARK';
    }
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(nextTheme === 'dark' ? '🌙 Dark Mode Activated' : '☀️ White / Light Mode Activated', 'info');
  }

  // -------------------------------------------------------------------------
  // Multi-Language Translation Engine (English / Hindi / Hinglish)
  // -------------------------------------------------------------------------
  function applyLanguage(lang) {
    if (!i18n[lang]) lang = 'en';
    state.language = lang;
    localStorage.setItem('avanzo_lang', lang);

    const dict = i18n[lang];

    // Update static elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    // Update inputs with placeholder data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    // Update current lang label in header
    const currentLangLabel = document.getElementById('current-lang-label');
    if (currentLangLabel) {
      currentLangLabel.innerText = lang.toUpperCase();
    }

    // Update checkmarks in dropdown
    ['en', 'hi', 'hn'].forEach(l => {
      const checkEl = document.getElementById(`lang-check-${l}`);
      if (checkEl) {
        if (l === lang) checkEl.classList.remove('hidden');
        else checkEl.classList.add('hidden');
      }
    });

    // Update mobile lang buttons active styles
    document.querySelectorAll('.mobile-lang-btn').forEach(btn => {
      if (btn.dataset.lang === lang) {
        btn.className = 'mobile-lang-btn px-2.5 py-1 text-xs font-mono font-black border border-neutral-700 bg-primary text-white';
      } else {
        btn.className = 'mobile-lang-btn px-2.5 py-1 text-xs font-mono font-black border border-neutral-700 bg-neutral-900 text-neutral-300';
      }
    });

    // Re-sync theme button text for current language
    applyTheme(state.theme);
  }

  function setLanguage(lang) {
    applyLanguage(lang);
    const langNames = { en: 'English 🇺🇸', hi: 'हिन्दी 🇮🇳', hn: 'Hinglish 🔥' };
    showToast(`Language set to ${langNames[lang] || lang}`, 'info');
  }

  const API_BASE = '/api';

  // -------------------------------------------------------------------------
  // Dynamic Storefront Hydration (No-Code Visual Customizer Engine)
  // -------------------------------------------------------------------------
  async function loadStoreSettings() {
    const res = await apiFetch('/settings');
    if (res.success && res.data) {
      hydrateLiveSettings(res.data);
    }
  }

  function hydrateLiveSettings(s) {
    if (!s) return;
    state.settings = s;

    // 1. Dynamic Styling & Typography Studio
    if (s.primary_color) {
      document.documentElement.style.setProperty('--primary', s.primary_color);
      document.documentElement.style.setProperty('--primary-hover', s.primary_color + 'E6');
    }
    if (s.font_heading) {
      document.documentElement.style.setProperty('--font-display', `'${s.font_heading}', sans-serif`);
    }
    if (s.font_body) {
      document.documentElement.style.setProperty('--font-body', `'${s.font_body}', sans-serif`);
    }
    if (s.card_aspect_ratio) {
      document.documentElement.style.setProperty('--aspect-card', s.card_aspect_ratio);
    }

    // 2. Feature Visibility Toggles
    const toggleEl = (id, isShown) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (isShown === 'false' || isShown === false) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
      }
    };

    toggleEl('announcement-bar', s.show_marquee);
    toggleEl('hero-section', s.show_hero);
    toggleEl('usps-section', s.show_usps);
    toggleEl('catalog-filters-toolbar', s.show_filters);
    toggleEl('lookbook-section', s.show_lookbook);
    toggleEl('nav-lookbook-link', s.show_lookbook);
    toggleEl('mobile-lookbook-link', s.show_lookbook);
    toggleEl('reviews-section', s.show_reviews);
    toggleEl('newsletter-section', s.show_newsletter);
    toggleEl('track-order-trigger', s.show_tracking);
    toggleEl('mobile-track-btn', s.show_tracking);
    toggleEl('wishlist-drawer-trigger', s.show_wishlist);

    // 3. Dynamic Text & Content Hydration
    // Marquee
    if (s.marquee_text) {
      const marqueeSpans = document.querySelectorAll('.marquee-track-span');
      marqueeSpans.forEach(span => {
        span.innerHTML = s.marquee_text.replace(/\/\//g, '<span class="text-primary font-black">//</span>');
      });
    }

    // Hero Section
    if (s.hero_badge && document.getElementById('hero-badge-el')) document.getElementById('hero-badge-el').innerText = s.hero_badge;
    if (s.hero_vault_qty && document.getElementById('hero-vault-qty-el')) document.getElementById('hero-vault-qty-el').innerText = s.hero_vault_qty;
    if (s.hero_title_1 && document.getElementById('hero-title-1-el')) document.getElementById('hero-title-1-el').innerText = s.hero_title_1;
    if (s.hero_title_2 && document.getElementById('hero-title-2-el')) document.getElementById('hero-title-2-el').innerText = s.hero_title_2;
    if (s.hero_title_highlight && document.getElementById('hero-title-highlight-el')) document.getElementById('hero-title-highlight-el').innerText = s.hero_title_highlight;
    if (s.hero_desc && document.getElementById('hero-desc-el')) document.getElementById('hero-desc-el').innerText = s.hero_desc;
    if (s.hero_explore_btn && document.getElementById('hero-explore-btn-el')) document.getElementById('hero-explore-btn-el').innerText = s.hero_explore_btn;
    if (s.hero_lookbook_btn && document.getElementById('hero-lookbook-btn-el')) document.getElementById('hero-lookbook-btn-el').innerText = s.hero_lookbook_btn;
    if (s.hero_stat1_num && document.getElementById('hero-stat1-num-el')) document.getElementById('hero-stat1-num-el').innerText = s.hero_stat1_num;
    if (s.hero_stat1_label && document.getElementById('hero-stat1-label-el')) document.getElementById('hero-stat1-label-el').innerText = s.hero_stat1_label;
    if (s.hero_stat2_num && document.getElementById('hero-stat2-num-el')) document.getElementById('hero-stat2-num-el').innerText = s.hero_stat2_num;
    if (s.hero_stat2_label && document.getElementById('hero-stat2-label-el')) document.getElementById('hero-stat2-label-el').innerText = s.hero_stat2_label;
    if (s.hero_stat3_num && document.getElementById('hero-stat3-num-el')) document.getElementById('hero-stat3-num-el').innerText = s.hero_stat3_num;
    if (s.hero_stat3_label && document.getElementById('hero-stat3-label-el')) document.getElementById('hero-stat3-label-el').innerText = s.hero_stat3_label;
    if (s.hero_featured_tag && document.getElementById('hero-featured-tag-el')) document.getElementById('hero-featured-tag-el').innerText = s.hero_featured_tag;
    if (s.hero_featured_name && document.getElementById('hero-featured-name-el')) document.getElementById('hero-featured-name-el').innerText = s.hero_featured_name;
    if (s.hero_featured_price && document.getElementById('hero-featured-price-el')) document.getElementById('hero-featured-price-el').innerText = s.hero_featured_price;
    if (s.hero_featured_mrp && document.getElementById('hero-featured-mrp-el')) document.getElementById('hero-featured-mrp-el').innerText = s.hero_featured_mrp;
    if (s.hero_featured_product_id) document.getElementById('hero-view-fit-btn-el')?.setAttribute('data-product-id', s.hero_featured_product_id);
    if (s.hero_image_url) document.getElementById('hero-main-image-el')?.setAttribute('src', s.hero_image_url);

    // USPs
    for (let i = 1; i <= 4; i++) {
      if (s[`usp${i}_icon`] && document.getElementById(`usp${i}-icon-el`)) document.getElementById(`usp${i}-icon-el`).innerText = s[`usp${i}_icon`];
      if (s[`usp${i}_title`] && document.getElementById(`usp${i}-title-el`)) document.getElementById(`usp${i}-title-el`).innerText = s[`usp${i}_title`];
      if (s[`usp${i}_sub`] && document.getElementById(`usp${i}-sub-el`)) document.getElementById(`usp${i}-sub-el`).innerText = s[`usp${i}_sub`];
    }

    // Lookbook
    if (s.lookbook_badge && document.getElementById('lookbook-badge-el')) document.getElementById('lookbook-badge-el').innerText = s.lookbook_badge;
    if (s.lookbook_title && document.getElementById('lookbook-title-el')) document.getElementById('lookbook-title-el').innerText = s.lookbook_title;
    if (s.lookbook_desc && document.getElementById('lookbook-desc-el')) document.getElementById('lookbook-desc-el').innerText = s.lookbook_desc;
    for (let i = 1; i <= 4; i++) {
      if (s[`lookbook${i}_img`]) document.getElementById(`lb-img-${i}`)?.setAttribute('src', s[`lookbook${i}_img`]);
      if (s[`lookbook${i}_title`] && document.getElementById(`lb-title-${i}`)) document.getElementById(`lb-title-${i}`).innerText = s[`lookbook${i}_title`];
      if (s[`lookbook${i}_id`]) document.getElementById(`lb-btn-${i}`)?.setAttribute('data-product-id', s[`lookbook${i}_id`]);
    }

    // Reviews
    if (s.reviews_badge && document.getElementById('reviews-badge-el')) document.getElementById('reviews-badge-el').innerHTML = `<span>★★★★★</span> ${s.reviews_badge}`;
    if (s.reviews_heading && document.getElementById('reviews-heading-el')) document.getElementById('reviews-heading-el').innerText = s.reviews_heading;
    for (let i = 1; i <= 3; i++) {
      if (s[`review${i}_quote`] && document.getElementById(`review-quote-${i}`)) document.getElementById(`review-quote-${i}`).innerText = `"${s[`review${i}_quote`]}"`;
      if (s[`review${i}_author`] && document.getElementById(`review-author-${i}`)) document.getElementById(`review-author-${i}`).innerText = s[`review${i}_author`];
      if (s[`review${i}_loc`] && document.getElementById(`review-loc-${i}`)) document.getElementById(`review-loc-${i}`).innerText = s[`review${i}_loc`];
    }

    // Newsletter
    if (s.newsletter_badge && document.getElementById('newsletter-badge-el')) document.getElementById('newsletter-badge-el').innerText = s.newsletter_badge;
    if (s.newsletter_heading && document.getElementById('newsletter-heading-el')) document.getElementById('newsletter-heading-el').innerText = s.newsletter_heading;
    if (s.newsletter_desc && document.getElementById('newsletter-desc-el')) document.getElementById('newsletter-desc-el').innerText = s.newsletter_desc;

    // Footer
    if (s.footer_manifesto && document.getElementById('footer-manifesto-el')) document.getElementById('footer-manifesto-el').innerText = s.footer_manifesto;
    if (s.vault_status) {
      const statusEl = document.getElementById('footer-vault-status-el');
      if (statusEl) {
        statusEl.innerText = s.vault_status === 'OPEN' 
          ? 'STORE STATUS: VAULT OPEN & DISPATCHING' 
          : 'STORE STATUS: VAULT LOCKED (PRIVATE DROP)';
      }
    }

    // Business Rules
    if (s.free_shipping_threshold) {
      state.cart.freeShippingThreshold = Number(s.free_shipping_threshold) || 1999;
      updateFreeShippingProgress();
    }
  }

  // -------------------------------------------------------------------------
  // Fetch Helper with Session Management
  // -------------------------------------------------------------------------
  async function apiFetch(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'x-session-id': state.sessionId,
      ...(options.headers || {})
    };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });
      return await res.json();
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      showToast('Network error connecting to Drop Server', 'error');
      return { success: false, error: err.message };
    }
  }

  // -------------------------------------------------------------------------
  // Toast Notification System
  // -------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const existing = document.getElementById('avanzo-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'avanzo-toast';
    const bgClass = type === 'error' ? 'bg-[#ba1a1a]' : (type === 'success' ? 'bg-[#00a859]' : 'bg-[#E11D2E]');
    toast.className = `fixed bottom-6 right-6 z-[9999] ${bgClass} text-white px-5 py-3.5 font-mono font-bold text-xs uppercase tracking-wider border-2 border-black brutalist-shadow transition-all duration-300 transform translate-y-0 max-w-sm flex items-center gap-3`;
    toast.innerHTML = `
      <span class="material-symbols-outlined text-lg">${type === 'error' ? 'warning' : (type === 'success' ? 'check_circle' : 'bolt')}</span>
      <span>${message}</span>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-3');
      setTimeout(() => toast.remove(), 350);
    }, 3500);
  }

  // -------------------------------------------------------------------------
  // 1. Product Catalog & Rendering
  // -------------------------------------------------------------------------
  async function loadProducts() {
    const grid = document.getElementById('product-grid-container');
    const countBadge = document.getElementById('catalog-item-count');
    if (!grid) return;

    grid.innerHTML = `
      <div class="col-span-full py-16 text-center">
        <span class="inline-block animate-spin text-4xl text-primary font-mono font-black mb-3">⚙</span>
        <p class="font-mono text-xs font-bold uppercase text-neutral-500">SCANNING VAULT ARCHIVES...</p>
      </div>
    `;

    const query = new URLSearchParams();
    if (state.filters.category && state.filters.category !== 'ALL') {
      query.append('category', state.filters.category);
    }
    if (state.filters.wash) query.append('wash', state.filters.wash);
    if (state.filters.size) query.append('size', state.filters.size);
    if (state.filters.sortBy) query.append('sortBy', state.filters.sortBy);
    if (state.filters.search) query.append('search', state.filters.search);

    const res = await apiFetch(`/products?${query.toString()}`);

    if (res.success && res.data) {
      state.products = res.data;
      if (countBadge) {
        countBadge.innerText = `[ ${res.data.length} SPECIMENS DETECTED ]`;
      }
      renderProducts();
    } else {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center border-2 border-dashed border-primary p-8 bg-surface-card">
          <p class="font-display font-black text-xl text-primary uppercase mb-2">NO SPECIMENS FOUND</p>
          <p class="font-mono text-xs text-neutral-600 mb-4">NO DROPS MATCH THE APPLIED CRITERIA.</p>
          <button id="reset-filters-btn" class="bg-black text-white font-mono text-xs font-black uppercase px-6 py-2.5 brutalist-shadow">
            RESET ALL FILTERS
          </button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        state.filters.wash = '';
        state.filters.size = '';
        state.filters.category = 'ALL';
        state.filters.search = '';
        const washSelect = document.getElementById('wash-filter-select');
        if (washSelect) washSelect.value = '';
        updateCategoryPills();
        loadProducts();
      });
    }
  }

  function renderProducts() {
    const grid = document.getElementById('product-grid-container');
    if (!grid) return;

    const layout = state.settings?.product_layout || 'hybrid';
    const cols = state.settings?.grid_columns_desktop || '3';
    const enableHoverSwap = state.settings?.enable_hover_swap !== 'false';

    if (layout === 'swipe') {
      grid.className = 'swipe-carousel-track -mx-4 px-4 sm:mx-0 sm:px-0';
    } else if (layout === 'grid') {
      grid.className = cols === '4' 
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6' 
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8';
    } else {
      // Hybrid: Swipe on mobile, Grid on desktop!
      grid.className = cols === '4'
        ? 'swipe-carousel-track sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 -mx-4 px-4 sm:mx-0 sm:px-0'
        : 'swipe-carousel-track sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 lg:gap-8 -mx-4 px-4 sm:mx-0 sm:px-0';
    }

    if (state.products.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center">
          <p class="font-mono text-xs text-neutral-500 font-bold uppercase">NO DROPS DETECTED IN THIS CATEGORY.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';

    state.products.forEach(product => {
      const isWishlisted = state.wishlistIds.includes(product.id);
      const discountPercent = product.original_price 
        ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
        : null;

      const images = Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : [product.image_url];
      
      const primaryImage = images[0];
      const hoverImage = (images.length > 1 && enableHoverSwap) ? images[1] : primaryImage;

      const card = document.createElement('div');
      const itemClass = (layout === 'swipe' || layout === 'hybrid') 
        ? 'swipe-product-item sm:w-auto sm:max-w-none flex-shrink-0 group relative flex flex-col bg-white border-2 border-black brutalist-shadow-hover transition-all duration-300'
        : 'group relative flex flex-col bg-white border-2 border-black brutalist-shadow-hover transition-all duration-300';
      card.className = itemClass;
      
      // Sizes array
      const sizes = Array.isArray(product.available_sizes) ? product.available_sizes : [];
      const sizeButtonsHtml = sizes.map(s => `
        <button 
          data-product-id="${product.id}" 
          data-size="${s}" 
          class="quick-add-size-btn border border-black bg-white hover:bg-black hover:text-white text-black font-mono text-[10px] font-black py-1 px-2 transition-colors uppercase"
          title="Quick Add Size ${s}"
        >
          ${s}
        </button>
      `).join('');

      card.innerHTML = `
        <!-- Image Container (Custom Aspect Ratio) -->
        <div class="relative w-full aspect-custom-card overflow-hidden bg-neutral-100 border-b-2 border-black cursor-pointer product-click-target" data-product-id="${product.id}">
          <img 
            src="${primaryImage}" 
            alt="${product.name}" 
            class="main-card-img w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <img 
            src="${hoverImage}" 
            alt="${product.name} Alternate View" 
            class="hover-card-img absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            loading="lazy"
          />

          <!-- Badge Tag (Duct Tape Style) -->
          <div class="absolute top-3 left-3 z-10">
            <span class="${product.badge_style === 'duct-tape-red' ? 'duct-tape-red' : 'duct-tape'} px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider block">
              ${product.tag || 'LIMITED DROP'}
            </span>
          </div>

          <!-- Wishlist Toggle Button -->
          <button 
            data-product-id="${product.id}" 
            class="wishlist-toggle-btn absolute top-3 right-3 z-10 w-8 h-8 bg-white border border-black flex items-center justify-center text-black hover:text-primary transition-all focus:outline-none brutalist-shadow"
            title="Toggle Wishlist"
          >
            <span class="material-symbols-outlined text-lg ${isWishlisted ? 'text-primary fill-icon' : ''}">favorite</span>
          </button>

          <!-- Quick Size Add Bar (Reveals on Hover) -->
          <div class="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-sm border-t-2 border-black p-2.5 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10 flex flex-col gap-1.5">
            <div class="flex items-center justify-between font-mono text-[9px] font-bold text-neutral-600 uppercase">
              <span>QUICK ADD SIZE:</span>
              <span class="text-primary font-black">1-CLICK</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${sizeButtonsHtml}
            </div>
          </div>
        </div>

        <!-- Card Content -->
        <div class="p-4 flex flex-col justify-between flex-1 bg-white">
          <div>
            <!-- Category & Wash -->
            <div class="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase mb-1">
              <span>${product.category}</span>
              <span class="text-primary font-bold">★ ${product.rating || '4.9'}</span>
            </div>

            <!-- Title -->
            <h3 class="font-display font-black text-sm uppercase tracking-tight text-black line-clamp-1 group-hover:text-primary transition-colors cursor-pointer product-click-target" data-product-id="${product.id}">
              ${product.name}
            </h3>

            <!-- Fit / Wash Subtitle -->
            <p class="font-mono text-[11px] text-neutral-600 uppercase mt-0.5 line-clamp-1">
              ${product.wash || ''} // ${product.fit || ''}
            </p>
          </div>

          <!-- Pricing & View Button -->
          <div class="mt-4 pt-3 border-t border-neutral-200 flex items-center justify-between">
            <div class="flex items-baseline gap-2">
              <span class="font-mono font-black text-sm text-black">₹${product.price.toLocaleString('en-IN')}</span>
              ${product.original_price ? `
                <span class="font-mono text-xs text-neutral-400 line-through">₹${product.original_price.toLocaleString('en-IN')}</span>
                <span class="font-mono text-[10px] font-black text-primary bg-red-50 px-1 py-0.5">${discountPercent}% OFF</span>
              ` : ''}
            </div>

            <button 
              data-product-id="${product.id}" 
              class="quick-view-btn font-mono text-[10px] font-black uppercase text-black hover:text-primary flex items-center gap-1 border-b border-black hover:border-primary pb-0.5 transition-colors"
            >
              <span>VIEW FIT</span>
              <span class="material-symbols-outlined text-xs">arrow_forward</span>
            </button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    bindProductCardEvents();
  }

  function bindProductCardEvents() {
    // Click on card or title opens PDP Modal
    document.querySelectorAll('.product-click-target, .quick-view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.productId;
        openProductModal(id);
      });
    });

    // Quick Size Add
    document.querySelectorAll('.quick-add-size-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const productId = btn.dataset.productId;
        const size = btn.dataset.size;
        
        btn.innerHTML = `<span class="inline-block animate-spin">⚙</span>`;
        await addToCart(productId, size, 1);
        btn.innerText = size;
      });
    });

    // Wishlist Toggle
    document.querySelectorAll('.wishlist-toggle-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const productId = Number(btn.dataset.productId);
        await toggleWishlist(productId);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2. Product Detail Modal (PDP Experience)
  // -------------------------------------------------------------------------
  async function openProductModal(productId) {
    const modalBackdrop = document.getElementById('pdp-modal-backdrop');
    const modalDialog = document.getElementById('pdp-modal-dialog');
    const modalContent = document.getElementById('pdp-modal-content');
    if (!modalBackdrop || !modalContent) return;

    modalContent.innerHTML = `
      <div class="col-span-full py-20 text-center">
        <span class="inline-block animate-spin text-4xl text-primary font-mono font-black mb-3">⚙</span>
        <p class="font-mono text-xs font-bold uppercase text-neutral-500">RETRIEVING SPECIMEN DETAILS...</p>
      </div>
    `;

    modalBackdrop.classList.remove('opacity-0', 'pointer-events-none');
    modalDialog.classList.remove('scale-95');

    const res = await apiFetch(`/products/${productId}`);
    if (!res.success || !res.data) {
      showToast('Could not load product details', 'error');
      closeProductModal();
      return;
    }

    const p = res.data;
    state.pdpProduct = p;
    state.pdpSelectedImageIdx = 0;
    state.pdpQuantity = 1;

    const sizes = Array.isArray(p.available_sizes) ? p.available_sizes : [];
    state.pdpSelectedSize = sizes.length > 0 ? sizes[0] : null;

    const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.image_url];
    const discountPercent = p.original_price 
      ? Math.round(((p.original_price - p.price) / p.original_price) * 100) 
      : null;

    renderProductModalContent(p, images, sizes, discountPercent);
  }

  function renderProductModalContent(p, images, sizes, discountPercent) {
    const modalContent = document.getElementById('pdp-modal-content');
    if (!modalContent) return;

    const mainImage = images[state.pdpSelectedImageIdx] || images[0];

    const thumbnailsHtml = images.map((img, idx) => `
      <button 
        class="pdp-thumb-btn w-16 h-20 border-2 ${idx === state.pdpSelectedImageIdx ? 'border-primary' : 'border-neutral-300'} overflow-hidden bg-neutral-100 flex-shrink-0 transition-all hover:border-black"
        data-index="${idx}"
      >
        <img src="${img}" alt="Thumbnail ${idx + 1}" class="w-full h-full object-cover object-center"/>
      </button>
    `).join('');

    const sizePillsHtml = sizes.map(s => `
      <button 
        class="pdp-size-btn px-4 py-2 border-2 ${s === state.pdpSelectedSize ? 'border-primary bg-black text-white' : 'border-black bg-white text-black hover:bg-neutral-100'} font-mono text-xs font-black uppercase transition-all"
        data-size="${s}"
      >
        ${s}
      </button>
    `).join('');

    const details = p.details || {};
    const specsHtml = Object.entries(details).map(([key, val]) => `
      <div class="flex justify-between py-1.5 border-b border-neutral-200 text-xs font-mono">
        <span class="text-neutral-500 uppercase">${key.replace('_', ' ')}:</span>
        <span class="font-bold text-black uppercase text-right">${val}</span>
      </div>
    `).join('');

    modalContent.innerHTML = `
      <!-- Left: Image Gallery (Aspect 4:5 + Thumbnails) -->
      <div class="md:col-span-6 flex flex-col gap-4">
        <div class="relative w-full aspect-4-5 bg-neutral-100 border-2 border-black overflow-hidden brutalist-shadow">
          <img 
            id="pdp-main-image" 
            src="${mainImage}" 
            alt="${p.name}" 
            class="w-full h-full object-cover object-center transition-all duration-300"
          />
          <div class="absolute top-3 left-3">
            <span class="${p.badge_style === 'duct-tape-red' ? 'duct-tape-red' : 'duct-tape'} px-3 py-1 font-mono text-[10px] font-black uppercase">
              ${p.tag || 'EXCLUSIVE ARCHIVE'}
            </span>
          </div>
        </div>

        <!-- Thumbnail Carousel -->
        <div class="flex items-center gap-3 overflow-x-auto pb-2 hide-scrollbar">
          ${thumbnailsHtml}
        </div>
      </div>

      <!-- Right: Product Actions & Details -->
      <div class="md:col-span-6 flex flex-col justify-between space-y-5">
        <div>
          <!-- Category & Review -->
          <div class="flex items-center justify-between text-xs font-mono text-neutral-500 uppercase mb-1">
            <span>${p.category} // VAULT SPECIMEN #${p.id}</span>
            <span class="text-primary font-bold">★ ${p.rating || '4.9'} (120+ REVIEWS)</span>
          </div>

          <!-- Title -->
          <h2 class="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-black mb-2">
            ${p.name}
          </h2>

          <!-- Price Display -->
          <div class="flex items-baseline gap-3 my-3">
            <span class="font-mono font-black text-2xl text-primary">₹${p.price.toLocaleString('en-IN')}</span>
            ${p.original_price ? `
              <span class="font-mono text-base text-neutral-400 line-through">₹${p.original_price.toLocaleString('en-IN')}</span>
              <span class="duct-tape px-2 py-0.5 font-mono text-xs font-black uppercase">${discountPercent}% OFF</span>
            ` : ''}
          </div>

          <p class="font-body text-xs sm:text-sm text-neutral-700 leading-relaxed mb-4">
            ${p.description}
          </p>

          <!-- Low Stock Urgency Alert -->
          <div class="bg-red-50 border border-primary p-2.5 font-mono text-xs text-primary font-bold flex items-center gap-2 mb-4">
            <span class="material-symbols-outlined text-base">local_fire_department</span>
            <span>WARNING: ONLY 3 LEFT IN STOCK IN THIS DROP.</span>
          </div>

          <!-- Size Selector -->
          <div class="mb-4">
            <div class="flex items-center justify-between mb-2">
              <span class="font-mono text-xs font-black uppercase text-black">SELECT FIT / SIZE:</span>
              <button id="pdp-size-guide-btn" class="font-mono text-[11px] font-bold text-primary underline uppercase hover:text-black transition-colors">
                📏 VIEW SIZE GUIDE
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              ${sizePillsHtml}
            </div>
          </div>

          <!-- Quantity Stepper -->
          <div class="flex items-center gap-4 mb-6">
            <span class="font-mono text-xs font-black uppercase text-black">QTY:</span>
            <div class="flex items-center border-2 border-black bg-white font-mono text-xs font-bold">
              <button id="pdp-qty-minus" class="px-3 py-1.5 hover:bg-neutral-100 text-black font-black">-</button>
              <span id="pdp-qty-val" class="px-4 py-1.5 border-x-2 border-black font-black">1</span>
              <button id="pdp-qty-plus" class="px-3 py-1.5 hover:bg-neutral-100 text-black font-black">+</button>
            </div>
          </div>

          <!-- Indian Pincode Delivery Estimator -->
          <div class="p-3 bg-surface-gray border border-black mb-6">
            <label class="block font-mono text-[11px] font-black uppercase mb-1.5 text-black">
              CHECK PAN-INDIA DELIVERY & COD:
            </label>
            <div class="flex gap-2">
              <input 
                type="text" 
                id="pincode-input" 
                placeholder="ENTER 6-DIGIT PINCODE (e.g. 560038)" 
                maxlength="6"
                class="flex-1 px-3 py-1.5 font-mono text-xs uppercase font-bold border border-black focus:outline-none focus:border-primary"
              />
              <button id="pincode-check-btn" class="bg-black text-white font-mono text-xs font-black uppercase px-4 py-1.5 hover:bg-primary transition-colors">
                CHECK
              </button>
            </div>
            <p id="pincode-result" class="font-mono text-[11px] mt-2 hidden"></p>
          </div>

          <!-- Buy Buttons -->
          <div class="space-y-2.5">
            <!-- 1-Click Gokwik Style Instant Buy -->
            <button id="pdp-express-buy-btn" class="w-full gokwik-btn-gradient text-white py-3.5 px-4 font-mono font-black text-xs uppercase tracking-wider flex flex-col items-center justify-center border-2 border-black brutalist-shadow-hover">
              <span class="flex items-center gap-2 text-sm text-accent-yellow">
                <span class="material-symbols-outlined text-lg">bolt</span>
                <span>BUY NOW - EXTRA 10% OFF (UPI / COD)</span>
              </span>
              <span class="text-[10px] text-neutral-300 font-normal tracking-normal mt-0.5">
                INSTANT CHECKOUT • FREE PAN-INDIA SHIPPING
              </span>
            </button>

            <!-- Add to Cart Button -->
            <button id="pdp-add-to-cart-btn" class="w-full bg-white text-black py-3 font-mono font-black text-xs uppercase tracking-wider border-2 border-black hover:bg-black hover:text-white transition-colors brutalist-shadow">
              ADD TO DROP CART
            </button>
          </div>

          <!-- Specifications Accordion -->
          <div class="mt-6 pt-4 border-t-2 border-black space-y-2 font-mono text-xs">
            <details class="group border border-neutral-300 p-2.5 bg-surface-card" open>
              <summary class="font-black uppercase text-black cursor-pointer flex justify-between items-center">
                <span>🧵 SPECIFICATIONS & GSM</span>
                <span class="material-symbols-outlined text-sm group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <div class="mt-2.5 space-y-1">
                ${specsHtml || '<p class="text-neutral-500">100% Heavyweight Japanese Selvedge Cotton</p>'}
              </div>
            </details>

            <details class="group border border-neutral-300 p-2.5 bg-surface-card">
              <summary class="font-black uppercase text-black cursor-pointer flex justify-between items-center">
                <span>🧼 WASH & CARE INSTRUCTIONS</span>
                <span class="material-symbols-outlined text-sm group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <p class="mt-2 text-neutral-600 font-body text-xs">
                Machine wash cold inside-out with like colors. Do not bleach. Hang dry in shade to preserve raw denim indigo fading and heavyweight cotton elasticity.
              </p>
            </details>

            <details class="group border border-neutral-300 p-2.5 bg-surface-card">
              <summary class="font-black uppercase text-black cursor-pointer flex justify-between items-center">
                <span>📦 7-DAY EXCHANGE GUARANTEE</span>
                <span class="material-symbols-outlined text-sm group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <p class="mt-2 text-neutral-600 font-body text-xs">
                Enjoy 7-day hassle-free doorstep size exchanges pan-India. If the fit isn't 100% perfect, our courier picks it up directly from your address.
              </p>
            </details>
          </div>

        </div>
      </div>
    `;

    bindPdpEvents(p, images);
  }

  function bindPdpEvents(product, images) {
    // Thumbnail Click
    document.querySelectorAll('.pdp-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.index);
        state.pdpSelectedImageIdx = idx;
        const mainImg = document.getElementById('pdp-main-image');
        if (mainImg) mainImg.src = images[idx];
        
        document.querySelectorAll('.pdp-thumb-btn').forEach(b => b.classList.replace('border-primary', 'border-neutral-300'));
        btn.classList.replace('border-neutral-300', 'border-primary');
      });
    });

    // Size Pills Selection
    document.querySelectorAll('.pdp-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.pdpSelectedSize = btn.dataset.size;
        document.querySelectorAll('.pdp-size-btn').forEach(b => {
          b.className = 'pdp-size-btn px-4 py-2 border-2 border-black bg-white text-black hover:bg-neutral-100 font-mono text-xs font-black uppercase transition-all';
        });
        btn.className = 'pdp-size-btn px-4 py-2 border-2 border-primary bg-black text-white font-mono text-xs font-black uppercase transition-all';
      });
    });

    // Quantity Plus/Minus
    document.getElementById('pdp-qty-minus')?.addEventListener('click', () => {
      if (state.pdpQuantity > 1) {
        state.pdpQuantity--;
        document.getElementById('pdp-qty-val').innerText = state.pdpQuantity;
      }
    });

    document.getElementById('pdp-qty-plus')?.addEventListener('click', () => {
      state.pdpQuantity++;
      document.getElementById('pdp-qty-val').innerText = state.pdpQuantity;
    });

    // Size Guide Opener
    document.getElementById('pdp-size-guide-btn')?.addEventListener('click', () => {
      openSizeGuideModal();
    });

    // Pincode Estimator
    document.getElementById('pincode-check-btn')?.addEventListener('click', () => {
      const pin = document.getElementById('pincode-input')?.value.trim();
      const result = document.getElementById('pincode-result');
      if (!pin || pin.length !== 6 || isNaN(pin)) {
        if (result) {
          result.className = 'font-mono text-[11px] mt-2 text-primary font-bold block';
          result.innerText = '⚠️ Please enter a valid 6-digit Indian Pincode';
        }
        return;
      }

      const days = pin.startsWith('11') || pin.startsWith('40') || pin.startsWith('56') || pin.startsWith('70') ? '2-3 Days' : '3-5 Days';
      if (result) {
        result.className = 'font-mono text-[11px] mt-2 text-green-800 font-bold block';
        result.innerHTML = `✅ <strong>Fast Delivery to ${pin} by ${days}</strong> • Cash on Delivery (COD) Available!`;
      }
    });

    // Add to Cart
    document.getElementById('pdp-add-to-cart-btn')?.addEventListener('click', async () => {
      if (!state.pdpSelectedSize) {
        showToast('Please select a size first', 'error');
        return;
      }
      const btn = document.getElementById('pdp-add-to-cart-btn');
      btn.innerHTML = `<span class="inline-block animate-spin">⚙</span> ADDING TO DROP CART...`;
      await addToCart(product.id, state.pdpSelectedSize, state.pdpQuantity);
      btn.innerText = 'ADD TO DROP CART';
      closeProductModal();
    });

    // Express Buy Now
    document.getElementById('pdp-express-buy-btn')?.addEventListener('click', async () => {
      if (!state.pdpSelectedSize) {
        showToast('Please select a size first', 'error');
        return;
      }
      await addToCart(product.id, state.pdpSelectedSize, state.pdpQuantity, false);
      closeProductModal();
      openCheckoutModal();
    });
  }

  function closeProductModal() {
    const modalBackdrop = document.getElementById('pdp-modal-backdrop');
    const modalDialog = document.getElementById('pdp-modal-dialog');
    if (modalBackdrop && modalDialog) {
      modalBackdrop.classList.add('opacity-0', 'pointer-events-none');
      modalDialog.classList.add('scale-95');
    }
  }

  // -------------------------------------------------------------------------
  // 3. Cart Drawer Management
  // -------------------------------------------------------------------------
  async function fetchCart() {
    const res = await apiFetch('/cart');
    if (res.success && res.data) {
      state.cart.items = res.data.items || [];
      state.cart.subtotal = res.data.subtotal || 0;
      state.cart.itemCount = res.data.itemCount || 0;
      state.cart.freeShippingThreshold = res.data.freeShippingThreshold || 1999.00;
      renderCart();
    }
  }

  async function addToCart(productId, size, quantity = 1, openDrawer = true) {
    const res = await apiFetch('/cart', {
      method: 'POST',
      body: JSON.stringify({
        productId,
        size,
        quantity
      })
    });

    if (res.success) {
      showToast('Specimen secured in your Drop Bag! 🔥', 'success');
      await fetchCart();
      if (openDrawer) {
        openCartDrawer();
      }
    } else {
      showToast(res.error || 'Failed to add item', 'error');
    }
  }

  async function updateCartQuantity(itemId, newQty) {
    const res = await apiFetch(`/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity: newQty })
    });
    if (res.success) {
      await fetchCart();
    }
  }

  async function removeCartItem(itemId) {
    const res = await apiFetch(`/cart/${itemId}`, {
      method: 'DELETE'
    });
    if (res.success) {
      showToast('Item removed from cart', 'info');
      await fetchCart();
    }
  }

  function renderCart() {
    const headerCount = document.getElementById('header-cart-count');
    const drawerBadge = document.getElementById('drawer-cart-count-badge');
    const itemsContainer = document.getElementById('cart-items-container');
    const subtotalText = document.getElementById('cart-subtotal-text');
    const discountRow = document.getElementById('cart-discount-row');
    const discountText = document.getElementById('cart-discount-text');
    const shippingText = document.getElementById('cart-shipping-text');
    const totalText = document.getElementById('cart-total-text');
    const progressBar = document.getElementById('shipping-progress-bar');
    const progressText = document.getElementById('shipping-progress-text');
    const progressPercent = document.getElementById('shipping-progress-percent');

    if (headerCount) headerCount.innerText = state.cart.itemCount;
    if (drawerBadge) drawerBadge.innerText = `[ ${state.cart.itemCount} ]`;

    // Free Shipping Progress
    const subtotal = state.cart.subtotal;
    const threshold = state.cart.freeShippingThreshold;
    const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
    
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (progressPercent) progressPercent.innerText = `${pct}%`;

    if (progressText) {
      if (subtotal >= threshold) {
        progressText.innerHTML = `🎉 <strong>YOU UNLOCKED FREE EXPRESS SHIPPING & STICKER PACK!</strong>`;
      } else {
        const remaining = (threshold - subtotal).toLocaleString('en-IN');
        progressText.innerText = `ADD ₹${remaining} MORE FOR FREE PAN-INDIA SHIPPING`;
      }
    }

    // Cart Items
    if (!itemsContainer) return;

    if (state.cart.items.length === 0) {
      itemsContainer.innerHTML = `
        <div class="text-center py-16">
          <span class="material-symbols-outlined text-5xl text-neutral-300 mb-2">shopping_bag</span>
          <p class="font-mono text-xs font-bold text-neutral-500 uppercase">YOUR DROP BAG IS EMPTY</p>
          <button onclick="document.getElementById('close-cart-btn').click();" class="mt-4 bg-black text-white font-mono text-xs font-black uppercase px-6 py-2.5 brutalist-shadow">
            EXPLORE THE VAULT
          </button>
        </div>
      `;
      if (subtotalText) subtotalText.innerText = '₹0.00';
      if (totalText) totalText.innerText = '₹0.00';
      if (shippingText) shippingText.innerText = 'FREE OVER ₹1,999';
      return;
    }

    itemsContainer.innerHTML = '';

    state.cart.items.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'flex gap-3 p-3 bg-surface-card border-2 border-black brutalist-shadow-hover relative';
      itemEl.innerHTML = `
        <!-- Thumbnail -->
        <div class="w-20 h-24 bg-neutral-100 border border-black flex-shrink-0 overflow-hidden">
          <img src="${item.imageUrl}" alt="${item.name}" class="w-full h-full object-cover"/>
        </div>

        <!-- Info -->
        <div class="flex-1 flex flex-col justify-between">
          <div>
            <div class="flex justify-between items-start">
              <h4 class="font-display font-black text-xs uppercase tracking-tight text-black line-clamp-1">${item.name}</h4>
              <button data-item-id="${item.id}" class="cart-remove-btn text-neutral-400 hover:text-primary transition-colors">
                <span class="material-symbols-outlined text-base">delete</span>
              </button>
            </div>
            <div class="font-mono text-[10px] text-neutral-500 uppercase mt-0.5">
              <span>SIZE: <strong class="text-black font-black">${item.size}</strong></span>
              ${item.wash ? `<span class="ml-2">// ${item.wash}</span>` : ''}
            </div>
          </div>

          <!-- Price & Stepper -->
          <div class="flex items-center justify-between mt-2 pt-2 border-t border-neutral-200">
            <span class="font-mono font-black text-xs text-primary">₹${item.total.toLocaleString('en-IN')}</span>

            <div class="flex items-center border border-black bg-white font-mono text-xs">
              <button data-item-id="${item.id}" data-qty="${item.quantity - 1}" class="cart-qty-btn px-2 py-0.5 hover:bg-neutral-100 text-black font-bold">-</button>
              <span class="px-2.5 py-0.5 border-x border-black font-black text-[11px]">${item.quantity}</span>
              <button data-item-id="${item.id}" data-qty="${item.quantity + 1}" class="cart-qty-btn px-2 py-0.5 hover:bg-neutral-100 text-black font-bold">+</button>
            </div>
          </div>
        </div>
      `;
      itemsContainer.appendChild(itemEl);
    });

    // Calculate Totals & Discounts
    let discount = 0;
    if (state.cart.appliedCoupon === 'AVANZO10') {
      discount = subtotal * 0.10;
    } else if (state.cart.appliedCoupon === 'DROP500') {
      discount = subtotal >= 2000 ? 500 : 0;
    } else if (state.cart.appliedCoupon === 'SYNDICATE200') {
      discount = 200;
    }

    state.cart.discountAmount = discount;
    const shipping = subtotal >= threshold || state.cart.appliedCoupon === 'FREESHIP' ? 0 : 99;
    const finalTotal = Math.max(0, subtotal - discount + shipping);

    if (subtotalText) subtotalText.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
    
    if (discountRow && discountText) {
      if (discount > 0) {
        discountRow.classList.remove('hidden');
        discountText.innerText = `-₹${discount.toLocaleString('en-IN')}`;
      } else {
        discountRow.classList.add('hidden');
      }
    }

    if (shippingText) {
      shippingText.innerText = shipping === 0 ? 'FREE' : `₹${shipping}`;
    }

    if (totalText) {
      totalText.innerText = `₹${finalTotal.toLocaleString('en-IN')}`;
    }

    bindCartEvents();
  }

  function bindCartEvents() {
    // Quantity Buttons
    document.querySelectorAll('.cart-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.itemId;
        const qty = parseInt(btn.dataset.qty, 10);
        updateCartQuantity(itemId, qty);
      });
    });

    // Remove Buttons
    document.querySelectorAll('.cart-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.itemId;
        removeCartItem(itemId);
      });
    });
  }

  function openCartDrawer() {
    const backdrop = document.getElementById('cart-drawer-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop && drawer) {
      backdrop.classList.remove('opacity-0', 'pointer-events-none');
      drawer.classList.remove('translate-x-full');
    }
  }

  function closeCartDrawer() {
    const backdrop = document.getElementById('cart-drawer-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop && drawer) {
      backdrop.classList.add('opacity-0', 'pointer-events-none');
      drawer.classList.add('translate-x-full');
    }
  }

  // -------------------------------------------------------------------------
  // 4. Wishlist Functionality
  // -------------------------------------------------------------------------
  async function toggleWishlist(productId) {
    const res = await apiFetch('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });

    if (res.success) {
      if (res.isWishlisted) {
        if (!state.wishlistIds.includes(productId)) state.wishlistIds.push(productId);
        showToast('Saved to your Archive Wishlist ❤️', 'success');
      } else {
        state.wishlistIds = state.wishlistIds.filter(id => id !== productId);
        showToast('Removed from Wishlist', 'info');
      }
      localStorage.setItem('avanzo_wishlist', JSON.stringify(state.wishlistIds));
      updateWishlistBadge();
      renderProducts();
    }
  }

  function updateWishlistBadge() {
    const badge = document.getElementById('wishlist-badge');
    if (!badge) return;
    const count = state.wishlistIds.length;
    badge.innerText = count;
    if (count > 0) {
      badge.classList.remove('scale-0');
      badge.classList.add('scale-100');
    } else {
      badge.classList.remove('scale-100');
      badge.classList.add('scale-0');
    }
  }

  // -------------------------------------------------------------------------
  // 5. Multi-Step Checkout Flow
  // -------------------------------------------------------------------------
  function openCheckoutModal() {
    closeCartDrawer();
    const backdrop = document.getElementById('checkout-modal-backdrop');
    const dialog = document.getElementById('checkout-modal-dialog');
    const step1 = document.getElementById('checkout-step-1');
    const step2 = document.getElementById('checkout-step-2');
    const successView = document.getElementById('checkout-success-view');

    if (!backdrop || !dialog) return;

    // Reset view to Step 1
    step1?.classList.remove('hidden');
    step2?.classList.add('hidden');
    successView?.classList.add('hidden');
    document.getElementById('checkout-step-num').innerText = 'STEP 1';
    document.getElementById('checkout-step-title').innerText = 'SHIPPING & CONTACT';

    // Update mini summary in Step 2
    const total = document.getElementById('cart-total-text')?.innerText || '₹0.00';
    const summaryTotal = document.getElementById('checkout-summary-total');
    if (summaryTotal) summaryTotal.innerText = total;

    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    dialog.classList.remove('scale-95');
  }

  function closeCheckoutModal() {
    const backdrop = document.getElementById('checkout-modal-backdrop');
    const dialog = document.getElementById('checkout-modal-dialog');
    if (backdrop && dialog) {
      backdrop.classList.add('opacity-0', 'pointer-events-none');
      dialog.classList.add('scale-95');
    }
  }

  // -------------------------------------------------------------------------
  // 6. Live Order Tracking
  // -------------------------------------------------------------------------
  async function performOrderTrack(orderId) {
    const resultsContainer = document.getElementById('track-results-container');
    const errorMsg = document.getElementById('track-error-msg');
    const idDisp = document.getElementById('track-disp-order-id');
    const statusDisp = document.getElementById('track-disp-status');
    const stepper = document.getElementById('timeline-stepper');

    if (!resultsContainer || !stepper) return;

    resultsContainer.classList.add('hidden');
    errorMsg?.classList.add('hidden');

    const res = await apiFetch(`/orders/${orderId.trim()}`);
    if (res.success && res.data) {
      const order = res.data;
      if (idDisp) idDisp.innerText = order.id;
      if (statusDisp) statusDisp.innerText = order.status.toUpperCase();

      const timeline = order.timeline || [
        { status: 'Order Confirmed & Payment Verified', completed: true, timestamp: order.created_at || 'Just now' },
        { status: '100% Cotton & Hardware Quality Inspected', completed: true, timestamp: 'Same Day' },
        { status: 'Dispatched via BlueDart Express Air', completed: true, timestamp: 'In Transit' },
        { status: 'Out for Doorstep Delivery', completed: order.status === 'delivered', timestamp: 'Estimated in 2 Days' }
      ];

      stepper.innerHTML = timeline.map(step => `
        <div class="relative flex items-start gap-3">
          <div class="w-3.5 h-3.5 rounded-full ${step.completed ? 'bg-primary' : 'bg-neutral-300'} border-2 border-black -ml-[23px] flex-shrink-0 mt-0.5"></div>
          <div>
            <h5 class="font-mono font-black text-xs uppercase ${step.completed ? 'text-black' : 'text-neutral-400'}">${step.status}</h5>
            <span class="text-[10px] text-neutral-500 font-normal">${step.timestamp}</span>
          </div>
        </div>
      `).join('');

      resultsContainer.classList.remove('hidden');
    } else {
      errorMsg?.classList.remove('hidden');
    }
  }

  function openTrackModal(prefillOrderId = '') {
    const backdrop = document.getElementById('track-modal-backdrop');
    const dialog = document.getElementById('track-modal-dialog');
    const input = document.getElementById('track-order-input');

    if (prefillOrderId && input) {
      input.value = prefillOrderId;
      performOrderTrack(prefillOrderId);
    }

    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
    dialog?.classList.remove('scale-95');
  }

  function closeTrackModal() {
    const backdrop = document.getElementById('track-modal-backdrop');
    const dialog = document.getElementById('track-modal-dialog');
    backdrop?.classList.add('opacity-0', 'pointer-events-none');
    dialog?.classList.add('scale-95');
  }

  // -------------------------------------------------------------------------
  // 7. Predictive Search Modal
  // -------------------------------------------------------------------------
  function openSearchModal() {
    const backdrop = document.getElementById('search-modal-backdrop');
    const dialog = document.getElementById('search-modal-dialog');
    const input = document.getElementById('global-search-input');
    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
    dialog?.classList.remove('scale-95');
    setTimeout(() => input?.focus(), 150);
  }

  function closeSearchModal() {
    const backdrop = document.getElementById('search-modal-backdrop');
    const dialog = document.getElementById('search-modal-dialog');
    backdrop?.classList.add('opacity-0', 'pointer-events-none');
    dialog?.classList.add('scale-95');
  }

  function handlePredictiveSearch(query) {
    const container = document.getElementById('search-results-container');
    if (!container) return;

    if (!query.trim()) {
      container.innerHTML = '';
      return;
    }

    const q = query.toLowerCase();
    const matches = state.products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) ||
      (p.wash && p.wash.toLowerCase().includes(q)) ||
      (p.fit && p.fit.toLowerCase().includes(q))
    );

    if (matches.length === 0) {
      container.innerHTML = `
        <div class="p-6 text-center border-2 border-dashed border-neutral-300">
          <p class="font-mono text-xs font-bold text-neutral-500 uppercase">NO VAULT SPECIMENS MATCH "${query}"</p>
        </div>
      `;
      return;
    }

    container.innerHTML = matches.map(p => `
      <div 
        data-product-id="${p.id}" 
        class="search-result-item flex items-center justify-between p-2.5 bg-surface-card border border-black hover:border-primary cursor-pointer transition-colors"
      >
        <div class="flex items-center gap-3">
          <img src="${p.image_url}" alt="${p.name}" class="w-12 h-14 object-cover border border-black"/>
          <div>
            <h4 class="font-display font-black text-xs uppercase text-black">${p.name}</h4>
            <span class="font-mono text-[10px] text-neutral-500">${p.category} // ${p.wash || ''}</span>
          </div>
        </div>
        <div class="font-mono font-black text-xs text-primary">
          ₹${p.price.toLocaleString('en-IN')}
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.dataset.productId;
        closeSearchModal();
        openProductModal(id);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 8. Size Guide Modal
  // -------------------------------------------------------------------------
  function openSizeGuideModal() {
    const backdrop = document.getElementById('size-modal-backdrop');
    const dialog = document.getElementById('size-modal-dialog');
    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
    dialog?.classList.remove('scale-95');
  }

  function closeSizeGuideModal() {
    const backdrop = document.getElementById('size-modal-backdrop');
    const dialog = document.getElementById('size-modal-dialog');
    backdrop?.classList.add('opacity-0', 'pointer-events-none');
    dialog?.classList.add('scale-95');
  }

  // -------------------------------------------------------------------------
  // 9. Category Navigation Pill Updates
  // -------------------------------------------------------------------------
  function updateCategoryPills() {
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
      const cat = btn.dataset.cat;
      if (cat === state.filters.category) {
        btn.className = 'category-filter-btn px-4 py-2.5 bg-black text-white border-2 border-black transition-all brutalist-shadow';
      } else {
        btn.className = 'category-filter-btn px-4 py-2.5 bg-white text-black border-2 border-black hover:bg-black hover:text-white transition-all';
      }
    });
  }

  // -------------------------------------------------------------------------
  // 10. Global Event Bindings & Initializers
  // -------------------------------------------------------------------------
  function initializeEventListeners() {
    // Header Category Nav Links
    document.querySelectorAll('.category-nav-link, .mobile-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const cat = link.dataset.category || 'ALL';
        state.filters.category = cat;
        updateCategoryPills();
        loadProducts();
        document.getElementById('mobile-menu-drawer')?.classList.add('hidden');
      });
    });

    // Category Filter Buttons
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.category = btn.dataset.cat || 'ALL';
        updateCategoryPills();
        loadProducts();
      });
    });

    // Wash Filter Select
    document.getElementById('wash-filter-select')?.addEventListener('change', (e) => {
      state.filters.wash = e.target.value;
      loadProducts();
    });

    // Sort Select
    document.getElementById('sort-select')?.addEventListener('change', (e) => {
      state.filters.sortBy = e.target.value;
      loadProducts();
    });

    // Mobile Menu Toggle
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      const drawer = document.getElementById('mobile-menu-drawer');
      drawer?.classList.toggle('hidden');
    });

    // Cart Drawer Triggers
    document.getElementById('cart-drawer-trigger')?.addEventListener('click', openCartDrawer);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cart-drawer-backdrop')?.addEventListener('click', closeCartDrawer);

    // Gokwik Buy Now & Standard Checkout
    document.getElementById('gokwik-buy-now-btn')?.addEventListener('click', openCheckoutModal);
    document.getElementById('proceed-checkout-btn')?.addEventListener('click', openCheckoutModal);
    document.getElementById('close-checkout-modal-btn')?.addEventListener('click', closeCheckoutModal);

    // Coupon Apply
    document.getElementById('apply-coupon-btn')?.addEventListener('click', () => {
      const input = document.getElementById('cart-coupon-input');
      const msg = document.getElementById('coupon-feedback-msg');
      const code = input?.value.trim().toUpperCase();

      if (code === 'AVANZO10') {
        state.cart.appliedCoupon = 'AVANZO10';
        if (msg) {
          msg.className = 'font-mono text-[11px] mt-1.5 text-green-700 font-bold block';
          msg.innerText = '✅ CODE APPLIED: 10% DISCOUNT UNLOCKED!';
        }
        showToast('10% Coupon Applied! 💥', 'success');
      } else if (code === 'DROP500') {
        state.cart.appliedCoupon = 'DROP500';
        if (msg) {
          msg.className = 'font-mono text-[11px] mt-1.5 text-green-700 font-bold block';
          msg.innerText = '✅ CODE APPLIED: ₹500 FLAT OFF ON ORDERS > ₹2,000!';
        }
        showToast('₹500 Discount Applied! 🔥', 'success');
      } else if (code === 'FREESHIP') {
        state.cart.appliedCoupon = 'FREESHIP';
        if (msg) {
          msg.className = 'font-mono text-[11px] mt-1.5 text-green-700 font-bold block';
          msg.innerText = '✅ CODE APPLIED: FREE EXPRESS SHIPPING UNLOCKED!';
        }
        showToast('Free Express Shipping Applied!', 'success');
      } else {
        if (msg) {
          msg.className = 'font-mono text-[11px] mt-1.5 text-primary font-bold block';
          msg.innerText = '⚠️ INVALID COUPON CODE. TRY: AVANZO10';
        }
      }
      renderCart();
    });

    // Checkout Step Transitions
    document.getElementById('to-payment-step-btn')?.addEventListener('click', () => {
      const name = document.getElementById('ship-name')?.value.trim();
      const phone = document.getElementById('ship-phone')?.value.trim();
      const email = document.getElementById('ship-email')?.value.trim();
      const addr = document.getElementById('ship-address')?.value.trim();
      const pin = document.getElementById('ship-pincode')?.value.trim();

      if (!name || !phone || !email || !addr || !pin) {
        showToast('Please fill all required shipping fields', 'error');
        return;
      }

      document.getElementById('checkout-step-1')?.classList.add('hidden');
      document.getElementById('checkout-step-2')?.classList.remove('hidden');
      document.getElementById('checkout-step-num').innerText = 'STEP 2';
      document.getElementById('checkout-step-title').innerText = 'PAYMENT GATEWAY';
    });

    document.getElementById('back-to-step1-btn')?.addEventListener('click', () => {
      document.getElementById('checkout-step-2')?.classList.add('hidden');
      document.getElementById('checkout-step-1')?.classList.remove('hidden');
      document.getElementById('checkout-step-num').innerText = 'STEP 1';
      document.getElementById('checkout-step-title').innerText = 'SHIPPING & CONTACT';
    });

    // Checkout Form Submit (Places Real Order)
    document.getElementById('checkout-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('complete-order-btn');
      submitBtn.innerHTML = `<span class="inline-block animate-spin">⚙</span> AUTHENTICATING ORDER...`;
      submitBtn.disabled = true;

      const name = document.getElementById('ship-name')?.value.trim();
      const phone = document.getElementById('ship-phone')?.value.trim();
      const email = document.getElementById('ship-email')?.value.trim();
      const address = `${document.getElementById('ship-address')?.value.trim()}, ${document.getElementById('ship-city')?.value.trim()}, ${document.getElementById('ship-state')?.value.trim()} - ${document.getElementById('ship-pincode')?.value.trim()} (Phone: ${phone})`;
      const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || 'UPI';

      const payload = {
        customerName: name,
        customerEmail: email,
        shippingAddress: address,
        items: state.cart.items,
        totalAmount: state.cart.subtotal - state.cart.discountAmount,
        paymentMethod
      };

      const res = await apiFetch('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res.success && res.data) {
        showToast('Order confirmed! SMS & WhatsApp dispatched 🚀', 'success');
        document.getElementById('checkout-step-2')?.classList.add('hidden');
        const successView = document.getElementById('checkout-success-view');
        successView?.classList.remove('hidden');

        document.getElementById('success-order-id').innerText = res.data.orderId;
        document.getElementById('success-order-eta').innerText = res.data.estimatedDelivery;

        // Button to track this newly placed order
        document.getElementById('track-success-order-btn').onclick = () => {
          closeCheckoutModal();
          openTrackModal(res.data.orderId);
        };

        // Clear client cart
        await fetchCart();
      } else {
        showToast(res.error || 'Checkout failed', 'error');
        submitBtn.innerHTML = 'CONFIRM & PLACE ORDER ⚡';
        submitBtn.disabled = false;
      }
    });

    // Track Order Triggers
    document.getElementById('track-order-trigger')?.addEventListener('click', () => openTrackModal());
    document.getElementById('mobile-track-btn')?.addEventListener('click', () => {
      document.getElementById('mobile-menu-drawer')?.classList.add('hidden');
      openTrackModal();
    });
    document.getElementById('footer-track-btn')?.addEventListener('click', () => openTrackModal());
    document.getElementById('close-track-modal-btn')?.addEventListener('click', closeTrackModal);
    document.getElementById('track-modal-backdrop')?.addEventListener('click', closeTrackModal);

    document.getElementById('track-submit-btn')?.addEventListener('click', () => {
      const orderId = document.getElementById('track-order-input')?.value.trim();
      if (orderId) performOrderTrack(orderId);
    });

    // Search Modal Triggers
    document.getElementById('search-modal-trigger')?.addEventListener('click', openSearchModal);
    document.getElementById('close-search-modal-btn')?.addEventListener('click', closeSearchModal);
    document.getElementById('search-modal-backdrop')?.addEventListener('click', closeSearchModal);

    let searchTimer;
    document.getElementById('global-search-input')?.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        handlePredictiveSearch(e.target.value);
      }, 200);
    });

    document.querySelectorAll('.search-tag-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const query = pill.dataset.query;
        const input = document.getElementById('global-search-input');
        if (input) {
          input.value = query;
          handlePredictiveSearch(query);
        }
      });
    });

    // Size Modal Triggers
    document.getElementById('size-guide-footer-btn')?.addEventListener('click', openSizeGuideModal);
    document.getElementById('close-size-modal-btn')?.addEventListener('click', closeSizeGuideModal);
    document.getElementById('size-modal-backdrop')?.addEventListener('click', closeSizeGuideModal);

    // PDP Close Triggers
    document.getElementById('close-pdp-modal-btn')?.addEventListener('click', closeProductModal);
    document.getElementById('pdp-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'pdp-modal-backdrop') closeProductModal();
    });

    // Newsletter Form
    document.getElementById('newsletter-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email-input');
      const status = document.getElementById('newsletter-status');
      const email = input?.value.trim();
      if (!email) return;

      const res = await apiFetch('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email })
      });

      if (res.success) {
        showToast('Welcome to the Syndicate! Use code: SYNDICATE200 ⚡', 'success');
        if (status) {
          status.className = 'font-mono text-xs mt-3 text-accent-yellow font-black block';
          status.innerHTML = `🔥 WELCOME TO THE SYNDICATE! USE CODE <strong class="underline">SYNDICATE200</strong> FOR ₹200 OFF!`;
        }
        input.value = '';
      }
    });

    // Theme Switcher Triggers
    document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
    document.getElementById('mobile-theme-toggle-btn')?.addEventListener('click', toggleTheme);

    // Language Dropdown Triggers
    const langBtn = document.getElementById('lang-dropdown-btn');
    const langMenu = document.getElementById('lang-dropdown-menu');

    langBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      langMenu?.classList.toggle('hidden');
    });

    document.querySelectorAll('.lang-select-opt').forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const lang = opt.dataset.lang;
        if (lang) {
          setLanguage(lang);
          langMenu?.classList.add('hidden');
        }
      });
    });

    // Mobile Language Selector Buttons
    document.querySelectorAll('.mobile-lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        if (lang) setLanguage(lang);
      });
    });

    // Click outside to close language dropdown
    document.addEventListener('click', (e) => {
      if (!document.getElementById('lang-dropdown-wrapper')?.contains(e.target)) {
        langMenu?.classList.add('hidden');
      }
    });

    // -------------------------------------------------------------------------
    // Smooth Horizontal Carousel Left/Right Scroll Controls
    // -------------------------------------------------------------------------
    const smoothScrollElement = (elId, distance) => {
      const el = document.getElementById(elId);
      if (el) {
        el.scrollBy({ left: distance, behavior: 'smooth' });
      }
    };

    document.getElementById('products-scroll-left')?.addEventListener('click', () => {
      smoothScrollElement('product-grid-container', -340);
    });
    document.getElementById('products-scroll-right')?.addEventListener('click', () => {
      smoothScrollElement('product-grid-container', 340);
    });

    document.getElementById('lookbook-scroll-left')?.addEventListener('click', () => {
      smoothScrollElement('lookbook-track', -340);
    });
    document.getElementById('lookbook-scroll-right')?.addEventListener('click', () => {
      smoothScrollElement('lookbook-track', 340);
    });

    document.getElementById('reviews-scroll-left')?.addEventListener('click', () => {
      smoothScrollElement('reviews-track', -340);
    });
    document.getElementById('reviews-scroll-right')?.addEventListener('click', () => {
      smoothScrollElement('reviews-track', 340);
    });

    // Escape Key Handler for All Modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        closeCartDrawer();
        closeCheckoutModal();
        closeTrackModal();
        closeSearchModal();
        closeSizeGuideModal();
        langMenu?.classList.add('hidden');
      }
    });
  }

  // -------------------------------------------------------------------------
  // Initialization
  // -------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize Theme & Language immediately
    applyTheme(state.theme);
    applyLanguage(state.language);

    // 2. Fetch & Hydrate Dynamic Storefront Settings from Database
    await loadStoreSettings();

    // 3. Initialize App Listeners & Components
    initializeEventListeners();
    updateWishlistBadge();
    loadProducts();
    fetchCart();
  });

})();
