/* ============================================
   VELOURS — script.js
   Scroll reveals, header state, menu render,
   form validation + success/error toasts
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- HEADER SCROLL STATE ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- MOBILE MENU ---------- */
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      nav.classList.toggle('mobile-open');
      burger.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => nav.classList.remove('mobile-open'));
    });
  }

  /* ---------- SCROLL REVEAL (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale, [data-stagger]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* Stagger delays for direct children marked with data-stagger */
  document.querySelectorAll('[data-stagger]').forEach(group => {
    Array.from(group.children).forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.1}s`;
    });
  });

  /* Auto-stagger common grid groups even without explicit data-stagger */
  const autoStaggerGroups = document.querySelectorAll('.menu-grid, .atelier-row, .value-grid, .gallery-grid, .footer-grid');
  autoStaggerGroups.forEach(group => {
    Array.from(group.children).forEach((child, i) => {
      child.classList.add('reveal');
      child.style.transitionDelay = `${Math.min(i * 0.08, 0.4)}s`;
    });
  });
  // Re-run observer for newly tagged elements
  if ('IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io2.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    autoStaggerGroups.forEach(group => {
      Array.from(group.children).forEach(child => io2.observe(child));
    });
  }

  /* ---------- HERO PARALLAX ---------- */
  const heroLayer = document.querySelector('.hero-photo-layer');
  if (heroLayer) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        heroLayer.style.transform = `translateY(${y * 0.35}px)`;
      }
    }, { passive: true });
  }

  /* ---------- FORM VALIDATION + TOASTS ---------- */
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const fields = form.querySelectorAll('input[required], select[required], textarea[required]');

      fields.forEach(f => {
        const wrapper = f.closest('.field') || f.parentElement;
        wrapper.querySelectorAll('.field-msg').forEach(m => m.remove());
        wrapper.classList.remove('field-error');

        let fieldValid = true;
        let msg = 'This field is required.';

        if (!f.value || f.value.trim() === '') {
          fieldValid = false;
        } else if (f.type === 'email') {
          const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!re.test(f.value)) { fieldValid = false; msg = 'Please enter a valid email address.'; }
        } else if (f.type === 'tel') {
          const digits = f.value.replace(/\D/g, '');
          if (digits.length < 7) { fieldValid = false; msg = 'Please enter a valid phone number.'; }
        }

        if (!fieldValid) {
          valid = false;
          wrapper.classList.add('field-error');
          const msgEl = document.createElement('div');
          msgEl.className = 'field-msg';
          msgEl.textContent = msg;
          wrapper.appendChild(msgEl);
        }
      });

      if (!valid) {
        const firstError = form.querySelector('.field-error');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast({
          type: 'error',
          title: 'A few details are missing',
          message: 'Please check the highlighted fields and try again.'
        });
        return;
      }

      // Success — differentiate reservation vs contact
      const isReserve = form.classList.contains('reserve-form');
      if (isReserve) {
        showToast({
          type: 'success',
          title: 'Table Requested',
          message: 'Thank you — your reservation request has been received. Our host will confirm within the hour by email or phone.'
        });
      } else {
        showToast({
          type: 'success',
          title: 'Message Sent',
          message: 'Thank you for reaching out. A member of the Velours team will get back to you shortly.'
        });
      }

      form.reset();
      form.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
    });

    // Live-clear error state as user types/selects
    form.querySelectorAll('input, select, textarea').forEach(f => {
      f.addEventListener('input', () => {
        const wrapper = f.closest('.field') || f.parentElement;
        if (wrapper.classList.contains('field-error') && f.value.trim() !== '') {
          wrapper.classList.remove('field-error');
          wrapper.querySelectorAll('.field-msg').forEach(m => m.remove());
        }
      });
    });
  });

  /* ---------- TOAST SYSTEM ---------- */
  function ensureToastRoot() {
    let root = document.querySelector('.toast-overlay');
    if (!root) {
      root = document.createElement('div');
      root.className = 'toast-overlay';
      root.innerHTML = `
        <div class="toast-modal">
          <div class="toast-x">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </div>
          <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
          </div>
          <h3 class="toast-title">Success</h3>
          <p class="toast-message">Done.</p>
          <button class="toast-close">Continue</button>
        </div>`;
      document.body.appendChild(root);

      root.querySelector('.toast-x').addEventListener('click', () => hideToast());
      root.querySelector('.toast-close').addEventListener('click', () => hideToast());
      root.addEventListener('click', (e) => { if (e.target === root) hideToast(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideToast(); });
    }
    return root;
  }

  function showToast({ type = 'success', title = '', message = '' }) {
    const root = ensureToastRoot();
    root.querySelector('.toast-title').textContent = title;
    root.querySelector('.toast-message').textContent = message;
    const icon = root.querySelector('.toast-icon');
    icon.classList.toggle('error', type === 'error');
    icon.innerHTML = type === 'error'
      ? `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;
    root.classList.add('show');
  }
  function hideToast() {
    const root = document.querySelector('.toast-overlay');
    if (root) root.classList.remove('show');
  }
  window.showToast = showToast;

  /* ---------- MENU FILTER (menu.html) ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderMenu(btn.dataset.filter, 'menuGrid');
      });
    });
  }

});

/* ============================================
   MENU DATA + RENDERER
   Uses uploaded photography where relevant
   ============================================ */
