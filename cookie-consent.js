/* Schramm AdLabs: cookie consent popup + Google Consent Mode v2.
   The consent default is set inline in each page's <head> before the Google tag.
   This file shows the popup and updates consent when the visitor chooses. */
(function () {
  var KEY = 'sal_cookie_consent';
  var MAX_AGE_DAYS = 180;

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      if (!v) return null;
      var p = v.split('|');
      if (!p[1] || (Date.now() - Number(p[1])) / 864e5 > MAX_AGE_DAYS) return null;
      return p[0];
    } catch (e) { return null; }
  }

  function save(choice) {
    try { localStorage.setItem(KEY, choice + '|' + Date.now()); } catch (e) {}
  }

  function apply(choice) {
    var g = choice === 'granted' ? 'granted' : 'denied';
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function () { window.dataLayer.push(arguments); };
    }
    window.gtag('consent', 'update', {
      analytics_storage: g,
      ad_storage: g,
      ad_user_data: g,
      ad_personalization: g
    });
  }

  var css =
    '.ck-bar{position:fixed;left:20px;bottom:20px;z-index:2147483000;max-width:420px;width:calc(100% - 40px);' +
    'background:#0b1424;color:#dce6f3;border:1px solid rgba(91,155,255,.28);border-radius:16px;' +
    'box-shadow:0 20px 50px rgba(0,0,0,.45);padding:20px 22px;font:14px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;' +
    'transform:translateY(20px);opacity:0;transition:transform .35s ease,opacity .35s ease}' +
    '.ck-bar.ck-in{transform:none;opacity:1}' +
    '.ck-bar h4{margin:0 0 6px;color:#fff;font-size:16px;font-weight:700;letter-spacing:0}' +
    '.ck-bar p{margin:0 0 16px;color:#aebbd0;font-size:13.5px}' +
    '.ck-btns{display:flex;gap:10px;flex-wrap:wrap}' +
    '.ck-btns button{flex:1 1 120px;min-height:44px;border-radius:10px;font:600 14px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;padding:0 16px}' +
    '.ck-acc{background:#3669B0;color:#fff;border:1px solid #3669B0}.ck-acc:hover{background:#2f5c9c}' +
    '.ck-rej{background:transparent;color:#dce6f3;border:1px solid rgba(255,255,255,.25)}.ck-rej:hover{border-color:#fff;color:#fff}' +
    '.ck-btns button:focus-visible{outline:2px solid #9cc2ff;outline-offset:2px}' +
    '@media(max-width:600px){.ck-bar{left:12px;right:12px;bottom:12px;width:auto;max-width:none;' +
    'bottom:calc(12px + env(safe-area-inset-bottom))}}' +
    '@media(prefers-reduced-motion:reduce){.ck-bar{transition:none}}';

  function show() {
    if (document.getElementById('ck-bar')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.id = 'ck-bar';
    bar.className = 'ck-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.innerHTML =
      '<h4>We value your privacy</h4>' +
      '<p>We use cookies to understand how visitors use our website and to improve your experience. ' +
      'Click “Accept” to allow analytics cookies, or “Reject” to continue with essential cookies only.</p>' +
      '<div class="ck-btns"><button type="button" class="ck-rej">Reject</button>' +
      '<button type="button" class="ck-acc">Accept</button></div>';
    document.body.appendChild(bar);

    // Lift the WhatsApp button so the popup does not cover it.
    var fab = document.querySelector('.fab, .wa-float, .whatsapp-float');
    var oldBottom = fab ? fab.style.bottom : '';
    if (fab && window.innerWidth <= 600) fab.style.bottom = (bar.offsetHeight + 24) + 'px';

    requestAnimationFrame(function () { bar.classList.add('ck-in'); });

    function choose(choice) {
      save(choice);
      apply(choice);
      bar.classList.remove('ck-in');
      if (fab) fab.style.bottom = oldBottom;
      setTimeout(function () { bar.remove(); }, 350);
    }
    bar.querySelector('.ck-acc').addEventListener('click', function () { choose('granted'); });
    bar.querySelector('.ck-rej').addEventListener('click', function () { choose('denied'); });
  }

  // Lets a "Cookie settings" link reopen the popup: onclick="openCookieSettings()".
  window.openCookieSettings = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    show();
  };

  var c = read();
  if (c) { apply(c); return; }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 800); });
  } else {
    setTimeout(show, 800);
  }
})();
