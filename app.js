// Khirki Wala - Modern Restaurant Web Application Script

// Menu Items extracted directly from original outlet rate boards and photos
const menuItems = [
  {
    id: 'chole-bhature-2',
    name: 'Chole Bhature (2 Pieces Special)',
    category: 'bhature',
    price: 100,
    tag: '👑 Bestseller',
    rating: '4.9',
    prepTime: '5-10 min',
    image: 'assets/chole-bhature-2.jpg?v=4',
    description: '2 piping hot, fluffy bhature served with signature slow-cooked Amritsari pindi chole, pickled onions, green chili, and tangy homemade pickle.'
  },
  {
    id: 'chole-bhature-1',
    name: 'Chole Bhature (1 Piece)',
    category: 'bhature',
    price: 60,
    tag: '⚡ Quick Snack',
    rating: '4.8',
    prepTime: '5 min',
    image: 'assets/chole-bhature-1.jpg?v=4',
    description: '1 fresh golden puffed bhatura served with authentic spiced pindi chole and crunchy fresh salad.'
  },
  {
    id: 'chole-rice',
    name: 'Chole + Basmati Rice',
    category: 'rice',
    price: 100,
    tag: '🍛 Comfort Meal',
    rating: '4.9',
    prepTime: '5 min',
    image: 'assets/chole-rice.jpg?v=4',
    description: 'Steaming fragrant long-grain basmati rice generously topped with rich thick chole, sliced onions, and mint chutney.'
  },
  {
    id: 'combo-rice-bhatura',
    name: 'Special Combo (Rice + 1 Bhatura)',
    category: 'combos',
    price: 150,
    tag: '🌟 Chef Signature',
    rating: '5.0',
    prepTime: '10 min',
    image: 'assets/combo-rice-bhatura.jpg?v=4',
    description: 'The best of both worlds! Aromatic chole rice paired with 1 fluffy golden bhatura, spiced onions, and homemade pickle.'
  },
  {
    id: 'kulhad-lassi',
    name: 'Kulhad Wali Special Lassi',
    category: 'lassi',
    price: 70,
    tag: '🥛 Earthen Clay Cup',
    rating: '4.9',
    prepTime: '2 min',
    image: 'assets/kulhad-lassi.jpg?v=4',
    description: 'Traditional thick, sweet churned yogurt drink served chilled in a clay kulhad and crowned with rich clotted cream (malai).'
  },
  {
    id: 'extra-bhatura',
    name: 'Extra Hot Bhatura (1 Pc)',
    category: 'bhature',
    price: 40,
    tag: '🔥 Fresh From Kadhai',
    rating: '4.8',
    prepTime: '3 min',
    image: 'assets/extra-bhatura.jpg?v=4',
    description: 'Single extra golden puffed bhatura, freshly fried and crisp.'
  },
  {
    id: 'boondi-raita-salad',
    name: 'Chilled Boondi Raita & Salad',
    category: 'combos',
    price: 40,
    tag: '🥗 Cool Sides',
    rating: '4.7',
    prepTime: '2 min',
    image: 'assets/boondi-raita-salad.jpg?v=4',
    description: 'Cold whipped curd raita with crispy boondi, roasted cumin, and pickled vinegar onions.'
  },
  {
    id: 'chilled-beverage',
    name: 'Chilled Cold Drinks & Water',
    category: 'lassi',
    price: 40,
    tag: '🧊 Refrigerator',
    rating: '4.7',
    prepTime: '1 min',
    image: 'assets/chilled-beverages.jpg?v=4',
    description: 'Ice-cold soft drinks (Thums Up, Coca Cola, Sprite) or packaged mineral water bottle from our counter fridge.'
  }
];

// App State
let cart = [];
let currentCategory = 'all';
let searchQuery = '';
let currentOrderMode = 'dine-in';

// DOM Elements
const foodGrid = document.getElementById('foodGrid');
const foodSearchInput = document.getElementById('foodSearchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const resultsCountText = document.getElementById('resultsCountText');
const noResultsState = document.getElementById('noResultsState');
const filterBtns = document.querySelectorAll('.filter-btn');

const cartToggleBtn = document.getElementById('cartToggleBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartDrawerBackdrop = document.getElementById('cartDrawerBackdrop');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartCountBadge = document.getElementById('cartCountBadge');
const cartHeaderSubtitle = document.getElementById('cartHeaderSubtitle');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartGrandTotal = document.getElementById('cartGrandTotal');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const orderModeBtns = document.querySelectorAll('.order-mode-btn');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  renderFoodMenu();
  setupEventListeners();
  updateCartUI();
});

