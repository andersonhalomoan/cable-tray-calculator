'use strict';
// PWA: service worker registration + "Install app" button (Chrome/Edge/Android) + iOS hint.
(function () {
  const btns = Array.from(document.querySelectorAll('[data-install]'));
  const hint = document.getElementById('ios-hint');
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;

  const showBtns = on => btns.forEach(b => { b.hidden = !on; });
  showBtns(false);

  if (!standalone) {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferred = e;
      showBtns(true);
    });
    // iPhone/iPad Safari has no install prompt: show the button and explain "Add to Home Screen".
    if (isIOS) showBtns(true);
  }

  btns.forEach(b => b.addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) { /* ignore */ }
      deferred = null;
      showBtns(false);
    } else if (isIOS && hint) {
      hint.hidden = false;
    }
  }));
  if (hint) hint.addEventListener('click', () => { hint.hidden = true; });

  window.addEventListener('appinstalled', () => { deferred = null; showBtns(false); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW:', err.message));
    });
  }
})();
