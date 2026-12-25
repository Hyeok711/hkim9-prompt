/* 연말 장식(눈, 눈 쌓인 제목, 리본 띠, 산타 모자). 세 페이지가 이 파일 하나를 같이 쓴다.
   2027-01-02 0시(한국 시간)부터 저절로 꺼진다. 먼저 떼려면 각 index.html의 holiday.js 한 줄만 지우면 된다. */
(function () {
  if (Date.now() >= Date.parse('2027-01-02T00:00:00+09:00')) return;
  var doc = document, root = doc.documentElement, base = doc.currentScript.src.replace(/holiday\.js.*$/, '');
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('hol');
  var css = doc.createElement('style');
  css.textContent = '@font-face{font-family:"Holiday";src:url(' + base + 'assets/holiday.woff2) format("woff2");font-display:block}' +
    '.hol-snow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
    '.hol-cap{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}' +
    '.hol-rib{position:relative;z-index:2;display:grid;place-items:center;height:46px;overflow:hidden;color:#b5131f;background:linear-gradient(180deg,#d9cba8 0,#fbf5e6 14%,#f1e7cf 50%,#fbf5e6 86%,#cfc09b 100%);font:400 24px/1 "Holiday",Georgia,serif;letter-spacing:.01em;white-space:nowrap}' +
    '.hol-rib::before,.hol-rib::after{content:"";position:absolute;left:0;right:0;height:1.5px;background:#b5131f}.hol-rib::before{top:6px}.hol-rib::after{bottom:6px}' +
    '.hol-hat{position:absolute;pointer-events:none;overflow:visible}' +
    '.hol .open .hol-snow{z-index:2}.hol-big{position:absolute;inset:0;z-index:4;pointer-events:none}' +
    /* 홈페이지(OTT): 대표 화면에 눈, 이름에 모자, 아래에 리본 */
    '.hol .hero .hol-snow{z-index:2;height:100%;-webkit-mask:linear-gradient(#000 70%,transparent 96%);mask:linear-gradient(#000 70%,transparent 96%)}.hol .ott .hol-rib{height:36px;margin-top:clamp(34px,4.2vw,64px);font-size:20px}.hol .ott .hol-rib::before{top:4px}.hol .ott .hol-rib::after{bottom:4px}' +
    '.hol .bk .hol-rib,.hol .am .hol-rib{height:36px;font-size:20px}.hol .bk .hol-rib::before,.hol .am .hol-rib::before{top:4px}.hol .bk .hol-rib::after,.hol .am .hol-rib::after{bottom:4px}.hol .stage .hol-snow{z-index:4}.hol .tri .hol-snow{z-index:3}' +
    '@media (min-width:860px){.hol .ott .hol-rib,.hol .bk .hol-rib,.hol .am .hol-rib{height:42px;font-size:23px}}';
  doc.head.appendChild(css);

  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a) { var e = doc.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  /* 눈 더미: [x0,x1] 위에 y를 바닥으로 쌓는다. 화면 픽셀 단위라 글자가 늘어나도 찌그러지지 않는다 */
  function pile(x0, x1, y, hmax, seed) {
    var o = Math.min(4, (x1 - x0) * .08), a = x0 - o, b = x1 + o, w = b - a, h = Math.min(hmax, w * .42), n = Math.max(2, Math.round(w / 26)), i, r = seed;
    function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    var p = 'M' + a + ' ' + (y + 1) + 'C' + (a - 1) + ' ' + (y - h * .5) + ' ' + (a + w * .06) + ' ' + (y - h * .8) + ' ' + (a + w * .16) + ' ' + (y - h * .82);
    p += 'C' + (a + w * .3) + ' ' + (y - h * (1.0 + .12 * rnd())) + ' ' + (a + w * .42) + ' ' + (y - h * .84) + ' ' + (a + w * .55) + ' ' + (y - h * .96);
    p += 'C' + (a + w * .7) + ' ' + (y - h * 1.08) + ' ' + (b - w * .1) + ' ' + (y - h * .9) + ' ' + (b - w * .05) + ' ' + (y - h * .55) + 'Q' + (b + 1) + ' ' + (y - h * .3) + ' ' + b + ' ' + (y + 1);
    for (i = n; i > 0; i--) { var xa = a + w * i / n, xb = a + w * (i - 1) / n, d = h * (.18 + .34 * rnd()); p += 'C' + (xa - w / n * .15) + ' ' + (y + d + 1) + ' ' + (xb + w / n * .3) + ' ' + (y + d + 1) + ' ' + xb + ' ' + (y + 1); }
    return p + 'Z';
  }
  function layer(host) {
    var s = el('svg', { 'class': 'hol-cap', 'aria-hidden': 'true' }), g = el('linearGradient', { id: 'hs' + Math.random().toString(36).slice(2, 7), x1: 0, y1: 0, x2: 0, y2: 1 });
    g.appendChild(el('stop', { offset: .45, 'stop-color': '#fff' })); g.appendChild(el('stop', { offset: 1, 'stop-color': '#c3d3e8' }));
    s.appendChild(g); s._f = 'url(#' + g.id + ')'; host.appendChild(s); return s;
  }
  function draw(s, list) {
    while (s.childNodes.length > 1) s.removeChild(s.lastChild);
    list.forEach(function (q, i) { s.appendChild(el('path', { d: pile(q[0], q[1], q[2], q[3], 911 + i * 77), fill: s._f })); });
  }
  /* 글자 윗변에서 편평한 구간을 찾는다 (viewBox 0..1000) */
  function tops(path) {
    var c = doc.createElement('canvas').getContext('2d'), P = new Path2D(path), out = [], x, on = -1;
    for (x = 0; x <= 1001; x++) { var hit = x <= 1000 && c.isPointInPath(P, x, 6, 'evenodd'); if (hit && on < 0) on = x; if (!hit && on >= 0) { if (x - on > 14) out.push([on, x]); on = -1; } }
    return out;
  }
  function watch(n, f) { f(); if (window.ResizeObserver) new ResizeObserver(f).observe(n); else addEventListener('resize', f); }

  function snow(host, before, o) {
    var cv = doc.createElement('canvas'), c = cv.getContext('2d'), W, H, F = [], live = true, t0 = 0;
    cv.className = 'hol-snow'; cv.setAttribute('aria-hidden', 'true'); host.insertBefore(cv, before || null);
    function size() {
      var d = Math.min(2, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.round(Math.min(150, 34 + W * H / 9000)); while (F.length < n) { var z = Math.pow(Math.random(), 1.7); F.push({ x: Math.random(), y: Math.random(), z: z, p: Math.random() * 6.3 }); } F.length = n; paint(0);
    }
    function paint(dt) {
      c.clearRect(0, 0, W, H); var b = o && o.beam && o.beam();
      for (var i = 0; i < F.length; i++) {
        var f = F[i]; f.p += dt * .8; f.y += dt * (16 + 46 * f.z) / H; f.x += dt * (Math.sin(f.p) * 9 + 5) / W; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } if (f.x > 1.02) f.x = -.02;
        var x = f.x * W, y = f.y * H, r = .9 + 2.3 * f.z, a = .38 + .5 * f.z, lit = 0;
        if (b && x > b.x && x < b.r) { var u = (x - b.x), v = y - b.y; if (v > -u * .5 && v < u * .54) lit = 1; }
        c.globalAlpha = lit ? 1 : a; c.fillStyle = lit ? '#fff0c9' : '#fff'; c.beginPath(); c.arc(x, y, lit ? r * 1.35 : r, 0, 6.3); c.fill();
      }
    }
    function loop(t) { if (!live) return; var dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; paint(dt); requestAnimationFrame(loop); }
    watch(host, size); if (still) return;
    requestAnimationFrame(loop);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !live) { live = true; t0 = performance.now(); requestAnimationFrame(loop); } else if (!v) live = false; }).observe(host);
  }

  function ribbon() { var r = doc.createElement('div'); r.className = 'hol-rib'; r.lang = 'en'; r.innerHTML = '<span>Happy Holidays</span>'; return r; }
  function hat(host, x, y, w) {
    var s = el('svg', { 'class': 'hol-hat', viewBox: '0 0 40 32', width: w, height: w * .8, 'aria-hidden': 'true' }); s.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
    s.innerHTML = '<path d="M5 24C7 11 15 3 24 4c7 1 11 7 12 14-4-3-7-4-9-3 2 3 4 6 5 9z" fill="#d81f2e"/><rect x="2" y="22" width="33" height="8" rx="4" fill="#fff"/><circle cx="36" cy="19" r="4" fill="#fff"/>'; host.appendChild(s);
  }
  function ticketCap(logo) {
    var tk = logo.querySelector('.logo__ticket'); if (!tk) return; logo.style.position = getComputedStyle(logo).position === 'static' ? 'relative' : '';
    var s = layer(logo);
    watch(logo, function () { var a = logo.getBoundingClientRect(), b = tk.getBoundingClientRect(), w = b.width; draw(s, [[b.left - a.left + w * .07, b.right - a.left - w * .07, b.top - a.top + 1.5, w * .19]]); });
  }

  function brandHat(br) {
    hat(br, 0, 0, 20);
    watch(br, function () { var fz = parseFloat(getComputedStyle(br).fontSize), v = br.querySelector('.hol-hat'); v.setAttribute('width', fz * .62); v.setAttribute('height', fz * .5); v.style.left = -fz * .1 + 'px'; v.style.top = -fz * .3 + 'px'; });
  }

  function init() {
    /* 작품 페이지 두 개: 첫 화면에 눈, 이름에 모자, BLANK 글자 위에 쌓인 눈, 아래에 리본 */
    var first = doc.querySelector('.bk .stage, .am .tri');
    if (first) {
      snow(first, first.lastElementChild); brandHat(doc.querySelector('.nav .brand')); first.parentNode.insertBefore(ribbon(), first.nextSibling);
      [['.wd--l', [[0, .38], [.576, .726]]], ['.wd--r', [[0, .116], [.329, .449], [.531, .662], [.836, .995]]]].forEach(function (q) {
        var w = first.querySelector(q[0]); if (!w) return; var s = layer(w);
        watch(w, function () { var a = w.offsetWidth; draw(s, q[1].map(function (e) { return [e[0] * a, e[1] * a, 1, Math.max(5, Math.min(20, a * .05))]; })); });
      });
    }
    var title = doc.querySelector('.hero h1#t'), stage = doc.querySelector('.hero__stage');
    /* 홈페이지(OTT) */
    if (doc.querySelector('.ott')) {
      var hr = doc.querySelector('.hero'), br = doc.querySelector('.nav .brand'), wd = hr.querySelector('.sc__n svg'), wl = layer(wd.parentNode), wt = tops(wd.querySelector('path').getAttribute('d'));
      var rw = doc.getElementById('blank'); snow(hr); rw.parentNode.insertBefore(ribbon(), rw.nextSibling); brandHat(br);
      watch(wd, function () { var w = wd.clientWidth || wd.getBoundingClientRect().width; draw(wl, wt.map(function (q) { return [q[0] * w / 1000, q[1] * w / 1000, 1, Math.max(9, Math.min(24, w * .03))]; })); });
    }
    /* 스튜디오 소개: 큰 이름에 눈과 모자 */
    var open = doc.querySelector('.open');
    if (open) {
      snow(open, open.querySelector('.name')); var w = open.querySelector('.name span'), cap = doc.createElement('div'); cap.className = 'hol-big'; open.insertBefore(cap, open.querySelector('.lab')); hat(cap, 0, 0, 40);
      watch(w, function () { var fz = parseFloat(getComputedStyle(w).fontSize), v = cap.firstChild; v.setAttribute('width', fz * .5); v.setAttribute('height', fz * .4); v.style.left = w.offsetLeft - fz * .02 + 'px'; v.style.top = w.offsetTop - fz * .16 + 'px'; });
      var go = function () { cap.style.transform = w.style.transform; cap.style.opacity = w.style.opacity || 1; }; addEventListener('scroll', function () { requestAnimationFrame(go); }, { passive: true });
    }
    if (title) {
      var hero = title.parentNode, box = hero.closest('.run') || hero; snow(hero, title); box.parentNode.insertBefore(ribbon(), box.nextSibling);
      var sv = title.querySelectorAll('svg'), l = layer(title), sets = [].map.call(sv, function (v) { return tops(v.querySelector('path').getAttribute('d')); });
      watch(title, function () { var a = title.getBoundingClientRect(), L = []; [].forEach.call(sv, function (v, i) { var b = v.getBoundingClientRect(); sets[i].forEach(function (q) { L.push([b.left - a.left + q[0] * b.width / 1000, b.left - a.left + q[1] * b.width / 1000, b.top - a.top + 2, Math.max(8, Math.min(13, b.width * .022))]); }); }); draw(l, L); });
    }
    if (stage) {
      snow(stage, stage.querySelector('.hero__copy')); var h = doc.querySelector('.hero'); h.parentNode.insertBefore(ribbon(), h.nextSibling);
      ticketCap(stage.querySelector('.logo'));
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
