// Khirki Wala - Modern Restaurant Web Application Script ("Neo-Desi" Luxury Edition)

// Menu Items extracted directly from original outlet rate boards and photos with Neo-Desi Mood Tags
const menuItems = [
  {
    id: 'chole-bhature-2',
    name: 'Chole Bhature (2 Pieces Special)',
    category: 'bhature',
    moods: ['heavy', 'teekha'],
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
    moods: ['teekha'],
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
    moods: ['heavy'],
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
    moods: ['heavy', 'drinks-combos'],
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
    moods: ['sweet', 'drinks-combos'],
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
    moods: ['teekha'],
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
    moods: ['drinks-combos'],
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
    moods: ['drinks-combos'],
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
let currentMood = 'all';
let searchQuery = '';
let currentOrderMode = 'dine-in';

// DOM Elements
const foodGrid = document.getElementById('foodGrid');
const foodSearchInput = document.getElementById('foodSearchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const resultsCountText = document.getElementById('resultsCountText');
const noResultsState = document.getElementById('noResultsState');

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

  // Clear Search Button
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (foodSearchInput) foodSearchInput.value = '';
      searchQuery = '';
      clearSearchBtn.classList.add('hidden');
      renderFoodMenu();
      if (foodSearchInput) foodSearchInput.focus();
    });
  }

  // Interactive Mood Filter Bar Listeners
  const moodPills = document.querySelectorAll('.mood-pill');
  moodPills.forEach(pill => {
    pill.addEventListener('click', () => {
      moodPills.forEach(p => p.classList.remove('active-mood'));
      pill.classList.add('active-mood');
      currentMood = pill.dataset.mood || 'all';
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

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // Order mode toggle in cart drawer
  orderModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      orderModeBtns.forEach(b => b.classList.remove('active-mode'));
      btn.classList.add('active-mode');
      currentOrderMode = btn.dataset.mode;
    });
  });
}

// Render Food Cards with Glassmorphism & 3D Tilt Glare
function renderFoodMenu() {
  if (!foodGrid) return;

  const filteredItems = menuItems.filter(item => {
    const matchesMood = currentMood === 'all' || (item.moods && item.moods.includes(currentMood));
    const matchesCategory = currentCategory === 'all' || item.category === currentCategory;
    const matchesSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery) ||
      item.price.toString().includes(searchQuery);

    return matchesMood && matchesCategory && matchesSearch;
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
      <div class="food-card menu-item-fade flex flex-col justify-between group" data-id="${item.id}" data-mood="${(item.moods || []).join(' ')}">
        <!-- Interactive Glare Layer for 3D Cursor Tilt Sheen -->
        <div class="card-glare"></div>

        <div>
          <!-- Dish Image Container -->
          <div class="relative h-48 overflow-hidden bg-[#141418]">
            <img 
              src="${item.image}" 
              alt="${item.name}" 
              class="food-card-img w-full h-full object-cover"
              loading="lazy"
            >
            <!-- Veg Badge -->
            <div class="absolute top-3 left-3 bg-[#0B0B0E]/85 backdrop-blur-md border border-emerald-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-md">
              <span class="w-3 h-3 border-2 border-emerald-400 p-[1px] flex items-center justify-center rounded-sm">
                <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
              </span>
              <span class="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">100% Veg</span>
            </div>

            <!-- Price Tag: Glowing Warm Tandoor Orange -->
            <div class="absolute bottom-3 right-3 bg-[#FF6B00] text-white font-black px-3 py-1 rounded-xl shadow-lg shadow-[#FF6B00]/40 text-sm tracking-tight border border-[#FFB800]/50">
              ₹${item.price}/-
            </div>

            <!-- Rating badge: Subtle Gold -->
            <div class="absolute top-3 right-3 bg-[#FFB800] text-[#0B0B0E] font-extrabold px-2 py-0.5 rounded-lg text-xs flex items-center gap-1 shadow-md">
              <span>★</span>
              <span>${item.rating}</span>
            </div>
          </div>

          <!-- Dish Info -->
          <div class="p-5">
            <div class="inline-block px-2.5 py-0.5 bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30 rounded-md text-[11px] font-bold mb-2">
              ${item.tag}
            </div>
            
            <h3 class="font-bold text-[#F5F5F7] text-lg leading-snug group-hover:text-[#FF6B00] transition-colors">
              ${item.name}
            </h3>

            <p class="text-[#A1A1AA] text-xs mt-2 line-clamp-2 leading-relaxed">
              ${item.description}
            </p>
          </div>
        </div>

        <!-- Card Action Footer -->
        <div class="p-5 pt-0">
          <div class="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-[#A1A1AA] flex items-center gap-1">
              <i data-lucide="clock" class="w-3.5 h-3.5 text-[#FFB800]"></i> ${item.prepTime}
            </span>

            ${inCartQty > 0 ? `
              <div class="flex items-center gap-2 bg-[#FF6B00]/15 border border-[#FF6B00]/40 px-2 py-1 rounded-xl">
                <button onclick="decrementCartItem('${item.id}')" class="w-7 h-7 bg-[#1E1E26] text-[#FF6B00] rounded-lg font-bold flex items-center justify-center hover:bg-[#FF6B00] hover:text-white transition-colors shadow-xs border border-white/10">
                  -
                </button>
                <span class="font-extrabold text-[#FF6B00] text-sm w-4 text-center">${inCartQty}</span>
                <button onclick="addToCart('${item.id}')" class="w-7 h-7 bg-[#FF6B00] text-white rounded-lg font-bold flex items-center justify-center hover:bg-[#FF8800] transition-colors shadow-xs">
                  +
                </button>
              </div>
            ` : `
              <button onclick="addToCart('${item.id}')" class="tandoor-glow-btn px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95">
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

  // Initialize Lightweight 3D Card Tilt for desktop
  init3DCardTilt();
}

// Lightweight 3D Card Tilt Effect (max 8-10 degrees with cursor glare sheen)
function init3DCardTilt() {
  const isDesktopHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isDesktopHover) return; // Keep mobile performance 60fps, scale-down handled in CSS!

  const cards = document.querySelectorAll('.food-card');
  cards.forEach(card => {
    const glare = card.querySelector('.card-glare');

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const rotateX = (-y * 14).toFixed(2); // max ~7-8 deg
      const rotateY = (x * 14).toFixed(2);  // max ~7-8 deg

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.025, 1.025, 1.025)`;

      if (glare) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(circle at ${px}px ${py}px, rgba(255, 255, 255, 0.22) 0%, transparent 65%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.3s ease, box-shadow 0.3s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      if (glare) {
        glare.style.opacity = '0';
      }
    });
  });
}

