// Portofolio v2 — tema, chip memantul, filter + tumpukan proyek, dock
(function () {
  'use strict';

  /* Tema matahari/bulan */
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('v2-theme', next); } catch (e) {}
    });
  }

  /* Tombol panah ke atas */
  document.querySelectorAll('[data-to-top]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });

  /* Animasi muncul */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('inview'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('inview'); });
  }

  /* Dock aktif mengikuti bagian */
  var dockLinks = document.querySelectorAll('.dock a[data-nav]');
  if (dockLinks.length && 'IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          dockLinks.forEach(function (a) { a.classList.toggle('active', a.dataset.nav === en.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    dockLinks.forEach(function (a) {
      var sec = document.getElementById(a.dataset.nav);
      if (sec) navIo.observe(sec);
    });
  }

  /* Chip ikon skill memantul mengelilingi foto */
  var arena = document.getElementById('chipArena');
  if (arena) {
    var chips = Array.prototype.slice.call(arena.querySelectorAll('.skill-chip'));
    var photoWrap = document.querySelector('.hero-photo-wrap');
    var bodies = chips.map(function (el, i) {
      return {
        el: el,
        x: 0, y: 0,
        vx: (i % 2 ? -1 : 1) * (0.55 + Math.random() * 0.7),
        vy: (i % 3 ? 1 : -1) * (0.45 + Math.random() * 0.65),
        r: 31
      };
    });
    function placeInitial() {
      var W = arena.clientWidth, H = arena.clientHeight;
      bodies.forEach(function (b, i) {
        b.r = b.el.offsetWidth / 2 || 31;
        var side = i % 2 === 0 ? 0.06 : 0.88;
        b.x = W * side + (Math.random() * 30 - 15);
        b.y = H * (0.12 + 0.76 * (bodies.length > 1 ? i / (bodies.length - 1) : 0.5)) + (Math.random() * 24 - 12);
        b.x = Math.max(b.r, Math.min(W - b.r, b.x));
        b.y = Math.max(b.r, Math.min(H - b.r, b.y));
      });
    }
    function photoRect() {
      if (!photoWrap) return null;
      var a = arena.getBoundingClientRect(), p = photoWrap.getBoundingClientRect();
      return { x1: p.left - a.left + p.width * 0.18, x2: p.right - a.left - p.width * 0.18,
               y1: p.top - a.top, y2: p.bottom - a.top };
    }
    var running = true, last = 0;
    function step(ts) {
      if (!running) { last = 0; return; }
      var dt = Math.min(32, ts - (last || ts)) / 16.7;
      last = ts;
      var W = arena.clientWidth, H = arena.clientHeight, pr = photoRect();
      bodies.forEach(function (b) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy); }
        if (pr && b.x > pr.x1 - b.r && b.x < pr.x2 + b.r && b.y > pr.y1 - b.r && b.y < pr.y2 + b.r) {
          var dl = Math.abs(b.x - (pr.x1 - b.r)), dr = Math.abs(b.x - (pr.x2 + b.r));
          var dtTop = Math.abs(b.y - (pr.y1 - b.r));
          if (dtTop < dl && dtTop < dr) { b.y = pr.y1 - b.r; b.vy = -Math.abs(b.vy); }
          else if (dl < dr) { b.x = pr.x1 - b.r; b.vx = -Math.abs(b.vx); }
          else { b.x = pr.x2 + b.r; b.vx = Math.abs(b.vx); }
        }
      });
      for (var i = 0; i < bodies.length; i++) {
        for (var j = i + 1; j < bodies.length; j++) {
          var a = bodies[i], c = bodies[j];
          var dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = a.r + c.r;
          if (d > 0 && d < min) {
            var push = (min - d) / 2, ux = dx / d, uy = dy / d;
            a.x -= ux * push; a.y -= uy * push; c.x += ux * push; c.y += uy * push;
            var tvx = a.vx, tvy = a.vy; a.vx = c.vx; a.vy = c.vy; c.vx = tvx; c.vy = tvy;
          }
        }
      }
      bodies.forEach(function (b) {
        b.el.style.transform = 'translate3d(' + (b.x - b.r) + 'px,' + (b.y - b.r) + 'px,0)';
      });
      requestAnimationFrame(step);
    }
    placeInitial();
    requestAnimationFrame(step);
    window.addEventListener('resize', placeInitial);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(step); }
        running = vis;
      }).observe(arena);
    }
  }

  /* Proyek: filter + tumpukan swipe mobile */
  var grid = document.getElementById('projectGrid');
  if (!grid) return;
  var stage = document.getElementById('projectStage');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.project-card'));
  var filterBtns = document.querySelectorAll('#filters .filter');
  var dotsBox = document.getElementById('stackDots');
  var countBox = document.getElementById('stackCount');
  var emptyBox = document.getElementById('projectEmpty');
  var mq = window.matchMedia('(max-width: 760px)');
  var currentFilter = 'all', current = 0;

  function visibleCards() {
    return cards.filter(function (c) {
      return currentFilter === 'all' || c.dataset.category === currentFilter;
    });
  }

  function layout() {
    var vis = visibleCards();
    if (current >= vis.length) current = 0;
    cards.forEach(function (c) { c.classList.remove('featured'); });
    if (!mq.matches) {
      stage.style.height = '';
      cards.forEach(function (c) {
        var show = vis.indexOf(c) !== -1;
        c.style.display = show ? '' : 'none';
        c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = '';
        c.style.pointerEvents = ''; c.style.transition = '';
      });
      if (vis.length) vis[0].classList.add('featured');
    } else {
      cards.forEach(function (c) { c.style.display = vis.indexOf(c) !== -1 ? '' : 'none'; });
      vis.forEach(function (c, i) {
        var off = i - current;
        if (off > vis.length / 2) off -= vis.length;
        if (off < -vis.length / 2) off += vis.length;
        c.style.transition = 'transform .38s ease, opacity .38s ease';
        if (off === 0) {
          c.style.transform = 'translate3d(0,0,0) rotate(0deg)';
          c.style.opacity = '1'; c.style.zIndex = '30'; c.style.pointerEvents = 'auto';
        } else if (off === 1 || off === -1) {
          c.style.transform = 'translate3d(' + (off * 16) + 'px,10px,0) rotate(' + (off * 4) + 'deg) scale(.96)';
          c.style.opacity = '.55'; c.style.zIndex = '20'; c.style.pointerEvents = 'none';
        } else {
          c.style.transform = 'translate3d(0,16px,0) scale(.93)';
          c.style.opacity = '0'; c.style.zIndex = '10'; c.style.pointerEvents = 'none';
        }
      });
      if (vis.length) {
        var maxH = Math.max.apply(null, vis.map(function (c) { return c.offsetHeight; }));
        stage.style.height = maxH + 18 + 'px';
      }
    }
    if (emptyBox) emptyBox.hidden = vis.length !== 0;
    if (dotsBox) {
      dotsBox.innerHTML = '';
      vis.forEach(function (_, i) {
        var d = document.createElement('i');
        if (i === current) d.className = 'on';
        dotsBox.appendChild(d);
      });
    }
    if (countBox) countBox.textContent = vis.length ? (current + 1) + '/' + vis.length : '0/0';
  }

  function go(dir) {
    var vis = visibleCards();
    if (!vis.length) return;
    current = (current + dir + vis.length) % vis.length;
    layout();
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      current = 0;
      layout();
    });
  });

  var prev = document.getElementById('stackPrev');
  var next = document.getElementById('stackNext');
  if (prev) prev.addEventListener('click', function () { go(-1); });
  if (next) next.addEventListener('click', function () { go(1); });

  /* Swipe / seret kartu teratas */
  var drag = null, suppressClick = false;
  stage.addEventListener('pointerdown', function (e) {
    if (!mq.matches) return;
    var vis = visibleCards();
    if (!vis.length) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, t: performance.now(), card: vis[current], locked: false };
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.locked && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      drag.locked = true;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (!drag.locked) return;
    drag.dx = dx;
    drag.card.style.transition = 'none';
    drag.card.style.transform = 'translate3d(' + dx + 'px,0,0) rotate(' + (dx / 18) + 'deg)';
  });
  function endDrag() {
    if (!drag) return;
    var dt = Math.max(1, performance.now() - drag.t);
    var velocity = drag.dx / dt;
    var moved = drag.locked && Math.abs(drag.dx) > 8;
    if (drag.locked && (Math.abs(drag.dx) > 68 || Math.abs(velocity) > 0.45)) {
      go(drag.dx < 0 ? 1 : -1);
    } else {
      layout();
    }
    if (moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 250);
    }
    drag = null;
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  if (mq.addEventListener) mq.addEventListener('change', layout);
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  grid.querySelectorAll('img').forEach(function (img) {
    if (!img.complete) img.addEventListener('load', layout);
  });
  layout();
})();
