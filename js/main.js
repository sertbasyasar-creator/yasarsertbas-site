/* Prof. Dr. Yaşar Sertbaş — main.js */

// 1) Mobil menü aç/kapa
const toggle = document.querySelector('.nav__toggle');
const menu   = document.querySelector('.nav__menu');

if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// 2) Footer'daki yılı otomatik yaz
const yearEl = document.getElementById('yil');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 3) Dış bağlantıları yeni sekmede aç
document.querySelectorAll('a[data-external]').forEach((a) => {
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

// 4) Yayınlar Sayfası Filtreleme İşlemi
const tabButtons = document.querySelectorAll('.tab-btn');
const pubItems = document.querySelectorAll('.pub-item');

if (tabButtons.length > 0 && pubItems.length > 0) {
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filterValue = btn.getAttribute('data-filter');

      pubItems.forEach(item => {
        if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
}

// 5) Yayın Arama ve Sıralama İşlemi
const pubSearchInput = document.getElementById('pubSearch');
const pubSortSelect = document.getElementById('pubSort');
const pubListContainer = document.querySelector('.pub-list');

if (pubSearchInput && pubSortSelect && pubListContainer) {
  function filterAndSortPubs() {
    const query = pubSearchInput.value.toLowerCase('tr');
    const sortBy = pubSortSelect.value;
    let items = Array.from(pubListContainer.querySelectorAll('.pub-item'));

    items.forEach(item => {
      const text = item.textContent.toLowerCase('tr');
      if (text.includes(query)) {
        item.style.display = '';
        item.classList.remove('hidden');
      } else {
        item.style.display = 'none';
        item.classList.add('hidden');
      }
    });

    items.sort((a, b) => {
      const titleA = a.querySelector('.pub-title').textContent.trim();
      const titleB = b.querySelector('.pub-title').textContent.trim();
      const yearA = parseInt(a.querySelector('.pub-meta span').textContent) || 0;
      const yearB = parseInt(b.querySelector('.pub-meta span').textContent) || 0;

      if (sortBy === 'year-desc') return yearB - yearA;
      if (sortBy === 'year-asc') return yearA - yearB;
      if (sortBy === 'title-asc') return titleA.localeCompare(titleB, 'tr');
      if (sortBy === 'title-desc') return titleB.localeCompare(titleA, 'tr');
      return 0;
    });

    items.forEach(item => pubListContainer.appendChild(item));
  }

  pubSearchInput.addEventListener('input', filterAndSortPubs);
  pubSortSelect.addEventListener('change', filterAndSortPubs);
}

// 6) Anonim Ziyaretçi ve Tıklama İstatistiği (Supabase)
(function () {
  const SB_URL = 'https://yofjclhlzidozmmckije.supabase.co';
  const SB_KEY = 'sb_publishable_Uq2qx67xIpJPfswN6WPQsQ_K3HDfZsR';

  function getPageName() {
    let p = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!p || p === '/') p = 'index.html';
    return p;
  }

  function getVisitorId() {
    try {
      let id = localStorage.getItem('ys_vid');
      if (!id) {
        id = 'v_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem('ys_vid', id);
      }
      return id;
    } catch (e) {
      return 'v_anon';
    }
  }

  function isIgnored() {
    try {
      return localStorage.getItem('ys_ignore_analytics') === '1';
    } catch (e) {
      return false;
    }
  }

  window.trackEvent = function (eventType, target, customPage) {
    const page = customPage || getPageName();
    if (page === 'admin.html' || isIgnored()) return;

    const payload = {
      event_type: eventType,
      page: page,
      target: target || null,
      visitor_id: getVisitorId(),
      device: window.innerWidth < 768 ? 'mobile' : 'desktop'
    };

    try {
      fetch(SB_URL + '/rest/v1/page_events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SB_KEY,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  };

  // Sayfa açılışını kaydet
  window.trackEvent('pageview', null);

  // PDF / dosya indirme tıklamalarını otomatik yakala
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (!link) return;
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (link.classList.contains('download-btn') || link.hasAttribute('download') || href.includes('.pdf') || href.includes('supabase.co/storage')) {
      const card = link.closest('.download-card, .pub-item, .file-item');
      const titleEl = card && card.querySelector('.download-title, .pub-title, .file-item__title');
      const label = titleEl ? titleEl.textContent.trim().slice(0, 80) : (link.textContent.trim().slice(0, 80) || 'Dosya');
      window.trackEvent('download', label);
    }
  });
})();
