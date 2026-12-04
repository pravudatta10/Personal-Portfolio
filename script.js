/* ==========================================
   Pravudatta Kar · Marriage Biodata
   ========================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Age & experience (kept current automatically) ── */
  function ageOn(d) {
    var dob = new Date(2000, 10, 6);
    var a = d.getFullYear() - dob.getFullYear();
    var m = d.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && d.getDate() < dob.getDate())) a--;
    return a;
  }
  var now = new Date();
  var age = ageOn(now);
  var el = document.getElementById('ageValue');
  if (el) el.textContent = age;
  el = document.getElementById('ageValue2');
  if (el) el.textContent = age + ' years';

  var months = (now.getFullYear() - 2022) * 12 + (now.getMonth() - 6);
  var yr = Math.floor(months / 12), mo = months % 12;
  el = document.getElementById('expValue');
  if (el) el.textContent = yr + ' yr' + (yr !== 1 ? 's' : '') + (mo ? ' ' + mo + ' mo' + (mo !== 1 ? 's' : '') : '');

  /* ── Theme toggle ── */
  var root = document.documentElement;
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : mq.matches;
  }
  function syncTheme() { root.classList.toggle('is-dark', isDark()); }
  syncTheme();
  if (mq.addEventListener) mq.addEventListener('change', syncTheme);
  var tbtn = document.getElementById('themeToggle');
  if (tbtn) tbtn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { }
    syncTheme();
  });

  /* ── Print / PDF ── */
  var pbtn = document.getElementById('printBtn');
  if (pbtn) pbtn.addEventListener('click', function () { window.print(); });

  /* ── Top bar becomes solid after the hero ── */
  var bar = document.getElementById('topbar');
  var hero = document.getElementById('hero');
  function onScroll() {
    if (bar && hero) bar.classList.toggle('solid', window.scrollY > hero.offsetHeight - 80);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Active nav link ── */
  var links = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { navIo.observe(s); });
  }

  /* ── Reveal on scroll (only for things below the first screen) ── */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.remove('pre'); revIo.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (r, i) {
      if (r.getBoundingClientRect().top > window.innerHeight) {
        r.classList.add('pre');
        r.style.transitionDelay = (i % 3) * 80 + 'ms';
        revIo.observe(r);
      }
    });
  }

  /* ── 3D pointer tilt ── */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function (card) {
      var max = parseFloat(card.getAttribute('data-tilt')) || 8;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('tilting');
        card.style.transform = 'perspective(900px) rotateX(' + (-y * max).toFixed(2) + 'deg) rotateY(' + (x * max).toFixed(2) + 'deg) translateZ(6px)';
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('tilting');
        card.style.transform = '';
      });
    });
  }

  /* ── Horoscope dial: 12 rashis, 27 nakshatra ticks ── */
  (function buildDial() {
    var svg = document.getElementById('zodiac');
    if (!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var rashis = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
    var mine = 10;      // Kumbha, 11th
    var nak = 23;       // Shatabhisha, 24th
    function mk(tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(n);
      return n;
    }
    function pt(r, deg) { var a = (deg - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
    // rotate so Kumbha sits at the top
    var offset = -(mine * 30 + 15);
    var g = mk('g', { 'class': reduceMotion ? '' : 'spin' });
    var inner = mk('g', { transform: 'rotate(' + offset + ')' }, g);

    for (var i = 0; i < 12; i++) {
      var a0 = i * 30, a1 = a0 + 30, R = 150, r = 104;
      var p0 = pt(R, a0), p1 = pt(R, a1), p2 = pt(r, a1), p3 = pt(r, a0);
      mk('path', {
        d: 'M' + p0 + ' A' + R + ' ' + R + ' 0 0 1 ' + p1 + ' L' + p2 + ' A' + r + ' ' + r + ' 0 0 0 ' + p3 + 'Z',
        'class': 'seg' + (i === mine ? ' on' : '')
      }, inner);
      var mid = pt(127, a0 + 15);
      var t = mk('text', {
        x: mid[0], y: mid[1], 'text-anchor': 'middle', 'dominant-baseline': 'middle',
        transform: 'rotate(' + (a0 + 15) + ' ' + mid[0] + ' ' + mid[1] + ')',
        'class': 'ring-text' + (i === mine ? ' on' : '')
      }, inner);
      t.textContent = rashis[i];
    }
    for (var j = 0; j < 27; j++) {
      var deg = j * (360 / 27) + (360 / 54);
      var o = pt(98, deg), n = pt(j === nak ? 76 : 86, deg);
      mk('line', { x1: o[0], y1: o[1], x2: n[0], y2: n[1], 'class': 'tick' + (j === nak ? ' on' : '') }, inner);
    }
    mk('circle', { r: 66, 'class': 'core' });
    var c1 = mk('text', { y: 2, 'class': 'core-t' }); c1.textContent = 'Kumbha';
    var c2 = mk('text', { y: 20, 'class': 'core-s' }); c2.textContent = 'SHATABHISHA';
  })();

  /* ── 3D Konark wheel (Three.js) ── */
  (function wheel() {
    var canvas = document.getElementById('wheel');
    if (!canvas || !window.THREE) return;
    var T = window.THREE;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new T.HemisphereLight(0xfff1d6, 0x3a0812, 0.6));
    var key = new T.PointLight(0xffe2a8, 1.5, 60); key.position.set(-6, 6, 10); scene.add(key);
    var rim = new T.PointLight(0xff6a5a, 1.3, 60); rim.position.set(7, -4, 6); scene.add(rim);
    var fill = new T.DirectionalLight(0xffffff, 0.5); fill.position.set(0, 0, 10); scene.add(fill);

    var gold = new T.MeshStandardMaterial({ color: 0xd9a54e, metalness: 0.75, roughness: 0.28, emissive: 0x3a1a00, emissiveIntensity: 0.2 });
    var deep = new T.MeshStandardMaterial({ color: 0xa8742a, metalness: 0.8, roughness: 0.4, emissive: 0x1e0a00, emissiveIntensity: 0.3 });

    // Konark wheel: outer rim with beading, 8 broad spokes with medallions, 8 slender spokes, carved hub
    var W = new T.Group();
    W.add(new T.Mesh(new T.TorusGeometry(3.0, 0.16, 20, 160), gold));
    W.add(new T.Mesh(new T.TorusGeometry(3.36, 0.07, 12, 160), deep));
    W.add(new T.Mesh(new T.TorusGeometry(2.66, 0.07, 12, 160), deep));

    var bead = new T.SphereGeometry(0.075, 12, 10);
    for (var b = 0; b < 64; b++) {
      var ba = b / 64 * Math.PI * 2;
      var m = new T.Mesh(bead, gold);
      m.position.set(Math.cos(ba) * 3.2, Math.sin(ba) * 3.2, 0.06);
      W.add(m);
    }

    var broad = new T.BoxGeometry(0.22, 1.95, 0.16);
    var slim = new T.CylinderGeometry(0.035, 0.035, 2.0, 10);
    var medal = new T.TorusGeometry(0.34, 0.06, 12, 40);
    var medalCore = new T.CylinderGeometry(0.22, 0.22, 0.1, 24);
    for (var s = 0; s < 16; s++) {
      var ang = s / 16 * Math.PI * 2;
      var isBroad = s % 2 === 0;
      var spoke = new T.Mesh(isBroad ? broad : slim, isBroad ? gold : deep);
      var mid = 0.62 + (2.62 - 0.62) / 2;
      spoke.position.set(Math.cos(ang) * mid, Math.sin(ang) * mid, 0);
      spoke.rotation.z = ang - Math.PI / 2;
      W.add(spoke);
      if (isBroad) {
        var md = new T.Mesh(medal, gold);
        md.position.set(Math.cos(ang) * 1.75, Math.sin(ang) * 1.75, 0.08);
        W.add(md);
        var mc = new T.Mesh(medalCore, deep);
        mc.rotation.x = Math.PI / 2;
        mc.position.copy(md.position);
        W.add(mc);
      }
    }
    var hub = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.34, 48), gold);
    hub.rotation.x = Math.PI / 2; W.add(hub);
    W.add(new T.Mesh(new T.TorusGeometry(0.62, 0.06, 10, 48), deep));
    var axle = new T.Mesh(new T.SphereGeometry(0.28, 24, 16), deep);
    axle.position.z = 0.22; W.add(axle);

    var holder = new T.Group();
    holder.add(W);
    scene.add(holder);

    // drifting gold dust
    var N = 420, pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for (var p = 0; p < N; p++) {
      pos[p * 3] = (Math.random() - 0.5) * 30;
      pos[p * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[p * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
      spd[p] = 0.004 + Math.random() * 0.01;
    }
    var pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    var dust = new T.Points(pg, new T.PointsMaterial({ color: 0xf2cf86, size: 0.06, transparent: true, opacity: 0.75, depthWrite: false }));
    scene.add(dust);

    var portrait = document.querySelector('.portrait');
    var heroEl = document.getElementById('hero');

    function layout() {
      var w = heroEl.clientWidth, h = heroEl.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // world units visible at z = 0
      var visH = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
      var perPx = visH / h;
      var hr = heroEl.getBoundingClientRect();
      var pr = portrait.getBoundingClientRect();
      var cx = pr.left + pr.width / 2 - hr.left, cy = pr.top + pr.height / 2 - hr.top;
      holder.position.set((cx - w / 2) * perPx, -(cy - h / 2) * perPx, -1.2);
      var targetDia = pr.height * (w < 900 ? 1.42 : 1.62) * perPx;
      var sc = targetDia / 6.9;
      holder.scale.setScalar(sc);
    }

    var mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5);
      ty = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !reduceMotion) loop(); })
        .observe(heroEl);
    }

    var spin = 0, last = performance.now(), running = false;
    function frame(t) {
      var dt = Math.min((t - last) / 1000, 0.05); last = t;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      var scrollRoll = window.scrollY * 0.004;
      spin += dt * 0.12;
      W.rotation.z = -(spin + scrollRoll);
      holder.rotation.y = -0.38 + mx * 0.5;
      holder.rotation.x = 0.16 + my * 0.35;
      var arr = pg.attributes.position.array;
      for (var i = 0; i < N; i++) {
        arr[i * 3 + 1] += spd[i];
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = -9;
      }
      pg.attributes.position.needsUpdate = true;
      dust.rotation.y = mx * 0.15;
      renderer.render(scene, camera);
    }
    function loop() {
      if (running) return;
      running = true;
      last = performance.now();
      (function tick(t) {
        if (!visible) { running = false; return; }
        frame(t);
        requestAnimationFrame(tick);
      })(last);
    }

    layout();
    window.addEventListener('resize', function () { layout(); if (reduceMotion) frame(performance.now()); });
    var img = portrait.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    if (reduceMotion) frame(performance.now()); else loop();
  })();
})();
