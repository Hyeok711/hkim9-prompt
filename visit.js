/* 방문 기록. 처음 온 사람에게 먼저 묻고, 허용한 사람만 기록한다. 고르기 전과 거절한 뒤에는 번호도 만들지 않고 아무것도 보내지 않는다.
   허용하면 무작위 번호로 언제 들어와 얼마나 머물고 어떤 영상을 어디까지 봤는지 보낸다. 이름과 IP 주소는 남기지 않는다.
   내 기기 빼기: 사이트 주소 끝에 #me 를 붙여 한 번 연다. 한 번 더 열면 풀린다. */
(function () {
  var D = document, W = window, L = location, TO = 'https://amazing-visit.higgsfield.app/api/hit';
  if (navigator.webdriver) return;

  /* 저장이 막힌 브라우저에서는 창 이름에 번호를 적어 이 탭 안에서만 이어 쓴다 */
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage[v ? 'setItem' : 'removeItem'](k, v); } catch (e) {} return get(k) === v; }
  function rnd() {
    var a = new Uint8Array(12), i; try { crypto.getRandomValues(a); } catch (e) { for (i = 0; i < 12; i++) a[i] = Math.random() * 256; }
    return [].map.call(a, function (b) { return (b + 256).toString(16).slice(1); }).join('');
  }
  /* yes: '1' 허용, '0' 거절, '' 아직 안 고름 */
  var yes = get('amz.ok'), id = '', mine = get('amz.me'), view = rnd(), ref = D.referrer.split('/')[2] || '', tag = '';
  if (!yes && /^amz\.0?$/.test(W.name)) yes = '0';
  function number() {
    id = get('amz.v') || W.name.replace('amz.', '');
    if (!/^[0-9a-f]{24}$/.test(id)) id = rnd();
    if (!put('amz.v', id)) W.name = 'amz.' + id;
  }
  if (!yes && /^amz\.[0-9a-f]{24}$/.test(W.name)) yes = '1';
  try { tag = decodeURIComponent((/[?&]from=([^&]*)/.exec(L.search) || ['', ''])[1].replace(/\+/g, ' ')); } catch (e) {}

  var on = false, stay = 0, t0 = 0, timer = 0, C, P;
  function post(m) {
    m.v = id; m = JSON.stringify(m);
    try { if ('keepalive' in Request.prototype) { fetch(TO, { method: 'POST', body: m, keepalive: true, credentials: 'omit', priority: 'low' }).catch(function () {}); return; } } catch (e) {}
    try { navigator.sendBeacon(TO, m); } catch (e) {}
  }
  function send(kind) {
    var n = Date.now(), m; if (on) stay += Math.max(0, Math.min(n - t0, 30000)); t0 = n; /* 더 벌어졌으면 기기가 잠들어 있던 시간 */
    m = { e: kind, s: view, p: (/\/(blank|amazing|studio)\//.exec(L.pathname) || ['', 'home'])[1], r: ref, f: tag, c: C, t: navigator.maxTouchPoints > 1 ? 1 : 0, d: Math.round(stay / 1000) };
    if (P) { m.ep = P.n; m.q = Math.round(P.q); m.l = Math.round(P.l); P.s = P.q; }
    post(m);
  }
  /* 나라, 시도, 도시 이름만 받아 온다(클라우드플레어가 회선으로 어림한 곳) */
  function place() {
    try { fetch('https://workers.cloudflare.com/cf.json', { credentials: 'omit', priority: 'low' }).then(function (r) { return r.json(); }).then(function (c) { C = [c.country, c.regionCode, c.region, c.city]; if (on) send('on'); }).catch(function () {}); } catch (e) {}
  }

  /* 화면에 보일 때만 센다. 보는 동안 15초마다 한 번 */
  function show() {
    if (on || yes !== '1' || mine || D.visibilityState === 'hidden') return;
    if (!id) number();
    if (t0) send('on'); else { send('in'); place(); }
    on = true; timer = setInterval(send, 15000, 'on');
  }
  function hide() { if (on) { clearInterval(timer); send('out'); on = false; } }
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') hide(); else show(); });
  W.addEventListener('pagehide', hide); W.addEventListener('pageshow', show);

  /* 영상: 플레이어 이름표에서 "BLANK 1화"나 "야간 자율학습"을 읽고, 2초 넘게 이어서 본 곳까지만 본 것으로 친다 */
  var V = D.querySelector('#pl video,.player__video'), last = 0, run = 0;
  function title() {
    var t = D.getElementById('plt') || D.getElementById('player-title'), s = t && t.querySelector('span'); s = s ? s.textContent : '';
    return /화$/.test(s) ? 'BLANK ' + s.replace('BLANK ', '') : t ? t.textContent.slice(s.length) : '';
  }
  function tell(now) { if (on && P && (now || P.q > P.s)) send('on'); }
  if (V) {
    V.addEventListener('playing', function () {
      var n = title(); last = V.currentTime; run = 0; if (!n || P && P.n === n) return;
      tell(); P = { n: n, q: 0, l: V.duration || 0, s: 0 }; tell(1);
    });
    V.addEventListener('timeupdate', function () {
      var t = V.currentTime, g = t - last; last = t; if (!P) return;
      if (g > 0 && g < 2) { run += g; if (run > 2 && t > P.q) { P.q = t; P.l = V.duration || P.l; } } else if (g) run = 0;
    });
    V.addEventListener('pause', function () { tell(); });
    V.addEventListener('ended', function () { if (P) { P.q = P.l; tell(); } });
  }

  function me() {
    if (L.hash !== '#me') return; var to = mine ? '' : '1', ok = put('amz.me', to), b = D.createElement('p');
    try { history.replaceState(history.state, '', L.pathname + L.search); } catch (e) {}
    if (ok) { if (to) { hide(); shut(); } mine = to; if (yes === '1') { if (!id) number(); post({ e: 'me', on: to ? 1 : 0 }); } }
    b.setAttribute('role', 'status');
    b.textContent = !ok ? '저장이 막힌 브라우저라 표시하지 못했어요.' : to ? '내 기기로 표시했어요. 방문 숫자에서 빠져요.' : '내 기기 표시를 풀었어요. 다시 숫자에 들어가요.';
    b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:99;max-width:440px;margin:0 auto;padding:14px 18px;border-radius:6px;background:#fff;color:#000;font-weight:600;font-size:16px;line-height:1.5;text-align:center';
    D.body.appendChild(b); setTimeout(function () { b.remove(); }, 7000); show(); if (!mine && !yes) ask();
  }

  /* 허용 창. 화면을 막지 않고 아래에 뜬다. 허용과 거절은 같은 크기. 영상 화면(z-index 60)보다 아래에 있다 */
  var box = null;
  function shut() { if (box) { box.remove(); box = null; } }
  function pick(v) {
    if (!put('amz.ok', v) && v === '0') W.name = 'amz.0';
    if (v === '0') { if (on) { clearInterval(timer); on = false; } put('amz.v', ''); id = ''; }
    else if (yes !== '1') { P = null; t0 = 0; stay = 0; view = rnd(); if (W.name === 'amz.0') W.name = ''; }
    yes = v; shut(); show();
  }
  function ask(again) {
    if (box) return;
    var css = D.createElement('style');
    css.textContent = '.vask{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:45;max-width:420px;margin:0 auto;padding:18px;border-radius:12px;background:#16181d;color:#fff;border:1px solid rgba(255,255,255,.18);font:400 14px/1.55 Pretendard Variable,Pretendard,-apple-system,Apple SD Gothic Neo,Noto Sans KR,sans-serif;letter-spacing:-.01em;word-break:keep-all;text-align:left}.vask b{display:block;font-size:16px;font-weight:700}.vask p{margin:6px 0 0;color:#cfd2d8}.vask a{color:#fff;text-decoration:underline;text-underline-offset:3px}.vask div{display:flex;gap:8px;margin-top:14px}.vask button{flex:1;min-height:46px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:none;color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer}.vask button+button{background:#fff;color:#000;border-color:#fff}.vask button:focus-visible,.vask a:focus-visible{outline:2px solid #ffd27a;outline-offset:2px}@media(min-width:900px){.vask{left:auto;right:24px;bottom:24px;width:400px}}@media print{.vask{display:none}}';
    box = D.createElement('section'); box.className = 'vask'; box.setAttribute('aria-label', '방문 기록 허용');
    box.innerHTML = '<b>방문 기록을 남겨도 될까요?</b><p>몇 명이 어떤 영상을 봤는지 세는 데만 씁니다. 대략의 지역과 기기 종류를 남기고, 이름과 IP 주소는 저장하지 않습니다. <a href="https://amazing-visit.higgsfield.app/" target="_blank" rel="noopener">자세히</a></p><div><button type="button">거절</button><button type="button">허용</button></div>';
    box.appendChild(css); var B = box.querySelectorAll('button');
    B[0].onclick = function () { pick('0'); }; B[1].onclick = function () { pick('1'); };
    D.body.appendChild(box); if (again) B[0].focus();
  }
  /* 맨 아래 "방문 기록 설정"에서 언제든 다시 고른다 */
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-visit]'); if (a) { e.preventDefault(); ask(true); } });

  W.addEventListener('hashchange', me); me(); show(); if (!yes && !mine) ask();
})();