// Setup All Interactive Events
function setupEventListeners() {
  // Real-time Search Input
  if (foodSearchInput) {
    foodSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.classList.toggle('hidden', searchQuery === '');
      }
      renderFoodMenu();
    });
  }

  // Clear Search
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      foodSearchInput.value = '';
      searchQuery = '';
      clearSearchBtn.classList.add('hidden');
      renderFoodMenu();
    });
  }

  // Category Filter Buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active-filter', 'bg-red-500', 'text-white'));
      filterBtns.forEach(b => b.classList.add('bg-stone-100', 'text-stone-600'));
      btn.classList.add('active-filter');
      btn.classList.remove('bg-stone-100', 'text-stone-600');
      
      currentCategory = btn.dataset.category;
      renderFoodMenu();
    });
  });

  // Cart Drawer open/close
  if (cartToggleBtn) cartToggleBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartDrawerBackdrop) cartDrawerBackdrop.addEventListener('click', closeCart);

  // Mobile menu toggle
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    // Close mobile menu when any nav link is clicked
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // Order mode toggle buttons
  orderModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      orderModeBtns.forEach(b => b.classList.remove('active-mode'));
      btn.classList.add('active-mode');
      currentOrderMode = btn.dataset.mode;
    });
  });
}

// Render Food Cards
function renderFoodMenu() {
  if (!foodGrid) return;

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = currentCategory === 'all' || item.category === currentCategory;
    const matchesSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery) ||
      item.price.toString().includes(searchQuery);

    return matchesCategory && matchesSearch;
  });

  // Update Status count
  if (resultsCountText) {
    resultsCountText.textContent = `Showing ${filteredItems.length} of ${menuItems.length} dishes`;
  }

  if (filteredItems.length === 0) {
    foodGrid.innerHTML = '';
    if (noResultsState) noResultsState.classList.remove('hidden');
    return;
  }

  if (noResultsState) noResultsState.classList.add('hidden');

  foodGrid.innerHTML = filteredItems.map(item => {
    const cartItem = cart.find(c => c.id === item.id);
    const inCartQty = cartItem ? cartItem.qty : 0;

    return `
      <div class="food-card reveal-3d card-3d bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-xs flex flex-col justify-between group">
        <div>
          <!-- Dish Image Container -->
          <div class="relative h-48 overflow-hidden bg-stone-100">
            <img 
              src="${item.image}" 
              alt="${item.name}" 
              class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
              loading="lazy"
            >
            <!-- Veg Badge -->
            <div class="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-xs">
              <span class="w-3 h-3 border-2 border-emerald-600 p-[1px] flex items-center justify-center rounded-sm">
                <span class="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span>
              </span>
              <span class="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">100% Veg</span>
            </div>

            <!-- Price Tag -->
            <div class="absolute bottom-3 right-3 bg-stone-900/90 backdrop-blur-md text-white font-black px-3 py-1.5 rounded-xl shadow-md text-base">
              ₹${item.price}/-
            </div>

            <!-- Rating badge -->
            <div class="absolute top-3 right-3 bg-yellow-400 text-stone-900 font-bold px-2 py-0.5 rounded-lg text-xs flex items-center gap-1 shadow-xs">
              <span>★</span>
              <span>${item.rating}</span>
            </div>
          </div>

          <!-- Dish Info -->
          <div class="p-5">
            <div class="inline-block px-2.5 py-0.5 bg-red-100/70 text-red-700 rounded-md text-[11px] font-bold mb-2">
              ${item.tag}
            </div>
            
            <h3 class="font-bold text-stone-900 text-lg leading-snug group-hover:text-red-500 transition-colors">
              ${item.name}
            </h3>

            <p class="text-stone-500 text-xs mt-2 line-clamp-2 leading-relaxed">
              ${item.description}
            </p>
          </div>
        </div>

        <!-- Card Action Footer -->
        <div class="p-5 pt-0">
          <div class="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-stone-400 flex items-center gap-1">
              <i data-lucide="clock" class="w-3.5 h-3.5"></i> ${item.prepTime}
            </span>

            ${inCartQty > 0 ? `
              <div class="flex items-center gap-2 bg-red-50 border border-red-200 px-2 py-1 rounded-xl">
                <button onclick="decrementCartItem('${item.id}')" class="w-7 h-7 bg-white text-red-500 rounded-lg font-bold flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors shadow-xs">
                  -
                </button>
                <span class="font-bold text-red-600 text-sm w-4 text-center">${inCartQty}</span>
                <button onclick="addToCart('${item.id}')" class="w-7 h-7 bg-red-500 text-white rounded-lg font-bold flex items-center justify-center hover:bg-red-600 transition-colors shadow-xs">
                  +
                </button>
              </div>
            ` : `
              <button onclick="addToCart('${item.id}')" class="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-xs shadow-xs hover:shadow-red-500/25 flex items-center gap-1.5 transition-all active:scale-95">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Add to Plate</span>
              </button>
            `}
          </div>
        </div>

      </div>
    `;
  }).join('');

  if (window.lucide) {
    lucide.createIcons();
  }
}

