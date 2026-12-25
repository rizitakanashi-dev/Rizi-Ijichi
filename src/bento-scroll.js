const DESKTOP_QUERY = '(min-width: 1100px) and (min-height: 650px)';
const GRID_COLUMNS = 12;
const GRID_ROWS = 12;
const HOLD = 0.16;
const TILE_KEYS = [
  'about-intro', 'learning', 'about-story', 'portrait',
  'agri-visual', 'agri-copy',
  'rexizo', 'absensi',
  'frontend', 'planned',
  'contact-intro', 'contact-details', 'quote',
];

// Grid units: [column, row, width, height] on a 12 x 12 board.
export const BENTO_LAYOUTS = [
  {
    'about-intro': [0, 0, 4, 6],
    'learning': [0, 6, 4, 6],
    'about-story': [4, 0, 5, 12],
    'portrait': [9, 0, 3, 12],
  },
  {
    'agri-visual': [0, 0, 7, 12],
    'agri-copy': [7, 0, 5, 12],
  },
  {
    'rexizo': [0, 0, 5, 12],
    'absensi': [5, 0, 7, 12],
  },
  {
    'frontend': [0, 0, 6, 12],
    'planned': [6, 0, 6, 12],
  },
  {
    'contact-intro': [0, 0, 4, 12],
    'contact-details': [4, 0, 5, 12],
    'quote': [9, 0, 3, 12],
  },
];

// Each transition moves the old panel out one side while the next follows
// from the opposite side, like adjacent panels on a conveyor. Keeping every
// tile on the same axis and travel distance prevents tiles from overlapping
// mid-morph.

const HOME_STAGES = ['Beranda', 'Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'];
const ANCHOR_STATES = { '#perkenalan': 0, '#tentang': 1, '#proyek': 2, '#rencana': 4, '#kontak': 5 };

// The home hero leads the sequence, then each bento board follows the one
// before it. The original four bento transitions stay unchanged; the hero
// exits sideways on the first transition like the opening bento slide.
const BENTO_TRANSITIONS = [
  { exit: 'left', enter: 'right' },
  { exit: 'left', enter: 'right' },
  { exit: 'top', enter: 'bottom' },
  { exit: 'right', enter: 'left' },
  { exit: 'top', enter: 'bottom' },
];

