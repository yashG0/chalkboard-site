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

  // Interactive Dark / Light screenshot switchers (Database Tables & Architecture)
  function bindShotSwitcher(imgId, triggerId, containerSelector, labelBase) {
    var img = document.getElementById(imgId);
    var trigger = document.getElementById(triggerId);
    var group = document.querySelector(containerSelector);
    if (!img || !trigger || !group) return;
    var btns = Array.prototype.slice.call(group.querySelectorAll('.chip'));
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-shot-mode');
        var src = btn.getAttribute('data-src');
        if (!src) return;
        btns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        img.src = src;
        trigger.setAttribute('data-full', src);
        trigger.setAttribute('data-caption', labelBase + ' (' + mode + ' mode).');
        announce('Showing ' + mode + ' mode screenshot');
      });
    });
  }

  bindShotSwitcher(
    'db-shot-img',
    'db-shot-trigger',
    '.shot-preview-toggle:not([data-switch-target])',
    'Chalkboard v2.6.7 native Database Tables, sticky Style inspector, and dedicated Table Schema panel'
  );
  bindShotSwitcher(
    'arch-shot-img',
    'arch-shot-trigger',
    '.shot-preview-toggle[data-switch-target="arch"]',
    'Chalkboard v2.6.7 system architecture diagram with frame grouping and labeled arrows'
  );

  // Walkthrough click-to-play overlay + chapter jump buttons
  var wtVideo = document.getElementById('walkthrough-video');
  var wtPlay = document.getElementById('walkthrough-play');
  var chapterBtns = Array.prototype.slice.call(document.querySelectorAll('.chapter-btn'));

  if (wtVideo && wtPlay) {
    // Hide native controls until playback begins so the poster overlay stays clean.
    wtVideo.controls = false;
    function activateWalkthrough() {
      wtPlay.hidden = true;
      wtVideo.controls = true;
    }
    wtPlay.addEventListener('click', function () {
      activateWalkthrough();
      var p = wtVideo.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
      wtVideo.focus();
    });
    wtVideo.addEventListener('play', activateWalkthrough);
    chapterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sec = parseFloat(btn.getAttribute('data-seek') || '0');
        activateWalkthrough();
        chapterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        function seekAndPlay() {
          try { wtVideo.currentTime = sec; } catch (e) {}
          var p = wtVideo.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
        if (wtVideo.readyState >= 1) {
          seekAndPlay();
        } else {
          wtVideo.addEventListener('loadedmetadata', seekAndPlay, { once: true });
          wtVideo.load();
        }
      });
    });
  }

  // Accessible screenshot lightbox (<dialog>) with prev/next keyboard navigation
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCount = document.getElementById('lightbox-count');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');
  var lightboxClose = document.getElementById('lightbox-close');
  var shotButtons = Array.prototype.slice.call(document.querySelectorAll('.shot-btn'));
  var currentShotIndex = -1;
  var lastTrigger = null;

  function showShotAt(index) {
    if (!shotButtons.length || !lightboxImg) return;
    currentShotIndex = (index + shotButtons.length) % shotButtons.length;
    var btn = shotButtons[currentShotIndex];
    var src = btn.getAttribute('data-full') || '';
    var caption = btn.getAttribute('data-caption') || '';
    var thumb = btn.querySelector('img');
    lightboxImg.src = src;
    lightboxImg.alt = thumb ? thumb.alt : caption;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCount) lightboxCount.textContent = (currentShotIndex + 1) + ' / ' + shotButtons.length;
  }

  if (lightbox && lightboxImg && lightboxClose && typeof lightbox.showModal === 'function') {
    shotButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        lastTrigger = btn;
        showShotAt(idx);
        lightbox.showModal();
        lightboxClose.focus();
      });
    });

    // Use-case "View example" links open the matching screenshot directly
    document.querySelectorAll('.shot-link[data-open-shot]').forEach(function (link) {
      link.addEventListener('click', function () {
        var target = link.getAttribute('data-open-shot') || '';
        lastTrigger = link;
        var matchIdx = shotButtons.findIndex(function (b) {
          return b.getAttribute('data-full') === target;
        });
        if (matchIdx >= 0) {
          showShotAt(matchIdx);
        } else {
          currentShotIndex = -1;
          lightboxImg.src = target;
          lightboxImg.alt = 'Chalkboard example screenshot';
          if (lightboxCaption) lightboxCaption.textContent = 'Chalkboard v2.6.7 example';
          if (lightboxCount) lightboxCount.textContent = '';
        }
        lightbox.showModal();
        lightboxClose.focus();
      });
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () { showShotAt(currentShotIndex - 1); });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () { showShotAt(currentShotIndex + 1); });
    }

    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showShotAt(currentShotIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showShotAt(currentShotIndex + 1);
      }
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
