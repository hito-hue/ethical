/* エシカル公式HP（ethicalskyjapan.com・STUDIO）の資料請求ページ（/document）を、広告LPと同じフォームにする（2026-12-14 HEROES伊藤）
 *
 *  ・入れ方：STUDIO サイト設定 → カスタムコード（body の一番下・営業メール対策より後）に
 *      <script src="https://hito-hue.github.io/ethical/hp/consult.js" defer></script>
 *    外すときは、その1行を消して公開すれば元どおり（STUDIOのフォーム・特典の紹介・お礼ページがそのまま戻る）。
 *  ・ページ：左の特典（7点セット）の紹介を隠し、STUDIOのフォームの代わりに広告LPと同じ入力欄を出す
 *    （会社名 → お名前・電話 → メール → 任意欄 → 「無料相談も希望する」→ 日時 → 営業目的でない確認）。
 *  ・送信：資料請求は今までどおりSTUDIOが送る（画面に出さないSTUDIOのフォームに同じ内容を入れて送信ボタンを押す）
 *    → 資料のメール・社内への通知・STUDIOの受信一覧は今と同じ。
 *  ・無料相談にチェック＋日時：先に予約（新公式LINEのサーバー /eline/lpbook/*・site=hp → bookrun「運用代行-無料相談（HPから）」）
 *    ＝そらさんのカレンダー・Zoom・確認メール・社内通知・ダッシュボード取り込みは今のHPの予約と同じ。
 *  ・お礼ページ：予約内容の表＋「LINEで予約内容を受け取る」（押すとLINEが開いて自動でつながる・前日と当日にリマインド）
 *  ・HPじゅうの「1時間無料コンサルを申し込む」（STUDIO上のリンク先は bookrun のまま）は、押すと /document?consult=1
 *    （無料相談にチェックが入った状態）へ。お礼ページの「カレンダーを開いて日程を選ぶ」は bookrun のまま。
 *  ・任意欄（SNSのURL・つながりやすい時間帯・ご相談内容）：予約した人は bookrun の相談内容に入る。資料だけの人は社内通知（Discord）へ。
 *  ・試験：URLに ?esjtest=1（予約は試験扱い・STUDIOへも送らない）。?esjtest=0 で解除。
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

  /* ---------- 見た目：広告LPの予約欄と同じ（色だけHPの空色 #0ea2e3） ---------- */
  var css = [
    '.esjf{--key:#0ea2e3;--ink:#0f2233;--dim:#6b7a88;--bd:#dfe4e8;--bg2:#f7f8f9;--red:#d4373f;font-family:"Outfit","Noto Sans JP",sans-serif;color:var(--ink);line-height:1.7;letter-spacing:.03em;width:100%;text-align:left;-webkit-font-smoothing:antialiased}',
    '.esjf *{box-sizing:border-box}',
    '.esjf .hd{display:flex;align-items:center;gap:12px;padding:0 0 14px;margin:0 0 14px;border-bottom:1px solid var(--bd)}',
    '.esjf .hd img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}',
    '.esjf .hd b{display:block;font-size:15px;font-weight:700;letter-spacing:.04em}',
    '.esjf .hd span{display:block;font-size:12px;color:var(--dim);margin-top:1px}',
    '.esjf .fm{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0}',
    '.esjf .fm>*{min-width:0}',
    '.esjf .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.esjf .fl label{display:block;font-size:12.5px;font-weight:700;color:var(--ink);margin-bottom:5px;letter-spacing:.02em}',
    '.esjf em{font-style:normal;margin-left:6px;font-size:10px;font-weight:700;color:#fff;background:var(--key);padding:2px 6px;border-radius:3px;vertical-align:1px}',
    '.esjf em.opt{color:var(--dim);background:#eef0f2}',
    '.esjf .fl input,.esjf .fl textarea,.esjf .fl select{display:block;width:100%;height:44px;padding:0 11px;border:1px solid var(--bd);border-radius:4px;font-family:"Noto Sans JP",sans-serif;font-size:16px;background:#f9f9f9;color:var(--ink);-webkit-appearance:none;appearance:none;margin:0}',
    '.esjf .fl textarea{height:auto;min-height:72px;padding:9px 11px;line-height:1.6;resize:vertical}',
    '.esjf .fl select{background:#f9f9f9 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'6\'%3E%3Cpath d=\'M1 1l4 4 4-4\' fill=\'none\' stroke=\'%230f2233\' stroke-width=\'1.4\'/%3E%3C/svg%3E") no-repeat right 12px center}',
    '.esjf .fl input:focus,.esjf .fl textarea:focus,.esjf .fl select:focus{outline:none;border-color:var(--key);background:#fff}',
    '.esjf .fl input::placeholder,.esjf .fl textarea::placeholder{color:#b6bfc7}',
    '.esjf .er{display:none;font-size:11.5px;color:var(--red);margin:4px 0 0}',
    '.esjf .bad .er{display:block}.esjf .fl.bad input,.esjf .fl.bad textarea{border-color:var(--red);background:#fff}',
    '.esjf .more{justify-self:start;border:none;background:none;color:var(--key);font:600 12.5px "Noto Sans JP",sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0}',
    '.esjf .more[hidden],.esjf .morefl[hidden],.esjf [hidden]{display:none!important}',
    '.esjf .morefl{display:grid;gap:12px}',
    '.esjf .consult{border:1px solid var(--bd);border-radius:6px;background:#fff;transition:border-color .2s,background-color .2s,box-shadow .3s}',
    '.esjf .consult.on{border-color:var(--key);background:#f6fafd}',
    '.esjf .consult.flash{box-shadow:0 0 0 3px rgba(14,162,227,.35)}',
    '.esjf .consult-hd{display:flex;align-items:center;gap:10px;padding:11px 12px;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}',
    '.esjf .consult-hd input,.esjf .chk input{flex:none;width:20px;height:20px;margin:0;accent-color:var(--key)}',
    '.esjf .consult-hd span{flex:1;min-width:0}',
    '.esjf .consult-hd b{display:block;font-size:14px;font-weight:700;color:var(--ink);letter-spacing:.03em}',
    '.esjf .consult-hd small{display:block;font-size:11.5px;color:var(--dim);margin-top:1px;line-height:1.45}',
    '.esjf .consult-hd img{flex:none;width:36px;height:36px;border-radius:50%;object-fit:cover}',
    '.esjf .consult-bd{padding:10px 12px 12px;border-top:1px solid #d6e6f2}',
    '.esjf .mon{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px}',
    '.esjf .mon b{font-size:14px;font-weight:700;letter-spacing:.04em}',
    '.esjf .mon .nav{display:flex;gap:6px}',
    '.esjf .mon .nav button{width:32px;height:30px;border:1px solid var(--bd);border-radius:4px;background:#fff;cursor:pointer;display:grid;place-items:center;padding:0}',
    '.esjf .mon .nav button::after{content:"";width:6px;height:6px;border-right:1.5px solid var(--ink);border-bottom:1.5px solid var(--ink);transform:rotate(-45deg);margin-left:-2px}',
    '.esjf .mon .nav button.prev::after{transform:rotate(135deg);margin-left:2px}',
    '.esjf .days{display:flex;gap:5px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}',
    '.esjf .days::-webkit-scrollbar{display:none}',
    '.esjf .day{flex:0 0 calc((100% - 30px)/7);min-width:42px;scroll-snap-align:start;border:1px solid var(--bd);background:#fff;border-radius:4px;padding:6px 0 5px;text-align:center;cursor:pointer;font-family:inherit;color:var(--ink);-webkit-tap-highlight-color:transparent}',
    '.esjf .day small{display:block;font-size:10.5px;font-weight:600;color:var(--dim)}',
    '.esjf .day b{display:block;font-size:16px;font-weight:600;line-height:1.3}',
    '.esjf .day span{display:block;font-size:11px;line-height:1.2;color:var(--key);font-weight:700}',
    '.esjf .day.sat small{color:#2b6cc4}.esjf .day.sun small{color:#d4373f}',
    '.esjf .day.off{cursor:default;background:var(--bg2);color:#aab3ba}.esjf .day.off small,.esjf .day.off span{color:#b5bdc3;font-weight:500}',
    '.esjf .day.sel{background:var(--key);border-color:var(--key);color:#fff}.esjf .day.sel small,.esjf .day.sel span{color:#fff}',
    '.esjf .tlabel{display:flex;align-items:baseline;justify-content:space-between;margin:14px 0 8px;font-size:13px;font-weight:700}',
    '.esjf .tlabel small{font-size:11.5px;color:var(--dim);font-weight:400}',
    '.esjf .times{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
    '.esjf .tm{border:1px solid var(--bd);background:#fff;border-radius:4px;height:42px;padding:0;text-align:center;cursor:pointer;font:600 15px "Outfit","Noto Sans JP",sans-serif;color:var(--ink);letter-spacing:.02em;-webkit-tap-highlight-color:transparent}',
    '.esjf .tm.sel{background:var(--key);border-color:var(--key);color:#fff}',
    '.esjf .tempty{grid-column:1/-1;font-size:13px;color:var(--dim);background:var(--bg2);border-radius:4px;padding:14px;text-align:center}',
    '.esjf .bnote{margin:8px 0 0;font-size:12px;color:var(--dim);line-height:1.7}.esjf .bnote a{color:var(--key);text-decoration:underline;text-underline-offset:3px}',
    '.esjf .bk-load{padding:22px 0;color:var(--dim);font-size:13px}',
    '.esjf .bk-err b{display:block;font-size:14px}.esjf .bk-err p{font-size:12.5px;color:var(--dim);line-height:1.7;margin:6px 0 0}',
    '.esjf .bk-err button{display:inline-block;margin:10px 8px 0 0;padding:9px 14px;border-radius:4px;font:600 13px "Noto Sans JP",sans-serif;border:1px solid var(--bd);background:#fff;color:var(--ink);cursor:pointer}',
    '.esjf .consent{display:flex;gap:9px;align-items:flex-start;margin-top:12px;padding-top:11px;border-top:1px solid #d6e6f2;cursor:pointer}',
    '.esjf .consent input{flex:none;width:19px;height:19px;margin:1px 0 0;accent-color:var(--key)}',
    '.esjf .consent span{font-size:13px;line-height:1.55}',
    '.esjf .consent small{display:block;font-size:11.5px;color:var(--dim);margin-top:2px}',
    '.esjf .consent.bad span{color:var(--red)}',
    '.esjf .sales{font-size:11.5px;line-height:1.6;color:var(--red);margin:0}',
    '.esjf .sales a{color:var(--key);text-decoration:underline;text-underline-offset:3px;font-weight:600}',
    '.esjf .chk{display:flex;gap:9px;align-items:flex-start;cursor:pointer;margin:8px 0 0;font-size:13px;font-weight:600;line-height:1.55}',
    '.esjf .chk input{margin-top:1px}.esjf .chk em{white-space:nowrap}',
    '.esjf .salesbox.bad .chk{color:var(--red)}',
    '.esjf .legal{font-size:11px;color:var(--dim);line-height:1.6;margin:0}.esjf .legal a{color:var(--dim);text-decoration:underline}',
    '.esjf .cta-main{width:100%;height:52px;border:none;border-radius:44px;background:var(--key);color:#fff;font:600 15px "Noto Sans JP",sans-serif;letter-spacing:.06em;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 16px;margin:4px 0 0}',
    '.esjf .cta-main:disabled{background:#c7d0d7;cursor:default}',
    '.esjf .cta-main.wait{background:#9db3c3}',
    '.esjf .note{font-size:11.5px;color:var(--dim);text-align:center;margin:-4px 0 0;line-height:1.5}',
    '.esjf .note:empty{display:none}',
    'form[data-esj-off]{position:absolute!important;left:-10000px!important;top:0!important;width:300px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}',
    '[data-esj-hide]{display:none!important}',
    '@media (max-width:540px){[data-esj-card]{padding:22px 8px 8px!important;width:calc(100% - 16px)!important;max-width:none!important;border-radius:20px!important}[data-esj-right]{padding:20px 14px 22px!important;border-radius:14px!important}[data-esj-card]>[data-esj-left]{padding:0 12px!important}}',
    '.esj-toast{position:fixed;left:50%;bottom:32px;transform:translateX(-50%);opacity:0;z-index:2147483000;background:#0f2233;color:#fff;font:500 13px/1.5 "Noto Sans JP",sans-serif;padding:10px 14px;border-radius:4px;max-width:88vw;text-align:center;transition:opacity .2s;pointer-events:none}',
    '.esj-toast.on{opacity:1}',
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

  /* ================= 資料請求ページ（/document）：広告LPと同じフォーム ================= */
  var st = { days: [], day: -1, dayKey: 0, slot: null, consult: false, state: 'idle', mins: 60, busy: false, inputFails: 0 };
  var card = null, sform = null;   // card＝このフォーム（広告LPと同じ入力欄）／sform＝STUDIOのフォーム（画面に出さず、送信だけに使う）
  var CONSULT_FROM_URL = qs.get('consult') === '1' || location.hash === '#consult';
  var $ = function (sel) { return card ? card.querySelector(sel) : null; };
  var byId = function (id) { return card ? card.querySelector('#' + id) : null; };

  function formHTML() {
    return '<form class="fm" novalidate autocomplete="on" onsubmit="return false">' +
      '<div class="fl" data-f="company"><label for="ef-company">会社名・屋号<em>必須</em></label><input id="ef-company" autocomplete="organization" placeholder="例）株式会社エシカル（個人の方は「個人」）"><p class="er">会社名か屋号を入れてください</p></div>' +
      '<div class="row2">' +
      '<div class="fl" data-f="name"><label for="ef-name">お名前<em>必須</em></label><input id="ef-name" autocomplete="name" placeholder="例）山田 太郎"><p class="er">お名前を入れてください</p></div>' +
      '<div class="fl" data-f="tel"><label for="ef-tel">電話番号<em>必須</em></label><input id="ef-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="例）09012345678"><p class="er">番号を確認してください</p></div>' +
      '</div>' +
      '<div class="fl" data-f="email"><label for="ef-email">メールアドレス<em>必須</em></label><input id="ef-email" type="email" inputmode="email" autocomplete="email" placeholder="例）info@example.com"><p class="er">メールアドレスを確認してください</p></div>' +
      '<div class="fl" data-f="note"><label for="ef-note">ご相談内容・当日聞きたいこと<em>必須</em></label><textarea id="ef-note" rows="2" maxlength="500" placeholder="例）集客につながるTikTok運用について相談したい"></textarea><p class="er">ご相談内容を入れてください</p></div>' +
      '<button type="button" class="more" data-more>＋ SNSのURL・お電話の時間帯（任意）</button>' +
      '<div class="morefl" data-morefl hidden>' +
      '<div class="fl"><label for="ef-link">TikTok・InstagramなどのURL<em class="opt">任意</em></label><input id="ef-link" type="url" inputmode="url" autocomplete="url" placeholder="https://"></div>' +
      '<div class="fl"><label for="ef-calltime">お電話がつながりやすい時間帯<em class="opt">任意</em></label><select id="ef-calltime"><option value="">指定なし</option><option>平日 10〜12時</option><option>平日 12〜15時</option><option>平日 15〜18時</option><option>平日 18時以降</option></select></div>' +
      '</div>' +
      '<div class="consult" data-consultbox>' +
      '<label class="consult-hd"><input type="checkbox" data-consult><span><b>無料相談も希望する</b><small>代表の荻原とZoomで60分・無料</small></span><img src="' + CEO + '" alt="" width="36" height="36"></label>' +
      '<div class="consult-bd" data-consultarea hidden>' +
      '<div data-cal></div>' +
      '<label class="consent" data-consentbox><input type="checkbox" data-consent><span>事前確認のお電話（2〜3分）に同意する<em>必須</em><small>2日前〜開始前に、担当者からお電話します。つながらない場合、当日は概要のご案内のみとなります。</small></span></label>' +
      '</div></div>' +
      '<div class="salesbox" data-salesbox><p class="sales">※本フォームはサービスのご相談専用です。営業・勧誘・各種ご提案はお断りしております。<br><a href="/proposal">営業・ご提案の方は「営業・ご提案窓口」へ</a></p>' +
      '<label class="chk"><input type="checkbox" data-nosales><span>営業・勧誘目的ではないことを確認しました<em>必須</em></span></label><p class="er">チェックを入れてください</p></div>' +
      '<div aria-hidden="true" style="position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden"><label>FAX番号<input type="text" data-fax tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="legal">送信により<a href="/privacy" target="_blank" rel="noopener">プライバシーポリシー</a>に同意したものとみなします。しつこい営業はいたしません。</p>' +
      '<button type="button" class="cta-main" data-submit>無料で資料を受け取る</button>' +
      '<p class="note" data-note></p>' +
      '</form>';
  }

  /* ---------- 空き枠（bookrun「HPから」の空き） ---------- */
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
      if (fi < 0) st.state = 'empty';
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
    if (st.state === 'loading' || st.state === 'idle') return '<div class="bk-load">空き状況を読み込んでいます…</div>';
    if (st.state === 'error' || st.state === 'empty') return '<div class="bk-err"><b>' + (st.state === 'empty' ? 'いま予約できる日時がありません' : '空き状況を読み込めませんでした') + '</b><p>このまま送信いただければ、担当者から日程のご連絡をします。</p>' + (st.state === 'error' ? '<button type="button" data-reload>もう一度読み込む</button>' : '') + '</div>';
    var cur = st.days[st.day] || st.days[0];
    return '<div class="mon"><b>' + cur.t.y + '年' + cur.t.m + '月</b><div class="nav"><button type="button" class="prev" aria-label="前の日付" data-nav="-1"></button><button type="button" class="next" aria-label="次の日付" data-nav="1"></button></div></div>' +
      '<div class="days">' + st.days.map(function (x, i) {
        var n = x.slots.length;
        var cls = ['day', x.t.w === 6 ? 'sat' : '', x.t.w === 0 ? 'sun' : '', n ? '' : 'off', i === st.day ? 'sel' : ''].join(' ');
        return '<button type="button" class="' + cls + '" data-day="' + i + '"' + (n ? '' : ' disabled') + ' aria-label="' + dlj(x.t) + (n ? ' 空きあり' : ' 空きなし') + '"><small>' + W[x.t.w] + '</small><b>' + x.t.d + '</b><span>' + (n ? '○' : '×') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="tlabel"><span data-tday>' + dlj(cur.t) + 'の空き時間</span><small>1回 約' + st.mins + '分</small></div>' +
      '<div class="times">' + timesHTML() + '</div>' +
      '<p class="bnote">ご希望の日時がない場合は、<a href="' + ELINE + '/go/lpchat" target="_blank" rel="noopener">LINEでご相談ください</a></p>';
  }
  function timesHTML() {
    var x = st.days[st.day];
    if (!x || !x.slots.length) return '<div class="tempty">この日は空きがありません</div>';
    return x.slots.map(function (s) { return '<button type="button" class="tm' + (st.slot && st.slot.s === s.s ? ' sel' : '') + '" data-s="' + s.s + '" aria-label="' + hm(s.s) + '〜' + hm(s.e) + '">' + hm(s.s) + '</button>'; }).join('');
  }
  function centerDay() { var sc = $('.days'), b = sc && sc.querySelector('.day.sel'); if (b) sc.scrollTo({ left: b.offsetLeft - sc.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); }
  function paint() { if (!card) return; $('[data-cal]').innerHTML = calHTML(); if (st.consult) setTimeout(centerDay, 30); syncFoot(); }
  function repaintTimes() {
    card.querySelectorAll('.day').forEach(function (b) { b.classList.toggle('sel', +b.dataset.day === st.day); });
    var t = $('.times'); if (t) t.innerHTML = timesHTML();
    var l = $('[data-tday]'); if (l) l.textContent = dlj(st.days[st.day].t) + 'の空き時間';
    var m = $('.mon b'); if (m) { var tt = st.days[st.day].t; m.textContent = tt.y + '年' + tt.m + '月'; }
  }

  /* ---------- 送信ボタンの文言（広告LPと同じ） ---------- */
  var booking = function () { return st.consult && st.state === 'ok'; };
  function syncFoot() {
    if (!card) return;
    var b = $('[data-submit]'), n = $('[data-note]'), note = '';
    b.className = 'cta-main'; b.disabled = false;
    if (st.busy) { b.disabled = true; b.textContent = booking() ? '予約を確定しています…' : '送信しています…'; note = '数秒お待ちください'; }
    else if (st.consult && (st.state === 'loading' || st.state === 'idle')) { b.disabled = true; b.textContent = '空き状況を読み込んでいます…'; }
    else if (booking()) {
      if (!st.slot) { b.classList.add('wait'); b.textContent = '相談の日時を選んでください'; note = '資料もメールでお送りします'; }
      else { b.textContent = dl(J(st.slot.s)) + ' ' + hm(st.slot.s) + '〜で申し込む'; note = slotLabel(st.slot) + '・Zoom／資料もメールでお送りします'; }
    } else { b.textContent = '無料で資料を受け取る'; note = st.consult ? '無料相談の日程は、担当者からご連絡します' : 'しつこい営業はいたしません'; }
    n.textContent = note;
  }
  function scrollToEl(el) { var top = el.getBoundingClientRect().top + scrollY - 100; scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }
  function setConsult(on, scroll) {
    if (!card) return;
    st.consult = !!on;
    $('[data-consult]').checked = st.consult;
    $('[data-consultbox]').classList.toggle('on', st.consult);
    $('[data-consultarea]').hidden = !st.consult;
    if (st.consult && (st.state === 'idle' || st.state === 'error')) loadSlots();
    if (st.consult) { setTimeout(centerDay, 60); if (scroll) setTimeout(function () { scrollToEl($('[data-consultbox]')); }, 90); }
    syncFoot();
  }

  /* ---------- 入力 ---------- */
  var F = { company: 'ef-company', name: 'ef-name', email: 'ef-email', tel: 'ef-tel', note: 'ef-note' };
  var normTel = function (s) {
    var x = String(s || '').replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[^\d+]/g, ''); x = x.replace(/(?!^)\+/g, '');
    if (x.indexOf('+81') === 0) x = '0' + x.slice(3).replace(/^0/, ''); else if (/^81\d{9,10}$/.test(x)) x = '0' + x.slice(2); x = x.replace(/\D/g, '');
    if (/^0[5789]0\d{8}$/.test(x)) return x.slice(0, 3) + '-' + x.slice(3, 7) + '-' + x.slice(7); if (/^0\d{9}$/.test(x)) return x.slice(0, 2) + '-' + x.slice(2, 6) + '-' + x.slice(6); return x || String(s || '').trim();
  };
  var okFn = { company: function (v) { return v.trim().length > 0; }, name: function (v) { return v.trim().length > 0; }, email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, tel: function (v) { return /^0\d{9,10}$/.test(normTel(v).replace(/\D/g, '')); }, note: function (v) { return v.trim().length > 0; } };
  function formOk(mark) {
    var all = true;
    Object.keys(F).forEach(function (k) { var el = byId(F[k]), fl = el.closest('.fl'), ok = okFn[k](el.value); if (mark) fl.classList.toggle('bad', !ok); if (!ok) all = false; });
    return all;
  }
  var val = function (id) { var el = byId(id); return el ? String(el.value || '').trim() : ''; };
  function fields() { return { company: val('ef-company'), name: val('ef-name'), email: val('ef-email'), tel: normTel(val('ef-tel')), link: val('ef-link'), note: val('ef-note'), calltime: val('ef-calltime') }; }
  // HPの「営業メール対策」と同じ見分け方（日程調整・配信停止のリンク、フォーム営業の文言）
  var NG = [
    /timerex\.net|service-link\.app|un-sub\.net|eigyouya\.jp|x\.gd\/|bit\.ly\/|jicoo\.com|calendly\.com|eeasy\.jp|spirinc|aporaku/i,
    /配信停止|送信停止|配信を停止|今後の(ご案内|ご連絡|ご送付)[^。\n]{0,8}(不要|ご不要)|以後(お送り|送信|ご連絡|配信)[^。\n]{0,4}(いたしません|しません|致しません)|ご案内不要|不要な場合は/,
    /フォーム営業|営業リスト|フォームより(ご連絡|失礼)|フォームから(ご連絡|失礼)|お問い合わせフォームより|問合せフォームより/
  ];
  function isSales(d) { var t = [d.company, d.name, d.email, d.tel, d.link, d.note].join('\n'); return NG.some(function (re) { return re.test(t); }); }
  var isBot = function () { return !!(card.querySelector('[data-fax]').value) || Date.now() - T_OPEN < 3000; };

  function bindForm() {
    Object.keys(F).forEach(function (k) {
      var el = byId(F[k]);
      el.addEventListener('input', function () { el.closest('.fl').classList.remove('bad'); });
      el.addEventListener('blur', function () { if (k === 'tel' && el.value) el.value = normTel(el.value); });
    });
    $('[data-more]').addEventListener('click', function (e) { e.currentTarget.hidden = true; var m = $('[data-morefl]'); m.hidden = false; m.querySelector('input').focus(); });
    $('[data-consult]').addEventListener('change', function (e) { setConsult(e.target.checked, true); });
    $('[data-consent]').addEventListener('change', function () { $('[data-consentbox]').classList.remove('bad'); });
    $('[data-nosales]').addEventListener('change', function () { $('[data-salesbox]').classList.remove('bad'); });
    $('[data-cal]').addEventListener('click', function (e) {
      if (e.target.closest('[data-reload]')) { loadSlots(); return; }
      var dayB = e.target.closest('.day'), tmB = e.target.closest('.tm'), nav = e.target.closest('[data-nav]');
      if (dayB && !dayB.disabled) { st.day = +dayB.dataset.day; st.dayKey = st.days[st.day].t.key; st.slot = null; repaintTimes(); centerDay(); syncFoot(); }
      if (tmB) { st.slot = st.days[st.day].slots.find(function (s) { return s.s === tmB.dataset.s; }) || null; repaintTimes(); syncFoot(); }
      if (nav) { var sc = $('.days'); sc.scrollBy({ left: (+nav.dataset.nav) * sc.clientWidth * 0.9, behavior: 'smooth' }); }
    });
    $('[data-submit]').addEventListener('click', onSubmit);
  }

  /* ---------- 送信 ---------- */
  function save(o) { o.at = Date.now(); o.test = TEST; ss.set(KEY, JSON.stringify(o)); }
  function postServer(d, extra) {
    try { fetch(ELINE + '/lpbook/request', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ site: 'hp', company: d.company, name: d.name, email: d.email, tel: d.tel, link: d.link, note: d.note, calltime: d.calltime, test: TEST }, extra)) }).catch(function () {}); } catch (_) {}
  }
  function onSubmit() {
    if (st.busy) return;
    var telEl = byId('ef-tel'); if (telEl.value) telEl.value = normTel(telEl.value);
    var ok = formOk(true), ns = $('[data-nosales]').checked;
    $('[data-salesbox]').classList.toggle('bad', !ns);
    if (!ok || !ns) { var bad = card.querySelector('.fl.bad input,.fl.bad textarea') || $('[data-salesbox].bad input'); if (bad) { scrollToEl(bad.closest('.fl, [data-salesbox]')); bad.focus({ preventScroll: true }); } return; }
    var d = fields();
    if (isSales(d)) {
      if (window.confirm('営業・勧誘・各種ご提案は、このフォームではお断りしております。\n\n営業・ご提案の方は、専用の「営業・ご提案窓口」からお送りください。\n窓口のページを開きますか？\n\n（TikTok運用などのご相談の方は「キャンセル」を押し、URLや配信停止のご案内を含めずにお送りください）')) location.href = '/proposal';
      return;
    }
    if (st.consult && (st.state === 'loading' || st.state === 'idle')) return;
    if (!booking()) {
      if (st.consult) { save({ kind: 'request', slot: null, name: d.name }); postServer(d, { slot: '', reason: st.state === 'empty' ? 'noslot' : 'noload' }); }
      else { ss.del(KEY); if (d.link || d.note || d.calltime) postServer(d, { kind: 'note' }); }
      return toStudio(d);
    }
    if (!st.slot) { toast('無料相談の日時を選んでください'); var cb = $('[data-consultbox]'); scrollToEl(cb); cb.classList.add('flash'); setTimeout(function () { cb.classList.remove('flash'); }, 1200); return; }
    if (!$('[data-consent]').checked) { var c = $('[data-consentbox]'); c.classList.add('bad'); scrollToEl(c); toast('事前確認のお電話への同意にチェックを入れてください'); return; }
    if (isBot()) { save({ kind: 'request', slot: st.slot, name: d.name }); return toStudio(d); } // いたずら・ボット：予約はしない
    book(d);
  }
  function book(d) {
    var slot = st.slot;
    st.busy = true; syncFoot();
    var note = [d.calltime ? '【つながりやすい時間帯】' + d.calltime : '', d.note].filter(Boolean).join('\n');
    var ac = ('AbortController' in window) ? new AbortController() : null;
    var tm = setTimeout(function () { try { ac && ac.abort(); } catch (_) {} }, 45000);
    fetch(ELINE + '/lpbook/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac ? ac.signal : undefined, body: JSON.stringify({ site: 'hp', slot: keyOf(slot), company: d.company, name: d.name, email: d.email, tel: d.tel, link: d.link, note: note, consent: true, hp: card.querySelector('[data-fax]').value, elapsed: Date.now() - T_OPEN, src: '', test: TEST }) })
      .then(function (r) { return r.json().catch(function () { return null; }); }, function () { return null; })
      .then(function (res) {
        clearTimeout(tm);
        if (res && res.ok && res.quiet) { save({ kind: 'request', slot: slot, name: d.name }); return toStudio(d); }
        if (res && res.ok) {
          save({ kind: 'booked', slot: { s: res.s, e: res.e }, name: d.name, code: res.code, line: res.line, auto: !!res.auto, status: res.status, mode: res.mode });
          gaEvent('consult_booked');
          return toStudio(d);
        }
        if (res && res.reason === 'taken') { st.busy = false; st.slot = null; toast('その時間は、先ほど埋まってしまいました。別の時間をお選びください。'); loadSlots(); syncFoot(); scrollToEl($('[data-consultbox]')); return; }
        if (res && res.reason === 'dup') { save({ kind: 'dup', s: res.s, name: d.name }); return toStudio(d); }
        if (res && res.reason === 'input' && st.inputFails < 1) {
          st.busy = false; st.inputFails++; syncFoot();
          var el = byId(F[res.field] || ''); if (el) { el.closest('.fl').classList.add('bad'); el.focus(); } else if (res.field === 'consent') $('[data-consentbox]').classList.add('bad');
          toast('入力内容をご確認ください。'); return;
        }
        // 予約まで進めなかった（混雑・通信エラーなど）：資料請求は送り、担当者から日程を確認する
        save({ kind: 'request', slot: slot, name: d.name });
        postServer(d, { slot: keyOf(slot), reason: res ? (res.reason || 'ng') : 'network' });
        toStudio(d);
      });
  }

  /* ---------- STUDIOのフォームに同じ内容を入れて送る（資料のメール・社内通知はSTUDIOのまま） ---------- */
  function setInput(el, v) {
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, v); else el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function toStudio(d) {
    st.busy = true; syncFoot();
    if (TEST) { setTimeout(function () { location.href = '/document/thanks'; }, 400); return; }
    var f = sform && document.contains(sform) ? sform : findStudioForm();
    var get = function (n) { return f && f.querySelector('[name="' + n + '"]'); };
    var map = { 'お名前': d.name, '会社名・屋号': d.company, 'メールアドレス': d.email, '電話番号': d.tel };
    var miss = !f || Object.keys(map).some(function (n) { return !get(n); });
    if (miss) return failStudio('form');
    Object.keys(map).forEach(function (n) { setInput(get(n), map[n]); });
    var ck = get('営業確認'); if (ck && !ck.checked) ck.click();
    var b = f.querySelector('button[type="submit"], button:not([type]), input[type="submit"]');
    if (!b) return failStudio('button');
    b.click();
    // STUDIO側の送信が通らずページが変わらないとき
    setTimeout(function () { if (path() === '/document' && st.busy) failStudio('timeout'); }, 15000);
  }
  function failStudio(why) {
    st.busy = false;
    var saved = ss.get(KEY);
    if (saved && JSON.parse(saved).kind === 'booked') { // 予約は済んでいる＝この場で予約の結果を見せる
      var host = document.createElement('div'); card.replaceWith(host); card = null; renderDone(host, true);
      try { var h = byId('esjDone'); h.insertAdjacentHTML('beforeend', '<p class="mail">※資料の送信がうまくいかなかった可能性があります。資料が届かない場合は、担当者にお申し付けください。</p>'); } catch (_) {}
      return;
    }
    syncFoot();
    var n = $('[data-note]'); if (n) n.textContent = '送信できませんでした。通信状況をご確認のうえ、もう一度お試しください。（' + why + '）';
  }

  /* ---------- ページの組み替え：特典の紹介を隠し、STUDIOのフォームの場所にこのフォームを出す ---------- */
  function findStudioForm() {
    var em = document.querySelector('form input[name="メールアドレス"]');
    var f = em && em.closest('form');
    if (!f || !['お名前', '会社名・屋号', '電話番号'].every(function (n) { return f.querySelector('[name="' + n + '"]'); })) return null;
    return f;
  }
  function imp(el, k, v) { if (el && el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, 'important'); }
  function injectForm() {
    var f = findStudioForm(); if (!f) return;
    var right = f.parentElement, cardBox = right && right.parentElement;
    if (!right || !cardBox) return;
    var first = !card;
    if (first) { card = document.createElement('div'); card.className = 'esjf'; card.id = 'esjForm'; card.innerHTML = formHTML(); bindForm(); }
    if (!right.contains(card)) right.insertBefore(card, right.firstChild);
    sform = f;
    if (!f.hasAttribute('data-esj-off')) f.setAttribute('data-esj-off', '');
    [].slice.call(right.children).forEach(function (c) { if (c !== card && c !== f && !c.hasAttribute('data-esj-hide')) c.setAttribute('data-esj-hide', ''); }); // STUDIOの注意書き（フォームの下）
    // 左の列：見出し（資料請求フォーム／Document）だけ残し、特典（7点セット）の紹介を隠す
    var left = [].slice.call(cardBox.children).find(function (c) { return c !== right; });
    if (left) {
      [].slice.call(left.children).forEach(function (c, i) { if (i > 0 && !c.hasAttribute('data-esj-hide')) c.setAttribute('data-esj-hide', ''); });
      var t = [].slice.call(left.querySelectorAll('p, h1, h2')).find(function (p) { return p.textContent.trim() === '資料請求フォーム'; });
      if (t) t.textContent = '資料請求・無料相談';
      imp(left, 'width', '100%'); imp(left, 'max-width', '640px');
    }
    // 2列 → 1列（PCでも中央にフォーム）
    imp(cardBox, 'flex-direction', 'column'); imp(cardBox, 'align-items', 'center');
    if (!cardBox.hasAttribute('data-esj-card')) cardBox.setAttribute('data-esj-card', '');
    if (!right.hasAttribute('data-esj-right')) right.setAttribute('data-esj-right', '');
    if (left && !left.hasAttribute('data-esj-left')) left.setAttribute('data-esj-left', '');
    imp(right, 'width', '100%'); imp(right, 'max-width', '640px');
    if (first) {
      setConsult(CONSULT_FROM_URL, false);
      if (CONSULT_FROM_URL) setTimeout(function () { scrollToEl(card); }, 600);
      loadSlots();
      syncFoot();
    }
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
  function tick() {
    var p = path();
    rewriteLinks();
    if (p === '/document') { addCss(); testBadge(); injectForm(); }
    else if (p === '/document/thanks') { addCss(); testBadge(); injectThanks(); }
  }
  setInterval(tick, 400);
  if (document.readyState !== 'loading') tick(); else document.addEventListener('DOMContentLoaded', tick);
  setInterval(function () { if (card && st.consult && document.visibilityState === 'visible' && !st.busy) loadSlots(); }, 3 * 60 * 1000);
})();