export function easeBento(value) {
  const x = Math.min(1, Math.max(0, value));
  if (x === 0 || x === 1) return x;
  const x1 = 0.65;
  const y1 = 0;
  const x2 = 0.35;
  const y2 = 1;
  const sample = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const slope = (t, a, b) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
  let t = x;
  for (let i = 0; i < 8; i += 1) {
    const dx = sample(t, x1, x2) - x;
    if (Math.abs(dx) < 1e-6) break;
    const d = slope(t, x1, x2);
    if (Math.abs(d) < 1e-6) break;
    t -= dx / d;
  }
  if (t < 0 || t > 1) {
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 20 && Math.abs(sample(t, x1, x2) - x) > 1e-5; i += 1) {
      if (sample(t, x1, x2) < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
  }
  return sample(t, y1, y2);
}

export function morphProgress(t) {
  if (t <= HOLD) return 0;
  if (t >= 1 - HOLD) return 1;
  return easeBento((t - HOLD) / (1 - HOLD * 2));
}

export function setupBentoScroll({
  root = document.documentElement,
  scroll = document.querySelector('.bento-scroll'),
  reducedMotion = matchMedia('(prefers-reduced-motion: reduce)'),
  desktop = matchMedia(DESKTOP_QUERY),
} = {}) {
  if (!scroll) return { refresh() {}, destroy() {} };
  const sticky = scroll.querySelector('.bento-sticky');
  const board = scroll.querySelector('.bento-board');
  const homeStage = scroll.querySelector('.home-stage');
  const homeFrame = scroll.querySelector('.home-frame');
  const chrome = scroll.querySelector('.bento-chrome');
  const progress = scroll.querySelector('.bento-progress');
  const tiles = new Map([...scroll.querySelectorAll('[data-tile]')].map(tile => [tile.dataset.tile, tile]));
  const stepLabel = scroll.querySelector('.bento-step');
  const nameLabel = scroll.querySelector('.bento-step-name');
  const progressBar = scroll.querySelector('.bento-progress i');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const supported = typeof ResizeObserver === 'function' &&
    typeof CSS !== 'undefined' &&
    CSS.supports('height', '100svh') &&
    'inert' in HTMLElement.prototype;
  let active = false;
  let frame = 0;
  let measureFrame = 0;
  let boardWidth = 0;
  let boardHeight = 0;
  let stageWidth = 0;
  let stage = -1;
  let pendingHash = '';
  let resizeObserver;

  function clamp(value) {
    return Math.min(1, Math.max(0, value));
  }

  function pixelRect([column, row, width, height]) {
    const gapX = Math.max(10, Math.min(18, boardWidth * 0.012));
    const gapY = Math.max(10, Math.min(18, boardHeight * 0.014));
    const cellW = (boardWidth - gapX * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
    const cellH = (boardHeight - gapY * (GRID_ROWS - 1)) / GRID_ROWS;
    return {
      x: column * (cellW + gapX),
      y: row * (cellH + gapY),
      w: width * cellW + (width - 1) * gapX,
      h: height * cellH + (height - 1) * gapY,
    };
  }

  function scaled(rect, scale) {
    const w = rect.w * scale;
    const h = rect.h * scale;
    return {
      x: rect.x + (rect.w - w) / 2,
      y: rect.y + (rect.h - h) / 2,
      w,
      h,
    };
  }

  function shifted(rect, side, distance) {
    if (side === 'left') return { ...rect, x: rect.x - distance };
    if (side === 'right') return { ...rect, x: rect.x + distance };
    if (side === 'top') return { ...rect, y: rect.y - distance };
    return { ...rect, y: rect.y + distance };
  }

  function mix(from, to, progress) {
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
      w: from.w + (to.w - from.w) * progress,
      h: from.h + (to.h - from.h) * progress,
    };
  }

  function onBoard(rect) {
    return rect && rect.w > 0 && rect.h > 0 &&
      rect.x < boardWidth && rect.x + rect.w > 0 &&
      rect.y < boardHeight && rect.y + rect.h > 0;
  }

  function paint(tile, rect, visible) {
    if (!visible) {
      tile.style.visibility = 'hidden';
      tile.inert = true;
      return;
    }
    tile.style.visibility = 'visible';
    tile.style.transform = `translate3d(${rect.x.toFixed(2)}px, ${rect.y.toFixed(2)}px, 0)`;
    tile.style.width = `${Math.max(0, rect.w).toFixed(2)}px`;
    tile.style.height = `${Math.max(0, rect.h).toFixed(2)}px`;
    tile.inert = false;
  }

  function readScroll() {
    const top = scroll.getBoundingClientRect().top;
    const travel = scroll.offsetHeight - innerHeight;
    const progress = travel > 0 ? clamp(-top / travel) : 0;
    const position = progress * (HOME_STAGES.length - 1);
    let index = Math.floor(position);
    let local = position - index;
    if (index >= HOME_STAGES.length - 1) {
      index = HOME_STAGES.length - 2;
      local = 1;
    }
    return { progress, index, local };
  }

  function paintChrome(opacity) {
    const visible = opacity > 0.001;
    for (const element of [chrome, progress]) {
      if (!element) continue;
      element.style.opacity = opacity.toFixed(3);
      element.style.visibility = visible ? 'visible' : 'hidden';
    }
  }

  function hiddenHomeTransform() {
    return `translate3d(${(-(stageWidth + 28)).toFixed(2)}px, 0, 0) scale(0.92)`;
  }

  function paintHome(index, eased) {
    if (!homeStage || !homeFrame) return;
    if (index === 0) {
      const homeTravel = stageWidth + 28;
      const scale = 1 - 0.08 * eased;
      homeFrame.style.transform = `translate3d(${(-homeTravel * eased).toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
      const visible = eased < 1;
      homeStage.style.visibility = visible ? 'visible' : 'hidden';
      homeStage.inert = !visible;
      return;
    }
    homeStage.style.visibility = 'hidden';
    homeStage.inert = true;
    homeFrame.style.transform = hiddenHomeTransform();
  }

  function render() {
    if (!active || !boardWidth || !boardHeight) return;
    const { progress, index, local } = readScroll();
    const eased = morphProgress(local);
    const from = index === 0 ? null : BENTO_LAYOUTS[index - 1];
    const to = BENTO_LAYOUTS[index];
    const transition = BENTO_TRANSITIONS[index];
    const horizontal = transition.exit === 'left' || transition.exit === 'right';
    const travel = (horizontal ? boardWidth : boardHeight) + 28;
    paintHome(index, eased);
    paintChrome(index === 0 ? eased : 1);
    for (const key of TILE_KEYS) {
      const tile = tiles.get(key);
      if (!tile) continue;
      const a = from?.[key];
      const b = to?.[key];
      if (!a && !b) {
        paint(tile, null, false);
        continue;
      }
      if (a && b) {
        paint(tile, mix(pixelRect(a), pixelRect(b), eased), true);
        continue;
      }
      if (a) {
        const source = pixelRect(a);
        const exit = scaled(source, 1 - 0.08 * eased);
        const rect = shifted(exit, transition.exit, travel * eased);
        paint(tile, rect, onBoard(rect));
        continue;
      }
      const target = pixelRect(b);
      const entry = scaled(target, 0.92 + 0.08 * eased);
      const rect = shifted(entry, transition.enter, travel * (1 - eased));
      paint(tile, rect, onBoard(rect));
    }
    const shown = Math.min(HOME_STAGES.length - 1, Math.max(0, Math.round(progress * (HOME_STAGES.length - 1))));
    if (shown !== stage) {
      stage = shown;
      if (stepLabel) stepLabel.textContent = String(stage + 1).padStart(2, '0');
      if (nameLabel) nameLabel.textContent = HOME_STAGES[stage];
    }
    if (progressBar) progressBar.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
  }

  function scheduleRender() {
    if (!active || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
  }

  function measure() {
    if (!active || !board || !sticky) return;
    const rect = board.getBoundingClientRect();
    boardWidth = rect.width;
    boardHeight = rect.height;
    stageWidth = sticky.getBoundingClientRect().width;
    stage = -1;
    render();
  }

  function scheduleMeasure() {
    if (!active || measureFrame) return;
    measureFrame = requestAnimationFrame(() => {
      measureFrame = 0;
      measure();
    });
  }

  function stageTarget(index) {
    const wrapperTop = scroll.getBoundingClientRect().top + scrollY;
    const travel = scroll.offsetHeight - innerHeight;
    return wrapperTop + travel * (index / (HOME_STAGES.length - 1));
  }

  function scrollToStage(index, smooth = true) {
    const behavior = smooth && !reducedMotion.matches ? 'smooth' : 'instant';
    scrollTo({ top: stageTarget(index), behavior });
  }

  function restoreTile(tile) {
    tile.style.removeProperty('visibility');
    tile.style.removeProperty('transform');
    tile.style.removeProperty('width');
    tile.style.removeProperty('height');
    tile.inert = false;
  }

  function restoreHome() {
    if (homeStage) {
      homeStage.style.removeProperty('visibility');
      homeStage.inert = false;
    }
    if (homeFrame) homeFrame.style.removeProperty('transform');
    for (const element of [chrome, progress]) {
      if (!element) continue;
      element.style.removeProperty('opacity');
      element.style.removeProperty('visibility');
    }
  }

  function restoreHash() {
    if (!pendingHash) return;
    const hash = pendingHash;
    pendingHash = '';
    history.replaceState(null, '', hash);
  }

  function disable() {
    if (!active) return;
    active = false;
    restoreHash();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(measureFrame);
    frame = 0;
    measureFrame = 0;
    scroll.classList.remove('bento-active');
    scroll.style.removeProperty('--bento-stages');
    root.classList.remove('bento-running');
    stage = -1;
    for (const tile of tiles.values()) restoreTile(tile);
    restoreHome();
    if (progressBar) progressBar.style.removeProperty('transform');
    resizeObserver?.disconnect();
    resizeObserver = null;
  }

  function enable({ jumpToHash = false } = {}) {
    if (!supported || active || reducedMotion.matches || !desktop.matches || !board) return;
    active = true;
    scroll.classList.add('bento-active');
    scroll.style.setProperty('--bento-stages', String(HOME_STAGES.length));
    root.classList.add('bento-running');
    measure();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      resizeObserver.observe(board);
    }
    // A deep link would otherwise let the browser's delayed native fragment
    // scroll fight the stage target after load, so clear the hash around the
    // instant jump and restore it once load has passed (replaceState does not
    // fire hashchange).
    const hash = location.hash;
    const jump = jumpToHash ? ANCHOR_STATES[hash] : undefined;
    if (jump !== undefined) {
      history.replaceState(null, '', location.pathname + location.search);
      scrollToStage(jump, false);
      render();
      if (document.readyState === 'complete') history.replaceState(null, '', hash);
      else pendingHash = hash;
    }
  }

  function syncMode() {
    if (supported && desktop.matches && !reducedMotion.matches) enable({ jumpToHash: true });
    else disable();
  }

  addEventListener('scroll', scheduleRender, { passive: true, ...options });
  addEventListener('resize', () => {
    scheduleMeasure();
    scheduleRender();
  }, options);
  reducedMotion.addEventListener('change', syncMode, options);
  desktop.addEventListener('change', syncMode, options);
  document.addEventListener('click', event => {
    if (!active) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    const index = ANCHOR_STATES[link.getAttribute('href')];
    if (index === undefined) return;
    event.preventDefault();
    scrollToStage(index, true);
    history.replaceState(null, '', link.getAttribute('href'));
  }, options);
  addEventListener('hashchange', () => {
    if (!active) return;
    const index = ANCHOR_STATES[location.hash];
    if (index !== undefined) scrollToStage(index, true);
  }, options);
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !active) return;
    measure();
  }, options);
  addEventListener('load', restoreHash, { ...options, once: true });

  syncMode();

  return {
    refresh() {
      if (active) measure();
      else syncMode();
    },
    scrollToStage,
    destroy() {
      disable();
      controller.abort();
    },
  };
}
