import './motion.css';

export function setupMotion() {
  const intro = document.querySelector('#match-intro');
  const page = document.querySelector('.page');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const idleToggle = document.querySelector('#toggle-idle');
  const hero = document.querySelector('.hero');
  const seenKey = 'rizi-match-intro-seen';
  let timeout;
  let replaying = false;
  let playing = false;
  let heroStarted = false;
  let observer;
  let heroVisible = false;
  let idleEnabled = true;
  const animations = new Set();

  try { idleEnabled = localStorage.getItem('rizi-poster-idle') !== 'off'; } catch {}

  function syncIdle() {
    document.documentElement.classList.toggle('idle-running', idleEnabled && heroVisible && !preference.matches && !document.hidden && !intro.open);
    idleToggle.setAttribute('aria-pressed', String(idleEnabled));
    idleToggle.textContent = preference.matches ? 'Mengikuti perangkat' : idleEnabled ? 'Aktif' : 'Dijeda';
    idleToggle.disabled = preference.matches;
  }

  idleToggle.addEventListener('click', () => {
    idleEnabled = !idleEnabled;
    try { localStorage.setItem('rizi-poster-idle', idleEnabled ? 'on' : 'off'); } catch {}
    syncIdle();
  });
  document.addEventListener('visibilitychange', syncIdle);
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      syncIdle();
    });
    visibility.observe(hero);
  } else heroVisible = true;
  syncIdle();

  function animate(element, frames, options) {
    if (!element?.animate || preference.matches) return;
    const animation = element.animate(frames, options);
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
  }

  function showHero() {
    if (location.hash && location.hash !== '#perkenalan') return;
    animate(document.querySelector('.poster-title'), [
      { opacity: .3, transform: 'translateY(24px) scale(.97)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 1000, easing: 'cubic-bezier(.16,1,.3,1)' });
    animate(document.querySelector('.art'), [
      { opacity: .7, transform: 'translateY(16px) scale(1.015)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
    for (const [index, selector] of ['.hero-intro', '.hero-rail'].entries()) {
      animate(document.querySelector(selector), [
        { opacity: .4, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 800, delay: 80 + index * 90, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }

  function startHero() {
    if (replaying || heroStarted) return;
    heroStarted = true;
    showHero();
  }

  function finishIntro() {
    clearTimeout(timeout);
    page.inert = false;
    document.documentElement.classList.remove('intro-active');
    intro.classList.remove('is-playing');
    if (!playing) return;
    playing = false;
    if (intro.open) intro.close();
    const target = document.querySelector(replaying ? '#open-settings' : '#heading');
    if (!replaying) target.setAttribute('tabindex', '-1');
    requestAnimationFrame(() => {
      if (!intro.open) target.focus({ preventScroll: true });
    });
    startHero();
    syncIdle();
  }

  function playIntro(replay = false) {
    if (intro.open) return;
    replaying = replay;
    heroStarted = false;
    playing = true;
    document.querySelector('#settings').close();
    intro.classList.remove('is-playing');
    intro.showModal();
    page.inert = true;
    document.documentElement.classList.add('intro-active');
    intro.classList.add('is-playing');
    syncIdle();
    document.querySelector('#skip-intro').textContent = preference.matches ? 'Masuk portofolio' : 'Lewati intro ↗';
    try { sessionStorage.setItem(seenKey, '1'); } catch {}
    if (!preference.matches) timeout = setTimeout(finishIntro, 3200);
  }

  intro.addEventListener('close', () => { if (!intro.open) finishIntro(); });
  intro.addEventListener('animationstart', event => {
    if (event.target === intro && event.animationName === 'intro-exit') startHero();
  });
  intro.addEventListener('animationend', event => {
    if (event.target === intro && event.animationName === 'intro-exit') finishIntro();
  });
  document.querySelector('#skip-intro').addEventListener('click', finishIntro);
  document.querySelector('#replay-intro').addEventListener('click', () => playIntro(true));
  preference.addEventListener('change', () => {
    syncIdle();
    if (!preference.matches) return;
    if (intro.open) finishIntro();
    observer?.disconnect();
    for (const animation of animations) animation.cancel();
    animations.clear();
  });
  window.addEventListener('pagehide', finishIntro);

  let seen = false;
  try { seen = sessionStorage.getItem(seenKey) === '1'; } catch {}
  if (!seen && !preference.matches && !location.hash) playIntro();
  else showHero();

  if (preference.matches || !('IntersectionObserver' in window)) return;
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (entry.target.contains(document.activeElement)) continue;
      animate(entry.target, [
        { clipPath: 'inset(0 0 22% 0)', opacity: .4, transform: 'translateY(18px)' },
        { clipPath: 'inset(0 0 0% 0)', opacity: 1, transform: 'translateY(0)' },
      ], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }, { threshold: .08 });
  document.querySelectorAll('.section-head, .project-sheet, .project-row, .contact-intro').forEach(element => observer.observe(element));
}