// Reset Search Helper
function resetSearch() {
  if (foodSearchInput) foodSearchInput.value = '';
  searchQuery = '';
  currentCategory = 'all';
  if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
  
  filterBtns.forEach(b => {
    b.classList.remove('active-filter');
    if (b.dataset.category === 'all') b.classList.add('active-filter');
  });

  renderFoodMenu();
}

// Cart Logic
function addToCart(itemId) {
  const item = menuItems.find(m => m.id === itemId);
  if (!item) return;

  const existing = cart.find(c => c.id === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCartUI();
  renderFoodMenu();
}

function decrementCartItem(itemId) {
  const existing = cart.find(c => c.id === itemId);
  if (!existing) return;

  existing.qty -= 1;
  if (existing.qty <= 0) {
    cart = cart.filter(c => c.id !== itemId);
  }

  updateCartUI();
  renderFoodMenu();
}

function removeFromCart(itemId) {
  cart = cart.filter(c => c.id !== itemId);
  updateCartUI();
  renderFoodMenu();
}

function updateCartUI() {
  const totalItemsCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  if (cartCountBadge) cartCountBadge.textContent = totalItemsCount;
  if (cartHeaderSubtitle) cartHeaderSubtitle.textContent = `${totalItemsCount} item(s) in your plate`;
  if (cartSubtotal) cartSubtotal.textContent = `₹${totalAmount}`;
  if (cartGrandTotal) cartGrandTotal.textContent = `₹${totalAmount}`;

  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400">
        <div class="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center text-2xl mb-3">
          🍽️
        </div>
        <p class="font-bold text-stone-700 text-sm">Your plate is currently empty</p>
        <p class="text-xs text-stone-400 mt-1 max-w-xs">Explore our menu and add your favorite Chole Bhature or Kulhad Lassi.</p>
        <button onclick="closeCart()" class="mt-4 px-4 py-2 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold hover:bg-stone-200">
          Browse Menu
        </button>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="p-3.5 bg-stone-50 border border-stone-200/80 rounded-2xl flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img src="${item.image}" alt="${item.name}" class="w-14 h-14 object-cover rounded-xl shrink-0">
        <div>
          <h4 class="font-bold text-stone-900 text-xs sm:text-sm line-clamp-1">${item.name}</h4>
          <span class="text-xs font-bold text-red-500">₹${item.price} each</span>
          <div class="text-[11px] text-stone-400 mt-0.5">Total: ₹${item.price * item.qty}</div>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1.5 bg-white border border-stone-200 px-2 py-1 rounded-xl shadow-xs">
          <button onclick="decrementCartItem('${item.id}')" class="w-5 h-5 font-bold text-stone-600 hover:text-red-500 flex items-center justify-center text-xs">
            -
          </button>
          <span class="w-5 text-center font-bold text-xs text-stone-800">${item.qty}</span>
          <button onclick="addToCart('${item.id}')" class="w-5 h-5 font-bold text-stone-600 hover:text-red-500 flex items-center justify-center text-xs">
            +
          </button>
        </div>
        <button onclick="removeFromCart('${item.id}')" class="p-1.5 text-stone-400 hover:text-red-500 rounded-lg">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (window.lucide) {
    lucide.createIcons();
  }
}

// Drawer Visibility Handlers
function openCart() {
  if (cartDrawer && cartDrawerBackdrop) {
    cartDrawerBackdrop.classList.remove('hidden');
    void cartDrawerBackdrop.offsetWidth;
    cartDrawerBackdrop.classList.add('backdrop-open');
    cartDrawer.classList.add('drawer-open');
  }
}

function closeCart() {
  if (cartDrawer && cartDrawerBackdrop) {
    cartDrawerBackdrop.classList.remove('backdrop-open');
    cartDrawer.classList.remove('drawer-open');
    setTimeout(() => {
      cartDrawerBackdrop.classList.add('hidden');
    }, 300);
  }
}

// WhatsApp Checkout Generator
function checkoutViaWhatsApp() {
  if (cart.length === 0) {
    alert('Please add at least 1 item to your plate before ordering!');
    return;
  }

  const phone = '919501441144';
  let message = `*Hello KHIRKI WALA*,\nI would like to place an order:\n\n`;
  message += `*Order Mode:* ${currentOrderMode.toUpperCase()}\n`;
  message += `---------------------------------\n`;

  let total = 0;
  cart.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;
    message += `${index + 1}. *${item.name}* x ${item.qty} = ₹${itemTotal}\n`;
  });

  message += `---------------------------------\n`;
  message += `*Total Amount: ₹${total}/-*\n\n`;
  message += `Please confirm my order and let me know the preparation time. Thank you!`;

  const encodedUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(encodedUrl, '_blank');
}

