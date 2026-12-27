/* 지금 나오는 것: 자동차 화면(카플레이), 잠금 화면, 이어폰에 노래 제목과 부른 사람, 그림을 보낸다. 이전·다음 곡 단추도 된다.
   제목은 페이지에 적힌 노래 목록에서 읽는다. 그림은 assets/song/<노래 번호 앞 8자리>.jpg, 없으면 사이트 아이콘 */
(function () {
  var M = navigator.mediaSession, D = document, A = window.amzSong, V = D.querySelector('#pl video,.player__video');
  if (!M || !window.MediaMetadata) return;
  var ROOT = D.currentScript.src.replace(/now\.js.*$/, ''), L = [], own = null;
  var home = [].slice.call(D.querySelectorAll('.so button')), rows = [].slice.call(D.querySelectorAll('.song__b[data-a]')), B = home.length ? home : rows;
  try { if (home.length) L = JSON.parse(D.getElementById('x').textContent).songs.map(function (s) { return [s.a, s.t, s.c.replace(/^작사 작곡\s*/, '')]; }); } catch (e) {}
  if (!L.length) L = rows.map(function (r) {
    var b = r.querySelector('b'), s = b.querySelector('small'), t = b.firstChild.textContent.trim();
    return [r.getAttribute('data-a'), t + (s ? ' (' + s.textContent + ')' : ''), r.querySelector('em').textContent];
  });
  function at() { for (var i = 0; i < L.length; i++) if (A && A.src.indexOf(L[i][0]) >= 0) return i; return -1; }
  function set(t, a, al, img) { M.metadata = new MediaMetadata({ title: t, artist: a, album: al, artwork: [{ src: img, sizes: '512x512', type: /png$/.test(img) ? 'image/png' : 'image/jpeg' }] }); }
  function on(k, f) { try { M.setActionHandler(k, f); } catch (e) {} }
  function pos(m) { try { if (m.duration && isFinite(m.duration)) M.setPositionState({ duration: m.duration, playbackRate: m.playbackRate || 1, position: Math.min(m.currentTime, m.duration) }); } catch (e) {} }
  function hands(m) {
    on('play', function () { m.play(); }); on('pause', function () { m.pause(); });
    on('seekto', function (e) { if (e.seekTime != null) { m.currentTime = e.seekTime; pos(m); } });
  }
  function song() {
    var i = at(), s = L[i]; if (!s) return; own = A;
    var img = ROOT + 'assets/song/' + s[0].slice(0, 8) + '.jpg', im = new Image();
    set(s[1], s[2], 'BLANK OST', img); im.onerror = function () { if (own === A && at() === i) set(s[1], s[2], 'BLANK OST', ROOT + 'icon-512.png'); }; im.src = img;
    hands(A); M.playbackState = 'playing';
    on('previoustrack', function () { if (A.currentTime > 4 || at() < 1) A.currentTime = 0; else B[at() - 1].click(); });
    on('nexttrack', i < L.length - 1 ? function () { B[at() + 1].click(); } : null);
  }
  if (A) {
    A.addEventListener('play', song); A.addEventListener('playing', function () { song(); pos(A); });
    A.addEventListener('pause', function () { if (own === A) M.playbackState = 'paused'; }); A.addEventListener('loadedmetadata', function () { pos(A); }); A.addEventListener('seeked', function () { pos(A); });
  }
  if (V) {
    V.addEventListener('playing', function () {
      own = V; var t = D.getElementById('plt') || D.getElementById('player-title'), s = t && t.querySelector('span'), n = t ? t.textContent.slice(s ? s.textContent.length : 0).trim() : '', k = s ? s.textContent.replace(/^(\d+편)$/, '어메이징 숏 $1') : D.getElementById('player-title') ? '어메이징 숏' : '';
      set(n || 'Amazing Studio', k ? k + ' · Directed by H' : 'Directed by H', 'Amazing Studio', ROOT + 'icon-512.png'); hands(V); M.playbackState = 'playing'; pos(V);
      on('previoustrack', null); on('nexttrack', null);
    });
    V.addEventListener('pause', function () { if (own === V) M.playbackState = 'paused'; }); V.addEventListener('seeked', function () { if (own === V) pos(V); });
  }
})();
