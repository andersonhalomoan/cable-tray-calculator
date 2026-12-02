'use strict';
// Landing / welcome screen. Shown when the app is opened; skipped on reload within the same browser tab session.
(function () {
  const KEY = 'cable-tray-calculator.entered';
  const landing = document.getElementById('landing');
  if (!landing) return;

  const enterBtn = document.getElementById('landing-enter');
  const guideBtn = document.getElementById('landing-guide');
  const homeBtn = document.getElementById('brand-home');
  const year = document.getElementById('landing-year');
  if (year) year.textContent = new Date().getFullYear();

  const show = () => {
    landing.classList.remove('is-hidden');
    document.body.classList.add('landing-open');
    setTimeout(() => enterBtn && enterBtn.focus(), 50);
  };
  const hide = () => {
    landing.classList.add('is-hidden');
    document.body.classList.remove('landing-open');
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage unavailable */ }
  };
  const openTab = tab => {
    const btn = document.querySelector(`#tabs button[data-tab="${tab}"]`);
    if (btn) btn.click();
  };

  let entered = false;
  try { entered = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* ignore */ }
  if (entered) { landing.classList.add('is-hidden'); } else { show(); }

  enterBtn && enterBtn.addEventListener('click', hide);
  guideBtn && guideBtn.addEventListener('click', () => { openTab('guide'); hide(); });
  homeBtn && homeBtn.addEventListener('click', show);
  document.addEventListener('keydown', e => {
    if (landing.classList.contains('is-hidden')) return;
    if (e.key === 'Enter' && document.activeElement !== guideBtn) { e.preventDefault(); hide(); }
  });
})();
