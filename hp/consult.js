/* エシカル公式HP（ethicalskyjapan.com・STUDIO）の資料請求フォーム（/document）に
 * 「無料相談も希望する」→ 日時を選ぶ → その場で予約 → お礼ページ（/document/thanks）でLINEとつなぐ を足す（2026-12-14 HEROES伊藤）
 *
 *  ・入れ方：STUDIO サイト設定 → カスタムコード（body の一番下）に
 *      <script src="https://hito-hue.github.io/ethical/hp/consult.js" defer></script>
 *    外すときは、その1行を消して公開すれば元どおり（フォーム・お礼ページ・資料の送付はSTUDIOのまま）。
 *  ・資料請求の送信は今までどおりSTUDIOが行う（予約が済んでから、STUDIOの送信ボタンを押し直す）。
 *  ・予約：新公式LINEのサーバー /eline/lpbook/*（site=hp）→ bookrun「運用代行-無料相談（HPから）」
 *    ＝そらさんのカレンダー・Zoom・確認メール・社内通知・ダッシュボード取り込みは今のHPの予約と同じ。
 *  ・お礼ページ：予約内容の表＋「LINEで予約内容を受け取る」（押すとLINEが開いて自動でつながる・前日と当日にリマインド）
 *  ・ボタンから来たとき（/document?consult=1）は、最初から「無料相談も希望する」にチェックが入った状態で開く。
 *  ・HPじゅうの「1時間無料コンサルを申し込む」（STUDIO上のリンク先は bookrun のまま）を、押したら /document?consult=1 へ行くように切り替える。
 *    資料請求のお礼ページの「カレンダーを開いて日程を選ぶ」は bookrun のまま（もう資料請求を送った人なので、入力し直させない）。
 *  ・試験：URLに ?esjtest=1 を付けると、予約は試験扱い（bookrunへ送らない）＋STUDIOの送信もしない。?esjtest=0 で解除。
 */
