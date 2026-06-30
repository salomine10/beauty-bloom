'use strict';

/* ===================================================
   1. HEADER — background change on scroll + scroll progress
=================================================== */
const header = document.getElementById('header');
const scrollProgress = document.getElementById('scrollProgress');
const scrollTopBtn = document.getElementById('scrollTop');

function handleScrollEffects() {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

  header.classList.toggle('scrolled', scrollY > 40);
  scrollProgress.style.width = progress + '%';
  scrollTopBtn.classList.toggle('visible', scrollY > 480);
}

window.addEventListener('scroll', handleScrollEffects, { passive: true });
handleScrollEffects();

/* ===================================================
   2. SCROLL TO TOP
=================================================== */
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ===================================================
   3. SMOOTH SCROLL for in-page anchors (CSS already
      handles most of it via scroll-behavior, this also
      closes mobile menu / search on navigation)
=================================================== */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId.length > 1) {
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        closeMobileNav();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* ===================================================
   4. BURGER MENU (responsive)
=================================================== */
const burgerBtn = document.getElementById('burgerBtn');
const mobileNav = document.getElementById('mobileNav');

function closeMobileNav() {
  burgerBtn.classList.remove('active');
  mobileNav.classList.remove('open');
  burgerBtn.setAttribute('aria-expanded', 'false');
}

burgerBtn.addEventListener('click', () => {
  const isOpen = mobileNav.classList.toggle('open');
  burgerBtn.classList.toggle('active', isOpen);
  burgerBtn.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.mobile-link').forEach((link) => {
  link.addEventListener('click', closeMobileNav);
});

/* ===================================================
   5. SEARCH TOGGLE
=================================================== */
const searchToggle = document.getElementById('searchToggle');
const searchBar = document.getElementById('searchBar');

searchToggle.addEventListener('click', () => {
  const isOpen = searchBar.classList.toggle('open');
  if (isOpen) {
    setTimeout(() => searchBar.querySelector('input').focus(), 300);
  }
});

/* ===================================================
   6. ACTIVE NAVIGATION on scroll (IntersectionObserver)
=================================================== */
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
);
sections.forEach((section) => navObserver.observe(section));

/* ===================================================
   7. SCROLL-REVEAL ANIMATION (IntersectionObserver)
=================================================== */
const animatedEls = document.querySelectorAll('[data-animate]');

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
animatedEls.forEach((el) => revealObserver.observe(el));

/* ===================================================
   8. COOKIE NOTIFICATION (LocalStorage)
=================================================== */
const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');
const COOKIE_KEY = 'beautyBloomCookiesAccepted';

function initCookieBanner() {
  const alreadyAccepted = localStorage.getItem(COOKIE_KEY) === 'true';
  if (!alreadyAccepted) {
    cookieBanner.hidden = false;
  }
}

cookieAccept.addEventListener('click', () => {
  localStorage.setItem(COOKIE_KEY, 'true');
  cookieBanner.hidden = true;
});

initCookieBanner();

/* ===================================================
   9. PASSWORD SHOW / HIDE
=================================================== */
const passwordInput = document.getElementById('password');
const passwordToggle = document.getElementById('passwordToggle');
const eyeOpen = passwordToggle.querySelector('.eye-open');
const eyeClosed = passwordToggle.querySelector('.eye-closed');

passwordToggle.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  eyeOpen.hidden = isPassword;
  eyeClosed.hidden = !isPassword;
  passwordToggle.setAttribute('aria-label', isPassword ? 'პაროლის დამალვა' : 'პაროლის ნახვა');
});

/* ===================================================
   10. CONTACT FORM VALIDATION (Regex)
=================================================== */
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

const PATTERNS = {
  name: /^[A-Za-zაბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ\s'-]{2,60}$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/
};

const FIELD_MESSAGES = {
  name: {
    empty: 'სახელის მითითება სავალდებულოა',
    invalid: 'გამოიყენე მხოლოდ ასოები, 2-60 სიმბოლო'
  },
  email: {
    empty: 'ელფოსტის მითითება სავალდებულოა',
    invalid: 'შეიყვანე ვალიდური ელფოსტის მისამართი'
  },
  password: {
    empty: 'პაროლის მითითება სავალდებულოა',
    invalid: 'მინიმუმ 8 სიმბოლო, შეიცავდეს ასოს და ციფრს'
  },
  message: {
    empty: 'შეტყობინების ველი სავალდებულოა'
  }
};

function setFieldError(fieldName, message) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`${fieldName}Error`);
  const group = input.closest('.form-group');
  if (message) {
    group.classList.add('error');
    errorEl.textContent = message;
  } else {
    group.classList.remove('error');
    errorEl.textContent = '';
  }
}

