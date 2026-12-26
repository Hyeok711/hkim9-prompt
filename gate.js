/* 입장 비밀번호. 아홉 번째 방문까지는 그냥 열리고 열 번째부터 묻는다. 한 번 맞히면 그 브라우저는 다시 묻지 않는다.
   주소 끝에 #login 을 붙여 열면 방문 횟수와 상관없이 바로 물어, 내 기기를 미리 등록할 수 있다.
   새 방문: 탭을 새로 열었거나 30분 넘게 지나 다시 온 것. 새로고침과 페이지 이동은 세지 않는다.
   화면 앞만 가리는 문이다(저장소가 공개라 작정하면 지나갈 수 있다). 비밀번호는 지문(SHA-256)으로만 적는다.
   <head> 에서 바로 실행해야 화면이 비치지 않는다. */
(function () {
  var D = document, KEY = '45a764c36bb6b770ffeb6e1d4e78f1c0b9e6fa38dd2aa40850f7c094e478343a', ROOT = D.documentElement, n, now = Date.now();
  try {
    if (localStorage.getItem('amz.key') === KEY) return;
    n = +localStorage.getItem('amz.n') || 0;
    if (!sessionStorage.getItem('amz.in') || now - (+localStorage.getItem('amz.at') || 0) > 18e5) localStorage.setItem('amz.n', ++n);
    localStorage.setItem('amz.at', now); sessionStorage.setItem('amz.in', '1');
  } catch (e) { return; } /* 저장이 막힌 브라우저는 셀 수 없으니 그냥 연다 */
  if ((n < 10 && location.hash !== '#login') || !(window.crypto && crypto.subtle)) return;

  var css = D.createElement('style');
  css.textContent = 'html.gate,html.gate body{overflow:hidden;background:#000!important}html.gate body>:not(#gate){display:none!important}' +
    '#gate{position:fixed;inset:0;z-index:999;display:grid;place-content:center;justify-items:stretch;gap:14px;padding:24px;background:#000;color:#fff;text-align:center;font-family:Pretendard Variable,Pretendard,-apple-system,Apple SD Gothic Neo,Noto Sans KR,sans-serif;word-break:keep-all}' +
    '#gate b{font-size:22px;font-weight:800;letter-spacing:-.03em}#gate p{margin:0;min-height:1.5em;font-size:15px;color:#b8bcc4}' +
    '#gate input,#gate button{box-sizing:border-box;width:min(300px,80vw);height:56px;border-radius:8px;font:600 20px/1 inherit;font-family:inherit;text-align:center}' +
    '#gate input{border:1px solid #6b6b6b;background:#000;color:#fff}#gate button{border:0;background:#fff;color:#000;font-size:17px;cursor:pointer}';
  ROOT.appendChild(css); ROOT.classList.add('gate');

  /* 10번 틀릴 때마다 우리 방문 기록 서버에 남긴다. 보내는 것은 연 페이지와 틀린 횟수뿐 */
  var bad = 0;
  function miss() {
    try { bad = (+localStorage.getItem('amz.bad') || 0) + 1; localStorage.setItem('amz.bad', bad); } catch (e) { bad++; }
    if (bad % 10) return;
    var zero = '000000000000000000000000', page = (/\/(blank|amazing|studio)\//.exec(location.pathname) || ['', 'home'])[1];
    fetch('https://amazing-visit.higgsfield.app/api/hit', { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ e: 'bad', v: zero, s: zero, p: page, n: bad }) }).catch(function () {});
  }

  function build() {
    var f = D.createElement('form'); f.id = 'gate'; f.noValidate = true;
    f.innerHTML = '<b>Amazing Studio</b><p role="alert">비밀번호를 입력해 주세요</p><input type="password" inputmode="numeric" autocomplete="off" aria-label="비밀번호"><button>들어가기</button>';
    var i = f.querySelector('input'), say = f.querySelector('p');
    f.onsubmit = function (e) {
      e.preventDefault();
      crypto.subtle.digest('SHA-256', new TextEncoder().encode('amz:' + i.value.trim())).then(function (b) {
        var h = [].map.call(new Uint8Array(b), function (x) { return (x + 256).toString(16).slice(1); }).join('');
        if (h !== KEY) { miss(); say.textContent = '비밀번호가 맞지 않아요'; i.value = ''; i.focus(); return; }
        try { localStorage.setItem('amz.key', KEY); localStorage.removeItem('amz.bad'); } catch (er) {}
        f.remove(); ROOT.classList.remove('gate'); dispatchEvent(new Event('resize'));
      });
    };
    D.body.appendChild(f);
    /* 가려진 동안 소리가 나지 않게 */
    D.addEventListener('play', function (e) { if (ROOT.classList.contains('gate')) e.target.pause(); }, true);
  }
  if (D.body) build(); else D.addEventListener('DOMContentLoaded', build);
})();