(function () {
  if (window.__esjHpConsult) return; window.__esjHpConsult = true;
  var ELINE = 'https://x85-131-252-8.static.xvps.ne.jp/eline';
  var CEO = 'https://hito-hue.github.io/ethical/lp/img/ceo.jpg';
  var KEY = 'esj_hp_booking';
  var W = ['日', '月', '火', '水', '木', '金', '土'];
  var T_OPEN = Date.now();
  var qs = new URLSearchParams(location.search);
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (_) {} } };
  if (qs.get('esjtest') === '1') ss.set('esj_hp_test', '1');
  if (qs.get('esjtest') === '0') ss.del('esj_hp_test');
  var TEST = ss.get('esj_hp_test') === '1';

  var pad = function (n) { return String(n).padStart(2, '0'); };
  var J = function (iso) { var d = new Date(Date.parse(iso) + 9 * 3600e3); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), hh: d.getUTCHours(), mi: d.getUTCMinutes(), key: d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate() }; };
  var hm = function (iso) { var t = J(iso); return t.hh + ':' + pad(t.mi); };
  var dl = function (t) { return t.m + '/' + t.d + '(' + W[t.w] + ')'; };
  var dlj = function (t) { return t.m + '月' + t.d + '日(' + W[t.w] + ')'; };
  var slotLabel = function (s) { return dlj(J(s.s)) + ' ' + hm(s.s) + '〜' + hm(s.e); };
  var keyOf = function (s) { return s.s.replace('.000Z', 'Z') + '_' + s.e.replace('.000Z', 'Z'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var path = function () { return location.pathname.replace(/\/+$/, '') || '/'; };
  function gaEvent(name) { try { if (window.gtag) window.gtag('event', name, { event_category: 'consult' }); } catch (_) {} }

  /* ---------- 見た目（HPに合わせる：白×空色 #0ea2e3・角丸・Noto Sans JP） ---------- */
  var css = [
    '.esjc,.esjd{font-family:"Noto Sans JP",sans-serif;color:#333;line-height:1.6;letter-spacing:.02em;box-sizing:border-box;width:100%;text-align:left}',
    '.esjc *,.esjd *{box-sizing:border-box}',
    '.esjc{border:1.5px solid #cfe7f5;border-radius:16px;background:#fff;margin:4px 0 8px;overflow:hidden;transition:border-color .2s}',
    '.esjc.on{border-color:#0ea2e3;box-shadow:0 6px 20px rgba(14,162,227,.10)}',
    '.esjc.flash{animation:esjFlash 1.1s}@keyframes esjFlash{0%,100%{box-shadow:0 0 0 0 rgba(14,162,227,0)}30%{box-shadow:0 0 0 5px rgba(14,162,227,.35)}}',
    '.esjc-hd{display:flex;align-items:center;gap:12px;padding:16px;cursor:pointer;background:#f4f9fd;-webkit-tap-highlight-color:transparent;width:100%;border:0;margin:0;text-align:left;font:inherit;color:inherit}',
    '.esjc .ck{flex:0 0 22px;width:22px;height:22px;border:2px solid #0ea2e3;border-radius:5px;background:#fff;position:relative;transition:background .15s}',
    '.esjc [aria-checked="true"] > .ck{background:#0ea2e3}',
    '.esjc [aria-checked="true"] > .ck::after{content:"";position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}',
    '.esjc .consent .ck{flex-basis:20px;width:20px;height:20px;margin-top:2px}',
    '.esjc .consent[aria-checked="true"] > .ck::after{left:5px;top:1px;width:6px;height:10px}',
    '.esjc.on .esjc-hd{background:#eaf6fd}',
    '.esjc-hd .tx{flex:1;min-width:0}',
    '.esjc-hd b{display:block;font-size:16px;font-weight:700;color:#0ea2e3}',
    '.esjc-hd small{display:block;font-size:12.5px;color:#555;margin-top:2px}',
    '.esjc-hd img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:0 0 44px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.12)}',
    '.esjc-bd{padding:4px 16px 16px}',
    '.esjc-bd[hidden]{display:none!important}',
    '.esjc .mon{display:flex;align-items:center;justify-content:space-between;margin:12px 0 8px}',
    '.esjc .mon b{font-size:15px;font-weight:700}',
    '.esjc .mon .nav{display:flex;gap:6px}',
    '.esjc .mon .nav button{width:34px;height:34px;border-radius:50%;border:1px solid #cfe7f5;background:#fff;cursor:pointer;position:relative;padding:0}',
    '.esjc .mon .nav button::after{content:"";position:absolute;top:50%;left:50%;width:8px;height:8px;border-top:2px solid #0ea2e3;border-right:2px solid #0ea2e3;transform:translate(-65%,-50%) rotate(45deg)}',
    '.esjc .mon .nav .prev::after{transform:translate(-35%,-50%) rotate(-135deg)}',
    '.esjc .days{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
    '.esjc .days::-webkit-scrollbar{display:none}',
    '.esjc .day{flex:0 0 52px;scroll-snap-align:start;border:1px solid #d9e6ee;border-radius:12px;background:#fff;padding:6px 0 5px;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;font-family:inherit;color:#333}',
    '.esjc .day small{font-size:11px;color:#777}.esjc .day b{font-size:17px;font-weight:700;line-height:1.2}.esjc .day span{font-size:11px;color:#0ea2e3;font-weight:700}',
    '.esjc .day.sat small{color:#2b7bd6}.esjc .day.sun small{color:#e05a5a}',
    '.esjc .day.off{background:#f6f7f8;color:#bbb;cursor:default}.esjc .day.off span{color:#bbb}',
    '.esjc .day.sel{background:#0ea2e3;border-color:#0ea2e3;color:#fff}.esjc .day.sel small,.esjc .day.sel span{color:#fff}',
    '.esjc .tlabel{display:flex;justify-content:space-between;align-items:baseline;margin:10px 0 8px;font-size:14px;font-weight:700}',
    '.esjc .tlabel small{font-size:12px;color:#777;font-weight:400;white-space:nowrap;margin-left:8px}',
    '.esjc .times{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '@media(min-width:600px){.esjc .times{grid-template-columns:repeat(4,1fr)}}',
    '.esjc .tm{height:44px;border:1px solid #cfe7f5;border-radius:10px;background:#fff;font-size:15px;font-weight:700;color:#0ea2e3;cursor:pointer;font-family:inherit}',
    '.esjc .tm.sel{background:#0ea2e3;border-color:#0ea2e3;color:#fff}',
    '.esjc .tempty,.esjc .load{font-size:13.5px;color:#777;padding:14px 0;text-align:center}',
    '.esjc .err{background:#fff6f6;border:1px solid #f3caca;border-radius:12px;padding:12px;margin-top:12px;font-size:13.5px}',
    '.esjc .err b{display:block;color:#c62828;margin-bottom:2px}.esjc .err p{margin:0}',
    '.esjc .err button{margin-top:8px;border:1px solid #0ea2e3;background:#fff;color:#0ea2e3;border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer;font-family:inherit}',
    '.esjc .picked{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#eaf6fd;font-size:14px;font-weight:700;color:#0b7fb3}',
    '.esjc .picked[hidden]{display:none}',
    '.esjc .bnote{font-size:12.5px;color:#666;margin:10px 0 0}.esjc .bnote a{color:#0ea2e3;text-decoration:underline}',
    '.esjc .consent{display:flex;gap:10px;align-items:flex-start;margin-top:14px;padding:12px;border:1px solid #d9e6ee;border-radius:12px;cursor:pointer;width:100%;background:#fff;text-align:left;font:inherit;color:inherit}',
    '.esjc .consent.bad{border-color:#e53935;background:#fff6f6}',
    '.esjc .consent span{font-size:14px;font-weight:700}',
    '.esjc .consent em{font-style:normal;display:inline-block;background:#0ea2e3;color:#fff;font-size:11px;font-weight:700;border-radius:4px;padding:1px 6px;margin-left:6px;vertical-align:2px}',
    '.esjc .consent small{display:block;font-weight:400;font-size:12px;color:#666;margin-top:3px}',
    '.esjc .tel-err{color:#e53935;font-size:13px;font-weight:700;margin:6px 0 0}',
    'button[data-esj-label]>*{display:none!important}',
    'button[data-esj-label]::after{content:attr(data-esj-label);color:#fff;font-weight:700;font-size:16px;letter-spacing:.04em;font-family:"Noto Sans JP",sans-serif}',
    'button[data-esj-busy]{pointer-events:none;opacity:.75}',
    '.esj-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);background:rgba(30,40,50,.92);color:#fff;font-size:14px;line-height:1.5;padding:12px 18px;border-radius:12px;z-index:2147483000;opacity:0;transition:.25s;max-width:90vw;font-family:"Noto Sans JP",sans-serif;pointer-events:none}',
    '.esj-toast.on{opacity:1;transform:translate(-50%,0)}',
    '.esj-test{position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#e65100;color:#fff;font-size:12px;text-align:center;padding:3px;font-family:sans-serif}',
    /* お礼ページ */
    '.esjd{max-width:600px;margin:24px auto 0;padding:24px 20px;border:1.5px solid #0ea2e3;border-radius:24px;background:#fff;box-shadow:0 6px 24px rgba(14,162,227,.10)}',
    '.esjd h3{display:block;font-size:19px;line-height:1.5;font-weight:700;color:#0ea2e3;margin:0 0 6px;text-align:center}',
    '.esjd h3 svg{display:block;margin:0 auto 6px}.esjd h3 span{display:inline-block}',
    '.esjd .s{text-align:center;font-size:14px;margin:0 0 14px}',
    '.esjd dl{margin:0 0 14px;border-top:1px solid #e3eef5}',
    '.esjd dl div{display:flex;gap:12px;padding:10px 2px;border-bottom:1px solid #e3eef5;font-size:15px}',
    '.esjd dt{flex:0 0 72px;color:#777;font-size:13px;padding-top:2px}.esjd dd{margin:0;font-weight:700}',
    '.esjd .no dd{font-family:ui-monospace,Menlo,monospace;letter-spacing:.1em}',
    '.esjd ul{margin:0 0 16px;padding-left:1.2em;font-size:13.5px;color:#444}.esjd li{margin:3px 0}',
    '.esjd .line{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:58px;border-radius:999px;background:#06c755;color:#fff!important;font-size:17px;font-weight:700;text-decoration:none!important;box-shadow:0 4px 14px rgba(6,199,85,.3)}',
    '.esjd .line-note{font-size:12.5px;color:#555;text-align:center;margin:8px 0 0}',
    '.esjd .cal{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;color:#555;margin:16px 0 0}',
    '.esjd .cal a{border:1px solid #cfe7f5;border-radius:999px;padding:5px 14px;color:#0ea2e3;font-weight:700;text-decoration:none}',
    '.esjd .mail{font-size:12px;color:#888;margin:12px 0 0;text-align:center}'
  ].join('\n');
  function addCss() { if (document.getElementById('esj-consult-css')) return; var st = document.createElement('style'); st.id = 'esj-consult-css'; st.textContent = css; document.head.appendChild(st); }
  function toast(t) { var el = document.getElementById('esjToast'); if (!el) { el = document.createElement('div'); el.id = 'esjToast'; el.className = 'esj-toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 4200); }
  function testBadge() { if (!TEST || document.querySelector('.esj-test')) return; var b = document.createElement('div'); b.className = 'esj-test'; b.textContent = '試験モード｜予約・資料請求は実際には送りません（解除は ?esjtest=0）'; document.body.appendChild(b); }

  /* ================= 資料請求フォーム（/document） ================= */
  var st = { days: [], day: -1, dayKey: 0, slot: null, consult: false, state: 'idle', mins: 60, busy: false, bypass: false, inputFails: 0 };
  var card = null, form = null;
  var CONSULT_FROM_URL = qs.get('consult') === '1' || location.hash === '#consult';

  function buildDays(slots) {
    var by = new Map();
    slots.forEach(function (s) { var k = J(s.s).key; if (!by.has(k)) by.set(k, []); by.get(k).push(s); });
    var now = new Date(Date.now() + 9 * 3600e3);
    var start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - 9 * 3600e3;
    var lastKey = slots.length ? J(slots[slots.length - 1].s).key : 0;
    var days = [];
    for (var i = 0; i < 21; i++) {
      var t = J(new Date(start + i * 86400e3 + 12 * 3600e3).toISOString());
      if (i >= 7 && t.key > lastKey) break;
      days.push({ t: t, slots: by.get(t.key) || [] });
    }
    var todayKey = J(new Date().toISOString()).key;
    if (by.has(todayKey)) days.unshift({ t: J(by.get(todayKey)[0].s), slots: by.get(todayKey) });
    return days;
  }
  function loadSlots() {
    var first = st.state !== 'ok';
    if (first) { st.state = 'loading'; paint(); }
    return fetch(ELINE + '/lpbook/slots?site=hp', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error('ng');
      st.mins = j.mins || 60;
      st.days = buildDays(j.slots || []);
      var fi = st.days.findIndex(function (d) { return d.slots.length; });
      if (fi < 0) { st.state = 'empty'; }
      else {
        st.state = 'ok';
        st.day = st.days.findIndex(function (d) { return d.t.key === st.dayKey && d.slots.length; });
        if (st.day < 0) st.day = fi;
        st.dayKey = st.days[st.day].t.key;
        if (st.slot && !st.days.some(function (d) { return d.slots.some(function (s) { return s.s === st.slot.s; }); })) st.slot = null;
      }
      paint();
    }).catch(function () { if (first) { st.state = 'error'; paint(); } });
  }
  function calHTML() {
    if (st.state === 'loading' || st.state === 'idle') return '<div class="load">空き状況を読み込んでいます…</div>';
    if (st.state === 'error' || st.state === 'empty') return '<div class="err"><b>' + (st.state === 'empty' ? 'いま予約できる日時がありません' : '空き状況を読み込めませんでした') + '</b><p>このまま送信いただければ、担当者から日程のご連絡をします。</p>' + (st.state === 'error' ? '<button type="button" data-reload>もう一度読み込む</button>' : '') + '</div>';
    var cur = st.days[st.day] || st.days[0];
    return '<div class="mon"><b>' + cur.t.y + '年' + cur.t.m + '月</b><div class="nav"><button type="button" class="prev" aria-label="前の日付" data-nav="-1"></button><button type="button" class="next" aria-label="次の日付" data-nav="1"></button></div></div>' +
      '<div class="days">' + st.days.map(function (x, i) {
        var n = x.slots.length;
        var cls = ['day', x.t.w === 6 ? 'sat' : '', x.t.w === 0 ? 'sun' : '', n ? '' : 'off', i === st.day ? 'sel' : ''].join(' ');
        return '<button type="button" class="' + cls + '" data-day="' + i + '"' + (n ? '' : ' disabled') + ' aria-label="' + dlj(x.t) + (n ? ' 空きあり' : ' 空きなし') + '"><small>' + W[x.t.w] + '</small><b>' + x.t.d + '</b><span>' + (n ? '○' : '×') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="tlabel"><span data-tday>' + dl(cur.t) + 'の空き時間</span><small>1回 約' + st.mins + '分</small></div>' +
      '<div class="times">' + timesHTML() + '</div>';
  }
  function timesHTML() {
    var x = st.days[st.day];
    if (!x || !x.slots.length) return '<div class="tempty" style="grid-column:1/-1">この日は空きがありません</div>';
    return x.slots.map(function (s) { return '<button type="button" class="tm' + (st.slot && st.slot.s === s.s ? ' sel' : '') + '" data-s="' + s.s + '" aria-label="' + hm(s.s) + '〜' + hm(s.e) + '">' + hm(s.s) + '</button>'; }).join('');
  }
  function centerDay() { var sc = card && card.querySelector('.days'), b = sc && sc.querySelector('.day.sel'); if (b) sc.scrollTo({ left: b.offsetLeft - sc.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); }
  function paint() {
    if (!card) return;
    card.querySelector('[data-cal]').innerHTML = calHTML();
    if (st.consult) setTimeout(centerDay, 30);
    syncPicked();
  }
  function repaintTimes() {
    card.querySelectorAll('.day').forEach(function (b) { b.classList.toggle('sel', +b.dataset.day === st.day); });
    var t = card.querySelector('.times'); if (t) t.innerHTML = timesHTML();
    var l = card.querySelector('[data-tday]'); if (l) l.textContent = dl(st.days[st.day].t) + 'の空き時間';
    var m = card.querySelector('.mon b'); if (m) { var tt = st.days[st.day].t; m.textContent = tt.y + '年' + tt.m + '月'; }
  }
  function submitBtn() { return form && form.querySelector('button[type="submit"], button:not([type]), input[type="submit"]'); }
  function syncPicked() {
    if (!card) return;
    var p = card.querySelector('[data-picked]');
    p.hidden = !(st.consult && st.slot);
    if (st.slot) p.textContent = '選択中：' + slotLabel(st.slot) + '（オンライン・Zoom）';
    var b = submitBtn(); if (!b) return;
    if (st.busy) { b.setAttribute('data-esj-label', '予約を確定しています…'); b.setAttribute('data-esj-busy', '1'); return; }
    b.removeAttribute('data-esj-busy');
    if (st.consult && st.state === 'ok') b.setAttribute('data-esj-label', st.slot ? '資料請求と無料相談を申し込む' : '無料相談の日時を選んでください');
    else if (st.consult) b.setAttribute('data-esj-label', '資料請求と無料相談を申し込む');
    else b.removeAttribute('data-esj-label');
  }
  function setConsult(on, scroll) {
    st.consult = !!on;
    card.querySelector('[data-consult]').setAttribute('aria-checked', st.consult ? 'true' : 'false');
    card.classList.toggle('on', st.consult);
    card.querySelector('.esjc-bd').hidden = !st.consult;
    if (st.consult && (st.state === 'idle' || st.state === 'error')) loadSlots();
    if (st.consult) { setTimeout(centerDay, 60); if (scroll) setTimeout(function () { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 90); }
    syncPicked();
  }
  function cardHTML() {
    return '<button type="button" class="esjc-hd" role="checkbox" aria-checked="false" data-consult><span class="ck" aria-hidden="true"></span><span class="tx"><b>無料相談も希望する</b><small>代表の荻原とZoomで60分・無料</small></span><img src="' + CEO + '" alt="" width="44" height="44" loading="lazy"></button>' +
      '<div class="esjc-bd" hidden>' +
      '<div data-cal></div>' +
      '<p class="picked" data-picked hidden></p>' +
      '<button type="button" class="consent" role="checkbox" aria-checked="false" data-consent><span class="ck" aria-hidden="true"></span><span>事前確認のお電話（2〜3分）に同意する<em>必須</em><small>2日前〜開始前に、担当者からお電話します。つながらない場合、当日は概要のご案内のみとなります。</small></span></button>' +
      '<p class="bnote">ご希望の日時がない場合は、<a href="' + ELINE + '/go/lpchat" target="_blank" rel="noopener">LINEでご相談ください</a></p>' +
      '</div>';
  }
  function bindCard() {
    card.querySelector('[data-consult]').addEventListener('click', function () { setConsult(!st.consult, true); });
    card.querySelector('[data-consent]').addEventListener('click', function (e) { var b = e.currentTarget; b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); b.classList.remove('bad'); });
    card.querySelector('[data-cal]').addEventListener('click', function (e) {
      if (e.target.closest('[data-reload]')) { loadSlots(); return; }
      var dayB = e.target.closest('.day'), tmB = e.target.closest('.tm'), nav = e.target.closest('[data-nav]');
      if (dayB && !dayB.disabled) { st.day = +dayB.dataset.day; st.dayKey = st.days[st.day].t.key; st.slot = null; repaintTimes(); centerDay(); syncPicked(); }
      if (tmB) { st.slot = st.days[st.day].slots.find(function (s) { return s.s === tmB.dataset.s; }) || null; repaintTimes(); syncPicked(); }
      if (nav) { var sc = card.querySelector('.days'); sc.scrollBy({ left: (+nav.dataset.nav) * sc.clientWidth * 0.9, behavior: 'smooth' }); }
    });
  }

  /* 入力の読み取り（STUDIOのフォームの欄：name="お名前"・"会社名・屋号"・"メールアドレス"・"電話番号"） */
  function fval(n) { var el = form && form.querySelector('[name="' + n + '"]'); return el ? String(el.value || '').trim() : ''; }
  var normTel = function (s) {
    var x = String(s || '').replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[^\d+]/g, ''); x = x.replace(/(?!^)\+/g, '');
    if (x.indexOf('+81') === 0) x = '0' + x.slice(3).replace(/^0/, ''); else if (/^81\d{9,10}$/.test(x)) x = '0' + x.slice(2); x = x.replace(/\D/g, '');
    if (/^0[5789]0\d{8}$/.test(x)) return x.slice(0, 3) + '-' + x.slice(3, 7) + '-' + x.slice(7); if (/^0\d{9}$/.test(x)) return x.slice(0, 2) + '-' + x.slice(2, 6) + '-' + x.slice(6); return x;
  };
  function fields() { return { name: fval('お名前'), company: fval('会社名・屋号'), email: fval('メールアドレス'), tel: normTel(fval('電話番号')) }; }
  function telError(show) {
    var el = form.querySelector('[name="電話番号"]'); if (!el) return;
    var lab = el.closest('label') || el.parentElement, old = form.querySelector('.esjc-telerr');
    if (old) old.remove();
    if (show) { var p = document.createElement('p'); p.className = 'esjc-telerr tel-err'; p.style.cssText = 'color:#e53935;font-size:13px;font-weight:700;margin:6px 0 0'; p.textContent = '※電話番号を確認してください（無料相談の事前確認のお電話に使います）'; lab.insertAdjacentElement('afterend', p); }
  }
  function studioFormLooksOk(d) {
    if (!d.name || !d.company || !d.email || !fval('電話番号')) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return false;
    var req = form.querySelectorAll('input[type="checkbox"][required]');
    for (var i = 0; i < req.length; i++) if (!req[i].checked) return false;
    return true;
  }

  function save(o) { o.at = Date.now(); o.test = TEST; ss.set(KEY, JSON.stringify(o)); }
  function postRequest(d, slot, reason) {
    try { fetch(ELINE + '/lpbook/request', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ site: 'hp', company: d.company, name: d.name, email: d.email, tel: d.tel, slot: slot ? keyOf(slot) : '', reason: reason || '', test: TEST }) }).catch(function () {}); } catch (_) {}
  }
  /* 予約が済んだら（または予約できなかったら）、STUDIOの送信ボタンを押し直す＝資料請求は今までどおりSTUDIOが送る→お礼ページへ */
  function continueToStudio() {
    st.busy = false; st.bypass = true; syncPicked();
    if (TEST) { setTimeout(function () { location.href = '/document/thanks'; }, 300); return; }
    var b = submitBtn();
    if (b) b.click();
    st.bypass = false;
    // STUDIO側の送信が失敗してページが変わらないとき：予約の結果だけはこの場で見せる
    setTimeout(function () { if (path() === '/document' && ss.get(KEY)) { var host = document.createElement('div'); card.replaceWith(host); card = null; renderDone(host, true); } }, 12000);
  }

  function onSubmitClick(e) {
    if (path() !== '/document' || !form || !card) return;
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('button, input[type="submit"]');
    if (!b || !form.contains(b) || card.contains(b)) return;
    if ((b.getAttribute('type') || 'submit').toLowerCase() !== 'submit') return;
    if (st.bypass) return;                       // 予約のあと押し直した分は、そのままSTUDIOへ
    if (st.busy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!st.consult) { ss.del(KEY); return; }    // 無料相談なし＝今までどおり
    var d = fields();
    if (!studioFormLooksOk(d)) return;           // 入力漏れはSTUDIO側（入力漏れの一括表示）に任せる
    e.preventDefault(); e.stopImmediatePropagation();
    if (!/^0\d{9,10}$/.test(d.tel.replace(/\D/g, ''))) { telError(true); var te = form.querySelector('[name="電話番号"]'); te && te.focus(); return; }
    telError(false);
    if (st.state === 'loading') { toast('空き状況を読み込んでいます。少しお待ちください'); return; }
    if (st.state !== 'ok') { // 空きが読めない・空きなし＝日程は担当者から
      save({ kind: 'request', slot: null, name: d.name });
      postRequest(d, null, st.state === 'empty' ? 'noslot' : 'noload');
      return continueToStudio();
    }
    if (!st.slot) { toast('無料相談の日時を選んでください'); card.scrollIntoView({ behavior: 'smooth', block: 'start' }); card.classList.add('flash'); setTimeout(function () { card.classList.remove('flash'); }, 1200); return; }
    var cs = card.querySelector('[data-consent]');
    if (cs.getAttribute('aria-checked') !== 'true') { cs.classList.add('bad'); cs.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('事前確認のお電話への同意にチェックを入れてください'); return; }
    book(d);
  }
  function book(d) {
    var slot = st.slot;
    st.busy = true; syncPicked();
    var ac = ('AbortController' in window) ? new AbortController() : null;
    var tm = setTimeout(function () { try { ac && ac.abort(); } catch (_) {} }, 45000);
    fetch(ELINE + '/lpbook/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac ? ac.signal : undefined, body: JSON.stringify({ site: 'hp', slot: keyOf(slot), company: d.company, name: d.name, email: d.email, tel: d.tel, link: '', note: '', consent: true, hp: '', elapsed: Date.now() - T_OPEN, src: '', test: TEST }) })
      .then(function (r) { return r.json().catch(function () { return null; }); }, function () { return null; })
      .then(function (res) {
        clearTimeout(tm);
        if (res && res.ok && res.quiet) { save({ kind: 'request', slot: slot, name: d.name }); return continueToStudio(); }
        if (res && res.ok) {
          save({ kind: 'booked', slot: { s: res.s, e: res.e }, name: d.name, code: res.code, line: res.line, auto: !!res.auto, status: res.status, mode: res.mode });
          gaEvent('consult_booked');
          return continueToStudio();
        }
        if (res && res.reason === 'taken') { st.busy = false; st.slot = null; toast('その時間は、先ほど埋まってしまいました。別の時間をお選びください。'); loadSlots(); syncPicked(); card.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        if (res && res.reason === 'dup') { save({ kind: 'dup', s: res.s, name: d.name }); return continueToStudio(); }
        if (res && res.reason === 'input' && st.inputFails < 1) {
          st.busy = false; st.inputFails++; syncPicked();
          if (res.field === 'tel') telError(true);
          toast('入力内容をご確認ください。'); return;
        }
        // 予約まで進めなかった（混雑・通信エラーなど）：資料請求は送り、担当者から日程を確認する
        save({ kind: 'request', slot: slot, name: d.name });
        postRequest(d, slot, res ? (res.reason || 'ng') : 'network');
        continueToStudio();
      });
  }

  function injectForm() {
    var em = document.querySelector('form input[name="メールアドレス"]');
    if (!em) return;
    var f = em.closest('form');
    // 4つの欄（名前が変わっていたら入れない＝予約だけ抜け落ちるのを防ぐ）
    if (!['お名前', '会社名・屋号', '電話番号'].every(function (n) { return f.querySelector('[name="' + n + '"]'); })) return;
    if (card && f.contains(card)) return;        // もう入っている
    form = f;
    var tel = form.querySelector('[name="電話番号"]');
    var anchor = (tel && (tel.closest('label') || tel.parentElement)) || em.closest('label');
    if (!anchor || anchor.parentElement !== form) { anchor = null; for (var c = (tel || em); c && c.parentElement; c = c.parentElement) { if (c.parentElement === form) { anchor = c; break; } } }
    if (!anchor) return;
    var first = !card;
    if (first) { card = document.createElement('div'); card.className = 'esjc'; card.id = 'esjConsult'; card.innerHTML = cardHTML(); bindCard(); }
    anchor.insertAdjacentElement('afterend', card);
    if (first) {
      ss.del(KEY);
      setConsult(CONSULT_FROM_URL, false);
      loadSlots();
      if (CONSULT_FROM_URL) setTimeout(function () { var top = form.getBoundingClientRect().top + scrollY - 90; scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }, 700);
    } else { setConsult(st.consult, false); paint(); }
  }

  /* ================= お礼ページ（/document/thanks） ================= */
  function gcalUrl(s, e) { var f = function (x) { return new Date(x).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }; return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('【エシカル】無料相談（オンライン）') + '&dates=' + f(s) + '/' + f(e) + '&details=' + encodeURIComponent('代表の荻原が直接お話しします。\nZoomの参加URLは、予約完了のメールに記載されています。'); }
  function icsUrl(s, e, code) { var f = function (x) { return new Date(x).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }; var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ethical Sky Japan//HP Booking//JA', 'BEGIN:VEVENT', 'UID:' + (code || Date.now()) + '@ethicalskyjapan.com', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:【エシカル】無料相談（オンライン）', 'DESCRIPTION:代表の荻原が直接お話しします。Zoomの参加URLは予約完了のメールに記載されています。', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); return URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); }
  var LINE_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6C21.4 14.2 22 12.7 22 11c0-4.4-4.5-8-10-8z"/></svg>';
  var CK = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="#0ea2e3" stroke-width="1.6"/><path fill="none" stroke="#0ea2e3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 12.4l3.3 3.2L17 9"/></svg>';
  function readSaved() {
    var raw = ss.get(KEY); if (!raw) return null;
    try { var x = JSON.parse(raw); if (!x || Date.now() - (x.at || 0) > 3 * 3600e3) { ss.del(KEY); return null; } return x; } catch (_) { return null; }
  }
  function renderDone(host, inline) {
    var x = readSaved(); if (!x) return false;
    var nm = esc(x.name || ''), box = document.createElement('div');
    box.className = 'esjd'; box.id = 'esjDone';
    var testNote = (TEST || x.test || x.mode === 'dry') ? '<p class="mail">（試験：bookrunへの予約・資料請求の送信は行っていません）</p>' : '';
    if (x.kind === 'booked') {
      var unk = x.status === 'unknown';
      box.innerHTML = '<h3>' + CK + '<span>無料相談の</span><span>' + (unk ? 'ご予約を受け付けました' : 'ご予約が確定しました') + '</span></h3><p class="s">' + (nm ? nm + ' 様、' : '') + 'ありがとうございます。</p>' +
        '<dl><div><dt>日時</dt><dd>' + esc(slotLabel(x.slot)) + '</dd></div><div><dt>場所</dt><dd>オンライン（Zoom）</dd></div><div><dt>担当</dt><dd>代表取締役 荻原 空</dd></div>' + (x.code ? '<div class="no"><dt>受付番号</dt><dd>' + esc(x.code) + '</dd></div>' : '') + '</dl>' +
        '<ul><li>Zoomの参加URLは、このあと届く「予約完了」のメールに記載しています。</li>' + (inline ? '' : '<li>資料のダウンロードURLも、メールでお送りしました。</li>') + '<li>2日前〜開始前に、担当者から2〜3分の確認のお電話をします。</li></ul>' +
        (x.line ? '<a class="line" href="' + esc(x.line) + '">' + LINE_SVG + 'LINEで予約内容を受け取る</a><p class="line-note">' + (x.auto ? 'LINEが開いて、このご予約と自動でつながります。前日と当日にお知らせが届きます。' : 'LINEが開いたら、入っている予約番号をそのまま送信してください。前日と当日にお知らせが届きます。') + '</p>' : '') +
        (x.code ? '<p class="cal">カレンダーに追加<a href="' + esc(gcalUrl(x.slot.s, x.slot.e)) + '" target="_blank" rel="noopener">Google</a><a href="' + icsUrl(x.slot.s, x.slot.e, x.code) + '" download="ethical-consultation.ics">iPhone</a></p>' : '') +
        (unk ? '<p class="mail">※ただいま予約の確定を確認しています。「予約完了」のメールが届かない場合は、担当者からご連絡します。</p>' : '') + testNote;
    } else if (x.kind === 'dup') {
      box.innerHTML = '<h3>' + CK + 'すでにご予約があります</h3><p class="s">' + (nm ? nm + ' 様、' : '') + 'いつもありがとうございます。</p>' +
        '<dl><div><dt>ご予約</dt><dd>' + esc(x.s ? dlj(J(x.s)) + ' ' + hm(x.s) + '〜' : '') + '</dd></div></dl>' +
        '<ul><li>日程の変更は、お送りした「予約完了」のメールから行えます。</li><li>ご不明な点は、担当者からのご連絡をお待ちください。</li></ul>' + testNote;
    } else {
      box.innerHTML = '<h3>' + CK + '<span>無料相談の</span><span>お申し込みを受け付けました</span></h3><p class="s">' + (nm ? nm + ' 様、' : '') + 'ありがとうございます。</p>' +
        (x.slot ? '<dl><div><dt>ご希望</dt><dd>' + esc(slotLabel(x.slot)) + '</dd></div></dl>' : '') +
        '<ul>' + (x.slot ? '<li>ただいま予約の確定まで進めませんでした。</li>' : '') + '<li>担当者から、日程確認のご連絡をいたします（お電話またはメール）。</li></ul>' + testNote;
    }
    host.appendChild(box);
    return true;
  }
  function injectThanks() {
    if (document.getElementById('esjDone') || !readSaved()) return;
    var a = [].slice.call(document.querySelectorAll('a')).find(function (el) { return /b-book\.run/.test(el.href) && /日程|カレンダー/.test(el.textContent); });
    var mailP = [].slice.call(document.querySelectorAll('p')).find(function (el) { return /ダウンロードURL/.test(el.textContent); });
    if (!a && !mailP) return; // まだ描かれていない
    // bookrunへのボタン（の外側の箱）を隠す
    var wrap = null;
    if (a) { wrap = a; while (wrap.parentElement && !/ダウンロードURL/.test(wrap.parentElement.textContent) && wrap.parentElement !== document.body) wrap = wrap.parentElement; wrap.style.display = 'none'; }
    // 青い箱の中の「さらに詳しいご提案は…下記より日程をお選びください」を隠す
    if (mailP && mailP.parentElement) {
      [].slice.call(mailP.parentElement.children).forEach(function (el) { if (el !== mailP && /さらに詳しい|最短即日|御社に合わせた|下記より/.test(el.textContent)) el.style.display = 'none'; });
    }
    var host = document.createElement('div'); host.style.cssText = 'width:100%;padding:0 20px;box-sizing:border-box';
    if (wrap && wrap.parentElement) wrap.insertAdjacentElement('beforebegin', host);
    else if (mailP && mailP.parentElement) mailP.parentElement.insertAdjacentElement('afterend', host);
    else return;
    renderDone(host, false);
  }

  /* ================= 「1時間無料コンサルを申し込む」（bookrun）→ 資料請求フォームの予約欄へ ================= */
  var BOOKRUN_HP_RE = /b-book\.run\/@sora\.ogihara612-a20bc848b5548677_367bc0_0555a2_67958d/;
  var FORM_URL = '/document?consult=1';
  function isConsultLink(a) { return a && (BOOKRUN_HP_RE.test(a.getAttribute('data-esj-orig') || '') || BOOKRUN_HP_RE.test(a.href || '')); }
  function rewriteLinks() {
    if (path() === '/document/thanks') return;
    document.querySelectorAll('a[href*="b-book.run"]').forEach(function (a) {
      if (!BOOKRUN_HP_RE.test(a.href)) return;
      a.setAttribute('data-esj-orig', a.href); a.setAttribute('href', FORM_URL); a.removeAttribute('target'); a.removeAttribute('rel');
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a');
    if (!a || !isConsultLink(a) || path() === '/document/thanks') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (path() === '/document' && card) { // このページの中＝チェックを入れて予約欄へ
      try { var dlg = a.closest('dialog'); if (dlg && dlg.open) dlg.close(); } catch (_) {}
      setConsult(true, true); return;
    }
    location.href = FORM_URL;
  }, true);

  /* ================= 動かす（STUDIOはページの切り替えで中身を描き直すので、見張って入れ直す） ================= */
  var clickBound = false;
  function tick() {
    var p = path();
    rewriteLinks();
    if (p === '/document') { addCss(); testBadge(); injectForm(); }
    else if (p === '/document/thanks') { addCss(); testBadge(); injectThanks(); }
    // 送信ボタンの見張りは、STUDIOの「入力漏れの一括表示」「営業メール対策」より後に付ける（あちらで止めた送信は予約しない）
    if (!clickBound && document.readyState === 'complete') {
      clickBound = true;
      document.addEventListener('click', onSubmitClick, true);
    }
  }
  setInterval(tick, 500);
  if (document.readyState === 'complete') tick(); else addEventListener('load', function () { setTimeout(tick, 50); });
  setInterval(function () { if (card && st.consult && document.visibilityState === 'visible' && !st.busy) loadSlots(); }, 3 * 60 * 1000);
})();
