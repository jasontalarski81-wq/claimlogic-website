/* ClaimLogic ad pixels — Meta + TikTok, driven by window.CL_PIXELS = { meta: '', tiktok: '' } set at the top of each page.
   Empty ID → that pixel never loads (no network request). Events: window.clTrack('PageView'|'ViewContent'|'Lead'|'CompleteRegistration', params).
   Scripts are injected after the page has loaded so they never slow the first paint; events fired earlier are queued. */
(function () {
  var C = window.CL_PIXELS || {};
  var META = String(C.meta || '').trim();
  var TT = String(C.tiktok || '').trim();
  var ready = false, pending = [];
  var TT_EVENT = { PageView: null, ViewContent: 'ViewContent', Lead: 'SubmitForm', CompleteRegistration: 'CompleteRegistration' };

  function send(ev, params) {
    params = params || {};
    try { if (META && window.fbq) window.fbq('track', ev, params); } catch (e) {}
    try {
      if (TT && window.ttq) {
        var t = Object.prototype.hasOwnProperty.call(TT_EVENT, ev) ? TT_EVENT[ev] : ev;
        if (t) window.ttq.track(t, params);
      }
    } catch (e) {}
  }
  window.clTrack = function (ev, params) {
    if (!META && !TT) return;
    if (ready) send(ev, params); else pending.push([ev, params]);
  };
  if (!META && !TT) return;

  function init() {
    if (ready) return;
    if (META) {
      /* Meta Pixel base code */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', META);
      window.fbq('track', 'PageView');
    }
    if (TT) {
      /* TikTok Pixel base code */
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
        ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } };
        for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
        ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e };
        ttq.load = function (e, n) { var r = 'https://analytics.tiktok.com/i18n/pixel/events.js', o = n && n.partner; ttq._i = ttq._i || {}, ttq._i[e] = [], ttq._i[e]._u = r, ttq._t = ttq._t || {}, ttq._t[e] = +new Date, ttq._o = ttq._o || {}, ttq._o[e] = n || {};
          n = document.createElement('script'); n.type = 'text/javascript', n.async = !0, n.src = r + '?sdkid=' + e + '&lib=' + t; e = document.getElementsByTagName('script')[0]; e.parentNode.insertBefore(n, e) };
        ttq.load(TT); ttq.page();
      }(window, document, 'ttq');
    }
    ready = true;
    for (var i = 0; i < pending.length; i++) send(pending[i][0], pending[i][1]);
    pending = [];
  }
  function later() { setTimeout(init, 1200); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  // Lead / CompleteRegistration may fire before load finishes (fast submit) — flush right away in that case
  window.clTrackNow = function (ev, params) { if (!META && !TT) return; if (!ready) init(); send(ev, params); };
})();
