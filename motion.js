/* 배경 그림: 화면을 넘길 때만 움직이고, 손을 멈추면 같이 멈춘다. 연속 그림 한 장(6x6, 36장)을 캔버스에 넘겨 그린다. 자동 재생을 안 쓰니 저전력 모드에서도 같다. */
(function () {
  function init() { [].forEach.call(document.querySelectorAll('[data-frames]'), one); }
  function one(el) {
    var N = 36, im = new Image(), cuts = el.hasAttribute('data-cuts'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    im.onload = function () {
      var c = document.createElement('canvas'), x = c.getContext('2d'), w = im.naturalWidth / 6, h = im.naturalHeight / 6, cur = 0, run = false;
      c.width = w; c.height = h; c.className = el.className; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; el.parentNode.replaceChild(c, el);
      function put(i, a) { x.globalAlpha = a; x.drawImage(im, (i % 6) * w, Math.floor(i / 6) * h, w, h, 0, 0, w, h); }
      function draw() { var i = Math.min(N - 1, Math.floor(cur)), f = cur - i; put(i, 1); if (!cuts && f > .02 && i < N - 1) put(i + 1, f); }
      /* 이 그림이 화면에서 다 넘어갈 때까지 36장을 다 쓴다 */
      function want() { var b = c.parentNode.getBoundingClientRect(), top = b.top + pageYOffset, span = Math.min(top + b.height, innerHeight * 1.1); return Math.max(0, Math.min(N - 1, pageYOffset / span * (N - 1))); }
      function step() { var d = want() - cur; if (Math.abs(d) < .02) { run = false; return; } cur += d * .2; draw(); requestAnimationFrame(step); }
      function ask() { if (!run) { run = true; requestAnimationFrame(step); } }
      cur = still ? 0 : want(); draw(); if (still) return;
      addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    };
    im.src = el.getAttribute('data-frames');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
