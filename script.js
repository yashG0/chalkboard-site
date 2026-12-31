(function () {
  'use strict';

  var root = document.documentElement;
  var statusEl = document.getElementById('a11y-status');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function announce(msg) {
    if (!statusEl) return;
    statusEl.textContent = '';
    window.setTimeout(function () {
      statusEl.textContent = msg;
    }, 30);
  }

  // Theme switcher (system / light / dark)
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('.theme-btn'));

  function setTheme(value) {
    root.setAttribute('data-theme', value);
    try {
      localStorage.setItem('chalkboard-theme', value);
    } catch (e) {}
    themeButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-theme-value') === value;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  }

  var initialTheme = root.getAttribute('data-theme') || 'system';
  setTheme(initialTheme);

  themeButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-theme-value');
      setTheme(val);
      announce('Theme set to ' + val);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        var next = themeButtons[(idx + 1) % themeButtons.length];
        next.focus();
        next.click();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        var prev = themeButtons[(idx - 1 + themeButtons.length) % themeButtons.length];
        prev.focus();
        prev.click();
      }
    });
  });

  // Mobile nav menu
  var menuToggle = document.getElementById('menu-toggle');
  var primaryNav = document.getElementById('primary-nav');

  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      var open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      primaryNav.classList.toggle('is-open', !open);
    });
    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Video clips: hero autoplays muted loop unless reduced-motion; feature clips play on demand
  var clipBoxes = Array.prototype.slice.call(document.querySelectorAll('.media-frame'));

  function syncButton(video, btn) {
    var paused = video.paused;
    btn.textContent = paused ? 'Play' : 'Pause';
    btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    var label = btn.getAttribute('data-base-label') || 'recording';
    btn.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + label);
  }

  clipBoxes.forEach(function (box) {
    var video = box.querySelector('video');
    var btn = box.querySelector('.clip-toggle');
    if (!video || !btn) return;

    var rawLabel = btn.getAttribute('aria-label') || 'recording';
    btn.setAttribute('data-base-label', rawLabel.replace(/^(Play|Pause)\s+/i, ''));

    var wantsAutoplay = video.getAttribute('data-autoplay') === 'true';
    if (wantsAutoplay && !reducedMotion.matches) {
      var p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          syncButton(video, btn);
        });
      }
    } else {
      video.pause();
    }
    syncButton(video, btn);

    btn.addEventListener('click', function () {
      if (video.paused) {
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      } else {
        video.pause();
      }
      syncButton(video, btn);
    });

    video.addEventListener('play', function () { syncButton(video, btn); });
    video.addEventListener('pause', function () { syncButton(video, btn); });
  });

  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', function (e) {
      if (e.matches) {
        clipBoxes.forEach(function (box) {
          var v = box.querySelector('video');
          var b = box.querySelector('.clip-toggle');
          if (v && !v.paused) {
            v.pause();
            if (b) syncButton(v, b);
          }
        });
      }
    });
  }

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      var orig = btn.textContent;
      function done() {
        btn.textContent = 'Copied';
        announce('Command copied to clipboard');
        window.setTimeout(function () {
          btn.textContent = orig;
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          done();
        } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // Keyboard shortcuts OS toggle (Linux/Windows vs macOS)
  var keyToggleBtns = Array.prototype.slice.call(document.querySelectorAll('.key-os-toggle .chip'));
  var kbdEls = Array.prototype.slice.call(document.querySelectorAll('#reference kbd[data-win][data-mac]'));

  function setKeyOs(os) {
    keyToggleBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-key-os') === os;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    kbdEls.forEach(function (el) {
      el.textContent = el.getAttribute(os === 'mac' ? 'data-mac' : 'data-win');
    });
  }

  keyToggleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var os = btn.getAttribute('data-key-os');
      setKeyOs(os);
      announce('Showing ' + (os === 'mac' ? 'macOS' : 'Linux and Windows') + ' shortcuts');
    });
  });

  // Interactive v2.6.7 Database Tables Dark / Light screenshot switcher
  var dbShotImg = document.getElementById('db-shot-img');
  var dbShotTrigger = document.getElementById('db-shot-trigger');
  var dbShotBtns = Array.prototype.slice.call(document.querySelectorAll('.shot-preview-toggle .chip'));

  if (dbShotImg && dbShotTrigger && dbShotBtns.length) {
    dbShotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-shot-mode');
        var src = btn.getAttribute('data-src');
        if (!src) return;
        dbShotBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        dbShotImg.src = src;
        dbShotTrigger.setAttribute('data-full', src);
        dbShotTrigger.setAttribute(
          'data-caption',
          'Chalkboard v2.6.7 (' + mode + ' mode) showing native Database Tables, the sticky Style inspector, and the dedicated Table Schema panel.'
        );
        announce('Showing ' + mode + ' mode screenshot');
      });
    });
  }

  // Accessible screenshot lightbox (<dialog>)
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxClose = document.getElementById('lightbox-close');
  var lastTrigger = null;

  if (lightbox && lightboxImg && lightboxClose && typeof lightbox.showModal === 'function') {
    document.querySelectorAll('.shot-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastTrigger = btn;
        var src = btn.getAttribute('data-full') || '';
        var caption = btn.getAttribute('data-caption') || '';
        var thumb = btn.querySelector('img');
        lightboxImg.src = src;
        lightboxImg.alt = thumb ? thumb.alt : caption;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightbox.showModal();
        lightboxClose.focus();
      });
    });

    lightboxClose.addEventListener('click', function () {
      lightbox.close();
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', function () {
      lightboxImg.removeAttribute('src');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  }
})();
