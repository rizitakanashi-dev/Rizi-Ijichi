import './motion.css';
import activityAnimation from './lottie/activity.json';
import { setupGachaIntro } from './gacha-intro.js';

const animeModule = import('animejs').catch(() => null);

export function setupMotion() {
  const root = document.documentElement;
  root.classList.add('motion-ready');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const idleToggle = document.querySelector('#toggle-idle');
  const hero = document.querySelector('.hero');
  const haloLayer = document.querySelector('#vanta-halo');
  const lottieTarget = document.querySelector('#activity-lottie');
  let observer;
  let heroVisible = false;
  let gachaOpen = false;
  let idleEnabled = true;
  let halo;
  let haloLoading;
  let haloModule;
  let activity;
  let lottieModule;
  let lottieLoading;
  let heroAnimation;
  const animations = new Set();
  const idleAnimations = new Set();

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
    const active = idleEnabled && heroVisible && !gachaOpen && !preference.matches && !document.hidden;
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
    document.documentElement.classList.toggle('idle-running', idleEnabled && heroVisible && !gachaOpen && !preference.matches && !document.hidden);
    idleToggle.setAttribute('aria-pressed', String(idleEnabled));
    idleToggle.textContent = preference.matches ? 'Mengikuti perangkat' : idleEnabled ? 'Aktif' : 'Dijeda';
    idleToggle.disabled = preference.matches;
    startIdleChoreography(idleEnabled && heroVisible && !gachaOpen && !preference.matches && !document.hidden);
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

  preference.addEventListener('change', () => {
    syncIdle();
    if (!preference.matches) return;
    activity?.destroy();
    activity = null;
    halo?.destroy();
    halo = null;
    observer?.disconnect();
    for (const animation of animations) animation.cancel();
    animations.clear();
  });
  new MutationObserver(() => {
    if (!haloModule || !halo) return;
    halo.setOptions(haloOptions(haloModule.THREE));
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  const gachaIntro = setupGachaIntro({
    preference,
    onStateChange: open => {
      gachaOpen = open;
      syncIdle();
    },
    onReveal: showHero,
  });
  window.addEventListener('pageshow', event => { if (event.persisted) syncIdle(); });

  if (gachaIntro.shouldPlayInitial()) {
    gachaIntro.play();
    syncIdle();
  } else {
    syncIdle();
    showHero();
  }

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
  document.querySelectorAll('.section-head, .project-row, .contact-intro').forEach(element => observer.observe(element));
}
