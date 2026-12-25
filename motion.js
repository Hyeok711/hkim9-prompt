/* 배경 그림: 화면을 넘길 때만 움직이고, 손을 멈추면 부드럽게 멈춘다.
   한 샷을 잘게 나눈 그림 묶음(FRM1: 개수, 크기, [번호, 바이트]..., webp...)을 받아 캔버스에 그린다.
   묶음은 성긴 그림부터 들어 있어서 다 받기 전에도 움직인다. 자동 재생을 안 쓰니 저전력 모드에서도 같다. */
(function () {
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, KEEP = 26;
  function init() { if (window.fetch && window.createImageBitmap) [].forEach.call(document.querySelectorAll('[data-pack]'), one); }

  function one(el) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), N = 0, raw = {}, bmp = {}, busy = {}, jobs = 0, cur = 0, dir = 1, run = false, t0 = 0, seen = true, shown = '';
    var host = el.closest('.run') || el.parentNode, vw = innerWidth, vh = innerHeight;
    c.className = el.className; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s'; el.parentNode.replaceChild(c, el);

    /* 이 구역이 화면에 들어와서 나갈 때까지 그림 전체를 고르게 나눠 쓴다 */
    function want() {
      var b = host.getBoundingClientRect(), top = b.top + pageYOffset, s = Math.max(0, top - vh), e = top + b.height - vh * .12;
      return Math.max(0, Math.min(1, (pageYOffset - s) / (e - s))) * (N - 1);
    }
    function near(i) { for (var d = 0; d < N; d++) { if (bmp[i - d]) return i - d; if (bmp[i + d]) return i + d; } return -1; }
    function draw() {
      var i = Math.min(N - 1, Math.floor(cur)), f = cur - i, a = near(i), k; if (a < 0) return;
      k = a + '|' + (a === i && bmp[i + 1] ? f.toFixed(2) : 0); if (k === shown) return; shown = k;
      x.globalAlpha = 1; x.drawImage(bmp[a], 0, 0, c.width, c.height);
      if (a === i && f > .01 && bmp[i + 1]) { x.globalAlpha = f; x.drawImage(bmp[i + 1], 0, 0, c.width, c.height); }
      c.style.opacity = 1;
    }
    /* 지금 자리 둘레만 풀어 두고 먼 것은 버린다 */
    function feed() {
      if (!N || !seen) return; var i = Math.round(cur), k, list = [], d;
      for (d = 0; d < 16; d++) { list.push(i + d * dir); if (d && d < 7) list.push(i - d * dir); }
      var far = Object.keys(bmp); if (far.length > KEEP) far.sort(function (a, b) { return Math.abs(b - i) - Math.abs(a - i); }).slice(0, far.length - KEEP).forEach(function (q) { if (bmp[q].close) bmp[q].close(); delete bmp[q]; });
      if (near(i) < 0 || Math.abs(near(i) - i) > 16) { for (d = 0; d < N; d++) if (raw[i + d] || raw[i - d]) { list.unshift(raw[i + d] ? i + d : i - d); break; } }
      for (k = 0; k < list.length && jobs < 5; k++) open(list[k]);
    }
    function open(i) {
      if (!raw[i] || bmp[i] || busy[i]) return; busy[i] = 1; jobs++;
      createImageBitmap(raw[i]).then(function (m) { bmp[i] = m; }, function () { delete raw[i]; }).then(function () { delete busy[i]; jobs--; if (!run) draw(); feed(); });
    }
    function step(t) {
      var dt = Math.min(.05, (t - t0) / 1000 || .016), d = want() - cur; t0 = t; if (Math.abs(d) > .02) dir = d > 0 ? 1 : -1;
      if (Math.abs(d) < .02) { run = false; draw(); feed(); return; }
      cur += d * (1 - Math.exp(-dt / .2)); draw(); feed(); requestAnimationFrame(step);
    }
    function ask() { if (N && !run) { run = true; t0 = performance.now(); requestAnimationFrame(step); } }

    fetch(el.getAttribute('data-pack')).then(function (r) {
      if (!r.ok || !r.body) throw 0; var rd = r.body.getReader(), buf = new Uint8Array(65536), len = 0, tab = null, at = 0, off = 0;
      function grow(n) { if (buf.length < n) { var b = new Uint8Array(Math.max(n, tab ? tab.size : n * 2)); b.set(buf.subarray(0, len)); buf = b; } }
      function parse() {
        var v = new DataView(buf.buffer), n, k;
        if (!tab) {
          if (len < 16) return; n = v.getUint32(4, true); if (len < 16 + n * 8) return; tab = []; off = 16 + n * 8; tab.size = off;
          for (k = 0; k < n; k++) { tab.push([v.getUint32(16 + k * 8, true), v.getUint32(20 + k * 8, true)]); tab.size += tab[k][1]; }
          c.width = v.getUint32(8, true); c.height = v.getUint32(12, true); N = n; cur = still ? 0 : want();
        }
        while (at < tab.length && off + tab[at][1] <= len) { raw[tab[at][0]] = new Blob([buf.slice(off, off + tab[at][1])], { type: 'image/webp' }); off += tab[at][1]; at++; }
        feed();
      }
      (function next() { rd.read().then(function (q) { if (q.done) return; grow(len + q.value.length); buf.set(q.value, len); len += q.value.length; parse(); if (still && at) { rd.cancel(); return; } next(); }).catch(function () {}); })();
    }).catch(function () {});

    if (still) return;
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', function () { if (innerWidth !== vw) { vw = innerWidth; vh = innerHeight; ask(); } });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) {
      seen = e[e.length - 1].isIntersecting; if (seen) { feed(); ask(); return; }
      var i = near(Math.round(cur)); Object.keys(bmp).forEach(function (q) { if (+q !== i) { if (bmp[q].close) bmp[q].close(); delete bmp[q]; } });
    }, { rootMargin: '30% 0px' }).observe(host);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
