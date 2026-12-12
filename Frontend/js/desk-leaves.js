// Desk ambient interaction: tree-shadow click brings leaves in (1st) / blows them away (2nd),
// automatic gust every 5 minutes, hover hint, and sweep when the book opens.
(function () {
  'use strict';

  var LEAF_COUNT = 7;
  var AUTO_INTERVAL_MS = 5 * 60 * 1000;
  var LEAF_SPRITES = [
    { src: '/img/leaves/leaf-olive-1.webp', aspect: 0.423 },
    { src: '/img/leaves/leaf-brown-1.webp', aspect: 0.55 },
    { src: '/img/leaves/leaf-olive-2.webp', aspect: 0.538 },
    { src: '/img/leaves/leaf-brown-2.webp', aspect: 0.485 }
  ];

  var opts = null;
  var container, trigger, treeShadow, windLayer, hint;
  var leafState = 'clean';
  var busy = false;
  var hasGsap = typeof window.gsap !== 'undefined';

  function rand(min, max) { return min + Math.random() * (max - min); }
  function bookOpen() { return !!(opts && opts.isBookOpen && opts.isBookOpen()); }
  function bookRect() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var coverEl = document.querySelector('#bookCoverLeaf .cover-front') || opts.bookEl;
    var r = coverEl.getBoundingClientRect();
    var w = opts.bookEl.offsetWidth || r.width;
    var h = opts.bookEl.offsetHeight || r.height;
    var restLeft = (vw - w) / 2;
    var restRight = (vw + w) / 2;
    var restTop = (vh - h) / 2;
    var restBottom = (vh + h) / 2;
    return {
      left: Math.min(r.left, restLeft),
      right: Math.max(r.right, restRight),
      top: Math.min(r.top, restTop),
      bottom: Math.max(r.bottom, restBottom)
    };
  }

  function restartClass(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._ambientTimer);
    el._ambientTimer = setTimeout(function () { el.classList.remove(cls); }, ms);
  }

  function gust(strength, userGesture) {
    restartClass(treeShadow, 'is-gusting', 1800);
    restartClass(windLayer, 'is-blowing', 2200);
    if (window.WindSound) window.WindSound.playGust({ strength: strength, userGesture: !!userGesture });
  }

  function finish(nextState) {
    leafState = nextState;
    busy = false;
  }

  function computeSpots(sizes) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var r = bookRect();
    var pad = 20;
    var maxSize = Math.max.apply(null, sizes);
    var spots = [];

    if (r.left > maxSize + pad * 2 && vw - r.right > maxSize + pad * 2) {
      var leftYs = [0.2, 0.48, 0.74];
      var rightYs = [0.16, 0.38, 0.6, 0.82];
      sizes.forEach(function (size, i) {
        var isLeft = i < leftYs.length;
        var slotY = isLeft ? leftYs[i] : rightYs[i - leftYs.length];
        var minX = isLeft ? pad : r.right + pad;
        var maxX = Math.max(minX, isLeft ? r.left - size - pad : vw - size - pad);
        var t = i % 2 ? 0.7 : 0.25;
        spots.push({
          x: minX + (maxX - minX) * t + rand(-12, 12),
          y: vh * slotY - size * 0.3 + rand(-16, 16),
          rot: rand(-60, 60)
        });
      });
    } else {
      // Narrow screens: leaves rest half-hidden on the screen edges instead of over the cover.
      sizes.forEach(function (size, i) {
        var onLeft = i % 2 === 0;
        spots.push({
          x: onLeft ? -size * 0.3 : vw - size * 0.7,
          y: vh * (0.12 + i * 0.11),
          rot: rand(-50, 50)
        });
      });
    }
    return spots;
  }

  function preloadLeaves() {
    LEAF_SPRITES.forEach(function (item) {
      var preload = new Image();
      preload.src = item.src;
    });
  }

  function createLeaf(idx, size) {
    var sprite = LEAF_SPRITES[idx % LEAF_SPRITES.length];
    var leaf = document.createElement('div');
    leaf.className = 'real-leaf';
    leaf.style.width = size + 'px';
    leaf.style.height = Math.round(size * sprite.aspect) + 'px';

    var img = document.createElement('img');
    img.className = 'real-leaf-img';
    img.src = sprite.src;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    leaf.appendChild(img);
    return leaf;
  }

  function bringLeavesIn(userGesture) {
    busy = true;
    container.innerHTML = '';
    gust(1, userGesture);

    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var sizes = [];
    for (var i = 0; i < LEAF_COUNT; i++) sizes.push(Math.round(rand(74, 96)));
    var spots = computeSpots(sizes);
    var remaining = spots.length;

    spots.forEach(function (spot, idx) {
      var leaf = createLeaf(idx, sizes[idx]);
      var img = leaf.firstElementChild;
      var flipX = idx % 3 === 1 ? -1 : 1;
      container.appendChild(leaf);

      if (!hasGsap) {
        leaf.style.transform = 'translate(' + spot.x + 'px, ' + spot.y + 'px)';
        leaf.style.opacity = '0.98';
        img.style.transform = 'rotate(' + spot.rot + 'deg) scaleX(' + flipX + ')';
        if (--remaining === 0) finish('landed');
        return;
      }

      var startX = vw + 70 + rand(0, 140);
      var startY = rand(-60, vh * 0.35);
      var midX = (startX + spot.x) / 2 + rand(-80, 80);
      var midY = (startY + spot.y) / 2 - rand(40, 110);
      var dur = rand(2.2, 3.0);
      var delay = 0.15 + idx * 0.16;

      window.gsap.set(leaf, { x: startX, y: startY, opacity: 0, scale: 0.9 });
      window.gsap.set(img, { rotation: rand(-160, -60), rotationX: 0, rotationY: 0, scaleX: flipX, transformPerspective: 600 });
      window.gsap.to(leaf, {
        keyframes: { x: [midX, spot.x], y: [midY, spot.y], easeEach: 'sine.inOut' },
        duration: dur,
        delay: delay,
        ease: 'power2.out',
        onComplete: function () { if (--remaining === 0) finish('landed'); }
      });
      window.gsap.to(img, { rotation: spot.rot, rotationX: 720, rotationY: Math.random() < 0.5 ? 360 : 0, duration: dur, delay: delay, ease: 'power3.out' });
      window.gsap.to(leaf, { opacity: 0.98, scale: 1, duration: 0.45, delay: delay });
    });
  }

  function blowLeavesAway(fast, userGesture) {
    var leaves = Array.prototype.slice.call(container.querySelectorAll('.real-leaf'));
    if (!leaves.length) {
      finish('clean');
      return;
    }
    busy = true;
    gust(fast ? 0.7 : 1, userGesture);

    if (!hasGsap) {
      container.innerHTML = '';
      finish('clean');
      return;
    }

    var vw = window.innerWidth;
    var items = leaves.map(function (leaf) {
      return {
        leaf: leaf,
        x: Number(window.gsap.getProperty(leaf, 'x')) || 0,
        y: Number(window.gsap.getProperty(leaf, 'y')) || 0
      };
    });
    // Sort right-to-left so the gust from the top-right tree sweeps leaves in a natural wave.
    items.sort(function (a, b) { return b.x - a.x; });

    var remaining = items.length;
    items.forEach(function (item) {
      var leaf = item.leaf;
      var img = leaf.firstElementChild;
      window.gsap.killTweensOf(leaf);
      if (img) window.gsap.killTweensOf(img);

      // Wait until the visible wind wave traveling from right -> left reaches this leaf.
      var distFromRight = Math.max(0, Math.min(1, (vw - item.x) / Math.max(1, vw)));
      var delay = fast
        ? 0.1 + distFromRight * 0.22
        : 0.22 + distFromRight * 0.36;
      var dur = fast ? rand(0.75, 1.0) : rand(1.05, 1.35);

      window.gsap.to(leaf, {
        x: -220,
        y: item.y - rand(30, 95),
        scale: 1.08,
        duration: dur,
        delay: delay,
        ease: 'power3.in',
        onComplete: function () {
          leaf.remove();
          if (--remaining === 0) finish('clean');
        }
      });
      if (img) {
        window.gsap.to(img, {
          rotation: '+=' + rand(240, 420),
          rotationX: '+=' + rand(420, 720),
          rotationY: '+=' + rand(180, 360),
          duration: dur,
          delay: delay,
          ease: 'power2.in'
        });
      }
      window.gsap.to(leaf, { opacity: 0, duration: dur * 0.15, delay: delay + dur * 0.85 });
    });
  }

  function toggle(userGesture) {
    if (busy || bookOpen()) return;
    if (leafState === 'clean') bringLeavesIn(userGesture);
    else blowLeavesAway(false, userGesture);
  }

  // Called when the book opens: wind sweeps any leaves off the desk.
  function sweep() {
    if (hint) hint.classList.remove('is-visible');
    if (!container || !container.children.length) return;
    blowLeavesAway(true, true);
  }

  function initHint() {
    if (!trigger || !hint) return;
    if (!(window.matchMedia && window.matchMedia('(hover: hover)').matches)) return;

    function hideHint() {
      hint.classList.remove('is-visible');
    }

    trigger.addEventListener('pointerenter', function () {
      hint.classList.add('is-visible');
    });
    trigger.addEventListener('pointermove', function (e) {
      hint.style.transform = 'translate3d(' + (e.clientX - 17) + 'px, ' + (e.clientY - 17) + 'px, 0)';
    });
    trigger.addEventListener('pointerleave', hideHint);
  }

  function init(options) {
    opts = options;
    container = document.getElementById('drifting-leaves');
    trigger = document.getElementById('treeWindTrigger');
    treeShadow = document.querySelector('.tree-shadow-sway');
    windLayer = document.getElementById('windGustLayer');
    hint = document.getElementById('treeHint');
    if (!container || !opts || !opts.bookEl) return;

    preloadLeaves();
    initHint();

    if (trigger) {
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        toggle(true);
      });
    }

    // Trigger welcome breeze shortly after load so leaves visibly blow in & land
    setTimeout(function () {
      if (!bookOpen() && leafState === 'clean' && !busy) {
        bringLeavesIn(false);
      }
    }, 1200);

    setInterval(function () {
      if (!document.hidden && !bookOpen()) toggle(false);
    }, AUTO_INTERVAL_MS);
  }

  window.DeskAmbient = { init: init, sweep: sweep, toggle: toggle };
})();
