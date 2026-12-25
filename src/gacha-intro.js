import './gacha-intro.css';
import { getGachaPhases } from './gacha-timeline.js';

const DURATION = 2600;
const SESSION_KEY = 'rizi-gacha-intro-seen';

function createSummonScene(THREE, canvas, anchor) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 30);
  camera.position.z = 10;
  const energy = new THREE.Group();
  scene.add(energy);

  function dispose() {
    scene.traverse(object => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    renderer.clear();
    renderer.dispose();
    canvas.width = canvas.height = 1;
  }

  try {
    renderer.setClearColor(0x000000, 0);
    const rings = [.95, 1.3, 1.65].map((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, index === 1 ? .013 : .022, 6, 80, Math.PI * (1.4 + index * .2)),
        new THREE.MeshBasicMaterial({ color: index === 1 ? 0xf5a9c8 : 0xf5ce62, transparent: true, opacity: .6, depthWrite: false }),
      );
      ring.rotation.x = .3 + index * .18;
      energy.add(ring);
      return ring;
    });
    const positions = new Float32Array(180 * 3);
    for (let index = 0; index < 180; index += 1) {
      const angle = index * 2.399963;
      const radius = 1.9 + (index % 11) * .13;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = Math.sin(angle) * radius;
      positions[index * 3 + 2] = (index % 5) * .07;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xf5ce62, size: .035, transparent: true, opacity: .7, depthWrite: false }));
    energy.add(particles);

    function resize() {
      const width = window.innerWidth;
      const height = Math.max(window.innerHeight, 1);
      const box = anchor.getBoundingClientRect();
      camera.left = -width / height * 4;
      camera.right = width / height * 4;
      camera.updateProjectionMatrix();
      energy.position.set((box.left + box.width / 2 - width / 2) * 8 / height, (height / 2 - box.top - box.height / 2) * 8 / height, 0);
      energy.scale.setScalar(box.width * 5 / height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(width, height, false);
    }

    function render(progress) {
      const seconds = progress * DURATION / 1000;
      const charge = Math.min(1, seconds / .95);
      const release = Math.max(0, (seconds - .95) / 1.2);
      for (let index = 0; index < rings.length; index += 1) {
        const ring = rings[index];
        ring.rotation.z = seconds * (.7 + index * .25) * (index % 2 ? -1 : 1);
        ring.scale.setScalar(1.25 - charge * .25 + release * .6);
        ring.material.opacity = (.15 + charge * .65) * (1 - Math.min(1, release));
      }
      particles.rotation.z = seconds * -.25;
      particles.scale.setScalar(1.1 - charge * .4 + release * .8);
      particles.material.opacity = .7 * (1 - Math.min(1, release * .8));
      renderer.render(scene, camera);
    }

    resize();
    return { render, resize, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

export function setupGachaIntro({
  dialog = document.querySelector('#gacha-intro'),
  page = document.querySelector('.page'),
  replayButton = document.querySelector('#replay-gacha'),
  preference = matchMedia('(prefers-reduced-motion: reduce)'),
  onStateChange = () => {},
  onReveal = () => {},
} = {}) {
  const canvas = dialog?.querySelector('#gacha-canvas');
  const skipButton = dialog?.querySelector('#skip-gacha');
  const status = dialog?.querySelector('#gacha-status');
  const progressBar = dialog?.querySelector('.gacha-progress');
  const anchor = dialog?.querySelector('.gacha-card-slot');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let active = false;
  let destroyed = false;
  let replaying = false;
  let seen = false;
  let run = 0;
  let frame;
  let deadline;
  let startedAt;
  let scene;
  let wasInert = false;

  if (canvas) canvas.width = canvas.height = 1;

  function markSeen() {
    seen = true;
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
  }

  function shouldPlayInitial() {
    let stored = false;
    try { stored = sessionStorage.getItem(SESSION_KEY) === '1'; } catch {}
    return Boolean(dialog && !destroyed && !preference.matches && !location.hash && !seen && !stored);
  }

  function focusResult(replay) {
    document.querySelector(replay ? '#open-settings' : '#heading')?.focus({ preventScroll: true });
  }

  function finish(reveal = true, restoreFocus = true) {
    if (!active) return;
    active = false;
    run += 1;
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    scene?.dispose();
    scene = null;
    if (canvas) canvas.width = canvas.height = 1;
    if (page) page.inert = wasInert;
    dialog.classList.remove('is-active', 'is-charging', 'is-revealed', 'is-handoff', 'gacha-fallback');
    progressBar?.style.removeProperty('transform');
    document.documentElement.classList.remove('gacha-running');
    if (dialog.open) dialog.close();
    onStateChange(false);
    if (reveal) onReveal(replaying);
    if (restoreFocus) focusResult(replaying);
  }

  function fallback() {
    if (!active) return;
    scene?.dispose();
    scene = null;
    dialog.classList.add('gacha-fallback', 'is-revealed');
    status.textContent = 'Hasil summon siap. Membuka portofolio...';
  }

  function renderFrame(now) {
    if (!active) return;
    const progress = Math.min(1, Math.max(0, (now - startedAt) / DURATION));
    const phases = getGachaPhases(progress);
    if (phases.charging && !dialog.classList.contains('is-charging')) {
      dialog.classList.add('is-charging');
      status.textContent = 'Memusatkan energi...';
    }
    if (phases.revealed && !dialog.classList.contains('is-revealed')) {
      dialog.classList.add('is-revealed');
      status.textContent = 'SSR terungkap.';
    }
    if (phases.handoff) dialog.classList.add('is-handoff');
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
    try { scene?.render(progress); } catch { fallback(); }
    if (progress >= 1) finish();
    else frame = requestAnimationFrame(renderFrame);
  }

  async function loadScene(token) {
    try {
      const THREE = await import('three');
      // A skipped summon must not create a renderer after its import resolves.
      if (!active || token !== run || performance.now() - startedAt >= DURATION) return;
      scene = createSummonScene(THREE, canvas, anchor);
      if (!scene) fallback();
    } catch {
      if (active && token === run) fallback();
    }
  }

  function play(replay = false) {
    if (active || destroyed) return;
    replaying = replay;
    replayButton?.closest('dialog')?.close();
    if (!replay) markSeen();
    if (preference.matches || !dialog || !canvas || !skipButton || !anchor) {
      onReveal(replay);
      if (replay) focusResult(true);
      return;
    }
    active = true;
    run += 1;
    wasInert = page?.inert || false;
    if (page) page.inert = true;
    document.documentElement.classList.add('gacha-running');
    dialog.classList.add('is-active');
    status.textContent = 'Menyiapkan summon...';
    onStateChange(true);
    try { dialog.showModal(); } catch { finish(); return; }
    skipButton.focus({ preventScroll: true });
    startedAt = performance.now();
    deadline = setTimeout(finish, DURATION);
    frame = requestAnimationFrame(renderFrame);
    loadScene(run);
  }

  function destroy() {
    destroyed = true;
    listeners.abort();
    finish(false, false);
  }

  skipButton?.addEventListener('click', () => finish(), options);
  replayButton?.addEventListener('click', () => play(true), options);
  dialog?.addEventListener('cancel', event => { event.preventDefault(); finish(); }, options);
  dialog?.addEventListener('close', () => { if (!dialog.open) finish(); }, options);
  canvas?.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback();
  }, options);
  preference.addEventListener('change', () => { if (preference.matches) finish(); }, options);
  window.addEventListener('resize', () => scene?.resize(), options);
  window.addEventListener('pagehide', () => finish(false, false), options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(true, false); }, options);

  return { play, destroy, isOpen: () => active, shouldPlayInitial };
}
