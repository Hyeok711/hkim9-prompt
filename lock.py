#!/usr/bin/env python3
"""페이지 잠금. 저장소의 네 페이지는 암호화돼 있다. 고치려면:
  AMZ_PW='비밀번호' python3 lock.py unlock  → 고친다 →  AMZ_PW='비밀번호' python3 lock.py lock  → 커밋
비밀번호는 저장소, 파일, 문서에 적지 않는다(감독님께 묻는다). 평문 상태로 커밋하지 않는다.
필요: pip install cryptography"""
import base64, hashlib, os, pathlib, re, sys, unicodedata
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

PAGES = ['index.html', 'blank/index.html', 'amazing/index.html', 'studio/index.html']
SALT, ROUNDS, MARK = b'amazing-studio-lock-1', 600000, '<!--amz-lock-->'

SHELL = r'''<!DOCTYPE html>
__MARK__
<!-- 잠긴 페이지입니다. 직접 고치지 말고 저장소 맨 위의 lock.py 설명대로 풀어서 고치세요. -->
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noai,noimageai">
__HEAD__
<style>html,body{margin:0;background:#000;color:#fff;font-family:-apple-system,Apple SD Gothic Neo,Noto Sans KR,sans-serif;word-break:keep-all}
form{position:fixed;inset:0;display:none;place-content:center;gap:14px;padding:24px;text-align:center}
b{font-size:22px}p{margin:0;min-height:1.5em;font-size:15px;color:#b8bcc4}
input,button{box-sizing:border-box;width:min(320px,84vw);height:56px;border-radius:8px;font:600 18px inherit;text-align:center}
input{border:1px solid #6b6b6b;background:#000;color:#fff}button{border:0;background:#fff;color:#000}</style>
</head>
<body>
<form id="f"><b>Amazing Studio</b><p role="alert">비밀번호를 입력해 주세요</p><input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="비밀번호"><button>들어가기</button></form>
<script type="text/plain" id="box">__BOX__</script>
<script>
(function () {
  var D = document, f = D.getElementById('f'), i = f.querySelector('input'), say = f.querySelector('p');
  function bytes(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  var all = bytes(D.getElementById('box').textContent);
  function open_(raw) {
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (k) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, k, all.slice(12));
    }).then(function (b) { return new TextDecoder().decode(b); });
  }
  /* 열쇠는 이번 접속 동안만 둔다. 1분 넘게 떠나 있다가 돌아오면 새로 불러와 다시 묻는다(영상이나 노래가 나오는 중은 제외).
     내 기기(#me 로 표시한 곳)만 기억해 두고 다시 묻지 않는다 */
  function mine() { try { return localStorage.getItem('amz.me') === '1'; } catch (e) { return false; } }
  function playing() { return [window.amzSong].concat([].slice.call(document.querySelectorAll('video,audio'))).some(function (m) { return m && !m.paused && !m.muted; }); }
  function stale() { return Date.now() - (+sessionStorage.getItem('amz.kt') || 0) > 60000; }
  function forget() { try { sessionStorage.removeItem('amz.k2'); sessionStorage.removeItem('amz.kt'); if (!mine()) localStorage.removeItem('amz.k2'); } catch (e) {} }
  var timer = 0;
  function tick() {
    try {
      var k = sessionStorage.getItem('amz.k2'); if (!k) return;
      if (mine()) localStorage.setItem('amz.k2', k);
      else if (stale() && !playing()) { clearInterval(timer); forget(); location.reload(); return; }
      if (document.visibilityState === 'visible' || playing()) sessionStorage.setItem('amz.kt', Date.now());
    } catch (e) {}
  }
  function show(html) { setTimeout(function () { D.open(); D.write(html); D.close(); timer = setInterval(tick, 1000); }, 0); }
  function ask() { f.style.display = 'grid'; }
  function miss() {
    var n; try { n = (+localStorage.getItem('amz.bad') || 0) + 1; localStorage.setItem('amz.bad', n); } catch (e) { return; }
    if (n % 10) return;
    var z = '000000000000000000000000';
    fetch('https://amazing-visit.higgsfield.app/api/hit', { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ e: 'bad', v: z, s: z, p: (/\/(blank|amazing|studio)\//.exec(location.pathname) || ['', 'home'])[1], n: n }) }).catch(function () {});
  }
  f.onsubmit = function (e) {
    e.preventDefault(); say.textContent = '확인 중…';
    var pw = new TextEncoder().encode(i.value.normalize('NFC').replace(/\s+/g, '')), raw;
    crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('__SALT__'), iterations: __ROUNDS__ }, k, 256);
    }).then(function (b) { raw = new Uint8Array(b); return open_(raw); }).then(function (html) {
      try { var s = btoa(String.fromCharCode.apply(null, raw)); sessionStorage.setItem('amz.k2', s); sessionStorage.setItem('amz.kt', Date.now()); if (mine()) localStorage.setItem('amz.k2', s); localStorage.removeItem('amz.bad'); } catch (er) {}
      show(html);
    }).catch(function () { miss(); say.textContent = '비밀번호가 맞지 않아요'; i.value = ''; });
  };
  function start() {
    var k = ''; try { if (!mine() && stale()) forget(); k = (mine() && localStorage.getItem('amz.k2')) || sessionStorage.getItem('amz.k2') || ''; if (k) { sessionStorage.setItem('amz.k2', k); sessionStorage.setItem('amz.kt', Date.now()); } } catch (e) {}
    if (!window.crypto || !crypto.subtle) { say.textContent = '이 브라우저에서는 열 수 없어요'; return ask(); }
    if (k) open_(bytes(k)).then(show).catch(function () { forget(); ask(); }); else ask();
  }
  if (D.readyState === 'complete') start(); else addEventListener('load', start);
})();
</script>
</body>
</html>
'''

def key():
    pw = os.environ.get('AMZ_PW', '')
    if not pw: sys.exit('AMZ_PW 가 비어 있음')
    pw = re.sub(r'\s+', '', unicodedata.normalize('NFC', pw))
    return hashlib.pbkdf2_hmac('sha256', pw.encode(), SALT, ROUNDS)

def main(mode):
    k, root = key(), pathlib.Path(__file__).parent
    for name in PAGES:
        p = root / name; s = p.read_text(); locked = MARK in s[:200]
        if mode == 'lock':
            if locked: continue
            head = [m for m in re.findall(r'^(?:<title>.*?</title>|<meta [^>]*>|<link rel="(?:icon|manifest|apple-touch-icon)"[^>]*>)$', s, re.M)
                    if not re.search(r'charset|name="viewport"|claude:search|name="robots"', m)]
            iv = os.urandom(12)
            box = base64.b64encode(iv + AESGCM(k).encrypt(iv, s.encode(), None)).decode()
            out = SHELL.replace('__MARK__', MARK).replace('__HEAD__', '\n'.join(head)).replace('__SALT__', SALT.decode()).replace('__ROUNDS__', str(ROUNDS)).replace('__BOX__', box)
        else:
            if not locked: continue
            b = base64.b64decode(re.search(r'id="box">([^<]*)<', s).group(1))
            out = AESGCM(k).decrypt(b[:12], b[12:], None).decode()
        p.write_text(out); print(mode, name)

main(sys.argv[1])
