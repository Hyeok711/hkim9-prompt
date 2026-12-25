/* 배경 영상: 아이폰 저전력 모드처럼 자동 재생이 막히면 재생 버튼 대신 연속 그림(8x8, 64장)을 움직인다. 화면을 넘기면 빨라진다. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'video[data-frames]::-webkit-media-controls,video[data-frames]::-webkit-media-controls-start-playback-button,video[data-frames]::-webkit-media-controls-overlay-play-button{display:none!important;-webkit-appearance:none;opacity:0}video[data-frames]{pointer-events:none}video[data-frames].wait{visibility:hidden}';
  document.head.appendChild(st);
  function init() { [].forEach.call(document.querySelectorAll('video[data-frames]'), one); }
  function one(v) {
    var still = matchMedia('(prefers-reduced-motion:reduce)').matches, done = false;
    v.muted = true; v.classList.add('wait');
    v.addEventListener('playing', function () { if (!done) v.classList.remove('wait'); });
    if (still) return;
    var r; try { r = v.play(); } catch (e) { frames(); return; }
    if (r && r.catch) r.catch(function (e) { if (e && e.name === 'NotAllowedError') frames(); });
    setTimeout(function () { if (v.paused) frames(); }, 1500);
    function frames() {
      if (done) return; done = true; var im = new Image();
      im.onload = function () {
        var c = document.createElement('canvas'), x = c.getContext('2d'), w = im.naturalWidth / 8, h = im.naturalHeight / 8, p = 0, last = 0, sy = pageYOffset, push = 0, seen = true;
        c.width = w * 2; c.height = h * 2; c.className = v.className.replace('wait', ''); c.setAttribute('aria-hidden', 'true');
        c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; x.imageSmoothingQuality = 'high'; v.parentNode.replaceChild(c, v); v.removeAttribute('src');
        function put(i, a) { i = ((i % 64) + 64) % 64; x.globalAlpha = a; x.drawImage(im, (i % 8) * w, (i >> 3) * h, w, h, 0, 0, c.width, c.height); }
        function tick(t) {
          requestAnimationFrame(tick); if (t - last < 40) return; var d = Math.min(.12, (t - last) / 1000 || 0); last = t; if (!seen) return;
          push *= Math.pow(.02, d); p += d * 8 + push * d * 60; var i = Math.floor(p), f = p - i; put(i, 1); if (!(v.dataset.cuts)) put(i + 1, f);
        }
        addEventListener('scroll', function () { var y = pageYOffset; push = Math.max(-1.2, Math.min(1.2, push + (y - sy) / 220)); sy = y; }, { passive: true });
        if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(c);
        requestAnimationFrame(tick);
      };
      im.src = v.getAttribute('data-frames');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