// Place Demo Order
function placeDemoOrder() {
  if (cart.length === 0) {
    alert('Please add some items to your plate first!');
    return;
  }

  const tokenEl = document.getElementById('tokenNumber');
  if (tokenEl) {
    tokenEl.textContent = Math.floor(100 + Math.random() * 900);
  }

  const modal = document.getElementById('orderSuccessModal');
  if (modal) modal.classList.remove('hidden');

  // Reset cart after demo order
  cart = [];
  updateCartUI();
  renderFoodMenu();
  closeCart();
}

function closeSuccessModal() {
  const modal = document.getElementById('orderSuccessModal');
  if (modal) modal.classList.add('hidden');
}

// Reservation Form Handler
function handleReservationSubmit(e) {
  e.preventDefault();
  alert('Thank you! Your table has been reserved at KHIRKI WALA. You will receive a confirmation SMS shortly.');
  e.target.reset();
}

function openReservationModal() {
  const section = document.getElementById('booking');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

// 3D scroll reveal + parallax
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  const observe = () => {
    document.querySelectorAll('.reveal-3d').forEach(el => observer.observe(el));
  };
  observe();
  // re-observe after menu render
  setTimeout(observe, 500);

  const hero = document.querySelector('.hero-3d');
  window.addEventListener('scroll', () => {
    const y = window.scrollY || 0;
    if (hero) {
      const scale = 1 + Math.min(y, 400) / 4000;
      const rot = Math.min(y, 400) / 40;
      hero.style.transform = `scale(${scale}) rotateX(${rot}deg)`;
    }
    // cards grow slightly when in view center
    document.querySelectorAll('.card-3d').forEach(card => {
      const rect = card.getBoundingClientRect();
      const center = window.innerHeight / 2;
      const dist = Math.abs(rect.top + rect.height / 2 - center);
      const factor = Math.max(0.92, 1 - dist / 1200);
      card.style.setProperty('--scroll-scale', factor.toFixed(3));
    });
  }, { passive: true });
});

// --- Khirki Wala Hero Video & Story Slider Controller ---
const heroVideo = document.getElementById('khirkiHeroVideo');
const videoChapterBadge = document.getElementById('videoChapterBadge');
const videoChapterText = document.getElementById('videoChapterText');
const videoProgressBar = document.getElementById('videoProgressBar');
const videoPlayPauseBtn = document.getElementById('videoPlayPauseBtn');
const videoMuteBtn = document.getElementById('videoMuteBtn');
const videoReplayBtn = document.getElementById('videoReplayBtn');
const prevSlideBtn = document.getElementById('prevSlideBtn');
const nextSlideBtn = document.getElementById('nextSlideBtn');
const sceneTabs = document.querySelectorAll('.scene-tab');

const storyChapters = [
  { time: 0.0, end: 3.8, title: '🪟 1. Khirki Khule & Welcome', short: 'Khirki' },
  { time: 3.8, end: 7.0, title: '📋 2. Signature Menu Rates', short: 'Menu' },
  { time: 7.0, end: 11.0, title: '🍲 3. Garam Bhature & Dhuan', short: 'Bhature' },
  { time: 11.0, end: 15.0, title: '😋 4. Swadist Bite & Savoring', short: 'Bite' }
];

