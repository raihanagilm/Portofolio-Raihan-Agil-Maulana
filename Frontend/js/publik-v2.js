// Portofolio v2 — menu mobile, filter proyek, animasi muncul berjenjang, bintang, progres scroll
(function () {
  var reduced = false; // Animasi diminta selalu bergerak di desktop seperti di mobile, jadi gerbang reduced-motion sistem tidak dipakai di halaman ini.

  // Bintang kecil berkelip di latar
  var stars = document.getElementById('stars');
  if (stars && !reduced) {
    for (var i = 0; i < 18; i++) {
      var s = document.createElement('i');
      var size = (Math.random() * 2.4 + 1.2).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 100).toFixed(2) + '%';
      s.style.animationDelay = (Math.random() * 3.4).toFixed(2) + 's';
      s.style.animationDuration = (2.6 + Math.random() * 2.6).toFixed(2) + 's';
      stars.appendChild(s);
    }
  }

  // Chip skill: fisika 2D ringan — bergerak mengelilingi foto selebar
  // isi halaman di desktop (tepi arena di gutter halaman), memantul
  // dari tepi arena, dari zona foto, dan satu sama lain. Arena hanya
  // setinggi area foto, jadi chip tidak menimpa nama/tombol/marquee.
  var hero = document.querySelector('.hero');
  var chipEls = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  // Chip skill diminta selalu bergerak, termasuk di desktop yang
  // sistemnya mengaktifkan reduced-motion (di situlah chip dan animasi
  // lain sebelumnya diam total sementara di HP bergerak).
  if (hero && chipEls.length) {
    var speeds = [
      { vx: 62, vy: 84 }, { vx: -74, vy: 58 }, { vx: 48, vy: -96 },
      { vx: -56, vy: -78 }, { vx: 88, vy: -52 }
    ];
    var chips = chipEls.map(function (el, idx) {
      var c = {
        el: el, x: el.offsetLeft, y: el.offsetTop,
        w: el.offsetWidth, h: el.offsetHeight,
        vx: speeds[idx % speeds.length].vx,
        vy: speeds[idx % speeds.length].vy,
        active: el.offsetParent !== null && el.offsetWidth > 0
      };
      el.style.left = '0px';
      el.style.top = '0px';
      el.style.right = 'auto';
      el.addEventListener('pointerdown', function () {
        // Dorongan kecil saat disentuh/diklik
        c.vx += (c.vx >= 0 ? 1 : -1) * 70;
        c.vy += (Math.random() < 0.5 ? -1 : 1) * 80;
        var sp = Math.hypot(c.vx, c.vy), max = 210;
        if (sp > max) { c.vx = c.vx / sp * max; c.vy = c.vy / sp * max; }
      });
      return c;
    });

    var photoWrap = hero.querySelector('.photo-wrap');
    // Pusat foto: di HP foto bergeser kiri karena ruang dock kanan,
    // jadi arena dan zona foto mengikuti pusat foto, bukan pusat hero.
    function photoCenterX() {
      if (!photoWrap) return hero.clientWidth / 2;
      return photoWrap.offsetLeft + photoWrap.offsetWidth / 2;
    }
    // Zona foto yang dipantuli chip (selebar cincin dekorasi di desktop;
    // lebih ramping di HP supaya jalur kiri/kanan foto tetap muat)
    function obstacle() {
      var W = hero.clientWidth;
      var w = W > 760 ? Math.min(580, W * 0.54) : Math.min(170, W * 0.44);
      return { x: photoCenterX() - w / 2, w: w };
    }
    // Arena gerak chip mengelilingi foto: di desktop selebar isi
    // halaman, tepi kiri-kanannya mengikuti gutter halaman
    // (clamp(32px,3.2vw,48px), ±46px di layar 1440px) sama seperti
    // tepi isi section lain, jadi chip bergerak jauh ke kiri dan
    // kanan mengelilingi foto. Di HP dari tepi kiri sampai sebelum
    // dock navigasi kanan.
    function arenaBounds() {
      var W = hero.clientWidth;
      if (W > 760) {
        var gutter = Math.max(32, Math.min(48, window.innerWidth * 0.032));
        return { x: gutter, right: W - gutter };
      }
      return { x: 4, right: W - 60 };
    }
    // Batas atas arena sedikit di atas foto; batas bawah hanya setinggi
    // area foto: chip tidak pernah turun menutupi nama/tombol/marquee
    function arenaTop() {
      return photoWrap ? Math.max(8, photoWrap.offsetTop - 28) : 8;
    }
    function arenaH() {
      return photoWrap ? photoWrap.offsetTop + photoWrap.offsetHeight + 14 : hero.clientHeight;
    }
    function clampChip(c) {
      var H = arenaH(), ob = obstacle(), ar = arenaBounds(), top = arenaTop();
      c.w = c.el.offsetWidth; c.h = c.el.offsetHeight;
      c.active = c.w > 0 && getComputedStyle(c.el).display !== 'none';
      if (!c.active) return;
      c.y = Math.max(top, Math.min(c.y, Math.max(top, H - c.h - 6)));
      if (c.x + c.w / 2 < photoCenterX()) {
        c.x = Math.max(ar.x, Math.min(c.x, ob.x - c.w - 4));
      } else {
        c.x = Math.min(ar.right - c.w, Math.max(c.x, ob.x + ob.w + 4));
      }
    }
    // Penghalang pantulan: zona tengah foto
    function obstacleRects() {
      var ob = obstacle();
      return [{ x: ob.x, y: -60, w: ob.w, h: arenaH() + 120 }];
    }
    function resolveObstacles(c, rects) {
      rects.forEach(function (r) {
        var ox = Math.min(c.x + c.w, r.x + r.w) - Math.max(c.x, r.x);
        var oy = Math.min(c.y + c.h, r.y + r.h) - Math.max(c.y, r.y);
        if (ox > 0 && oy > 0) {
          if (ox < oy) {
            if (c.x + c.w / 2 < r.x + r.w / 2) { c.x = r.x - c.w - 2; c.vx = -Math.abs(c.vx); }
            else { c.x = r.x + r.w + 2; c.vx = Math.abs(c.vx); }
          } else {
            if (c.y + c.h / 2 < r.y + r.h / 2) { c.y = r.y - c.h - 2; c.vy = -Math.abs(c.vy); }
            else { c.y = r.y + r.h + 2; c.vy = Math.abs(c.vy); }
          }
        }
      });
    }
    chips.forEach(function (c) { clampChip(c); if (c.active) resolveObstacles(c, obstacleRects()); });
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        chips.forEach(clampChip);
        startChips(); // sesudah resize loop wajib hidup lagi
      }, 120);
    });

    var heroVisible = true, chipsRunning = false;
    function startChips() {
      if (chipsRunning || !heroVisible || document.hidden) return;
      chipsRunning = true; last = null;
      requestAnimationFrame(stepChips);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) startChips();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', startChips);
    // Pengawas loop: kalau loop berhenti karena sebab apa pun (hero
    // keluar-masuk layar, tab disembunyikan, resize), hidupkan lagi
    // selama hero terlihat. Chip tidak boleh diam permanen.
    setInterval(startChips, 1000);
    var last = null;
    var busySince = null;
    function stepChips(ts) {
      if (!heroVisible || document.hidden) { chipsRunning = false; last = null; return; }
      requestAnimationFrame(stepChips);
      // Selama kartu proyek digeser, chip diam: tidak membaca layout sama sekali.
      // Pengaman: penanda geseran yang nyangkut lebih dari 1,5 detik
      // (mis. geseran terputus resize) tidak boleh membekukan chip selamanya.
      if (window.__deckBusy) {
        if (busySince === null) busySince = ts;
        if (ts - busySince < 1500) { last = null; return; }
        window.__deckBusy = false;
      }
      busySince = null;
      if (last === null) { last = ts; return; }
      var dt = Math.min((ts - last) / 1000, 0.033);
      last = ts;
      if (dt <= 0) return;
      var H = arenaH(), rects = obstacleRects(), ar = arenaBounds(), top = arenaTop();
      var act = chips.filter(function (c) { return c.active; });
      act.forEach(function (c) {
        // Kecepatan minimum: tabrakan tidak boleh membuat chip berhenti
        if (Math.abs(c.vx) < 34) c.vx = (c.vx < 0 ? -34 : 34);
        if (Math.abs(c.vy) < 34) c.vy = (c.vy < 0 ? -34 : 34);
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        // Pantul tepi arena mengelilingi foto (bukan tepi layar)
        if (c.x < ar.x) { c.x = ar.x; c.vx = Math.abs(c.vx); }
        if (c.x + c.w > ar.right) { c.x = ar.right - c.w; c.vx = -Math.abs(c.vx); }
        if (c.y < top) { c.y = top; c.vy = Math.abs(c.vy); }
        if (c.y + c.h > H - 6) { c.y = H - 6 - c.h; c.vy = -Math.abs(c.vy); }
        // Pantul zona foto: wajah dan teks tidak tertutup chip
        resolveObstacles(c, rects);
      });
      // Tabrakan antar-chip: pisahkan, lalu tukar komponen kecepatan searah tabrakan
      for (var i = 0; i < act.length; i++) {
        for (var j = i + 1; j < act.length; j++) {
          var a = act[i], b = act[j];
          var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          var oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              var dirX = (a.x + a.w / 2) < (b.x + b.w / 2) ? -1 : 1;
              a.x += dirX * ox / 2; b.x -= dirX * ox / 2;
              var tvx = a.vx; a.vx = b.vx; b.vx = tvx;
              if ((a.vx - b.vx) * dirX > 0) { a.vx = dirX * Math.abs(a.vx); b.vx = -dirX * Math.abs(b.vx); }
            } else {
              var dirY = (a.y + a.h / 2) < (b.y + b.h / 2) ? -1 : 1;
              a.y += dirY * oy / 2; b.y -= dirY * oy / 2;
              var tvy = a.vy; a.vy = b.vy; b.vy = tvy;
              if ((a.vy - b.vy) * dirY > 0) { a.vy = dirY * Math.abs(a.vy); b.vy = -dirY * Math.abs(b.vy); }
            }
          }
        }
      }
      // Tabrakan antar-chip tidak boleh mendorong chip keluar arena
      // atau masuk zona foto
      act.forEach(function (c) {
        resolveObstacles(c, rects);
        c.x = Math.max(ar.x, Math.min(c.x, ar.right - c.w));
        c.y = Math.max(top, Math.min(c.y, Math.max(top, H - c.h - 6)));
      });
      act.forEach(function (c) {
        var tilt = Math.max(-6, Math.min(6, c.vx / 18));
        c.el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px) rotate(' + tilt.toFixed(1) + 'deg)';
      });
    }
    startChips();
  }

  // Garis progres scroll + garis timeline pengalaman tergambar mengikuti scroll
  var progress = document.getElementById('progress');
  var timelineEl = document.querySelector('.timeline');
  var scrollRaf = null;
  function updateScroll() {
    scrollRaf = null;
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    }
    if (timelineEl && !reduced) {
      var r = timelineEl.getBoundingClientRect();
      if (r.bottom > -200 && r.top < window.innerHeight + 200) {
        var p = r.height > 0 ? (window.innerHeight * 0.82 - r.top) / r.height : 1;
        p = Math.max(0, Math.min(1, p));
        timelineEl.style.setProperty('--tl-progress', p.toFixed(3));
      }
    }
  }
  function onScroll() {
    // Tanpa jeda animasi saat gulir: aurora, bintang, langit header, dan
    // animasi lain tetap berjalan di desktop maupun mobile.
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  updateScroll();

  var filters = document.getElementById('filters');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var empty = document.getElementById('projectEmpty');
  if (filters) {
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;
      filters.querySelectorAll('.filter').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      var shown = 0;
      cards.forEach(function (card) {
        var show = cat === 'all' || card.getAttribute('data-category') === cat;
        card.style.display = show ? '' : 'none';
        card.classList.remove('card-in');
        if (show) {
          card.classList.add('visible');
          card.style.animationDelay = (shown * 125) + 'ms';
          void card.offsetWidth;
          card.classList.add('card-in');
          shown++;
        }
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }


  // Muncul berjenjang: jeda berdasarkan urutan dalam grupnya
  var animEls = Array.prototype.slice.call(document.querySelectorAll('.reveal, .pop'));
  animEls.forEach(function (el) {
    if (el.classList.contains('pop') && el.parentElement) {
      var siblings = Array.prototype.slice.call(el.parentElement.children)
        .filter(function (c) { return c.classList && c.classList.contains('pop'); });
      var idx = siblings.indexOf(el);
      el.style.transitionDelay = (el.classList.contains('project-card')
        ? (idx === 0 ? 0 : ((idx + 1) % 2) * 170)
        : el.classList.contains('timeline-item') ? idx * 170
        : el.classList.contains('edu-card') ? idx * 170
        : el.classList.contains('doc-card') ? idx * 170
        : el.classList.contains('contact-card') ? 280 + idx * 150
        : (idx % 8) * 90) + 'ms';
    }
  });
  // Tahun pengalaman berhitung naik saat item timeline muncul
  function countYears(item) {
    if (reduced) return;
    var period = item.querySelector('.period');
    if (!period || period.dataset.counted) return;
    period.dataset.counted = '1';
    var original = period.textContent;
    var years = original.match(/\d{4}/g);
    if (!years) return;
    var delay = parseInt(item.style.transitionDelay, 10) || 0;
    setTimeout(function () {
      period.classList.add('counting');
      var start = null, dur = 780;
      function frame(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / dur);
        var ease = 1 - Math.pow(1 - t, 3);
        var i = 0;
        period.textContent = original.replace(/\d{4}/g, function () {
          var target = parseInt(years[i++], 10);
          return String(Math.round(target - 8 * (1 - ease)));
        });
        if (t < 1) requestAnimationFrame(frame);
        else { period.textContent = original; period.classList.remove('counting'); }
      }
      requestAnimationFrame(frame);
    }, delay + 120);
  }
  function show(el) {
    el.classList.add('visible');
    if (el.classList.contains('timeline-item')) countYears(el);
    var delay = parseInt(el.style.transitionDelay, 10) || 0;
    setTimeout(function () { el.style.transitionDelay = '0ms'; }, delay + 1100);
  }
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    animEls.forEach(function (el) { io.observe(el); });
  } else {
    animEls.forEach(show);
  }

  // ===== Animasi berulang hanya berjalan saat elemen terlihat di layar:
  // card proyek (melayang/kilau), titik timeline (denyut), panel kontak (gradasi/cincin)
  function setCardLive(el, live) {
    el.classList.toggle('inview', live && !reduced);
  }
  var liveEls = cards.concat(
    Array.prototype.slice.call(document.querySelectorAll('.timeline-item, .timeline, .edu-card, .contact-panel')));
  liveEls.forEach(function (el) { setCardLive(el, false); });
  if ('IntersectionObserver' in window) {
    var liveIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { setCardLive(entry.target, entry.isIntersecting); });
    }, { threshold: 0.15 });
    liveEls.forEach(function (el) { liveIo.observe(el); });
  } else if (!reduced) {
    liveEls.forEach(function (el) { setCardLive(el, true); });
  }

  // Elemen kilau yang menyapu card (bukan gambarnya)
  if (!reduced) {
    cards.forEach(function (card) {
      var shine = document.createElement('div');
      shine.className = 'card-shine';
      shine.setAttribute('aria-hidden', 'true');
      card.appendChild(shine);
    });
  }

  // Animasi filter selesai: lepas kelasnya supaya tilt tidak tertahan fill-mode
  cards.forEach(function (card) {
    card.addEventListener('animationend', function (e) {
      if (e.animationName === 'cardIn') {
        card.classList.remove('card-in');
        card.style.animationDelay = '';
      }
    });
  });

  // Tilt 3D kartu grid desktop: miring mengikuti kursor saat hover, cahaya
  // lembut mengikuti titik kursor (--mx/--my untuk ::after). Hanya desktop
  // berkursor halus; di mobile kartu tumpukan digeser, bukan dimiringkan.
  // Melayang/kilau/tepi tetap dari CSS; selama tilt melayang dijeda
  // (.tilting) supaya dua gerak tidak bertabrakan.
  if (!reduced) {
    var tiltMq = window.matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (!tiltMq.matches || e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        card.style.transform = 'translateY(-12px) scale(1.012) rotateX(' +
          ((0.5 - py) * 7).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 9).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', function () {
        if (!card.classList.contains('tilting')) return;
        card.classList.remove('tilting');
        card.style.transform = '';
      });
    });
  }
})();
// Pengalih tema: ketuk ikon matahari/bulan di header untuk ganti tema gelap/terang
(function () {
  var root = document.documentElement;
  var mark = document.getElementById('themeMark');
  var flash = document.getElementById('themeFlash');
  if (!mark) return;
  var reduced = false; // Animasi diminta selalu bergerak di desktop seperti di mobile, jadi gerbang reduced-motion sistem tidak dipakai di halaman ini.
  var KEY = 'raihan-tema';

  function isLight() { return root.getAttribute('data-theme') === 'light'; }
  function sync() {
    var light = isLight();
    mark.setAttribute('aria-pressed', light ? 'true' : 'false');
    mark.setAttribute('aria-label', light
      ? 'Tema terang aktif. Ketuk untuk tema gelap'
      : 'Tema gelap aktif. Ketuk untuk tema terang');
  }
  sync();

  function toggleTheme() {
    var toLight = !isLight();
    function apply() {
      root.setAttribute('data-theme', toLight ? 'light' : 'dark');
      sync();
      try { localStorage.setItem(KEY, toLight ? 'light' : 'dark'); } catch (e) {}
    }
    if (reduced || !flash || !flash.animate) { apply(); return; }
    // Sapuan cahaya lembut dari arah ikon, tema berganti di tengahnya
    flash.classList.toggle('to-dark', !toLight);
    flash.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.32 }, { opacity: 0 }],
      { duration: 780, easing: 'ease-in-out' }
    );
    setTimeout(apply, 250);
  }

  mark.addEventListener('click', toggleTheme);
})();
// Dock mobile: penanda bagian yang sedang dilihat.
// Pendidikan berada di dalam bagian Pengalaman, jadi penanda dihitung dari
// posisi tiap judul bagian terhadap garis baca, bukan IntersectionObserver,
// supaya bergulir naik dari Pendidikan kembali menyalakan Pengalaman.
(function () {
  var dock = document.getElementById('mobileDock');
  if (!dock) return;
  var links = {};
  dock.querySelectorAll('a[data-dock]').forEach(function (a) { links[a.getAttribute('data-dock')] = a; });
  var targets = [];
  ['tentang', 'proyek', 'pengalaman', 'pendidikan', 'dokumentasi', 'kontak'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el && links[id]) targets.push({ id: id, el: el });
  });
  var activeId = undefined;
  function setActive(id) {
    if (id === activeId) return; // jangan sentuh DOM bila penanda tidak berubah
    activeId = id;
    Object.keys(links).forEach(function (k) {
      var on = k === id;
      links[k].classList.toggle('active', on);
      if (on) links[k].setAttribute('aria-current', 'true');
      else links[k].removeAttribute('aria-current');
    });
  }
  function update() {
    // Saat halaman detail terbuka isi utama disembunyikan: penanda dock
    // dibiarkan pada bagian asal detail, tidak dihitung ulang dari posisi nol.
    var mainEl = document.querySelector('main');
    if (mainEl && mainEl.hidden) return;
    var line = window.innerHeight * 0.42;
    var current = null;
    targets.forEach(function (t) {
      if (t.el.getBoundingClientRect().top <= line) current = t.id;
    });
    // Di dasar halaman, bagian terakhir yang aktif walau judulnya belum melewati garis
    var doc = document.documentElement;
    if (targets.length && window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
      current = targets[targets.length - 1].id;
    }
    setActive(current);
  }
  var ticking = false;
  function queueUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; update(); });
  }
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  dock.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-dock]');
    if (a) setActive(a.getAttribute('data-dock'));
  });
  update();
})();
// Proyek mobile: tumpukan kartu mengipas, digeser kanan/kiri untuk berganti.
// Geser kiri = proyek berikutnya, geser kanan = proyek sebelumnya, berputar melingkar.
// Desktop tidak ikut: di sana grid kartu biasa tanpa seretan (mq di bawah).
(function () {
  var grid = document.getElementById('projectGrid');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.project-card'));
  var controls = document.getElementById('stackControls');
  var dotsBox = document.getElementById('stackDots');
  var countEl = document.getElementById('stackCount');
  var liveEl = document.getElementById('stackLive');
  var prevBtn = document.getElementById('stackPrev');
  var nextBtn = document.getElementById('stackNext');
  var filters = document.getElementById('filters');
  // Tumpukan hanya mobile; desktop grid biasa (layout() membersihkan
  // semua gaya tumpukan begitu lebar melewati 760px).
  var mq = window.matchMedia('(max-width: 760px)');
  var reduced = false; // Animasi diminta selalu bergerak di desktop seperti di mobile, jadi gerbang reduced-motion sistem tidak dipakai di halaman ini.

  cards.forEach(function (card, i) {
    var titleEl = card.querySelector('h3');
    card.dataset.stackTitle = titleEl ? titleEl.textContent.trim() : ('Proyek ' + (i + 1));
  });

  var current = 0;
  var visible = [];
  var animating = false;
  var drag = null;
  var suppressClickUntil = 0;
  var navTimers = [];
  var busyTimer = null;
  // Penanda geseran hanya variabel JS (dipakai fisika chip supaya diam
  // selama kartu digeser). TIDAK memakai kelas di body dan tidak memicu
  // event scroll buatan: keduanya memaksa hitung ulang gaya seluruh
  // halaman di awal/akhir geseran dan membuat header kedip.
  function setBusy(on) {
    window.__deckBusy = on;
  }
  function busyFor(ms) {
    setBusy(true);
    clearTimeout(busyTimer);
    busyTimer = setTimeout(function () {
      if (!drag || !drag.locked) setBusy(false);
    }, ms);
  }
  function clearNavTimers() {
    navTimers.forEach(clearTimeout);
    navTimers = [];
  }

  function refreshVisible() {
    visible = cards.filter(function (c) { return c.style.display !== 'none'; });
    if (current >= visible.length) current = 0;
    if (current < 0) current = 0;
  }
  function signedOffset(card) {
    var idx = visible.indexOf(card);
    if (idx < 0 || !visible.length) return 99;
    var d = (idx - current + visible.length) % visible.length;
    if (d > visible.length / 2) d -= visible.length;
    return d;
  }
  // Posisi kipas: berikutnya mengintip di kanan, sebelumnya di kiri,
  // yang lebih dalam makin turun, makin miring, dan makin redup supaya
  // isinya tidak terbaca terpotong-potong di belakang kartu teratas.
  // Lebar kartu diukur sekali per layout lalu disimpan: membaca offsetWidth
  // di tengah geseran memaksa browser menghitung ulang tata letak tiap
  // gerakan jari, dan itu yang membuat geseran terasa pecah.
  var cachedUnit = 1;
  var cachedUnitY = 1;
  var cachedWidth = 272;
  function measureUnit() {
    var top = visible[current];
    cachedWidth = top ? top.offsetWidth : 272;
    if (cachedWidth > 520) {
      // Kartu desktop jauh lebih lebar: kipas mengintip lebih jauh ke
      // samping supaya tetap terbaca sebagai tumpukan, turunnya dibatasi
      // supaya kartu belakang tidak menjorok terlalu jauh ke bawah.
      cachedUnit = Math.max(1.9, Math.min(3.6, cachedWidth / 272));
      cachedUnitY = Math.max(1.15, Math.min(1.6, cachedWidth / 560));
    } else {
      cachedUnit = Math.max(0.88, Math.min(1.18, cachedWidth / 272));
      cachedUnitY = cachedUnit;
    }
  }
  function posFor(signed) {
    var a = Math.abs(signed);
    var sign = signed < 0 ? -1 : 1;
    var table = [
      { x: 0, y: 0, r: -0.6, s: 1, o: 1 },
      { x: 15, y: 11, r: 3.2, s: 0.972, o: 0.62 },
      { x: 24, y: 21, r: 5.2, s: 0.945, o: 0.4 },
      { x: 21, y: 30, r: 5.6, s: 0.925, o: 0.26 }
    ];
    var p = a < table.length ? table[a] : { x: 0, y: 36, r: 0, s: 0.91, o: 0.16 };
    return {
      x: sign * p.x * cachedUnit,
      y: p.y * cachedUnitY,
      r: a === 0 ? p.r : sign * p.r,
      s: p.s,
      o: p.o,
      z: 40 - a
    };
  }
  function transformFor(p) {
    return 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) rotate(' +
      p.r.toFixed(2) + 'deg) scale(' + p.s.toFixed(3) + ')';
  }
  var lastControlsKey = '';
  function updateControls() {
    if (!controls) return;
    var key = (mq.matches ? 'm' : 'd') + '|' + current + '|' + visible.length + '|' +
      visible.map(function (c) { return c.dataset.stackTitle; }).join(',');
    if (key === lastControlsKey) return; // tidak ada yang berubah, jangan sentuh DOM
    lastControlsKey = key;
    controls.style.display = mq.matches && visible.length ? '' : 'none';
    if (countEl) countEl.textContent = visible.length ? (current + 1) + '/' + visible.length : '0/0';
    if (liveEl && visible.length) {
      liveEl.textContent = 'Proyek ' + (current + 1) + ' dari ' + visible.length +
        ': ' + visible[current].dataset.stackTitle;
    }
    if (!dotsBox) return;
    if (dotsBox.children.length !== visible.length) {
      dotsBox.innerHTML = '';
      visible.forEach(function (card, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'stack-dot';
        dot.setAttribute('aria-label', 'Lihat proyek ' + (i + 1) + ': ' + card.dataset.stackTitle);
        dot.addEventListener('click', function () { goTo(i); });
        dotsBox.appendChild(dot);
      });
    }
    Array.prototype.forEach.call(dotsBox.children, function (dot, i) {
      dot.classList.toggle('active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function clearStack() {
    cards.forEach(function (card) {
      card.classList.remove('is-top', 'is-flying', 'is-target', 'is-near');
      card.style.transform = '';
      card.style.zIndex = '';
      card.style.opacity = '';
      card.style.pointerEvents = '';
      card.style.transition = '';
      card.removeAttribute('aria-hidden');
      try { card.inert = false; } catch (e) {}
    });
    if (controls) controls.style.display = 'none';
    lastControlsKey = '';
  }
  // Atribut aksesibilitas tumpukan hanya di mobile; desktop daftar biasa
  function syncGridA11y() {
    if (mq.matches) {
      if (grid.getAttribute('tabindex') !== '0') grid.setAttribute('tabindex', '0');
      if (grid.getAttribute('role') !== 'region') grid.setAttribute('role', 'region');
      if (grid.getAttribute('aria-roledescription') !== 'tumpukan kartu') {
        grid.setAttribute('aria-roledescription', 'tumpukan kartu');
      }
      var label = 'Tumpukan proyek. Geser ke kiri untuk proyek berikutnya, ke kanan untuk proyek sebelumnya.';
      if (grid.getAttribute('aria-label') !== label) grid.setAttribute('aria-label', label);
    } else {
      grid.removeAttribute('tabindex');
      grid.removeAttribute('role');
      grid.removeAttribute('aria-roledescription');
      if (grid.getAttribute('aria-label') !== 'Daftar proyek') {
        grid.setAttribute('aria-label', 'Daftar proyek');
      }
    }
  }
  function layout(except) {
    syncGridA11y();
    refreshVisible();
    if (!mq.matches) { clearStack(); return; }
    // Lebar kartu tidak diukur di sini: membaca offsetWidth di tengah
    // geseran memaksa hitung ulang tata letak. Diukur saat awal/resize saja.
    cards.forEach(function (card) {
      var idx = visible.indexOf(card);
      if (idx < 0) {
        card.classList.remove('is-top', 'is-flying', 'is-target', 'is-near');
        card.removeAttribute('aria-hidden');
        try { card.inert = false; } catch (e) {}
        return;
      }
      var signed = signedOffset(card);
      var p = posFor(signed);
      if (card !== except) {
        // Hanya kartu teratas + dua tetangga terdekat yang beranimasi
        // pindah posisi; kartu yang lebih dalam langsung diam di tempat
        // (hampir tertutup penuh, menganimasikannya hanya membuang frame)
        card.style.transition = Math.abs(signed) > 2 ? 'none' : '';
        card.style.transform = transformFor(p);
        card.style.zIndex = String(p.z);
        card.style.opacity = String(p.o);
      }
      // Kelas hanya disentuh bila benar berubah: mengubah is-top/is-near
      // memindahkan lapisan GPU (will-change) dan memaksa gambar ulang
      if (card.classList.contains('is-top') !== (signed === 0)) {
        card.classList.toggle('is-top', signed === 0);
      }
      if (card.classList.contains('is-near') !== (Math.abs(signed) === 1)) {
        card.classList.toggle('is-near', Math.abs(signed) === 1);
      }
      if (card.style.transitionDelay !== '0ms') card.style.transitionDelay = '0ms';
      var pe = signed === 0 ? 'auto' : 'none';
      if (card.style.pointerEvents !== pe) card.style.pointerEvents = pe;
      var hidden = signed === 0 ? 'false' : 'true';
      if (card.getAttribute('aria-hidden') !== hidden) card.setAttribute('aria-hidden', hidden);
      try { if (card.inert !== (signed !== 0)) card.inert = signed !== 0; } catch (e) {}
    });
    updateControls();
  }

  // dir +1 = berikutnya (kartu terlempar ke kiri), -1 = sebelumnya (ke kanan).
  // Kartu yang terlempar lalu menyelip kembali ke belakang tumpukan.
  // startX = posisi kartu saat dilepas jari, velocity = kecepatan jari (px/ms):
  // durasi lempar mengikuti kecepatan itu supaya gerakan jari berlanjut mulus,
  // bukan berhenti lalu mulai lagi dengan kecepatan tetap.
  function navigate(dir, targetIndex, startX, velocity) {
    refreshVisible();
    if (!mq.matches || animating || visible.length < 2) return;
    var nextIndex = typeof targetIndex === 'number'
      ? targetIndex
      : (current + dir + visible.length) % visible.length;
    if (nextIndex === current) return;
    var outgoing = visible[current];
    current = nextIndex;
    if (reduced) { layout(); return; }
    animating = true;
    var flyX = -dir * (cachedWidth * 0.95 + 46);
    var remaining = Math.max(60, Math.abs(flyX - (startX || 0)));
    var speed = Math.max(Math.abs(velocity || 0) * 1000, 1250); // px/detik
    var flyMs = Math.round(Math.max(150, Math.min(270, remaining / speed * 1000)));
    var returnMs = 290;
    busyFor(flyMs + returnMs + 60);
    outgoing.classList.remove('is-top');
    outgoing.classList.add('is-flying');
    layout(outgoing);
    outgoing.style.zIndex = '60';
    outgoing.style.pointerEvents = 'none';
    outgoing.style.transition = 'transform ' + flyMs + 'ms cubic-bezier(.16,.84,.3,1), opacity ' +
      flyMs + 'ms ease';
    outgoing.style.transform = 'translate3d(' + flyX.toFixed(0) + 'px,20px,0) rotate(' +
      (-dir * 13) + 'deg)';
    outgoing.style.opacity = '.94';
    // Kembali ke belakang mulai sedikit sebelum lemparan tuntas: tanpa jeda mati
    navTimers.push(setTimeout(function () {
      var p = posFor(signedOffset(outgoing));
      outgoing.style.zIndex = String(p.z);
      outgoing.style.transition = 'transform ' + returnMs + 'ms cubic-bezier(.22,1,.36,1), opacity ' +
        returnMs + 'ms ease';
      outgoing.style.transform = transformFor(p);
      outgoing.style.opacity = String(p.o);
      navTimers.push(setTimeout(function () {
        outgoing.classList.remove('is-flying');
        outgoing.style.transition = '';
        animating = false;
        layout();
      }, returnMs + 20));
    }, Math.round(flyMs * 0.75)));
  }
  function goTo(i) {
    refreshVisible();
    if (i === current || i < 0 || i >= visible.length) return;
    navigate(i > current ? 1 : -1, i);
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { navigate(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { navigate(1); });
  grid.addEventListener('keydown', function (e) {
    if (!mq.matches) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); navigate(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); navigate(-1); }
  });

  // Filter kategori: tumpukan hanya berisi kategori terpilih, kembali ke kartu pertama.
  // Listener ini terdaftar sesudah listener filter utama, jadi display kartu sudah berubah.
  if (filters) {
    filters.addEventListener('click', function (e) {
      if (!e.target.closest('.filter')) return;
      current = 0;
      if (!mq.matches) { layout(); return; } // desktop: grid + animasi filter utama saja
      animating = false;
      clearNavTimers();
      clearTimeout(busyTimer);
      setBusy(false);
      cards.forEach(function (c) { c.classList.remove('is-flying', 'card-in', 'is-target'); c.style.transition = ''; c.style.animationDelay = ''; });
      refreshVisible();
      if (reduced || !visible.length) { layout(); return; }
      // Kipas membuka lagi dari tengah
      visible.forEach(function (card, i) {
        card.style.transition = 'none';
        card.style.transform = 'translate3d(0,14px,0) rotate(' + (i % 2 ? 2.5 : -2.5) + 'deg) scale(.94)';
        card.style.opacity = '.55';
      });
      void grid.offsetWidth;
      requestAnimationFrame(function () {
        visible.forEach(function (card) { card.style.transition = ''; });
        layout();
      });
    });
  }

  // Geser dengan jari: kartu teratas mengikuti gerakan dan miring,
  // kartu tujuan perlahan naik; lepas melewati ambang = berganti.
  // Ketukan singkat pada tombol Detail/Demo/GitHub tetap diteruskan sebagai klik.
  //
  // Supaya mulus dan header tidak kedip:
  // - Sentuhan belum dianggap geseran sampai arah horizontal jelas (kunci
  //   arah). Sebelum itu tidak ada kelas/gaya yang diubah sama sekali, jadi
  //   ketukan dan gulir vertikal yang mulai di atas kartu tidak membuat
  //   kartu/header berkedip. Gerakan vertikal yang dominan membatalkan
  //   geseran dan halaman menggulir seperti biasa.
  // - Begitu terkunci: pointer capture dan halaman tidak ikut bergulir
  //   (touch-action pan-y + touchmove dicegah selama terkunci). Tidak ada
  //   kelas yang dipasang di body dan tidak ada animasi latar yang
  //   dibekukan-dihidupkan: di HP animasi latar/header memang statis.
  // - Selama geseran TIDAK ada layout() dan tidak ada pembacaan ukuran:
  //   posisi dasar kartu tujuan dihitung sekali saat kunci, lalu transform
  //   kartu ditulis LANGSUNG pada tiap pointermove (tanpa menunggu
  //   requestAnimationFrame, yang menambah jeda satu frame di belakang
  //   jari dan terasa tidak mulus). Browser sendiri yang menggabungkan
  //   penulisan gaya dalam satu frame menjadi satu gambar.
  // - Kecepatan lepas dihitung dari sampel gerakan ~90ms terakhir; jari yang
  //   berhenti sebelum lepas tidak ikut melempar kartu.
  var LOCK_PX = 6;
  function effDx() {
    // Zona mati sebesar ambang kunci, kontinu melewati titik nol
    return drag.dx - Math.max(-LOCK_PX, Math.min(LOCK_PX, drag.dx));
  }
  function applyDrag() {
    if (!drag || !drag.locked) return;
    var dx = effDx();
    var dy = Math.max(-16, Math.min(16, drag.dy * 0.14));
    var rot = drag.home.r + Math.max(-11, Math.min(11, dx / (cachedWidth > 520 ? 30 : 16)));
    drag.top.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) +
      'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    // Kartu tujuan naik mendekati posisi teratas mengikuti arah geseran,
    // tetap agak redup sampai benar-benar jadi kartu teratas.
    var signed = dx < 0 ? 1 : (dx > 0 ? -1 : 0);
    if (signed !== drag.signed) {
      if (drag.target) {
        var old = drag.bases[drag.signed];
        drag.target.classList.remove('is-target');
        drag.target.style.transform = transformFor(old);
        drag.target.style.opacity = String(old.o);
      }
      drag.signed = signed;
      drag.target = signed === 0 ? null
        : visible[(current + signed + visible.length) % visible.length];
      if (drag.target === drag.top) drag.target = null;
      if (drag.target) drag.target.classList.add('is-target');
    }
    if (drag.target) {
      var base = drag.bases[signed];
      var home = drag.home;
      var t = Math.min(Math.abs(dx) / Math.max(150, cachedWidth * 0.28), 1) * 0.62;
      drag.target.style.transform = transformFor({
        x: base.x + (home.x - base.x) * t,
        y: base.y + (home.y - base.y) * t,
        r: base.r + (home.r - base.r) * t,
        s: base.s + (home.s - base.s) * t
      });
      drag.target.style.opacity = String(base.o + (0.88 - base.o) * t);
    }
  }
  function lockDrag() {
    drag.locked = true;
    drag.moved = true;
    drag.home = posFor(0);
    drag.bases = { '1': posFor(1), '-1': posFor(-1) };
    drag.top.style.transition = 'none';
    drag.top.style.zIndex = '50';
    grid.classList.add('is-dragging');
    clearTimeout(busyTimer);
    setBusy(true);
    try { grid.setPointerCapture(drag.id); } catch (e) {}
  }
  function releaseVelocity(now) {
    var samples = drag.samples;
    while (samples.length && now - samples[0].t > 90) samples.shift();
    if (samples.length < 2) return 0;
    var first = samples[0], last = samples[samples.length - 1];
    if (now - last.t > 80 || last.t === first.t) return 0; // jari sempat berhenti
    return (last.x - first.x) / (last.t - first.t); // px/ms
  }
  grid.addEventListener('pointerdown', function (e) {
    if (!mq.matches || animating || drag) return;
    refreshVisible();
    if (visible.length < 2) return;
    var top = visible[current];
    if (!top.contains(e.target)) return;
    if (typeof e.button === 'number' && e.button > 0) return;
    drag = {
      id: e.pointerId, top: top, startX: e.clientX, startY: e.clientY,
      dx: 0, dy: 0, locked: false, moved: false,
      raf: null, signed: 0, target: null, home: null, bases: null,
      samples: [{ x: e.clientX, t: performance.now() }]
    };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    // Ambil titik gerakan terakhir yang digabungkan browser supaya kartu
    // menempel ke posisi jari paling baru, bukan posisi satu frame lalu
    var point = e;
    if (e.getCoalescedEvents) {
      var coalesced = e.getCoalescedEvents();
      if (coalesced.length) point = coalesced[coalesced.length - 1];
    }
    var now = performance.now();
    drag.dx = point.clientX - drag.startX;
    drag.dy = point.clientY - drag.startY;
    drag.samples.push({ x: point.clientX, t: now });
    while (drag.samples.length > 2 && now - drag.samples[0].t > 90) drag.samples.shift();
    if (!drag.locked) {
      var ax = Math.abs(drag.dx), ay = Math.abs(drag.dy);
      if (ay > 12 && ay > ax * 1.2) { drag = null; return; } // gulir vertikal
      if (ax <= LOCK_PX || ax <= ay) return; // arah belum jelas
      lockDrag();
    }
    applyDrag();
  }, { passive: true });
  // Selama terkunci halaman tidak boleh ikut bergulir/bergetar
  grid.addEventListener('touchmove', function (e) {
    if (drag && drag.locked) e.preventDefault();
  }, { passive: false });
  grid.addEventListener('dragstart', function (e) { e.preventDefault(); });
  function endDrag(cancelled) {
    if (!drag) return;
    var wasLocked = drag.locked;
    var dx = wasLocked ? effDx() : 0;
    var vx = wasLocked ? releaseVelocity(performance.now()) : 0;
    if (drag.target) drag.target.classList.remove('is-target');
    drag = null;
    if (!wasLocked) return; // ketukan biasa: tidak ada yang diubah
    grid.classList.remove('is-dragging');
    suppressClickUntil = Date.now() + 350;
    var passed = !cancelled && (Math.abs(dx) > 54 ||
      (Math.abs(dx) > 24 && Math.abs(vx) > 0.35 && (vx < 0) === (dx < 0)));
    if (passed) {
      busyFor(900); // pengaman: navigate menimpa timer ini dengan durasinya
      navigate(dx < 0 ? 1 : -1, undefined, dx, vx);
    } else {
      // Kembali ke tumpukan: durasi mengikuti jarak supaya tidak terasa
      // menunggu, tanpa pantulan berlebih di akhir
      var top = visible[current];
      var backMs = Math.round(Math.max(200, Math.min(330, 200 + Math.abs(dx) * 1.1)));
      busyFor(backMs + 40);
      layout();
      if (top) {
        top.style.transition = 'transform ' + backMs +
          'ms cubic-bezier(.22,1,.36,1), opacity ' + backMs + 'ms ease';
        clearTimeout(top._backTimer);
        top._backTimer = setTimeout(function () { top.style.transition = ''; }, backMs + 30);
      }
    }
  }
  window.addEventListener('pointerup', function (e) {
    if (drag && e.pointerId === drag.id) endDrag(false);
  });
  window.addEventListener('pointercancel', function (e) {
    if (drag && e.pointerId === drag.id) endDrag(true);
  });
  // Klik sesudah geseran bukan ketukan tombol: jangan diteruskan
  grid.addEventListener('click', function (e) {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!drag && !animating) { refreshVisible(); measureUnit(); layout(); }
    }, 120);
  });
  if (mq.addEventListener) mq.addEventListener('change', function () {
    current = 0; refreshVisible(); measureUnit(); layout();
  });
  refreshVisible();
  measureUnit();
  layout();
})();
// Halaman detail proyek & dokumentasi: tampil penuh menggantikan isi utama,
// header PORTOFOLIO + pengalih tema tetap. Data diambil dari kartu yang
// sudah ada (contoh/dummy yang sama), mengikuti struktur database terbaru:
// proyek (kategori, deskripsi, content, tag, project_images, demo, github)
// dan dokumentasi (foto utama + foto pendukung beserta keterangannya).
(function () {
  var main = document.querySelector('main');
  var view = document.getElementById('detailView');
  var inner = document.getElementById('detailInner');
  if (!main || !view || !inner) return;
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var docCards = Array.prototype.slice.call(document.querySelectorAll('.doc-card'));
  var openState = null; // {type:'proyek'|'dokumentasi', index:Number}
  var pushed = false;
  var returnSection = 'proyek';
  var lastTrigger = null;

  function text(el, sel) {
    var n = el.querySelector(sel);
    return n ? n.textContent.trim() : '';
  }
  function slugify(t) {
    return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  // Kloning pratinjau SVG; id gradasi diganti supaya tidak bentrok dengan
  // aslinya yang sedang disembunyikan bersama isi utama.
  var cloneSeq = 0;
  function clonePreview(card, viewBox) {
    var img = card.querySelector('.preview img');
    if (img) return '<img src="' + esc(img.getAttribute('src')) + '" alt="' + esc(img.getAttribute('alt') || '') + '">';
    var svg = card.querySelector('.preview svg');
    if (!svg) return '<span class="preview-initial">' + esc(text(card, 'h3').charAt(0)) + '</span>';
    if (!svg) return '';
    cloneSeq++;
    var suffix = '-d' + cloneSeq;
    var html = svg.outerHTML;
    var ids = [];
    html.replace(/id="([^"]+)"/g, function (m, id) { ids.push(id); return m; });
    ids.forEach(function (id) {
      html = html.split('id="' + id + '"').join('id="' + id + suffix + '"');
      html = html.split('url(#' + id + ')').join('url(#' + id + suffix + ')');
      html = html.split('href="#' + id + '"').join('href="#' + id + suffix + '"');
    });
    if (viewBox) html = html.replace(/viewBox="[^"]*"/, 'viewBox="' + viewBox + '"');
    return html;
  }
  function esc(t) {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function projectData(card) {
    var links = Array.prototype.slice.call(card.querySelectorAll('.project-links a'));
    function hrefOf(label) {
      var a = links.filter(function (l) { return l.textContent.indexOf(label) >= 0; })[0];
      return a ? a.getAttribute('href') : '#proyek';
    }
    return {
      title: text(card, 'h3'),
      category: card.getAttribute('data-category') || text(card, '.project-cat'),
      catLabel: text(card, '.project-cat'),
      num: text(card, '.project-num'),
      desc: text(card, '.project-body > p'),
      tags: Array.prototype.slice.call(card.querySelectorAll('.tags span')).map(function (t) { return t.textContent.trim(); }),
      demo: hrefOf('Demo'),
      github: hrefOf('GitHub'),
      content: card.getAttribute('data-content') || '',
      images: JSON.parse(card.getAttribute('data-images') || '[]')
    };
  }

  function renderProject(index) {
    var card = projectCards[index];
    var d = projectData(card);
    var crops = [
      { vb: '0 0 480 300', cap: 'Foto proyek contoh 1 — tampilan utama ' + d.title + '.' },
      { vb: '52 24 376 238', cap: 'Foto proyek contoh 2 — detail tampilan ' + d.title + '.' },
      { vb: '110 60 300 200', cap: 'Foto proyek contoh 3 — bagian lain dari ' + d.title + '.' }
    ];
    var gallery = d.images.length ? d.images.map(function (src, i) {
      return '<figure><div class="gal-media"><img src="' + esc(src) + '" alt="' + esc(d.title) + '"></div>' +
        '<figcaption>Foto proyek ' + (i + 1) + ' — ' + esc(d.title) + '.</figcaption></figure>';
    }).join('') : crops.map(function (c) {
      return '<figure><div class="gal-media">' + clonePreview(card, c.vb) +
        '</div><figcaption>' + esc(c.cap) + '</figcaption></figure>';
    }).join('');
    var others = projectCards.map(function (c, i) {
      if (i === index) return '';
      var o = projectData(c);
      return '<button type="button" class="other-card" data-other-project="' + i + '">' +
        '<span class="other-media">' + clonePreview(c) + '</span>' +
        '<span class="other-body"><span>' + esc(o.category) + '</span><b>' + esc(o.title) + '</b></span></button>';
    }).join('');
    inner.innerHTML =
      '<button type="button" class="detail-back" data-detail-back>← Kembali ke Proyek</button>' +
      '<div class="detail-head"><p class="project-cat">' + esc(d.catLabel || d.category) + '</p>' +
      '<h2 tabindex="-1" id="detailTitle">' + esc(d.title) + '</h2>' +
      '<p class="detail-lead">' + esc(d.desc) + '</p></div>' +
      '<div class="detail-hero">' + clonePreview(card) + '</div>' +
      '<div class="detail-grid"><div class="detail-panel"><h3>Tentang proyek ini</h3>' +
      (d.content ? '<p>' + esc(d.content) + '</p>' : '<p>' + esc(d.desc) + '</p>') +
      '<div class="detail-actions">' +
      (d.demo && d.demo.charAt(0) !== '#' ? '<a class="detail-action primary" href="' + esc(d.demo) + '" target="_blank" rel="noopener">Demo ↗</a>' : '') +
      (d.github && d.github.charAt(0) !== '#' ? '<a class="detail-action" href="' + esc(d.github) + '" target="_blank" rel="noopener">GitHub ↗</a>' : '') + '</div></div>' +
      '<aside class="detail-panel"><h3>Detail</h3>' +
      '<p><strong>Kategori:</strong> ' + esc(d.category) + '</p>' +
      '<div class="tags">' + d.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</aside></div>' +
      '<div class="detail-block"><h3 class="detail-section-title">Galeri foto proyek</h3>' +
      '<div class="detail-gallery">' + gallery + '</div></div>' +
      '<div class="detail-block"><h3 class="detail-section-title">Proyek lain</h3>' +
      '<div class="other-grid">' + others + '</div></div>' +
      '<div class="detail-block"><button type="button" class="detail-back detail-back-up" data-detail-scroll-top ' +
      'aria-label="Gulir ke atas" title="Gulir ke atas">↑</button></div>';
  }

  function renderDoc(index) {
    var card = docCards[index];
    var photo = card.querySelector('.doc-photo');
    var grad = ['g-a', 'g-b', 'g-c', 'g-d'].filter(function (g) { return photo && photo.classList.contains(g); })[0] || 'g-a';
    var orient = card.classList.contains('is-portrait') ? 'is-portrait' : 'is-landscape';
    var orientLabel = text(card, '.doc-orient') || (orient === 'is-portrait' ? 'Portrait' : 'Landscape');
    var title = text(card, '.doc-caption h3');
    var meta = text(card, '.doc-meta');
    var desc = text(card, '.doc-desc');
    var cam = '<span class="doc-cam" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2L9.5 4.5h5L16.3 7h2.2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg></span>';
    var thumbs = Array.prototype.slice.call(card.querySelectorAll('.doc-thumb'));
    var support = thumbs.map(function (th, i) {
      var tc = ['t-a', 't-b', 't-c', 't-d'].filter(function (g) { return th.classList.contains(g); })[0] || 't-a';
      var im = th.querySelector('img');
      var cap = th.getAttribute('data-caption') || '';
      var media = im ? '<img src="' + esc(im.getAttribute('src')) + '" alt="' + esc(cap || title) + '">'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2L9.5 4.5h5L16.3 7h2.2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg>';
      var supOrient = th.getAttribute('data-orient') === 'portrait' ? 'is-portrait' : 'is-landscape';
      return '<figure><div class="sup-media doc-thumb ' + supOrient + ' ' + tc + '">' + media + '</div>' +
        '<figcaption><b>Foto pendukung ' + (i + 1) + '</b>' + esc(cap) + '</figcaption></figure>';
    }).join('');
    var mainImg = photo ? photo.querySelector('img') : null;
    inner.innerHTML =
      '<button type="button" class="detail-back" data-detail-back>← Kembali ke Dokumentasi</button>' +
      '<div class="detail-head" style="margin-bottom:0"></div>' +
      '<article class="doc-detail-mat">' +
      '<div class="doc-detail-photo ' + grad + ' ' + orient + '">' +
      (mainImg ? '<img src="' + esc(mainImg.getAttribute('src')) + '" alt="' + esc(title) + '">' : cam) + '</div>' +
      '<div class="doc-detail-caption"><p class="doc-meta">' + esc(meta) + '</p>' +
      '<h2 tabindex="-1" id="detailTitle">' + esc(title) + '</h2><p>' + esc(desc) + '</p></div>' +
      '<div class="detail-block" style="margin-top:34px"><h3 class="detail-section-title" style="color:#08224D">Foto pendukung</h3>' +
      '<div class="doc-detail-support">' + support + '</div></div></article>' +
      '<div class="detail-block"><button type="button" class="detail-back detail-back-up" data-detail-back ' +
      'aria-label="Kembali ke Dokumentasi" title="Kembali ke Dokumentasi">↑</button></div>';
  }

  function showDetail(type, index, push) {
    openState = { type: type, index: index };
    returnSection = type === 'proyek' ? 'proyek' : 'dokumentasi';
    if (type === 'proyek') renderProject(index); else renderDoc(index);
    main.hidden = true;
    view.hidden = false;
    document.querySelectorAll('.mobile-dock a[data-dock]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-dock') === returnSection);
    });
    // Animasi masuk halus, diulang tiap detail dibuka/berganti
    inner.style.animation = 'none';
    void inner.offsetWidth;
    inner.style.animation = '';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    var title = document.getElementById('detailTitle');
    document.title = (title ? title.textContent.trim() + ' | ' : '') + 'Raihan Agil Maulana | Portofolio';
    if (push) {
      var name = type === 'proyek'
        ? projectData(projectCards[index]).title
        : text(docCards[index], '.doc-caption h3');
      try {
        history.pushState({ detail: openState }, '', '#detail-' + type + '-' + slugify(name));
        pushed = true;
      } catch (e) { pushed = false; }
    }
    var back = inner.querySelector('[data-detail-back]');
    if (back) back.focus({ preventScroll: true });
  }

  function hideDetail(scrollBack) {
    if (!openState) return;
    openState = null;
    pushed = false;
    view.hidden = true;
    inner.innerHTML = '';
    main.hidden = false;
    document.title = 'Raihan Agil Maulana | Portofolio';
    if (scrollBack !== false) {
      var target = document.getElementById(returnSection);
      if (target) target.scrollIntoView({ behavior: 'instant' });
    }
    if (lastTrigger && document.contains(lastTrigger)) {
      try { lastTrigger.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function goBack() {
    if (document.body.getAttribute('data-detail-standalone')) {
      location.href = '/v2#' + returnSection;
      return;
    }
    if (pushed && history.state && history.state.detail) history.back();
    else hideDetail(true);
  }

  // Tombol Detail pada kartu proyek (grid desktop & tumpukan mobile).
  // Geseran tumpukan sudah menekan klik sesudah swipe (capture di grid),
  // jadi ketukan Detail yang sah saja yang sampai ke sini.
  projectCards.forEach(function (card, index) {
    Array.prototype.slice.call(card.querySelectorAll('.project-links a')).forEach(function (a) {
      if (a.textContent.trim() !== 'Detail') return;
      a.setAttribute('aria-label', 'Lihat detail proyek ' + projectData(card).title);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        lastTrigger = a;
        showDetail('proyek', index, true);
      });
    });
  });

  // Kartu album dokumentasi bisa diklik/diketuk seluruhnya
  docCards.forEach(function (card, index) {
    var title = text(card, '.doc-caption h3');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Lihat detail dokumentasi ' + title);
    var hint = document.createElement('span');
    hint.className = 'doc-open-hint';
    hint.textContent = 'Lihat detail →';
    var support = card.querySelector('.doc-support');
    if (support) support.appendChild(hint);
    card.addEventListener('click', function () {
      lastTrigger = card;
      showDetail('dokumentasi', index, true);
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lastTrigger = card;
        showDetail('dokumentasi', index, true);
      }
    });
  });

  inner.addEventListener('click', function (e) {
    if (e.target.closest('[data-detail-scroll-top]')) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      var topBack = inner.querySelector('[data-detail-back]');
      if (topBack) topBack.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-detail-back]')) { goBack(); return; }
    var other = e.target.closest('[data-other-project]');
    if (other) {
      showDetail('proyek', parseInt(other.getAttribute('data-other-project'), 10), true);
      return;
    }
    var dummy = e.target.closest('[data-dummy-link]');
    if (dummy && (dummy.getAttribute('href') || '').charAt(0) === '#') e.preventDefault();
  });

  // Tautan navigasi (header desktop & dock mobile) saat detail terbuka:
  // tutup detail dulu, lalu gulir ke bagian tujuan.
  document.querySelectorAll('.topnav a[href^="#"], .mobile-dock a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!openState) return;
      var id = a.getAttribute('href').slice(1);
      e.preventDefault();
      returnSection = id;
      pushed = false;
      hideDetail(false);
      try { history.pushState(null, '', '#' + id); } catch (err) {}
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'instant' });
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openState) goBack();
  });

  window.addEventListener('popstate', function (e) {
    var st = e.state && e.state.detail;
    if (st && (st.type === 'proyek' || st.type === 'dokumentasi')) {
      pushed = true;
      showDetail(st.type, st.index, false);
    } else if (openState) {
      hideDetail(true);
    }
  });

  // Dibuka langsung lewat tautan detail (#detail-proyek-… / #detail-dokumentasi-…)
  (function fromStandalone() {
    var kind = document.body.getAttribute('data-detail-standalone');
    if (kind === 'proyek' && projectCards.length) showDetail('proyek', 0, false);
    else if (kind === 'dokumentasi' && docCards.length) showDetail('dokumentasi', 0, false);
  })();

  (function fromHash() {
    var m = /^#detail-(proyek|dokumentasi)-(.+)$/.exec(location.hash || '');
    if (!m) return;
    var cards = m[1] === 'proyek' ? projectCards : docCards;
    for (var i = 0; i < cards.length; i++) {
      var name = m[1] === 'proyek' ? projectData(cards[i]).title : text(cards[i], '.doc-caption h3');
      if (slugify(name) === m[2]) {
        try { history.replaceState({ detail: { type: m[1], index: i } }, '', location.hash); } catch (e) {}
        pushed = false;
        showDetail(m[1], i, false);
        return;
      }
    }
  })();
})();
