/**
 * Köşe Cafe & Bistro — Dijital Menü & Sipariş Uygulaması
 * Tamamen tarayıcı tarafında (Vanilla JS + localStorage) çalışır.
 */

(() => {
  'use strict';

  // localStorage Anahtarları
  const STORAGE_KEYS = {
    CART: 'kose_cafe_cart_v1',
    TABLE: 'kose_cafe_table_v1',
    NOTE: 'kose_cafe_note_v1',
    LAST_ORDER: 'kose_cafe_last_order_v1'
  };

  // Türk Lirası Para Birimi Formatlayıcı
  const currencyFormatter = new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const formatTRY = (amount) => currencyFormatter.format(amount);

  // Kategoriye Özel Şık SVG Yedek Görselleri (Görsel yüklenemezse devreye girer)
  const CATEGORY_SVGS = {
    'Kahvehane Klasikleri': `
      <svg viewBox="0 0 120 84" width="120" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="42" r="34" fill="#FAF6F0"/>
        <!-- İnce Belli Çay Bardağı & Altlığı -->
        <ellipse cx="60" cy="64" rx="22" ry="4.5" fill="#C45B38"/>
        <path d="M48 24H72C70 34 65 39 65 44C65 49 71 54 71 60C71 62.5 66 64 60 64C54 64 49 62.5 49 60C49 54 55 49 55 44C55 39 50 34 48 24Z" fill="#B83A2D" stroke="#231812" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M55 18C55 15.5 57 14.5 57 12" stroke="#5C493E" stroke-width="2" stroke-linecap="round"/>
        <path d="M63 18C63 15.5 65 14.5 65 12" stroke="#5C493E" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    'Sıcak Kahveler': `
      <svg viewBox="0 0 120 84" width="120" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="42" r="34" fill="#FAF6F0"/>
        <path d="M40 36H72V49C72 57.84 64.84 65 56 65C47.16 65 40 57.84 40 49V36Z" fill="#C45B38"/>
        <path d="M72 39H76.5C80.09 39 83 41.91 83 45.5C83 49.09 80.09 52 76.5 52H72" stroke="#231812" stroke-width="3" stroke-linecap="round"/>
        <path d="M50 28C50 25 52.5 24 52.5 21" stroke="#5C493E" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M60 28C60 25 62.5 24 62.5 21" stroke="#5C493E" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`,
    'Soğuk İçecekler': `
      <svg viewBox="0 0 120 84" width="120" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="42" r="34" fill="#FAF6F0"/>
        <path d="M45 25H75L71 66H49L45 25Z" fill="#E3B796" stroke="#231812" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M63 25L68 14" stroke="#C45B38" stroke-width="3" stroke-linecap="round"/>
        <rect x="51" y="34" width="8" height="8" rx="2" fill="#FAF6F0"/>
        <rect x="61" y="42" width="8" height="8" rx="2" fill="#FAF6F0"/>
      </svg>`,
    'Tatlılar': `
      <svg viewBox="0 0 120 84" width="120" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="42" r="34" fill="#FAF6F0"/>
        <path d="M36 56L60 28L84 56H36Z" fill="#C45B38"/>
        <path d="M36 56H84V63H36V56Z" fill="#231812"/>
        <circle cx="60" cy="25" r="4.5" fill="#44664D"/>
      </svg>`,
    'Atıştırmalıklar & Yemekler': `
      <svg viewBox="0 0 120 84" width="120" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="42" r="34" fill="#FAF6F0"/>
        <ellipse cx="60" cy="48" rx="26" ry="14" fill="#E09F67" stroke="#231812" stroke-width="2.6"/>
        <path d="M44 45C50 38 70 38 76 45" stroke="#44664D" stroke-width="3" stroke-linecap="round"/>
      </svg>`
  };

  // Zengin Menü Verisi (22 Gerçekçi Ürün)
  const MENU_ITEMS = [
    // KAHVEHANE KLASİKLERİ (TÜRK KAHVEHANELERİYLE ÖZDEŞLEŞMİŞ ÜRÜNLER)
    {
      id: 'kh-1',
      name: 'Tavşankanı İnce Belli Demleme Çay',
      category: 'Kahvehane Klasikleri',
      price: 35,
      badge: 'Popüler',
      description: 'Rize yayla çayından bakır semaverde taze demlenen, ince belli cam bardakta sunulan berrak tavşankanı çay.',
      image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'kh-2',
      name: 'Nostaljik Sıcak Oralet (Portakal / Kivi / Kuşburnu)',
      category: 'Kahvehane Klasikleri',
      price: 45,
      badge: 'Popüler',
      description: 'Türk kahvehanelerinin efsanevi lezzeti; ince belli bardakta sıcak portakal, kivi veya kuşburnu aromalı (tercihinizi nota ekleyebilirsiniz).',
      image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'kh-3',
      name: 'Taş Değirmen Menengiç & Dibek Kahvesi',
      category: 'Kahvehane Klasikleri',
      price: 115,
      badge: 'Şefin Seçimi',
      description: 'Yabani fıstık (menengiç) ve kakule aromalı taş değirmen dibek kahvesi; sütle ağır ateşte pişirilir, lokum ve su ile servis edilir.',
      image: 'assets/menengic_kahvesi.jpg'
    },
    {
      id: 'kh-4',
      name: 'Bol Tarçınlı Gerçek Sıcak Salep',
      category: 'Kahvehane Klasikleri',
      price: 125,
      badge: 'Vejetaryen',
      description: 'Tam yağlı günlük süt ve doğal salep kökünden hazırlanan geleneksel kıvamlı kış klasiği; üzerinde bol Seylan tarçını ile.',
      image: 'assets/sicak_salep.jpg'
    },
    {
      id: 'kh-5',
      name: 'Köpüklü Churchill (Limon & Tuzlu Soda)',
      category: 'Kahvehane Klasikleri',
      price: 75,
      badge: 'Vejetaryen',
      description: 'Taze sıkılmış limon suyu, doğal maden suyu ve ince kaya tuzu dengesiyle hazırlanan kahvehane klasiği ferahlatıcı içecek.',
      image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80'
    },

    // SICAK KAHVELER
    {
      id: 'hk-1',
      name: 'Cortado Especial',
      category: 'Sıcak Kahveler',
      price: 135,
      badge: 'Popüler',
      description: 'Çift shot Etiyopya espresso ve kadifemsi mikro-köpüklü sıcak sütün bire bir dengeli buluşması.',
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'hk-2',
      name: 'V60 El Demlemesi (Yirgacheffe)',
      category: 'Sıcak Kahveler',
      price: 165,
      badge: 'Şefin Seçimi',
      description: 'Yasemin çiçeği, bergamot ve şeftali notalarına sahip tek kökenli çekirdeklerden sipariş anında demlenir.',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'hk-3',
      name: 'Tuzlu Karamelli Flat White',
      category: 'Sıcak Kahveler',
      price: 160,
      badge: 'Yeni',
      description: 'Ev yapımı deniz tuzlu karamel sosu, ristretto çift shot ve ipeksi süt kreması.',
      image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'hk-4',
      name: 'Kakuleli Türk Kahvesi',
      category: 'Sıcak Kahveler',
      price: 115,
      badge: null,
      description: 'Bakır cezvede ağır ateşte pişirilen taze çekilmiş kahve; çifte kavrulmuş fıstıklı lokum eşliğinde.',
      image: 'assets/kakuleli_turk_kahvesi.jpg'
    },

    // SOĞUK İÇECEKLER
    {
      id: 'cd-1',
      name: 'Buzlu Antep Fıstıklı Latte',
      category: 'Soğuk İçecekler',
      price: 185,
      badge: 'Popüler',
      description: 'Boz fıstık ezmesiyle hazırlanan kremamsı soğuk süt, buz ve taze çekilmiş espresso katmanları.',
      image: 'assets/buzlu_fistikli_latte.jpg'
    },
    {
      id: 'cd-2',
      name: '18 Saat Cold Brew & Portakal',
      category: 'Soğuk İçecekler',
      price: 170,
      badge: 'Yeni',
      description: '18 saat soğuk suda demlenmiş Kolombiya kahvesi, kurutulmuş kan portakalı dilimi ve hafif narenciye aroması.',
      image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'cd-3',
      name: 'Uji Matcha Buzlu Latte',
      category: 'Soğuk İçecekler',
      price: 180,
      badge: 'Vejetaryen',
      description: 'Seremoniyel kalite Japon Uji matcha çayı, badem sütü ve organik agave şurubu ile ferahlatıcı içim.',
      image: 'assets/uji_matcha_buzlu_latte.jpg'
    },
    {
      id: 'cd-4',
      name: 'Fesleğenli & Çilekli Ev Limonata',
      category: 'Soğuk İçecekler',
      price: 145,
      badge: 'Vejetaryen',
      description: 'Taze sıkılmış Mayer limonu, ezilmiş dağ çileği ve taze fesleğen yapraklarıyla şekeri dengeli serinlik.',
      image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80'
    },

    // TATLILAR
    {
      id: 'ds-1',
      name: 'San Sebastian Cheesecake',
      category: 'Tatlılar',
      price: 230,
      badge: 'Popüler',
      description: 'Akışkan iç dokulu karamelize Bask cheesecake; yanında ılık Belçika bitter çikolata sosu ile.',
      image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'ds-2',
      name: 'Badem Kremalı Tereyağlı Kruvasan',
      category: 'Tatlılar',
      price: 175,
      badge: 'Şefin Seçimi',
      description: 'Fransız tereyağı ile katmanlanmış çıtır kruvasan, fırınlanmış badem frangipane dolgusu ve file badem.',
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'ds-3',
      name: 'Espresso Islatmalı Tiramisu',
      category: 'Tatlılar',
      price: 215,
      badge: null,
      description: 'Köşe Cafe espresso harmanıyla ıslatılmış kedi dili bisküvi, gerçek mascarpone kreması ve ham kakao.',
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'ds-4',
      name: 'İsveç Tarçınlı & Kakuleli Çörek',
      category: 'Tatlılar',
      price: 155,
      badge: 'Yeni',
      description: 'Fırından sıcak çıkan yumuşacık ekşi mayalı brioche hamuru, Seylan tarçını, kakule ve inci şekeri.',
      image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=700&q=80'
    },

    // ATIŞTIRMALIKLAR & YEMEKLER
    {
      id: 'fd-0',
      name: 'Afyon Sucuklu & Çift Kaşarlı Bazlama Tost',
      category: 'Atıştırmalıklar & Yemekler',
      price: 220,
      badge: 'Popüler',
      description: 'Tereyağlı sıcak bazlama ekmeği arasında hakiki baharatlı Afyon sucuğu, bol erimiş kaşar peyniri ve salça sosu; söğüş domates-biber ile.',
      image: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'fd-1',
      name: 'Avokado & Poşe Yumurtalı Ekşi Maya',
      category: 'Atıştırmalıklar & Yemekler',
      price: 265,
      badge: 'Vejetaryen',
      description: 'Taş fırın ekşi mayalı ekmek üzerinde ezilmiş olgun avokado, iki adet organik poşe yumurta, Ezine peyniri ve çörek otu.',
      image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'fd-2',
      name: 'Füme Hindi & Brie Kruvasan Sandviç',
      category: 'Atıştırmalıklar & Yemekler',
      price: 280,
      badge: 'Popüler',
      description: 'Taze tereyağlı kruvasan arasında odun ateşinde füme hindi göğsü, erimiş Brie peyniri, roka ve ballı hardal.',
      image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'fd-3',
      name: 'Burrata & Fırın Domatesli Focaccia',
      category: 'Atıştırmalıklar & Yemekler',
      price: 295,
      badge: 'Vejetaryen',
      description: 'Biberiyeli İtalyan focaccia ekmeği, taze manda burrata peyniri, konfi çeri domates ve ev yapımı fesleğenli pesto.',
      image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 'fd-4',
      name: 'Izgara Hellimli & Kinoalı Kâse',
      category: 'Atıştırmalıklar & Yemekler',
      price: 275,
      badge: 'Yeni',
      description: 'Kıbrıs hellimi, üç renkli kinoa, fırınlanmış tatlı patates, nar taneleri, kavrulmuş ceviz ve nar ekşili zeytinyağı sosu.',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80'
    }
  ];

  // Uygulama Durumu (State)
  const state = {
    activeCategory: 'Tümü',
    searchQuery: '',
    popularOnly: false,
    cart: loadCartFromStorage(),
    selectedTable: localStorage.getItem(STORAGE_KEYS.TABLE) || 'Masa 04 • Bahçe',
    orderNote: localStorage.getItem(STORAGE_KEYS.NOTE) || ''
  };

  // DOM Referansları
  const dom = {
    tableSelect: document.getElementById('tableSelect'),
    openCartBtn: document.getElementById('openCartBtn'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    quickPopularBtn: document.getElementById('quickPopularBtn'),
    resultCountText: document.getElementById('resultCountText'),
    categoryTabs: document.getElementById('categoryTabs'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    menuGrid: document.getElementById('menuGrid'),
    emptyResults: document.getElementById('emptyResults'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),

    mobileCartBar: document.getElementById('mobileCartBar'),
    mobileCartCount: document.getElementById('mobileCartCount'),
    mobileCartTotal: document.getElementById('mobileCartTotal'),
    mobileOpenCartBtn: document.getElementById('mobileOpenCartBtn'),

    drawerBackdrop: document.getElementById('drawerBackdrop'),
    cartDrawer: document.getElementById('cartDrawer'),
    drawerTableInfo: document.getElementById('drawerTableInfo'),
    closeCartBtn: document.getElementById('closeCartBtn'),

    cartEmptyState: document.getElementById('cartEmptyState'),
    browseMenuFromCartBtn: document.getElementById('browseMenuFromCartBtn'),
    cartFilledContent: document.getElementById('cartFilledContent'),
    cartItemsList: document.getElementById('cartItemsList'),
    orderNoteInput: document.getElementById('orderNoteInput'),

    cartDrawerFooter: document.getElementById('cartDrawerFooter'),
    clearCartTriggerBtn: document.getElementById('clearCartTriggerBtn'),
    clearConfirmBox: document.getElementById('clearConfirmBox'),
    confirmClearCartBtn: document.getElementById('confirmClearCartBtn'),
    cancelClearCartBtn: document.getElementById('cancelClearCartBtn'),

    summarySubtotal: document.getElementById('summarySubtotal'),
    summaryServiceLabel: document.getElementById('summaryServiceLabel'),
    summaryService: document.getElementById('summaryService'),
    summaryTax: document.getElementById('summaryTax'),
    summaryTotal: document.getElementById('summaryTotal'),
    checkoutBtn: document.getElementById('checkoutBtn'),

    orderModalOverlay: document.getElementById('orderModalOverlay'),
    orderCodeText: document.getElementById('orderCodeText'),
    orderModalDesc: document.getElementById('orderModalDesc'),
    orderReceiptBox: document.getElementById('orderReceiptBox'),
    closeOrderModalBtn: document.getElementById('closeOrderModalBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  // =========================================================================
  // LOCALSTORAGE YARDIMCILARI
  // =========================================================================
  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CART);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return {};
      // Sadece geçerli ürünleri ve pozitif adetleri koru
      const validIds = new Set(MENU_ITEMS.map((item) => item.id));
      const sanitized = {};
      for (const [id, qty] of Object.entries(parsed)) {
        const numericQty = Number(qty);
        if (validIds.has(id) && Number.isInteger(numericQty) && numericQty > 0) {
          sanitized[id] = numericQty;
        }
      }
      return sanitized;
    } catch {
      return {};
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
    } catch {
      // Depolama kotası aşılırsa sessizce devam et
    }
  }

  // =========================================================================
  // YARDIMCI FONKSİYONLAR
  // =========================================================================
  function normalizeTR(str) {
    return (str || '').toLocaleLowerCase('tr-TR').trim();
  }

  function getBadgeClass(badge) {
    switch (badge) {
      case 'Popüler':
        return 'badge-populer';
      case 'Yeni':
        return 'badge-yeni';
      case 'Vejetaryen':
        return 'badge-vejetaryen';
      case 'Şefin Seçimi':
        return 'badge-sefin';
      default:
        return 'badge-populer';
    }
  }

  function getFilteredItems() {
    const query = normalizeTR(state.searchQuery);

    return MENU_ITEMS.filter((item) => {
      const matchesCategory =
        state.activeCategory === 'Tümü' || item.category === state.activeCategory;

      const matchesPopular =
        !state.popularOnly ||
        item.badge === 'Popüler' ||
        item.badge === 'Şefin Seçimi';

      const matchesSearch =
        !query ||
        normalizeTR(item.name).includes(query) ||
        normalizeTR(item.description).includes(query) ||
        normalizeTR(item.badge || '').includes(query) ||
        normalizeTR(item.category).includes(query);

      return matchesCategory && matchesPopular && matchesSearch;
    });
  }

  function calculateTotals() {
    let totalItems = 0;
    let subtotal = 0;

    for (const [id, qty] of Object.entries(state.cart)) {
      const product = MENU_ITEMS.find((m) => m.id === id);
      if (product) {
        totalItems += qty;
        subtotal += product.price * qty;
      }
    }

    const isTakeaway = state.selectedTable.includes('Gel-Al');
    const serviceRate = isTakeaway ? 0 : 0.05;
    const serviceFee = Math.round(subtotal * serviceRate * 100) / 100;
    const grandTotal = subtotal + serviceFee;
    // Ürün fiyatlarına %10 KDV dahildir; şeffaf gösterim için içindeki KDV tutarı:
    const includedVat = Math.round((grandTotal - grandTotal / 1.1) * 100) / 100;

    return {
      totalItems,
      subtotal,
      isTakeaway,
      serviceFee,
      includedVat,
      grandTotal
    };
  }

  // =========================================================================
  // RENDER (GÖRÜNÜM GÜNCELLEME) FONKSİYONLARI
  // =========================================================================
  function updateCategoryCounts() {
    const counts = { 'Tümü': MENU_ITEMS.length };
    for (const item of MENU_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }

    document.querySelectorAll('[data-count-for]').forEach((badgeEl) => {
      const cat = badgeEl.getAttribute('data-count-for');
      if (counts[cat] !== undefined) {
        badgeEl.textContent = String(counts[cat]);
      }
    });
  }

  function renderMenu() {
    const items = getFilteredItems();

    // Sonuç sayacı
    if (state.popularOnly) {
      dom.resultCountText.textContent = `Şefin önerileri & popüler ${items.length} ürün listeleniyor`;
    } else {
      dom.resultCountText.textContent = `${items.length} ürün listeleniyor`;
    }

    if (items.length === 0) {
      dom.menuGrid.innerHTML = '';
      dom.emptyResults.hidden = false;
      return;
    }

    dom.emptyResults.hidden = true;

    dom.menuGrid.innerHTML = items
      .map((item) => {
        const qtyInCart = state.cart[item.id] || 0;
        const fallbackSvg = CATEGORY_SVGS[item.category] || CATEGORY_SVGS['Sıcak Kahveler'];

        return `
          <article class="product-card" data-product-id="${item.id}">
            <div class="product-media">
              ${
                item.badge
                  ? `<div class="product-badges">
                       <span class="badge ${getBadgeClass(item.badge)}">${item.badge}</span>
                     </div>`
                  : ''
              }
              ${
                qtyInCart > 0
                  ? `<span class="product-in-cart-pill">Sepette: ${qtyInCart}</span>`
                  : ''
              }
              <img
                src="${item.image}"
                alt="${item.name}"
                class="product-img"
                loading="lazy"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              />
              <div class="product-svg-fallback" style="display:none;" aria-hidden="true">
                ${fallbackSvg}
              </div>
            </div>

            <div class="product-body">
              <span class="product-category-label">${item.category}</span>
              <h3 class="product-title">${item.name}</h3>
              <p class="product-desc">${item.description}</p>

              <div class="product-footer">
                <span class="product-price">${formatTRY(item.price)}</span>
                <button
                  type="button"
                  class="add-to-cart-btn"
                  data-add-id="${item.id}"
                  aria-label="${item.name} ürününü sepete ekle"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                  </svg>
                  <span>Sepete Ekle</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCart(animateBadge = false) {
    const { totalItems, subtotal, isTakeaway, serviceFee, includedVat, grandTotal } =
      calculateTotals();

    // Üst Navbar Sayacı
    dom.cartCountBadge.textContent = String(totalItems);
    if (animateBadge) {
      dom.cartCountBadge.classList.remove('bump');
      // Reflow tetikle
      void dom.cartCountBadge.offsetWidth;
      dom.cartCountBadge.classList.add('bump');
    }

    // Mobil Alt Yüzen Sepet Çubuğu
    if (totalItems > 0) {
      dom.mobileCartBar.hidden = false;
      dom.mobileCartCount.textContent = `${totalItems} ürün sepette`;
      dom.mobileCartTotal.textContent = formatTRY(grandTotal);
    } else {
      dom.mobileCartBar.hidden = true;
    }

    // Çekmece Masa Bilgisi & Buton Etiketi
    dom.drawerTableInfo.textContent = state.selectedTable;
    const checkoutTextSpan = dom.checkoutBtn.querySelector('span');
    if (checkoutTextSpan) {
      checkoutTextSpan.textContent = isTakeaway
        ? 'Gel-Al Siparişini Onayla'
        : 'Siparişi Masaya Gönder';
    }

    // Boş / Dolu Durumları
    const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
    if (entries.length === 0) {
      dom.cartEmptyState.hidden = false;
      dom.cartFilledContent.hidden = true;
      dom.cartDrawerFooter.hidden = true;
      hideClearConfirmation();
      return;
    }

    dom.cartEmptyState.hidden = true;
    dom.cartFilledContent.hidden = false;
    dom.cartDrawerFooter.hidden = false;

    // Sepet Ürün Satırlarını Oluştur
    dom.cartItemsList.innerHTML = entries
      .map(([id, qty]) => {
        const product = MENU_ITEMS.find((m) => m.id === id);
        if (!product) return '';
        const lineTotal = product.price * qty;
        const fallbackSvg = CATEGORY_SVGS[product.category] || CATEGORY_SVGS['Sıcak Kahveler'];

        return `
          <li class="cart-item" data-cart-id="${product.id}">
            <div class="cart-item-thumb">
              <img
                src="${product.image}"
                alt="${product.name}"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              />
              <div class="product-svg-fallback" style="display:none; width:100%; height:100%;" aria-hidden="true">
                ${fallbackSvg}
              </div>
            </div>

            <div class="cart-item-details">
              <div class="cart-item-top">
                <div>
                  <span class="cart-item-name">${product.name}</span>
                  <span class="cart-item-unit">${formatTRY(product.price)} / adet</span>
                </div>
                <button
                  type="button"
                  class="cart-remove-btn"
                  data-action="remove"
                  data-id="${product.id}"
                  aria-label="${product.name} ürününü sepetten sil"
                  title="Ürünü Sil"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>

              <div class="cart-item-bottom">
                <div class="qty-controls">
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="decrease"
                    data-id="${product.id}"
                    aria-label="Adet azalt"
                  >−</button>
                  <span class="qty-value">${qty}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="increase"
                    data-id="${product.id}"
                    aria-label="Adet artır"
                  >+</button>
                </div>
                <span class="cart-item-subtotal">${formatTRY(lineTotal)}</span>
              </div>
            </div>
          </li>
        `;
      })
      .join('');

    // Hesaplama Özeti
    dom.summarySubtotal.textContent = formatTRY(subtotal);
    dom.summaryServiceLabel.textContent = isTakeaway
      ? 'Paket Servis Ücreti (Ücretsiz)'
      : 'Masa Servis Ücreti (%5)';
    dom.summaryService.textContent = formatTRY(serviceFee);
    dom.summaryTax.textContent = formatTRY(includedVat);
    dom.summaryTotal.textContent = formatTRY(grandTotal);
  }

  // =========================================================================
  // SEPET İŞLEMLERİ
  // =========================================================================
  function addToCart(productId) {
    const product = MENU_ITEMS.find((m) => m.id === productId);
    if (!product) return;

    state.cart[productId] = (state.cart[productId] || 0) + 1;
    saveCartToStorage();
    renderCart(true);
    renderMenu();
    showToast(`"${product.name}" sepete eklendi.`);
  }

  function updateCartQuantity(productId, delta) {
    const current = state.cart[productId] || 0;
    const next = current + delta;

    if (next <= 0) {
      delete state.cart[productId];
    } else {
      state.cart[productId] = next;
    }

    saveCartToStorage();
    renderCart(true);
    renderMenu();
  }

  function removeFromCart(productId) {
    const product = MENU_ITEMS.find((m) => m.id === productId);
    delete state.cart[productId];
    saveCartToStorage();
    renderCart(true);
    renderMenu();
    if (product) {
      showToast(`"${product.name}" sepetten çıkarıldı.`);
    }
  }

  function clearCart() {
    state.cart = {};
    state.orderNote = '';
    dom.orderNoteInput.value = '';
    localStorage.removeItem(STORAGE_KEYS.NOTE);
    saveCartToStorage();
    hideClearConfirmation();
    renderCart(true);
    renderMenu();
    showToast('Sepetiniz tamamen temizlendi.');
  }

  // =========================================================================
  // ÇEKMECE (DRAWER) & ONAY KONTROLLERİ
  // =========================================================================
  function openCartDrawer() {
    dom.drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      dom.drawerBackdrop.classList.add('open');
      dom.cartDrawer.classList.add('open');
    });
    dom.cartDrawer.setAttribute('aria-hidden', 'false');
    dom.openCartBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeCartDrawer() {
    dom.drawerBackdrop.classList.remove('open');
    dom.cartDrawer.classList.remove('open');
    dom.cartDrawer.setAttribute('aria-hidden', 'true');
    dom.openCartBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    hideClearConfirmation();

    setTimeout(() => {
      if (!dom.cartDrawer.classList.contains('open')) {
        dom.drawerBackdrop.hidden = true;
      }
    }, 300);
  }

  function showClearConfirmation() {
    dom.clearCartTriggerBtn.hidden = true;
    dom.clearConfirmBox.hidden = false;
  }

  function hideClearConfirmation() {
    dom.clearCartTriggerBtn.hidden = false;
    dom.clearConfirmBox.hidden = true;
  }

  // =========================================================================
  // SİPARİŞ TAMAMLAMA
  // =========================================================================
  function submitOrder() {
    const totals = calculateTotals();
    if (totals.totalItems === 0) return;

    const orderNumber = `KC-${Math.floor(1000 + Math.random() * 9000)}`;
    const entries = Object.entries(state.cart)
      .map(([id, qty]) => {
        const product = MENU_ITEMS.find((m) => m.id === id);
        return product ? { name: product.name, qty, lineTotal: product.price * qty } : null;
      })
      .filter(Boolean);

    // Son siparişi localStorage'a kaydet
    const orderRecord = {
      orderNumber,
      table: state.selectedTable,
      note: state.orderNote.trim(),
      items: entries,
      grandTotal: totals.grandTotal,
      createdAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEYS.LAST_ORDER, JSON.stringify(orderRecord));
    } catch {
      // Yoksay
    }

    // Modal İçeriğini Hazırla
    dom.orderCodeText.textContent = `Sipariş #${orderNumber} • ${state.selectedTable}`;
    dom.orderModalDesc.innerHTML = totals.isTakeaway
      ? 'Gel-Al siparişiniz baristamız ve mutfağımıza iletildi. Ortalama <strong>8 – 12 dakika</strong> içinde teslim bankosundan alabilirsiniz.'
      : `Siparişiniz <strong>${state.selectedTable}</strong> için hazırlanmaya başladı. Ortalama <strong>10 dakika</strong> içinde masanıza servis edilecektir.`;

    const itemsHtml = entries
      .map(
        (entry) => `
          <div class="receipt-row">
            <span>${entry.qty}x ${entry.name}</span>
            <span>${formatTRY(entry.lineTotal)}</span>
          </div>
        `
      )
      .join('');

    const serviceHtml =
      totals.serviceFee > 0
        ? `<div class="receipt-row">
             <span>Masa Servis Ücreti (%5)</span>
             <span>${formatTRY(totals.serviceFee)}</span>
           </div>`
        : '';

    const noteHtml = orderRecord.note
      ? `<div class="receipt-row" style="margin-top:6px; font-style:italic;">
           <span>Not: "${orderRecord.note.replace(/[<>&"]/g, '')}"</span>
         </div>`
      : '';

    dom.orderReceiptBox.innerHTML = `
      ${itemsHtml}
      ${serviceHtml}
      ${noteHtml}
      <div class="receipt-row receipt-total">
        <span>Genel Toplam</span>
        <span>${formatTRY(totals.grandTotal)}</span>
      </div>
    `;

    // Sepeti sıfırla ve çekmeceyi kapatıp onay modalını aç
    state.cart = {};
    state.orderNote = '';
    dom.orderNoteInput.value = '';
    localStorage.removeItem(STORAGE_KEYS.NOTE);
    saveCartToStorage();
    renderCart(false);
    renderMenu();
    closeCartDrawer();

    dom.orderModalOverlay.hidden = false;
  }

  // =========================================================================
  // TOAST BİLDİRİMİ
  // =========================================================================
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast-dot" aria-hidden="true"></span>
      <span>${message}</span>
    `;

    dom.toastContainer.appendChild(toast);

    // En fazla 3 bildirim aynı anda görünsün
    while (dom.toastContainer.children.length > 3) {
      dom.toastContainer.firstElementChild.remove();
    }

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 230);
    }, 2400);
  }

  // =========================================================================
  // OLAY DİNLEYİCİLERİ (EVENT LISTENERS)
  // =========================================================================
  function bindEvents() {
    // Masa Seçimi
    dom.tableSelect.value = state.selectedTable;
    dom.tableSelect.addEventListener('change', (e) => {
      state.selectedTable = e.target.value;
      localStorage.setItem(STORAGE_KEYS.TABLE, state.selectedTable);
      renderCart(false);
      showToast(`Servis noktası "${state.selectedTable}" olarak güncellendi.`);
    });

    // Kategori Sekmeleri
    dom.categoryTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.category-tab');
      if (!btn) return;

      state.activeCategory = btn.getAttribute('data-category') || 'Tümü';
      state.popularOnly = false;

      document.querySelectorAll('.category-tab').forEach((tab) => {
        const isActive = tab === btn;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
      });

      renderMenu();
    });

    // Şefin Önerileri Hızlı Butonu
    dom.quickPopularBtn.addEventListener('click', () => {
      state.activeCategory = 'Tümü';
      state.popularOnly = true;
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.clearSearchBtn.hidden = true;

      document.querySelectorAll('.category-tab').forEach((tab) => {
        const isAll = tab.getAttribute('data-category') === 'Tümü';
        tab.classList.toggle('active', isAll);
        tab.setAttribute('aria-selected', String(isAll));
      });

      renderMenu();
      document.getElementById('menu-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Anlık Arama Kutusu
    dom.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.popularOnly = false;
      dom.clearSearchBtn.hidden = state.searchQuery.length === 0;
      renderMenu();
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.clearSearchBtn.hidden = true;
      dom.searchInput.focus();
      renderMenu();
    });

    // Filtreleri Sıfırla
    dom.resetFiltersBtn.addEventListener('click', () => {
      state.activeCategory = 'Tümü';
      state.searchQuery = '';
      state.popularOnly = false;
      dom.searchInput.value = '';
      dom.clearSearchBtn.hidden = true;

      document.querySelectorAll('.category-tab').forEach((tab) => {
        const isAll = tab.getAttribute('data-category') === 'Tümü';
        tab.classList.toggle('active', isAll);
        tab.setAttribute('aria-selected', String(isAll));
      });

      renderMenu();
    });

    // Ürün Kartlarından Sepete Ekleme (Event Delegation)
    dom.menuGrid.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-id]');
      if (!addBtn) return;
      addToCart(addBtn.getAttribute('data-add-id'));
    });

    // Sepet Çekmecesi Aç/Kapat
    dom.openCartBtn.addEventListener('click', openCartDrawer);
    dom.mobileOpenCartBtn.addEventListener('click', openCartDrawer);
    dom.closeCartBtn.addEventListener('click', closeCartDrawer);
    dom.drawerBackdrop.addEventListener('click', closeCartDrawer);

    dom.browseMenuFromCartBtn.addEventListener('click', () => {
      closeCartDrawer();
      document.getElementById('menu-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Sepet İçi Artır / Azalt / Sil (Event Delegation)
    dom.cartItemsList.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      const action = actionBtn.getAttribute('data-action');
      const id = actionBtn.getAttribute('data-id');
      if (!id) return;

      if (action === 'increase') {
        updateCartQuantity(id, 1);
      } else if (action === 'decrease') {
        updateCartQuantity(id, -1);
      } else if (action === 'remove') {
        removeFromCart(id);
      }
    });

    // Sipariş Notu Kaydı
    dom.orderNoteInput.value = state.orderNote;
    dom.orderNoteInput.addEventListener('input', (e) => {
      state.orderNote = e.target.value;
      localStorage.setItem(STORAGE_KEYS.NOTE, state.orderNote);
    });

    // Sepeti Temizle (Onaylı)
    dom.clearCartTriggerBtn.addEventListener('click', showClearConfirmation);
    dom.cancelClearCartBtn.addEventListener('click', hideClearConfirmation);
    dom.confirmClearCartBtn.addEventListener('click', clearCart);

    // Siparişi Tamamla ve Onay Modalını Kapat
    dom.checkoutBtn.addEventListener('click', submitOrder);
    dom.closeOrderModalBtn.addEventListener('click', () => {
      dom.orderModalOverlay.hidden = true;
    });
    dom.orderModalOverlay.addEventListener('click', (e) => {
      if (e.target === dom.orderModalOverlay) {
        dom.orderModalOverlay.hidden = true;
      }
    });

    // ESC Tuşu ile Açık Çekmece veya Modalı Kapat
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!dom.orderModalOverlay.hidden) {
          dom.orderModalOverlay.hidden = true;
        } else if (dom.cartDrawer.classList.contains('open')) {
          closeCartDrawer();
        }
      }
    });
  }

  // Başlatma
  function init() {
    updateCategoryCounts();
    bindEvents();
    renderMenu();
    renderCart(false);
  }

  init();
})();
