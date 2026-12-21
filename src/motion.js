import './motion.css';

export function setupMotion() {
  const intro = document.querySelector('#match-intro');
  const page = document.querySelector('.page');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'rizi-match-intro-seen';
  let timeout;
  let replaying = false;
  let playing = false;
  let observer;
  const animations = new Set();

  function animate(element, frames, options) {
    if (!element?.animate || preference.matches) return;
    const animation = element.animate(frames, options);
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
  }

  function showHero() {
    if (location.hash && location.hash !== '#perkenalan') return;
    animate(document.querySelector('.poster-title'), [
      { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' },
    ], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
    for (const [index, selector] of ['.hero-intro', '.hero-rail'].entries()) {
      animate(document.querySelector(selector), [
        { opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 550, delay: index * 100, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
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
    if (!replaying) showHero();
  }

  function playIntro(replay = false) {
    if (intro.open) return;
    replaying = replay;
    playing = true;
    document.querySelector('#settings').close();
    intro.classList.remove('is-playing');
    intro.showModal();
    page.inert = true;
    document.documentElement.classList.add('intro-active');
    intro.classList.add('is-playing');
    document.querySelector('#skip-intro').textContent = preference.matches ? 'Masuk portofolio' : 'Lewati intro ↗';
    try { sessionStorage.setItem(seenKey, '1'); } catch {}
    if (!preference.matches) timeout = setTimeout(finishIntro, 3200);
  }

  intro.addEventListener('close', () => { if (!intro.open) finishIntro(); });
  document.querySelector('#skip-intro').addEventListener('click', finishIntro);
  document.querySelector('#replay-intro').addEventListener('click', () => playIntro(true));
  preference.addEventListener('change', () => {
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