function validateField(fieldName) {
  const input = document.getElementById(fieldName);
  const value = input.value.trim();

  if (!value) {
    setFieldError(fieldName, FIELD_MESSAGES[fieldName].empty);
    return false;
  }

  const pattern = PATTERNS[fieldName];
  if (pattern && !pattern.test(value)) {
    setFieldError(fieldName, FIELD_MESSAGES[fieldName].invalid);
    return false;
  }

  setFieldError(fieldName, '');
  return true;
}

['name', 'email', 'password', 'message'].forEach((fieldName) => {
  const input = document.getElementById(fieldName);
  input.addEventListener('blur', () => validateField(fieldName));
  input.addEventListener('input', () => {
    if (input.closest('.form-group').classList.contains('error')) {
      validateField(fieldName);
    }
  });
});

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formSuccess.hidden = true;

  const fields = ['name', 'email', 'password', 'message'];
  const allValid = fields.map(validateField).every(Boolean);

  if (allValid) {
    formSuccess.hidden = false;
    contactForm.reset();
    fields.forEach((f) => setFieldError(f, ''));
    setTimeout(() => { formSuccess.hidden = true; }, 4000);
  } else {
    const firstError = contactForm.querySelector('.form-group.error input, .form-group.error textarea');
    if (firstError) firstError.focus();
  }
});

/* ===================================================
   11. PRODUCTS — Fetch from Makeup API (async/await)
=================================================== */
const API_URL = 'https://makeup-api.herokuapp.com/api/v1/products.json?brand=maybelline';
const productsGrid = document.getElementById('productsGrid');
const productsEmpty = document.getElementById('productsEmpty');
const retryFetchBtn = document.getElementById('retryFetch');
const cartCountEl = document.getElementById('cartCount');

let cartCount = 0;

function renderSkeletons(count = 8) {
  productsGrid.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'skeleton-card';
    skeleton.innerHTML = `
      <div class="skeleton-media"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line short"></div>
    `;
    productsGrid.appendChild(skeleton);
  }
}

function formatPrice(product) {
  const price = parseFloat(product.price);
  if (!price || Number.isNaN(price)) return 'ფასი მოთხოვნით';
  const sign = product.price_sign || '$';
  return `${sign}${price.toFixed(2)}`;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const imageUrl = product.image_link || product.api_featured_image || 'https://via.placeholder.com/400x400/1A1722/CFCFCF?text=Beauty+Bloom';
  const productType = product.product_type ? product.product_type.replace(/_/g, ' ') : 'კოსმეტიკა';

  card.innerHTML = `
    <div class="product-media">
      <span class="product-type-tag">${escapeHTML(productType)}</span>
      <img src="${escapeHTML(imageUrl)}" alt="${escapeHTML(product.name || 'პროდუქტი')}" loading="lazy"
           onerror="this.onerror=null;this.src='https://via.placeholder.com/400x400/1A1722/CFCFCF?text=Beauty+Bloom';">
    </div>
    <div class="product-info">
      <span class="product-brand">${escapeHTML(product.brand || 'Beauty Bloom')}</span>
      <h3 class="product-name">${escapeHTML(product.name || 'უსახელო პროდუქტი')}</h3>
      <div class="product-footer">
        <span class="product-price">${formatPrice(product)}</span>
        <button class="product-add" type="button">დამატება</button>
      </div>
    </div>
  `;

  const addBtn = card.querySelector('.product-add');
  addBtn.addEventListener('click', () => {
    cartCount += 1;
    cartCountEl.textContent = cartCount;
    addBtn.textContent = 'დამატებულია ✓';
    addBtn.classList.add('added');
    setTimeout(() => {
      addBtn.textContent = 'დამატება';
      addBtn.classList.remove('added');
    }, 1600);
  });

  return card;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

async function loadProducts() {
  renderSkeletons();
  productsEmpty.hidden = true;

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      throw new Error('No products returned');
    }

    productsGrid.innerHTML = '';
    const limited = products.slice(0, 8);
    limited.forEach((product) => {
      productsGrid.appendChild(createProductCard(product));
    });
  } catch (error) {
    console.error('პროდუქტების ჩატვირთვის შეცდომა:', error);
    productsGrid.innerHTML = '';
    productsEmpty.hidden = false;
  }
}

retryFetchBtn.addEventListener('click', loadProducts);

loadProducts();

/* ===================================================
   12. FOOTER YEAR
=================================================== */
document.getElementById('currentYear').textContent = new Date().getFullYear();