// Reset Search & Mood Filter Helper
function resetSearch() {
  if (foodSearchInput) foodSearchInput.value = '';
  searchQuery = '';
  currentMood = 'all';
  if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
  
  const moodPills = document.querySelectorAll('.mood-pill');
  moodPills.forEach(pill => {
    pill.classList.remove('active-mood');
    if (pill.dataset.mood === 'all') pill.classList.add('active-mood');
  });

  renderFoodMenu();
}

// Cart Logic
function addToCart(itemId) {
  const item = menuItems.find(m => m.id === itemId);
  if (!item) return;

  const existingItem = cart.find(c => c.id === itemId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCartUI();
  renderFoodMenu();

  // Subtle bounce animation on badge
  if (cartCountBadge) {
    cartCountBadge.classList.remove('animate-bounce');
    void cartCountBadge.offsetWidth;
    cartCountBadge.classList.add('animate-bounce');
  }
}

function decrementCartItem(itemId) {
  const existingItem = cart.find(c => c.id === itemId);
  if (!existingItem) return;

  if (existingItem.qty > 1) {
    existingItem.qty -= 1;
  } else {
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
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  if (cartCountBadge) cartCountBadge.textContent = totalCount;
  if (cartHeaderSubtitle) cartHeaderSubtitle.textContent = `${totalCount} item${totalCount === 1 ? '' : 's'} added`;
  if (cartSubtotal) cartSubtotal.textContent = `₹${totalAmount}`;
  if (cartGrandTotal) cartGrandTotal.textContent = `₹${totalAmount}`;

  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-8 text-[#71717A]">
        <div class="w-16 h-16 bg-[#181820] border border-white/10 rounded-full flex items-center justify-center text-2xl mb-3 shadow-inner">
          🍽️
        </div>
        <p class="font-bold text-[#F5F5F7] text-sm">Your plate is currently empty</p>
        <p class="text-xs text-[#A1A1AA] mt-1 max-w-xs">Explore our menu and add your favorite Chole Bhature or Kulhad Lassi.</p>
        <button onclick="closeCart()" class="mt-4 px-4 py-2 bg-[#181820] text-[#FF6B00] border border-[#FF6B00]/30 rounded-xl text-xs font-bold hover:bg-[#FF6B00]/20 transition-all">
          Browse Menu
        </button>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="p-3.5 bg-[#181820] border border-white/10 rounded-2xl flex items-center justify-between gap-3 shadow-sm">
      <div class="flex items-center gap-3">
        <img src="${item.image}" alt="${item.name}" class="w-14 h-14 object-cover rounded-xl shrink-0 border border-white/10">
        <div>
          <h4 class="font-bold text-[#F5F5F7] text-xs sm:text-sm line-clamp-1">${item.name}</h4>
          <span class="text-xs font-bold text-[#FF6B00]">₹${item.price} each</span>
          <div class="text-[11px] text-[#A1A1AA] mt-0.5">Total: ₹${item.price * item.qty}</div>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1.5 bg-[#22222C] border border-white/10 px-2 py-1 rounded-xl shadow-xs">
          <button onclick="decrementCartItem('${item.id}')" class="w-5 h-5 font-bold text-[#A1A1AA] hover:text-[#FF6B00] flex items-center justify-center text-xs">
            -
          </button>
          <span class="w-5 text-center font-bold text-xs text-[#F5F5F7]">${item.qty}</span>
          <button onclick="addToCart('${item.id}')" class="w-5 h-5 font-bold text-[#A1A1AA] hover:text-[#FF6B00] flex items-center justify-center text-xs">
            +
          </button>
        </div>
        <button onclick="removeFromCart('${item.id}')" class="p-1.5 text-[#71717A] hover:text-red-400 rounded-lg">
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

// 3D Scroll Reveal Animations
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal-3d');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px 50px 0px'
  });

  reveals.forEach(el => observer.observe(el));

  // Safety fallback for fast rendering and direct anchor links
  setTimeout(() => {
    reveals.forEach(el => el.classList.add('visible'));
  }, 400);
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
});

// Fullscreen Welcome Experience Handlers
const introOverlay = document.getElementById('khirkiIntroOverlay');
const introVideo = document.getElementById('khirkiIntroVideo');
const skipIntroBtn = document.getElementById('skipIntroBtn');
const enterDirectBtn = document.getElementById('enterDirectBtn');
const introMuteBtn = document.getElementById('introMuteBtn');
const introMuteText = document.getElementById('introMuteText');
const introProgressBar = document.getElementById('introProgressBar');

function closeIntroOverlay() {
  if (!introOverlay) return;
  try {
    localStorage.setItem('khirki_intro_watched', 'true');
  } catch (e) {}
  if (introVideo) {
    try { introVideo.pause(); } catch(e) {}
  }
  introOverlay.style.opacity = '0';
  introOverlay.style.transform = 'scale(1.04)';
  introOverlay.style.pointerEvents = 'none';
  setTimeout(() => {
    introOverlay.style.display = 'none';
  }, 700);
}

function replayIntro() {
  if (!introOverlay || !introVideo) return;
  introOverlay.style.display = 'flex';
  void introOverlay.offsetWidth; // force reflow
  introOverlay.style.opacity = '1';
  introOverlay.style.transform = 'scale(1)';
  introOverlay.style.pointerEvents = 'auto';
  introVideo.currentTime = 0;
  introVideo.play().catch(() => {});
}

window.replayIntro = replayIntro;
window.closeIntroOverlay = closeIntroOverlay;

function setupIntroExperience() {
  if (!introOverlay || !introVideo) return;

  // Support resetting intro for testing via ?reset_intro=1
  if (window.location.search.includes('reset_intro=1')) {
    try { localStorage.removeItem('khirki_intro_watched'); } catch (e) {}
  }

  // Check if user has already watched the intro on a previous visit or refreshed
  let hasWatched = false;
  try {
    hasWatched = localStorage.getItem('khirki_intro_watched') === 'true';
  } catch (e) {}

  // If already watched or skip requested, hide immediately and do not play!
  if (hasWatched || window.location.search.includes('skip_intro=1')) {
    introOverlay.style.display = 'none';
    if (introVideo) {
      try { introVideo.pause(); } catch(e) {}
    }
    return;
  }

  // Mark as watched right away so that any page refresh or reload will NEVER show it again
  try {
    localStorage.setItem('khirki_intro_watched', 'true');
  } catch (e) {}

  // Video progress bar
  introVideo.addEventListener('timeupdate', () => {
    const curTime = introVideo.currentTime || 0;
    const duration = introVideo.duration || 11.5;
    if (introProgressBar) {
      const pct = Math.min(100, Math.max(0, (curTime / duration) * 100));
      introProgressBar.style.width = `${pct}%`;
    }
  });

  // Automatically close overlay when video finishes!
  introVideo.addEventListener('ended', () => {
    closeIntroOverlay();
  });

  // Skip button
  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', closeIntroOverlay);
  }

  // Enter Direct button
  if (enterDirectBtn) {
    enterDirectBtn.addEventListener('click', closeIntroOverlay);
  }

  // Sound Mute / Unmute Toggle
  if (introMuteBtn) {
    introMuteBtn.addEventListener('click', () => {
      introVideo.muted = !introVideo.muted;
      if (introMuteText) {
        introMuteText.textContent = introVideo.muted ? 'Unmute' : 'Mute';
      }
      const icon = introMuteBtn.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', introVideo.muted ? 'volume-x' : 'volume-2');
        if (window.lucide) lucide.createIcons();
      }
    });
  }

  // Attempt auto-play
  introVideo.play().catch(() => {
    introVideo.muted = true;
    introVideo.play().catch(() => {});
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupIntroExperience();
});
