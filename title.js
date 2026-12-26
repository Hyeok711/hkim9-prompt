/* 어메이징 숏 제목 자막. 영상에는 글자를 찍지 않고 여기서 영상 위에 띄운다.
   편 번호와 제목은 페이지에 적힌 목록에서 읽으니, 순서를 바꾸면 자막도 저절로 바뀐다.
   홈: <script id="x"> 의 m(편)과 t(제목). amazing/: episode-data 의 no 와 title */
(function () {
  var D = document, V = D.querySelector('#pl video,.player__video'), X = D.getElementById('x') || D.getElementById('episode-data'), L = [], id = '', A = .95, B = 4.05, F = .75;
  if (!V || !X) return;
  try {
    X = JSON.parse(X.textContent);
    if (X.items) Object.keys(X.items).forEach(function (k) { var e = X.items[k]; if (e.s !== 'blank') L.push([e.v, e.m, e.t]); });
    else X.forEach(function (e) { L.push([e.src, e.no, e.title]); });
  } catch (e) { return; }
  var css = D.createElement('style'), box = D.createElement('div');
  css.textContent = '.vt{position:absolute;inset:0;display:grid;place-items:center;container-type:size;pointer-events:none}' +
    '.vt>div{position:relative;width:min(100cqw,56.2cqh);height:min(100cqh,177.9cqw);container-type:size;opacity:0;background:linear-gradient(#0000 40%,#0009 66%,#0007 80%,#0000)}' +
    '.vt p{position:absolute;left:6.6cqw;right:4cqw;top:58.1cqh;margin:0;color:#fff;text-align:left;text-shadow:0 .3cqw 1.6cqw #000c,0 0 .6cqw #0008}' +
    '.vt .lg{font-size:4.7cqw;color:#fff;vertical-align:middle}.vt .lg i{text-shadow:none}.vt small{display:inline-block;margin-left:2.6cqw;font:600 2cqw/1 Pretendard Variable,Pretendard,sans-serif;letter-spacing:.2em;opacity:.8;vertical-align:middle}' +
    '.vt em{display:flex;align-items:center;gap:2cqw;margin-top:2cqw;font:700 3.2cqw/1 Pretendard Variable,Pretendard,sans-serif;letter-spacing:.03em;color:#e3bf80}.vt em::before{content:"";width:7cqw;height:.45cqw;background:#cda869}' +
    '.vt b{display:block;margin-top:2.6cqw;font:500 10.6cqw/1.2 "Noto Serif KR","AppleMyungjo",serif;letter-spacing:-.05em;white-space:nowrap}';
  D.head.appendChild(css);
  box.className = 'vt'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div><p><span class="lg">어메이징<i>숏</i></span><small>AMAZING SHORT</small><em></em><b></b></p></div>';
  V.parentNode.insertBefore(box, V.nextSibling);
  var S = box.firstChild, em = box.querySelector('em'), b = box.querySelector('b'), q = 0;
  function pick() {
    var s = V.currentSrc || V.src, e = null; if (s === id) return; id = s;
    L.forEach(function (x) { if (s.indexOf(x[0]) >= 0) e = x; });
    box.hidden = !e; box.style.display = e ? '' : 'none'; if (!e) return;
    em.textContent = 'EP ' + ('0' + e[1]).slice(-2); b.textContent = e[2];
  }
  function draw() {
    q = 0; pick(); var t = V.currentTime, o = V.readyState < 2 ? 0 : Math.max(0, Math.min(1, (t - A) / F, (B + F - t) / F));
    S.style.opacity = o; if (!V.paused && t < B + F + .3) q = requestAnimationFrame(draw);
  }
  function go() { if (!q) q = requestAnimationFrame(draw); }
  ['playing', 'pause', 'seeked', 'loadstart', 'timeupdate', 'emptied'].forEach(function (n) { V.addEventListener(n, go); });
})();
