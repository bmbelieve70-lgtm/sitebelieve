(() => {
  'use strict';

  /* ============================================
     ANNÉE DANS LE FOOTER
     ============================================ */
  document.querySelectorAll('#year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* ============================================
     MENU MOBILE
     ============================================ */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    links.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  /* ============================================
     THÈME CLAIR / SOMBRE
     ============================================ */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const saved = localStorage.getItem('theme');
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f172a' : '#2563eb');
  };

  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });

  /* ============================================
     AMÉLIORATIONS TACTILES
     ============================================ */
  const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;

  if (isTouch) {
    document.documentElement.classList.add('touch-device');

    document.addEventListener('click', (e) => {
      if (!links?.classList.contains('open')) return;
      if (links.contains(e.target) || toggle.contains(e.target)) return;
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  /* ============================================
     ROTATION D'ÉCRAN
     ============================================ */
  window.addEventListener('orientationchange', () => {
    links?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  });

  /* ============================================
     MODE STANDALONE (installé comme app)
     ============================================ */
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    document.documentElement.classList.add('standalone');
  }

  /* ============================================
     PARTAGE MULTIPLATEFORME
     ============================================ */
  const shareContainer = document.querySelector('[data-share]');
  if (!shareContainer) return;

  const title = document.title;
  const url = window.location.href;
  const feedback = document.getElementById('share-feedback');

  const templates = {
    x:        `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  };

  const notify = (msg) => { if (feedback) feedback.textContent = msg; };

  shareContainer.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-network]');
    if (!btn) return;
    const network = btn.dataset.network;

    if (network === 'native') {
      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          notify('Partagé ✅');
        } catch {
          notify('Partage annulé.');
        }
      } else {
        try {
          await navigator.clipboard.writeText(url);
          notify('Lien copié dans le presse-papiers 📋');
        } catch {
          notify('Copie impossible — sélectionnez le lien manuellement.');
        }
      }
      return;
    }

    if (!templates[network]) return;
    window.open(templates[network], '_blank', 'noopener,width=600,height=500');
    notify(`Ouverture de ${network}…`);
  });
})();