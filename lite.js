/* 휴대폰 화질. 기본은 원본(고화질). "화질" 단추로 절약(720p)을 고를 수 있고, 고른 값은 기억한다. PC는 늘 원본.
   영상을 새 판으로 바꾸면: 720p 판을 만들어 아래 표에 "원본 번호: 가벼운 번호"를 더한다. 표에 없으면 원본이 그대로 나온다. */
(function () {
  var MAP = {
    'ed9ebaa8-5364-4a4e-9935-9f856ed36257': 'c9fb7be7-dfaf-4661-b907-684861ae617f',
    '3e0b416c-6410-4468-b201-81e639fbb3af': '645ae8d4-b895-4aec-b1da-a8b36f946e17',
    'd055a3cd-2fae-4b25-b2ef-c1c353a44897': '5d7bbd79-ac95-47f9-adb3-d7888554d8c4',
    '323c47c0-a85f-4c9e-81ce-2dff2b6f57f7': '9fedeb33-99fe-4c9f-be3a-cc73b09c4d33',
    '74614f6f-682f-43c5-94e6-d6f0185c98ce': 'dd309cf7-4b7e-424d-a51b-a2997ad6ef9d',
    'de83ac3b-8d3a-4451-87e4-8974ceef1043': '2af00be0-c5e9-4077-adf0-9ed6f628ca13',
    '8d2d0528-3d47-4ffb-b6fe-fbafb3dd1fe5': '58172fa1-3c7a-44b9-8995-14d4cae4019d',
    /* 아래 여섯 줄은 12-31 이전 판. 되돌릴 때 쓴다 */
    'cb613d1d-fb38-4f10-8f4d-a787b558bf18': '69b6ed4a-5075-4141-920a-2e170cbe1901',
    '12ff026e-a1f2-4c30-b0b5-b419f202f2b6': '2c90fde7-6076-477c-8ccf-858c665736d7',
    '8d32e3a1-a8fb-4f7e-8283-4dfa0f5554c8': '5d1f2f0b-ef2d-42c8-b263-7642c53b710d',
    '71c2fa6a-64da-4176-8c30-ae8d04b931cb': 'a3372ae1-5667-4b98-813b-d75cf2029019',
    'dad28d61-bbfe-4f99-9794-ebd38f2923d1': '66036073-a072-4406-9a40-be55944c31c5',
    '10898578-aadf-45b5-9d57-ee36876fb341': 'c52fe3f2-481f-4386-9600-41337a792edb'
  };
  var D = document, phone = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches), q = '';
  try { q = localStorage.getItem('amz.q') || ''; } catch (e) {}
  function hi() { return q !== 'lo'; } /* 기본은 고화질(절약 꺼짐). 단추로 절약을 고른 사람만 720p */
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
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
