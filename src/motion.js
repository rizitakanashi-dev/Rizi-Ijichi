import './motion.css';
import activityAnimation from './lottie/activity.json';

const animeModule = import('animejs').catch(() => null);

export function setupMotion() {
  const intro = document.querySelector('#match-intro');
  const page = document.querySelector('.page');
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const idleToggle = document.querySelector('#toggle-idle');
  const hero = document.querySelector('.hero');
  const haloLayer = document.querySelector('#vanta-halo');
  const lottieTarget = document.querySelector('#activity-lottie');
  const introVideo = document.querySelector('#intro-video');
  const seenKey = 'rizi-match-intro-seen';
  let timeout;
  let replaying = false;
  let playing = false;
  let heroStarted = false;
  let observer;
  let heroVisible = false;
  let idleEnabled = true;
  let halo;
  let haloLoading;
  let haloModule;
  let activity;
  let lottieModule;
  let lottieLoading;
  let introAnimation;
  let heroAnimation;
  const animations = new Set();
  const idleAnimations = new Set();

  function showIntroVideo() {
    if (introVideo?.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) intro.classList.add('video-ready');
  }

  introVideo?.addEventListener('loadeddata', showIntroVideo);
  introVideo?.addEventListener('canplay', showIntroVideo);

  try { idleEnabled = localStorage.getItem('rizi-poster-idle') !== 'off'; } catch {}

  function haloOptions(THREE) {
    const light = root.dataset.theme === 'light';
    return {
      THREE,
      baseColor: light ? 0x9e315d : 0xf5ce62,
      color2: light ? 0x735511 : 0xf5a9c8,
      backgroundColor: light ? 0xfffaf1 : 0x202226,
      backgroundAlpha: 0,
      amplitudeFactor: .35,
      ringFactor: .65,
      rotationFactor: .45,
      size: 1.15,
      speed: .22,
      mouseControls: false,
      touchControls: false,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
    };
  }

  function startHalo() {
    if (halo || haloLoading || !haloLayer || !heroVisible || preference.matches || document.hidden || !idleEnabled || innerWidth < 700 || !window.WebGLRenderingContext) return;
    haloLoading = Promise.all([import('three'), import('vanta/src/vanta.halo.js')])
      .then(([three, vanta]) => {
        haloModule = { THREE: three, HALO: vanta.default };
        if (preference.matches || document.hidden || !heroVisible || !idleEnabled || innerWidth < 700) return;
        halo = haloModule.HALO({ el: haloLayer, ...haloOptions(haloModule.THREE) });
        if (!halo?.renderer?.domElement) {
          halo?.destroy?.();
          halo = null;
          haloLayer.hidden = true;
        }
      })
      .catch(() => { haloLayer.hidden = true; })
      .finally(() => { haloLoading = null; });
  }

  function startActivity() {
    if (activity || lottieLoading || !lottieTarget || preference.matches || !heroVisible || document.hidden || !idleEnabled) return;
    lottieLoading = (lottieModule ? Promise.resolve(lottieModule) : import('lottie-web'))
      .then(module => {
        lottieModule = module.default || module;
        if (preference.matches || document.hidden || !heroVisible || !idleEnabled) return;
        activity = lottieModule.loadAnimation({
          container: lottieTarget,
          renderer: 'svg',
          loop: true,
          autoplay: false,
          animationData: activityAnimation,
        });
        activity.addEventListener('data_failed', () => { lottieTarget.hidden = true; });
        if (preference.matches || document.hidden || !heroVisible || !idleEnabled) activity.pause();
        else activity.play();
      })
      .catch(() => { lottieTarget.hidden = true; })
      .finally(() => { lottieLoading = null; });
  }

  function syncThirdPartyMotion() {
    const active = idleEnabled && heroVisible && !preference.matches && !document.hidden && !intro.open;
    if (active) {
      startHalo();
      startActivity();
      activity?.play();
    } else {
      activity?.pause();
      halo?.destroy();
      halo = null;
    }
  }

  function stopIdleChoreography() {
    for (const animation of idleAnimations) animation.cancel();
    idleAnimations.clear();
  }

  function startIdleChoreography(active) {
    if (!active || idleAnimations.size || preference.matches) {
      if (!active) stopIdleChoreography();
      return;
    }
    const loops = [
      [document.querySelector('.portrait'), [{ translate: '0 0', rotate: '-1deg' }, { translate: '0 -10px', rotate: '1.2deg' }], 5600, 0],
      [document.querySelector('.spotlight'), [{ scale: .96, opacity: .75 }, { scale: 1.06, opacity: 1 }], 7200, 0],
      [document.querySelector('.poster-title'), [{ translate: '0 0', rotate: '-.3deg' }, { translate: '0 -6px', rotate: '.3deg' }], 8400, 300],
      [document.querySelector('.spark-a'), [{ translate: '0 0', rotate: '-4deg', scale: .9 }, { translate: '3px -11px', rotate: '7deg', scale: 1.08 }], 4300, 100],
      [document.querySelector('.spark-b'), [{ translate: '0 0', rotate: '0deg', scale: .85 }, { translate: '-5px -8px', rotate: '14deg', scale: 1.12 }], 5100, 700],
      [document.querySelector('.spark-c'), [{ translate: '0 0', rotate: '4deg', scale: 1 }, { translate: '2px -9px', rotate: '-9deg', scale: .86 }], 6200, 1200],
    ];
    for (const [element, frames, duration, delay] of loops) {
      if (!element?.animate) continue;
      const animation = element.animate(frames, { duration, delay, direction: 'alternate', easing: 'cubic-bezier(.45,0,.25,1)', iterations: Infinity });
      idleAnimations.add(animation);
    }
  }

  function syncIdle() {
    document.documentElement.classList.toggle('idle-running', idleEnabled && heroVisible && !preference.matches && !document.hidden && !intro.open);
    idleToggle.setAttribute('aria-pressed', String(idleEnabled));
    idleToggle.textContent = preference.matches ? 'Mengikuti perangkat' : idleEnabled ? 'Aktif' : 'Dijeda';
    idleToggle.disabled = preference.matches;
    startIdleChoreography(idleEnabled && heroVisible && !preference.matches && !document.hidden && !intro.open);
    syncThirdPartyMotion();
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
    function playHeroTimeline({ createTimeline }) {
      heroAnimation?.pause();
      heroAnimation = createTimeline({ defaults: { ease: 'out(4)' } });
      heroAnimation
        .add('.poster-title', { opacity: [.3, 1], translateY: [24, 0], scale: [.97, 1], duration: 1000 })
        .add('.art', { opacity: [.7, 1], translateY: [16, 0], scale: [1.015, 1], duration: 1100 }, 0)
        .add('.hero-intro', { opacity: [.4, 1], translateY: [12, 0], duration: 800 }, 80)
        .add('.hero-rail', { opacity: [.4, 1], translateY: [12, 0], duration: 800 }, 170);
    }
    animeModule.then(module => {
      if (module && !preference.matches) playHeroTimeline(module);
      else if (!module) fallbackHero();
    });
    function fallbackHero() {
      animate(document.querySelector('.poster-title'), [{ opacity: .3, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 1000, easing: 'cubic-bezier(.16,1,.3,1)' });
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
    introAnimation?.pause();
    introVideo?.pause();
    intro.classList.remove('video-ready');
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
    intro.classList.remove('anime-intro');
    introAnimation?.revert?.();
    intro.showModal();
    page.inert = true;
    document.documentElement.classList.add('intro-active');
    intro.classList.add('is-playing');
    if (introVideo && !preference.matches) {
      try {
        introVideo.pause();
        introVideo.load();
        introVideo.currentTime = 0;
        introVideo.play().then(showIntroVideo).catch(() => intro.classList.remove('video-ready'));
      } catch {
        intro.classList.remove('video-ready');
      }
    }
    animeModule.then(module => {
      if (!module || !playing || !intro.open || preference.matches) return;
      try {
        const { createTimeline } = module;
        intro.classList.add('anime-intro');
        introAnimation = createTimeline({ defaults: { ease: 'out(4)' } });
        introAnimation
          .add('.intro-meta', { opacity: [0, 1], translateY: [-12, 0], duration: 350 })
          .add('.intro-kicker', { opacity: [0, 1], translateY: [8, 0], duration: 400 }, 120)
          .add('.intro-portrait-mask', {
            clipPath: ['polygon(100% 0,100% 0,100% 100%,100% 100%)', 'polygon(18% 0,100% 0,100% 100%,0 100%)'],
            translateX: ['5vw', 0],
            duration: 850,
          }, 120)
          .add('#intro-title', { opacity: [0, 1], translateX: ['-.08em', 0], skewX: [-7, 0], duration: 700 }, 350)
          .add('.intro-role', { opacity: [0, 1], translateY: [8, 0], duration: 550 }, 620)
          .add('.intro-bottom p', { opacity: [0, 1], translateY: [8, 0], duration: 450 }, 780)
          .add('#skip-intro', { opacity: [0, 1], translateY: [8, 0], duration: 450 }, 900)
          .add('.intro-timer', { scaleX: [0, 1], duration: 2800 }, 0)
          .add(intro, {
            clipPath: ['polygon(0 0,100% 0,100% 100%,0 100%)', 'polygon(0 0,100% 0,100% 0,0 24%)'],
            translateY: ['0%', '-3%'],
            duration: 550,
            ease: 'inOut(3)',
          }, 2250)
          .call(startHero, 2250)
          .play();
      } catch { intro.classList.remove('anime-intro'); }
    });
    syncIdle();
    document.querySelector('#skip-intro').textContent = preference.matches ? 'Masuk portofolio' : 'Lewati intro ↗';
    try { sessionStorage.setItem(seenKey, '1'); } catch {}
    if (!preference.matches) timeout = setTimeout(finishIntro, 2800);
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
    introAnimation?.pause();
    activity?.destroy();
    activity = null;
    halo?.destroy();
    halo = null;
    observer?.disconnect();
    for (const animation of animations) animation.cancel();
    animations.clear();
  });
  window.addEventListener('pagehide', finishIntro);
  new MutationObserver(() => {
    if (!haloModule || !halo) return;
    halo.setOptions(haloOptions(haloModule.THREE));
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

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
