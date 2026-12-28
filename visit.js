/* 방문 기록. 언제 들어와 얼마나 머물고 어떤 영상을 어디까지 봤는지 보낸다. 이름과 IP 주소는 남기지 않는다.
   허용한 사람: 브라우저에 무작위 번호를 저장해 다시 와도 같은 사람으로 센다.
   아직 동의하지 않은 사람: 익명. 번호를 저장하지 않고 페이지를 여는 동안만 쓴다.
   맨 아래 "쿠키 설정"에서 "수집 안 함"을 고른 사람: 아무것도 보내지 않는다.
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
  /* yes: '1' 동의, '0' 수집 안 함, '' 아직 안 고름 */
  var yes = get('amz.ok'), moved = D.referrer.indexOf(L.origin + '/hkim9-prompt/') === 0, id = '', mine = get('amz.me'), view = rnd(), ref = D.referrer.split('/')[2] || '', tag = '';
  if (!yes && /^amz\.0?$/.test(W.name)) yes = '0';
  function number() {
    id = get('amz.v') || W.name.replace('amz.', '');
    if (!/^[0-9a-f]{24}$/.test(id)) id = rnd();
    if (!put('amz.v', id)) W.name = 'amz.' + id;
  }
  if (!yes && /^amz\.[0-9a-f]{24}$/.test(W.name)) yes = '1';
  /* 익명은 사이트 안에서 옮겨 다니거나 새로고침한 것을 새 방문으로 세지 않게 표시만 한다 */
  try { if (/^(reload|back_forward)$/.test(performance.getEntriesByType('navigation')[0].type)) moved = true; } catch (e) {}
  try { if (sessionStorage.getItem('amz.back')) { sessionStorage.removeItem('amz.back'); moved = false; } } catch (e) {}
  try { tag = decodeURIComponent((/[?&]from=([^&]*)/.exec(L.search) || ['', ''])[1].replace(/\+/g, ' ')); } catch (e) {}

  var on = false, seen = [], stay = 0, t0 = 0, timer = 0, C, P;
  function post(m) {
    m.v = id; m.a = yes === '1' ? 0 : moved ? 2 : 1; m = JSON.stringify(m);
    try { if ('keepalive' in Request.prototype) { fetch(TO, { method: 'POST', body: m, keepalive: true, credentials: 'omit', priority: 'low' }).catch(function () {}); return; } } catch (e) {}
    try { navigator.sendBeacon(TO, m); } catch (e) {}
  }
  function send(kind) {
    var n = Date.now(), m; if (on) stay += Math.max(0, Math.min(n - t0, 30000)); t0 = n; /* 더 벌어졌으면 기기가 잠들어 있던 시간 */
    m = { e: kind, s: view, p: (/\/(blank|amazing|studio)\//.exec(L.pathname) || ['', 'home'])[1], r: ref, f: tag, c: C, t: navigator.maxTouchPoints > 1 ? 1 : 0, d: Math.round(stay / 1000) };
    if (P) { m.ep = P.n; m.q = Math.round(P.q); m.l = Math.round(P.l); P.s = P.q; }
    if (seen.length) m.o = seen.join(',');
    post(m);
  }
  /* 나라, 시도, 도시 이름과 우편번호(서울의 구를 어림하는 데 씀), 네트워크 이름(자동 접속을 가려내는 데 씀)을 받아 온다(클라우드플레어가 회선으로 어림한 곳) */
  function place() {
    try { fetch('https://workers.cloudflare.com/cf.json', { credentials: 'omit', priority: 'low' }).then(function (r) { return r.json(); }).then(function (c) { C = [c.country, c.regionCode, c.region, c.city, c.postalCode, c.asOrganization]; if (on) send('on'); }).catch(function () {}); } catch (e) {}
  }

  /* 화면에 보일 때만 센다. 보는 동안 15초마다 한 번 */
  function show() {
    if (on || mine || yes === '0' || D.visibilityState === 'hidden') return;
    if (!id) { if (yes === '1') number(); else id = rnd(); }
    if (t0) send('on'); else { send('in'); place(); }
    on = true; timer = setInterval(send, 15000, 'on');
  }
  function hide() { if (on) { clearInterval(timer); send('out'); on = false; } }
  /* 1분 넘게 닫아 두었다가 다시 켜면 새로 불러온다. 영상이나 노래가 나오는 중이면 그대로 둔다.
     30분이 지났으면 새 방문이므로, 새로고침이어도 새 방문으로 세도록 표시해 둔다 */
  var away = 0;
  function playing() { return [W.amzSong].concat([].slice.call(D.querySelectorAll('video,audio'))).some(function (m) { return m && !m.paused && !m.muted; }); }
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState === 'hidden') { away = Date.now(); hide(); return; }
    var gone = away ? Date.now() - away : 0; away = 0;
    if (gone > 6e4 && !playing()) { if (gone > 18e5) try { sessionStorage.setItem('amz.back', '1'); } catch (e) {} L.reload(); return; }
    show();
  });
  W.addEventListener('pagehide', hide); W.addEventListener('pageshow', show);

  /* 영상과 노래: 2초 넘게 이어서 재생한 곳까지만 본(들은) 것으로 친다. 노래는 이름 앞에 ♪ 를 붙여 보낸다 */
  function title() {
    var t = D.getElementById('plt') || D.getElementById('player-title'), s = t && t.querySelector('span'); s = s ? s.textContent : '';
    return /화$/.test(s) ? 'BLANK ' + s.replace('BLANK ', '') : t ? t.textContent.slice(s.length) : '';
  }
  /* 화면을 꺼 두고 노래를 듣는 중에도, 멈추거나 다음 곡으로 넘어가면 알린다 */
  function tell(now) { if (P && (on || t0 && !mine && yes !== '0') && (now || P.q > P.s)) send('on'); }
  function watch(M, name) {
    if (!M) return; var last = 0, run = 0;
    M.addEventListener('playing', function () {
      var n = name(); last = M.currentTime; run = 0; if (!n) return;
      if (P && P.n === n) { P.m = M; return; }
      tell(); P = { n: n, m: M, q: 0, l: M.duration || 0, s: 0 }; tell(1);
    });
    M.addEventListener('timeupdate', function () {
      var t = M.currentTime, g = t - last; last = t; if (!P || P.m !== M || name() !== P.n) return;
      if (g > 0 && g < 2) { run += g; if (run > 2 && t > P.q) { P.q = t; P.l = M.duration || P.l; } } else if (g) run = 0;
    });
    M.addEventListener('pause', function () { tell(); });
    M.addEventListener('ended', function () { if (P && P.m === M) { P.q = P.l; tell(); } });
  }
  watch(D.querySelector('#pl video,.player__video'), title);
  var song = W.amzSong; watch(song, function () { return song.dataset.title ? '♪ ' + song.dataset.title : ''; });

  /* 홈의 상세 창: 어떤 작품을 열어 봤는지("BLANK 4화", "야간 자율학습"). 주소로 바로 들어온 것도 센다 */
  var sh = D.getElementById('sh');
  function opened() {
    if (!sh || sh.hidden || yes === '0') return;
    var k = sh.querySelector('.sh__k'), h = D.getElementById('sht'), n = k && /^BLANK /.test(k.textContent) ? k.textContent : h && h.textContent;
    if (n && seen.indexOf(n) < 0 && seen.length < 12) { seen.push(n); if (on) send('on'); }
  }
  if (sh && W.MutationObserver) { new MutationObserver(opened).observe(sh, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true }); opened(); }

  function me() {
    if (L.hash !== '#me') return; var to = mine ? '' : '1', ok = put('amz.me', to), b = D.createElement('p');
    try { history.replaceState(history.state, '', L.pathname + L.search); } catch (e) {}
    if (ok) { if (to) hide(); mine = to; if (!id && yes === '1') number(); if (id) { post({ e: 'me', on: to ? 1 : 0 }); } }
    b.setAttribute('role', 'status');
    b.textContent = !ok ? '저장이 막힌 브라우저라 표시하지 못했어요.' : to ? '내 기기로 표시했어요. 방문 숫자에서 빠져요.' : '내 기기 표시를 풀었어요. 다시 숫자에 들어가요.';
    b.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(72px + env(safe-area-inset-top));z-index:99;max-width:440px;margin:0 auto;padding:14px 18px;border-radius:6px;background:#fff;color:#000;font-weight:600;font-size:16px;line-height:1.5;text-align:center';
    D.body.appendChild(b); setTimeout(function () { b.remove(); }, 7000); show();
  }

  /* 허용 창. 화면을 막지 않고 아래에 뜬다. 허용과 거절은 같은 크기. 영상 화면(z-index 60)보다 아래에 있다 */
  var box = null;
  function shut() { if (box) { box.remove(); box = null; } }
  function pick(v) {
    if (!put('amz.ok', v) && v === '0') W.name = 'amz.0';
    if (v === '0') {
      hide(); id = ''; view = rnd(); t0 = stay = 0; P = null; seen = []; moved = true; /* 저장한 번호를 지우고 더 보내지 않는다 */
      put('amz.v', ''); if (W.name !== 'amz.0') W.name = W.name.replace(/^amz\..*/, '');
    } else if (yes !== '1') { if (/^amz\./.test(W.name)) W.name = ''; if (id && !get('amz.v') && !put('amz.v', id)) W.name = 'amz.' + id; } /* 지금 보던 방문을 그대로 잇는다 */
    yes = v; shut(); if (on) send('on'); else show();
  }
  function ask(again) {
    if (box) return;
    var css = D.createElement('style');
    css.textContent = '.vask{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:45;max-width:420px;margin:0 auto;padding:18px;border-radius:12px;background:#16181d;color:#fff;border:1px solid rgba(255,255,255,.18);font:400 14px/1.55 Pretendard Variable,Pretendard,-apple-system,Apple SD Gothic Neo,Noto Sans KR,sans-serif;letter-spacing:-.01em;word-break:keep-all;text-align:left}.vask b{display:block;font-size:16px;font-weight:700}.vask p{margin:6px 0 0;color:#cfd2d8}.vask a{color:#fff;text-decoration:underline;text-underline-offset:3px}.vask div{display:flex;gap:8px;margin-top:14px}.vask button{flex:1;min-height:46px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:none;color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer}.vask button+button{background:#fff;color:#000;border-color:#fff}.vask button:focus-visible,.vask a:focus-visible{outline:2px solid #ffd27a;outline-offset:2px}@media(min-width:900px){.vask{left:auto;right:24px;bottom:24px;width:400px}}@media print{.vask{display:none}}';
    box = D.createElement('section'); box.className = 'vask'; box.setAttribute('aria-label', '쿠키 및 이용 정보 수집 동의');
    box.innerHTML = '<b>쿠키 및 이용 정보 수집 동의</b><p>이 사이트는 서비스 개선과 방문 통계 확인을 위해 쿠키를 사용하고 이용 정보를 수집합니다. <a href="https://amazing-visit.higgsfield.app/" target="_blank" rel="noopener">자세히 보기</a></p><div><button type="button">' + (again ? '수집 안 함' : '닫기') + '</button><button type="button">동의</button></div>';
    box.appendChild(css); var B = box.querySelectorAll('button');
    B[0].onclick = again ? function () { pick('0'); } : shut; B[1].onclick = function () { pick('1'); };
    D.body.appendChild(box); if (again) B[0].focus();
  }
  /* 맨 아래 "방문 기록 설정"에서 언제든 다시 고른다 */
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-visit]'); if (a) { e.preventDefault(); ask(true); } });

  /* 몇 번째 방문인지 센다. 새 방문: 탭을 새로 열었거나 30분 넘게 지나 다시 온 것(gate.js 와 같은 기준) */
  function count() {
    var n = +get('amz.c') || Math.max((+get('amz.n') || 0) - 1, 0), now = Date.now(), here = '';
    try { here = sessionStorage.getItem('amz.cs'); sessionStorage.setItem('amz.cs', '1'); } catch (e) {}
    if (!here || now - (+get('amz.ct') || 0) > 18e5) put('amz.c', String(++n));
    put('amz.ct', String(now));
    return n;
  }

  /* 허용 창은 다섯 번째 방문부터 띄운다. 내 기기로 표시한 곳에도 창은 보인다. 기록만 안 한다 */
  W.addEventListener('hashchange', me); me(); show(); if (count() >= 5 && !yes) ask();
})();
