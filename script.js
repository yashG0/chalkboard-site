(() => {
  const root = document.documentElement;
  const mediaDark = window.matchMedia('(prefers-color-scheme: dark)');
  const heroImg = document.getElementById('hero-preview-img');
  const themeButtons = document.querySelectorAll('.theme-btn');

  function effectiveDark(mode) {
    return mode === 'dark' || (mode === 'system' && mediaDark.matches);
  }

  function applyTheme(mode) {
    const safe = ['system', 'light', 'dark'].includes(mode) ? mode : 'system';
    root.setAttribute('data-theme', safe);
    try {
      localStorage.setItem('chalkboard-theme', safe);
    } catch (_) {}

    themeButtons.forEach((btn) => {
      const active = btn.dataset.themeValue === safe;
      btn.setAttribute('aria-checked', String(active));
    });

    if (heroImg) {
      const isDark = effectiveDark(safe);
      heroImg.src = isDark ? heroImg.dataset.dark : heroImg.dataset.light;
    }
    const activeTab = document.querySelector('.gallery-tabs .tab-btn.is-active');
    const gImg = document.getElementById('gallery-img');
    if (activeTab && gImg && activeTab.dataset.shotLight) {
      gImg.src = effectiveDark(safe) ? activeTab.dataset.shot : activeTab.dataset.shotLight;
    }
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue));
  });

  mediaDark.addEventListener('change', () => {
    if (root.getAttribute('data-theme') === 'system') {
      applyTheme('system');
    }
  });

  applyTheme(root.getAttribute('data-theme') || 'system');

  // Mobile navigation toggle
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    primaryNav.classList.toggle('is-open', open);
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.matchMedia('(min-width: 820px)').addEventListener('change', (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  // Brand logo click always scrolls smoothly to very top of page
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.brand').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (primaryNav) primaryNav.classList.remove('is-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  const a11yStatus = document.getElementById('a11y-status');
  function announce(message) {
    if (!a11yStatus) return;
    a11yStatus.textContent = '';
    requestAnimationFrame(() => { a11yStatus.textContent = message; });
  }

  function bindTablistKeyboard(tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    tabs.forEach((tab, idx) => {
      tab.addEventListener('keydown', (e) => {
        let targetIdx = null;
        if (e.key === 'ArrowRight') targetIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = tabs.length - 1;
        if (targetIdx !== null) {
          e.preventDefault();
          tabs[targetIdx].focus();
          tabs[targetIdx].click();
        }
      });
    });
  }

  document.querySelectorAll('[role="tablist"]').forEach(bindTablistKeyboard);

  // Hero canvas background preview toggle (mirrors Chalkboard's own Preferences)
  const heroSurface = document.getElementById('hero-surface');
  document.querySelectorAll('.hero-bg-toggle .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.hero-bg-toggle .chip').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      if (heroSurface) {
        heroSurface.classList.remove('bg-grid', 'bg-dots', 'bg-solid');
        heroSurface.classList.add(`bg-${chip.dataset.bg}`);
      }
    });
  });

  // Screenshot gallery switcher + preload + lightbox
  const galleryPanel = document.getElementById('gallery-panel');
  const galleryImg = document.getElementById('gallery-img');
  const galleryCaption = document.getElementById('gallery-caption');
  document.querySelectorAll('.gallery-tabs .tab-btn').forEach((btn) => {
    if (btn.dataset.shot) {
      const preload = new Image();
      preload.src = btn.dataset.shot;
    }
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gallery-tabs .tab-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      if (galleryPanel && btn.id) {
        galleryPanel.setAttribute('aria-labelledby', btn.id);
      }
      if (galleryImg) {
        const useLight = !effectiveDark(root.getAttribute('data-theme') || 'system');
        galleryImg.src = (useLight && btn.dataset.shotLight) ? btn.dataset.shotLight : btn.dataset.shot;
        galleryImg.alt = btn.dataset.caption;
        galleryImg.classList.toggle('is-exported', btn.dataset.exported === 'true');
      }
      if (galleryCaption) {
        galleryCaption.textContent = btn.dataset.caption;
      }
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const zoomBtn = document.getElementById('gallery-zoom-btn');
  const heroZoomBtn = document.getElementById('hero-zoom-btn');
  const closeBtn = document.getElementById('lightbox-close');

  if (zoomBtn && lightbox && lightboxImg && galleryImg) {
    zoomBtn.addEventListener('click', () => {
      lightboxImg.src = galleryImg.src;
      lightboxImg.alt = galleryImg.alt;
      lightbox.showModal();
    });
  }
  if (heroZoomBtn && lightbox && lightboxImg && heroImg) {
    heroZoomBtn.addEventListener('click', () => {
      lightboxImg.src = heroImg.src;
      lightboxImg.alt = heroImg.alt;
      lightbox.showModal();
    });
  }
  if (closeBtn && lightbox) {
    closeBtn.addEventListener('click', () => lightbox.close());
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  // Install method tabs
  const installTabs = document.querySelectorAll('.install-tabs .tab-btn');
  installTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      installTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('tabindex', active ? '0' : '-1');
        const panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    });
  });

  // Jump to beta tab when clicking hero "Windows & macOS beta" link
  const betaJump = document.getElementById('beta-jump');
  const winTab = document.getElementById('tab-windows');
  if (betaJump && winTab) {
    betaJump.addEventListener('click', () => {
      winTab.click();
    });
  }

  // Shortcut modifier toggle (Linux/Windows Ctrl vs macOS ⌘)
  const keyOsBtns = document.querySelectorAll('.key-os-toggle .chip');
  keyOsBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      const os = chip.dataset.keyOs === 'mac' ? 'mac' : 'win';
      keyOsBtns.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('#shortcuts kbd[data-win][data-mac]').forEach((k) => {
        k.textContent = os === 'mac' ? k.dataset.mac : k.dataset.win;
      });
      announce(os === 'mac' ? 'Showing macOS Command shortcuts' : 'Showing Linux and Windows Ctrl shortcuts');
    });
  });

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        announce('Copied to clipboard');
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch (_) {
        btn.textContent = 'Select & copy';
      }
    });
  });
})();