let currentChapterIndex = 0;

function setupHeroVideoSlider() {
  if (!heroVideo) return;

  // Global seek function for story slider bar
  window.seekHeroVideo = (timeInSeconds) => {
    heroVideo.currentTime = timeInSeconds;
    if (heroVideo.paused) {
      heroVideo.play().catch(() => {});
    }
    updateChapterUI(timeInSeconds);
  };

  // Play / Pause Toggle
  if (videoPlayPauseBtn) {
    videoPlayPauseBtn.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play();
        videoPlayPauseBtn.innerHTML = '<i data-lucide="pause" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>';
      } else {
        heroVideo.pause();
        videoPlayPauseBtn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>';
      }
      if (window.lucide) lucide.createIcons();
    });
  }

  // Mute / Unmute Toggle
  if (videoMuteBtn) {
    videoMuteBtn.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      videoMuteBtn.innerHTML = heroVideo.muted
        ? '<i data-lucide="volume-x" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>'
        : '<i data-lucide="volume-2" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>';
      if (window.lucide) lucide.createIcons();
    });
  }

  // Restart / Replay
  if (videoReplayBtn) {
    videoReplayBtn.addEventListener('click', () => {
      window.seekHeroVideo(0);
    });
  }

  // Scene tabs click
  sceneTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const targetTime = parseFloat(tab.dataset.time) || 0;
      window.seekHeroVideo(targetTime);
    });
  });

  // Previous Slide Button
  if (prevSlideBtn) {
    prevSlideBtn.addEventListener('click', () => {
      let nextIndex = (currentChapterIndex - 1 + storyChapters.length) % storyChapters.length;
      window.seekHeroVideo(storyChapters[nextIndex].time);
    });
  }

  // Next Slide Button
  if (nextSlideBtn) {
    nextSlideBtn.addEventListener('click', () => {
      let nextIndex = (currentChapterIndex + 1) % storyChapters.length;
      window.seekHeroVideo(storyChapters[nextIndex].time);
    });
  }

  // Video timeupdate event
  heroVideo.addEventListener('timeupdate', () => {
    const curTime = heroVideo.currentTime || 0;
    const duration = heroVideo.duration || 15.0;

    // Update progress bar
    if (videoProgressBar) {
      const pct = Math.min(100, Math.max(0, (curTime / duration) * 100));
      videoProgressBar.style.width = `${pct}%`;
    }

    updateChapterUI(curTime);
  });

  // Click on video to toggle play/pause
  heroVideo.addEventListener('click', () => {
    if (videoPlayPauseBtn) videoPlayPauseBtn.click();
  });
}

function updateChapterUI(curTime) {
  let idx = 0;
  for (let i = 0; i < storyChapters.length; i++) {
    if (curTime >= storyChapters[i].time && curTime < storyChapters[i].end) {
      idx = i;
      break;
    }
  }

  if (idx !== currentChapterIndex) {
    currentChapterIndex = idx;
    const ch = storyChapters[idx];

    if (videoChapterText) {
      videoChapterText.textContent = ch.title;
    }

    // Update scene tabs styling
    sceneTabs.forEach((tab, i) => {
      if (i === idx) {
        tab.className = 'scene-tab active-scene-tab px-1.5 py-1 sm:py-1.5 rounded-lg text-[9px] sm:text-[11px] font-bold text-center transition-all truncate border border-amber-400/80 bg-amber-500/30 text-amber-300 shadow-xs';
      } else {
        tab.className = 'scene-tab px-1.5 py-1 sm:py-1.5 rounded-lg text-[9px] sm:text-[11px] font-bold text-center transition-all truncate border border-white/10 bg-black/50 text-stone-300 hover:bg-white/10';
      }
    });

    // Update Story Slider Bar highlight
    document.querySelectorAll('.story-step-btn').forEach((btn, i) => {
      if (i === idx) {
        btn.classList.add('bg-amber-500/25', 'text-amber-300', 'border-amber-400/60');
      } else {
        btn.classList.remove('bg-amber-500/25', 'text-amber-300', 'border-amber-400/60');
      }
    });
  }
}

// Call on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  setupHeroVideoSlider();
});
