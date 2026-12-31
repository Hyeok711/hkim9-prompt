/* 휴대폰 화질. 휴대폰에서는 720p 가벼운 판을 틀어 데이터를 아낀다. "화질" 단추로 고화질(1080p)을 고를 수 있고, 고른 값은 기억한다. PC는 늘 원본.
   영상을 새 판으로 바꾸면: 720p 판을 만들어 아래 표에 "원본 번호: 가벼운 번호"를 더한다. 표에 없으면 원본이 그대로 나온다. */
(function () {
  var MAP = {
    'cb613d1d-fb38-4f10-8f4d-a787b558bf18': '69b6ed4a-5075-4141-920a-2e170cbe1901',
    '12ff026e-a1f2-4c30-b0b5-b419f202f2b6': '2c90fde7-6076-477c-8ccf-858c665736d7',
    '8d32e3a1-a8fb-4f7e-8283-4dfa0f5554c8': '5d1f2f0b-ef2d-42c8-b263-7642c53b710d',
    '71c2fa6a-64da-4176-8c30-ae8d04b931cb': 'a3372ae1-5667-4b98-813b-d75cf2029019',
    'dad28d61-bbfe-4f99-9794-ebd38f2923d1': '66036073-a072-4406-9a40-be55944c31c5',
    '10898578-aadf-45b5-9d57-ee36876fb341': 'c52fe3f2-481f-4386-9600-41337a792edb'
  };
  var D = document, phone = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches), q = '';
  try { q = localStorage.getItem('amz.q') || ''; } catch (e) {}
  var net = navigator.connection; /* 안드로이드 크롬만 Wi-Fi/LTE를 알려준다. 아이폰은 알 수 없어 절약이 기본 */
  function hi() { return q === 'hi' || (q !== 'lo' && !!net && !net.saveData && /^(wifi|ethernet)$/.test(net.type || '')); }
  window.amzQ = function (id) { return phone && !hi() && MAP[id] || id; };
  if (!phone) return;

  function init() {
    var pl = D.getElementById('pl'), v = pl && pl.querySelector('video'), foot = D.querySelector('.foot'), btns = [];
    function name() { return hi() ? '화질: 고화질' : '화질: 절약'; }
    function base() { /* 지금 플레이어에 걸린 영상의 원본 번호. 가벼운 판이 없는 영상이면 빈 값 */
      var m = /([0-9a-f-]{36})\.mp4/.exec(v && v.getAttribute('src') || ''), id = m ? m[1] : '';
      if (MAP[id]) return id;
      for (var k in MAP) if (MAP[k] === id) return k;
      return '';
    }
    function paint() { btns.forEach(function (b) { b.textContent = name(); b.setAttribute('aria-label', name() + ', 누르면 바뀜'); }); }
    function flip(e) {
      e.stopPropagation(); e.preventDefault();
      q = hi() ? 'lo' : 'hi'; try { localStorage.setItem('amz.q', q); } catch (er) {}
      paint();
      var id = base(); if (!id) return;
      var src = v.getAttribute('src'), to = src.replace(/[0-9a-f-]{36}(?=\.mp4)/, amzQ(id)), at = v.currentTime, was = v.paused;
      if (to === src) return;
      v.addEventListener('loadedmetadata', function () { try { v.currentTime = at; } catch (er) {} if (was) v.pause(); }, { once: true });
      v.src = to; var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    function make(css) { var b = D.createElement('button'); b.type = 'button'; b.style.cssText = css; b.addEventListener('click', flip); btns.push(b); return b; }
    if (foot) foot.appendChild(make('display:inline-block;padding:10px 0;margin-left:18px;font-size:12px;text-decoration:underline;text-underline-offset:3px;opacity:.75'));
    if (v) {
      var bar = pl.querySelector('.pl__bar');
      if (bar) {
        var b = make('flex:none;height:44px;padding:0 12px;border:1px solid rgba(255,255,255,.35);border-radius:6px;background:rgba(10,10,9,.72);color:#fff;font-weight:700;font-size:13px;white-space:nowrap');
        bar.appendChild(b);
        v.addEventListener('loadstart', function () { b.style.display = base() ? '' : 'none'; });
      }
    }
    paint();
    if (net && net.addEventListener) net.addEventListener('change', paint);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