const MENU_ITEMS = [
  {
    name: 'Signature Espresso',
    price: 'Rs 650',
    desc: 'Our house blend, pulled short and intense — notes of dark cocoa and toasted hazelnut.',
    tag: 'Espresso',
    filter: 'espresso',
    img: 'e547ed9286918635b4880808b819f83e.jpg'
  },
  {
    name: 'Velours Latte',
    price: 'Rs 780',
    desc: 'Steamed milk poured slow over a double shot, finished with a hand-poured heart.',
    tag: 'Espresso',
    filter: 'espresso',
    img: 'e96f2c40e00e2d32e9d16a79776ad18b.jpg'
  },
  {
    name: 'Salted Caramel Cortado',
    price: 'Rs 820',
    desc: 'Equal parts espresso and micro-foamed milk, layered with a house caramel drizzle.',
    tag: 'Espresso',
    filter: 'espresso',
    img: '18f8262341b337e7d3f714e41cef7a09.jpg'
  },
  {
    name: 'Single-Origin Pour-Over',
    price: 'Rs 950',
    desc: 'Brewed to order over four minutes from our rotating 92+ cupping-score lot.',
    tag: 'Pour-Over',
    filter: 'pour-over',
    img: '77e7b07d072b0882cd28b53a0d8e180c.jpg'
  },
  {
    name: 'Rare Reserve Flight',
    price: 'Rs 2,100',
    desc: 'Three limited micro-lots, poured side by side and tasted in sequence with your host.',
    tag: 'Rare Reserve',
    filter: 'reserve',
    img: 'ea82df375393b9980685116e440c1dc5.jpg'
  },
  {
    name: 'Iced Slow-Drip',
    price: 'Rs 890',
    desc: 'Cold-brewed over twelve hours for a syrupy, low-acid cup served long over ice.',
    tag: 'Pour-Over',
    filter: 'pour-over',
    img: '5786a301482257abcc4994de4b5acd49.jpg'
  },
  {
    name: 'Almond Croissant',
    price: 'Rs 520',
    desc: 'Laminated in-house daily, filled with frangipane and finished with toasted almonds.',
    tag: 'Patisserie',
    filter: 'patisserie',
    img: '0af2965c694cddc0111220fa3868aa3e.jpg'
  },
  {
    name: 'Dark Chocolate Tart',
    price: 'Rs 680',
    desc: 'A single-origin cacao ganache set in a brown-butter shell, served just past room temperature.',
    tag: 'Patisserie',
    filter: 'patisserie',
    img: '5a981e235f39a141cc9bb74cdb84c5d5.jpg'
  },
  {
    name: 'Geisha Reserve Cup',
    price: 'Rs 1,450',
    desc: 'One of our rarest lots, hand-selected for its jasmine and stone-fruit character.',
    tag: 'Rare Reserve',
    filter: 'reserve',
    img: '702f1da1e7ffe7b77cb08f19b44e3c4c.jpg'
  }
];

function renderMenu(filter = 'all', targetId = 'menuGrid', limit = null) {
  const grid = document.getElementById(targetId);
  if (!grid) return;

  let items = filter === 'all' ? MENU_ITEMS : MENU_ITEMS.filter(i => i.filter === filter);
  if (limit) items = items.slice(0, limit);

  grid.innerHTML = items.map(item => `
    <div class="menu-item reveal">
      <div class="mi-photo"><img class="img-cover" src="${item.img}" alt="${item.name}"></div>
      <div class="mi-body">
        <div class="mi-top">
          <h4>${item.name}</h4>
          <span class="mi-price mono">${item.price}</span>
        </div>
        <p>${item.desc}</p>
        <span class="mi-tag">${item.tag}</span>
      </div>
    </div>
  `).join('');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${(i % 3) * 0.08}s`;
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    grid.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    grid.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
  }
}
